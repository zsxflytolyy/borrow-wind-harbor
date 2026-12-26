'use strict';
/* 借风回港 R8.9 — 按 4886 锁版: 步行5m/s, 滑翔9m/s, 4:1基准(下沉2.25)/5:1对测(下沉1.8, T切换),
   风柱半径3m/净升6m/s/限高24m/旋叶表现, 首落点36m, 五地标五主动作, 密度100/70/45/25 */
const P={walk:5,glide:9,sink41:2.25,sink51:1.8,ratio:4,windR:3,windLift:6,windCap:24};
const qs=new URLSearchParams(location.search);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x87c5e8);scene.fog=new THREE.Fog(0xa8d4ee,140,340);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,600);
scene.add(new THREE.HemisphereLight(0xcfe8ff,0x5a7a4a,.72));
const sun=new THREE.DirectionalLight(0xfff2d8,1.0);sun.position.set(70,110,40);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-130;sun.shadow.camera.right=130;sun.shadow.camera.top=130;sun.shadow.camera.bottom=-130;scene.add(sun);
const M=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:.05});
const MAT={grass:M(0x5da24e),sand:M(0xe6d29a),rock:M(0x8a8d90),wood:M(0x8a5a33),darkWood:M(0x5e3d22),white:M(0xf5f0e6),red:M(0xc0392b),roof:M(0xa64b32),stone:M(0xb8b2a4),metal:M(0x707880,.4),gold:M(0xf2b134,.35),teal:M(0x1f8a8a),leaf:M(0x2e7d46),trunk:M(0x6b4423),sail:M(0xf3e5c0)};
function box(w,h,d,mat,x=0,y=0,z=0,ry=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;return m;}
function cyl(rt,rb,h,mat,x=0,y=0,z=0,seg=14){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m;}
function cone(r,h,mat,x=0,y=0,z=0,seg=14){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg),mat);m.position.set(x,y,z);m.castShadow=true;return m;}
let seed=20261224;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
const rr=(a,b)=>a+rnd()*(b-a);
/* ---- 地形 ---- */
function innerH(x,z){const r=Math.hypot(x,z);let h=Math.max(0,11*(1-Math.pow(r/118,2)));
 h+=9*Math.exp(-((x+58)**2+(z+52)**2)/900);           // 灯塔山
 h+=7*Math.exp(-((x-52)**2+(z+48)**2)/800);           // 风车丘
 h+=1.2*Math.exp(-((x)**2+(z+34)**2)/500);              // 起跳台
 const harbor=Math.exp(-((x)**2+(z-52)**2)/1400);h=h*(1-harbor*.82)+harbor*1.6; // 港湾压平
 const corr=Math.exp(-Math.pow(x/20,2))*Math.max(0,Math.min(1,(z+14)/22)); // 码头走廊压平, pier不被埋
 h=h*(1-corr*.97)+corr*1.15;
 if(r>112)h*=Math.max(0,(122-r)/10);return h;}

function ramp81(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function coast81(a){
 const bay=ramp81((Math.sin(a)-.42)/.43)
 return 117+(1-bay)*ramp81((Math.abs(a-2.49)-.09)/.24)*(89.7943115234375+10*Math.cos(5*a)+6*Math.sin(9*a))
}
function clear87(x,z){return Math.abs(x-54)<27&&Math.abs(z+103)<10||Math.hypot(x-54,z+146)<9}
function terrainH(x,z){
 const r=Math.hypot(x,z),h=innerH(x,z)
 if(r<92)return h
 const a=Math.atan2(z,x),reach=coast81(a)-117
 const ridge=3.65+6.3*Math.exp(-((x+96)**2+(z+130)**2)/840)+4.5*Math.exp(-((x-147)**2+(z+42)**2)/520)+2.8*Math.exp(-((x+174)**2+(z-12)**2)/620)+1.15*Math.sin(x*.089+z*.05)+.8*Math.cos(z*.16)+2.4*Math.exp(-((x-43)**2+(z+117)**2)/370)
 const w=ramp81((r-92)/21)*ramp81(reach/14)
 let y=h*(1-w)+w*ridge*ramp81((117+reach-r)/18)-1.65*ramp81((z-115)/6)*ramp81((10-Math.abs(x-3.6))/6)
 if(x>5&&x<103&&z< -90){
 const R=Math.hypot((x-54)*.88,z+146)
 y+=(30.6-y)*ramp81((40-R)/34)
 const flat=ramp81((30-Math.abs(x-54))/6)*ramp81((14-Math.abs(z+103))/5)
 y+=(4.2-y)*flat
 }
 return y
}
const terrGeo=new THREE.PlaneGeometry(500,500,220,220);terrGeo.rotateX(-Math.PI/2);
{const pos=terrGeo.attributes.position,col=[];const cSand=new THREE.Color(0xe6d29a),cGrass=new THREE.Color(0x3e7d33),cRock=new THREE.Color(0x77797d),cDeep=new THREE.Color(0x2c5f2e);
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),h=terrainH(x,z);pos.setY(i,h);
  const c=h<1.2?cSand:h>13?cRock:cGrass;col.push(c.r,c.g,c.b);}
 // Keep the original scenery seed independent of the larger mesh.
 for(let i=0;i<=110;i++)for(let j=0;j<=110;j++){
 const h=innerH(Math.fround(i*25/11-125),Math.fround(j*25/11-125));if(h>=1.2&&h<=13)rnd()
 }
 terrGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));terrGeo.computeVertexNormals();}
const terrain=new THREE.Mesh(terrGeo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
terrain.receiveShadow=true;scene.add(terrain);
const water=new THREE.Mesh(new THREE.CircleGeometry(600,96),new THREE.MeshStandardMaterial({color:0x1f7fa8,roughness:.25,metalness:.1,transparent:true,opacity:.92}));
water.rotation.x=-Math.PI/2;water.position.y=.15;scene.add(water);
const skyClouds=[];
for(let i=0;i<16;i++){const g=new THREE.Group();for(let j=0;j<4;j++){const s=new THREE.Mesh(new THREE.SphereGeometry(rr(3,6),10,8),M(0xffffff,1));s.position.set(j*4-6,rr(-1,1),rr(-2,2));s.scale.y=.45;g.add(s);}g.position.set(rr(-160,160),rr(48,72),rr(-160,160));skyClouds.push(g);scene.add(g);}
/* ---- 密度道具 100/70/45/25 ---- */
const propCounts={harbor:0,coast:0,mountain:0,summit:0};
function tree(x,z,s=1){
 // Keep the tower's approach clear from the outer pier. Retain both pines.
 if(z>-48&&z< -27&&Math.abs(x+58-(z+52)*.47)<5.5)x-=7
 if(Math.hypot(x+52,z+46)<7.5)x+=x<-52?-8:8
 const g=new THREE.Group(),h=terrainH(x,z);g.add(cyl(.22*s,.32*s,2.2*s,MAT.trunk,0,1.1*s,0));
 g.add(fir8(s,3,1.55,1.78));g.add(fir8(s,3,3.82,1.12));g.position.set(x,h,z);g.rotation.y=rr(0,6.28);if(!clear87(x,z))scene.add(g);}
const stones86=[]
function stone86(m,r){stones86.push({x:m.position.x,z:m.position.z,r:r+.92})}
function clearance86(x,z,near){
 let min=Infinity
 for(const b of near)min=Math.min(min,Math.sqrt((x-b.x)**2+(z-b.z)**2)-b.r)
 return min
}
const rocks85=new THREE.Group();scene.add(rocks85);function rock(x,z,s=1){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(rr(.7,1.6)*s,0),MAT.rock);m.position.set(x,terrainH(x,z)+.4,z);m.rotation.set(rr(0,3),rr(0,3),0);m.castShadow=m.receiveShadow=true;stone86(m,m.geometry.parameters.radius);rocks85.add(m);}
function crate(x,y,z){const g=new THREE.Group();g.add(box(1.2,1.2,1.2,MAT.wood));g.add(box(1.3,.16,1.3,MAT.darkWood,0,.45,0));g.add(box(1.3,.16,1.3,MAT.darkWood,0,-.45,0));g.position.set(x,y,z);g.rotation.y=rr(0,3);scene.add(g);}
function barrel(x,y,z){const g=new THREE.Group();g.add(cyl(.45,.45,1.1,MAT.wood,0,0,0));g.add(cyl(.48,.48,.12,MAT.metal,0,.3,0));g.add(cyl(.48,.48,.12,MAT.metal,0,-.3,0));g.position.set(x,y,z);scene.add(g);}
function scatter(zone,n,fn){for(let i=0;i<n;i++){fn();propCounts[zone]++;}}
scatter('harbor',120,()=>{const x=rr(-34,34),z=rr(28,82);if(Math.abs(x)<10&&z<80)return;const y=Math.max(terrainH(x,z),1.4);
 rnd()<.5?crate(x,y+.6,z):barrel(x,y+.55,z);});
scatter('coast',84,()=>{const a=rr(0,6.28),r=rr(82,108),x=Math.cos(a)*r,z=Math.sin(a)*r;rnd()<.6?tree(x,z,rr(.8,1.2)):rock(x,z);});
scatter('mountain',54,()=>{const a=rr(0,6.28),r=rr(38,80),x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>24&&Math.abs(x)<38)return;rnd()<.65?tree(x,z,rr(.9,1.4)):rock(x,z,1.2);});
scatter('summit',30,()=>{const cx=rnd()<.5?-58:52,cz=cx<0?-52:-48,x=cx+rr(-26,26),z=cz+rr(-24,24);rnd()<.5?rock(x,z,1.3):tree(x,z,.8);});
/* 港湾房子(终局亮灯) */
const homes8=[],windowMats=[];
function house(x,z,ry,c){const g=new THREE.Group(),y=Math.max(terrainH(x,z),1.5);
 g.add(box(6,4,5,M(c),0,2,0));const roof=cone(4.6,2.6,MAT.roof,0,5.2,0,4);roof.rotation.y=Math.PI/4;roof.scale.z=.85;g.add(roof);
 g.add(box(1.1,2.2,.15,MAT.darkWood,0,1.1,2.55));
 for(const wx of[-1.8,1.8]){const wm=new THREE.MeshStandardMaterial({color:0x334455,roughness:.3,emissive:0x000000});
  windowMats.push(wm);const w=box(1.1,1.1,.12,wm,wx,2.6,2.55);g.add(w);}
 g.position.set(x,y,z);g.rotation.y=ry;homes8.push(g);scene.add(g);}
house(-20,46,.4,0xf2e3c6);house(-27,58,.9,0xe8cfae);house(20,48,-.5,0xdfe8dd);house(28,62,-1,0xf2d8c9);house(-16,70,.2,0xe6e0f0);house(17,74,-.2,0xf5eccf);
/* ---- 码头 + 首落点(起跳点南36m) + 工具箱保险丝 + 航标插槽 ---- */
const START=new THREE.Vector3(0,0,-30);START.y=terrainH(START.x,START.z);
const PAD=new THREE.Vector3(0,2.3,6); // 距起跳点水平36m
const pier=new THREE.Group();
for(let z=-2;z<80;z+=4)pier.add(box(17,.5,3.9,MAT.wood,0,2,z));
for(let z=0;z<80;z+=8)for(const x of[-8,8])pier.add(cyl(.35,.35,3,MAT.darkWood,x,.6,z));
scene.add(pier);
const padMesh=cyl(4,4,.22,MAT.teal,PAD.x,2.35,PAD.z,28);scene.add(padMesh);
const padRing=new THREE.Mesh(new THREE.TorusGeometry(3.4,.16,8,36),MAT.gold);padRing.rotation.x=Math.PI/2;padRing.position.set(PAD.x,2.5,PAD.z);scene.add(padRing);
/* 起跳台旗带 */
for(const dx of[-3,3]){scene.add(cyl(.09,.09,5,MAT.darkWood,START.x+dx,START.y+2.5,START.z));
 const flag=box(1.6,.8,.06,MAT.teal,START.x+dx+(dx<0?.8:-.8),START.y+4.5,START.z);scene.add(flag);}
/* 首飞风环(可漏) */
function ring(x,y,z,ry=0){const m=new THREE.Mesh(new THREE.TorusGeometry(3,.28,10,36),MAT.gold);m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m;}
const firstRing=ring(0,START.y+1.5,-13);
const toolbox=new THREE.Group();toolbox.add(box(1.7,.8,1,MAT.red,0,.4,0));const lid=box(1.7,.18,1,MAT.red,0,.95,-.55);lid.rotation.x=-1.9;toolbox.add(lid);
toolbox.position.set(6,2.25,14);scene.add(toolbox);
const fuseMesh=new THREE.Group();fuseMesh.add(cyl(.16,.16,.9,MAT.gold,0,0,0));fuseMesh.add(cyl(.24,.24,.3,MAT.teal,0,.55,0));fuseMesh.add(cyl(.24,.24,.3,MAT.teal,0,-.55,0));
fuseMesh.position.set(6,3.4,14);scene.add(fuseMesh);
const beacon=new THREE.Group();beacon.add(cyl(.5,.7,2.6,MAT.metal,0,1.3,0));
const beaconLampMat=new THREE.MeshStandardMaterial({color:0x445566,emissive:0x000000});
beacon.add(cyl(.55,.55,.9,beaconLampMat,0,3.1,0));beacon.add(cone(.8,.7,MAT.red,0,3.9,0));
const socket=box(.7,.7,.3,MAT.gold,0,1.6,.55);beacon.add(socket);
beacon.position.set(-6,2.25,14);scene.add(beacon);
/* 起重机+船 */
const crane=new THREE.Group();crane.add(box(.7,11,.7,MAT.metal,0,5.5,0));crane.add(box(9,.6,.6,MAT.metal,3.6,10.6,0));
crane.add(cyl(.05,.05,6,MAT.darkWood,7.4,7.6,0));crane.position.set(-13,2,34);scene.add(crane);
const sails84=[];function boat(x,z,ry,c){const g=new THREE.Group();const hull=box(3,1.4,8,M(c),0,.7,0);hull.scale.x=1;g.add(hull);
 g.add(cone(1.5,2.6,M(c),0,.7,5.2,4));g.children[1].rotation.x=Math.PI/2;g.add(cyl(.12,.12,6,MAT.darkWood,0,4,0));
 const sail=box(.08,4,2.6,MAT.sail,0,4,-1.4);g.add(sail);sails84.push(sail);g.position.set(x,.4,z);g.rotation.y=ry;scene.add(g);return g;}
boat(16,52,.4,0x2e6f8e);boat(-17,66,-.5,0xb3543f);boat(14,78,.2,0x3f7d5a);
/* ---- 沉船 + 摆渡 ---- */
const wreck=new THREE.Group();const wh=box(5,3,17,M(0x6e4a2f),0,1.2,0);wh.rotation.z=.28;wreck.add(wh);
wreck.add(cyl(.22,.3,13,MAT.darkWood,0,7,-2));const wmast=wreck.children[1];wmast.rotation.z=.35;
wreck.add(box(.1,5,4,M(0xd8c9a3),1.8,7.5,-2));wreck.add(box(4,2.4,4,MAT.darkWood,0,3.4,6));
wreck.position.set(-104,-.58,59);wreck.rotation.y=.7;scene.add(wreck);
const ferry=new THREE.Group();ferry.add(box(4.4,.5,6,MAT.wood,0,.3,0));ferry.add(cyl(.1,.1,4.4,MAT.darkWood,0,2.4,0));ferry.add(box(.08,2.8,2,MAT.sail,0,2.6,-1));
ferry.position.set(-74,.3,56);scene.add(ferry);
let ferryT=0;
/* ---- 车站 + 道岔 + 跨谷桥 ---- */
const station=new THREE.Group();const stY=terrainH(58,14);
station.add(box(11,4.6,6,M(0xe8dcc0),0,2.3,0));const sroof=cone(7.6,3,MAT.roof,0,6,0,4);sroof.rotation.y=Math.PI/4;sroof.scale.set(1.15,1,.68);station.add(sroof);
station.add(box(13,.5,4,MAT.stone,0,.25,5));station.add(cyl(.5,.5,3.4,MAT.red,-4,5.6,0));
for(const wx of[-3.4,0,3.4])station.add(box(1.4,1.6,.14,M(0x3a5a74,.3),wx,2.8,3.05));
station.position.set(58,stY,14);station.rotation.y=-.5;scene.add(station);
for(let i=0;i<14;i++){const x=44+i*2.2,z=30-i*1.1;scene.add(box(2,.18,.5,MAT.darkWood,x,terrainH(x,z)+.25,z,-.46));}
const lever=new THREE.Group();lever.add(box(.8,.8,.8,MAT.metal,0,.4,0));
const leverArm=cyl(.07,.07,1.8,MAT.red,0,.9,0);leverArm.rotation.z=.7;lever.add(leverArm);
lever.add(new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),MAT.gold));lever.children[2].position.set(-.62,1.72,0);
lever.position.set(50,terrainH(50,24),24);scene.add(lever);
const bridge=new THREE.Group();bridge.add(box(3.6,.45,26,MAT.wood,0,0,13));
for(const sx of[-1.7,1.7]){bridge.add(box(.22,1,26,MAT.darkWood,sx,.7,13));}
for(let i=0;i<7;i++)bridge.add(box(3.8,.14,.5,MAT.darkWood,0,.3,2+i*3.6));
bridge.position.set(46,terrainH(46,26)+1,26);bridge.rotation.x=-1.15;scene.add(bridge); // 未放下时竖起
let bridgeDown=0;
/* ---- 风车 ---- */
const windmill=new THREE.Group();const wmY=terrainH(52,-48);
windmill.add(cyl(2.6,3.6,13,M(0xf0e6d2),0,6.5,0,16));windmill.add(cone(3.4,3.4,MAT.roof,0,14.6,0,16));
windmill.add(box(1.4,2.6,.18,MAT.darkWood,0,1.3,3.35));
const blades=new THREE.Group();
for(let i=0;i<4;i++){const b=new THREE.Group();b.add(box(.32,7.4,.18,MAT.darkWood,0,3.7,0));
 b.add(box(1.7,5.6,.08,MAT.sail,.95,4.4,0));b.rotation.z=i*Math.PI/2;blades.add(b);}
blades.position.set(0,11.5,3.1);windmill.add(blades);
windmill.position.set(52,wmY,-48);windmill.rotation.y=.5;scene.add(windmill);
let bladeSpeed=.25,bladeTarget=.25,windmillSteps=0;
const highRings=[ring(38,wmY+20,-34,.6),ring(18,wmY+24,-18,.9),ring(-8,wmY+22,-6,1.2)];
highRings.forEach(r=>r.material=M(0x9aa5ad,.5));
/* ---- 灯塔 ---- */
const lighthouse=new THREE.Group();const lhY=terrainH(-58,-52);
for(let i=0;i<5;i++)lighthouse.add(cyl(2.7-i*.22,2.95-i*.22,3.4,i%2?MAT.red:MAT.white,0,1.7+i*3.4,0,18));
lighthouse.add(cyl(2.1,2.1,.5,MAT.metal,0,17.2,0,18));
const lensMat=new THREE.MeshStandardMaterial({color:0xffe9a8,emissive:0x332200,transparent:true,opacity:.92});
const lens=cyl(1.25,1.25,2.1,lensMat,0,18.6,0,12);lighthouse.add(lens);
lighthouse.add(cone(2,1.8,MAT.red,0,20.6,0,16));lighthouse.add(box(1.4,2.6,.2,MAT.darkWood,0,1.3,2.85));
lighthouse.position.set(-58,lhY,-52);scene.add(lighthouse);
const beamMat=new THREE.MeshBasicMaterial({color:0xffedb0,transparent:true,opacity:0,depthWrite:false});
const beam=new THREE.Mesh(new THREE.ConeGeometry(7,85,20,1,true),beamMat);
beam.rotation.z=Math.PI/2.25;beam.position.set(-58+34,lhY+18.6,-52+18);beam.rotation.y=-.5;scene.add(beam);
/* 隐藏信物5件 */
const keepsakes=[];const keepSpots=[[6,14],[-101,59],[58,14],[52,-48],[-58,-52]];
keepSpots.forEach(([x,z],i)=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.55),MAT.gold);
 m.position.set(x+4.5,Math.max(terrainH(x+4.5,z+3),2)+1.6,z+3);m.castShadow=true;scene.add(m);keepsakes.push(m);});
/* ---- 风柱 三低一高 旋叶 ---- */
const columns=[];
function windColumn(x,z,active){const base=Math.max(terrainH(x,z),2.2);const g=new THREE.Group();
 const cylm=new THREE.Mesh(new THREE.CylinderGeometry(P.windR,P.windR,P.windCap,24,1,true),
  new THREE.MeshBasicMaterial({color:0xbfeaff,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}));
 cylm.position.y=P.windCap/2;g.add(cylm);
 const leaves=new THREE.InstancedMesh(new THREE.BoxGeometry(.85,.05,.4),M(0xffffff),26)
 leaves.castShadow=leaves.receiveShadow=true
 const spin=new THREE.Object3D()
 leaves.userData.spin=spin
 for(let i=0;i<26;i++){leaves.setColorAt(i,new THREE.Color(i%2?0x7ed491:0xf6e27a));spin.position.set(Math.cos(i)*2.1,i*P.windCap/26,Math.sin(i)*2.1);spin.rotation.set(0,-i,.6);spin.updateMatrix();leaves.setMatrixAt(i,spin.matrix)}
 leaves.frustumCulled=false
 g.add(leaves);g.position.set(x,base,z);g.visible=active;scene.add(g);
 const c={x,z,base,group:g,leaves,active};columns.push(c);return c;}
const colDock=windColumn(-6,24,false);
windColumn(-40,44,true);windColumn(42,20,true);windColumn(44,-38,true);
/* 旗带指路 */
for(let i=0;i<9;i++){const x=Math.sin(i)*14,z=20+i*6;scene.add(cyl(.07,.07,3.4,MAT.darkWood,x,Math.max(terrainH(x,z),2)+1.7,z));
 scene.add(box(1.1,.55,.05,i%2?MAT.teal:MAT.gold,x+.55,Math.max(terrainH(x,z),2)+3.1,z));}
/* ---- 玩家 ---- */
const player=new THREE.Group();





const wingL=box(2.7,.07,1.15,M(0xf6c453),-1.5,1.55,-.25),wingR=box(2.7,.07,1.15,M(0xf6c453),1.5,1.55,-.25);
wingL.rotation.z=.16;wingR.rotation.z=-.16;wingL.visible=wingR.visible=false;player.add(wingL,wingR);

scene.add(player);
const state={pos:new THREE.Vector3(START.x,START.y,START.z),vy:0,yaw:0,pitch:.32,dist:13,gliding:false,grounded:true,
 hasFuse:false,done:{dock:false,ship:false,station:false,windmill:false,lighthouse:false},keeps:0,t0:performance.now(),finished:false,ringPassed:false};
function groundAt(x,z){let g=x>9&&x<100&&z< -90&&z> -190?hoof85(x,z):terrainH(x,z);
 if(Math.abs(x-3.6)<2.2&&z>108.16&&z<120.97)g=Math.max(g,1.26);if(Math.abs(x)<8.5&&z>-4&&z<80)g=Math.max(g,2.25);                       // 码头
 if(x>34&&x<74&&Math.abs(z+103-bend87(x))<4.05)g=4.21+rise88(x);if(bridgeDown>.9&&Math.abs(x-46)<2&&z>=26&&z<=52)g=Math.max(g,terrainH(46,26)+1); // 跨谷桥
 return g;}
/* ---- HUD ---- */
const $=id=>document.getElementById(id);
const labels=[['码头·保险丝',-6,10,14],['沉船·解缆',-91,3,66],['车站·道岔',58,stY+11,14],['风车·对风',52,wmY+20,-48],['灯塔·透镜',-58,lhY+25,-52]];
const labelEls=labels.map(([t])=>{const d=document.createElement('div');d.className='marker';d.textContent=t;$('markers').appendChild(d);return d;});
let toastTimer=0;
function toast(msg,duration=3600){$('toast').textContent=msg;$('toast').style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.opacity=0,duration);}
function objective(){const d=state.done;
 const txt=!state.hasFuse&&!d.dock?'首飞落码头（漏环也可以），在敞开工具箱里拿金色保险丝':
  !d.dock?'把保险丝插入航标金色插槽，开启回升风柱':
  !d.ship?'去西岸沉船，解开系缆桩上的绳索，让摆渡船离岸':
  !d.station?'去东边车站，扳动道岔放下跨谷桥':
  !d.windmill?'去风车，三次校准叶片对准风向':
  !d.lighthouse?'登灯塔，转动透镜对齐光束':
  '全湾亮灯！自由滑翔，收集青色菱形信物（'+state.keeps+'/5）';
 $('objective').textContent='目标：'+txt;
 $('checklist').innerHTML=[['dock','码头插保险丝'],['ship','沉船解缆'],['station','车站扳道岔'],['windmill','风车对风向'],['lighthouse','灯塔校透镜']]
  .map(([k,t])=>'<span class="'+(d[k]?'done':'')+'">'+(d[k]?'✓ ':'○ ')+t+'</span>').join('');}
var endingCount=0;function checkWin(){if(Object.values(state.done).every(Boolean)&&!state.finished){state.finished=true;
  const sec=Math.round((performance.now()-state.t0)/1000);
  lensMat.emissive.setHex(0xffc233);beamMat.opacity=.34;
  beaconLampMat.emissive.setHex(0xffaa22);
  windowMats.forEach(m=>{m.emissive.setHex(0xffb84d);m.color.setHex(0xffd98a);});
  endingCount++;columns.forEach(c=>{c.active=true;c.group.visible=true});$('winTime').textContent='用时 '+Math.floor(sec/60)+'分'+(sec%60)+'秒 · 信物 '+state.keeps+'/5';
  toast('全湾亮灯！借风回港完成。');}objective();}
