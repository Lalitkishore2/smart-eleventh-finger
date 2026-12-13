import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
export function scene(el){
const s=new T.Scene,cam=new T.PerspectiveCamera(35,1,.03,80),r=new T.WebGLRenderer({antialias:true})
el.prepend(r.domElement);r.setPixelRatio(Math.min(devicePixelRatio,1.6))
s.background=new T.Color(0x536170);s.fog=new T.FogExp2(0x536274,.048)
const orbit=new OrbitControls(cam,r.domElement)
orbit.minPolarAngle=.001;orbit.maxPolarAngle=1.54;orbit.minDistance=.55;orbit.maxDistance=15
const group=(p=s)=>{let g=new T.Group;p.add(g);return g}
const gold=0xffae06,black=0x151c23,metal=0x82919e,blue=0x203c58,pi=Math.PI
let mats={},cube=new T.BoxGeometry,ball=new T.SphereGeometry(1,24,18),tube=new T.CylinderGeometry(1,1,1,32)
function mesh(p,geo,c,x,y,z,a=1,b=1,d=1){
let m=new T.Mesh(geo,c.isMaterial?c:mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.58}))
m.position.set(x,y,z);m.scale.set(a,b,d);p.add(m);return m}
const box=(p,c,...v)=>mesh(p,cube,c,...v),cy=(p,c,x,y,z,w,h)=>mesh(p,tube,c,x,y,z,w,h,w),orb=(p,c,...v)=>mesh(p,ball,c,...v)
function bar(p,c,a,b,w){let u=new T.Vector3(...a),v=new T.Vector3(...b),m=cy(p,c,...u.clone().lerp(v,.5).toArray(),w,u.distanceTo(v));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return m}
function sign(p,txt,x,y,z,w,h,color='#161e25'){
let cv=document.createElement('canvas');cv.width=768;cv.height=128;let ctx=cv.getContext('2d');ctx.fillStyle=color;ctx.font='bold 108px Arial';ctx.textAlign='center';ctx.fillText(txt,384,104,760)
let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}),x,y,z)}
r.shadowMap.enabled=true
r.shadowMap.type=T.PCFShadowMap
s.add(new T.HemisphereLight(0xe4efff,0x95a2bd,1.36))
for(let [x,z,i] of [[3,4,2.55],[-5,-4,1.65]]){let l=new T.DirectionalLight(0xfff6e8,i);l.position.set(x,7,z);s.add(l)
if(x>0){l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:20});l.shadow.normalBias=.018;l.shadow.bias=-.0003}}
let floor=document.createElement('canvas');floor.width=floor.height=512
let ctx=floor.getContext('2d'),pixels=ctx.createImageData(512,512)
for(let i=0;i<pixels.data.length;i+=4){let d=Math.random()*15;pixels.data.set([91+d,99+d,105+d,255],i)}
ctx.putImageData(pixels,0,0)
for(let i=0;i<350;i++){ctx.fillStyle='#00000010';ctx.fillRect(Math.random()*512,Math.random()*512,Math.random()*45,.8)}
let tex=new T.CanvasTexture(floor);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(9,9)
box(s,new T.MeshStandardMaterial({map:tex}),0,-.06,0,36,.12,36).receiveShadow=true
let grid=new T.GridHelper(32,24,0x414952,0x414952);grid.position.y=.003;s.add(grid)
for(let k of [-1,1]){
 for(let j=-10;j<=10;j++)box(s,gold,j*.33,.008,k*1.85,.22,.009,.055)
 for(let j=-5;j<=5;j++)box(s,gold,k*3.42,.008,j*.33,.055,.009,.22)
 box(s,0x313d49,k*9,4,0,.2,8,30)
 box(s,0xdf9614,k*4.6,.009,0,.09,.01,26)
}
let white=new T.MeshBasicMaterial({color:0xd7ebff})
box(s,0x374451,0,4,-6,26,9,.2)
for(let i=-55;i<=55;i++)box(s,0x27303a,i*.2,4,-5.88,.035,8,.05)
for(let i=-9;i<=9;i+=3){
box(s,black,i,3.5,-5.6,.28,7,.35)
box(s,0xe2960a,i,.57,-5.6,.32,1.14,.4)
box(s,black,i,5,-5.45,2.65,1.6,.14)
for(let a=-2;a<=2;a++)for(let b of [-1,1])box(s,0x87a1b3,i+a*.51,5+b*.38,-5.36,.465,.7,.04)
box(s,white,i,3.73,-5.2,1.25,.055,.16)
for(let k of [-1,1]){box(s,black,5*k,3,i,.27,6,.27);box(s,gold,5*k,.56,i,.31,1.12,.31)}
}
for(let i=0;i<22;i++)box(s,0x566370,-1.5,.08+i*.14,-5.5,2.65,.128,.14)
sign(s,'BAY   01',-1.5,3.36,-5.35,1.7,.38,'#fff')
for(let x of [-6,-4,2,4,6]){for(let i=0;i<3;i++){
box(s,0x313942,x,.25+i*.49,-4,1.42,.46,1)
for(let j of [-.5,.5])box(s,metal,x+j,.25+i*.49,-4,.06,.47,1.02)}
}
for(let i=-14;i<=14;i++){box(s,gold,i*.46,.41,-3,.034,.82,.034)}
for(let y of [.4,.82])box(s,gold,0,y,-3,13,.038,.038)
box(s,gold,0,4.63,0,12,.53,.64)
for(let y of [4.34,4.91])box(s,0xf79a00,0,y,0,12,.065,.8)
sign(s,'SWL  5 t',-2.4,4.6,.33,1.25,.26)
// Roof trusses, crane service walkway and ventilated wall panels
box(s,0x344351,0,7.3,0,18,.14,27)
for(let z=-5;z<=11;z+=4){
 for(let y of [6.24,7])box(s,black,0,y,z,18,.095,.12)
 for(let x=-9;x<9;x++)bar(s,black,[x,x%2?7:6.24,z],[x+1,x%2?6.24:7,z],.04)
 for(let x of [-6,-2,2,6])box(s,white,x,6.13,z,2,.04,.23)
}
for(let x of [-3.8,3.8]){
 box(s,black,x,2.41,-5.24,1.35,1.07,.2)
 for(let i=0;i<9;i++)box(s,metal,x,2+i*.103,-5.115,1.22,.042,.1)
}
for(let y of [2.76,2.93,3.1])bar(s,0x87929b,[-9,y,-5.43],[9,y,-5.43],.051)
for(let x of [-4.8,4.8]){
 box(s,black,x,4.21,0,.48,.19,25)
 box(s,metal,x,4.33,0,.07,.08,25)
 for(let z=-6;z<8;z+=3)bar(s,black,[x,3.36,z],[x,4.15,z+1],.054)
}
for(let x=-5;x<=5;x+=.43)for(let y of [4.42,4.8])cy(s,black,x,y,.334,.024,.035).rotation.x=pi/2
for(let k of [-1,1]){
 let x=k*3.88
 for(let j=-3;j<=4;j++){
  let z=j*.65
  cy(s,black,x,.07,z,.13,.14)
  cy(s,gold,x,.46,z,.063,.87)
  for(let y of [.45,.73])cy(s,black,x,y,z,.064,.116)
 }
 for(let y of [.42,.865])bar(s,gold,[x,y,-1.95],[x,y,2.6],.034)
 for(let i=0;i<8;i++){
  let a=i*.32-1.1
  box(s,0x1e2023,k*3.51,.008,a,.16,.008,.32)
  box(s,gold,k*3.51,.014,a,.19,.009,.131).rotation.y=.55
 }
}
function pallet(x,z){
 for(let j=0;j<4;j++){
  let y=j*.203
  for(let dx of [-.52,0,.52])box(s,0x936336,x+dx,y+.084,z,.098,.13,1)
  for(let i=-3;i<=3;i++)box(s,0xcc9656,x,y+.172,z+i*.143,1.23,.048,.117)
 }
}
pallet(3.14,-2.24);pallet(-3.1,-2.25)
for(let i=0;i<3;i++){
 let x=2.76+i*.37
 cy(s,0x216284,x,1.155,-2.25,.17,.676)
 for(let y of [.89,1.22,1.47])cy(s,metal,x,y,-2.25,.177,.023)
}
for(let x of [-3.3,-2.86]){
 box(s,0xb77c43,x,1.217,-2.25,.426,.8,.834)
 for(let j of [-1,1])box(s,black,x+j*.139,1.217,-2.25,.025,.82,.85)
}
box(s,0x0a161e,1.45,2.41,-5.35,2.45,.68,.16)
sign(s,'COIL  HANDLING',1.45,2.44,-5.255,2.13,.31,'#ffc236')
for(let k of [-1,1]){
 box(s,0x1c2732,k*3.91,1.61,-1.9,.078,3.22,.075)
 box(s,black,k*3.91,3.26,-1.9,.226,.47,.25)
}

