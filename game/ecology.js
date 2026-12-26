const ecology88=(()=>{
 const V=THREE.Vector3,group=()=>new THREE.Group(),dark=M(0x251d20),fur=M(0x756859),cream=M(0xb5a78e),grey=M(0x5e574d),wing=M(0x633e31),eye=M(0xffe1ad)
 const creatures=[],record=[false,false],names=['岩坡旱獭','潮洞蝙蝠']
 const mantle=M(0xb7783f),bib=M(0xf0d4a3),mask=M(0x39241a)
 const panel=document.createElement('div')
 panel.style.cssText='position:fixed;bottom:19%;left:50%;transform:translateX(-50%);padding:8px 16px;border-radius:18px;background:#0d2c32ed;border:1px solid #c5b588;color:#fff5d5;font:600 14px system-ui;white-space:nowrap;pointer-events:none;z-index:9'
 panel.hidden=true;document.body.appendChild(panel)
 function joint(parent,x,y,z){const o=group();parent.add(o);o.position.set(x,y,z);return o}
 function animal(type,x,z,i){
 const g=joint(scene,x,0,z),body=joint(g,0,0,0),a={g,body,x,z,i,type,fear:0,t:0,limbs:[],mode:''};creatures.push(a)
 if(!type){
 const h=a.head=joint(body,0,.259,.285)
 oval(body,mantle,0,.235,-.088,.17,.192,.37);oval(body,fur,0,.27,.094,.153,.17,.263)
 oval(body,bib,0,.209,.205,.135,.128,.12)
 oval(body,grey,0,.162,-.406,.078,.076,.212).rotation.x=-.27
 oval(h,fur,0,.062,.065,.136,.114,.168);oval(h,cream,0,.019,.178,.101,.07,.088)
 oval(h,dark,0,.052,.25,.029,.02,.017)
 for(const s of [-1,1]){
 oval(h,mask,.111*s,.13,-.006,.037,.038,.026);oval(h,bib,.111*s,.132,.014,.022,.022,.009)
 oval(h,mask,.101*s,.075,.145,.039,.034,.03)
 oval(h,dark,.108*s,.082,.159,.022,.023,.021);oval(h,eye,.115*s,.089,.175,.008,.008,.007)
 oval(h,cream,.091*s,.11,.146,.048,.012,.029)
 for(const k of [-1,1]){
 const paw=joint(g,s*.126,.115,.182*k);a.limbs.push(paw)
 oval(paw,grey,0,.059,0,.066,k<0?.145:.138,.078);oval(paw,dark,0,-.085,.034,.048,.032,.083)
 }
 }
 g.scale.set(.92,.79,1.07);g.rotation.y=.48-i*.87
 const shade=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0x291e13,transparent:true,opacity:.22,depthWrite:false}));shade.rotation.x=-Math.PI/2;shade.scale.set(.23,.49,1);shade.position.y=.018;a.shade=shade;const den=joint(scene,x-1.72,hoof85(x-1.72,z),z)
 oval(den,grey,0,.086,0,.68,.34,.51);oval(den,dark,.44,.14,0,.262,.2,.265)
 for(let j=0;j<8;j++)oval(den,j%2?grey:fur,Math.sin(j*3)*.46,.12,Math.cos(j*3)*.44,.19,.16,.15)
 batch(den);a.den=den
 }else{
 g.scale.setScalar(.94)
 oval(body,dark,0,0,0,.086,.093,.166)
 oval(body,mantle,0,.017,.133,.074,.069,.073)
 oval(body,bib,0,-.063,.063,.064,.035,.089)
 for(const s of [-1,1]){
 oval(body,dark,s*.039,.032,.188,.015,.015,.014)
 oval(body,fur,s*.046,.088,.123,.025,.053,.021).rotation.z=-s*.29
 const w=joint(body,s*.047,0,0);a.limbs.push(w)
 // Finger rays reach the tips of three curved membrane lobes.
 const pts=[[0,0,.09],[.18,.066,.226],[.38,.03,.187],[.56,0,.062],
  [.459,-.013,.053],[.391,-.025,.013],[.346,-.03,-.072],
  [.287,-.031,-.039],[.228,-.036,-.056],[.179,-.03,-.144],
  [.134,-.02,-.103],[.076,-.018,-.119],[0,0,-.18]]
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts.flatMap(([u,y,v])=>[s*u,y,v]),3))
 const face=[]
 for(let k=2;k<pts.length;k++)face.push(0,k-1,k)
 if(s<0)face.reverse()
 const back=pts.length
 const vertices=Array.from(geo.attributes.position.array)
 geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices.concat(vertices),3))
 geo.setIndex(face.concat(face.slice().reverse().map(n=>n+back)))
 geo.computeVertexNormals()
 const skin=new THREE.Mesh(geo,wing);w.add(skin)
 for(const j of [1,3,6,9,12]){const [u,y,v]=pts[j],r=new V(s*u,y,v-.09),bone=cyl(.005,.009,r.length(),cream,s*u/2,y/2,(v+.09)/2,6);bone.quaternion.setFromUnitVectors(new V(0,1,0),r.normalize());w.add(bone)}
 }
 }
 batch(g);if(a.shade)g.add(a.shade);if(type)g.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.emissive.setHex(0x36251b)}});g.visible=false
 }
 animal(0,50,-150,0);animal(0,56,-151,1)
 for(let i=0;i<3;i++){
  const x=46+i*.88
  const z=-103+bend87(x)+[-1.48,.27,1.42][i]
  animal(1,x,z,i)
  const ledge=group()
  ledge.position.set(x,8.48+rise88(x)-i*.14,z)
  const rock=M(0x414447)
  ledge.add(cyl(.46,.105,1.95,rock,0,1.14,0,7))
  for(const side of [-1,1]){
   const spur=cyl(.21,.075,.75,rock,side*.12,.62,.04,5)
   spur.rotation.z=-side*.19
   ledge.add(spur)
  }
  batch(ledge)
  scene.add(ledge)
  creatures[creatures.length-1].ledge=ledge
 }
 let focus=null,progress=0,tipAt=-10
 let interest=0
 const api={creatures,record,get complete(){return record[0]&&record[1]},
 shoulder(look,eye,dt){
  const p=state.pos
  if(p.z> -90){interest=0;return}
  const fx=Math.sin(state.yaw),fz=Math.cos(state.yaw)
  let best=null,range=9
  for(const a of creatures){
   if(!a.g.visible||a.fear>0)continue
   const dx=a.g.position.x-p.x,dz=a.g.position.z-p.z,r=Math.hypot(dx,dz)
   if(r>2.6&&r<range&&dx*fx+dz*fz>r*.88){best=a;range=r}
  }
  const walking=keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight
  const amount=best&&state.grounded&&!walking?clamp7((8.7-range)/1.7):0
  interest+=(amount-interest)*(1-Math.exp(-dt*5))
  if(!best||interest<.001)return
  // A shorter camera boom keeps the animal above the shoulder. The player,
  // camera field of view and the wildlife's scale are unchanged.
  const side=.74
  const from=new V(p.x-1.38*fx-side*fz,p.y+1.69,p.z-1.38*fz+side*fx)
  const to=new V(p.x+range*fx,best.g.position.y+(best.type?-.65:.52),p.z+range*fz)
  eye.lerp(from,interest)
  look.lerp(to,interest)
 },
 notes(){return names.map((n,i)=>(record[i]?'✓ ':'○ ')+n).join(' · ')+'\n'+(this.complete?'　O 定向鹿群 · Shift 轻步':'　静止按住 O 观察')},
 frame(dt){
 const p=state.pos,quiet=keys.ShiftLeft||keys.ShiftRight,move=keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight
 let best=null,dist=Infinity
 for(const a of creatures){
 const {x,z,i,g,body,type,limbs}=a,dx=p.x-x,dz=p.z-z,r=dx*dx+dz*dz
 g.visible=r<900&&(!type||atlas87.close);if(a.den)a.den.visible=r<2304
 if(a.ledge)a.ledge.visible=g.visible
 if(!g.visible)continue
 const near=Math.sqrt(r),danger=near<(move&&!quiet?5.4:2.65)
 a.fear=danger?2.8:Math.max(0,a.fear-dt)
 const fleeing=a.fear>0,t=elapsed+i*1.63
 a.t=clamp7(a.t+dt*(fleeing?1.86:-.67))
 if(!type){
 const alert=!fleeing&&near<8&&(!quiet&&move||Math.sin(t*1.2) > -.36)
 a.mode=fleeing?'钻回岩隙':alert?'抬头警戒':'低头觅食'
 g.position.x=x-1.49*ramp81(a.t);g.position.y=hoof85(g.position.x,z)-.35*ramp81((a.t-.65)/.35)
 g.rotation.y+=(fleeing?4.71-g.rotation.y:.48-i*.87+.18*Math.sin(t)-g.rotation.y)*Math.min(1,dt*11)
 const cx=g.position.x,cy=g.position.y,ang=g.rotation.y,sy=Math.sin(ang),co=Math.cos(ang)
 g.rotation.order='YXZ'
 g.rotation.x=-Math.atan2(hoof85(cx+sy*.24,z+co*.24)-hoof85(cx-sy*.24,z-co*.24),.48)
 g.rotation.z=Math.atan2(hoof85(cx+co*.16,z-sy*.16)-hoof85(cx-co*.16,z+sy*.16),.32)
 // Rock back around the hind paws and draw the forepaws to the breast.
 a.upright=(a.upright||0)+(Number(alert)-(a.upright||0))*(1-Math.exp(-dt*7))
 const lift=a.upright
 body.rotation.x=.04-1.06*lift
 body.position.y=.19*lift
 body.position.z=.09*lift
 a.head.rotation.x=.48+.21*Math.sin(5*t)*(1-lift)+.42*lift
 a.head.rotation.y=.26*Math.sin(2*t)
 limbs.forEach((l,j)=>{
  l.rotation.x=a.t>0&&a.t<1?.8*Math.sin(25*t+j*3):0
  if(j%2){l.position.y=.115+.27*lift;l.position.z=.182-.084*lift;l.rotation.x-=.78*lift}
 })
 if(a.t>.96)g.visible=false
 }else{
 a.mode=fleeing?'振翅避让':'洞壁倒挂'
 const f=ramp81(a.t),u=x+f*(3.2*Math.sin(t*2+i)+1.35)
 g.position.set(u,8.48+rise88(x)-i*.14-f*(1.51+.45*Math.sin(t*4)),-103+bend87(u)+(z+103-bend87(x))*(1-f)+f*Math.cos(t*2.3))
 // The colony hangs across the passage, not edge-on to the entrance.
 g.rotation.y=(1-f)*(-Math.PI/2+.12*Math.sin(t))+
  f*Math.atan2(Math.cos(t*2+i),-Math.sin(t*2.3))
 body.rotation.x=1.54*(1-f)+.1*Math.sin(t*3)
 const stretch=near<8?(i===0?.91+.09*Math.sin(t*1.3):.59+.39*Math.sin(t*1.3+i)):0
 limbs.forEach((l,j)=>l.rotation.z=(j?1:-1)*((-1.39+1.32*stretch)*(1-f)+f*.94*Math.sin(t*24)))
 }
 if(near<dist&&near<12&&Math.abs(p.y-g.position.y)<5.5){best=a;dist=near}
 }
 const hold=keys.KeyO&&!move&&state.grounded&&!state.finished
 if(!best||state.finished){panel.hidden=true;progress=0;focus=null;if(hold&&elapsed-tipAt>2){tipAt=elapsed;if(this.complete){const list=wild82.herd.filter(a=>!a.down&&!a.rest).sort((a,b)=>a.g.position.distanceToSquared(p)-b.g.position.distanceToSquared(p));if(list.length){const q=list[0].g.position;state.yaw=Math.atan2(q.x-p.x,q.z-p.z);toast('鹿群方向 · 约 '+Math.round(q.distanceTo(p))+' 米　Shift 轻步接近',1900)}}else toast(record[0]?'潮汐洞西口向里约 12 米，留意洞顶':'沿 M 西径登顶，在观测台北侧寻找岩穴',1600)}}
 else{
 if(best!==focus){progress=0;focus=best}
 const a=best,busy=a.fear>0||a.t>.05,known=record[a.type]
 const at=a.g.position.clone();at.y+=a.type?0:.27
 if(hold&&!busy){
 const d=at.clone().sub(p);d.y=0;d.normalize()
 camera.position.copy(at).addScaledVector(d,-Math.min(dist,a.type?1.22:1.56));camera.position.y+=a.type?-.52:.29
 camera.lookAt(at);camera.updateMatrixWorld();sky7.position.copy(camera.position)
 progress+=dt
 if(progress>=1.3&&!known){
 record[a.type]=true;toast(this.complete?'完成两种观察 · 按住 Shift 可接近鹿群至 4.5 米':'手记已录入 · '+(a.type?'登顶后往北找岩穴':'潮汐洞西口往里约 12 米找倒挂蝙蝠'),4100)
 }
 }else progress=0
 const text=names[a.type]+' · '+a.mode+'　'+(busy?'退后几步，停下等候':record[a.type]?'已记录 ✓　I 手记':hold?'观察 '+Math.floor(100*progress/1.3)+'%':'停步按住 O 观察 · Shift 慢行')
 if(panel.textContent!==text)panel.textContent=text;panel.hidden=document.body.classList.contains('lookout')
 }
 }}
 return api
})()