/* ---- 交互 ---- */
const spots=[
 {x:6,z:14,r:.42,label:()=>'E 拿取保险丝',can:()=>!state.hasFuse&&!state.done.dock,
  act:()=>{state.hasFuse=true;fuseMesh.visible=false;toast('拿到保险丝！插槽就在对面航标上，同为金色。');objective();}},
 {x:-6,z:14,r:.42,label:()=>'E 插入保险丝',can:()=>state.hasFuse&&!state.done.dock,
  act:()=>{state.done.dock=true;state.hasFuse=false;colDock.active=true;colDock.group.visible=true;
   beaconLampMat.emissive.setHex(0xffaa22);socket.material=MAT.teal;toast('航标点亮，回升风柱开启！走进旋叶风柱即可升空。');checkWin();}},
 {x:-91,z:66,r:.42,label:()=>'E 解开摆渡船缆绳',can:()=>!state.done.ship,
  act:()=>{state.done.ship=true;toast('缆绳解开，摆渡船出发了！');checkWin();}},
 {x:50,z:24,r:4.5,label:()=>'E 扳动道岔',can:()=>!state.done.station,
  act:()=>{state.done.station=true;leverArm.rotation.z=-.7;toast('道岔扳动，跨谷桥正在放下！');checkWin();}},
 {x:52,z:-44,r:7,label:()=>'E 校准风车叶片 ('+windmillSteps+'/3)',can:()=>!state.done.windmill,
  act:()=>{windmillSteps++;bladeTarget=.25+windmillSteps*1.1;
   if(windmillSteps>=3){state.done.windmill=true;highRings.forEach(r=>r.material=MAT.gold);toast('叶片对准风向，高空航线金环开启！');checkWin();}
   else toast('叶片转过一格，还差 '+(3-windmillSteps)+' 次对准。');}},
 {x:-58,z:-48,r:7,label:()=>'E 转动灯塔透镜',can:()=>!state.done.lighthouse&&dispatch89.sent,
  act:()=>{state.done.lighthouse=true;toast('透镜对齐，光束扫过全湾！');checkWin();}},
];
function nearSpot(){let best=null,bd=1e9;for(const s of spots){if(!s.can())continue;
 const d=Math.hypot(state.pos.x-s.x,state.pos.z-s.z);if(d<s.r&&d<bd){bd=d;best=s;}}return best;}
/* ---- 输入 ---- */
const keys={};let dragging=false,lx=0,ly=0;
// Navigation targets use existing quest eligibility. No movement or landing correction.
let selectedSpot=null;let work=null; function bearing(s){if(s===spots[6])return Math.atan2(s.x+.19-state.pos.x,s.z+.53-state.pos.z);return spots.indexOf(s)<3?Math.atan2(s.x-state.pos.x,s.z+.58-state.pos.z):Math.atan2(s.x-state.pos.x,s.z-state.pos.z)} function facing(s){return Math.cos(state.yaw-bearing(s))>.62||spots.indexOf(s)>=3&&Math.hypot(s.x-state.pos.x,s.z-state.pos.z)<.35} 
function advanceWork(dt){
 if(!work)return
 const action=work
 if(!action.applied&&(!onFoot()||nearSpot()!==action.s||!facing(action.s))){
   work=null
   return
 }
 action.time+=dt
 // Take a short approach step from the outside edge of the footprint.
 // No snap, no extended arms. Keep movement and facing under player control.
 if(action.s===spots[0]&&!action.applied){
   const p=state.pos,dx=6-p.x,dz=14-p.z
   const offset=Math.hypot(dx,dz)
   if(offset>.18&&p.z<13.84&&!keys.KeyW&&!keys.KeyA&&!keys.KeyS&&!keys.KeyD&&
      !keys.ArrowUp&&!keys.ArrowDown&&!keys.ArrowLeft&&!keys.ArrowRight){
     const step=Math.min(offset-.17,dt*1.55)
     p.x+=step*dx/offset
     p.z+=step*dz/offset
     action.stepping=true
   }else action.stepping=false
 }
 // The fuse transfers in portFrame, after the hand pose is solved.
 const trigger=action.s===spots[0]?Infinity:.222
 if(!action.applied&&action.time>=trigger){
   action.applied=true
   action.s.act()
 }
 if(action.time>=.64)work=null
}
function onFoot(){
 return state.grounded && Math.abs(state.pos.y-groundAt(state.pos.x,state.pos.z))<=0.25;
}
function targetSpot(){
 if(state.done.windmill&&!dispatch89.sent)return dispatch89.target();if(!selectedSpot?.can()) selectedSpot=spots.find(s=>s.can())||null;
 return selectedSpot;
}
function routeLabel(s){
 return s.label().replace(/^E\s*/,'')+' · '+Math.round(Math.hypot(s.x-state.pos.x,s.z-state.pos.z))+' m';
}
function cycleSpot(){ if(state.done.windmill&&!dispatch89.sent){dispatch89.face();return}breeze84.guide=9;
 const list=spots.filter(s=>s.can());
 if(!list.length){selectedSpot=null;toast('所有地标已完成');return;}
 selectedSpot=list[(list.indexOf(targetSpot())+1)%list.length];
 toast((!state.done.dock&&spots.indexOf(selectedSpot)>1?'后续·建议先完成码头 ｜ ':'导航：')+waypoint(selectedSpot).label().replace(/^E\s*/,""),1800);
}
function waypoint(dest){return dest===spots[0]&&state.pos.z<PAD.z-4?{x:PAD.x,z:PAD.z,label:()=>"码头落点"}:dest;} function useOrFace(){
 const nearby=onFoot() && nearSpot();
 if(work)return
 if(nearby){
   if(!facing(nearby)){state.yaw=bearing(nearby);return}
   const slot=spots.indexOf(nearby)
   if(slot===6||slot<3){
     work={s:nearby,time:0}
     const prompt=$('prompt')
     prompt.textContent=slot===6?'正在发送巡护记录…':['正在拿取…','正在安装…','正在解缆…'][slot]
     prompt.animate([
       {boxShadow:'0 0 0 2px #ffe487',color:'#fff3bc'},
       {boxShadow:'0 0 0 7px #ffe48700',color:'#ffffff'}
     ],{duration:260,easing:'ease-out'})
   }else nearby.act()
   return
 }
 const s=waypoint(targetSpot());
 if(!s)return;
 const dx=s.x-state.pos.x,dz=s.z-state.pos.z;
 if(Math.hypot(dx,dz)>0.01)state.yaw=Math.atan2(dx,dz);
 toast('已转向目标',1100);
}
addEventListener('blur',()=>{for(const code in keys)keys[code]=false;});
addEventListener('keydown',e=>{
 if(state.finished&&e.code!=='KeyR')return;if(e.code==='KeyQ'||e.code==='KeyE'){
  if(e.repeat||keys[e.code])return;
  keys[e.code]=true;
  if(e.code==='KeyQ'){if(!wind83.active)cycleSpot();else toast('随金色飞叶寻找风信',1300)}else if(!wild82.take())useOrFace();
  return;
 }
 keys[e.code]=true;

 if(e.code==="KeyH"&&!e.repeat)document.body.classList.toggle("details");if(e.code==='KeyT'){P.ratio=P.ratio===4?5:4;toast('滑翔比切换为 '+P.ratio+':1（下沉 '+(P.ratio===4?P.sink41:P.sink51)+'m/s）对测中');updateParams();}
 if(e.code==="KeyR"&&!e.repeat)restartRun();
 if(e.code==='Space')e.preventDefault();});
addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lx=e.clientX;ly=e.clientY;});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{if(!dragging)return;state.yaw-=(e.clientX-lx)*.005;
 state.pitch=Math.max(-.15,Math.min(1.1,state.pitch+(e.clientY-ly)*.004));lx=e.clientX;ly=e.clientY;});
addEventListener('wheel',e=>{state.dist=Math.max(7,Math.min(24,state.dist+e.deltaY*.02));});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
function updateParams(){$('params').textContent='步行 '+P.walk+'m/s · 滑翔 '+P.glide+'m/s · '+P.ratio+':1 下沉 '+(P.ratio===4?P.sink41:P.sink51)+'m/s（T切换对测）· 风柱半径'+P.windR+'m 净升'+P.windLift+'m/s 限高'+P.windCap+'m';}
/* ---- 截图机位 ?shot=1..6 ---- */
const shot=qs.get('shot');
if(shot){const shots={
 '1':{p:[START.x,START.y,START.z],yaw:0,pitch:.1,dist:17},
 '2':{p:[0,2.25,25],yaw:Math.PI,pitch:.2,dist:15,fuse:true},
 '3':{p:[-44,terrainH(-44,48),48],yaw:-2.05,pitch:.3,dist:17},
 '4':{p:[44,terrainH(44,34),34],yaw:2.55,pitch:.32,dist:18,bridge:true},
 '5':{p:[38,terrainH(38,-32),-32],yaw:2.43,pitch:.25,dist:20,wind:true},
 '6':{p:[-36,terrainH(-36,-28),-28],yaw:-2.46,pitch:.1,dist:31,all:true}};
 const s=shots[shot]||shots['1'];state.pos.set(...s.p);state.yaw=s.yaw;state.pitch=s.pitch;state.dist=s.dist;
 if(s.fuse||s.all){state.done.dock=true;colDock.active=true;colDock.group.visible=true;beaconLampMat.emissive.setHex(0xffaa22);}
 if(s.bridge||s.all){bridgeDown=1;bridge.rotation.x=0;state.done.station=true;}
 if(s.wind||s.all){bladeSpeed=bladeTarget=3.4;state.done.windmill=true;highRings.forEach(r=>r.material=MAT.gold);}
 if(s.all){state.done.ship=true;ferryT=1;state.done.lighthouse=true;checkWin();$('win').style.display='none';}}
objective();updateParams();
/* ---- 主循环 ---- */
let lastShadow84=-1;renderer.shadowMap.autoUpdate=false;const clock=new THREE.Clock();let walkPhase=0,elapsed=0;
const wind83=(()=>{
 const V=THREE.Vector3,clamp=THREE.MathUtils.clamp
 const paths=[[[52,-48],[84,-51],[104,-39],[124,-46],[149,-41],[169,-53],[183,-48]],[[-58,-52],[-71,-84],[-93,-96],[-76,-106],[-106,-117],[-94,-126],[-108,-133]]]
 function path(x,z){let best=999
 for(const pts of paths)for(let i=1;i<pts.length;i++){
 const [a,b]=pts[i-1],u=pts[i][0]-a,v=pts[i][1]-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1)
 best=Math.min(best,Math.hypot(x-a-t*u,z-b-t*v))
 }return best}
 const colors=[0xc9b96a,0x78894a,0x306a4d,0xa47a51,0xbeb89a,0x9ca943].map(c=>new THREE.Color(c))
 function tint(x,y,z,c){
 const r=Math.hypot(x,z);if(r<63||y<1.12)return
 const n=Math.sin(x*.11+Math.sin(z*.12)*1.7)+Math.cos(z*.155-x*.051)+.3*Math.sin((x+z)*.54)
 const east=ramp81((x-72)/47),ridge=ramp81((-x-z-100)/62)
 c.lerp(colors[n>.33?5:1],ramp81((r-63)/34)*(.35+.1*n))
 c.lerp(colors[0],east*(.7+.11*n)).lerp(colors[2],ridge*(.69+.1*n))
 const trail=path(x,z),ground=Math.hypot(x+108,z+133)
 c.lerp(colors[x>0?4:3],Math.max(ramp81((3.8-trail+.3*n)/2.9),ramp81((10-ground)/5))*.91)
 }
 const items=[],birds=[],fish=[],lamps=[],flags=[],uniform={value:new THREE.Vector2(1,0)}
 let seed=81723
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const gold=M(0xffb634),ink=M(0x1a3843),rust=M(0xb5472a),ivory=M(0xfce7bc)
 const positions=[[[-16,-116],[18,-125],[-24,-135]],[[166,-49],[177,-51],[161,-51]],[[-101,-118],[-96,-127],[-102,-134]]]
 let variant=Math.floor(Math.random()*3)
 try{variant=(Number(localStorage.getItem('harbor.wind.variant')??variant)+1)%3;localStorage.setItem('harbor.wind.variant',variant)}catch{}
 const book=document.createElement('div')
 book.style.cssText='position:fixed;left:18px;top:96px;max-width:218px;background:#123233e8;border-left:3px solid #ffc865;padding:8px 11px;color:#fff1ca;font:13px/1.5 system-ui;white-space:pre-line;pointer-events:none;z-index:8'
 book.hidden=true;document.body.appendChild(book)
 function build(root){
 const shrub=[M(0x486e37),M(0x6e873b),M(0x907343)],shale=M(0x716d61)
 for(let i=0;i<158;i++){
 const east=i<80,X=east?103+rand()*98:-163+rand()*242,Z=east?-104+rand()*149:-185+rand()*96
 if((Math.abs(X-54)<28&&Math.abs(Z+103)<11)||terrainH(X,Z)<1.7||path(X,Z)<4||Math.hypot(X+108,Z+133)<10||Math.abs(X)<8)continue
 for(let k=0;k<6;k++){
 const x=X+rand()*7-3,z=Z+rand()*7-3,y=terrainH(x,z),size=.35+rand()*.76
 if(y<.7||path(x,z)<2.7)continue
 const rock=east&&k<3
 const h=rock?size*1.6:size*.59
 const o=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),rock?shale:shrub[i%3])
 o.scale.set(size*(rock?1.55:1),h,size*.91);o.position.set(x,y+h*.17-.08,z);o.rotation.set(.17,i*.77,.23);if(rock)stone86(o,Math.max(o.scale.x,o.scale.y,o.scale.z));root.add(o)
 if(!rock&&i%3===0)for(let j=0;j<3;j++)root.add(cone(.085,.19,j?gold:ivory,x+.29*j,y+h*1.1,z+.18*j,5))
 }
 }
 for(const pts of paths)for(const [x,z] of pts.slice(1)){
 const y=terrainH(x+2,z);root.add(cyl(.059,.084,1.48,MAT.darkWood,x+2,y+.57,z,7),box(.6,.19,.083,x>0?ivory:gold,x+2,y+1,z))
 }
 for(const [x,z,h,mat] of [[149,-41,9,rust],[-111,-133,7,gold],[-58,-52,12,ivory],[13,39,8,MAT.teal],[179,-48,5,ink]]){
 const y=terrainH(x,z);root.add(cyl(.055,.135,h+.45,MAT.darkWood,x,y+h*.5-.19,z,9))
 const flag=new THREE.Group();flag.position.set(x,y+h-.52,z);scene.add(flag);flags.push(flag)
 for(let j=0;j<7;j++)flag.add(box(.46,.94-.085*j,.045,j===1?ivory:mat,.44*j+.22,0,0))
 }
 for(let i=0;i<3;i++){
 const [x,z]=positions[i][(variant+i)%3],y=terrainH(x,z)
 const m=new THREE.Group();m.position.set(x,y+.91,z);scene.add(m)
 m.add(cyl(.04,.074,1.1,MAT.wood,0,-.4,0),new THREE.Mesh(new THREE.TorusGeometry(.295,.052,10,36),gold),box(.14,.55,.065,rust,0,.03,0))
 items.push(m)
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.23,10,8),new THREE.MeshBasicMaterial({color:0xffc65b}))
 lamp.position.set(-4,4.05,10+i*6);scene.add(lamp);lamps.push(lamp);lamp.visible=false
 root.add(cyl(.063,.111,1.8,MAT.wood,-4,3.13,10+i*6),cone(.38,.31,ink,-4,4.42,10+i*6))
 }
 for(let i=0;i<9;i++){
 const g=new THREE.Group();oval(g,ivory,0,0,0,.105,.106,.324)
 g.add(cone(.064,.27,gold,0,0,.37).rotateX(Math.PI/2))
 for(const s of [-1,1]){
 const w=new THREE.Group();w.add(oval(new THREE.Group(),ivory,s*.415,0,0,.508,.045,.176),oval(new THREE.Group(),ink,s*.88,0,-.058,.198,.036,.093));g.add(w)
 }
 birds.push(g);scene.add(g)
 }
 for(let i=0;i<12;i++){
 const g=new THREE.Group();oval(g,MAT.teal,0,0,0,.085,.112,.28);g.add(cone(.12,.2,ink,0,0,-.31).rotateX(Math.PI/2));fish.push(g);scene.add(g)
 }
 }
 const names=['松林里的铜环','海鸟盘旋的风蚀坡','营地旧路旁的信标']
 const count=()=>items.filter(m=>m.found).length
 function clue(){
 const n=count()
 return n===3?'风信归港 · 三盏灯已亮　B 退出':('风信 '+n+'/3　'+(!items[0].found?'向北慢行，跟随鹿迹':!items[1].found?'向东寻找盘旋海鸟':'沿折返土路去山脊')+'　I 手记 · B 退出')
 }
 const api={items,flags,fish,birds,uniform,path,tint,build,clue,active:false,dx:1,dz:0,speed:9,wet:0,splash:false,
 toggle(){this.active=!this.active;book.hidden=true;toast(this.active?'找回三枚风信铜环 · 靠近自动拾取，顺序不限':'已收起委托，保留发现',2200)},
 walk(){return this.wet>0?1.3:(keys.ShiftLeft||keys.ShiftRight)?1.7:5},
 fly(f,dt){
 const pitch=(keys.KeyX?1:0)-(keys.KeyZ?1:0),tail=f.x*this.dx+f.z*this.dz
 const boost=count()*.42+(atlas87.chart?1.4:0),slope=terrainH(state.pos.x+this.dx*2,state.pos.z+this.dz*2)-terrainH(state.pos.x,state.pos.z)
 this.speed+=((9+tail*1.1*breeze84.strength+pitch*3.65+boost)-this.speed)*Math.min(1,dt*2.3)
 const stall=ramp81((6.8-this.speed)/1.6)
 return -(P.ratio===4?P.sink41:P.sink51)-pitch*1.5-stall*3.2+clamp(slope*.95,0,1.55)+boost*.24
 },
 tick(dt){
 if(!state.gliding)this.speed=9
 this.wet=Math.max(0,this.wet-dt);if(!this.wet)this.splash=false
 const a=breeze84.wind(dt,this)
 this.dx=Math.cos(a);this.dz=Math.sin(a);uniform.value.set(this.dx,this.dz).multiplyScalar(breeze84.strength)
 for(const f of flags){f.rotation.y=-a;wave88(f,.86,.043*breeze84.strength)}
 for(const [i,m] of items.entries()){
 m.visible=this.active&&!m.found;m.rotation.y=elapsed*1.3
 if(m.visible&&m.position.distanceTo(state.pos)<2.55&&state.grounded){
 m.found=true;m.visible=false;lamps[i].visible=true;flags[3].scale.x=1+.28*count();toast(names[i]+' · 港灯点亮，滑翔增强',1900)
 }
 }
 birds.forEach((g,i)=>{const t=elapsed*.34+i*2.4,r=5+i*.93
 g.position.set(items[1].position.x+Math.sin(t)*r,11+i*.58+Math.cos(t*2),items[1].position.z+Math.cos(t)*r)
 g.visible=g.position.distanceTo(state.pos)<145;g.rotation.y=t+1.57;g.rotation.z=.16
 const wings=g.userData.wings;wings[0].rotation.z=.18+.36*Math.sin(t*13);wings[1].rotation.z=-wings[0].rotation.z})
 fish.forEach((g,i)=>{const t=elapsed*.69+i*.3;g.position.set(-101+Math.sin(t)*3,.08+.12*Math.sin(3*t),78+Math.cos(t)*4);g.rotation.y=t+1.57;g.visible=g.position.distanceTo(state.pos)<30})
 if(!book.hidden)book.textContent=dispatch89.notes()+atlas87.notes()+'\n'+ecology88.notes()+'\n'+['海湾手记',...items.filter(m=>m.found).map(m=>names[items.indexOf(m)]),...wild82.places.filter(o=>o.seen).map(o=>o.name),count()?'港口的灯亮起，滑翔更轻快。':'在北面起跳坡寻找鹿群。'].join('\n')
 if(state.finished){book.hidden=true;this.active=false}
 }}
 addEventListener('keydown',e=>{if(e.code==='KeyP')book.hidden=true;if(!e.repeat&&e.code==='KeyI')book.hidden=!book.hidden})
 return api
})()

function hoof85(x,z){
 const u=THREE.MathUtils.clamp((x+250)*.44,0,219.999),v=THREE.MathUtils.clamp((z+250)*.44,0,219.999)
 const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=j*221+i,h=terrGeo.attributes.position
 return a+b<=1?h.getY(k)*(1-a-b)+a*h.getY(k+1)+b*h.getY(k+221):h.getY(k+222)*(a+b-1)+(1-b)*h.getY(k+1)+(1-a)*h.getY(k+221)
}
function deerStep84(d,speed,dt,flight){
 const {g,trunk,legs,ears}=d,p=g.position,a=g.rotation.y,s=Math.sin(a),c=Math.cos(a),scale=g.scale.x
 const clamp=THREE.MathUtils.clamp
 p.y=hoof85(p.x,p.z);const slope=Math.atan2(hoof85(p.x+s*.46,p.z+c*.46)-hoof85(p.x-s*.46,p.z-c*.46),.92)
 const run=flight||speed>1,period=flight?.225:run?.333:.79,stance=flight?.415:run?.58:.65
 d.beat=((d.beat||0)+dt/period)%1
 const bounce=speed?Math.sin(d.beat*Math.PI*(flight?2:4))*(flight?.031:run?.017:.009):0
 trunk.rotation.x+=(-.54*Math.tanh(slope/.62)-trunk.rotation.x)*Math.min(1,dt*8)
 trunk.position.set(0,-.099+bounce-.22*Math.abs(slope)-(speed>1?.062:0)+.97*(1-Math.cos(trunk.rotation.x)),-.97*Math.sin(trunk.rotation.x))
 ears.forEach((e,k)=>{e.rotation.z=(k?1:-1)*(.68+.22*Math.sin(elapsed*4+k)+.17*Math.sin(11*elapsed+k));e.rotation.x=flight?-1:.16*Math.cos(elapsed*2+k)})
 const tx=Math.cos(trunk.rotation.x),ty=Math.sin(trunk.rotation.x);let drop=0
 for(const l of legs){
 const {leg,knee,side}=l
 const offset=flight?(side===1?.50:0)+(l.s>0?.19:0):run?(l.phase>0?.5:0):(l.s>0?.5:0)+(side>0?.25:0)
 const t=(d.beat+offset)%1,sw=Math.max(0,(t-stance)/(1-stance)),lift=speed?(flight?.185:run?.135:.094)*Math.sin(Math.PI*sw)**2:0
 const reach=Math.min(.36,.5*speed*period*stance/scale),stride=speed?(t<stance?reach*(1-2*t/stance):reach*(2*ramp81(sw)-1)):0
 const lx=leg.position.x*scale,lz=(leg.position.z+stride)*scale
 const x=p.x+c*lx+s*lz,z=p.z-s*lx+c*lz
 if(t>=stance||!l.plant||Math.abs(Math.sin(a-(l.angle??a)))>.37||!speed||l.last>t||l.period!==period)l.plant={x,z}
 if(l.plant.x===x&&l.plant.z===z)l.angle=a;l.last=t;l.period=period;l.support=!speed||t<stance;l.lift=lift
 const ex=(l.plant.x-p.x)/scale,ez=(l.plant.z-p.z)/scale
 const offX=ex*c-ez*s-leg.position.x,offZ=ex*s+ez*c-trunk.position.z-leg.position.y*ty-leg.position.z*tx
 const depth=trunk.position.y+leg.position.y*tx-leg.position.z*ty-(hoof85(l.plant.x,l.plant.z)-p.y)/scale-.052-lift
 drop=Math.max(drop,depth-Math.sqrt(Math.max(.04,.982**2-offX**2-offZ**2)))
 }
 d.drop87=Math.max(drop,(d.drop87||0)-dt*.86)
 trunk.position.y-=d.drop87
 for(const l of legs){
 const {leg,knee,side,lift}=l
 const wx=l.plant.x,wz=l.plant.z
 const y=(hoof85(wx,wz)-p.y)/scale+.052+lift-trunk.position.y
 const f=((wx-p.x)*s+(wz-p.z)*c)/scale-trunk.position.z
 const down=leg.position.y-(y*tx+f*ty),forward=f*tx-y*ty-leg.position.z
 const lateral=((wx-p.x)*c-(wz-p.z)*s)/scale-leg.position.x
 const vertical=Math.hypot(down,lateral),length=Math.hypot(vertical,forward)
 leg.rotation.order='ZXY';leg.rotation.z=Math.atan2(lateral,down)
 leg.scale.setScalar(Math.min(1.065,Math.max(1,length/.939)))
 const L=Math.min(.939,Math.max(.035,length))
 const k=side*Math.acos(clamp((L*L-.48**2-.46**2)/(2*.48*.46),-1,1))
 leg.rotation.x=-Math.atan2(forward,vertical)-Math.atan2(.46*Math.sin(k),.48+.46*Math.cos(k))
 knee.rotation.x=k
 }
}