// Batch static geometry by material to keep orbiting responsive.
function batch(root){
 let groups=new Map()
 for(let a of root.children)if(a.isMesh&&!a.material.transparent){
  if(!groups.has(a.material))groups.set(a.material,[])
  groups.get(a.material).push(a)
 }
 for(let [mat,arr] of groups)if(arr.length>=3){
  const geometry=mergeGeometries(arr.map(a=>{a.updateMatrix();root.remove(a);return a.geometry.clone().applyMatrix4(a.matrix)}))
  mesh(root,geometry,mat,0,0,0)
 }
}
batch(s)
const signal=new T.MeshBasicMaterial({color:gold})
for(let x of [-3.91,3.91])cy(s,signal,x,3.29,-1.9,.129,.31)
const trolley=group(),load=group(),worker=group()
box(trolley,black,0,4.34,0,1.35,.44,1.05)
box(trolley,gold,0,4.36,.55,1.22,.31,.05)
for(let j=-3;j<=3;j++)box(trolley,black,j*.157,4.36,.58,.079,.338,.02).rotation.z=-.5
let suspension=group(trolley)
suspension.position.y=4.2
suspension.add(load)
let ropes=[-.13,.13].map(x=>cy(suspension,black,x,3,0,.018,1))
box(load,gold,0,1.55,0,.38,.36,.21)
for(let i of [-1,0,1])box(load,black,i*.105,1.55,.11,.052,.37,.02).rotation.z=-.42
mesh(load,new T.TorusGeometry(.112,.037,12,32,5),black,0,1.27,0).rotation.z=1.5
for(let k of [-1,1]){
bar(load,black,[0,1.22,0],[0,.29,.65*k],.031)
bar(load,black,[0,.29,.65*k],[0,.235,0],.039)
}
let steel=new T.MeshStandardMaterial({color:0x95a4b1,roughness:.33,metalness:.32})
for(let i of [-1,1]){
mesh(load,new T.RingGeometry(.29,.71,96),steel,0,0,.55*i).rotation.y=i===1?0:pi
for(let j=0;j<20;j++)mesh(load,new T.TorusGeometry(.30+j*.021,.003,5,80),0x556370,0,0,.551*i)}
for(let rad of [.71,.29])mesh(load,new T.CylinderGeometry(rad,rad,1.1,96,1,true),rad===.71?steel:new T.MeshStandardMaterial({color:black,side:T.DoubleSide}),0,0,0).rotation.x=pi/2
for(let z of [-.37,.37])cy(load,black,0,0,z,.716,.047).rotation.x=pi/2
function shadow(x,z,w,d){
let cv=document.createElement('canvas');cv.width=cv.height=128;let ctx=cv.getContext('2d'),g=ctx.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#000c');g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
let m=mesh(s,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}),x,.015,z);m.rotation.x=-pi/2;return m}
let shade=shadow(0,0,2.6,2.1)
const V=(...args)=>new T.Vector3(...args)
function crew(root,x,z,yaw,vest,hat,skin,operator){
 root.position.set(x,0,z);root.rotation.y=yaw;const ground=shadow(x,z,1.3,.85),legs=[]
 const cloth=operator?0x304654:0x244366,tape=0xd9e9d8
 function round(p,c,x,y,z,w,h,d,rad=.02){
  return mesh(p,new RoundedBoxGeometry(w,h,d,2,rad),c,x,y,z)}
 const head=group(root);head.position.y=1.56
 cy(root,skin,0,1.51,0,.076,.18)
 orb(head,skin,0,.074,0,.116,.148,.127)
 round(head,skin,0,.041,.045,.183,.158,.163,.055)
 orb(head,skin,0,.047,.13,.023,.033,.024)
 orb(head,0x31261f,0,.102,-.025,.12,.133,.12)
 round(head,black,0,.08,.12,.218,.052,.031)
 for(let k of [-1,1]){
  orb(head,skin,k*.116,.049,0,.02,.037,.026)
  round(head,0x384e5c,k*.052,.083,.135,.085,.034,.015)
  round(head,black,k*.105,.083,.05,.016,.017,.139)
  round(head,black,k*.121,.06,-.014,.041,.111,.088)
  round(head,hat,k*.137,.061,-.014,.028,.091,.073)
 }
 orb(head,hat,0,.155,0,.149,.124,.162)
 cy(head,hat,0,.151,.026,.167,.021).scale.z=.19
 round(head,hat,0,.252,0,.054,.065,.185)
 round(head,black,0,.191,.155,.07,.027,.008)
 round(root,cloth,0,.88,0,.378,.207,.256,.085)
 round(root,cloth,0,1.223,0,.418,.54,.258,.09)
 round(root,vest,0,1.174,0,.433,.553,.28,.077)
 cy(root,cloth,0,1.45,0,.123,.072)
 round(root,black,0,.905,0,.413,.058,.27)
 for(let y of [1.005,1.109])round(root,tape,0,y,0,.44,.047,.287,.02)
 for(let k of [-1,1]){
  round(root,tape,k*.121,1.289,0,.051,.326,.283)
  round(root,black,k*.028,1.174,.144,.013,.52,.009)
  round(root,cloth,k*.111,1.21,.144,.112,.078,.033)
  let a=k*.119,b=k*.16,f=k*.09
  const hip=V(a,.867,0),thigh=cy(root,cloth,0,0,0,.103,1),shin=cy(root,cloth,0,0,0,.089,1)
  let knee=orb(root,cloth,0,0,0,.097,.123,.098)
  let band=cy(root,tape,0,0,0,.092,.044)
  let pad=round(root,0x192834,0,0,0,.124,.147,.036)
  let pocket=round(root,cloth,0,0,0,.045,.166,.137)
  let foot=group(root)
  round(foot,black,0,.136,0,.166,.213,.19,.04)
  round(foot,0x3b3028,0,.098,.057,.174,.137,.323,.05)
  round(foot,black,0,.049,.057,.18,.061,.335)
  legs.push((distance)=>{
   // Progress by distance along the aisle. Alternate planted and swinging feet.
   const stride=.24,phase=distance/stride,interval=Math.floor(phase),u=phase-interval
   const lift=interval%2===(k>0?0:1)
   let z=lift?(u*u*(3-2*u)*2-1)*stride/2:0
   const dz=lift?z*2+stride/2-u*stride:(.5-u)*stride
   foot.position.set(b,lift?.068*Math.sin(Math.PI*u):0,dz)
   const ankle=foot.position.clone().add(V(0,.17,0))
   const mid=ankle.clone().lerp(hip,.5)
   mid.z+=Math.sqrt(Math.max(0,.358**2-ankle.distanceToSquared(hip)/4))
   knee.position.copy(mid);pad.position.copy(mid);pad.position.z+=.088
   for(const [part,start,end] of [[thigh,hip,mid],[shin,mid,ankle]]){
    part.position.lerpVectors(start,end,.5);part.scale.y=start.distanceTo(end)
    part.quaternion.setFromUnitVectors(V(0,1,0),end.clone().sub(start).normalize())
   }
   band.position.lerpVectors(mid,ankle,.7);band.quaternion.copy(shin.quaternion)
   pocket.position.copy(thigh.position);pocket.position.x+=k*.088
  })
 }
 const arms=[-1,1].map(k=>{
  const shoulder=V(k*.223,1.354,0)
  orb(root,cloth,...shoulder.toArray(),.095,.109,.105)
  const upper=cy(root,cloth,0,0,0,.081,1),lower=cy(root,cloth,0,0,0,.069,1),elbow=orb(root,cloth,0,0,0,.08,.08,.08),cuff=cy(root,black,0,0,0,.074,.063)
  let hand=group(root)
  round(hand,black,0,0,0,.119,.123,.134,.041)
  for(let i=-1;i<=2;i++)round(hand,0x445057,.02,i*.025-.014,.057,.087,.021,.033)
  orb(hand,black,-k*.049,.025,.035,.032,.039,.05)
  return goal=>{
   const delta=goal.clone().sub(shoulder),dist=delta.length();delta.normalize()
   const pole=V(k*.32,-1,-.28);pole.addScaledVector(delta,-pole.dot(delta)).normalize()
   const mid=shoulder.clone().lerp(goal,.5).addScaledVector(pole,Math.sqrt(Math.max(0,.31**2-dist**2/4)))
   elbow.position.copy(mid);hand.position.copy(goal)
   for(let [part,u,v] of [[upper,shoulder,mid],[lower,mid,goal]]){
    part.position.lerpVectors(u,v,.5);part.scale.y=u.distanceTo(v)
    part.quaternion.setFromUnitVectors(V(0,1,0),v.clone().sub(u).normalize())
   }
   cuff.position.lerpVectors(mid,goal,.75);cuff.quaternion.copy(lower.quaternion)
  }
 })
 let remote=group(root)
 if(operator){
  round(remote,gold,0,0,0,.29,.093,.168)
  round(remote,black,0,.047,0,.252,.022,.136)
  for(let k of [-1,1])cy(remote,metal,k*.076,.076,0,.024,.046)
  cy(remote,0xcc2315,0,.085,0,.019,.034)
  for(let k of [-1,1])bar(root,black,[k*.112,1.449,.077],[k*.117,1.089,.36],.009)
 }
 root.updateMatrixWorld()
 return (m,u,dir,factor)=>{
  root.position.x=ground.position.x=operator?m.operatorX:m.guideX
  legs.forEach(step=>step(Math.abs(root.position.x-x)))
  root.updateMatrixWorld()
  const aim=root.worldToLocal(V(m.loadX,m.loadY,0))
  head.rotation.y=Math.max(-.78,Math.min(.78,Math.atan2(aim.x,aim.z)))
  head.rotation.x=operator&&m.cmd?.28:Math.atan2(1.6-aim.y,Math.hypot(aim.x,aim.z))*.56
  remote.position.set(0,1.09+(m.cmd?.045:0),.374)
  remote.rotation.x=m.cmd?-.26:-.1
  for(let i=0;i<2;i++){
   let k=i*2-1
   const grip=root.worldToLocal(u.clone().addScaledVector(dir,k*.105))
   arms[i](operator?remote.position.clone().add(V(k*.16,.023,0)):V(k*.277,.778,.086).lerp(grip,factor))
  }
 }
}
const guide=crew(worker,-2,.73,1.94,0xf7610d,gold,0x945338,false)
const opRoot=group(),operator=crew(opRoot,2.94,1.02,-1.87,0xb9d723,0xf0f3ef,0xb67a53,true)
// Dock for the rod while the guide lets go
cy(s,black,-1.63,.531,.69,.023,1.06)
cy(s,black,-1.63,.039,.69,.147,.055)
box(s,gold,-1.63,1.038,.69,.097,.087,.154)
let handle=group(),lamp=new T.MeshBasicMaterial({color:gold})
cy(handle,black,0,0,0,.06,.43)
for(let i of [-1,1])cy(handle,gold,0,i*.21,0,.067,.04)
for(let i=-3;i<=3;i++)cy(handle,0x53616b,0,i*.04,0,.061,.009)
cy(handle,lamp,0,.168,0,.065,.031)
let rod=bar(s,gold,[0,0,0],[0,1,0],.025),tip=orb(s,black,0,0,0,.074,.074,.074)
batch(load)
for(let part of [opRoot,trolley,worker,rod,handle,tip])part.traverse(o=>{if(o.isMesh)o.castShadow=true})
const overhead=new T.OrthographicCamera(-4,4,2, -2,.01,12)
overhead.position.set(.32,4.06,0);overhead.up.set(0,0,-1);overhead.lookAt(.32,0,0)
let overlay=group(),outline=new T.MeshBasicMaterial({color:0x53ffc9,transparent:true,opacity:.85,depthTest:false})
const bodies=[],estimates=[]
for(const [x,z] of [[-2,.73],[2.94,1.02]]){
 let ring=mesh(overlay,new T.RingGeometry(.244,.26,48),outline,x,.025,z)
 bodies.push(ring)
 let est=mesh(overlay,new T.RingGeometry(.282,.295,48),new T.MeshBasicMaterial({color:0xffbc39,transparent:true,opacity:.95,depthTest:false}),x,.028,z)
 est.rotation.x=-pi/2;est.renderOrder=11;estimates.push(est)
 ring.rotation.x=-pi/2;ring.renderOrder=10
}
let footprint=group(overlay)
for(let k of [-1,1]){
 box(footprint,outline,k*.716,0,0,.017,.01,1.1).renderOrder=10
 box(footprint,outline,0,0,k*.55,1.432,.01,.017).renderOrder=10
}
function view(close=false){
overlay.visible=close==='top'
orbit.enabled=!overlay.visible

cam.aspect=el.clientWidth/el.clientHeight;cam.updateProjectionMatrix()
orbit.target.set(...(close?[-1.5,1.18,.65]:[.18,2.01,0]))
cam.position.set(...(close?[-.95,1.59,1.74]:[2.22,3.38,8.47]))
if(!close&&cam.aspect<1.34)cam.position.sub(orbit.target).multiplyScalar(1.34/cam.aspect).add(orbit.target)
if(close==='top'){orbit.target.set(0,0,0);cam.position.set(0,4.12,.001);;cam.zoom=Math.min(.51,.305*cam.aspect)}
else if(close==='front'){orbit.target.set(0,2.1,0);cam.position.set(0,2.1,8.6);cam.zoom=1}
else cam.zoom=1
cam.updateProjectionMatrix();orbit.update()}
new ResizeObserver(()=>{r.setSize(el.clientWidth,el.clientHeight,false);view()}).observe(el)
let prev='',factor=0,last=-1,previous=null
return {view,draw(m){
if(previous!==m){previous=m;factor=0;last=0}
let h=Math.min(1,(m.time-last)/340);last=m.time
factor=Math.max(0,Math.min(1,factor+(m.touch?h:-h)))
let key=[m.guideX,m.operatorX,overlay.visible?m.seenGuide:0,overlay.visible,cam.zoom,factor,m.cmd,m.warning,m.stop,m.x,m.y,m.angle,m.touch,m.output,...cam.position.toArray(),...cam.quaternion.toArray(),cam.aspect,el.clientWidth].join()
if(key===prev)return;prev=key
load.position.set(0,-m.length,0);trolley.position.x=m.x;shade.position.x=m.loadX
suspension.rotation.z=m.angle
for(let a of ropes){a.scale.y=4.2-m.y-1.55;a.position.y=-a.scale.y/2}
bodies[0].position.x=m.guideX;bodies[1].position.x=m.operatorX
estimates[0].position.x=m.seenGuide;estimates[1].position.x=m.seenOperator
estimates.forEach(o=>o.visible=!!m.error)
let u=V(-1.63,1.12,.69).lerp(V(m.guideX+.4,1.14,.563),factor)
let target=V(m.loadX-.69,m.loadY,.325)
let v=V(-.93,.11,.925).lerp(target,factor)
let dir=v.clone().sub(u).normalize()
if(v.distanceTo(u)>1.26)v.copy(u).addScaledVector(dir,1.26)
guide(m,u,dir,factor);operator(m,u,dir,factor)
footprint.position.set(m.loadX,.025,0);outline.color.set(m.gap<.25?0xff533a:0x53ffc9)
signal.color.set(m.warning||m.stop?0xff3030:m.output?0x52ffab:gold)
handle.position.copy(u);handle.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir)
rod.position.lerpVectors(u,v,.5);rod.scale.y=u.distanceTo(v);rod.quaternion.copy(handle.quaternion);tip.position.copy(v)
lamp.color.set(m.moisture||m.hold?0xff3030:m.output?0x24ff99:m.touch?gold:0x65717a)
r.render(s,overlay.visible?overhead:cam)
}}
}
