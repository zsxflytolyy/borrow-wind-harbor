// 本局巡护图。以世界坐标为准，屏幕上方是北，地图不跟随角色旋转。
const survey89 = (() => {
  const sheet = document.createElement('aside')
  sheet.id = 'survey89'
  sheet.hidden = true
  sheet.setAttribute('aria-label', '海湾巡护图')
  const style = document.createElement('style')
  style.textContent = `
    #survey89 {
      position: fixed;
      left: 14px;
      top: 15vh;
      width: min(314px, 29vw);
      max-height: 76vh;
      overflow: hidden;
      color: #f7ecd1;
      background: #0b292bef;
      border: 1px solid #bba36e;
      border-radius: 12px;
      box-shadow: 0 6px 22px #00191857;
      font: 14px/1.5 system-ui, sans-serif;
      pointer-events: none;
      z-index: 12;
    }
    #survey89 header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px 7px;
      border-bottom: 1px solid #f7ecd133;
    }
    #survey89 strong {
      color: #fbd584;
      letter-spacing: .12em;
    }
    #survey89 small {
      color: #abcfbd;
      font-size: 12px;
    }
    #survey89 canvas {
      position: static;
      width: 100%;
      height: auto;
      display: block;
    }
    #survey89 section {
      padding: 9px 12px;
      white-space: pre-line;
    }
    #survey89 footer {
      padding: 6px 12px;
      font-size: 12px;
      color: #aad2c5;
      border-top: 1px solid #f7ecd129;
    }
    @media(max-height: 670px) {
      #survey89 { top: 10vh; width: min(244px, 30vw); max-height: 85vh }
      #survey89 section { font-size: 12px; padding: 5px 8px }
      #survey89 header { padding: 5px 8px }
    }
  `
  document.head.append(style)
  const header = document.createElement('header')
  const title = document.createElement('strong')
  const position = document.createElement('small')
  const map = document.createElement('canvas')
  const body = document.createElement('section')
  const help = document.createElement('footer')
  const width = 314
  const height = 260
  const density = Math.min(3, Math.max(2, window.devicePixelRatio))
  map.width = Math.round(width * density)
  map.height = Math.round(height * density)
  map.setAttribute('aria-label', '北向地图，橙色箭头为当前位置')
  const pen = map.getContext('2d')
  pen.scale(density, density)
  header.append(title, position)
  sheet.append(header, map, body, help)
  document.body.append(sheet)

  const pages = ['巡护航图', '岩坡旱獭', '潮洞蝙蝠', '岸台日志', '西径纵剖面', '潮汐洞导览']
  const waypoints = [
    { name: '风车', x: 52, z: -48, reached: () => state.done.windmill },
    { name: '望潮岭', x: 54, z: -146, reached: () => atlas87.summit },
    { name: '西口', x: 30, z: -103, reached: () => visitedWest },
    { name: '航图箱', x: 54, z: -103, reached: () => atlas87.chart },
    { name: '东口', x: 78, z: -103, reached: () => visitedEast },
    { name: '岸台', x: 29, z: -100, reached: () => dispatch89.sent },
    { name: '灯塔', x: -58, z: -48, reached: () => state.done.lighthouse }
  ]
  const records = [null, null]
  const history = []
  const trail = []
  const logged = new Set()
  const maxTrack = 360
  const compass = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
  let visitedWest = false
  let visitedEast = false
  let walked = 0
  let previous = null
  let page = 0
  let local = false
  let wait = 0
  let stamp = ''
  let background = null
  let viewport = null

  function distance(a, b) {
    return Math.hypot(a.x - b.x, a.z - b.z)
  }

  function clockText(value) {
    const minutes = Math.floor(value / 60)
    const seconds = Math.floor(value % 60)
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0')
  }

  function direction(dx, dz) {
    const angle = Math.atan2(dx, -dz)
    return compass[(Math.round(angle * 4 / Math.PI) + 8) % 8]
  }

  function logOnce(key, label) {
    if (logged.has(key)) return
    logged.add(key)
    history.push({ at: clockText(elapsed), label })
  }

  function track(p) {
    const last = trail[trail.length - 1]
    const jump = previous && distance(previous, p) > 4
    if (previous && !jump) walked += distance(previous, p)
    if (!previous) previous = { x: p.x, z: p.z }
    previous.x = p.x
    previous.z = p.z
    if (last && !jump && distance(p, last) < 1.8) return
    trail.push({ x: p.x, z: p.z, split: !!jump })
    if (trail.length > maxTrack) trail.shift()
  }

  function capture(type, p) {
    if (records[type] || !ecology88.record[type]) return
    let best = null
    for (const a of ecology88.creatures) {
      if (a.type !== type) continue
      if (!best || distance(a.g.position, p) < distance(best.g.position, p)) best = a
    }
    if (!best) return
    const q = best.g.position
    records[type] = {
      time: clockText(elapsed),
      range: distance(q, p),
      mode: best.mode,
      altitude: p.y,
      bearing: direction(q.x - p.x, q.z - p.z),
      x: p.x,
      z: p.z
    }
    logOnce('animal' + type, pages[type + 1] + ' · ' + best.mode)
  }

  function recordProgress(p) {
    if (distance(p, waypoints[2]) < 4 && p.y < 10) visitedWest = true
    if (distance(p, waypoints[4]) < 4 && p.y < 10) visitedEast = true
    if (state.done.windmill) logOnce('power', '风车供电')
    if (atlas87.summit) logOnce('ridge', '登上望潮岭')
    if (visitedWest) logOnce('west', '抵达西口')
    if (visitedEast) logOnce('east', '抵达东口')
    capture(0, p)
    capture(1, p)
    if (atlas87.chart) logOnce('chart', '核对潮汐航图')
    if (dispatch89.sent) logOnce('radio', '岸台回电，外航道开放')
    if (state.done.lighthouse) logOnce('light', '灯塔引航')
  }

  function bounds(p) {
    if (!local) return { x: 10, z: -96, scale: 1.55 }
    return {
      x: Math.round(p.x / 12) * 12,
      z: Math.round(p.z / 12) * 12,
      scale: 4.8
    }
  }

  function project(p) {
    return [
      width / 2 + (p.x - viewport.x) * viewport.scale,
      height / 2 + (p.z - viewport.z) * viewport.scale
    ]
  }

  function buildRelief() {
    const layer = document.createElement('canvas')
    layer.width = width
    layer.height = height
    const brush = layer.getContext('2d')
    const bands = ['#154552', '#326269', '#65785a', '#697c54', '#7b8159', '#928567', '#a99a74']
    const cell = 3
    const above = []
    for (let sy = 0; sy < height; sy += cell) {
      let left = null
      const z = viewport.z + (sy - height / 2) / viewport.scale
      for (let sx = 0; sx < width; sx += cell) {
        const x = viewport.x + (sx - width / 2) / viewport.scale
        const y = groundAt(x, z)
        const tier = y <= 0 ? 0 : Math.min(6, 1 + Math.floor(y / 6))
        brush.fillStyle = bands[tier]
        brush.fillRect(sx, sy, cell, cell)
        brush.fillStyle = '#183b3670'
        if (left !== null && left !== tier) brush.fillRect(sx, sy, 1, cell)
        if (sy && above[sx] !== tier) brush.fillRect(sx, sy, cell, 1)
        above[sx] = tier
        left = tier
      }
    }
    return layer
  }

  function route(points, color, thickness, dash) {
    pen.beginPath()
    pen.setLineDash(dash)
    pen.strokeStyle = color
    pen.lineWidth = thickness
    let first = true
    for (const item of points) {
      const [x, y] = project(item)
      if (first || item.split) pen.moveTo(x, y)
      else pen.lineTo(x, y)
      first = false
    }
    pen.stroke()
    pen.setLineDash([])
  }

  function label(text, x, y, color = '#fff5d8') {
    pen.lineWidth = 3
    pen.lineJoin = 'round'
    pen.strokeStyle = '#0b292b'
    pen.strokeText(text, x, y)
    pen.fillStyle = color
    pen.fillText(text, x, y)
  }

  function pin(x, y, color, radius) {
    pen.beginPath()
    pen.arc(x, y, radius, 0, Math.PI * 2)
    pen.fillStyle = color
    pen.fill()
    pen.lineWidth = 1.5
    pen.strokeStyle = '#0c282a'
    pen.stroke()
  }

  function landmarks() {
    const post=passage91.a
    if(post.stage<4){
      pen.save()
      pen.lineWidth=2
      pen.setLineDash([5,3])
      passage91.routes.forEach((route,i)=>{
        if(post.route>=0&&i!==post.route)return
        const points=post.route<0?[[3,10],...route[2]]:[[state.pos.x,state.pos.z],...(post.stage===0?route[2].slice(post.leg):[passage91.guide()])]
        pen.strokeStyle=['#ffb25c','#5af6e8','#e6acff'][i]
        pen.beginPath()
        points.forEach(([x,z],k)=>{
          const [u,v]=project({x,z})
          if(!k)pen.moveTo(u,v)
          else pen.lineTo(u,v)
        })
        pen.stroke()
      })
      pen.restore()
    }
    const offsets = [
      [7, 4], [7, -5], [-29, -8], [-17, 18],
      [5, -7], [-30, 16], [7, 3]
    ]
    pen.font = '600 12px system-ui'
    waypoints.forEach((point, i) => {
      const [x, y] = project(point)
      if (x < 0 || y < 0 || x > width || y > height) return
      const [dx, dy] = offsets[i]
      const color = point.reached() ? '#a8efd2' : '#fbe5a0'
      pin(x, y, color, 3.5)
      label(point.name, x + dx, y + dy, color)
    })
    for (const note of records) {
      if (!note) continue
      const [x, y] = project(note)
      pin(x, y, '#d9b8ff', 4)
    }
  }

  function player(p) {
    const [x, y] = project(p)
    const u = Math.max(9, Math.min(width - 9, x))
    const v = Math.max(10, Math.min(height - 10, y))
    pen.save()
    pen.translate(u, v)
    pen.rotate(Math.PI - state.yaw)
    pen.beginPath()
    pen.moveTo(0, -10)
    pen.lineTo(6, 7)
    pen.lineTo(0, 4)
    pen.lineTo(-6, 7)
    pen.closePath()
    pen.fillStyle = '#ff9047'
    pen.fill()
    pen.lineWidth = 2
    pen.strokeStyle = '#fff8e6'
    pen.stroke()
    pen.restore()
    if (u !== x || v !== y) label('图外 · U 跟随', 108, 18)
  }

  function scaleBar() {
    const metres = local ? 10 : 30
    const length = metres * viewport.scale
    const y = height - 13
    pen.fillStyle = '#fff4d5'
    pen.fillRect(13, y, length, 2)
    pen.fillRect(13, y - 4, 2, 6)
    pen.fillRect(11 + length, y - 4, 2, 6)
    label(metres + ' m', 14, y - 7)
    label('↑ 北', width - 37, 19)
  }

  function drawMap(p) {
    const next = bounds(p)
    const id = [next.x, next.z, next.scale].join('/')
    if (stamp !== id) {
      viewport = next
      background = buildRelief()
      stamp = id
    }
    pen.drawImage(background, 0, 0)
    for (const ridge of atlas87.paths) {
      const path = ridge.map(([x, z]) => ({ x, z }))
      route(path, '#f6da85', 2, [4, 3])
    }
    const cave = []
    for (let x = 30; x <= 78; x++) cave.push({ x, z: -103 + bend87(x) })
    route(cave, '#77ddf8', 3, [3, 2])
    route(trail, '#fefdf3', 1.5, [])
    landmarks()
    player(p)
    scaleBar()
  }

  function currentAdvice(p) {
    if (state.done.lighthouse) return '灯塔已点亮，继续查看海湾设施。'
    if (!state.done.windmill) return '先校准风车叶片，恢复岸台供电。'
    if (dispatch89.sent) return '回电已到，前往西侧灯塔引航。'
    const dest = dispatch89.target()
    const side = direction(dest.x - p.x, dest.z - p.z)
    const remaining = Math.round(distance(dest, p))
    return dest.label() + '\n' + (remaining ? side + ' · ' + remaining + ' 米' : '已到达')
  }

  function speciesPage(type, p) {
    const entry = records[type]
    if (!entry) {
      const habitat = type ? '从西口入洞，找岩檐下的倒挂群。' : '登顶后向北，留意岩缝前的草坡。'
      const warning = type ? '受惊后会振翅飞开，等它回到岩檐。' : '留意抬头警戒，继续靠近会钻回岩缝。'
      return [habitat, warning, '距目标约 6 米停下，按住 O 观察。'].join('\n')
    }
    const bearing = direction(entry.x - p.x, entry.z - p.z)
    const delta = distance(entry, p)
    const back = delta < 2 ? '已在记录点' : '记录点在' + bearing + '方 ' + Math.round(delta) + ' 米'
    return [
      entry.time + '　' + entry.mode + '　' + entry.bearing + '侧',
      '水平距离 ' + entry.range.toFixed(1) + ' 米 · 高程 ' + entry.altitude.toFixed(1) + ' 米',
      back + '　紫点为记录位置'
    ].join('\n')
  }

  let profile = null
  function sampleWestPath() {
    const route = atlas87.paths[0]
    const samples = []
    let length = 0
    let climb = 0
    let prior = null
    for (let i = 1; i < route.length; i++) {
      const [ax, az] = route[i - 1]
      const [bx, bz] = route[i]
      const span = Math.hypot(bx - ax, bz - az)
      const steps = Math.ceil(span)
      for (let j = i === 1 ? 0 : 1; j <= steps; j++) {
        const fraction = j / steps
        const x = ax + fraction * (bx - ax)
        const z = az + fraction * (bz - az)
        const y = groundAt(x, z)
        if (prior !== null) climb += Math.max(0, y - prior)
        prior = y
        samples.push({ x, z, y, at: length + span * fraction, marker: j === steps || !j })
      }
      length += span
    }
    const levels = samples.map(item => item.y)
    return {
      length, climb, samples,
      low: Math.floor(Math.min(...levels) / 5) * 5,
      high: Math.ceil(Math.max(...levels) / 5) * 5
    }
  }

  function showProfile(p) {
    if (!profile) profile = sampleWestPath()
    const { samples, length, climb, low, high } = profile
    const horizontal = metres => 36 + (width - 53) * metres / length
    const vertical = y => height - 42 - (height - 84) * (y - low) / Math.max(1, high - low)
    pen.fillStyle = '#173d41'
    pen.fillRect(0, 0, width, height)
    pen.font = '12px system-ui'
    for (let y = low; y <= high; y += 5) {
      pen.fillStyle = '#315558'
      pen.fillRect(34, vertical(y), width - 48, 1)
      label(y + 'm', 5, vertical(y) + 4, '#b5d5c9')
    }
    let nearest = samples[0]
    pen.beginPath()
    for (const sample of samples) {
      if (distance(sample, p) < distance(nearest, p)) nearest = sample
      pen.lineTo(horizontal(sample.at), vertical(sample.y))
    }
    pen.strokeStyle = '#efc978'
    pen.lineWidth = 2
    pen.stroke()
    for (const sample of samples) {
      if (sample.marker) pin(horizontal(sample.at), vertical(sample.y), '#fae0a2', 3)
    }
    const gap = distance(p, nearest)
    const x = horizontal(nearest.at)
    const y = vertical(nearest.y)
    pen.fillStyle = '#f89763'
    pen.fillRect(x, y, 1, height - 36 - y)
    pin(x, y, '#ff914c', 5)
    label('西口上方', 32, height - 14)
    label('望潮岭', width - 54, height - 14)
    label('橙点 · 最近路段', 34, 21)
    const progress = Math.round(nearest.at)
    const span = Math.round(length)
    const heightGain = Math.round(climb)
    const detail = gap > 4
      ? '离西径约 ' + Math.round(gap) + ' 米，先返回金石路。'
      : '距山顶沿路约 ' + Math.round(length - nearest.at) + ' 米。'
    body.textContent = [
      '沿线 ' + progress + ' / ' + span + ' 米 · 累计爬升 ' + heightGain + ' 米',
      detail,
      '按地形采样，纵向比例已放大。'
    ].join('\n')
  }

  function caveGuide(p) {
    const start = 30
    const end = 78
    const path = []
    let total = 0
    let nearest = null
    for (let x = start; x <= end; x += .5) {
      const sample = { x, z: -103 + bend87(x), along: 0 }
      if (path.length) total += distance(sample, path[path.length - 1])
      sample.along = total
      path.push(sample)
      if (!nearest || distance(sample, p) < distance(nearest, p)) nearest = sample
    }
    const cx = x => 24 + (x - start) * (width - 48) / (end - start)
    const cy = z => 121 + (z + 103) * 8
    pen.fillStyle = '#0b282e'
    pen.fillRect(0, 0, width, height)
    pen.font = '12px system-ui'
    label('北 ↑　洞道中心线示意', 13, 22)
    pen.save()
    pen.lineCap = 'round'
    pen.beginPath()
    for (const a of path) pen.lineTo(cx(a.x), cy(a.z))
    pen.lineWidth = 32
    pen.strokeStyle = '#234e58'
    pen.stroke()
    pen.lineWidth = 2
    pen.strokeStyle = '#87d8e5'
    pen.setLineDash([4, 4])
    pen.stroke()
    pen.restore()
    const sites = [
      [30, '西口', 164, visitedWest],
      [46, '岩檐', 72, ecology88.record[1]],
      [54, '航图箱', 172, atlas87.chart],
      [78, '东口', 82, visitedEast]
    ]
    for (const [x, text, row, visited] of sites) {
      const px = cx(x)
      const py = cy(-103 + bend87(x))
      pen.fillStyle = '#91b3b8'
      pen.fillRect(px, Math.min(py, row), 1, Math.abs(row - py))
      pin(px, py, visited ? '#9af6bf' : '#f4ca79', 4)
      label(text, px - text.length * 6, row + 4)
    }
    const onRoute = atlas87.close && distance(nearest, p) < 6
    if (onRoute) {
      pin(cx(p.x), cy(p.z), '#ff865e', 5)
      const west = Math.round(nearest.along)
      const east = Math.round(total - nearest.along)
      label('向西 ' + west + ' 米', 16, 224)
      label('向东 ' + east + ' 米', 217, 224)
      const side = p.x < 54 ? '西' : '东'
      const exit = '按 K 会返回' + side + '口。'
      const onward = atlas87.chart
        ? '回岸台请走西口，沿蓝晶向西。'
        : '找到航图箱，核对涨潮时的航道。'
      body.textContent = [exit, onward, '里程按洞道中心线估算。'].join('\n')
    } else {
      const west = distance(waypoints[2], p)
      const east = distance(waypoints[4], p)
      const entrance = west < east ? waypoints[2] : waypoints[4]
      const bearing = direction(entrance.x - p.x, entrance.z - p.z)
      const metres = Math.round(Math.min(west, east))
      label('全程约 ' + Math.round(total) + ' 米', 114, 224)
      body.textContent = [
        entrance.name + '在' + bearing + '方，直线约 ' + metres + ' 米。',
        '沿坡下到洞口，留意蓝色晶石。',
        '洞外不显示洞内定位。'
      ].join('\n')
    }
  }

  function show() {
    const p = state.pos
    title.textContent = pages[page]
    position.textContent = direction(Math.sin(state.yaw), Math.cos(state.yaw)) + '向 · ' + Math.round(walked) + ' 米'
    map.hidden = page === 3
    map.style.display = page === 3 ? 'none' : 'block'
    if (page < 3) drawMap(p)
    if (page === 0) {
      body.textContent = currentAdvice(p) + '\n'+(passage91.a.route<0?'邮路  1 橙耗一枚 · 2 青免费 · 3 紫补一枚':'虚线邮路 · 金线山径 · 蓝线洞道 · 白线足迹')
    } else if (page === 5) {
      caveGuide(p)
    } else if (page === 4) {
      showProfile(p)
    } else if (page === 3) {
      body.textContent = history.length
        ? history.map(row => row.at + '　' + row.label).join('\n')
        : '尚未抵达巡护点。到达后自动记时。'
    } else {
      body.textContent = speciesPage(page - 1, p)
    }
    help.textContent = 'P 收起　[ ] 翻页' + (page >= 3 ? '' : local ? '　U 全图' : '　U 跟随')
  }

  addEventListener('keydown', event => {
    if (event.repeat || state.finished || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.code === 'KeyI' || event.code === 'Escape') {
      sheet.hidden = true
      return
    }
    if (event.code === 'KeyP') {
      sheet.hidden = !sheet.hidden
      if (!sheet.hidden) show()
      return
    }
    if (sheet.hidden) return
    switch (event.code) {
      case 'BracketLeft':
        page = (page + pages.length - 1) % pages.length
        break
      case 'BracketRight':
        page = (page + 1) % pages.length
        break
      case 'KeyU':
        if (page < 3) local = !local
        break
      default:
        return
    }
    show()
  })

  return {
    frame(dt) {
      if (state.finished) {
        sheet.hidden = true
        return
      }
      track(state.pos)
      recordProgress(state.pos)
      if (sheet.hidden) return
      wait -= dt
      if (wait > 0) return
      wait = .15
      show()
    }
  }
})()