const wild82=(()=>{
 const V=THREE.Vector3,clamp=THREE.MathUtils.clamp,herd=[],wood=M(0x81421e),hide=M(0xb36432),muzzle=M(0xf6dca8),black=M(0x251b19),bone=M(0xceac78)
 const hud=document.createElement('div')
 hud.id='tool-guide97';hud.style.cssText='position:fixed;left:50%;bottom:16%;max-width:94vw;text-align:center;transform:translateX(-50%);pointer-events:none;color:white;background:#102f30db;border:1px solid #f2dd9544;padding:7px 14px;border-radius:18px;font:600 14px/1.35 system-ui;white-space:normal;z-index:9'
 document.body.appendChild(hud)
 function rod(root,a,b,r,mat,r2=r){
 const v=new V(...a),w=new V(...b),m=cyl(r2,r,w.distanceTo(v),mat,0,0,0,7)
 m.position.copy(v).lerp(w,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),w.sub(v).normalize());root.add(m);return m
 }
 function animal(x,z,i){
 const g=new THREE.Group(),trunk=new THREE.Group(),head=new THREE.Group(),legs=[],ears=[]
 scene.add(g);g.add(trunk);trunk.add(head);head.position.set(0,1.04,.41)
 const torso85=oval(trunk,hide,0,.97,0,.234,.278,.67);torso85.userData.back=true
 oval(trunk,muzzle,0,.847,.02,.213,.167,.49);oval(trunk,muzzle,0,1.02,-.586,.119,.155,.15)
 rod(head,[0,-.07,0],[0,.414,.226],.202,hide,.099)
 oval(head,hide,0,.44,.277,.128,.142,.181);oval(head,wood,0,.405,.423,.091,.081,.138)
 oval(head,black,0,.42,.539,.074,.051,.042);oval(head,muzzle,0,.357,.405,.082,.048,.124)
 for(const s of [-1,1]){
 oval(head,black,s*.11,.47,.329,.026,.025,.03)
 const ear=new THREE.Group();ear.position.set(s*.08,.492,.198);head.add(ear);ears.push(ear)
 oval(ear,hide,0,.096,0,.061,.141,.05);oval(ear,M(0xe0a480),0,.104,.026,.044,.11,.032)
 oval(head,muzzle,s*.065,.395,.447,.043,.041,.095)
 oval(head,muzzle,s*.09,.512,.34,.036,.013,.046).rotation.z=-s*.27
 oval(trunk,muzzle,s*.06,1.04,.477,.105,.2,.108)
 if(i%2===0){
 rod(head,[s*.063,.515,.255],[s*.19,.85,.104],.033,bone,.016);rod(head,[s*.17,.79,.15],[s*.255,.982,.081],.021,bone,.005);rod(head,[s*.2,.86,.118],[s*.16,.954,.224],.015,bone,.003)
 rod(head,[s*.148,.739,.158],[s*.262,.836,.314],.016,bone,.003)
 rod(head,[s*.1,.62,.21],[s*.108,.734,.31],.014,bone,.003)
 }
 for(const side of [-1,1]){
 const leg=new THREE.Group();leg.position.set(.14*s,.97,.397*side);trunk.add(leg)
 const knee=new THREE.Group();leg.add(knee);knee.position.set(0,-.48,0)
 oval(leg,hide,0,-.113,0,.105,.235,side<0?.166:.114)
 rod(leg,[0,-.09,0],[0,-.48,0],.085,hide,.041)
 oval(knee,wood,0,0,0,.048,.064,.055)
 rod(knee,[0,0,0],[0,-.391,0],.043,wood,.026)
 rod(knee,[0,-.37,0],[0,-.477,0],.029,black,.048)
 oval(knee,black,0,-.46,.025,.048,.048,.076)
 legs.push({leg,knee,phase:s*side,s,side})
 }
 }
 g.position.set(x,terrainH(x,z),z);g.rotation.y=1.36+i
 g.scale.setScalar(i%2?1.045:1.115)
 const tail=oval(trunk,muzzle,0,1.085,-.62,.069,.141,.074)
 for(const side of [-1,1])for(let j=0;j<8;j++)oval(trunk,muzzle,side*(.22-.041*Math.abs(j-3.5)/3.5),1.024+.045*Math.sin(j*7),-.35+.087*j,.014,.016,.026)
 herd.push({ears,tail,g,head,trunk,legs,x,z,i,phase:0,alarm:0,down:0,rest:0})
 }
 ;[[0,-89],[-73,-132],[85,-125],[146,-35],[-154,22],[25,-166]].forEach(([x,z],i)=>animal(x,z,i))
 const bow=new THREE.Group();scene.add(bow)
 const string=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(),new V(),new V()]),new THREE.LineBasicMaterial({color:0xf3e5c8}))
 bow.add(string)
 for(const s of [-1,1]){
 rod(bow,[0,0,0],[0,s*.36,-.05],.022,wood,.016);rod(bow,[0,s*.36,-.05],[0,s*.65,-.224],.016,wood,.008)
 }
 const arrow=new THREE.Group();scene.add(arrow);rod(arrow,[0,0,-.74],[0,0,0],.011,bone);rod(arrow,[0,0,-.1],[0,0,.035],.036,black,.001)
 let mode=0,bag=0,pull=0,velocity=null,shotTime=0,stage=0,start=0,best=Infinity,notice=0
 const dist=o=>Math.hypot(o.x-state.pos.x,o.z-state.pos.z)
 const target=()=>herd.filter(d=>!d.rest).sort((a,b)=>Number(!!b.down)-Number(!!a.down)||dist(a.g.position)-dist(b.g.position))[0]
 const heading=o=>Math.atan2(o.x-state.pos.x,o.z-state.pos.z)
 const turn=o=>Math.atan2(Math.sin(heading(o)-state.yaw),Math.cos(heading(o)-state.yaw))
 const orient=o=>Math.abs(turn(o))<.07?'↑':turn(o)>0?'↶ 左':'右 ↷'
 const places=[[-108,-133,'山脊营地'],[149,-41,'东岬气象站']].map(([x,z,name])=>({x,z,name,y:terrainH(x,z),seen:false}))
 const pins=new THREE.Group(),canvas82=M(0xe59540),brass82=M(0xfbd585),slate82=M(0x264c50)
 for(const [i,o] of places.entries()){
 const a=new THREE.Group();pins.add(a);a.position.set(o.x,o.y,o.z)
 if(!i){
 for(const s of [-1,1]){
 const roof=box(2.66,.06,3.6,canvas82,s*.84,.94,0);roof.rotation.z=-s*.85;a.add(roof)
 for(const z of [-1.72,1.72]){
 rod(a,[0,1.96,z],[s*1.72,-.38,z],.06,wood)
 rod(a,[s*.86,1,z],[s*2.64,-.13,z],.018,bone)
 }
 a.add(box(.64,.17,1.98,slate82,s*.45,.09,-.4))
 }
 rod(a,[0,1.96,-2],[0,1.96,2],.06,wood)
 for(let k=0;k<11;k++){
 const b=k*6.283/11;oval(a,MAT.rock,.69*Math.cos(b),.015,3.8+.69*Math.sin(b),.24,.18,.2)
 }
 for(const s of [-1,1])rod(a,[-.47,.12,3.8+s*.3],[.47,.12,3.8-s*.3],.13,wood)
 for(let k=0;k<4;k++)a.add(box(.92,.13,.5,wood,-3,.06+k*.14,1))
 }else{
 for(const s of [-1,1])for(const t of [-1,1])rod(a,[s*.53,-.5,t*.42],[s*.53,1.52,t*.42],.059,MAT.white)
 for(let k=0;k<10;k++)a.add(box(1.25,.053,1.03,MAT.white,0,1.4+k*.083,0))
 a.add(box(1.48,.14,1.24,slate82,0,2.24,0))
 rod(a,[-2,-.5,0],[-2,6,0],.086,slate82)
 for(const s of [-1,1]){
 rod(a,[-2,4.9,0],[-2+s*2.8,-.4,-2],.016,black)
 a.add(box(1.4,.09,.93,slate82,2,1.57,s*.49))
 }
 rod(a,[2,-.45,0],[2,1.55,0],.086,slate82)
 }
 }
 const cups=new THREE.Group();scene.add(cups);cups.position.set(places[1].x-2,places[1].y+6,places[1].z)
 for(let i=0;i<3;i++){const x=.68*Math.cos(i*2.094),z=.68*Math.sin(i*2.094);rod(cups,[0,0,0],[x,0,z],.035,black);oval(cups,brass82,x,0,z,.16,.15,.16)}
 const poiFrame=()=>{
 cups.rotation.y=elapsed*2.7
 for(const o of places)if(!o.seen&&dist(o)<5&&state.grounded){
 o.seen=true;toast('发现 '+o.name+' · 外圈踏查 '+places.filter(v=>v.seen).length+'/2',3500)
 }
 }
 let pick=0

 const course=[[0,-69],[25,-104],[-7,-132],[-50,-142],[-75,-167]].map(([x,z])=>new V(x,groundAt(x,z),z))
 const gate=new THREE.Group();scene.add(gate)
 for(const s of [-1,1]){rod(gate,[s*2.6,-.45,0],[s*2.6,3.45,0],.074,wood);gate.add(box(.5,1.7,.055,MAT.gold,2.6*s,2.4,0))}
 gate.add(box(5.35,.26,.08,MAT.teal,0,3.38,0))
 function focus(){return mode===3?places[pick]: mode===2?course[stage]:target()?.g.position}
 function aim(){const t=focus();if(t)state.yaw=heading(t)}
 function take(){
 const d=target();if(mode!==1||!d?.down||dist(d.g.position)>1.85||!state.grounded)return false
 d.rest=85;d.g.visible=false;bag++;toast('已回收猎物 · 本轮 '+bag+' 只',2300);return true
 }
 addEventListener('keydown',e=>{
 if(e.repeat||state.finished||work)return;if(e.code==='KeyL'){mode=0;pull=0;return}if(e.code==="KeyB"){mode=0;pull=0;wind83.toggle();return}if(["KeyF","KeyG","KeyN"].includes(e.code))wind83.active=false
 if(e.code==='KeyN'){if(mode===3&&pick===1)mode=0;else{pick=mode===3?1:0;mode=3;aim()}return}
 if(e.code==='KeyG'||e.code==='KeyF'){
 const m=e.code==='KeyG'?1:2
 mode=mode===m?0:m;pull=0;stage=0;start=0
 if(mode)aim()
 toast(mode===1?'追踪野鹿 · Shift 慢行 · V 转向 · 按住 J 拉弓，松开射击':mode===2?'林间越野 · 过第一道旗门开始计时，V 转向下一门':'返回主线',2800)
 }
 if(mode&&e.code==='KeyV')aim()
 })
 addEventListener('blur',()=>pull=0)
 addEventListener('keyup',e=>{
 if(e.code!=='KeyJ'||!pull)return
 const power=pull;pull=0
 if(power<.28||!state.grounded||mode!==1||state.finished)return
 const p=arrow.position.copy(bow.position),t=target(),o=t?.g.position,range=o?dist(o):20,speed=18+power*26
 const direction=new V(Math.sin(state.yaw),0,Math.cos(state.yaw))
 const flight=Math.max(.06,(range-.6)/speed)
 velocity=direction.multiplyScalar(speed)
 velocity.y=o&&range<=38&&Math.abs(turn(o))<.1?(o.y+1.065-p.y)/flight+4.905*flight:0
 shotTime=0
 })
 function tick(dt){
 if(state.finished){mode=0;pull=0}
 const moving=keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight
 for(const d of herd){
 const {g,trunk,head,i}=d,p=g.position
 if(d.rest){d.rest=Math.max(0,d.rest-dt);if(!d.rest){d.down=0;g.visible=true;trunk.rotation.z=0;p.set(d.x,terrainH(d.x,d.z),d.z)}continue}
 if(d.down){g.visible=dist(p)<125;d.down+=dt;trunk.rotation.x*=Math.exp(-dt*10);const t=ramp81(d.down/.54);trunk.rotation.z=t*1.54;trunk.position.set(.95*t,.23*t,0);continue}
 const r=dist(p);g.visible=r<125;const fear=keys.ShiftLeft||keys.ShiftRight||!moving?7:16
 if(r<(ecology88.complete&&(keys.ShiftLeft||keys.ShiftRight)?4.5:fear))d.alarm=2.6
 d.alarm=Math.max(0,d.alarm-dt)
 const flight=d.alarm>0,alert=r<24,wander=!alert&&Math.sin(elapsed*.52+i)>0
 const hint=wind83.active&&i===0&&!wind83.items[0].found&&!flight&&r<30&&r>8
 const goal=wind83.items[0].position
 const lead=hint&&p.distanceTo(goal)>3
 let a=flight?heading(p)+.24*wind83.dx:lead?Math.atan2(goal.x-p.x,goal.z-p.z):Math.hypot(d.x-p.x,d.z-p.z)>5?Math.atan2(d.x-p.x,d.z-p.z):1.36+i+Math.sin(elapsed*.26+i)
 const returning=!flight&&!hint&&!alert&&Math.hypot(d.x-p.x,d.z-p.z)>3.1
 if(returning){
 if(!d.route87||d.home87!==d.x||d.homeZ87!==d.z||d.route87.length&&Math.hypot(p.x-d.route87[0].x,p.z-d.route87[0].z)>4){
 d.route87=path87(p,d);d.home87=d.x;d.homeZ87=d.z
 }
 while(d.route87.length&&Math.hypot(d.route87[0].x-p.x,d.route87[0].z-p.z)<.49)d.route87.shift()
 const next=d.route87[0]||d;a=Math.atan2(next.x-p.x,next.z-p.z)
 }else d.route87=null
 let speed=flight?7.2:lead?Math.min(3.2,(30-r)*.42):returning?2.4:wander?.72:0
 d.behavior=flight?'escape':lead?'guide':returning?'home':alert?'watch':wander?'walk':'graze'
 if(speed){
 const turn=Math.atan2(Math.sin(a-g.rotation.y),Math.cos(a-g.rotation.y))
 speed*=1-.69*ramp81(Math.abs(turn)/1.25)
 g.rotation.y+=clamp(turn,-dt*4,dt*4)
 if(!d.zone||Math.abs(p.x-d.zone.x)>4||Math.abs(p.z-d.zone.z)>4)d.zone={x:p.x,z:p.z,list:stones86.filter(b=>Math.abs(b.x-p.x)<b.r+8&&Math.abs(b.z-p.z)<b.r+8)}
 const near=d.zone.list,here=clearance86(p.x,p.z,near)
 if(here<2.5&&!(returning&&d.route87.length)){
 let best=-Infinity,heading=g.rotation.y
 for(const delta of [0,.42,-.42,.87,-.87,1.4,-1.4,1.96,-1.96,Math.PI]){
 const yaw=g.rotation.y+delta,v=clearance86(p.x+Math.sin(yaw)*1.6,p.z+Math.cos(yaw)*1.6,near)
 const score=Math.min(.68,v)-Math.abs(delta)*.23
 if(score>best){best=score;heading=yaw}
 }
 g.rotation.y+=clamp(heading-g.rotation.y,-dt*10,dt*10)
 }
 const x=p.x+Math.sin(g.rotation.y)*speed*dt,z=p.z+Math.cos(g.rotation.y)*speed*dt
 if(clearance86(x,z,near)<Math.min(.001,here+.0001))speed=0
 if(!speed){d.route87=null;g.rotation.y+=dt*2}else
 if(!(Math.abs(x-54)<21&&Math.abs(z+103)<9)&&terrainH(x,z)>1.55&&Math.hypot(x,z)>74)p.set(x,terrainH(x,z),z);else g.rotation.y+=dt*3
 }
 d.phase+=dt*speed*(flight?3.2:speed>1?4.4:5.7)
 d.tail.rotation.x=-.42-.24*Math.sin(d.phase-.7)-(flight?.73:0)
 d.head.rotation.z=.032*Math.sin(d.phase-.58)
 const graze=!alert&&!flight&&speed===0?ramp81((Math.sin(elapsed*.72+i*2)-.59)/.35):0
 const nod=(speed?.062:.021)*Math.sin((d.beat||0)*6.283*2+.75)
 head.rotation.x+=((alert||flight?-.085:.15)+graze*1.36-nod-trunk.rotation.x*.62-head.rotation.x)*Math.min(1,dt*8)
 head.rotation.y=.18*Math.sin(elapsed*1.3+i)
 if(g.visible)deerStep84(d,speed,dt,flight)
 }
 const can=mode===1&&!work&&state.grounded&&!state.hasFuse&&!velocity
 pull=can&&keys.KeyJ?Math.min(1,pull+dt/.86):0
 bow.visible=!!pull
 if(pull){
 player.rotation.y=state.yaw
 const left=limbs[0];left.arm.rotation.set(-1.58,0,0);left.elbow.rotation.set(.02,0,0)
 hand.arm.rotation.set(-1.23+.51*pull,0,.52);hand.elbow.rotation.set(-1.9,-.25,-1.0)
 player.updateMatrixWorld(true);bow.position.set(0,-.325,0).applyMatrix4(left.elbow.matrixWorld);bow.rotation.y=state.yaw
 const v=new V(0,-.325,0).applyMatrix4(hand.elbow.matrixWorld).sub(bow.position).applyQuaternion(bow.quaternion.clone().invert()).clampLength(0,.86)
 const line=string.geometry.attributes.position;line.setXYZ(0,0,.65,-.224);line.setXYZ(1,v.x,v.y,v.z);line.setXYZ(2,0,-.65,-.224);line.needsUpdate=true
 arrow.position.copy(bow.position).addScaledVector(new V(Math.sin(state.yaw),0,Math.cos(state.yaw)),.5-.46*pull);arrow.rotation.y=state.yaw
 }
 arrow.visible=!!(velocity||pull)
 if(velocity){
 const n=Math.max(1,Math.ceil(velocity.length()*dt/.15))
 for(let j=0;j<n&&velocity;j++){
 shotTime+=dt/n;velocity.y-=9.81*dt/n
 const p=arrow.position.addScaledVector(velocity,dt/n);arrow.lookAt(p.clone().add(velocity))
 if(p.y<=groundAt(p.x,p.z)||shotTime>2.3){velocity=null;toast('未命中 · 靠近后按 V 校准方向',1500);break}
 for(const d of herd){
 if(d.rest||d.down)continue
 const q=d.g.worldToLocal(p.clone())
 if((q.x/.34)**2+((q.y-.97)/.36)**2+(q.z/.7)**2<=1){
 d.down=.001;velocity=null;toast('命中 · 靠近后按 E 回收',2000);break
 }
 if(q.length()<1.9)d.alarm=2.6
 }
 }
 }
 poiFrame();gate.visible=mode===2
 let msg='L 精准降落 · C 穿环 · B 风信委托　·　G 追踪野鹿　·　F 林间越野　·　N 踏查'
 if(mode===1){
 const d=target(),p=d?.g.position
 msg=!d?'等待鹿群返回':d.down&&dist(p)<1.85?'E 回收猎物':(d.down?'回收':d.alarm?'逃离':dist(p)<24?'警觉':'鹿踪')+' '+orient(p)+' '+Math.round(dist(p))+' m　'+(state.hasFuse?'先装好保险丝':d.down?'V 转向':pull?'拉力 '+Math.round(100*pull)+'% · 松 J 放箭':'V 转向 · Shift 慢行 · 按住 J')+'　猎获 '+bag
 }else if(mode===3){
 const o=places[pick];msg=o.name+(o.seen?' ✓':'')+'　'+orient(o)+' '+Math.ceil(dist(o))+' m　V 转向 · N '+(pick?'退出':'下一处')
 }else if(mode===2){
 const p=course[stage];gate.position.copy(p);gate.rotation.y=stage?Math.atan2(p.x-course[stage-1].x,p.z-course[stage-1].z):0
 msg='越野 '+(stage+1)+'/5　'+orient(p)+' '+Math.ceil(dist(p))+' m　V 转向　'+(start?(elapsed-start).toFixed(1)+' s':'过门计时')+(best<Infinity?'　最佳 '+best.toFixed(1)+' s':'')
 if(dist(p)<2.55&&state.pos.y<p.y+3.35){
 if(!stage)start=elapsed
 if(++stage===course.length){const score=elapsed-start;best=Math.min(best,score);toast('完赛 '+score.toFixed(1)+' 秒 · 最佳 '+best.toFixed(1)+' 秒 · F 再挑战',4500);mode=0;stage=0;gate.visible=false}
 }
 }
 tip.style.display=mode?'none':''
 $('objective').style.display=mode?'none':''
 $('markers').style.display=mode?'none':''
 let hide87=!!(state.finished||(!mode&&(elapsed>10&&Math.hypot(state.pos.x,state.pos.z)<74||work)))
 if(wind83.active){hide87=false;msg=wind83.clue();tip.style.display='none';$('objective').style.display='none';$('markers').style.display='none'}
 if($('prompt').textContent||landing85.active||document.body.classList.contains('lookout'))hide87=true;if(hud.hidden!==hide87)hud.hidden=hide87; if(hud.textContent!==msg)hud.textContent=msg
 }
 return {pins,places,tick,take,herd,course,get stats(){return {bag,mode,stage,best,pull}}}
})()

function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);elapsed+=dt;
 const fwd=new THREE.Vector3(Math.sin(state.yaw),0,Math.cos(state.yaw));
 const right=new THREE.Vector3(-fwd.z,0,fwd.x);
 const move=new THREE.Vector3();
 if(keys.KeyW||keys.ArrowUp)move.add(fwd);if(keys.KeyS||keys.ArrowDown)move.sub(fwd);
 if(keys.KeyD||keys.ArrowRight)move.add(right);if(keys.KeyA||keys.ArrowLeft)move.sub(right);
 const oldX=state.pos.x,oldZ=state.pos.z;const ground=groundAt(oldX,oldZ);
 const airborne=state.pos.y>ground+.25;
 state.gliding=airborne&&(keys.Space||state.gliding&&airborne);
 if(state.grounded&&keys.Space){state.vy=6.2;state.grounded=false;state.pos.y+=.1;}
 if(airborne||state.vy>0){state.grounded=false;
   if(keys.Space&&state.vy<1){state.gliding=true;state.vy=wind83.fly(fwd,dt);
     state.pos.addScaledVector(fwd,wind83.speed*dt);
     if(move.lengthSq())state.pos.addScaledVector(move.normalize(),2.2*dt);}
   else{state.gliding=false;state.vy-=16*dt;
     if(move.lengthSq())state.pos.addScaledVector(move.normalize(),P.walk*dt*(keys.ShiftLeft||keys.ShiftRight?.34:1));}
   state.pos.y+=state.vy*dt;
 }else{state.grounded=true;state.gliding=false;state.vy=0;state.pos.y=ground;
   if(move.lengthSq()){move.normalize();state.pos.addScaledVector(move,wind83.walk()*passage91.speed(move)*dt);walkPhase+=dt*9;}}
 /* 风柱 */
 for(const c of columns){if(!c.active)continue;c.leaves.rotation.y+=dt*2.6;
   const buff=c.leaves.instanceMatrix;for(let i=0;i<26;i++)buff.array[i*16+13]=(i*P.windCap/26+elapsed*3)%P.windCap;buff.needsUpdate=true;
   if(Math.hypot(state.pos.x-c.x,state.pos.z-c.z)<P.windR&&state.pos.y<c.base+P.windCap){
     state.pos.y=Math.min(c.base+P.windCap,state.pos.y+P.windLift*dt);state.vy=0;state.grounded=false;}}
 /* 落地/落水 */
 passage91.tideGate(oldX);atlas87.resolve(oldX,oldZ);const g2=groundAt(state.pos.x,state.pos.z);if(state.grounded&&atlas87.close)state.pos.y=g2;if(state.grounded&&state.pos.z< -108&&Math.abs(state.pos.x-54)<44)state.pos.y=g2;
 if(state.pos.y<=g2){state.pos.y=g2;state.vy=0;state.grounded=true;state.gliding=false;}
 if(Math.hypot(state.pos.x,state.pos.z)>110&&g2<.28&&state.pos.y<.55){
   const safe=1-Math.min(.12,dt*5.5/Math.hypot(state.pos.x,state.pos.z))
   wind83.wet=1.5;state.pos.set(state.pos.x*safe,.21+.045*Math.sin(elapsed*4),state.pos.z*safe);
   if(!wind83.splash)toast('踏入浅水 · 随浪回岸',1300);wind83.splash=true;}
 /* 首环 */
 if(!state.ringPassed&&Math.abs(state.pos.z+13)<1.6&&Math.abs(state.pos.x)<3&&Math.abs(state.pos.y-(START.y+1.5))<3){
   state.ringPassed=true;firstRing.material=MAT.teal;}
 /* 信物 */
 keepsakes.forEach((k,i)=>{if(!k.visible)return;k.rotation.y+=dt*2;k.position.y+=Math.sin(elapsed*2.4+i)*.003;
   if(k.position.distanceTo(state.pos.clone().add(new THREE.Vector3(0,1.2,0)))<2.2){k.visible=false;state.keeps++;toast('收集隐藏信物 '+state.keeps+'/5');objective();}});
 /* 动画件 */
 
 bladeSpeed+=(bladeTarget-bladeSpeed)*dt*1.5;blades.rotation.z+=bladeSpeed*dt;
 if(state.done.station&&bridgeDown<1){bridgeDown=Math.min(1,bridgeDown+dt*.45);bridge.rotation.x=-1.15*(1-bridgeDown);}
 if(state.done.ship&&ferryT<1){ferryT=Math.min(1,ferryT+dt*.16);}
 water.position.y=.15+Math.sin(elapsed*.8)*.07;
 advanceWork(dt);updateHarbor(dt);
 /* 玩家姿态 */
 player.position.copy(state.pos);
 steer8(move,dt);

 wingL.visible=wingR.visible=state.gliding;
 pose(dt,move.lengthSq()>0||!!work?.stepping);portFrame(dt);


 /* 相机 */
 const camTarget=state.pos.clone().add(new THREE.Vector3(0,2.2,0));
 const camPos=camTarget.clone().add(new THREE.Vector3(
   -Math.sin(state.yaw)*Math.cos(state.pitch),Math.sin(state.pitch)+.13,-Math.cos(state.yaw)*Math.cos(state.pitch)).multiplyScalar(state.dist));
 // Shorten the boom smoothly near the tower wall and signal shelter.
 const approach96=ramp81((7-Math.hypot(state.pos.x+52,state.pos.z+45))/4)
 if(approach96)camPos.lerp(camTarget,approach96*Math.max(0,1-3.45/state.dist))
 camPos.y=Math.max(camPos.y,groundAt(camPos.x,camPos.z)+1.4);
 // Move to the operator's shoulder at a console, retaining the user's zoom when closer.
 for(const site of watchCoast.all){
  const gap=Math.hypot(state.pos.x-site.x,state.pos.z-site.z+.48)
  if(gap>2.75||Math.abs(state.pos.y-site.y)>.7||!state.grounded)continue
  const w=ramp81((2.75-gap)/1.85)*ramp81((Math.cos(state.yaw)-.44)/.5)
  const offset=site===watchCoast.all[2]?.65:1.22
  const lens=Math.min(3.3,state.dist)
  camPos.lerp(new THREE.Vector3(site.x+offset,site.y+2.37,site.z-lens),w)
  camTarget.lerp(new THREE.Vector3(site.x+.14,site.y+1.67,site.z+.12),w)
 }
 atlas87.camera(camTarget,camPos);ecology88.shoulder(camTarget,camPos,dt);camera.position.lerp(camPos,(!cameraReady||shot||atlas87.close)?1:Math.min(1,dt*7));camera.lookAt(camTarget);cameraReady=true;
 /* HUD */ showGuide();
 harborPrompt();


 const sec=Math.floor((performance.now()-state.t0)/1000);
 const timer87=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' · 信物 '+state.keeps+'/5'+(state.gliding?' · 滑翔中':'');
 if($('timer').textContent!==timer87)$('timer').textContent=timer87;seabreeze(dt);coastFrame(dt);finishView(dt);camera.updateMatrixWorld();layoutMarkers();wild82.tick(dt);wind83.tick(dt);breeze84.frame(dt);landing85.frame();atlas87.frame();ecology88.frame(dt);dispatch89.frame(dt);survey89.frame(dt);passage91.frame(dt);crew91.frame();watchCoast.frame(dt);


 if(elapsed-lastShadow84>=.032||keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight||state.gliding||!state.grounded||work||keys.KeyJ){renderer.shadowMap.needsUpdate=true;lastShadow84=elapsed}
 cull87();pads88();renderer.render(scene,camera);
 if(shot&&!window.__shotReady){window.__shotReady=true;document.title='SHOT_READY_'+shot;}
}
const tip=document.createElement('div');
tip.id='flightGuide';
tip.setAttribute('role','status');
document.body.append(tip);
const launch=new THREE.Group();
launch.position.set(0,groundAt(0,-16)+.09,-16);
const halo=new THREE.Mesh(new THREE.RingGeometry(1.35,1.51,64),
 new THREE.MeshBasicMaterial({color:0xffed91,side:THREE.DoubleSide}));
