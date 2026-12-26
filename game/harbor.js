const crew91=(()=>{
 // Share the rig and geometry. Only nearby people enter the render list.
 const workers=[
  ['邮差 · 阿渡',1,9,0,2.1,0x217b82,.94,'把信送到白塔，选路前看一眼风。','回程跟着岸台金灯走。'],
  ['渔夫 · 石川',-4,24,1.7,0,0x345273,1.03,'横风时我会贴着岸走。','潮退再进洞，别追着浪跑。'],
  ['摊主 · 稻穗',21,10,2,0,0xc28126,.97,'环线的邮戳就在棚边。','灯芯怕潮，收好再走。'],
  ['守灯人 · 沈白',-54,-45,0,1.8,0x94443a,1,'白塔收急信，来这边盖戳。','西洞口朝东走，蓝晶旁有灯芯。'],
  ['守望人 · 岚',46.4,-140,1.2,0,0x675688,1.02,'从山顶折返，记得留一枚风令。','沿原路下山，绕到洞口再进。'],
  ['值守员 · 云青',27,-99,1.6,0,0x32705e,.98,'西口在电台东边。','灯芯就位，按顺序点灯。']
 ]
 const note=document.createElement('div')
 note.style.cssText='position:fixed;top:24%;left:50%;transform:translateX(-50%);background:#102e38e6;color:#ffe7b4;padding:7px 14px;border-radius:8px;font:14px system-ui;z-index:6;pointer-events:none'
 note.hidden=true
 document.body.append(note)
 const crew=workers.map(([name,x,z,dx,dz,tint,size,before,after],index)=>{
  const actor=pilot.clone(true),pairs=new Map()
  function pair(src,copy){
   pairs.set(src,copy)
   src.children.forEach((child,i)=>pair(child,copy.children[i]))
  }
  pair(pilot,actor)
  for(const wing of [wingL,wingR])pairs.get(wing).visible=false
  const shirt=new THREE.Color(tint)
  for(const [src,copy] of pairs){
   if(!src.isMesh||!src.geometry.attributes.color||src.parent===skull)continue
   const geo=copy.geometry=src.geometry.clone(),colors=geo.attributes.color
   for(let v=0;v<colors.count;v++){
    const r=colors.getX(v),g=colors.getY(v),b=colors.getZ(v)
    if(r>.28&&r>5*g&&g>2*b)colors.setXYZ(v,shirt.r,shirt.g,shirt.b)
   }
   copy.castShadow=false
  }
  const head=pairs.get(skull),hat=M(tint)
  head.add(cyl(.115,.134,.108,hat,0,.21,0,14),cyl(index%2?.215:.148,.15,.022,hat,0,.165,.018,16))
  actor.scale.setScalar(size)
  scene.add(actor)
  const bones=limbs.map(l=>[l.s,pairs.get(l.hip),pairs.get(l.knee),pairs.get(l.arm),pairs.get(l.elbow)])
  const torso=pairs.get(chest)
  return {actor,x,z,name,before,after,animate(t,near){
   const q=t*(.44+index*.017)+index*1.87
   const along=Math.sin(q),gait=Math.cos(q),pace=Math.abs(gait)
   const px=x+dx*along,pz=z+dz*along
   const beat=Math.sin(7.8*t+index)*pace
   actor.position.set(px,groundAt(px,pz),pz)
   actor.rotation.y=near?Math.atan2(state.pos.x-px,state.pos.z-pz):Math.atan2(dx,dz)+(1-Math.tanh(5*gait))*Math.PI*.5
   torso.position.y=.965+beat*beat*.026
   torso.rotation.y=beat*.09
   torso.rotation.x=(1-pace)*(.12+.09*Math.sin(3*t))
   for(const [s,hip,knee,arm,elbow] of bones){
    hip.rotation.x=s*.34*beat-.09
    knee.rotation.x=.15+Math.max(0,-s*beat)*.36
    arm.rotation.x=-s*.29*beat-(1-pace)*(.55+.43*Math.sin(t*3.2+s))
    elbow.rotation.x=-.25-(1-pace)*.58
   }
  }}
 })
 const stall=new THREE.Group(),fabric91=M(0xae4c28),stripe=M(0xffdf97),timber=M(0x69452b)
 stall.position.set(22,groundAt(22,11),11)
 for(const i of [-1,1])for(const j of [-1,1])stall.add(cyl(.05,.075,2.55,timber,i*2,1.24,j*.9))
 for(let i=0;i<11;i++){
  const x=(i-5)*.42,cloth=i%2?stripe:fabric91
  stall.add(box(.424,.06,2.34,cloth,x,2.62,0),box(.42,.21,.04,cloth,x,2.5,-1.16))
 }
 stall.add(box(3.7,.17,.75,timber,0,.83,.42))
 for(let i=0;i<18;i++)oval(stall,i%3?MAT.gold:MAT.red,-1.5+i%9*.34,1,.25+.3*Math.floor(i/9),.145,.12,.13)
 batch(stall);scene.add(stall)
 const chimes=new THREE.Group()
 for(let i=-1;i<=1;i++)chimes.add(cyl(.026,.034,.34+i*.06,MAT.gold,i*.12,-.2,0,8))
 chimes.position.set(20.56,stall.position.y+2.43,9.92);scene.add(chimes);batch(chimes)
 const pennant=box(.026,.45,1.18,MAT.red,0,0,.59)
 const pole=new THREE.Group();pole.position.set(55,groundAt(55,-140)+3,-140)
 pole.add(cyl(.025,.045,3,timber,0,-1.5,0),pennant);scene.add(pole)
 const rope=new THREE.Group()
 rope.position.set(-4,5.85,24)
 rope.add(cyl(.024,.024,2.15,timber,0,-1.07,0),cyl(.13,.13,.19,MAT.metal,0,-2.19,0))
 scene.add(rope);batch(rope)
 const davit=new THREE.Group()
 davit.add(cyl(.1,.15,3.85,timber,-6,4.08,24),box(2.54,.17,.19,timber,-5,5.94,24))
 beam8(davit,[-6,4.32,24],[-4.53,5.87,24],.12,timber)
 scene.add(davit);batch(davit)
 const hem=cyl(.179,.201,.123,canvas,0,-.026,0,18)
 chest.add(hem)
 const sight=new THREE.Frustum()
 const projection=new THREE.Matrix4()
 const extent=new THREE.Sphere(new THREE.Vector3(),3.1)
 function frame(){
  const p=state.pos,t=elapsed
  sight.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  let speaker=null,min=3.25
  for(const worker of crew){
   const d=Math.hypot(p.x-worker.x,p.z-worker.z)
   worker.actor.visible=d<24
   if(!worker.actor.visible)continue
   worker.animate(t,d<3.1)
   // Include the displaced sun shadow and arm span when culling a whole rig.
   extent.center.copy(worker.actor.position)
   extent.center.y+=.72
   extent.center.x-=.58
   extent.center.z-=.33
   worker.actor.visible=sight.intersectsSphere(extent)
   const gap=p.distanceTo(worker.actor.position)
   if(gap<min){min=gap;speaker=worker}
  }
  note.hidden=document.body.classList.contains("at-watch")||!speaker||!!work||state.finished||document.body.classList.contains("lookout")
  if(speaker){
   const text=speaker.name+'　'+(passage91.a.stage?speaker.after:speaker.before)
   if(text!==note.textContent)note.textContent=text
  }
  const gust=Math.sin(t*2.7)*breeze84.strength
  rope.rotation.z=gust*.087
  chimes.rotation.z=gust*.27
  pole.rotation.y=Math.atan2(wind83.dx,wind83.dz)+gust*.12
  hem.rotation.x=.16*stride+.08*gust
  if(passage91.a.night>.05&&!state.finished&&!state.done.lighthouse){
   beam.visible=lensGlow.visible=true
   lens.rotation.y=t*.6
   beamMat.opacity=.2*passage91.a.night
  }
 }
 return {frame,crew}
})()


