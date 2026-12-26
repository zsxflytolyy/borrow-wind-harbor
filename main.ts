import { createHash } from 'node:crypto'
import { Script } from 'node:vm'
import { lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve, relative, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts'

const source = fileURLToPath(new URL('./', import.meta.url))
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output')
const limits: DossierCaps = {
  game_max_files: 993,
  game_path_max_bytes: 1000,
  game_max_bytes: 48 * 1024 * 1024,
  screenshots: { max_bytes: 256 * 1024, max: 4 },
  text_max_bytes: 160 * 1024
}

function requireValid(test: unknown, problem: string): asserts test {
  if (!test) throw new Error(problem)
}

function fingerprint(data: Buffer) {
  return createHash('sha256').update(data).digest('hex')
}

function inside(parent: string, child: string) {
  const path = relative(parent, child)
  return !isAbsolute(path) && !/^\.\.(?:[/\\]|$)/.test(path)
}

function loadFiles(section: string) {
  const directory = join(source, section)
  const files = new Map<string, Buffer>()
  requireValid(lstatSync(directory).isDirectory(), section + ' must be a directory')
  for (const name of readdirSync(directory).sort()) {
    const file = join(directory, name)
    requireValid(/^[a-z0-9][a-z0-9_.-]*$/.test(name), 'Unexpected file name ' + name)
    requireValid(lstatSync(file).isFile(), 'Expected a regular file ' + name)
    files.set(name, readFileSync(file))
  }
  return files
}

function validatePhoto(name: string, bytes: Buffer) {
  requireValid(name.endsWith('.jpg'), 'Expected JPEG ' + name)
  requireValid(bytes.length <= limits.screenshots.max_bytes, 'Image too large ' + name)
  requireValid(bytes.length > 12 && bytes.readUInt16BE(0) === 0xffd8, 'Invalid JPEG ' + name)
  requireValid(bytes.readUInt16BE(bytes.length - 2) === 0xffd9, 'Truncated JPEG ' + name)
  let pos = 2
  while (pos + 8 < bytes.length) {
    const marker = bytes.readUInt16BE(pos)
    const span = bytes.readUInt16BE(pos + 2)
    requireValid(span >= 2 && pos + span + 2 <= bytes.length, 'Broken segment in ' + name)
    if (marker === 0xffc0 || marker === 0xffc2) {
      const height = bytes.readUInt16BE(pos + 5)
      const width = bytes.readUInt16BE(pos + 7)
      requireValid(width === 1280 && height === 800, name + ' expected 1280x800, got ' + width + 'x' + height)
      return
    }
    if (marker === 0xffda) break
    pos += 2 + span
  }
  throw new Error('Missing image dimensions in ' + name)
}

function checkLocalResources(html: string, allowed: string[]) {
  const references = /\b(src|href|poster|srcset|data-src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi
  for (const hit of html.matchAll(references)) {
    const value = hit[2] ?? hit[3] ?? hit[4]
    if (value.startsWith('#')) continue
    requireValid(allowed.includes(value), 'Undeclared offline dependency ' + value)
  }
  const css = Array.from(html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi))
  for (const block of css) {
    requireValid(!/@import\b/i.test(block[1]), 'External stylesheet import')
    for (const match of block[1].matchAll(/url\(\s*["']?([^"')]+)/gi)) {
      const asset = match[1].trim()
      requireValid(asset.startsWith('data:') || asset.startsWith('#'), 'Unbundled style asset ' + asset)
    }
  }
}

function checkSource(name: string, contents: Buffer) {
  const decoder = new TextDecoder('utf-8', { fatal: true })
  const code = decoder.decode(contents)
  requireValid(!code.includes('\u0000'), name + ' contains binary data')
  try {
    new Script(code, { filename: name })
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    throw new Error('Cannot compile ' + name + ' — ' + detail)
  }
  if (name === 'three.min.js') {
    requireValid(code.includes('SPDX-License-Identifier: MIT'), 'Missing Three.js license')
    return
  }
  const external = /\b(?:fetch|import|WebSocket|EventSource|XMLHttpRequest|sendBeacon)\s*\(/
  requireValid(!external.test(code), 'Review unexpected network or dynamic import in ' + name)
}

function checkInterface(html: string, files: Map<string, Buffer>) {
  const nodes = new Set<string>()
  for (const found of html.matchAll(/\sid="([^"]+)"/g)) {
    const id = found[1]
    requireValid(!nodes.has(id), 'Two elements share id ' + id)
    nodes.add(id)
  }
  const missing = new Map<string, string[]>()
  for (const [file, contents] of files) {
    if (!file.endsWith('.js') || file === 'three.min.js') continue
    const code = contents.toString('utf8')
    for (const reference of code.matchAll(/\$\(['"]([\w-]+)['"]\)/g)) {
      const id = reference[1]
      if (nodes.has(id)) continue
      const owners = missing.get(id) || []
      if (!owners.includes(file)) owners.push(file)
      missing.set(id, owners)
    }
  }
  const errors = []
  for (const [id, files] of missing) {
    errors.push('Missing HUD element #' + id + ' used by ' + files.join(', '))
  }
  requireValid(!errors.length, errors.join('\n'))
}

function validateGame(files: Map<string, Buffer>) {
  const html = files.get('index.html')?.toString('utf8')
  requireValid(html, 'Missing offline game entry')
  const order = ['three.min.js', 'world.js', 'ecology.js', 'dispatch.js', 'survey.js', 'passage.js', 'harbor.js', 'coast.js', 'start.js']
  const tags = Array.from(html.matchAll(/<script\b[^>]*>/gi))
  requireValid(tags.length === order.length, 'Unexpected scripts in offline entry')
  const scripts = Array.from(html.matchAll(/<script\s+src="([^"]+)"\s*><\/script>/gi), m => m[1])
  requireValid(JSON.stringify(scripts) === JSON.stringify(order), 'Game module order changed')
  checkLocalResources(html, order)
  checkInterface(html, files)
  requireValid(files.size === order.length + 1, 'Unexpected extra game files')
  for (const module of order) {
    const source = files.get(module)
    requireValid(source?.length, 'Missing game module ' + module)
    checkSource(module, source)
  }
  let sum = 0
  for (const data of files.values()) sum += data.length
  requireValid(sum <= 48_000_000, 'Game exceeds project size limit')
  return sum
}

function publish(section: string, files: Map<string, Buffer>) {
  const location = join(destination, section)
  mkdirSync(location, { recursive: true })
  for (const [name, data] of files) {
    const target = join(location, name)
    writeFileSync(target, data, { flag: 'wx' })
    requireValid(fingerprint(readFileSync(target)) === fingerprint(data), 'Copy mismatch ' + name)
  }
}

requireValid(!inside(source, destination) && !inside(destination, source), 'Use an independent output directory')
const game = loadFiles('game')
const photos = loadFiles('screenshots')
const bytes = validateGame(game)
requireValid(photos.size >= 3 && photos.size <= limits.screenshots.max, 'Provide three or four photos')
const issues: string[] = []
const unique = new Set<string>()
for (const [name, data] of photos) {
  try {
    validatePhoto(name, data)
    const hash = fingerprint(data)
    requireValid(!unique.has(hash), 'Duplicate photo ' + name)
    unique.add(hash)
  } catch (error) {
    issues.push(error instanceof Error ? error.message : String(error))
  }
}
requireValid(!issues.length, issues.join('\n'))
mkdirSync(destination, { recursive: true })
requireValid(readdirSync(destination).length === 0, 'Use an empty output directory')
publish('game', game)
publish('screenshots', photos)
const report = buildDossier(destination, limits)
writeFileSync(join(destination, 'dossier.json'), report, { flag: 'wx' })
console.log('Kit97 verified', bytes, 'game bytes,', photos.size, 'photographs')