halo.rotation.x=-Math.PI/2;
launch.add(halo);
for(const side of [-1,1]){
 const strip=new THREE.Mesh(new THREE.BoxGeometry(.23,.045,1.3),halo.material);
 strip.position.set(.39*side,.02,0);strip.rotation.y=-side*.68;launch.add(strip);
}
scene.add(launch);
let cameraReady=false;let hasJumped=false,guideDone=false;
function showGuide(){
 const {x,z}=state.pos;
 const ground=onFoot();
 if(ground && z>=-4 && Math.abs(x)<9)guideDone=true;
 if(ground && z<-27 && !state.done.dock)guideDone=false;
 const active=!guideDone&&!state.done.dock&&!state.hasFuse&&Math.abs(x)<11&&z<13;
 launch.visible=active&&ground&&z<-13&&!wind83.active;
 let stage='',msg='';
 if(active){
  if(ground){
   if(z>=-13&&z<-4){stage='slope';msg='继续向前，走到码头'}
   else if(z<-18||Math.abs(x)>3.6){
    stage=hasJumped?'retry':'walk';
    msg=hasJumped?'回到发光台缘再起跳':'按 W 走到台缘发光起跳点';
   }else if(z<-13){stage='jump';msg='W + 空格起跳，按住滑翔'}
  }else{
   hasJumped=true;
   if(z<-11.4&&!state.ringPassed){stage='fly';msg='按住空格，朝金环滑翔'}
   else if(z<1.2){stage=state.ringPassed?'approach':'miss';msg=state.ringPassed?'保持滑翔，接近码头再松空格':'漏环没关系，继续飞向码头'}
   else if(keys.Space){stage='release';msg='松开空格，落向码头'}
  }
 }
 if(tip.dataset.stage!==stage){
  if(tip.dataset.stage!==stage)tip.dataset.stage=stage;if(tip.hidden!==!msg)tip.hidden=!msg;if(tip.textContent!==msg)tip.textContent=msg;
 }
}

// R4 · harbor hardware
const iron=M(0x213340,.46),brass=M(0xeab858,.32),amber=new THREE.MeshBasicMaterial({color:0xffd14b}),lit=new THREE.MeshBasicMaterial({color:0xfff4b0})
brass.metalness=.38
const seaGlass=M(0x00d8cb,.22);seaGlass.emissive.setHex(0x006259)
keepsakes.forEach(k=>k.material=seaGlass)
function glow(parent,y,size){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fffbe7');g.addColorStop(.29,'#ffbf4288');g.addColorStop(1,'#ff9a0000')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false,blending:THREE.AdditiveBlending}))
 sprite.position.y=y;sprite.scale.setScalar(size);parent.add(sprite);return sprite
}
toolbox.clear();toolbox.rotation.y=Math.PI+.28
toolbox.add(box(2.9,.28,1.67,iron,0,.14),box(2.93,.61,1.7,MAT.red,0,.55),box(2.66,.18,1.46,iron,0,.86))
const hatch=new THREE.Group();hatch.position.set(0,.9,-.77);hatch.rotation.x=-.37
hatch.add(box(2.93,1.55,.17,MAT.red,0,.77),box(2.65,1.28,.08,iron,0,.77,.1),box(1.16,.13,.17,iron,0,1.88))
for(const side of [-1,1]){
 hatch.add(box(.12,.39,.16,brass,side*.51,1.69),box(.16,1.26,.09,MAT.metal,side*1.06,.77,.16))
 toolbox.add(box(.22,.45,.16,brass,side*1.04,.74,.88),box(.16,.96,1.77,iron,side*1.34,.49),box(.46,.08,1.33,MAT.metal,side*.97,.96))
}
toolbox.add(hatch)
function cartridge(group,core,ends){
 group.add(cyl(.198,.198,.98,core,0,0,0,24))
 for(const s of [-1,1])group.add(cyl(.296,.296,.27,ends,0,s*.54,0,24),cyl(.244,.244,.06,brass,0,s*.347,0,24))
}
fuseMesh.clear();cartridge(fuseMesh,lit,amber)
const recess=new THREE.Group();cartridge(recess,iron,MAT.metal);recess.rotation.z=Math.PI/2;recess.position.y=.91;toolbox.add(recess)
beacon.rotation.y=2.29;socket.scale.set(1.64,2.86,1);socket.material=iron
const fitted=fuseMesh.clone();fitted.position.set(0,1.6,.9);beacon.add(fitted)
const rim=new THREE.Mesh(new THREE.TorusGeometry(.88,.046,8,40),amber);rim.position.set(0,1.6,.74);rim.scale.x=.55;beacon.add(rim)
const guideFuse=new THREE.Group();cartridge(guideFuse,amber,amber);guideFuse.scale.set(1,1,.1);guideFuse.position.z=.025;rim.add(guideFuse)
const hollow=new THREE.Group();cartridge(hollow,iron,iron);hollow.scale.set(.74,.92,.1);hollow.position.z=.07;rim.add(hollow)
for(const y of [.44,2.65,3.55])beacon.add(cyl(.72,.72,.12,brass,0,y,0,24))
for(const x of [-.415,.415])beacon.add(cyl(.044,.044,1,iron,x,3.1,.414))
const lampGlow=glow(beacon,3.1,7)
const bollard=new THREE.Group();bollard.position.set(-91,terrainH(-91,66),66.56)
bollard.add(box(1.85,.28,1.55,iron,0,.14),cyl(.46,.62,1.48,MAT.metal,0,.99),cyl(.71,.71,.14,iron,0,1.795,32),cyl(.58,.71,.065,MAT.metal,0,1.897,32),cyl(.71,.56,.063,iron,0,1.694,32))
scene.add(bollard)
const hawser=new THREE.Group(),ropeMat=M(0xeab570)
wreck.updateMatrixWorld(true)
const knot=new THREE.Vector3(-96,1.12,70),end=bollard.position.clone().add(new THREE.Vector3(0,.812,0))
for(const x of [-1.4,0,1.4])wreck.add(box(.93,.74,.17,iron,x,3.7,8.03),box(1,.09,.23,brass,x,3.32,8.04))
wreck.add(box(4.45,.19,4.5,MAT.roof,0,4.65,6),box(4.4,.17,.14,MAT.sail,0,1.36,8.52))
$('toast').style.cssText='top:auto;bottom:6%;max-width:35vw;text-align:center;opacity:0'
const sag=knot.clone().lerp(end,.5);sag.y-=.33
const curve=new THREE.CatmullRomCurve3([knot,sag,end])
hawser.add(new THREE.Mesh(new THREE.TubeGeometry(curve,28,.041,10,false),ropeMat))
for(let j=0;j<3;j++){const wrap=new THREE.Mesh(new THREE.TorusGeometry(.122,.031,10,48),ropeMat);wrap.position.copy(end);wrap.position.y-=j*.065;wrap.rotation.x=Math.PI/2;hawser.add(wrap)}
scene.add(hawser)
lever.scale.setScalar(1.48);lever.add(box(1.68,.19,1.1,iron,0,.1),cyl(.08,.12,2.9,iron,1.14,1.45,-.32))
const signal=new THREE.Group();lever.add(signal);signal.position.set(1.14,2.44,-.32)
signal.add(box(1.1,1.1,.17,iron))
const green=M(0x149058)
for(const s of [-1,1]){
 signal.add(box(.97,.97,.07,s===1?MAT.red:green,0,0,s*.11))
 if(s===1)signal.add(box(.76,.18,.06,MAT.white,0,0,.18))
 else for(const k of [-1,1]){let arm=box(.15,.57,.06,MAT.white,k*.156,0,-.18);arm.rotation.z=k*.69;signal.add(arm)}
}
const panel=new THREE.Group();panel.position.set(52,terrainH(52,-43),-43)
panel.add(box(3.38,1.25,.58,iron,0,2.15),cyl(.14,.23,4.4,brass,0,2.2))
const vane=new THREE.Group();vane.position.y=4.22;panel.add(vane)
const arrowhead=cone(.42,1,brass,1.17,0,0);arrowhead.rotation.z=-Math.PI/2
vane.add(box(2.44,.11,.12,iron),arrowhead,box(.82,.61,.13,MAT.red,-1.03))
const indicators=[-1,0,1].map(x=>{
 const m=cyl(.37,.37,.74,iron,x,2.15);m.rotation.x=Math.PI/2;panel.add(m)
 const mark=box(.15,.48,.82,lit,x,2.15);panel.add(mark);return {m,mark}
});scene.add(panel)
lens.add(beam);beam.rotation.set(0,0,Math.PI/2);beam.position.set(42.5,0,0);beamMat.side=THREE.DoubleSide
const lensGlow=glow(lens,0,12)
for(let i=0;i<6;i++){let a=i*Math.PI/3;lens.add(cyl(.082,.082,2.27,iron,1.26*Math.cos(a),0,1.26*Math.sin(a)))}
lens.add(box(.17,1.68,1.52,amber,1.27))
// Adult pilot, +Z forward. Measurements in metres. Mesh sections follow anatomical landmarks.
player.clear()
const pilot=new THREE.Group(),chest=new THREE.Group(),skull=new THREE.Group()
player.add(pilot);pilot.add(chest);chest.position.y=.98;chest.add(skull);skull.position.y=.62
const skin=M(0xbd7853),lip=M(0x874536),hair=M(0x291d1b),coat=M(0xc64b22),canvas=M(0x99331a),leather=M(0x503327),pants=M(0x263b4f),sole=M(0x171e24),webbing=M(0x313c39),linen=M(0xffdb9a)
function oval(root,mat,x,y,z,a,b,c){
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,9),mat)
 m.position.set(x,y,z);m.scale.set(a,b,c);root.add(m);return m
}
function section(root,mat,rows){
 const v=[],idx=[],n=20
 rows.forEach(([y,w,d,z=0],i)=>{
  for(let j=0;j<n;j++){
   let a=2*Math.PI*j/n,k=i*n+j,h=i*n+(j+1)%n
   v.push(w*Math.sin(a),y,z+d*Math.cos(a))
   if(i)idx.push(k-n,h-n,k,k,h-n,h)
  }
 })
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals()
 const m=new THREE.Mesh(g,mat);root.add(m);return m
}
section(chest,coat,[[-.075,.01,.01],[-.06,.186,.132],[.018,.193,.14],[.04,.172,.123],[.084,.185,.139],[.16,.162,.12],[.25,.184,.129],[.36,.218,.145,.01],[.438,.232,.124],[.482,.192,.108],[.518,.103,.085],[.52,0,0]])
section(chest,skin,[[.47,.085,.075],[.58,.066,.072,.01],[.67,.071,.079,.017]])
section(chest,canvas,[[.448,.116,.118],[.5,.14,.13,-.025],[.57,.124,.116,-.03],[.58,.078,.085]])
section(chest,leather,[[-.026,.195,.143],[.025,.195,.143]])
chest.add(box(.085,.054,.021,brass,0,0,.144),box(.012,.388,.016,iron,0,.246,.144))
oval(chest,MAT.teal,0,.23,-.167,.164,.232,.094)
oval(chest,webbing,0,.165,-.231,.13,.128,.052)
oval(chest,leather,0,.344,-.209,.17,.07,.055)
chest.add(box(.085,.035,.01,linen,0,.21,-.284))
section(skull,skin,[[-.03,.021,.025,.077],[-.018,.048,.058,.057],[.012,.071,.074,.033],[.057,.085,.092,.022],[.09,.081,.092,.017],[.134,.086,.097,.008],[.174,.067,.078],[.199,0,0]])
oval(skull,hair,0,.132,-.021,.095,.092,.105)
oval(skull,hair,0,.077,-.06,.081,.09,.061)
oval(skull,hair,-.034,.157,.052,.074,.041,.069).rotation.z=.23
oval(skull,hair,.047,.15,.043,.047,.04,.065).rotation.z=-.47
oval(skull,skin,0,.064,.11,.013,.029,.017).rotation.x=-.34
oval(skull,lip,0,.023,.11,.024,.004,.005)
const limbs=[]
for(const s of [-1,1]){
 oval(skull,skin,s*.084,.057,-.003,.015,.027,.017)
 oval(skull,hair,s*.081,.105,.008,.011,.045,.04)
 oval(skull,linen,s*.034,.081,.102,.016,.006,.004)
 oval(skull,hair,s*.034,.081,.106,.006,.006,.003)
 oval(skull,hair,s*.035,.096,.102,.024,.005,.005).rotation.z=-s*.12
 oval(chest,webbing,s*.139,.31,.098,.03,.197,.027).rotation.z=-s*.18
 oval(chest,webbing,s*.122,.478,-.024,.032,.036,.151)
 chest.add(box(.052,.042,.02,brass,s*.145,.305,.126),box(.032,.25,.023,leather,s*.085,.33,-.25))
 const hip=new THREE.Group(),knee=new THREE.Group(),foot=new THREE.Group(),arm=new THREE.Group(),elbow=new THREE.Group()
 pilot.add(hip);hip.position.set(s*.102,.953,0);hip.add(knee);knee.position.y=-.431;knee.add(foot);foot.position.y=-.424
 chest.add(arm);arm.position.set(s*.217,.427,0);arm.add(elbow);elbow.position.y=-.308
 section(hip,pants,[[-.46,.061,.065],[-.406,.078,.08],[-.31,.079,.085],[-.17,.097,.108],[-.04,.105,.12,-.009],[.055,.095,.114],[.085,.025,.03]])
 oval(hip,webbing,s*.084,-.207,.008,.027,.087,.072)
 section(knee,pants,[[-.41,.058,.06],[-.32,.066,.068],[-.29,.061,.06],[-.18,.08,.081,-.018],[-.119,.081,.084,-.017],[0,.076,.079],[.031,.03,.035]])
 oval(knee,iron,0,-.012,.055,.064,.082,.031)
 section(foot,leather,[[-.072,.069,.143,.068],[-.034,.072,.141,.067],[.006,.062,.09,.016],[.108,.07,.075],[.126,.062,.067]])
 oval(foot,sole,0,-.078,.069,.076,.023,.153)
 for(let j=0;j<3;j++)foot.add(box(.088,.012,.014,webbing,0,.01+j*.025,.096-j*.014))
 section(arm,coat,[[-.34,.059,.063],[-.253,.07,.071],[-.204,.066,.07],[-.11,.079,.084],[.004,.085,.091],[.051,.064,.068],[.073,.012,.012]])
 section(arm,linen,[[-.173,.074,.079],[-.144,.078,.083]])
 section(elbow,coat,[[-.259,.048,.049],[-.196,.055,.056],[-.092,.075,.075],[-.027,.068,.069],[.018,.056,.063]])
 section(elbow,webbing,[[-.28,.049,.052],[-.234,.053,.054]])
 oval(elbow,leather,0,-.322,0,.035,.073,.049)
 if(s<0)oval(elbow,leather,-s*.019,-.326,.042,.018,.046,.022).rotation.x=-.43
 if(s<0)for(let f=0;f<4;f++)oval(elbow,leather,-s*.011,-.38,.033-f*.021,.017,.039-.003*f,.012).rotation.z=-s*.35
 limbs.push({s,hip,knee,foot,arm,elbow})
}
chest.add(wingL,wingR)
for(const [s,wing] of [[-1,wingL],[1,wingR]]){
 const sail=new THREE.Shape()
 sail.moveTo(0,.32);sail.quadraticCurveTo(s*1.6,.24,s*3.12,-.91)
 sail.lineTo(s*2.82,-1.29);sail.lineTo(s*1.48,-.99);sail.lineTo(0,-1.17);sail.closePath()
 wing.geometry=new THREE.ExtrudeGeometry(sail,{depth:.035,bevelThickness:.012,bevelSize:.012,bevelSegments:2})
 wing.position.set(0,.38,-.14);wing.rotation.set(-Math.PI/2,0,-s*.11,'ZXY')
 const tube=cyl(.032,.032,2.98,iron,s*1.41,-.37,-.038);tube.rotation.z=s*1.17;wing.add(tube)
 const strut=cyl(.027,.027,1.57,leather,s*.72,-.31,-.225);strut.rotation.z=-s*1.32;strut.rotation.x=.82;wing.add(strut)
}
// Batch rigid parts into one vertex-colour mesh per joint.
const fabric=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.74})
function batch(root){
 const xyz=[],norm=[],tint=[],a=new THREE.Vector3()
 for(const m of [...root.children]){
  if(m.isGroup){batch(m);continue}
  if(!m.isMesh||m===wingL||m===wingR)continue
  m.updateMatrix()
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry
  const nm=new THREE.Matrix3().getNormalMatrix(m.matrix)
  for(let i=0;i<g.attributes.position.count;i++){
   a.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m.matrix);xyz.push(a.x,a.y,a.z)
   a.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(nm).normalize();norm.push(a.x,a.y,a.z)
   if(m.userData.back){
    const n=g.attributes.position.getY(i),t=ramp81((n-.13)/.87)
    tint.push(...m.material.color.clone().lerp(new THREE.Color(0x814220),t*.74).toArray())
   }else tint.push(...m.material.color.toArray())
  }
  root.remove(m)
 }
 if(!xyz.length)return
 const g=new THREE.BufferGeometry()
 for(const [k,v] of Object.entries({position:xyz,normal:norm,color:tint}))g.setAttribute(k,new THREE.Float32BufferAttribute(v,3))
 const m=new THREE.Mesh(g,fabric);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m)
}
batch(pilot);for(const d of wild82.herd)batch(d.g)
 for(const cloud of skyClouds){batch(cloud);for(const m of cloud.children){m.castShadow=m.receiveShadow=false;m.material=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1})}}
let stride=0,airPose=0,spread=0,phase=0,compression=0,wasFlying=false
// Locomotion is in the pilot's local +Z. World velocity remains input driven.
let turn8=0,brake8=0,landTime8=1,launch8=0
function steer8(move,dt){
 const s=state,lateral=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 const forward=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))
 const desired=s.gliding?s.yaw-Math.atan2(2.2*lateral,P.glide+2.2*forward):move.lengthSq()?Math.atan2(move.x,move.z):s.yaw
 const delta=Math.atan2(Math.sin(desired-player.rotation.y),Math.cos(desired-player.rotation.y))
 turn8+=(clamp7(delta,-1,1)-turn8)*(1-Math.exp(-10*dt))
 player.rotation.y+=delta*(1-Math.exp(-(move.lengthSq()?15:8)*dt))
}
let offset87=0
const sole87=new THREE.Vector3()
function align87(dt){
 const p=state.pos
 if(p.z>=-107||p.x<12||p.x>96||!state.grounded||work){offset87=0;return}
 let wanted=0,weight=0
 for(const l of limbs){
 const t=(phase/(Math.PI*2)+(l.s<0?.5:0))%1
 if(t>.37&&t<.93)continue
 const q=l.foot.localToWorld(sole87.set(0,-.101,.069))
 wanted=clamp7(groundAt(q.x,q.z)-q.y,-.32,.32)
 weight=t>.93?ramp81((t-.93)/.07):ramp81((.37-t)/.07)
 }
 const speed=weight>.99?dt*7.6:dt*3.1
 offset87+=clamp7(wanted*weight-offset87,-speed,speed)
 pilot.position.y+=offset87
}
function pose(dt,moving){
 const s=state,air=!s.grounded,run=moving&&!air&&(!work||work.stepping)
 const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>1-Math.exp(-dt*t)
 if(wasFlying&&!air)landTime8=0
 if(!wasFlying&&air&&s.vy>2)launch8=1
 wasFlying=air;landTime8+=dt;launch8*=Math.exp(-dt*5)
 compression=air?0:.118*Math.sin(Math.PI*clamp7(landTime8/.32))**2
 if(!run&&stride>.74&&!air)brake8=.9
 brake8*=Math.exp(-dt*10)
 stride=mix(stride,+run,smooth(run?16:12))
 airPose=mix(airPose,+air,smooth(air?12:21))
 spread=mix(spread,+s.gliding,smooth(9))
 const period=wind83.walk()<3?.76:.48
 phase+=dt*(2*Math.PI/period)*(run?1:stride)
 const cycle=phase/(2*Math.PI)%1,push=Math.cos(phase-.92)*stride
 const breathe=Math.sin(elapsed*2.45),idle=(1-stride)*(1-airPose)*(work?0:1)
 const bounce=Math.cos(phase*2-2.02)
 const pelvis=.946-stride*(.088+.021*bounce)-compression
 const contactBlend=air?airPose:0
 pilot.position.y=pelvis-.953+.005*breathe*idle
 pilot.position.x=.023*push+.012*Math.sin(elapsed*1.31)*idle
 pilot.rotation.y=.083*push*(1-spread)
 chest.rotation.set(.155*stride+.69*spread+.94*compression+.023*breathe*idle-.09*brake8+.07*launch8,
   -.24*push+.17*turn8+.027*Math.sin(elapsed*1.6)*idle,.04*push+.13*turn8*stride)
 skull.rotation.set(-chest.rotation.x*.68+.012*breathe,-chest.rotation.y*.65+.19*turn8,-chest.rotation.z*.52)
 for(const {s:side,hip,knee,foot,arm,elbow} of limbs){
  const t=(cycle+(side<0?.5:0))%1,stance=.30,recover=clamp7((t-stance)/(1-stance))
  const arc=Math.sin(Math.PI*recover),ease=recover*recover*(3-2*recover)
  // During support the foot travels rearwards at the walking speed.
  const half=period*wind83.walk()*stance*.5
  const z=(t<stance?half-t*period*wind83.walk():mix(-half,half,ease)-half*.6*Math.sin(2*Math.PI*recover)*arc)*stride
  const lift=(.13+.87*wind83.walk()/5)*(.265*arc**2+.09*Math.sin(2*Math.PI*recover)*arc)*stride
  const sx=Math.sin(player.rotation.y),cz=Math.cos(player.rotation.y),fx=s.pos.x+z*sx+side*.107*cz,fz=s.pos.z+z*cz-side*.107*sx
  const delta=air?0:clamp7(groundAt(fx,fz)-groundAt(s.pos.x,s.pos.z),-.18,.22)
  const incline=air?0:Math.atan(clamp7((groundAt(fx+.1*sx,fz+.1*cz)-groundAt(fx-.1*sx,fz-.1*cz))*5,-.42,.42))
  const h=pelvis-.099-lift-delta,thigh=.431,shin=.424
  const length=clamp7(Math.hypot(z,h),.12,thigh+shin-.0005)
  const k=Math.acos(clamp7((length*length-thigh*thigh-shin*shin)/(2*thigh*shin),-1,1))
  const a=-Math.atan2(z,h)-Math.atan2(shin*Math.sin(k),thigh+shin*Math.cos(k))
  const toe=stride*(.68*arc*(1-recover)-.095*Math.cos(t*2*Math.PI))
  hip.rotation.x=mix(a,-.33-.38*side-.36*launch8+(.85+.28*side)*spread,contactBlend)
  knee.rotation.x=mix(k,.77+.27*side+.34*launch8-.16*spread,contactBlend)
  foot.rotation.x=mix(-a-k+toe-incline*(1-arc),.37+.12*side,contactBlend)
  hip.rotation.z=side*(.023+.045*airPose)-.044*turn8*stride
  const swing=side*Math.cos(phase-.68)*stride
  arm.rotation.z=side*(.11+.075*stride+.25*airPose+1.22*spread+.013*breathe)
  arm.rotation.x=.86*swing+.18*stride-.43*airPose-.58*spread-.31*launch8+.03*side*breathe*idle
  elbow.rotation.x=-.21-.96*stride-.27*side*Math.cos(phase-1.08)*stride-.47*airPose+.56*spread
  if(side>0&&s.hasFuse&&!work){elbow.rotation.x-=.26;arm.rotation.x*=.64}
 }
}



