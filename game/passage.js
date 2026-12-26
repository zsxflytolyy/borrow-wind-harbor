// Optional coastal post. The original repair quest remains independent.
const passage91=(()=>{
 const routes=[
  ['顺风捷径','耗 1 枚 · 沿岸借风加速',[[ -28,-13],[-55,-44]]],
  ['横风环线','保留令牌 · 经集市收信',[[22,8],[-17,-35],[-55,-44]]],
  ['逆风登岭','登顶补 1 枚 · 解锁岭风',[[25,-111],[54,-144],[-55,-44]]]
 ]
 const tasks=[[43,-103+bend87(43),'潮汐寻物 · 回收铜灯芯'],[27,-101,'夜灯导航 · 点亮岸台'],[3,10,'夜灯导航 · 归港点灯']]
 const a={route:-1,leg:0,stage:0,tokens:1,burst:0,chart:false,boots:false,scope:false,night:0}
 const panel=document.createElement('aside')
 panel.style.cssText='position:fixed;left:16px;bottom:19%;z-index:8;max-width:32vw;padding:10px 15px;color:#fff6dd;background:#092f39e8;border-left:3px solid #eab860;border-radius:4px 12px 12px 4px;font:14px/1.65 system-ui;white-space:pre-line;pointer-events:none'
 document.body.append(panel)
 const d=([x,z])=>Math.hypot(state.pos.x-x,state.pos.z-z)
 const course=()=>routes[a.route]?.[2]
 const target=()=>a.route<0?[3,10]:a.stage===0?course()[a.leg]:tasks[a.stage-1]
 const phase=()=>elapsed%60
 const open=()=>phase()<36
 function guide(){
  const p=state.pos
  if(a.stage===1&&p.x<33&&Math.hypot(p.x-33,p.z+103)>1.15)return [33,-103]
  if(a.stage===2&&p.x>34)return [32,-103]
  return target()
 }
 const angle=([x,z])=>Math.atan2(x-state.pos.x,z-state.pos.z)
 const direction=t=>['前','左前','左','左后','后','右后','右','右前'][(Math.round((angle(t)-state.yaw)*4/Math.PI)+8)%8]
 const pins=new THREE.Group()
 const amber=new THREE.MeshBasicMaterial({color:0xffc55b})
 const jade=new THREE.MeshBasicMaterial({color:0x6affdf})
 const dark=M(0x234048)
 scene.add(pins)
 const lamps=[[3,10],[-55,-44],tasks[0],tasks[1],[22,8],[-17,-35],[25,-111],[54,-144],[-28,-13]].map(([x,z],i)=>{
  const post=new THREE.Group()
  post.position.set(x,groundAt(x,z),z)
  const frame=new THREE.Group()
  frame.add(cyl(.062,.095,1.14,dark,0,.57,0,8),cone(.23,.18,dark,0,1.48,0,8))
  if(i<2)frame.add(box(.29,.045,.035,dark,0,1,.16))
  batch(frame)
  post.add(frame)
  const bulb=cyl(.135,.135,.27,amber,0,1.26,0,8)
  post.add(bulb)
  const parcel=i<3?box(.44,.29,.32,MAT.wood,0,.95,0):null
  if(parcel)post.add(parcel)
  pins.add(post)
  return {post,bulb,parcel,x,z}
 })
 const tide=box(4,.04,5.6,new THREE.MeshPhongMaterial({color:0x198d9c,transparent:true,opacity:.65}),43,4.2,tasks[0][1])
 scene.add(tide)
 let expanded=false,action=null
 function eligible(t){
  return t&&state.grounded&&!work&&d(t)<1.35&&Math.abs(state.pos.y-groundAt(t[0],t[1]))<.65&&Math.cos(angle(t)-state.yaw)>.45
 }
 function finish(){
  if(a.stage===0){
   if(++a.leg<course().length){
    if(a.route===2&&a.leg===2)a.tokens++
    toast('沿途邮戳已盖 · Y 对准下一站',1600)
    return
   }
   a.scope=true
   toast('信已送达 · Y 用望远镜定位洞内灯芯',2600)
  }else if(a.stage===1){
   a.chart=true
   lamps[2].parcel.visible=false
   toast('收好灯芯和潮汐表 · 先点岸台引灯',2600)
  }else if(a.stage===2)toast('岸台已点亮 · 追随金灯回码头',2500)
  else{a.boots=true;toast('归港成功 · 换上轻步靴，步速提升',3200)}
  a.stage++
 }
 addEventListener('keydown',e=>{
  if(e.repeat||state.finished||work||action)return
  if(e.code==='Digit0'){expanded=!expanded;return}
  if(e.code==='KeyY'&&target()){
   state.yaw=angle(guide())
   if(a.scope)toast('望远镜标点 · '+Math.ceil(d(target()))+' 米',1600)
  }
  if(a.route<0&&/^Digit[123]$/.test(e.code)){
   if(!eligible(target())){expanded=true;toast('先按 Y 朝向码头邮箱，靠近后选路',1800);return}
   a.route=Number(e.code.slice(-1))-1
   if(!a.route)a.tokens--
   expanded=false
   toast('带上灯塔急信 · Y 校准方向',2000)
  }else if(e.code==='Digit4'&&a.tokens&&a.route>=0&&a.burst<=0){
   a.tokens--;a.burst=12
  }else if(e.code==='Enter'&&a.route>=0&&eligible(target())){
   if(a.stage===1&&!open())return toast('涨潮，等水退出灯箱',1800)
   action={time:0,point:target()}
  }
 })
 const night={value:0}
 sky7.material.uniforms.dusk=night
 sky7.material.fragmentShader='uniform float dusk;'+sky7.material.fragmentShader.replace('1.);}', '1.);gl_FragColor.rgb*=mix(vec3(1.),vec3(.12,.21,.42),dusk);}')
 const haze=scene.fog.color.clone(),blue=new THREE.Color(0x243c5c)
 function frame(dt){
  a.burst=Math.max(0,a.burst-dt)
  a.night+=((a.stage===2||a.stage===3?1:0)-a.night)*Math.min(1,dt*1.6)
  if(!state.finished){
   night.value=a.night
   sun.intensity=1-.65*a.night
   scene.fog.color.copy(haze).lerp(blue,a.night)
  }
  tide.visible=atlas87.close&&!open()
  tide.position.y=groundAt(...tasks[0].slice(0,2))+.04+(open()?0:Math.sin((phase()-36)*Math.PI/24))*.97
  if(action){
   if(!eligible(action.point)||a.stage===1&&!open())action=null
   else{
    action.time+=dt
    player.rotation.y=angle(action.point);const reach=Math.sin(Math.PI*Math.min(1,action.time/.64))
    hand.arm.rotation.x-=1.35*reach
    chest.rotation.x+=.2*reach
    if(action.time>=.64){finish();action=null}
   }
  }
  const t=target(),nav=guide()
  for(const l of lamps){
   l.post.visible=d([l.x,l.z])<55
   l.bulb.material=t&&t[0]===l.x&&t[1]===l.z?jade:amber
  }
  panel.hidden=document.body.classList.contains('lookout')||!document.getElementById('survey89').hidden||state.finished||innerWidth<680&&!expanded||!expanded&&a.route<0&&d([3,10])>8||a.boots&&!expanded
  if(panel.hidden)return
  const wind=['东','东南','南','西南','西','西北','北','东北'][(Math.round(Math.atan2(wind83.dz,wind83.dx)*4/Math.PI)+8)%8]
  const line='风往'+wind+'  '+breeze84.strength.toFixed(1)+'  ·  令牌 '+a.tokens+(a.burst?'  借风 '+Math.ceil(a.burst)+'s':a.tokens&&a.route>=0?'  4 借风 12s':'')
  const label=a.route<0?'港口邮局  /  靠近邮箱选路':a.stage===0?routes[a.route][0]+'  ·  借风送信 '+(a.leg+1)+'/'+course().length:t?t[2]:'邮路已通 · 轻步靴'
  const timer=a.stage===1||a.chart?'\n'+(open()?'退潮 · 可取灯芯 ':'涨潮 · 等待 ')+Math.ceil((open()?36:60)-phase())+' 秒':''
  let body=label+'\n'+line+timer
  if(a.route<0)body+='\n'+routes.map(([n,c],i)=>(i+1)+' '+n+'  '+c).join('\n')
  if(a.stage===1&&nav!==t)body+='\n经西洞口入洞，循蓝晶前进'
  if(t)body+='\n'+(action?'正在操作…':eligible(t)?a.route<0?'按 1 / 2 / 3 取信':'Enter 互动':'Y 定向  ·  '+direction(nav)+' '+Math.ceil(d(nav))+' m')
  if(expanded)body+='\n图鉴  '+(ecology88.record[0]?'旱獭':'◢ ◕ ◣')+'  '+(ecology88.record[1]?'蝙蝠':'◥ ◆ ◤')+'  '+(atlas87.chart?'航图':'▰ ？')
  if(body!==panel.textContent)panel.textContent=body
 }
 function speed(move){
  if(a.route<0)return 1
  const tail=move.x*wind83.dx+move.z*wind83.dz
  const boost=a.stage===0?(a.route===0?.19:a.route===1?.08:a.leg>=2?.18:0):0
  const zone=atlas87.zone
  const local=zone==='cave'?0:zone==='ridge'||zone==='summit'?.16:zone==='light'?.12:zone==='dock'?.05:.09
  return 1+boost+(a.burst>0?.45:0)+(a.boots?.14:0)+tail*local
 }
  function tideGate(oldX){
  if(a.stage!==1||open()||Math.abs(state.pos.z+103)>4.1||state.pos.y>9)return
  if(oldX<=34&&state.pos.x>34)state.pos.x=34
  if(oldX>=74&&state.pos.x<74)state.pos.x=74
 }
 return {a,frame,speed,target,open,panel,tideGate,guide,routes}
})()
