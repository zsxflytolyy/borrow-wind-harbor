// Coastal watch. All distances in metres, input timing in simulation seconds.
const watchCoast=(()=>{
 const V=THREE.Vector3,pi=Math.PI,wood=M(0x805137),light=M(0xe0ab68),dark=M(0x193e45),green=M(0x167878),gold=M(0xf5b943),red=M(0xce4025),white=M(0xffedba)
 const all=[],hud=document.createElement('div')
 hud.style.cssText='position:fixed;left:50%;bottom:12%;transform:translateX(-50%);border-left:4px solid #ffc562;background:#092932eb;color:#fff5d7;padding:9px 16px;font:600 14px/1.65 system-ui;white-space:pre-line;pointer-events:none;z-index:8;border-radius:4px;max-width:78vw'
 hud.id='watch97';document.body.append(hud);hud.hidden=true
 let focus=-1,active=null,pressed=0
 function ring(g,x,y,z,r,w,m,flat=false){
  const o=new THREE.Mesh(new THREE.TorusGeometry(r,w,6,32),m)
  o.position.set(x,y,z);if(flat)o.rotation.x=pi/2;g.add(o);return o
 }
 function line(g,a,b,r,m){beam8(g,a,b,r,m)}
 function station(name,x,z){
  const group=new THREE.Group(),base=new THREE.Group(),y=groundAt(x,z-.47)
  group.position.set(x,y,z);scene.add(group);group.add(base)
  const s={name,x,y,z,group,base,done:false,blend:0,gap:1,text:'',target:new V(x+.21,y+1.22,z-.06)}
  all.push(s)
  for(const k of [-1,1]){
   base.add(box(.105,1.24,.12,wood,.21+k*.33,.57,.26),box(.16,.18,.2,dark,.21+k*.33,.09,.26))
   line(base,[.21+k*.33,.5,.26],[.21+k*.33,1.05,.66],.067,light)
  }
  base.add(box(.84,.14,.53,light,.21,1.08,.29),box(.73,.06,.47,green,.21,1.175,.29))
  for(let i=-3;i<=3;i++)base.add(box(.011,.008,i%3?.09:.17,white,.21+i*.095,1.21,.29))
  for(const x of [-.11,.53])base.add(cyl(.032,.038,.03,gold,x,1.214,.1,8))
  const lever=cyl(.098,.098,.19,M(0xf52d16),.34,1.26,.014,24)
  s.target.x=x+.34;s.target.y=y+1.26
  ring(base,.34,1.26,.027,.115,.017,gold);lever.rotation.x=pi/2;group.add(lever);s.lever=lever
  return s
 }
 function finish(s,msg){s.done=true;s.text=msg;s.lever.material=gold}
 function guide(){
  const s=all[focus];if(!s)return
  state.yaw=Math.atan2(s.x-state.pos.x,s.z-.48-state.pos.z)
 }
 addEventListener('keydown',e=>{
  if(e.repeat||state.finished||work)return
  if(e.code==='Digit5'){focus=focus+1>=all.length?-1:focus+1;guide()}
  if(e.code==='Digit6'&&focus>=0&&!active)guide()
  if(active&&/^Digit[678]$/.test(e.code))pressed=Number(e.code.at(-1))
 })
 function frame(dt){
  const p=state.pos
  all[0].shore()
  active=null
  for(const s of all){
   const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz+.48)
   s.group.visible=d<108
   if(d>112)continue
   if(s===all[0]&&state.grounded&&p.y>1.18&&p.y<1.48&&dz>-11.6&&dz<.78&&Math.abs(dx)<2.23){p.x=s.x+THREE.MathUtils.clamp(dx,-1.62,1.62);player.position.x=p.x}
   if(s===all[2]&&Math.abs(p.y-s.y)<1.6&&Math.abs(dx)>.78&&Math.abs(dx)<1.94&&dz>.45&&dz<1.54)p.z=s.z+(dz<1?.45:1.54)
   if(Math.abs(p.y-s.y)<1.6&&Math.abs(dx-.21)<.59&&dz>-.27&&dz<.74){
    if(dz<.23)p.z=s.z-.27;else p.z=s.z+.74
   }
   const near=d<1.12&&Math.abs(p.y-s.y)<.48&&state.grounded&&!state.finished&&!work
   if(near)active=s
   if(near&&pressed){s.pulse=.55;(s.queue??=[]).push(pressed)}
   if(!near)s.queue=[]
   s.pulse=Math.max(0,(s.pulse||0)-dt)
   const use=near&&!s.done&&(keys.Digit6||keys.Digit7||keys.Digit8||s.pulse>0)
   if(use&&!keys.KeyW&&!keys.KeyS&&!keys.KeyA&&!keys.KeyD){
    const k=Math.min(1,dt*8/Math.max(.01,d))
    p.x-=dx*k;p.z-=(dz+.48)*k;p.y=groundAt(p.x,p.z);state.yaw=0
    player.position.copy(p);player.rotation.y=0
   }
   s.blend=THREE.MathUtils.clamp(s.blend+dt*(use&&d<.09?6:-5),0,1)
   s.gap=1
   if(s.blend&&!work){
    chest.rotation.x+=.12*s.blend;skull.rotation.x+=.16*s.blend
    s.lever.position.z=.014+.036*s.blend;s.target.z=s.z-.06+.036*s.blend
    player.updateMatrixWorld(true);reachPalm(s.target,s.blend);player.updateMatrixWorld(true)
    s.gap=new V(-.048,-.341,0).applyMatrix4(hand.elbow.matrixWorld).distanceTo(s.target)
   }else s.lever.position.z=.014
   const touch=!!use&&s.gap<.035
   if(touch)s.contact=s.gap
   const button=touch&&s.queue?.length?s.queue.shift():0
   s.update(dt,touch,button,near)
  }
  pressed=0
  let msg=''
  if(active)msg=active.name+'　'+active.text
  else if(focus>=0){
   const s=all[focus],dx=s.x-p.x,dz=s.z-.48-p.z,a=Math.atan2(dx,dz)-state.yaw
   msg='海防值勤 '+all.filter(v=>v.done).length+'/'+all.length+'　'+s.name+'　'+(s.done?'✓ ': '')+Math.round(Math.hypot(dx,dz))+' m　'+(Math.cos(a)>.96?'前方':Math.sin(a)>0?'向左':'向右')+'　6 定向 · 5 切换/收起'
  }
  if(active&&all.every(s=>s.done))msg+='　· 全部值勤完成'
  hud.hidden=!msg||state.finished||document.body.classList.contains('lookout')
  document.body.classList.toggle('at-watch',!!active&&!state.finished)
  document.body.classList.toggle('watch-route',focus>=0&&!state.finished)
  if(msg!==hud.textContent)hud.textContent=msg
 }
 // A tide-powered pot lift. Let go before the ratchet enters its red sector.
 {
  const s=station('外港 · 起笼',3.6,120.05),g=s.base
  // Timber jetty, staggered copper nails, piles, fenders and braided guard ropes.
  for(let j=0;j<40;j++){
   let z=.76-j*.32
   g.add(box(4.4,.14,.311,j%5===2?wood:light,0,-.07,z))
   for(const k of [-1,1])g.add(cyl(.022,.023,.012,dark,k*1.83,0,z,7))
  }
  for(const k of [-1,1]){
   g.add(box(.2,.26,12.8,wood,k*1.84,-.26,-5.48))
   for(let j=0;j<6;j++){
    const z=.52-j*2.4,x=k*2.04
    g.add(cyl(.112,.15,3.8,wood,x,-1.01,z),cyl(.13,.13,.09,green,x,.87,z))
    for(let t=0;t<3;t++)ring(g,x,.66+t*.044,z,.12,.022,white,true)
    if(j<5)for(let q=0;q<8;q++){
     const a=i=>[x,.72-.16*Math.sin(i*pi/8),z-.3*i]
     line(g,a(q),a(q+1),.036,light)
    }
    if(j%2)ring(g,x+k*.18,-.38,z,.36,.104,dark).rotation.y=pi/2
   }
  }
  for(const k of [-1,1]){
   const x=k*1.55
   g.add(cyl(.096,.148,5.45,wood,x,.66,.45),cyl(.153,.15,.16,dark,x,3.22,.45))
   for(let j=0;j<5;j++)ring(g,x,2.77+j*.06,.45,.125,.024,light,true)
   line(g,[x,1.82,.45],[x*.38,3.18,.45],.105,wood)
   line(g,[x,2.1,.45],[x,3.18,2.05],.11,wood)
   g.add(box(.15,.18,2.65,light,x,3.23,1.39))
  }
  for(const z of [.45,2.6])g.add(box(3.56,.2,.22,wood,0,3.28,z))
  for(let j=0;j<17;j++){
   const f=j/16,x=-1.53+3.06*f,h=3.05-.4*Math.sin(pi*f)
   if(j<16)line(g,[x,h,.4],[x+.19125,3.05-.4*Math.sin(pi*(f+1/16)),.4],.02,dark)
   if(j%2)oval(g,j%4===1?red:white,x,h-.093,.4,.068,.125,.068)
  }
  const reel=new THREE.Group();reel.position.set(.21,1.55,.5);s.group.add(reel)
  ring(reel,0,0,0,.295,.035,dark)
  for(let j=0;j<8;j++)line(reel,[0,0,0],[.3*Math.sin(j*pi/4),.3*Math.cos(j*pi/4),0],.025,gold)
  reel.add(box(.08,.08,.19,red,.27,0,-.085));batch(reel)
  line(g,[.21,1.55,.59],[.21,3.24,.59],.055,dark)
  line(g,[.21,3.24,.59],[0,3.24,2.6],.038,dark)
  ring(g,0,3.15,2.6,.16,.047,gold)
  const pot=new THREE.Group(),rope=cyl(.018,.018,1,light)
  s.group.add(pot,rope)
  for(let j=0;j<=6;j++)ring(pot,0,j*.105,0,.86-.046*j,.019,j%3?green:dark,true)
  for(let j=0;j<24;j++){
   const a=pi*j/12,u=Math.cos(a),v=Math.sin(a)
   line(pot,[.86*u,0,.86*v],[.584*u,.63,.584*v],.017,light)
   line(pot,[.86*u,0,.86*v],[0,0,0],.015,dark)
   if(j%6===0)line(pot,[.584*u,.63,.584*v],[0,1.14,0],.022,white)
  }
  for(let j=0;j<4;j++){
   const x=.35*Math.cos(j*1.57),z=.36*Math.sin(j*1.57)
   oval(pot,red,x,.11,z,.154,.084,.112)
   for(const k of [-1,1])for(let i=-1;i<2;i++)line(pot,[x,.1,z],[x+k*.21,.04,z+.074*i],.028,gold)
  }
  batch(pot);batch(g);s.lift=0;s.heat=0;s.lock=0
  s.update=(dt,touch)=>{
   if(!s.done){
    s.lock=Math.max(0,s.lock-dt)
    const run=touch&&keys.Digit6&&!s.lock
    s.heat=Math.max(0,s.heat+dt*(run?.69:-.92))
    if(s.heat>=1){s.lock=1.3;s.lift=Math.max(0,s.lift-.19)}
    else if(run)s.lift=Math.min(1,s.lift+dt*.305)
    s.text=(s.lock?'过载回滑 · 等待冷却':run?'松开 6 可散热保位':'按住 6 绞盘收笼，发热时松手')+'　提升 '+Math.round(s.lift*100)+'%　温度 '+Math.round(s.heat*100)+'%'
    if(s.lift===1)finish(s,'✓ 蟹笼已锁在吊架上 · 5 查看值勤')
   }
   reel.rotation.z=-s.lift*16
   pot.position.set(0,-2.05+3.11*s.lift,2.6)
   const top=pot.position.y+1.14
   rope.position.set(0,(top+3.15)/2,2.6);rope.scale.y=3.15-top
  }
 }
 // Ridge observatory. A vane samples the same live wind as the glider.
 {
  const s=station('望潮岭 · 校风',49.45,-142),g=s.base
  const mast=new THREE.Group(),cups=new THREE.Group(),arrow=new THREE.Group(),needle=new THREE.Group()
  s.group.add(mast,cups,arrow,needle)
  const mx=1.68,mz=1.25
  mast.position.set(mx,0,mz);cups.position.set(mx,3.14,mz);arrow.position.set(mx,3.81,mz)
  mast.add(cyl(.045,.108,4.12,dark,0,1.9,0),cyl(.18,.24,.35,wood,0,.12,0))
  for(let j=0;j<3;j++){
   const a=2*pi*j/3,u=Math.sin(a),v=Math.cos(a)
   line(mast,[0,2.06,0],[u,-.12,v],.052,green)
   line(mast,[0,2.77,0],[u*1.52,-.15,v*1.52],.012,light)
   line(cups,[0,0,0],[u*.56,0,v*.56],.028,dark)
   const cup=new THREE.Mesh(new THREE.SphereGeometry(.143,16,9,0,pi),gold)
   cup.position.set(u*.56,0,v*.56);cup.rotation.y=a+pi/2;cups.add(cup)
  }
  for(let j=0;j<7;j++)mast.add(cyl(.078,.078,.1,j%2?white:red,0,2.2+j*.1,0))
  arrow.add(box(.07,.068,2.11,dark,0,0,0),box(.054,.45,.64,red,0,.09,-.75))
  for(let k of [-1,1])line(arrow,[0,0,1.2],[.22*k,0,.76],.091,gold)
  for(let j=0;j<3;j++)arrow.add(box(.065,.47,.053,white,0,.09,-.54-.19*j))
  for(const v of [mast,cups,arrow])batch(v)
  // Painted compass rose, amber pointer for the measured heading.
  const hub=[.21,1.94,.41]
  for(let k of [-1,1])line(g,[.21+k*.31,1.15,.44],[.21+k*.31,1.98,.44],.053,wood)
  const disc=cyl(.57,.57,.082,dark,...hub,48);disc.rotation.x=pi/2;g.add(disc)
  ring(g,.21,1.94,.35,.55,.034,gold)
  for(let i=0;i<32;i++){
   const a=i*pi/16,r=i%4?.47:.43
   g.add(box(i%4?.014:.038,i%4?.059:.143,.022,i%4?light:white,.21-r*Math.sin(a),1.94+r*Math.cos(a),.34))
   g.children.at(-1).rotation.z=a
  }
  needle.position.set(.21,1.94,.295)
  needle.add(box(.038,.62,.041,gold,0,.124,0));oval(needle,gold,0,.41,0,.068,.072,.036);batch(needle)
  const mark=new THREE.Group();mark.position.set(.21,1.94,.267);s.group.add(mark)
  ring(mark,0,.41,0,.096,.021,M(0x5effc1));batch(mark)
  // Low alpine heath follows the slope. Keep access to the console clear.
  const heath=new THREE.Group();s.group.add(heath)
  const purple=M(0x9174c2),sage=M(0x527549),stone=M(0x837f74)
  for(let j=0;j<68;j++){
   const a=j*2.39996,r=3.6+3.4*(.5+.5*Math.sin(j*7.4)),x=r*Math.cos(a),z=r*Math.sin(a)
   if(z<0&&Math.abs(x)<2.2)continue
   const y=groundAt(x+s.x,z+s.z)-s.y
   if(j%9===0){
    for(let k=0;k<4;k++)oval(heath,stone,x+.043*k,y+.13+k*.223,z,.43-k*.068,.15-k*.015,.32-k*.052).rotation.y=j+k
   }else for(let i=-1;i<=1;i++){
    const h=.29+.13*Math.sin(i+j),u=x+.145*i
    line(heath,[u,y-.1,z],[u+.092,h+y,z],.019,sage)
    const spike=oval(heath,j%3?purple:white,u+.092,y+h,z,.036,.108,.038);spike.rotation.z=-.24
    oval(heath,sage,u-.024,y+.097,z,.042,.122,.044).rotation.z=.56
   }
  }
  batch(heath);batch(g)
  s.angle=pi;s.hold=0
  s.update=(dt,touch,press,near)=>{
   cups.rotation.y+=dt*(2+3*breeze84.strength)
   const a=Math.atan2(wind83.dx,wind83.dz)
   arrow.rotation.y=a
   if(s.done)return
   mark.rotation.z=a
   if(touch)s.angle+=dt*1.52*(Number(!!keys.Digit7)-Number(!!keys.Digit8))
   needle.rotation.z=s.angle
   const d=Math.atan2(Math.sin(a-s.angle),Math.cos(a-s.angle))
   s.error=d
   s.hold=touch&&keys.Digit6&&Math.abs(d)<.215?s.hold+dt:0
   s.text=(Math.abs(d)<.215?'指针入环 · 按住 6 一秒':(d>0?'按住 7 左旋':'按住 8 右旋')+'　偏差 '+Math.round(Math.abs(d)*180/pi)+'°')+'　校准 '+Math.min(100,Math.round(s.hold*100))+'%'
   if(s.hold>=1){passage91.a.tokens++;finish(s,'✓ 风向已标定 · 获得风令 ×1，选邮路后按 4 加速')}
  }
 }
 // Signal house. Watch three increasingly long phrases and reply on the brass keys.
 {
  const s=station('白塔 · 灯语',-52,-45),g=s.base
  const slate=M(0x275864),tile=M(0xb85c35),copper=M(0xbc7541),ink=M(0x172b34)
  for(const k of [-1,1]){
   for(const z of [-.43,1.35]){
    const x=k*1.98
    g.add(cyl(.1,.125,3.44,wood,x,1.45,z,12),cyl(.19,.235,.42,slate,x,.05,z,8))
    for(const y of [.28,2.77,2.92])g.add(cyl(.146,.146,.08,copper,x,y,z))
    line(g,[x,2.19,z],[x-k*.77,3,z],.093,light)
   }
   line(g,[k*2.32,2.98,-.74],[0,3.94,-.74],.134,white)
   for(let j=0;j<6;j++){
    const x=k*(j+.5)*.398,y=3.94-(j+.5)*.164
    const plank=box(.49,.075,2.72,j%2?tile:copper,x,y,.42)
    plank.rotation.z=-k*.39;g.add(plank)
    for(let l=0;l<13;l++){
     const ridge=cyl(.049,.049,.49,tile,x,y+.041,-.83+l*.207,8)
     ridge.rotation.z=pi/2-k*.39;g.add(ridge)
    }
   }
   const rack=k*1.36
   for(let j=0;j<4;j++){
    const y=.23+j*.46
    g.add(box(.92,.063,.58,wood,rack,y,1.01))
    for(let i=-1;i<=1;i++){
     const x=rack+i*.259
     if(k===1){
      const h=.245+.06*Math.sin(j*2+i)
      g.add(cyl(.095,.107,h,(i+j)%2?green:white,x,y+.035+h/2,1.03),cyl(.056,.075,.083,copper,x,y+.076+h,1.03))
      ring(g,x,y+.136,1.03,.105,.011,gold,true)
     }else{
      const tube=cyl(.092,.092,.466,(i+j)%2?light:white,x,y+.127,1,14)
      tube.rotation.x=pi/2;g.add(tube)
      ring(g,x,y+.127,.763,.066,.012,wood)
     }
    }
   }
   for(const dx of [-.44,.44])g.add(box(.054,1.89,.071,light,rack+dx,.85,1.22))
  }
  g.add(box(4.36,.136,.15,wood,0,3,-.48),box(4.36,.136,.15,wood,0,3,1.35))
  for(let j=0;j<15;j++)g.add(box(.292,.103,1.92,j%3?light:wood,(j-7)*.295,-.052,.47))
  const lamp=(x,y,z,r)=>{
   for(const k of [-1,1])g.add(cyl(r*1.14,r*1.14,.072,dark,x,y+k*r,z,24))
   g.add(cyl(r*.32,r*1.22,r*.65,copper,x,y+r*1.36,z,24))
   for(let j=0;j<8;j++)g.add(cyl(.014,.014,r*2,gold,x+r*Math.cos(j*pi/4),y,z+r*Math.sin(j*pi/4),6))
   for(let j=-3;j<=3;j++)ring(g,x,y+j*r*.24,z,r,.014,light,true)
   const lens=cyl(.95*r,.95*r,1.93*r,new THREE.MeshStandardMaterial({color:0x325254,emissive:0xffae43,emissiveIntensity:0}),x,y,z,32)
   s.group.add(lens);return lens.material
  }
  g.add(cyl(.062,.105,1.98,green,.21,.95,.52))
  const main=lamp(.21,2.09,.52,.39)
  for(const k of [-1,1])line(g,[1.55*k,2.99,-.45],[1.55*k,2.42,-.45],.024,dark)
  const side=[lamp(-1.55,2.18,-.45,.244),lamp(1.55,2.18,-.45,.244)]
  const halos=[]
  for(let j=0;j<2;j++){
   const x=j?-1.55:1.55
   const canvas=document.createElement('canvas');canvas.width=canvas.height=128
   const ctx=canvas.getContext('2d'),glow=ctx.createRadialGradient(64,64,0,64,64,64)
   glow.addColorStop(0,'#ffffea');glow.addColorStop(.32,'#ffff8eee');glow.addColorStop(.62,'#ffba3b80');glow.addColorStop(1,'#ff880000')
   ctx.fillStyle=glow;ctx.fillRect(0,0,128,128)
   const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}))
   halo.scale.set(1.54,1.54,1);halo.position.set(x,2.18,-.76);s.group.add(halo);halos.push(halo)
   const plate=document.createElement('canvas');plate.width=128;plate.height=96
   const pen=plate.getContext('2d');pen.fillStyle='#103442';pen.fillRect(0,0,128,96)
   pen.fillStyle='#ffe3a1';pen.font='bold 78px sans-serif';pen.textAlign='center';pen.fillText(String(8-j),64,76)
   const sign=new THREE.Mesh(new THREE.PlaneGeometry(.4,.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(plate)}))
   sign.rotation.y=pi;sign.position.set(x,1.66,-.49);s.group.add(sign)
   const panelKey=sign.clone()
   panelKey.scale.set(.46,.46,1);panelKey.position.set(.21+(j?-.31:.31),1.08,.009);s.group.add(panelKey)
   line(g,[x,1.92,-.45],[x,1.64,-.45],.028,dark)
  }
  const lamps=[]
  for(let j=0;j<5;j++){
   const bulb=oval(s.group,M(0x384752),-.11+j*.16,1.34,.29,.051,.051,.051)
   lamps.push(bulb)
  }
  g.add(box(.88,.15,.105,ink,.21,1.34,.344))
  batch(g)
  s.round=0;s.mode='idle';s.cool=0;s.time=0;s.at=0;s.flash=0;s.last=0
  function send(){
   s.code=Array.from({length:s.round+3},(_,j)=>j===0?(Math.sin(elapsed*9)>0?7:8):Math.random()<.5?7:8)
   if(s.code.every(n=>n===s.code[0]))s.code[1]=15-s.code[0]
   replay()
  }
  function replay(){s.mode='listen';s.time=-.42;s.at=0;s.flash=0;s.last=0}
  s.update=(dt,touch,press,near)=>{
   if(!near&&!s.done){s.mode='idle';s.at=0;s.flash=0}
   s.flash=Math.max(0,s.flash-dt);s.cool=Math.max(0,s.cool-dt)
   let lit=0
   if(s.mode==='idle'){
    s.text='按 6 接收灯语 · 记住左右两灯的顺序'
    if(press===6)send()
   }else if(s.mode==='listen'){
    s.time+=dt
    const i=Math.floor(s.time/.85)
    if(i>=s.code.length){s.mode='reply';s.at=0}
    else if(i>=0&&s.time-i*.85<.54)lit=s.code[i]
    s.text='第 '+(s.round+1)+' 轮　观察 '+s.code.length+' 闪　'+'请记住两侧灯的顺序'
   }else if(s.mode==='retry'){
    s.text='次序不符 · 正在重播本轮'
    if(!s.cool)replay()
   }else if(s.mode==='next'){
    s.text='应答正确 · 准备接收下一组'
    if(!s.cool)send()
   }else if(s.mode==='reply'){
    s.text='按顺序回灯　8 左灯 · 7 右灯 · 6 重播　'+s.at+'/'+s.code.length
    if(press===6)replay()
    if(press===7||press===8){
     s.last=press;s.flash=.18
     if(s.code[s.at]!==press){s.mode='retry';s.cool=1;s.at=0}
     else if(++s.at===s.code.length){
      s.round++;s.cool=1;s.mode='next'
      if(s.round===3){s.mode='done';finish(s,'✓ 三轮灯语送达 · 白塔信号灯常亮')}
     }
    }
   }
   if(s.flash>0&&s.mode!=='listen')lit=s.last
   main.emissiveIntensity=s.done?2.4:.015
   s.lit=lit
   for(let j=0;j<2;j++){
    const on=lit===8-j
    side[j].emissiveIntensity=on?6:0
    halos[j].visible=on
   }
   lamps.forEach((m,i)=>m.material.color.setHex(i<s.at?0xffce44:0x384752))
  }
 }
 // Wind-pruned pines, split granite and eelgrass on the littoral shelf.
 {
  const bank=new THREE.Group(),foam=new THREE.Group()
  scene.add(bank,foam)
  const basalt=[M(0x577078),M(0x746f60),M(0x405664)],spruce=[M(0x175745),M(0x27705b),M(0x508556)],straw=M(0xafac59)
  let seed=257
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function rock(g,x,y,z,w,h,d,m){
   const o=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),m)
   o.position.set(x,y,z);o.rotation.set(random()*.38,random()*pi,random()*.33);o.scale.set(w,h,d);g.add(o)
  }
  for(const side of [-1,1]){
   for(let j=0;j<95;j++){
    const x=3.6+side*(3.4+random()*24),z=Math.sqrt(116**2-x*x)+random()*4.6-2.3,y=terrainH(x,z),r=.12+random()**3*.89
    rock(bank,x,y-.04,z,r*1.34,r*.74,r,basalt[j%3])
    if(j%4===0)for(let k=0;k<9;k++){
     const a=x+.43*random(),b=z-.77-random(),t=terrainH(a,b)
     line(bank,[a,t-.08,b],[a+.13,t+.16+.33*random(),b+.12],.027,k%2?straw:spruce[2])
    }
   }
   for(let j=0;j<5;j++){
    const x=3.6+side*(6+j*4.2),z=109-random()*4,y=terrainH(x,z),h=3.6+random()*2.3
    for(let k=0;k<5;k++){
     const u=k/5,v=u+.2
     line(bank,[x+u*u,y+h*u-.11,z],[x+v*v,y+h*v,z],.26-.032*k,wood)
    }
    for(let k=0;k<19;k++){
     const a=k*2.4,u=.33+.66*k/19,r=(1.35*(1-u)+.55)*(.7+random()*.6)
     const b=x+u*u+r*Math.cos(a),c=z+r*Math.sin(a),t=y+u*h
     line(bank,[x+u*u,t-.24,z],[b,t,c],.057,wood)
     for(let m=0;m<3;m++)rock(bank,b+random()*.42,t+.11+random()*.21,c+random()*.45,.56,.26,.46,spruce[(k+m)%3])
    }
   }
   for(let j=0;j<86;j++){
    const x=3.6+side*(2.45+random()*24),z=Math.sqrt(118**2-x*x)+random()*3.7
    line(foam,[x,0,z],[x+.11+random()*.51,0,z+.047],.027,white)
   }
  }
  batch(bank);batch(foam)
  for(const m of foam.children)m.castShadow=false
  all[0].shore=()=>{
   bank.visible=foam.visible=state.pos.z>46&&Math.abs(state.pos.x)<82
   foam.position.set(.24*Math.sin(elapsed),water.position.y+.047,.43*Math.sin(elapsed*.82))
  }
 }
 return {all,frame,hud}
})()