function updateHarbor(dt){
 const d=state.done
 fuseMesh.visible=!d.dock
 fitted.visible=lampGlow.visible=d.dock;rim.visible=!d.dock;socket.material=iron
 hawser.visible=!d.ship
 lever.children[2].position.x=d.station?.62:-.62
 signal.rotation.y=Math.min(Math.PI,signal.rotation.y+(d.station?dt*6:0))
 const n=d.windmill?3:windmillSteps;vane.rotation.y=(3-n)*.87
 indicators.forEach(({m,mark},i)=>{mark.visible=i<n;m.material=i<n?amber:MAT.metal})
 lensGlow.visible=beam.visible=d.lighthouse
 if(d.lighthouse){lens.rotation.y-=dt*.55;beamMat.opacity=.245;lensMat.emissive.setHex(0xffbc29)}
}

// Port hardware in metres
function grain(base,strand,repeat){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,512,256)
 let seed=53;function pick(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let n=0;n<1300;n++){
  const y=pick()*256,x=pick()*580-100
  ctx.globalAlpha=.05+pick()*.29;ctx.strokeStyle=n%4===0?'#fff4cc':strand;ctx.lineWidth=pick()*1.7
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+60,y+pick()*5-2,x+140*pick(),y+1);ctx.stroke()
 }
 const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(...repeat);tex.anisotropy=4
 return new THREE.MeshStandardMaterial({map:tex,roughness:.81})
}
const oak=grain('#956344','#361b11',[3,2]),oiled=grain('#68442c','#30170c',[1,1])
pier.children.forEach(m=>{if(m.material===MAT.wood)m.material=oak})
wreck.children[0].material=oiled;bridge.children[0].material=oak
for(const z of [29,36,43,50])for(const x of [44.5,47.5]){
 const low=terrainH(x,z)-.45,high=bridge.position.y-.22
 if(high>low)scene.add(cyl(.22,.32,high-low,iron,x,(low+high)*.5,z))
}
toolbox.position.set(6,3.01,14.72);toolbox.rotation.y=Math.PI;toolbox.scale.setScalar(.296)
scene.add(box(1.32,.095,.78,oiled,6,2.965,14.74),box(1.19,.07,.65,oak,6,2.52,14.74))
for(const x of [5.47,6.53])for(const z of [14.47,15.01])scene.add(box(.092,.76,.092,oiled,x,2.63,z),box(.106,.14,.106,iron,x,2.32,z))
beacon.position.set(-6,2.25,15.04);beacon.rotation.y=Math.PI;beacon.scale.set(.63,.735,.63)
socket.scale.set(.79,1.33,1);rim.scale.set(.239,.335,.4);fitted.scale.set(.186,.245,.186)
bollard.scale.set(.182,.546,.182)
ropeMat.roughness=1;ropeMat.color.setHex(0xc08e52)
for(let strand=0;strand<3;strand++){
 const pts=curve.getSpacedPoints(210)
 pts.forEach((v,j)=>{const a=j*.99+strand*2.094;v.y+=.035*Math.cos(a);v.x+=.023*Math.sin(a);v.z+=.029*Math.sin(a)})
 hawser.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),235,.013,5,false),strand===2?oiled:MAT.wood))
}
ferry.children[0].material=oak
ferry.add(box(4.25,.41,5.9,iron,0,.04),box(4.38,.11,6.07,MAT.teal,0,.18))
for(const x of [-2,2]){
 ferry.add(box(.14,.12,5.96,MAT.white,x,1.08))
 for(const z of [-2.8,0,2.8])ferry.add(cyl(.05,.05,.65,iron,x,.79,z))
}
ferry.add(cyl(.11,.14,.58,brass,2,.82,-1))
const glint=new THREE.Mesh(new THREE.TorusGeometry(.194,.009,8,40),amber);scene.add(glint)
const footprint=new THREE.Mesh(new THREE.RingGeometry(.32,.375,36),new THREE.MeshBasicMaterial({color:0xffdf72,side:THREE.DoubleSide,transparent:true,opacity:.78}))
footprint.rotation.x=-Math.PI/2;scene.add(footprint)
const handPoint=new THREE.Vector3(),sites=[new THREE.Vector3(6,3.307,14.64),new THREE.Vector3(-6,3.426,14.475),end.clone().add(new THREE.Vector3(-.131,0,-.09))]
const hand=limbs[1],downArm=new THREE.Vector3(0,-1,0)
function reachPalm(dest,w){
  const v=chest.worldToLocal(dest.clone()).sub(hand.arm.position)
  const length=Math.min(.652,Math.max(.08,v.length())),upper=.308,lower=Math.hypot(.048,.341)
  const alpha=Math.acos(THREE.MathUtils.clamp((upper*upper+length*length-lower*lower)/(2*upper*length),-1,1))
  const axis=v.normalize(),bend=new THREE.Vector3(.35,-1,-.45);bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  const elbowDir=axis.clone().multiplyScalar(Math.cos(alpha)).addScaledVector(bend,Math.sin(alpha))
  const q=new THREE.Quaternion().setFromUnitVectors(downArm,elbowDir)
  hand.arm.quaternion.slerp(q,w)
  const lowerDir=axis.multiplyScalar(length).addScaledVector(elbowDir,-upper).normalize().applyQuaternion(q.clone().conjugate())
  hand.elbow.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-.048,-.341,0).normalize(),lowerDir),w)
}
function portFrame(dt){
 const d=state.done,a=work&&spots.indexOf(work.s)
 ferry.position.set(-98-ferryT*12,.24+Math.sin(elapsed*1.4)*.036,71+ferryT*15)
 ferry.rotation.y=-.66*ferryT
 ferry.rotation.z=.022*Math.sin(elapsed*1.2)
 if(work){
  const reachSeconds=work.s===spots[0]?.108:.225
  const t=Math.min(1,work.time/reachSeconds,(.64-work.time)/.28),w=Math.max(0,t*t*(3-2*t))
  const dest=sites[a]
  player.rotation.y+=Math.atan2(Math.sin(bearing(work.s)-player.rotation.y),Math.cos(bearing(work.s)-player.rotation.y))*Math.min(1,dt*17)
   chest.rotation.x+=w*(a===6?.28:[.63,.29,.68][a])
  skull.rotation.x+=w*.18
  const crouch=w*(a===6?.02:[.064,.022,.2][a])
  pilot.position.y-=crouch
  for(const l of limbs){l.hip.rotation.x-=crouch*3.45;l.knee.rotation.x+=crouch*6.9;l.foot.rotation.x-=crouch*3.45}
  player.updateMatrixWorld(true)
  reachPalm(dest,w)
 }
 player.updateMatrixWorld(true)
 handPoint.set(-.048,-.341,0).applyMatrix4(hand.elbow.matrixWorld)
 if(work&&work.s===spots[0]&&!work.applied&&work.time>=.108){
  if(handPoint.distanceTo(sites[0])<=.03){
   work.applied=true
   work.s.act()
  }else if(work.time>.32){
   work=null
   toast('再朝工具箱挪近一点，伸手拿取保险丝',1600)
  }
 }
 gripFrame();fuseMesh.scale.set(.117,.18,.117);fuseMesh.position.copy(state.hasFuse?handPoint:sites[0])
 if(state.hasFuse)hand.elbow.getWorldQuaternion(fuseMesh.quaternion);else fuseMesh.rotation.set(0,0,Math.PI/2)
}
function harborPrompt(){
 const s=onFoot()&&nearSpot(),dest=s||waypoint(targetSpot()),el=$('prompt')
 const i=spots.indexOf(dest),dist=dest?Math.hypot(dest.x-state.pos.x,dest.z-state.pos.z):Infinity
 const ready=s&&facing(s)
 glint.visible=!work&&i>=0&&i<3&&dist<3.6
 if(glint.visible){glint.position.copy(sites[i]);glint.rotation.x=i===1?0:-Math.PI/2;glint.scale.setScalar(i===2?1.4:1)}
 footprint.visible=glint.visible&&!s
 if(footprint.visible)footprint.position.set(dest.x,groundAt(dest.x,dest.z)+.026,dest.z)
 let msg=''
 if(work)msg=work.s===spots[6]?'正在发送巡护记录…':['正在拿取…','正在安装…','正在解缆…'][spots.indexOf(work.s)]
 else if(ready)msg=keys.KeyE?'松开后再按':s.label()
 else if(s)msg='转身面向目标 · '+['工具箱','航标','系缆桩','道岔','风车','灯塔','岸台电键'][spots.indexOf(s)]
 else if(dest&&onFoot()&&guideDone){const nearest=spots.find(o=>Math.hypot(o.x-state.pos.x,o.z-state.pos.z)<Math.max(1.25,o.r));if(!nearest||nearest===dest)msg=(i<0||i===6?dest.label():anchorNames[i])+' · '+(dist<5?dist.toFixed(1):Math.round(dist))+' m'}
 $('toast').style.visibility=work||s?'hidden':'visible';el.style.transition='none';if(el.textContent!==msg)el.textContent=msg;el.style.opacity=msg?'1':'0'
}

for(let i=0;i<6;i++){
 const x=-91.4-.74*i,z=66.75+.46*i
 scene.add(box(.76,.16,1.32,oak,x,.42,z,.55))
 if(i%2===1)scene.add(cyl(.09,.125,.87,oiled,x,.25,z+.48))
}
for(const x of [-2.15,2.15])ferry.add(box(.13,.33,6.08,MAT.teal,x,.42))
for(const z of [-2,1.75])ferry.add(box(3.95,.135,.52,oiled,0,.71,z))
for(const s of [-1,1])for(let k=0;k<4;k++){
 const porthole=cyl(.32,.32,.21,brass,2.52*s,1.75,k*3.25-5)
 porthole.rotation.z=Math.PI/2;wh.add(porthole)
 const pane=cyl(.236,.236,.24,iron,2.52*s,1.75,k*3.25-5)
 pane.rotation.z=Math.PI/2;wh.add(pane)
}

const anchorNames=['工具箱','航标','系缆桩','道岔','风车','灯塔']
let resetting=false,finalTime=0
function restartRun(){
 if(resetting)return
 resetting=true
 const url=new URL(location.href);url.searchParams.delete('shot')
 if(url.href===location.href)location.reload();else location.replace(url.href)
}
$('restart').onclick=restartRun
const replies=[[-58,lhY+18.6,-52],[52,wmY+14,-48],[50,stY+7,24],[-6,5,15],[-91,3,66]].map(([x,y,z])=>{
 const holder=new THREE.Group();holder.position.set(x,y,z);scene.add(holder)
 holder.add(new THREE.Mesh(new THREE.SphereGeometry(.82,14,12),lit))
 const flare=glow(holder,0,17);holder.visible=false;return holder
})
const nightSea=new THREE.Color(0x164061),dusk=new THREE.Color(0x364b73)
const sky0=scene.background.clone(),sea0=water.material.color.clone()
const sweep=glow(scene,0,24)
sweep.visible=false
function finishView(dt){
 if(!state.finished||shot==='6')return
 if(finalTime===0){document.body.classList.add('ending');for(const k in keys)keys[k]=false;skyClouds.forEach(g=>g.visible=false)}
 finalTime+=dt
 const p=Math.min(1,finalTime/3.6)
 scene.background.copy(sky0).lerp(dusk,p)
 scene.fog.color.copy(scene.background);scene.fog.near=220;scene.fog.far=460
 sun.intensity=1-.72*p;water.material.color.copy(sea0).lerp(nightSea,p)
 camera.position.set(-23,102,161);camera.lookAt(-16,5,5)
 lens.rotation.y=-3.34+Math.min(finalTime,5)*.68
 const dir=new THREE.Vector3(Math.cos(lens.rotation.y),0,-Math.sin(lens.rotation.y))
 const range=194
 beam.scale.y=range/85;beam.position.x=range/2
 beam.rotation.z=Math.PI/2;beamMat.opacity=.39
 lens.rotation.order='YXZ';lens.rotation.z=-Math.atan2(lhY+18.4,range)
 sweep.visible=true;sweep.position.copy(dir).multiplyScalar(range).add(new THREE.Vector3(-58,.38,-52))
 replies.forEach((r,i)=>{const t=finalTime-i*.71;r.visible=t>=0;r.scale.setScalar(.94+.92*Math.exp(-Math.abs(t-.19)*4))})
 if(finalTime>=4.2)$('win').style.display='flex'
}
// Separate curled sections for the four gloved fingers and opposing thumb.
const fingertips=[],glove=M(0x512e1f),contactMat=M(0x1c1715)
for(let j=0;j<4;j++){
 const finger=new THREE.Group();hand.elbow.add(finger);finger.position.set(-.01,-.37+j*.019,-.026)
 oval(finger,glove,-.024,0,-.004,.032,.0105,.012)
 oval(finger,glove,-.054,0,.009,.014,.01,.024).rotation.y=-.33
 fingertips.push(finger)
}
const thumb=oval(hand.elbow,glove,-.035,-.307,.027,.041,.018,.016)
const contact=oval(hand.elbow,contactMat,-.029,-.339,.002,.01,.048,.025)
const loop=new THREE.Mesh(new THREE.TorusGeometry(.067,.016,10,42),ropeMat)
loop.position.set(0,-.23,0);loop.rotation.x=1.28;hand.elbow.add(loop)
const line=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,1,10),ropeMat);scene.add(line)
const along=new THREE.Vector3(0,1,0)
function gripFrame(){
 const closeTime=work?.s===spots[0]?.108:.22
 const f=work?Math.min(1,work.time/closeTime,(.64-work.time)/.22):0
 const pressure=state.hasFuse?1:Math.max(0,f)
 fingertips.forEach((m,j)=>{m.rotation.z=(1-pressure)*(1.19-j*.084);m.rotation.y=.15*pressure})
 thumb.rotation.z=.81*pressure;contact.visible=pressure>.4
 line.visible=loop.visible=!!(work&&work.s===spots[2]&&f>.38)
 if(line.visible){
  const v=handPoint.clone().sub(sag)
  line.position.copy(sag).lerp(handPoint,.5);line.scale.y=v.length()
  line.quaternion.setFromUnitVectors(along,v.normalize())
 }
}
// Staggered, individually stained planks, fasteners and damp patches baked on one surface.
const deckMap=document.createElement('canvas');deckMap.width=2048;deckMap.height=1024
const pen=deckMap.getContext('2d')
let seedPort=425
function rndPort(){seedPort=seedPort*16807%2147483647;return seedPort/2147483647}
pen.fillStyle='#34251b';pen.fillRect(0,0,2048,1024)
for(let row=0;row<28;row++){
 const y=row*36.57
 for(let x=-rndPort()*380;x<2048;){
  let w=270+Math.floor(rndPort()*332)
  pen.fillStyle='hsl('+(25+5*rndPort())+',36%,'+(33+15*rndPort())+'%)';pen.fillRect(x,y,w-2,35)
  for(let g=0;g<88;g++){
   pen.fillStyle=g%3?'#37231b24':'#ffe0b333';pen.fillRect(x+rndPort()*w*.68,y+rndPort()*34,rndPort()*w*.31,.95)
  }
  for(const dx of [10,w-12])for(const dy of [8,27]){
   pen.fillStyle='#392c27';pen.beginPath();pen.arc(x+dx,y+dy,2.6,0,6.29);pen.fill()
   pen.fillStyle='#beae96';pen.fillRect(x+dx-1,y+dy-1,2,1)
  }
  x+=w
 }
}
for(let j=0;j<42;j++){
 const x=rndPort()*2048,y=rndPort()*1024,r=44+rndPort()*145
 const g=pen.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#20293979');g.addColorStop(1,'#20293900');pen.fillStyle=g;pen.fillRect(x-r,y-r,2*r,2*r)
}
const deckTex=new THREE.CanvasTexture(deckMap);deckTex.anisotropy=8;deckTex.wrapS=deckTex.wrapT=THREE.RepeatWrapping
pier.children.filter(o=>o.material===oak).forEach((m,i)=>{
 const t=deckTex.clone();t.offset.set(0,(i%2)*.5);t.repeat.set(1,.5);t.needsUpdate=true
 m.material=new THREE.MeshStandardMaterial({map:t,roughnessMap:t,roughness:.94,metalness:.12})
 if(i%4>=2)m.rotation.y=Math.PI
})
const corrosion=document.createElement('canvas');corrosion.width=corrosion.height=256
const brush=corrosion.getContext('2d');brush.fillStyle='#ebeeef';brush.fillRect(0,0,256,256)
for(let i=0;i<1500;i++){
 brush.fillStyle=i%2?'#8d441fa8':'#50260a75'
 brush.fillRect(256*rndPort(),rndPort()**4*256,1+3*rndPort(),1+5*rndPort())
}
const oxidation=new THREE.CanvasTexture(corrosion)
for(const m of [beacon.children[0],toolbox.children[1],bollard.children[1]]){
 m.material=m.material.clone();m.material.map=oxidation;m.material.roughnessMap=oxidation;m.material.metalness=.36
}


// Procedural surfaces. Shared mipmapped maps, no external texture requests.
const V7=THREE.Vector3,clamp7=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
let seed7=741
function rand7(){seed7=seed7*16807%2147483647;return seed7/2147483647}
const lattice=Float32Array.from({length:65536},rand7)
function grain7(x,y,n){
 const u=x*n,v=y*n,a=Math.floor(u),b=Math.floor(v),f=t=>t*t*(3-2*t),p=f(u-a),q=f(v-b)
 const sample=(i,j)=>lattice[((i%n)+256*(j%n))&65535]
 return (sample(a,b)*(1-p)+sample(a+1,b)*p)*(1-q)+(sample(a,b+1)*(1-p)+sample(a+1,b+1)*p)*q
}
function tile7(size,fn){
 const c=document.createElement('canvas');c.width=c.height=size
 const ctx=c.getContext('2d'),pic=ctx.createImageData(size,size)
 for(let j=0,i=0;j<size;j++)for(let x=0;x<size;x++){
 const u=x/size,v=j/size,g=grain7(u,v,6)*.52+grain7(u,v,16)*.29+grain7(u,v,48)*.14+rand7()*.05
 const rgb=fn(u,v,g);for(let k=0;k<3;k++)pic.data[i++]=rgb[k];pic.data[i++]=255
 }
 ctx.putImageData(pic,0,0)
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t
}
const woodWet=tile7(512,(u,v,g)=>{
 const y=Math.floor(v*28),strand=grain7(u,((v*6)%1),48),fine=Math.sin(4400*v+11*g+Math.sin(37*u)*3)
 const s=clamp7((g-.41)*5+.08*strand+.04*fine),val=132+108*s
 return [val,val,val]
})
const grainHeight=tile7(512,(u,v,g)=>{const a=128+58*Math.sin(v*1080+g*23+Math.sin(u*25))+18*rand7();return [a,a,a]})
pier.children.filter(m=>m.material?.map).forEach((m,i)=>{
 const r=woodWet.clone();r.needsUpdate=true;r.offset.set((i*.271)%1,(i*.133)%1);r.repeat.set(1,.5)
 const t=m.material.map;t.offset.x=(i*.113)%1
 m.material.roughnessMap=r;m.material.bumpMap=grainHeight;m.material.bumpScale=.0025;m.material.metalness=.04
})
const patina=tile7(512,(u,v,g)=>{
 const edge=Math.pow(Math.abs(v*2-1),5),a=clamp7((g+.23*edge+.06*rand7()-.667)*14)
 return [224-a*62,232-a*154,229-a*193]
})
for(const m of [beacon.children[0],toolbox.children[1],bollard.children[1]]){
 const mat=m.material
 mat.map=patina;mat.bumpMap=patina;mat.bumpScale=.004;mat.roughnessMap=woodWet;mat.roughness=.94;mat.metalness=.44
}
const fiber7=tile7(256,(u,v,g)=>{
 const ridge=Math.sin(2*Math.PI*(9*u+3*v)+g*1.4),a=152+ridge*37+g*47+rand7()*21
 return [a,a*.93,a*.78]
})
fiber7.repeat.set(22,2)
ropeMat.map=fiber7;ropeMat.bumpMap=fiber7;ropeMat.bumpScale=.004;ropeMat.color.setHex(0xf4d292)
const ridges7=tile7(512,(u,v,g)=>{
 const split=clamp7(1-Math.abs(g-.47)*60),b=144+100*g-35*split+rand7()*14
 return [b,b+3,b+4]
})
MAT.rock.map=ridges7;MAT.rock.bumpMap=ridges7;MAT.rock.bumpScale=.12
const ground7=ridges7.clone();ground7.repeat.set(16.6,18.3);ground7.needsUpdate=true
terrain.material.map=ground7;terrain.material.bumpMap=ground7;terrain.material.bumpScale=.013
// Bake the slope of each repeating height field once, in metres. Keep the
// source resolution, anisotropy, UV channel, repeat and seam across tiles.
function bakeSlope92(material,spanX,spanY){
 const height=material.bumpMap,source=height.image
 const w=source.width,h=source.height
 const pixels=source.getContext('2d').getImageData(0,0,w,h).data
 const target=document.createElement('canvas')
 target.width=w;target.height=h
 const context=target.getContext('2d'),out=context.createImageData(w,h)
 const sample=(x,y)=>pixels[((y+h)%h*w+(x+w)%w)*4]/255
 const sx=material.bumpScale*w/(2*spanX)
 const sy=material.bumpScale*h/(2*spanY)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const dx=(sample(x-1,y)-sample(x+1,y))*sx
   const dy=(sample(x,y+1)-sample(x,y-1))*sy
   const len=127.5/Math.sqrt(1+dx*dx+dy*dy)
   const j=(y*w+x)*4
   out.data[j]=127.5+dx*len
   out.data[j+1]=127.5+dy*len
   out.data[j+2]=127.5+len
   out.data[j+3]=255
 }
 context.putImageData(out,0,0)
 const normals=new THREE.CanvasTexture(target)
 normals.channel=height.channel
 normals.wrapS=height.wrapS;normals.wrapT=height.wrapT
 normals.repeat.copy(height.repeat);normals.offset.copy(height.offset)
 normals.anisotropy=height.anisotropy
 material.normalMap=normals
 material.bumpMap=null
}
bakeSlope92(terrain.material,500/16.6,500/18.3)
const tp7=terrGeo.attributes.position,tc7=terrGeo.attributes.color
for(let j=0;j<tp7.count;j++){
 const x=tp7.getX(j),y=tp7.getY(j),z=tp7.getZ(j)
 const c=new THREE.Color(0x267b47).lerp(new THREE.Color(0x80ad42),clamp7(.46+.22*Math.sin(z*.14)+.27*Math.sin(x*.11)))
 c.lerp(new THREE.Color(0x427e65),clamp7((-x-4)/65)*.67)
 c.lerp(new THREE.Color(0xd9bb72),clamp7((x-22)/50)*.56)
 c.lerp(new THREE.Color(0x8e9295),clamp7((y-10)/4))
 c.lerp(new THREE.Color(0xf4d9a8),clamp7((2.4-y)/2))
 const r=Math.hypot(x,z),a=Math.atan2(z,x)
 if(r>110&&y>1.2)c.lerp(new THREE.Color(0xbca775),.8*ramp81((2.8-Math.min(Math.abs(r-119-2*Math.sin(8*a)),Math.abs(r-164-4*Math.sin(7*a)),Math.abs(x)*Number(z<0)+999*Number(z>=0)))/2))
 wind83.tint(x,y,z,c);tc7.setXYZ(j,c.r,c.g,c.b)
}
tc7.needsUpdate=true
scene.fog.color.setHex(0xb0d4d5);scene.fog.near=96;scene.fog.far=428
for(const g of skyClouds){
 const r=Math.hypot(g.position.x,g.position.z)
 if(r<72){g.position.x*=95/Math.max(1,r);g.position.z*=95/Math.max(1,r)}
 g.scale.set(1.18,.72,1.18)
}
scene.background.setHex(0xb0d9e2);sky0.copy(scene.background)
water.material.color.setHex(0x297f95);sea0.copy(water.material.color)
const wave7=tile7(256,(u,v,g)=>{const a=118+Math.sin(v*94.24778+g*23)*39+g*72;return [a,a,a]})
wave7.repeat.set(42,52);water.material.bumpMap=wave7;water.material.bumpScale=.078
bakeSlope92(water.material,1200/42,1200/52)
water.material.normalMap.offset=wave7.offset
water.material.roughness=.38;water.material.opacity=.96
const sky7=new THREE.Mesh(new THREE.SphereGeometry(465,36,24),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 ray; void main(){vec3 d=normalize(ray);float h=smoothstep(-.05,.6,d.y);float a=pow(max(0.,dot(d,normalize(vec3(.65,.32,.4)))),12.);gl_FragColor=vec4(mix(vec3(.79,.88,.86),vec3(.22,.55,.76),h)+vec3(.23,.16,.06)*a,1.);}'
}));sky7.renderOrder=100;scene.add(sky7)
const shadeTexture7=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,1,48,48,48);g.addColorStop(0,'#16252cbb');g.addColorStop(.5,'#16252c59');g.addColorStop(1,'#16252c00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return new THREE.CanvasTexture(c)})()
function shadow7(x,z,w,d){
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:shadeTexture7,transparent:true,depthWrite:false}))
 sh.position.set(x,groundAt(x,z)+.03,z);sh.rotation.x=-Math.PI/2;scene.add(sh);return sh
}
const feet7=shadow7(0,0,1.4,.92)
for(const p of [[6,14.7,2.5,1.8],[-6,15,2.2,2.2],[-91,66.56,1.4,1],[50,24,3,2],[52,-43,4,2],[-58,-49,6,2]])shadow7(...p)
// Each landmark reads from its silhouette before the marker becomes legible.
const oxide7=M(0x99472e),ink7=M(0x234450),blue7=M(0x157889),cream7=M(0xffe5ae),saffron7=M(0xe4a632)
const dock7=new THREE.Group();dock7.position.set(0,2.22,20);scene.add(dock7)
for(const s of [-1,1]){
 dock7.add(box(.45,6.3,.54,oiled,s*6,3.15),box(.56,.45,.68,brass,s*6,5.4))
 const brace=box(.26,3.2,.33,oiled,s*4.95,5.12);brace.rotation.z=s*.79;dock7.add(brace)
 dock7.add(box(2.1,1.1,.08,blue7,s*5,7.3),cyl(.055,.066,2.1,iron,s*6,7.05))
 const buoy=cyl(.4,.4,.64,amber,s*5.96,4.97,-.46);dock7.add(buoy)
}
dock7.add(box(13.6,.4,.68,ink7,0,6.3))
const logo7=new THREE.Mesh(new THREE.TorusGeometry(.82,.115,8,32),brass);logo7.position.set(0,6.82,-.46);dock7.add(logo7)
for(const side of [-1,1]){
 const spar=box(4.2,.19,.18,cream7,side*1.96,7.12,-.42);spar.rotation.z=side*.21;dock7.add(spar)
}
const bell7=new THREE.Group();bell7.position.set(3.5,5,0);station.add(bell7)
bell7.add(box(3.4,6,3.4,oxide7,0,3),box(3.85,.34,3.85,cream7,0,5.88),cone(2.92,3.2,ink7,0,7.55,4))
bell7.children[2].rotation.y=.785
for(let i=0;i<4;i++){
 const face=new THREE.Group();face.rotation.y=i*Math.PI/2;bell7.add(face)
 const dial=cyl(1.08,1.08,.15,cream7,0,4.1,1.74,28);dial.rotation.x=Math.PI/2;face.add(dial)
 face.add(box(.12,.85,.09,iron,0,4.45,1.86))
 const h=box(.12,.64,.09,iron,.24,4.24,1.86);h.rotation.z=-1.04;face.add(h)
}
for(let i=0;i<5;i++)station.add(box(.18,3,.18,ink7,i*2.86-5.72,1.8,6.22))
station.add(box(13,.32,3.3,oxide7,0,3.42,4.88))
for(const b of blades.children){b.add(box(1.75,.84,.12,saffron7,.95,6.72,.015),box(1.76,.14,.15,oxide7,.95,6.11,.015))}
windmill.add(cyl(3.38,3.43,.54,oxide7,0,4.7,0,32))
for(let i=0;i<10;i++){const a=i*Math.PI/5;windmill.add(box(.64,1.36,.17,ink7,2.94*Math.sin(a),9.48,2.94*Math.cos(a),a))}
for(let i=0;i<16;i++){
 const a=i*Math.PI/8;lighthouse.add(cyl(.052,.052,1.1,ink7,2.18*Math.sin(a),17.91,2.18*Math.cos(a)))
}
const rail7=new THREE.Mesh(new THREE.TorusGeometry(2.18,.09,8,40),ink7);rail7.rotation.x=Math.PI/2;rail7.position.y=18.46;lighthouse.add(rail7)
lighthouse.add(cyl(.06,.1,2.66,iron,0,22),box(2.55,.86,.12,MAT.red,1.27,22.8))
wreck.children[2].visible=false
const sail7=new THREE.Shape();sail7.moveTo(-.4,0);sail7.lineTo(4.2,-.63);sail7.lineTo(3.35,1.14);sail7.lineTo(4.76,1.01);sail7.lineTo(-.6,8.2);sail7.closePath()
const torn7=new THREE.Mesh(new THREE.ShapeGeometry(sail7),M(0xc15a37));torn7.material.side=THREE.DoubleSide;torn7.position.set(-1.16,4,-2);torn7.rotation.y=.44;wreck.add(torn7)
for(let i=0;i<6;i++)wreck.add(box(5.22,.17,.27,oiled,0,2.84,i*2.28-6))

