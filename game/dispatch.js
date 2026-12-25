const dispatch89=(()=>{
 const x=29,z=-100,y=groundAt(x,z),base=new THREE.Group(),wood=M(0x684b32),brass=M(0xcfa065),metal=M(0x234553),porcelain=M(0xd5d4b6)
 base.position.set(x,y,z);scene.add(base)
 const light=new THREE.MeshBasicMaterial({color:0x8d432a})
 for(const s of [-1,1]){
 base.add(box(.16,3.32,.16,wood,s*1.32,1.39,1.05),box(.15,1.34,.18,wood,s*1.02,.45,.69))
 base.add(box(.14,.12,2.2,wood,s*1.32,2.93,.78))
 }
 for(let k=0;k<9;k++)base.add(box(.34,.12,2.16,k%2?metal:wood,-1.36+k*.34,3.06,.78))
 base.add(box(2.62,.1,.75,wood,0,1.02,.78),box(1.32,.54,.34,metal,0,1.35,.94),box(1.16,.4,.045,porcelain,0,1.36,.754),box(.42,.07,.28,metal,.19,1.125,.551))
 for(let i=0;i<9;i++)base.add(box(.017,.07+(i%2)*.043,.018,wood,-.47+.115*i,1.44,.722))
 for(const s of [-1,1])base.add(cyl(.094,.094,.077,brass,s*.4,1.26,.699,16).rotateX(Math.PI/2))
 base.add(cyl(.036,.069,4.97,metal,-1.27,2.37,1.23),box(1.05,.046,.052,metal,-1.27,4.63,1.23))
 for(let j=0;j<4;j++)base.add(box(1.24,.032,.032,brass,-1.27,4.63,1.02+j*.14))
 batch(base)
 const lamp=cyl(.109,.11,.19,light,x+.92,y+1.24,z+.74,16),key=box(.13,.07,.21,brass,x+.19,y+1.21,z+.53)
 scene.add(lamp,key)
 const stages=[
 [25,-111,'绕到西口外侧，沿金石路上望潮岭'],
 [50,-144,'观测台北侧 · 停步按住 O 记录旱獭'],
 [31,-103,'走西径下山，到潮汐洞西口'],
 [40,-103+bend87(40),'向洞顶观察 · 停步按住 O 记录蝙蝠'],
 [54,-103,'前往洞中央航图箱，查明涨潮通道'],
 [30,-103,'K 回到洞口，向西走到岸台'],
 [x,z,'面向岸台电键按 E 发送巡护记录']
 ].map(([x,z,t])=>({x,z,label:()=>t}))
 const tx={x,z,r:.39,label:()=>'E 发送巡护记录',can:()=>!api.sent&&state.done.windmill&&atlas87.summit&&atlas87.chart&&ecology88.complete,
 act(){api.sent=true;light.color.setHex(0x70ffbf);selectedSpot=null;toast('岸台已回电 · 保护栖地，灯塔改引外航道',4200);objective()}}
 spots.push(tx);sites[6]=new THREE.Vector3(x+.19,y+1.21,z+.53)
 function ridge(p,descending){
 const track=atlas87.paths[0]
 let nearest=Infinity,segment=0,along=0
 for(let i=1;i<track.length;i++){
 const [ax,az]=track[i-1],[bx,bz]=track[i]
 const dx=bx-ax,dz=bz-az
 const t=Math.max(0,Math.min(1,((p.x-ax)*dx+(p.z-az)*dz)/(dx*dx+dz*dz)))
 const miss=Math.hypot(p.x-ax-t*dx,p.z-az-t*dz)
 if(miss<nearest){nearest=miss;segment=i;along=t}
 }
 const step=descending?-1:1
 let i=descending?segment-1:segment
 if(nearest>8)i=segment-(along<.5?1:0)
 const nearby=([a,b])=>Math.hypot(a-p.x,b-p.z)<2.4
 if(nearby(track[i]))i+=step
 if(i<0)return stages[2]
 if(i>=track.length)i=track.length-1
 const [x,z]=track[i]
 const label=descending?'沿西径下山，转向潮汐洞':'沿金石路登岭'
 return {x,z,label:()=>label+' · 路标 '+(i+1)+'/'+track.length}
 }
 const api={sent:false,stage:-1,
 notes(){return this.sent?'✓ 岸台已回电\n':state.done.windmill?'巡护通信 · Q 定向\n':''},
 target(){
 const p=state.pos
 if(!atlas87.summit)return ridge(p,false)
 if(!ecology88.record[0])return stages[1]
 if(p.z< -111)return ridge(p,true)
 if(!ecology88.record[1])return p.z< -109||p.x<26||p.x>80?stages[2]:stages[3]
 if(!atlas87.chart)return p.z< -109?stages[2]:stages[4]
 if(atlas87.close&&p.x>=54)return {x:50,z:-103+bend87(50),label:()=>'沿蓝晶向西，越过航图箱'}
 if(atlas87.close&&p.x>34)return stages[5]
 return tx
 },
 face(){const q=this.target(),p=state.pos;state.yaw=q===tx?bearing(tx):Math.atan2(q.x-p.x,q.z-p.z);toast(q.label(),2200)},
 frame(dt){
 const p=state.pos,near=Math.abs(p.x-x)<42&&Math.abs(p.z-z)<36
 base.visible=lamp.visible=key.visible=near
 if(!state.done.windmill||state.finished)return
 key.position.y=y+1.21-(work?.s===tx?.056*Math.sin(Math.PI*Math.min(1,work.time/.46)):0)
 const stage=this.sent?5:!atlas87.summit?0:!ecology88.record[0]?1:!ecology88.record[1]?2:!atlas87.chart?3:4
 if(this.stage!==stage){this.stage=stage;selectedSpot=null;objective()
 if(!this.sent)toast('风电已接通 · 避开栖地，核对潮路后向岸台发报',2600)}
 if(!this.sent){
 const q=this.target(),d=Math.hypot(q.x-p.x,q.z-p.z),msg='巡护 '+(stage+1)+'/5　'+q.label()+' · '+Math.round(d)+' 米　Q 定向'
 if($('objective').textContent!==msg)$('objective').textContent=msg
 if(d<3&&q===tx&&!work)$('prompt').textContent=d<tx.r?'面向电键按 E 发报':'走到电键正前方 · '+d.toFixed(1)+' 米'
 }
 }}
 return api
})()