// Draw static groves in regional batches, retaining all geometry and pixel density.
function pack7(){
 const groups=new Map()
 for(const g of scene.children.slice()){
  if(!g.isGroup||g.children.length!==3||!g.children.every(m=>m.isMesh&&[MAT.leaf,MAT.trunk,MAT.wood,MAT.darkWood,MAT.metal].includes(m.material)))continue
  g.updateMatrixWorld(true)
  for(const m of g.children){
   const key=[m.material.uuid,Math.floor(g.position.x/60),Math.floor(g.position.z/60)].join(':')
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(m)
  }
  scene.remove(g)
 }
 for(const meshes of groups.values()){
  const pos=[],norm=[],v=new V7()
  for(const m of meshes){
   const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry
   const t=new THREE.Matrix3().getNormalMatrix(m.matrixWorld)
   for(let i=0;i<g.attributes.position.count;i++){
    v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m.matrixWorld);pos.push(v.x,v.y,v.z)
    v.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(t).normalize();norm.push(v.x,v.y,v.z)
   }
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3))
  const mesh=new THREE.Mesh(g,meshes[0].material);mesh.userData.static87=true;mesh.matrixAutoUpdate=false;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
}
pack7()
const wakes7=[-1,1].map(s=>{
 const g=new THREE.BufferGeometry(),pos=new Float32Array(84)
 g.setAttribute('position',new THREE.BufferAttribute(pos,3))
 const m=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xfff4be,transparent:true,opacity:.71}))
 m.visible=false;m.frustumCulled=false;scene.add(m);return {m,s,pos}
})
const pulse7=new THREE.Mesh(new THREE.RingGeometry(.91,1,48),new THREE.MeshBasicMaterial({color:0xffca4a,side:THREE.DoubleSide,depthWrite:false,transparent:true}))
pulse7.rotation.x=-Math.PI/2;scene.add(pulse7)
let yaw7=state.yaw,bank7=0,flash7=0,ring7=false,count7=0
const guideFlags7=[]
for(let k=0;k<3;k++){
 const z=-23+6*k,x=4.3,base=groundAt(x,z)
 scene.add(cyl(.04,.064,2.6,oiled,x,base+1.3,z))
 const flag=new THREE.Group();flag.position.set(x,base+2.32,z);flag.scale.set(1.62,1.46,1)
 for(let j=0;j<6;j++)flag.add(box(.253,.32-j*.044,.04,j===0?cream7:amber,j*.25+.125,0,0))
 guideFlags7.push(flag);scene.add(flag)
}
function seabreeze(dt){
 const s=state,pos=s.pos,dyaw=Math.atan2(Math.sin(s.yaw-yaw7),Math.cos(s.yaw-yaw7))
 const ease=1-Math.exp(-dt*6)
 yaw7=s.yaw;bank7+=((s.gliding?clamp7(-dyaw/Math.max(.008,dt)*.17+.22*(Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))),-.32,.32):0)-bank7)*ease
 pilot.rotation.z=bank7+.06*turn8*stride;align87(dt)
 const fov=58+(s.gliding&&!s.finished?4:0)
 if(Math.abs(camera.fov-fov)>.001){camera.fov+=(fov-camera.fov)*ease;camera.updateProjectionMatrix()}
 sky7.visible=!s.finished;sky7.position.copy(camera.position)
 wave7.offset.x-=dt*.045*wind83.uniform.value.x;wave7.offset.y+=dt*.045*wind83.uniform.value.y
 feet7.position.set(pos.x,groundAt(pos.x,pos.z)+.032,pos.z)
 feet7.material.opacity=clamp7(1-(pos.y-feet7.position.y)*.48)
 for(const w of wakes7){
  const on=s.gliding&&!s.finished,p=w.pos
  if(on){
   p.copyWithin(3,0,81)
   const v=new V7(w.s*3.03,-.98,0).applyMatrix4((w.s>0?wingR:wingL).matrixWorld)
   v.toArray(p,0);if(!w.m.visible)for(let j=1;j<28;j++)v.toArray(p,j*3)
   w.m.geometry.attributes.position.needsUpdate=true
  }
  w.m.visible=on
 }
 const n=Object.values(s.done).filter(Boolean).length
 if((!ring7&&s.ringPassed)||n>count7){
  flash7=1;pulse7.position.set(pos.x,pos.y+.14,pos.z)
  pulse7.material.color.setHex(n>count7?0xffce55:0x90ffed)
 }
 ring7=s.ringPassed;count7=n;flash7=Math.max(0,flash7-dt*1.38)
 pulse7.visible=flash7>0&&!s.finished;pulse7.scale.setScalar(.4+(1-flash7)*(n?4:2.25));pulse7.material.opacity=flash7
 const target=waypoint(targetSpot())
 for(const f of guideFlags7){
  f.rotation.y=-Math.atan2(wind83.dz,wind83.dx)
  wave88(f,.78,.025)
 }
}


// Coastal village. Build rigid details once and batch by material and region.
const dark8=M(0x30474a,.62),trim8=M(0xffedc5),roof8=M(0xb45336),slate8=M(0x496478),shutters8=M(0x34776c),stone8=M(0x897e69),bloom8=M(0xea7550)
const details8=new THREE.Group();scene.add(details8)
function beam8(root,start,end,w,material){
 const a=new V7(...start),b=new V7(...end),axis=b.clone().sub(a)
 const slat=box(w,axis.length(),w,material)
 slat.position.copy(a).lerp(b,.5);slat.quaternion.setFromUnitVectors(new V7(0,1,0),axis.normalize());root.add(slat)
}
function block8(root,mat,x,y,z,w,h,d){const o=box(w,h,d,mat,x,y,z);root.add(o);return o}
function stones8(x,z,n){
 for(let k=0;k<n;k++){
 const px=x+(rand7()-.5)*6,pz=z+(rand7()-.5)*4,h=terrainH(px,pz)
 const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),k%2?stone8:dark8)
 rock.scale.set(.14+.45*rand7(),.13+.24*rand7(),.12+.32*rand7());rock.position.set(px,h+.035,pz);rock.rotation.y=k*1.4;details8.add(rock)
 }
}
homes8.forEach((h,i)=>{
 const frame=new THREE.Group();details8.add(frame);frame.position.copy(h.position);frame.rotation.copy(h.rotation)
 const paint=[shutters8,slate8,oxide7][i%3],tile=i%3===1?slate8:roof8
 h.children[1].visible=false
 block8(frame,stone8,0,-.4,0,6.4,1.55,5.32)
 block8(frame,cream7,0,3.94,0,6.5,.23,5.55)
 for(const side of [-1,1]){
  for(const z of [-2.48,2.48])block8(frame,oiled,side*2.96,2,z,.18,4.1,.22)
  const r=block8(frame,tile,0,5.08,side*1.48,6.94,.19,3.84);r.rotation.x=side*.65
  for(let j=0;j<10;j++)block8(frame,tile,0,4.03+j*.235,side*(2.9-j*.31),7.03,.086,.15)
  for(let j=0;j<12;j++)block8(frame,oiled,side*3.01,4.08+j*.18,0,.12,.195,5.18-j*.435)
  beam8(frame,[side*3.24,3.87,-3.04],[side*3.24,6.31,0],.17,trim8)
  beam8(frame,[side*3.24,6.31,0],[side*3.24,3.87,3.04],.17,trim8)
  block8(frame,paint,side*3.07,2.34,0,.12,1.4,1.22)
  for(const z of [-.59,0,.59])block8(frame,trim8,side*3.15,2.34,z,.11,1.53,.065)
  for(const y of [1.61,2.31,3.05])block8(frame,trim8,side*3.15,y,0,.12,.08,1.43)
  const x=side*1.8
  for(const dx of [-.57,0,.57])block8(frame,trim8,x+dx,2.6,2.65,.064,1.28,.076)
  for(const y of [2,2.58,3.2])block8(frame,trim8,x,y,2.65,1.26,.08,.097)
  for(const off of [-.83,.83]){
   block8(frame,paint,x+off,2.6,2.58,.38,1.2,.13)
   for(const k of [-.39,.39])block8(frame,dark8,x+off,2.6+k,2.66,.42,.054,.04)
  }
  block8(frame,oiled,x,1.88,2.79,1.42,.25,.42)
  for(let j=0;j<6;j++)frame.add(cone(.103,.16+rand7()*.28,j%2?bloom8:MAT.leaf,x-.56+j*.21,2.1,2.79,6))
  block8(frame,oiled,side*.62,1.16,2.68,.11,2.34,.24)
  block8(frame,oiled,side*.89,1.22,3.54,.12,2.44,.13)
  beam8(frame,[side*.89,1.95,3.54],[side*.89,2.48,3.06],.095,oiled)
 }
 block8(frame,tile,0,6.26,0,7.12,.19,.28)
 block8(frame,stone8,1.96,5.9,-.82,.69,2.14,.69);block8(frame,oiled,1.96,6.99,-.82,.91,.18,.91)
 block8(frame,paint,0,2.63,3.14,2.24,.13,1.74).rotation.x=.24
 for(let k=0;k<3;k++)block8(frame,stone8,0,.14-k*.14,2.92+k*.45,2.29,.34,.6)
 frame.add(cyl(.07,.07,.19,brass,.34,1.16,2.72,8))
})
// Plank joints, mooring posts with crossing lashings, edge curbs and lamps.
for(const s of [-1,1]){
 for(let z=0;z<=72;z+=8){
  details8.add(cyl(.315,.342,1.04,oiled,s*8,2.50,z,14))
  for(const y of [2.48,2.58,2.68])details8.add(cyl(.38,.38,.084,brass,s*8,y,z,12))
  details8.add(cyl(.395,.395,.12,iron,s*8,3,z,14))
  if(z<72){
   block8(details8,oiled,s*8.23,2.31,z+4,.31,.17,7.22)
   beam8(details8,[s*8,2.86,z],[s*8,2.58,z+4],.068,cream7)
   beam8(details8,[s*8,2.58,z+4],[s*8,2.86,z+8],.068,cream7)
  }
  if(z%24===0){
   details8.add(cyl(.088,.16,2.64,dark8,s*8,4.26,z))
   block8(details8,iron,s*7.6,5.53,z,.97,.11,.14)
   beam8(details8,[s*8,4.95,z],[s*7.48,5.53,z],.077,iron)
   details8.add(cyl(.18,.23,.47,amber,s*7.21,5.07,z,8),cone(.32,.21,dark8,s*7.21,5.4,z,8),cyl(.24,.24,.08,dark8,s*7.21,4.81,z,8))
  }
 }
}
for(let j=0;j<12;j++)for(const s of [-1,1]){
 const z=17+j*4.9,x=s*(10.8+rand7()*1.6)
 stones8(x,z,4)
}
for(let k=0;k<16;k++){
 const a=k*Math.PI/8
 block8(details8,k%2?cream7:stone8,-58+3.08*Math.cos(a),lhY+.16,-52+3.08*Math.sin(a),.77,.26,1.26).rotation.y=-a
}
for(const s of [-1,1])for(let i=0;i<5;i++){
 const a=i*.37+.6,r=2.67-.16*i,z=-52+r*Math.sin(a)
 block8(details8,dark8,-58+s*r*Math.cos(a),lhY+4.96+i*2.4,z,.37,.74,.29).rotation.y=s*(1.57-a)
}
function batch8(root){
 root.updateMatrixWorld(true)
 const bins=new Map()
 root.traverse(m=>{
 if(!m.isMesh)return
 const center=new V7().setFromMatrixPosition(m.matrixWorld)
 const leaf=!!m.material.userData.leafy
 const solid=!leaf&&!m.material.map&&!m.material.transparent&&!m.material.emissive?.getHex()&&!m.material.vertexColors&&m.material.side===THREE.FrontSide&&m.material.roughness>.65
 // Cluster dense foliage more tightly along the coast. Keep sparse material
 // groups large so the hardware can still submit them in a single draw.
 const cell=leaf?40:solid?60:80
 const id=(leaf?'leaf':solid?'solid':m.material.uuid)+'-'+Math.floor(center.x/cell)+'-'+Math.floor(center.z/cell)
 if(!bins.has(id))bins.set(id,{pos:[],norm:[],uv:[],rgb:[],paint:leaf||solid,mat:m.material})
 const b=bins.get(id),g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,t=new THREE.Matrix3().getNormalMatrix(m.matrixWorld),v=new V7()
 for(let j=0;j<g.attributes.position.count;j++){
  v.fromBufferAttribute(g.attributes.position,j).applyMatrix4(m.matrixWorld);b.pos.push(v.x,v.y,v.z)
  v.fromBufferAttribute(g.attributes.normal,j).applyMatrix3(t).normalize();b.norm.push(v.x,v.y,v.z)
  b.uv.push(g.attributes.uv.getX(j),g.attributes.uv.getY(j))
  if(b.paint){
   const k=leaf?.83+.17*Math.max(0,v.y):1
   b.rgb.push(m.material.color.r*k,m.material.color.g*k,m.material.color.b*k)
  }
 }
 })
 scene.remove(root)
 for(const b of bins.values()){
  const g=new THREE.BufferGeometry()
  for(const [key,src,n] of [['position',b.pos,3],['normal',b.norm,3],['uv',b.uv,2]])g.setAttribute(key,new THREE.Float32BufferAttribute(src,n))
  if(b.paint){
   g.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3))
   const orig=b.mat;b.mat=orig.clone();b.mat.vertexColors=true;b.mat.color.setHex(0xffffff);b.mat.onBeforeCompile=orig.onBeforeCompile
  }
  const m=new THREE.Mesh(g,b.mat);m.userData.static87=true;m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)
 }
}
const jib8=new THREE.Group();details8.add(jib8);jib8.position.copy(crane.position)
block8(jib8,stone8,0,.28,0,2.22,.58,2.22)
block8(jib8,ink7,-1.62,10.48,0,1.62,1.54,1.52)
block8(jib8,saffron7,.55,6.35,0,2.34,2,1.68)
for(const s of [-1,1]){
 block8(jib8,dark8,.64,6.62,s*.86,1.83,.99,.07)
 block8(jib8,trim8,.7,6.62,s*.91,.066,1.04,.04)
 beam8(jib8,[-.12,8.02,s*.33],[3.6,10.6,s*.33],.19,oxide7)
 beam8(jib8,[-.44,12.8,s*.31],[7.79,10.88,s*.31],.059,iron)
 beam8(jib8,[-.44,12.8,s*.31],[-2.34,10.88,s*.31],.069,iron)
}
block8(jib8,iron,-.44,11.69,0,.31,2.42,.83)
for(let i=0;i<9;i++)block8(jib8,saffron7,0,1.39+i*.46,.4,.96,.081,.17)
block8(jib8,brass,7.4,4.62,0,.38,.41,.38)
const hook8=new THREE.Mesh(new THREE.TorusGeometry(.32,.075,8,20,Math.PI*1.52),iron)
hook8.position.set(7.4,4.15,0);hook8.rotation.z=1.57;jib8.add(hook8)
batch8(details8);batch8(rocks85)
// Low clusters of meadow grasses follow the ground, avoiding paths, planks and stone.
const meadowTime8={value:0}
function meadow8(){
 const p=[],col=[],weights=[],indices=[]
 for(let i=0;i<3400;i++){
  const phi=rand7()*Math.PI*2,r=8+Math.sqrt(rand7())*102
  let x=Math.cos(phi)*r,z=Math.sin(phi)*r
  if(i<550){x=(i%2===0?-1:1)*(9+rand7()*18);z=-19+rand7()*87}
  if(Math.abs(x)<9.1&&z>-35&&z<81)continue
  if(clear87(x,z)||terrainH(x,z)<1.72||terrainH(x,z)>13.6)continue
  if(homes8.some(g=>Math.hypot(g.position.x-x,g.position.z-z)<4.5))continue
  const olive=rand7(),size=.18+rand7()*.31
  const tone=new THREE.Color(0x408440).lerp(new THREE.Color(0xbac04f),olive)
  for(let j=0;j<10;j++){
   const angle=rand7()*6.283,t=rand7()*1.05,px=x+Math.cos(angle)*t,pz=z+Math.sin(angle)*t,py=terrainH(px,pz)-.062
   const w=.029+rand7()*.05,h=size*(.66+rand7()),lean=(rand7()-.45)*.19
   const dx=Math.cos(angle)*w,dz=Math.sin(angle)*w,k=p.length/3
   p.push(px-dx,py,pz-dz,px+dx,py,pz+dz,px+lean,py+h,pz+.08)
   indices.push(k,k+1,k+2);weights.push(0,0,h)
   const v=j===0&&olive>.77?new THREE.Color(0xffdf82):tone
   for(const f of [.57,.63,1.18])col.push(v.r*f,v.g*f,v.b*f)
  }
 }
 const g=new THREE.BufferGeometry();g.setIndex(indices)
 for(const [name,v,n] of [['position',p,3],['color',col,3],['bend',weights,1]])g.setAttribute(name,new THREE.Float32BufferAttribute(v,n))
 const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})
 mat.onBeforeCompile=sh=>{
  sh.uniforms.meadowTime=meadowTime8;sh.uniforms.wind83=wind83.uniform
  sh.vertexShader='uniform vec2 wind83;uniform float meadowTime;attribute float bend;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.xz+=wind83*bend*(.21+.17*sin(dot(position.xz,wind83)*.58-meadowTime*2.3));')
 }
 const tiles=new Map()
 for(let i=0;i<indices.length;i+=3){
 const a=indices[i],key=Math.floor(p[3*a]/48)+10*Math.floor(p[3*a+2]/48)
 if(!tiles.has(key))tiles.set(key,[])
 tiles.get(key).push(a,a+1,a+2)
 }
 for(const ids of tiles.values()){
 const tile=new THREE.BufferGeometry(),b=new THREE.Box3(),v=new THREE.Vector3()
 for(const name in g.attributes)tile.setAttribute(name,g.attributes[name])
 for(const j of ids)b.expandByPoint(v.fromBufferAttribute(g.attributes.position,j))
 tile.setIndex(ids);tile.boundingBox=b.expandByScalar(.9);tile.boundingSphere=b.getBoundingSphere(new THREE.Sphere())
 const o=new THREE.Mesh(tile,mat);o.matrixAutoUpdate=false;o.userData.static87=true;scene.add(o)
 }
}
meadow8()
// Height and angle variation break up repeating tree silhouettes.
function fir8(scale,layers,base,radius){
 const pos=[],idx=[],n=13
 for(let j=0;j<layers;j++){
  const k=pos.length/3,y=base+j*.87,r=radius*(1-.17*j)
  pos.push(0,(y+2.04)*scale,0)
  for(let i=0;i<n;i++){
   const angle=i*6.283/n+j*.64,reach=r*(.88+.19*Math.sin(i*73+j))
   pos.push(reach*Math.sin(angle)*scale,(y+.12*Math.cos(i*3.4+j))*scale,reach*Math.cos(angle)*scale)
   idx.push(k,k+1+i,k+1+(i+1)%n)
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
 return new THREE.Mesh(g,MAT.leaf)
}
const ribbons8=wakes7.map(w=>{
 const g=new THREE.BufferGeometry(),p=new Float32Array(28*6),idx=[]
 for(let k=0;k<27;k++){const a=k*2;idx.push(a,a+1,a+2,a+2,a+1,a+3)}
 g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(idx)
 const strip=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xfff3bd,transparent:true,opacity:.52,depthWrite:false,side:THREE.DoubleSide}))
 strip.frustumCulled=false;scene.add(strip);return {strip,p,w}
})
const drift8=skyClouds.map(g=>g.position.clone())
function coastFrame(dt){
 meadowTime8.value=elapsed
 for(const [i,c] of skyClouds.entries()){
  c.position.x=drift8[i].x+Math.sin(elapsed*.038+i)*4
  c.position.z=drift8[i].z+Math.sin(elapsed*.026+i)*2
 }
 for(const {strip,p,w} of ribbons8){
  strip.visible=w.m.visible
  if(!strip.visible)continue
  for(let k=0;k<28;k++){
   const width=.062*(1-k/27)
   const i=k*3,j=2*i
   p[j]=w.pos[i];p[j+1]=w.pos[i+1]-width;p[j+2]=w.pos[i+2]
   p[j+3]=w.pos[i];p[j+4]=w.pos[i+1]+width;p[j+5]=w.pos[i+2]
  }
  strip.geometry.attributes.position.needsUpdate=true
 }
}


function layoutMarkers(){if(breeze84.guide>0||breeze84.racing){for(const el of labelEls)el.style.display="none";return}
 const d=state.done,t=targetSpot(),used=[],pickup=!d.dock&&!state.hasFuse
 labels[0]=pickup?['码头·工具箱',6,4.32,14.6]:['码头·航标',-6,5.77,15]
 labels[2]=['车站·'+(d.station?'通行':'道岔'),50,lever.position.y+5.5,24]
 labels[3]=['风车·'+(d.windmill?'校准完成':windmillSteps+'/3'),52,panel.position.y+5.4,-43]
 const active=t&&spots.indexOf(t)>=0&&spots.indexOf(t)<6?Math.max(0,spots.indexOf(t)-1):-1
 const done=[d.dock,d.ship,d.station,d.windmill,d.lighthouse]
 for(const i of [0,1,2,3,4].sort((a,b)=>Number(b===active)-Number(a===active))){
  const [name,x,y,z]=labels[i],el=labelEls[i],current=i===active,v=new THREE.Vector3(x,y,z)
  const far=v.distanceTo(camera.position)>70
  v.project(camera)
  const px=(.5+.5*v.x)*innerWidth,py=(.5-.5*v.y)*innerHeight
  const txt=(done[i]?'✓ ':current?'◆ ':'○ ')+name
  if(el.textContent!==txt)el.textContent=txt
  const mode87=done[i]?'done':current?'current':'other';if(el.dataset.mode!==mode87)el.dataset.mode=mode87
  if(Math.abs(v.z)>1||px<67||px>innerWidth-67||py<47||py>innerHeight-66||used.some(([a,b])=>Math.abs(a-px)<135&&Math.abs(b-py)<39)){
   el.style.display='none';continue
  }
  used.push([px,py])
  Object.assign(el.style,{display:'block',left:px+'px',top:py+'px',fontSize:(current?15:far?11:13)+'px',opacity:current?'1':done[i]?'.48':far?'.57':'.84',background:current?'#ffda72':'#123954',color:current?'#202e39':'white'})
 }
}

const landing85=(()=>{
 const rings=new THREE.Group();scene.add(rings);rings.visible=false;rings.position.copy(PAD);rings.position.y=groundAt(PAD.x,PAD.z)+.06
 for(const [r,color] of [[.62,0xffc451],[1.55,0xfff3c9],[2.78,0x20d3ba]]){
 const m=new THREE.Mesh(new THREE.RingGeometry(r-.113,r,72),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}))
 m.rotation.x=-Math.PI/2;rings.add(m)
 }
 const panel=document.createElement('div')
 panel.style.cssText='position:fixed;top:14%;left:50%;transform:translateX(-50%);padding:8px 16px;background:#103139ec;border:1px solid #f8ce77;color:#ffedc4;font:600 14px system-ui;border-radius:18px;z-index:12;pointer-events:none'
 panel.hidden=true;document.body.appendChild(panel)
 let until=0,start=0
 const api={active:false,air:false,best:0,last:null,
 frame(){
 if(!this.active){if(panel.hidden!==(elapsed>until))panel.hidden=elapsed>until;return}
 if(state.finished||elapsed-start>25||breeze84.racing){this.cancel();return}
 const p=state.pos,d=Math.hypot(p.x-PAD.x,p.z-PAD.z)
 if(state.gliding&&p.z>-14)this.air=true
 panel.textContent=this.air?'落点偏差 '+d.toFixed(1)+' 米　松开空格下落　L 退出':'W 到发光台缘再按住空格　对准港口同心环'
 if(this.air&&state.grounded){
 const points=d<=.62?100:d<=1.55?70:d<=2.78?40:0
 this.last={points,offset:d};this.best=Math.max(points,this.best)
 panel.textContent='落地 '+points+' 分　偏差 '+d.toFixed(2)+' 米　最佳 '+this.best+' 分'
 this.active=false;rings.visible=false;until=elapsed+5
 }
 },
 cancel(){this.active=false;rings.visible=false;panel.hidden=true;until=0}
 }
 addEventListener('keydown',e=>{
 if(e.repeat||state.finished)return
 if(['KeyG','KeyN','KeyF','KeyB','KeyC'].includes(e.code))api.cancel()
 if(e.code!=='KeyL')return
 if(api.active){api.cancel();return}
 if(state.pos.distanceTo(START)>4||!state.grounded)return toast('在起跳台站稳后按 L 开始精准降落')
 breeze84.racing=false;wind83.active=false;api.active=true;api.air=false;api.last=null;start=elapsed;state.yaw=0;panel.hidden=false;rings.visible=true
 })
 return api
})()

const breeze84=(()=>{
 const V=THREE.Vector3,uniform=wind83.uniform,time={value:0},ink=M(0x407752),pale=M(0x8eae59),moss=M(0x58673d)
 let angle=.25,seed=84001
 const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
 for(const mat of [ink,pale,MAT.leaf]){
 mat.userData.leafy=true;mat.emissive.setHex(0x122f1c);mat.onBeforeCompile=shader=>{
 shader.uniforms.localWind=uniform;shader.uniforms.gust=time
 shader.vertexShader='uniform vec2 localWind;uniform float gust;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.xz+=localWind*(.083+.06*sin(gust*1.75+position.x*.21+position.z*.28));')
 }
 }
 function blob(g,mat,x,y,z,u,v,w){
 const m=new THREE.Mesh(new THREE.DodecahedronGeometry(1),mat);m.scale.set(u,v,w);m.position.set(x,y,z);m.rotation.y=x*1.51;g.add(m);return m
 }
 function tree(t,s,kind,k){
 t.add(cyl(.13*s,.31*s,3.6*s,MAT.trunk,0,1.34*s,0,8))
 if(!kind){t.add(fir8(s,3,1.45,1.59),fir8(s,3,3.61,1.19));return}
 for(let j=0;j<6;j++){
 const a=j*2.39+k,r=(kind===1?1.03:.61)*s*(1-j*.103),x=r*Math.sin(a),z=r*Math.cos(a),y=s*(2.51+j*(kind===1?.32:.58))
 const m=blob(t,(j+k)%3===0?pale:kind===1?MAT.leaf:ink,x,y,z,s*(kind===1?1.28:.84),s*(kind===1?1:1.45),s*(kind===1?1.18:.85));m.rotation.z=.23*Math.sin(a)
 if(j<3)beam8(t,[0,1.6*s,0],[x,y,z],.112*s,MAT.trunk)
 }
 }
 function build(g){
 const pine=new THREE.Group();tree(pine,2.12,0,0);pine.position.set(-6,terrainH(-6,-151),-151);g.add(pine)
 for(let i=0;i<51;i++){
 const a=i*2.399,r=92+random()*81,x=Math.cos(a)*r,z=-Math.abs(Math.sin(a))*r
 if(clear87(x,z)||terrainH(x,z)<2||wind83.path(x,z)<3.2||Math.abs(x)<6)continue
 for(let j=0;j<8;j++){
 const u=x+random()*3.6,v=z+random()*3.1,y=terrainH(u,v)
 if(i%3===0){
 const h=.36+random()*.91
 stone86(blob(g,MAT.rock,u,y-.22,v,h,h*.94,h*.75),h)
 if(j%2===0)blob(g,moss,u,y+h*.7-.22,v,h*.73,h*.29,h*.59)
 }else{
 blob(g,moss,u,y+.12,v,.26,.25,.23)
 for(let k=0;k<3;k++)blob(g,k===0?MAT.gold:MAT.white,u+.14*Math.sin(2*k),y+.32,v+.14*Math.cos(2*k),.076,.085,.073)
 }
 }
 if(i%5===0){const v=terrainH(x,z),w=terrainH(x+3,z+1);beam8(g,[x,v+.16,z],[x+3,w+.17,z+1],.31,MAT.trunk);beam8(g,[x,v+.23,z],[x+.6,v+.63,z+.3],.11,MAT.darkWood)}
 }
 }
 const blade=new THREE.BufferGeometry(),coords=[],tints=[]
 for(let j=0;j<=8;j++){
 const u=j/8,x=2*u-1,z=Math.sin(Math.PI*u)*(.80+.36*u),y=.62*x*x
 coords.push(x,y,-z,x,y+.48,0,x,y,z)
 tints.push(1,.43,.055,1,.77,.19,1,.54,.062)
 }
 const faces=[]
 for(let j=0;j<8;j++)for(let k=0;k<2;k++){const v=j*3+k;faces.push(v,v+1,v+3,v+1,v+4,v+3)}
 blade.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));blade.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));blade.setIndex(faces)
 const leaf=new THREE.InstancedMesh(blade,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),54),dummy=new THREE.Object3D()
 leaf.frustumCulled=false;scene.add(leaf)
 const smoke=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xd5d3c2,transparent:true,opacity:.24,depthWrite:false}),14)
 smoke.frustumCulled=false;scene.add(smoke)
 const scarf=new THREE.Mesh(new THREE.PlaneGeometry(1,1,12,1),M(0xc93919));scarf.material.side=THREE.DoubleSide;scarf.frustumCulled=false;scene.add(scarf)
 const base84=new V(),bands=[]
 for(const sail of sails84){
 const cloth=new THREE.PlaneGeometry(2.6,4,10,5);sail.geometry=cloth;sail.material=MAT.sail.clone();sail.material.side=THREE.DoubleSide
 bands.push([sail,cloth.attributes.position.array.slice()])
 }
 const hoops=Array.from({length:3},(_,i)=>{
 const m=new THREE.Mesh(new THREE.TorusGeometry(2.9,.108,10,56),new THREE.MeshStandardMaterial({color:0xffbf44,emissive:0xa64109}))
 m.position.set(0,START.y+[.68,-.73,-2.34][i],-10+i*7);m.visible=false;scene.add(m);return m
 })
 const score=document.createElement('div')
 score.style.cssText='position:fixed;top:12%;left:50%;transform:translateX(-50%);color:#fff3d6;background:#123832eb;border-radius:18px;padding:7px 15px;font:600 14px system-ui;pointer-events:none;z-index:10'
 score.hidden=true;document.body.appendChild(score)
 const api={tree,build,strength:1,guide:0,racing:false,index:0,best:Infinity,start:0,
 wind(dt,w){
 time.value=elapsed
 this.guide=Math.max(0,this.guide-dt)
 let desired=.56*Math.sin(elapsed*.15)+.25
 if(this.guide>0){
 const t=w.active?w.items.find(o=>!o.found)?.position:waypoint(targetSpot())
 if(t)desired=Math.atan2(t.z-state.pos.z,t.x-state.pos.x)
 }
 angle+=Math.atan2(Math.sin(desired-angle),Math.cos(desired-angle))*(1-Math.exp(-dt*2.1))
 this.strength=.95+.16*Math.sin(elapsed*1.21)+(this.guide>0?.43:0)
 return angle
 },
 frame(dt){
 const p=state.pos,w=uniform.value,t=elapsed
 leaf.visible=this.guide>0
 if(leaf.visible){
 for(let i=0;i<54;i++){
 const u=1.6+(t*5+i*1.319)%12,v=(.52+.077*u)*Math.sin(i*3.14+i*.74)
 dummy.position.set(p.x+u*w.x-v*w.y,Math.max(p.y+1.46,terrainH(p.x+u*w.x,p.z+u*w.y)+1.16)+.43*Math.sin(i+t*3),p.z+u*w.y+v*w.x)
 dummy.rotation.order='YXZ';dummy.rotation.set(i+t*2,-angle,.3*Math.sin(t+i));dummy.scale.set(.363+.002*u,.07,.136);dummy.updateMatrix();leaf.setMatrixAt(i,dummy.matrix)
 }leaf.instanceMatrix.needsUpdate=true
 }
 for(let i=0;i<14;i++){
 const u=(i/14+t*.089)%1,h=u*14
 dummy.position.set(-108+w.x*u*u*7+.28*Math.sin(t+i),terrainH(-108,-129.2)+.22+h,-129.2+w.y*u*u*7)
 dummy.scale.setScalar(.21+u*.95);dummy.updateMatrix();smoke.setMatrixAt(i,dummy.matrix)
 }smoke.instanceMatrix.needsUpdate=true
 const pos=scarf.geometry.attributes.position
 const shelter=ramp81((4.4-Math.hypot(p.x+52,p.z+45))/2.2)
 base84.set(0,.476,-.168).applyMatrix4(chest.matrixWorld)
 for(let j=0;j<pos.count;j++){
 const u=(j%13)/12,v=j<13?-.065:.065,k=(.58+state.keeps*.06)*u*(1-.86*shelter)
 pos.setXYZ(j,base84.x+w.x*k-.21*Math.sin(state.yaw)*u,base84.y+v-(.19+.23*shelter)*u+.062*u*Math.sin(t*7-u*9),base84.z+w.y*k-.21*Math.cos(state.yaw)*u)
 }
 pos.needsUpdate=true;scarf.geometry.computeVertexNormals()
 for(const [m,src] of bands){
 const b=m.geometry.attributes.position,rot=m.parent.rotation.y
 const cross=w.x*Math.cos(rot)-w.y*Math.sin(rot)
 for(let j=0;j<b.count;j++){const z=src[j*3],u=(1.3-z)/2.6;b.setXYZ(j,cross*(.36*Math.sin(u*2.64)+.05*u*Math.sin(t*4+u*6)),src[j*3+1],z)}
 b.needsUpdate=true;m.geometry.computeVertexNormals()
 }
 if(this.racing){
 const m=hoops[this.index]
 if(state.gliding&&Math.abs(p.z-m.position.z)<.75&&Math.hypot(p.x,p.y+1-m.position.y)<2.85){
 m.visible=false;this.index++
 if(this.index===3){
 const result=elapsed-this.start;this.best=Math.min(this.best,result);this.racing=false
 toast('穿环完成 '+result.toFixed(2)+' 秒 · 最佳 '+this.best.toFixed(2)+' 秒',3500)
 }
 }
 if(elapsed-this.start>12||state.finished){this.racing=false;toast('计时结束 · 回起跳台按 C 重试')}
 score.textContent='海风穿环　'+this.index+'/3　'+Math.max(0,12-elapsed+this.start).toFixed(1)+' s　C 退出'
 }
 if(score.hidden!==!this.racing)score.hidden=!this.racing;hoops.forEach((m,i)=>m.visible=this.racing&&i>=this.index)
 }}
 addEventListener('keydown',e=>{
 if(e.repeat||state.finished)return
 if(e.code==='KeyQ'&&wind83.active)api.guide=9
 if(e.code!=='KeyC')return
 if(api.racing){api.racing=false;return}
 if(state.pos.distanceTo(START)>4)return toast('回到起跳台再按 C 开始穿环')
 api.racing=true;api.index=0;api.start=elapsed;state.yaw=0;toast('按 W 到发光台缘，再按住空格滑过三环',2000)
 })
 return api
})()

{
 const forest=new THREE.Group()
 for(let i=0;i<86;i++){
  const a=2.47+i*.048,edge=coast81(a)
  for(let j=0;j<8;j++){
   const b=a+rr(-.035,.035),r=edge-rr(12,85),x=r*Math.cos(b),z=r*Math.sin(b),h=terrainH(x,z)
   if((x>102&&z<45&&j%5!==0)||wind83.path(x,z)<3||wild82.places.some(o=>Math.hypot(x-o.x,z-o.z)<7)||Math.abs(r-164-4*Math.sin(7*b))<4||Math.abs(x)<6||Math.abs(z+144)<6||h<1.45||r<112||Math.abs(r-119-2*Math.sin(8*b))<4||Math.cos(a*11)<-.5)continue
   const s=rr(.6,1.55),t=new THREE.Group()
   breeze84.tree(t,s,(i*7+j)%3,i+j)
   t.scale.set(.78+.3*Math.cos(i),.94+.25*Math.sin(j*7+i),.9+.24*Math.sin(i));t.position.set(x,h,z);t.rotation.y=b;if(!clear87(x,z))forest.add(t)
  }
  const r=edge-rr(1,6)
  for(let j=0;j<4;j++){
   const x=r*Math.cos(a)+rr(-2,2),z=r*Math.sin(a)+rr(-2,2),o=new THREE.Mesh(new THREE.DodecahedronGeometry(1),MAT.rock)
   o.scale.set(rr(.6,2.4),rr(.35,1.45),rr(.6,1.7));o.position.set(x,terrainH(x,z)-.32,z);o.rotation.set(.2,a,.28);stone86(o,Math.max(o.scale.x,o.scale.y,o.scale.z));forest.add(o)
  }
 }
 wind83.build(forest);breeze84.build(forest);forest.traverse(m=>{if(m.isMesh&&!m.geometry.attributes.uv)m.geometry.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*2),2))});batch8(forest);batch8(wild82.pins)
}
// Bake each deck board's three independent texture transforms into separate UV channels.
{
 const deck=new THREE.Group(),supports=new THREE.Group()
 const boards=pier.children.filter(m=>m.material.map)
 const mat=boards[0].material.clone()
 for(const [channel,key] of ['map','roughnessMap','bumpMap'].entries()){
 const texture=mat[key].clone();texture.channel=channel;texture.offset.set(0,0);texture.repeat.set(1,1);texture.needsUpdate=true;mat[key]=texture
 }
 const geom=new THREE.BufferGeometry(),arrays=[[],[],[],[],[]]
 const v=new THREE.Vector3(),uv=new THREE.Vector2()
 for(const m of boards){
 m.updateMatrix();const src=m.geometry.toNonIndexed(),nm=new THREE.Matrix3().getNormalMatrix(m.matrix)
 const maps=[m.material.map,m.material.roughnessMap,m.material.bumpMap];maps.forEach(t=>t.updateMatrix())
 for(let j=0;j<src.attributes.position.count;j++){
 v.fromBufferAttribute(src.attributes.position,j).applyMatrix4(m.matrix);arrays[0].push(v.x,v.y,v.z)
 v.fromBufferAttribute(src.attributes.normal,j).applyMatrix3(nm).normalize();arrays[1].push(v.x,v.y,v.z)
 maps.forEach((t,i)=>{uv.fromBufferAttribute(src.attributes.uv,j).applyMatrix3(t.matrix);arrays[i+2].push(uv.x,uv.y)})
 }
 pier.remove(m)
 }
 for(const [i,name] of ['position','normal','uv','uv1','uv2'].entries())geom.setAttribute(name,new THREE.Float32BufferAttribute(arrays[i],i<2?3:2))
 index87(geom)
 bakeSlope92(mat,17,3.9)
 const mesh=new THREE.Mesh(geom,mat);mesh.receiveShadow=mesh.castShadow=true;mesh.renderOrder=-60;scene.add(mesh)
 for(const m of [...pier.children])supports.add(m)
 batch8(supports)
}

// Partition the same indexed surface into cullable tiles. Retain original UVs, normals, color and triangle order.
{
 const base=terrain.geometry,idx=base.index.array,groups=new Map()
 for(let n=0;n<idx.length;n+=3){
 const j=idx[n],x=base.attributes.position.getX(j),z=base.attributes.position.getZ(j)
 const key=Math.floor((x+250)/100)+5*Math.floor((z+250)/100)
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(idx[n],idx[n+1],idx[n+2])
 }
 scene.remove(terrain)
 for(const ids of groups.values()){
 const tile=new THREE.BufferGeometry(),bounds=new THREE.Box3(),v=new THREE.Vector3()
 for(const name of Object.keys(base.attributes))tile.setAttribute(name,base.attributes[name])
 for(const j of ids)bounds.expandByPoint(v.fromBufferAttribute(base.attributes.position,j))
 tile.setIndex(ids);tile.boundingBox=bounds;tile.boundingSphere=bounds.getBoundingSphere(new THREE.Sphere())
 // Draw the opaque ground after props so the depth test rejects hidden terrain fragments.
 const m=new THREE.Mesh(tile,terrain.material);m.renderOrder=80;m.userData.static87=true;m.matrixAutoUpdate=false;m.receiveShadow=true;scene.add(m)
 }
}
function path87(p,d){
 const near=stones86.filter(b=>Math.abs(b.x-p.x)<27&&Math.abs(b.z-p.z)<27)
 if(!near.length)return []
 const open=[{x:p.x,z:p.z,i:0,j:0,g:0,f:0}],cost=new Map([[0,0]])
 let best=open[0],gap=Infinity
 for(let k=0;k<620&&open.length;k++){
 let at=0;for(let i=1;i<open.length;i++)if(open[i].f<open[at].f)at=i
 const a=open.splice(at,1)[0],h=Math.hypot(a.x-d.x,a.z-d.z)
 if(h<gap){best=a;gap=h}
 if(h<2.5)break
 for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
 const i=a.i+u,j=a.j+v,id=i*100+j,x=p.x+i,z=p.z+j,g=a.g+Math.hypot(u,v)
 if(Math.abs(i)>24||Math.abs(j)>24||cost.get(id)<=g||terrainH(x,z)<1.65||Math.hypot(x,z)<74.2||clearance86(x,z,near)<.42)continue
 cost.set(id,g);open.push({x,z,i,j,g,f:g+Math.hypot(x-d.x,z-d.z),prev:a})
 }
 }
 const out=[];for(let a=best;a.prev;a=a.prev)out.push(a)
 return out.reverse()
}
function rise88(x){const t=clamp7((x-34)/40);return .94*Math.sin(Math.PI*t)**2*(.75+.25*Math.cos(t*4*Math.PI))}
function bend87(x){const u=clamp7((x-34)/40);return 3.08*Math.sin(2*Math.PI*u)*Math.sin(Math.PI*u)}
const atlas87=(()=>{
 const V=THREE.Vector3,root=new THREE.Group(),shell=new THREE.Group(),stone=M(0x635944),trail=M(0xc4945f),rim=M(0xa39778),timber=M(0x633923)
 const paths=[[[25,-111],[21,-127],[35,-125],[27,-140],[44,-137],[36,-152],[47,-158],[54,-146]],[[54,-146],[64,-153],[76,-149],[67,-139],[85,-133],[77,-122],[84,-111]]]
 const mark=new THREE.MeshBasicMaterial({color:0xffd787}),ice=new THREE.MeshBasicMaterial({color:0x7bf1da})
 function rock(g,x,y,z,w,h,l,m,a=0){
 const o=new THREE.Mesh(new THREE.DodecahedronGeometry(1),m);o.scale.set(w,h,l);o.rotation.set(.07*Math.sin(x),a,.04*Math.cos(z));o.position.set(x,y,z);g.add(o);return o
 }
 const pathGeo=new THREE.BufferGeometry(),verts=[],uv=[]
 for(const points of paths){
 for(let i=1;i<points.length;i++){
 const [x,z]=points[i-1],[X,Z]=points[i],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz),n=Math.ceil(len/.54)
 for(let j=0;j<n;j++){
 for(const [k,s] of [[0,1],[1,1],[0,-1],[0,-1],[1,1],[1,-1]]){
 const f=(j+k)/n,w=(1.24+.11*Math.sin(9*f))*s,u=x+f*dx+w*dz/len,v=z+f*dz-w*dx/len
 verts.push(u,hoof85(u,v)+.045,v);uv.push(s,j+k)
 }
 }
 const y=hoof85(x,z)
 for(let k=0;k<3;k++)rock(root,x+1.48,y+.16+k*.24,z,.5-.08*k,.19,.42-.08*k,k===2?mark:stone,k)
 rock(root,x,y-.06,z,1.7,.17,1.65,rim)
 }
 }
 pathGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));pathGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));pathGeo.computeVertexNormals();trail.side=THREE.DoubleSide;trail.polygonOffset=true;trail.polygonOffsetFactor=-2;trail.polygonOffsetUnits=-3;root.add(new THREE.Mesh(pathGeo,trail))
 const top=hoof85(54,-146)
 for(const x of [51,57]){root.add(cyl(.09,.14,4.8,timber,x,top+2.3,-148));root.add(box(.88,.34,.042,M(0x986044),x+.44,top+4.25,-148))}
 for(let i=0;i<12;i++)root.add(box(.48,.16,4.4,timber,51.25+.5*i,top+.02,-146))
 root.add(cyl(.11,.18,1.32,timber,54,top+.7,-147.5),cyl(.37,.35,.09,M(0x71583b),54,top+1.4,-147.5,24))
 const survey=new THREE.Group();survey.position.set(54,top,-146);survey.rotation.y=-.35;root.add(survey)
 const bronze=M(0xbc823b),steel=M(0x21383f),paper=M(0xf3da9e)
 function bar(a,b,r,m){
 const v=new V(...a),w=new V(...b),dir=w.clone().sub(v),o=cyl(r,r,dir.length(),m,0,0,0,12)
 o.position.copy(v.lerp(w,.5));o.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize());survey.add(o)
 }
 for(const s of [-1,1]){
 bar([s*1.76,0,1.95],[s*1.76,3.17,1.95],.115,timber)
 bar([s*1.76,.12,1.05],[s*1.76,1.29,1.95],.079,bronze)
 for(const y of [1.03,2.91])survey.add(box(.31,.21,.29,bronze,s*1.76,y,1.95))
 }
 for(const y of [1.12,2.98])survey.add(box(3.74,.119,.15,timber,0,y,1.95))
 for(let i=-8;i<=8;i++)survey.add(box(.032,i%4?.095:.18,.058,bronze,i*.18,1.22,1.87))
 for(let i=0;i<3;i++){const a=i*2.094;bar([1+.46*Math.cos(a),.11,.62+.46*Math.sin(a)],[1,1.45,.62],.048,bronze)}
 bar([1,1.46,-.01],[1,1.58,1.29],.128,steel)
 for(const z of [.05,.62,1.18])bar([1,1.46+.09*z,z],[1,1.47+.09*z,z+.084],.16,bronze)
 survey.add(box(1.18,.12,.68,timber,-1,1.14,.53),box(1.04,.022,.54,paper,-1,1.22,.53))
 for(const s of [-1,1])bar([-1+s*.43,.09,.53],[-1+s*.43,1.12,.53],.06,timber)
 for(let i=0;i<7;i++)survey.add(box(.67,.009,.012,steel,-1,1.235,.38+i*.046))
 const bore=new THREE.BufferGeometry(),pts=[],colors=[],uvs=[]
 function pt(i,j){
 const x=34+i,edge=Math.sin(Math.PI*i/40),wave=.17*Math.sin(i*2.14+j*1.8),arch=[[ -8,-.7],[-7,3],[-5.6,6],[-2.8,7.5],[.1,8.3],[3.3,7.4],[6,5.7],[7.5,2.7],[8,-.7],[4.1,-.7],[4.1,2.2],[3.4,4.1],[1.85,5.3],[0,5.7],[-1.85,5.3],[-3.4,4.1],[-4.1,2.2],[-4.1,-.7]]
 const [z,y]=arch[j%18];return [x,4.2+rise88(x)+y+wave+(j<9?edge*2.4:0)+.34*Math.sin(i*.7+j*2.3),-103+z+.13*Math.cos(i+j)+bend87(x)]
 }
 function tri(a,b,c,k){
 for(const [i,j] of [a,b,c]){
 pts.push(...pt(i,j));uvs.push(i*.43,j*.33)
 const m=k*(.87+.23*Math.sin(i*71+j*23)+.23*Math.sin(i*.31+j*4));colors.push(m*.71,m*.91,m*1.05)
 }}
 for(let i=0;i<40;i++)for(let j=0;j<18;j++){
 const k=j<9?.42:.125+.34*Math.pow(Math.abs(i-20)/20,3)
 tri([i,j],[i+1,j],[i,j+1],k);tri([i,j+1],[i+1,j],[i+1,j+1],k)
 }
 for(const i of [0,40])for(let j=0;j<8;j++){tri([i,j],[i,j+1],[i,17-j],.34);tri([i,j+1],[i,16-j],[i,17-j],.34)}
 bore.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));bore.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));bore.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));bore.computeVertexNormals()
 const vault=new THREE.Mesh(bore,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));vault.renderOrder=-98;vault.castShadow=vault.receiveShadow=true;scene.add(vault)
 for(let i=0;i<=40;i++){
 const x=34+i
 for(const s of [-1,1]){
 const h=.45+Math.abs(Math.sin(i*.87+s))
 rock(root,x,4.65,-103+s*7.88,2,h*1.8,1.6,stone,i)
 rock(shell,x,4.21,-103+s*3.78,.93,h*.47,.57,stone,i)
 if((s>0?[2,3,10,17,18,26,32,33,39]:[5,6,13,21,22,29,37]).includes(i)){
 const z=-103+s*(2.94+.28*Math.sin(i))
 for(let j=0;j<2+i%4;j++){
 const u=Math.sin(i*32+j*14),w=Math.cos(i*17+j*3),h=.18+.47*Math.abs(u)
 const c=cyl(.046+.029*w,.097+.024*u,h,j===1?ice:rim,x+.49*u,4.22+h*.39,z+s*.31*w,5)
 c.rotation.set(.46*w,i+j,.53*u);shell.add(c)
 rock(shell,x+.34*w,4.25,z+.25*u,.37,.14,.24,stone,j)
 }
 shell.add(cone(.28,.5+h,stone,x,8.63,z-s*.94,7));shell.children.at(-1).rotation.z=Math.PI
 }
 }
 }
 for(const side of [-1,1]){
 const x=54+side*20
 for(let j=0;j<17;j++){
 const t=j*Math.PI/16,w=.74+.41*Math.cos(j*7+side)
 const y=4.24+6.7*Math.sin(t)+.38*Math.sin(3*t)
 const z=-103+5.43*Math.cos(t)+.44*Math.sin(5*t)
 rock(root,x+side*(.18+.67*Math.sin(j*34)),y,z,1.48+w*.5,.84+w*.56,.96+w*.62,j%3?stone:rim,j*.49)
 }
 for(let j=0;j<14;j++){
 const t=j/13
 rock(root,x-side*(1.2+9*t),11.35+2.8*t+.63*Math.sin(j),-103+5.6*Math.sin(j*11),2.64,1.16+1.07*t,2.4,stone,j)
 }
 }
 for(const x of [32,76]){
 root.add(cyl(.09,.13,2.9,timber,x,5.63,-106),box(.46,.74,.46,mark,x,6.82,-106),cone(.52,.36,stone,x,7.35,-106,6))
 }
 const floor=box(40,.04,8,M(0x928473),54,4.19,-103);floor.material.map=tile7(256,(u,v,n)=>{const k=103+n*55+15*Math.sin(44*u+Math.sin(v*31)*2)+11*Math.cos(25*v+Math.sin(16*u));return [k+11,k+5,k]});floor.material.map.repeat.set(7,2);floor.material.emissive.setHex(0x111619);floor.geometry.dispose();floor.geometry=new THREE.BoxGeometry(40,.04,8,60,1,1);shell.add(floor)
 const gems=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1),new THREE.MeshBasicMaterial({color:0xffffff}),160),transform=new THREE.Object3D()
 for(let i=0;i<160;i++){
 const a=Math.sin(i*71),s=i%2?-1:1,x=34.4+(i%40)+.23*a,y=4.36+Math.abs(Math.sin(i*17))*.58
 transform.position.set(x,y+rise88(x),-103+bend87(x)+s*(3.32+.28*Math.cos(i)));transform.scale.set(.26+.15*a,.18+.26*Math.abs(a),.3)
 transform.rotation.set(i,.61*i,.32*i);transform.updateMatrix();gems.setMatrixAt(i,transform.matrix);gems.setColorAt(i,new THREE.Color(i%5===0?0x6bb9ab:i%3===0?0x465960:0x39414a))
 }
 scene.add(gems)
 shell.add(box(1.5,.7,.78,timber,54,4.54,-105.55),box(1.57,.09,.85,mark,54,4.95,-105.55))
 for(let i=0;i<2;i++)shell.add(box(.1,.82,.86,MAT.metal,53.5+i,4.56,-105.55))
 for(let i=0;i<34;i++){
 const s=i%2?1:-1,x=35+i*1.12,z=-103+s*4.05
 const h=1.2+.53*Math.sin(i*57)
 rock(shell,x,5.26,z,1.22,h,.59,i%4?stone:rim,i*.07)
 rock(shell,x,7.22,z-s*.26,1.16,.53,.41,rim,i*.07)
 }
 for(let k=0;k<3;k++)rock(shell,46+k*.7,9.31-k*.14,-104.48-.19*k,1.06,.79,.84,stone,k*.1);for(const [x,s] of [[43,-1],[65,1]]){
 for(let i=0;i<6;i++)rock(shell,x+Math.sin(i*2)*.64,4.7+i*.84,-103+s*(3.56+.1*Math.cos(i)),1.58,.94,1.02,i%3?stone:rim,i*.28)
 }
 for(let i=0;i<96;i++){const x=34.5+i*.407,u=Math.sin(i*61),z=-103+u*3.21;rock(shell,x,4.193,z,.06+.14*Math.abs(u),.032+.06*Math.abs(u)**6,.08+.13*Math.abs(Math.cos(i*47)),i%3?stone:rim,i*.46)}
 for(const m of shell.children){
 m.updateMatrix();const geo=m.geometry.clone().applyMatrix4(m.matrix),v=geo.attributes.position
 for(let j=0;j<v.count;j++)v.setXYZ(j,v.getX(j),v.getY(j)+rise88(v.getX(j)),v.getZ(j)+bend87(v.getX(j)))
 geo.computeVertexNormals();m.geometry=geo;m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(1)
 }
 const start=scene.children.length;batch8(shell);const interior=scene.children.slice(start);for(const m of interior){m.userData.static87=false;m.renderOrder=-90}batch8(root)
 const guide=document.createElement('div');guide.style.cssText='position:fixed;top:15%;left:50%;transform:translateX(-50%);background:#102c36e8;padding:8px 15px;border:1px solid #f7d38a80;color:#fff4ce;font:600 14px system-ui;border-radius:16px;pointer-events:none;max-width:68vw;text-align:center';document.body.appendChild(guide)
 const api={summit:false,chart:false,close:false,on:false,paths,
 notes(){return '望潮岭 '+(this.summit?'✓ 南侧上升气流':'沿金石路登顶')+'\n潮汐洞 '+(this.chart?'✓ 航图 · 滑翔加速':'循蓝晶寻找航图')},
 resolve(x,z){
 const p=state.pos,u=Math.abs(p.x-54),v=Math.abs(p.z+103)
 if(u>21||v>10)return
 if(u<20.26&&v<8.35){
 if(Math.abs(z+103-bend87(x))<=3.31&&Math.abs(x-54)<20.31||v<=3.31&&Math.abs(x-54)>=20.26){
 const b=bend87(p.x);p.z=clamp7(p.z,-105.36+b,-100.64+b);if(u<1.12&&p.z< -104.68)p.z=-104.68;if(p.y>6.26){p.y=6.26;state.vy=0;state.gliding=false}
  }else{
 if(Math.abs(z+103)>=8.35)p.z=z
 else if(Math.abs(x-54)>=20.26)p.x=x
 else{p.x=x;p.z=z}
 }
 }
 },
 camera(t,c){
 const p=state.pos,u=Math.abs(p.x-54),v=Math.abs(p.z+103)
 const stationDistance=Math.hypot(p.x-29,p.z+100)
 const atRadio=stationDistance<2.35&&p.y<9
 const lateral=Math.abs(p.z+103-bend87(p.x))
 const width=this.close?4.65:4.15
 this.close=!atRadio&&p.y<9.5&&u<(this.close?25.5:24.8)&&lateral<width
 this.zone=atRadio?'radio':this.close?'cave':
   Math.hypot(p.x-54,p.z+146)<6?'summit':
   p.z< -109&&u<42?'ridge':
   Math.hypot(p.x-52,p.z+44)<10?'windmill':
   Math.hypot(p.x+58,p.z+48)<10?'light':
   Math.abs(p.x)<14&&p.z>-28&&p.z<30?'dock':'bay'
 if(this.close){
 t.y=p.y+1.45;c.set(p.x-Math.sin(state.yaw)*3.7,Math.min(7.36,p.y+2.36),clamp7(p.z-Math.cos(state.yaw)*3.7,-105.12+bend87(p.x-Math.sin(state.yaw)*3.7),-100.88+bend87(p.x-Math.sin(state.yaw)*3.7)))
 if(Math.abs(c.z-p.z)<.48&&Math.abs(c.x-p.x)<.48)c.x=p.x+(p.x<54?-1.1:1.1)
 }
 },
 frame(){
 const p=state.pos,u=Math.abs(p.x-54),v=Math.abs(p.z+103),near=Math.hypot(p.x-54,p.z+146)
 gems.visible=u<46&&v<30;for(const m of interior)m.visible=gems.visible
 let text=''
 if(this.zone==='cave'){
 text='潮汐洞 · 循蓝晶穿行　K 返回近端洞口'
 if(u<2.2&&!this.chart&&state.grounded){this.chart=true;toast('取得潮流图 · 滑翔巡航速度提高 1.4 米/秒　I 查看手记',4500)}
 }else if(this.zone==='ridge'||this.zone==='summit')text='望潮岭 · 沿金色路标登顶　I 海湾手记'
 if(near<4&&state.grounded&&!this.summit){this.summit=true;this.on=false;toast('望潮岭已测绘 · 朝海港起跳可借上升气流',4000)}
 if(this.summit&&near<6&&keys.Space&&state.pos.y<top+8&&Math.cos(state.yaw+.35)>.45){state.vy=5.2;state.grounded=false;state.gliding=false}
 if(this.summit&&near<6)text='望潮岭 · 面向海港按住空格，借风返航'
 if(!text&&elapsed<9&&!this.on&&!wind83.active&&!landing85.active&&!breeze84.racing&&!wild82.stats.mode)text="M 探索望潮岭与潮汐洞　O 观察动物";if(this.on&&!text){const x=this.summit?32:25,z=this.summit?-103:-111;text=(this.summit?'潮汐洞西口':'望潮岭西径')+' · '+Math.round(Math.hypot(x-p.x,z-p.z))+' 米　M 关闭导航'}
 if(this.zone==='radio'){
   const inUse=work&&work.s===spots[6]
   text=inUse?'西岸电台 · 正在发报，请保持站立':
     dispatch89.sent?'西岸电台 · 已收到回电，前往灯塔':
     spots[6].can()?'西岸电台 · 靠近电键，按 E 发报':
     '西岸电台 · 按 P 核对巡护进度'
 }else if(this.zone==='windmill'){
   text=state.done.windmill?'风车 · 供电正常':'风车 · 面向控制台按 E 校准'
 }else if(this.zone==='light'){
   text=dispatch89.sent?'灯塔 · 按 E 调整透镜':'灯塔 · 等待岸台回电'
 }else if(this.zone==='dock'&&!this.on&&elapsed<9){
   text='海港码头 · 按 P 查看巡护航图'
 }
 if(state.finished)text=''
 if(!guide.id)guide.id='area-guide'
 if(guide.hidden!==!text)guide.hidden=!text;if(guide.textContent!==text)guide.textContent=text
 }}
 addEventListener('keydown',e=>{if(e.repeat)return
 if(e.code==='KeyM'){api.on=!api.on;if(api.on)state.yaw=Math.atan2((api.summit?32:25)-state.pos.x,(api.summit?-103:-111)-state.pos.z)}
 if(e.code==='KeyK'&&api.close){const x=state.pos.x<54?30:78;state.pos.set(x,groundAt(x,-103),-103);state.vy=0;state.grounded=true;state.yaw=x===30?-Math.PI/2:Math.PI/2}
 })
 return api
})()

{
 const buildings=new THREE.Group()
 for(const h of homes8){
 for(const m of [...h.children]){
 if(!m.visible){h.remove(m);continue}
 if(windowMats.includes(m.material))m.material=windowMats[0]
 }
 buildings.add(h)
 }
 buildings.add(dock7)
 for(const parent of [station,wreck,toolbox,lighthouse]){
 const frame=new THREE.Group();frame.position.copy(parent.position);frame.quaternion.copy(parent.quaternion);frame.scale.copy(parent.scale)
 for(const m of [...parent.children]){
 if(!m.isMesh||!m.visible||m.material.transparent||m.material.emissive?.getHex()||!m.geometry.attributes.uv)continue
 if(parent===lighthouse&&m.position.y>18)continue
 frame.add(m)
 }
 buildings.add(frame)
 }
 batch8(buildings)
}
// Reuse identical vertices within each primitive's local neighborhood, retaining all seams.
function index87(g){
 if(g.index||g.attributes.position.count<30)return
 const attrs=Object.values(g.attributes),p=g.attributes.position.array
 const ids=[],unique=[],bucket=new Map()
 for(let i=0;i<p.length/3;i++){
 const h=(p[i*3]*8192|0)^Math.imul(p[i*3+1]*8192|0,73856093)^Math.imul(p[i*3+2]*8192|0,19349663)
 const options=bucket.get(h)||[]
 let hit=-1
 outer:for(const id of options){
 const a=unique[id]
 for(const attr of attrs)for(let j=0;j<attr.itemSize;j++)if(attr.array[a*attr.itemSize+j]!==attr.array[i*attr.itemSize+j])continue outer
 hit=id;break
 }
 if(hit<0){hit=unique.length;unique.push(i);options.push(hit);bucket.set(h,options)}
 ids.push(hit)
 }
 if(unique.length>.92*ids.length)return
 for(const [key,attr] of Object.entries(g.attributes)){
 const data=new attr.array.constructor(unique.length*attr.itemSize)
 for(let i=0;i<unique.length;i++)for(let j=0;j<attr.itemSize;j++)data[i*attr.itemSize+j]=attr.array[unique[i]*attr.itemSize+j]
 g.setAttribute(key,new THREE.BufferAttribute(data,attr.itemSize,attr.normalized))
 }
 g.setIndex(ids)
}
for(const m of scene.children)if(m.userData.static87)index87(m.geometry)
// A flat stone shares positions across many different normals. Only its
// position stream is needed for an opaque directional-light depth pass.
const depth90=(()=>{
 const records=[]
 let originalCount=0,depthCount=0
 function compact(source){
   const position=source.getAttribute('position')
   if(!position||position.count<240||position.itemSize!==3)return
   if(position.isInterleavedBufferAttribute||position.normalized)return
   if(source.morphAttributes.position||source.drawRange.start!==0)return
   if(Number.isFinite(source.drawRange.count))return
   const xyz=position.array
   const packed=[]
   const topology=[]
   const remap=new Map()
   const count=source.index?source.index.count:position.count
   for(let i=0;i<count;i++){
     const vertex=source.index?source.index.getX(i):i
     const j=vertex*3
     const x=xyz[j],y=xyz[j+1],z=xyz[j+2]
     const key=x+','+y+','+z
     let target=remap.get(key)
     if(target===undefined){
       target=packed.length/3
       packed.push(x,y,z)
       remap.set(key,target)
     }
     topology.push(target)
   }
   if(packed.length>=position.count*2.4)return
   const depth=new THREE.BufferGeometry()
   depth.setAttribute('position',new THREE.Float32BufferAttribute(packed,3))
   depth.setIndex(topology)
   if(!source.boundingSphere)source.computeBoundingSphere()
   depth.boundingSphere=source.boundingSphere.clone()
   originalCount+=position.count
   depthCount+=packed.length/3
   return depth
 }
 for(const mesh of scene.children){
   if(!mesh.isMesh||!mesh.castShadow||!mesh.userData.static87)continue
   const mat=mesh.material
   if(Array.isArray(mat)||mat.transparent||mat.alphaTest||mat.alphaMap)continue
   if(mat.displacementMap||mesh.customDepthMaterial||mat.isShaderMaterial)continue
   if(mesh.isInstancedMesh||mesh.isSkinnedMesh||mat.userData.leafy)continue
   const source=mesh.geometry
   const reduced=compact(source)
   if(reduced)records.push({mesh,source,reduced})
 }
 const shadows=renderer.shadowMap
 const renderShadows=shadows.render.bind(shadows)
 const active=[]
 shadows.render=function(...args){
   if(!shadows.enabled||(!shadows.autoUpdate&&!shadows.needsUpdate))return renderShadows(...args)
   try{
     for(const entry of records){
       if(!entry.mesh.visible||entry.mesh.geometry!==entry.source)continue
       active.push(entry)
       entry.mesh.geometry=entry.reduced
     }
     return renderShadows(...args)
   }finally{
     for(const entry of active)entry.mesh.geometry=entry.source
     active.length=0
   }
 }
 return {meshes:records.length,originalCount,depthCount}
})()
// Combine rigid painted details in the original joint space; keep textured items separate.
function join88(group){
 const sub=new THREE.Group()
 for(const o of [...group.children]){
 if(sails84.includes(o)||!o.isMesh||!o.visible||o.material.map||o.material.transparent||o.material.emissive?.getHex()||o.material.vertexColors||o.material.metalness>.15)continue
 sub.add(o)
 }
 if(sub.children.length){batch(sub);group.add(sub)}
}
for(const group of [ferry,bridge,crane,...blades.children])join88(group)
for(const sail of sails84)join88(sail.parent)
for(const g of wind83.fish)batch(g)
for(const g of wind83.birds){const wings=g.children.slice(2);batch(g);g.userData.wings=wings}
// Each pennant retains its individual wave function, but all its strips share one draw.
for(const f of [...guideFlags7,...wind83.flags]){
 const pieces=f.children.slice(),n=pieces.length,m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M(0xffffff),n)
 m.castShadow=m.receiveShadow=true
 for(const [i,o] of pieces.entries()){
 const b=o.geometry.parameters;o.scale.set(b.width,b.height,b.depth);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,o.material.color);f.remove(o)
 }
 m.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(1.5,0,0),2.4);m.frustumCulled=true;f.add(m);f.userData.strips=pieces
}
function wave88(f,freq,amp){
 const m=f.children[0],a=m.instanceMatrix
 for(let i=1;i<m.count;i++)a.array[16*i+14]=amp*i*Math.sin(elapsed*5-i*freq)
 a.needsUpdate=true
}


// Bake only equal-material direct children. Moving, emissive controls and marker geometry stay independent.
function hardware88(root){
 const bins=new Map()
 for(const o of root.children){
 if(!o.isMesh||o.children.length||!o.visible||o.material.transparent||o===socket||o===rim||o===lens||o===lid||o===hawser||o===beam||o.isInstancedMesh||!o.geometry.attributes.uv)continue
 const k=o.material.uuid+'-'+o.castShadow+'-'+o.receiveShadow
 if(!bins.has(k))bins.set(k,[])
 bins.get(k).push(o)
 }
 for(const parts of bins.values()){
 if(parts.length<2)continue
 const v=[],n=[],u=[],first=parts[0],geo=new THREE.BufferGeometry()
 for(const m of parts){
 m.updateMatrix()
 const b=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 b.applyMatrix4(m.matrix);v.push(...b.attributes.position.array);n.push(...b.attributes.normal.array);u.push(...b.attributes.uv.array)
 root.remove(m)
 }
 for(const [k,a,w] of [['position',v,3],['normal',n,3],['uv',u,2]])geo.setAttribute(k,new THREE.Float32BufferAttribute(a,w))
 index87(geo)
 const o=new THREE.Mesh(geo,first.material);o.castShadow=first.castShadow;o.receiveShadow=first.receiveShadow;o.matrixAutoUpdate=false;root.add(o)
 }
}
for(const root of [beacon,guideFuse,hollow,fitted,fuseMesh,recess,hatch,toolbox,ferry,bridge,blades,lighthouse,station])hardware88(root)

const fixed87=[]
for(const m of scene.children){
 if(m.userData.static87){m.updateMatrixWorld(true);m.matrixWorldAutoUpdate=false}
 if(!m.isGroup||m===player||m===bridge||m===ferry||m===windmill||m===lighthouse||m.children.length<3)continue
 if(![station,wreck,beacon,toolbox,lever,bollard,crane,...sails84.map(s=>s.parent)].includes(m))continue
 const b=new THREE.Box3().setFromObject(m).expandByScalar(4)
 if(b.isEmpty())continue
 const h=Math.max(0,b.max.y+2)
 b.min.x-=h*70/110;b.min.z-=h*40/110;b.min.y=Math.min(-1,b.min.y)
 fixed87.push([m,b])
}
const cull87=(()=>{
 const matrix=new THREE.Matrix4(),view=new THREE.Frustum(),groups=[]
 for(const m of scene.children){
 if(!m.userData.static87)continue
 const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox()
 const b=g.boundingBox.clone().expandByScalar(1.5)
 if(m.castShadow){
 const depth=Math.max(0,b.max.y+3)
 b.min.x-=depth*70/110;b.min.z-=depth*40/110;b.min.y=Math.min(-2,b.min.y)
 }
 groups.push([m,b])
 }
 groups.push(...fixed87)
 return ()=>{
 view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 
 for(const d of wild82.herd){
 const p=d.g.position
 if(d.g.visible&&!view.intersectsSphere(new THREE.Sphere(p,6)))d.g.visible=false
 }
 const eye=camera.position,deep=Math.abs(eye.z+103)<3.8&&eye.y<8&&eye.x>35&&eye.x<73
 for(const c of columns){
 const v=c.group.position
 c.group.visible=c.active&&view.intersectsBox(c.bounds87??=new THREE.Box3(new THREE.Vector3(v.x-23,v.y-3,v.z-16),new THREE.Vector3(v.x+6,v.y+P.windCap+4,v.z+6)))
 }
 for(const [m,b] of groups){
 m.visible=view.intersectsBox(b)
 if(!m.visible||!deep)continue
 if(b.max.z>=-112&&b.min.z<=-94&&b.min.x<=75&&b.max.x>=33)continue
 // Conservative portal cones enclose both openings including the irregular edges.
 const t=Math.max(1,(b.max.x-eye.x)/(74-eye.x),(eye.x-b.min.x)/(eye.x-34))
 if(b.max.z<eye.z+(-108.4-eye.z)*t||b.min.z>eye.z+(-97.6-eye.z)*t||b.min.y>eye.y+(11.8-eye.y)*t)m.visible=false
 }
 }
})()
// Static transforms are baked once. Hidden hierarchies rebuild when they become visible.
scene.updateMatrixWorld(true)
scene.matrixAutoUpdate=false
for(const o of scene.children){
 if(o.userData.static87&&!o.children.length)o.updateMatrixWorld=function(){}
 else if(o.isGroup&&o!==player){
 const original=o.updateMatrixWorld
 o.updateMatrixWorld=function(force){if(this.visible||force)original.call(this,force)}
 }
}
for(const d of wild82.herd)d.g.traverse(o=>{if(o.isMesh)index87(o.geometry)})
pilot.traverse(o=>{if(o.isMesh)index87(o.geometry)})
const pads88=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=64
 const ctx=cv.getContext('2d'),fade=ctx.createRadialGradient(32,32,1,32,32,32)
 fade.addColorStop(0,'rgba(22,16,10,.87)');fade.addColorStop(.43,'rgba(25,19,13,.57)');fade.addColorStop(1,'rgba(30,20,12,0)')
 ctx.fillStyle=fade;ctx.fillRect(0,0,64,64)
 const mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:THREE.DoubleSide})
 const body=mat.clone();body.opacity=.48
 const pool=wild82.herd.flatMap(d=>[...d.legs,null].map(l=>{
 const geo=new THREE.PlaneGeometry(1,1,l?3:10,l?3:14);geo.rotateX(-Math.PI/2)
 const m=new THREE.Mesh(geo.clone(),l?mat:body);m.frustumCulled=false;scene.add(m);return {m,l,d,src:geo.attributes.position}
 }))
 return ()=>{for(const {m,l,d,src} of pool){
 const p=l?l.plant:d.g.position
 m.visible=!!(d.g.visible&&p&&(!l||l.support)&&!d.down&&d.g.position.distanceToSquared(camera.position)<1600)
 if(!m.visible)continue
 const a=m.geometry.attributes.position,s=Math.sin(d.g.rotation.y),c=Math.cos(d.g.rotation.y)
 for(let i=0;i<a.count;i++){
 const u=src.getX(i)*(l?.32:1.19),v=src.getZ(i)*(l?.39:2.14)
 const x=p.x+u*c+v*s,z=p.z-u*s+v*c
 a.setXYZ(i,x,hoof85(x,z)+.013,z)
 }
 a.needsUpdate=true
 }}
})()






