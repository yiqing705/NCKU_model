import * as T from 'three'
import plan from '../data/ncku-campus.json'

const scene=new T.Scene()
scene.background=new T.Color(0xc6d8d2)
scene.fog=new T.Fog(0xc6d8d2,1450,3600)
const camera=new T.PerspectiveCamera(67,1,.5,5000)
const renderer=new T.WebGLRenderer({antialias:true})
renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
document.body.append(renderer.domElement)
const ambient=new T.HemisphereLight(0xf1f5e9,0x566556,1.9);scene.add(ambient)
const sun=new T.DirectionalLight(0xfff1cf,2.7);sun.position.set(-460,900,370);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-1200;sun.shadow.camera.right=1200;sun.shadow.camera.top=1200;sun.shadow.camera.bottom=-1200;scene.add(sun)
const ground=new T.Mesh(new T.PlaneGeometry(2700,2350),new T.MeshStandardMaterial({color:0xb7b5a5,roughness:1}))
ground.rotation.x=-Math.PI/2;ground.position.y=-.22;ground.receiveShadow=true;scene.add(ground)

const cube=new T.BoxGeometry(1,1,1),materials=new Map(),collision=[],places=[],campusLabels=[],instanceBatches=new Map(),dummy=new T.Object3D()
function material(color,roughness=.83){
 const key=color+'|'+roughness
 if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness}))
 return materials.get(key)
}
function block(x,y,z,w,h,d,color,opts={}){
 const m=new T.Mesh(cube,material(color,opts.roughness??.83))
 m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=opts.castShadow??true;m.receiveShadow=true;scene.add(m)
 if(opts.collide!==false)collision.push([x,z,w/2,d/2])
 return m
}
function slab(x,z,w,d,color,y=-.06){return block(x,y,z,w,.12,d,color,{collide:false,castShadow:false})}
function instanceBox(color,x,y,z,w,h,d,roughness=.7){
 const key=color+'|'+roughness
 if(!instanceBatches.has(key))instanceBatches.set(key,{material:material(color,roughness),matrices:[]})
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,0);dummy.updateMatrix()
 instanceBatches.get(key).matrices.push(dummy.matrix.clone())
}
function flushInstances(){
 for(const {material:m,matrices} of instanceBatches.values()){
  const mesh=new T.InstancedMesh(cube,m,matrices.length);mesh.castShadow=true;mesh.receiveShadow=true
  matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.instanceMatrix.needsUpdate=true;scene.add(mesh)
 }
}
function label(text,x,y,z,size=16,kind='building'){
 const el=document.createElement('span');el.className='tag '+kind;el.textContent=text
 document.body.append(el);places.push([el,new T.Vector3(x,y,z)]);return el
}

const roadMat=material(0x555b59,.98),laneMat=material(0xe4dcc6,.8)
function road(name,x,z,w,d,axis){
 slab(x,z,w,d,0x555b59,-.11)
 if(axis==='x'){
  slab(x,z-d/2-2.2,w,2.2,0xb7b3a3,-.045);slab(x,z+d/2+2.2,w,2.2,0xb7b3a3,-.045)
 }else{
  slab(x-w/2-2.2,z,2.2,d,0xb7b3a3,-.045);slab(x+w/2+2.2,z,2.2,d,0xb7b3a3,-.045)
 }
 const lineLen=axis==='x'?w:d,step=26
 for(let p=-lineLen/2+14;p<lineLen/2-8;p+=step){
  if(axis==='x')block(x+p,-.035,z,12,.025,.24,0xf1e7c7,{collide:false,castShadow:false})
  else block(x,-.035,z+p,.24,.025,12,0xf1e7c7,{collide:false,castShadow:false})
 }
 label(name,axis==='x'?x:x+10,2,axis==='x'?z+12:z,13,'roadtag')
}
road('東豐路',0,-820,1740,28,'x')
road('小東路',0,-405,1730,30,'x')
road('大學路',0,310,1780,32,'x')
road('東寧路',0,745,1650,27,'x')
road('前鋒路',-830,0,26,1610,'z')
road('勝利路',-105,0,28,1580,'z')
road('長榮路',310,0,25,1580,'z')
road('林森路',790,0,30,1580,'z')

const palette={
 wall:[0xd4d0c5,0xc7c1b4,0xe0ddd3,0xb9b9b2],roof:[0x686e6a,0x85847b,0x6e6258,0x92948c],glass:[0x455b61,0x536a70,0x40565c]
}
function hash(i,j){const n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n)}
function placement(campus,index,count){
 const [cx,cz]=campus.center,[w,d]=campus.size
 const cols=Math.max(3,Math.ceil(Math.sqrt(count*w/d))+1)
 const rows=Math.ceil(count/cols)+2,cellW=w/cols,cellD=d/rows
 const reservations=plan.landmarks.filter(l=>l.campus===campus.name)
 const clear=[],reserved=[]
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const x=cx+(col-(cols-1)/2)*cellW,z=cz+(row-(rows-1)/2)*cellD
  const blocked=reservations.some(l=>Math.abs(x-(cx+l.offset[0]))<l.size[0]/2+18&&Math.abs(z-(cz+l.offset[1]))<l.size[1]/2+18)
  ;(blocked?reserved:clear).push([x,z])
 }
 const candidate=clear.concat(reserved)
 const [x,z]=candidate[index]||[cx,cz]
 const width=cellW*(.52+hash(index,2)*.14),depth=cellD*(.5+hash(index,3)*.14)
 return [x+(hash(index,4)-.5)*cellW*.12,z+(hash(index,5)-.5)*cellD*.12,width,depth]
}
const destinationGroups=[]
for(let ci=0;ci<plan.campuses.length;ci++){
 const campus=plan.campuses[ci],[cx,cz]=campus.center,[w,d]=campus.size
 const turf=new T.Mesh(new T.BoxGeometry(w,.35,d),material(0x849274,.98))
 turf.position.set(cx,-.13,cz);turf.receiveShadow=true;scene.add(turf)
 // Sidewalks and footpaths break up the campus lawns like a lived-in city block.
 const paths=material(0xb8b29f,.98)
 for(const f of [-.28,0,.28]){
  const p=new T.Mesh(new T.BoxGeometry(w*.84,.08,2.8),paths);p.position.set(cx,-.025,cz+d*f);p.receiveShadow=true;scene.add(p)
  const q=new T.Mesh(new T.BoxGeometry(2.8,.08,d*.82),paths);q.position.set(cx+w*f,-.02,cz);q.receiveShadow=true;scene.add(q)
 }
 label(campus.name,cx,36,cz,25,'campusTag')
 campusLabels.push([campus.name,cx,36,cz])
 const centers=[]
 for(let i=0;i<campus.buildings.length;i++){
  const name=campus.buildings[i],[x,z,bw,bd]=placement(campus,i,campus.buildings.length)
  const schoolType=/醫院|醫學/.test(name),dorm=/舍|宿舍/.test(name),historic=/大成館|小西門|禮賢樓|歷史文物館|博物館|格致堂/.test(name)
  const floors=schoolType?8+Math.floor(hash(i,ci)*4):dorm?6+Math.floor(hash(i,ci+7)*3):historic?2+Math.floor(hash(i,ci+9)*2):4+Math.floor(hash(i,ci+5)*4)
  const height=floors*3.35,wall=historic?0xc4aa82:palette.wall[(i+ci)%palette.wall.length],roof=historic?0x754c3b:palette.roof[(i*3+ci)%palette.roof.length]
  block(x,height/2,z,bw,height,bd,wall)
  const wingSide=hash(i,ci+71)>.5?1:-1,wingW=bw*(.18+hash(i,ci+73)*.14),wingD=bd*(.5+hash(i,ci+79)*.18),wingX=x+wingSide*(bw/2+wingW/2-1.8)
  if(i%3===1||schoolType){
   block(wingX,height*.41,z-bd*.08,wingW,height*.82,wingD,wall)
   block(wingX,height*.82+.22,z-bd*.08,wingW+.6,.42,wingD+.6,roof,{collide:false})
  }
  block(x,height+.22,z,bw+.9,.42,bd+.9,roof,{collide:false})
  const glass=palette.glass[(i+ci)%palette.glass.length],floorsAboveGround=floors-1
  const paneH=1.35,verticalCount=Math.max(2,Math.floor(bw/8)),sideCount=Math.max(2,Math.floor(bd/8))
  for(let floor=0;floor<floorsAboveGround;floor++){
   const yy=1.9+floor*3.35
   // Recessed-looking window bays on all sides, with concrete floor bands and piers.
   for(let j=0;j<verticalCount;j++){
    const px=x-bw/2+(j+.5)*bw/verticalCount
    instanceBox(glass,px,yy,z+bd/2+.045,bw/verticalCount*.62,paneH,.09,.27)
    instanceBox(glass,px,yy,z-bd/2-.045,bw/verticalCount*.62,paneH,.09,.27)
   }
   for(let j=0;j<sideCount;j++){
    const pz=z-bd/2+(j+.5)*bd/sideCount
    instanceBox(glass,x+bw/2+.045,yy,pz,.09,paneH,bd/sideCount*.62,.27)
    instanceBox(glass,x-bw/2-.045,yy,pz,.09,paneH,bd/sideCount*.62,.27)
   }
   instanceBox(0xe2ded4,x,yy+1.06,z,bw+.28,.24,bd+.28,.86)
  }
  // A set-back rooftop room and a recognizable entrance canopy give each mass depth.
  if(floors>=5){
   const topW=bw*(.34+hash(i,ci+23)*.16),topD=bd*.42,topH=Math.min(7,height*.16)
   block(x,height+topH/2+.35,z,topW,topH,topD,wall,{collide:false})
  }
  block(x,height*.035,z+bd/2+1.1,Math.min(15,bw*.5),.42,2.4,0xd0c8b8,{collide:false})
  if(historic){
   block(x,height+.9,z,bw*.58,1.8,bd*.58,roof,{collide:false})
   for(let p=-1;p<=1;p++)block(x+p*bw*.18,1.7,z+bd/2+.12,.38,3.2,.32,0x8c6d4f,{collide:false})
  }
  const item={name,campus:campus.name,x,z,width:bw,depth:bd,height,floors}
  centers.push(item);label(name,x,height+1,z,12,'buildingTag')
  collision.push([x,z,bw/2+.8,bd/2+.8])
  if(i%3===1||schoolType)collision.push([wingX,z-bd*.08,wingW/2+.8,wingD/2+.8])
 }
 destinationGroups.push({campus:campus.name,center:{x:cx,z:cz},size:[w,d],buildings:centers})
}

// Outdoor features visible on the campus plan.
for(const place of plan.landmarks){
 const campus=plan.campuses.find(c=>c.name===place.campus),x=campus.center[0]+place.offset[0],z=campus.center[1]+place.offset[1],[w,d]=place.size
 if(place.kind==='lake'){
  const water=new T.Mesh(new T.CylinderGeometry(1,1,.7,64),material(0x6eabb5,.3));water.scale.set(w/2,.5,d/2);water.position.set(x,.06,z);scene.add(water)
  const rim=new T.Mesh(new T.TorusGeometry(1,.13,8,64),material(0xc1c5a8));rim.scale.set(w/2,.5,d/2);rim.rotation.x=Math.PI/2;rim.position.set(x,.25,z);scene.add(rim)
 }else if(place.kind==='field'){
  slab(x,z,w,d,0x768d5e,-.015)
  const track=new T.Mesh(new T.CylinderGeometry(1,1,.035,64),material(0xa95448));track.scale.set(w*.55,.5,d*.52);track.rotation.y=Math.PI/2;track.position.set(x,.025,z);scene.add(track)
  const center=new T.Mesh(new T.CylinderGeometry(1,1,.04,48),material(0x718b57));center.scale.set(w*.42,.5,d*.39);center.rotation.y=Math.PI/2;center.position.set(x,.048,z);scene.add(center)
 }else{
  slab(x,z,w,d,0x8eaa72,-.015)
  const treeCount=place.kind==='garden'?68:place.kind==='park'?38:16
  for(let i=0;i<treeCount;i++){
   const a=i*2.39996,ring=(place.kind==='garden'?.48:.42)*Math.sqrt((i+.5)/treeCount),tx=x+Math.cos(a)*w*ring,tz=z+Math.sin(a)*d*ring,r=place.kind==='garden'?6+hash(i,17)*3:4+hash(i,21)*2
   const trunk=new T.Mesh(new T.CylinderGeometry(r*.14,r*.21,11,8),material(0x65503d));trunk.position.set(tx,5.5,tz);trunk.castShadow=true;scene.add(trunk)
   const crown=new T.Mesh(new T.SphereGeometry(r,10,8),material([0x36583c,0x456a46,0x58794d,0x6a8653][i%4]));crown.position.set(tx,12+r*.24,tz);crown.scale.set(1.08,.78,1);crown.castShadow=true;scene.add(crown)
   const crown2=new T.Mesh(new T.SphereGeometry(r*.68,8,6),crown.material);crown2.position.set(tx+r*.42,14+r*.18,tz-r*.16);crown2.castShadow=true;scene.add(crown2)
  }
  if(place.kind==='garden'){
   const big=new T.Mesh(new T.CylinderGeometry(4.2,5.4,16,10),material(0x5e4938));big.position.set(x,8,z);scene.add(big)
   const canopyMat=material(0x355d3b,.92)
   for(const [dx,dz,sx,sy,sz] of [[0,0,1.55,.82,1.32],[-18,2,.8,.68,.9],[17,-8,.85,.72,.86],[4,18,.9,.66,.8]]){
    const canopy=new T.Mesh(new T.SphereGeometry(28,16,12),canopyMat);canopy.position.set(x+dx,31,z+dz);canopy.scale.set(sx,sy,sz);canopy.castShadow=true;scene.add(canopy)
   }
  }
 }
 label(place.name,x,40,z,19,'landmarkTag')
}
// Mature street trees create the green canopy visible in the campus fly-through.
for(let ci=0;ci<plan.campuses.length;ci++){
 const campus=plan.campuses[ci],[cx,cz]=campus.center,[w,d]=campus.size
 for(let i=0;i<90;i++){
  const px=cx+(hash(i,ci+31)-.5)*w*.91,pz=cz+(hash(i,ci+47)-.5)*d*.9
  if(collision.some(([bx,bz,rw,rd])=>Math.abs(px-bx)<rw+10&&Math.abs(pz-bz)<rd+10))continue
  if(plan.landmarks.some(p=>p.campus===campus.name&&Math.abs(px-(cx+p.offset[0]))<p.size[0]*.58&&Math.abs(pz-(cz+p.offset[1]))<p.size[1]*.58))continue
  const size=3.6+hash(i,ci+59)*3.7,treeX=px,treeZ=pz
  instanceBox(0x66523e,treeX,4.2,treeZ,.8,8.4,.8,.96)
  instanceBox([0x426340,0x55764b,0x638454][i%3],treeX,10.3+size*.3,treeZ,size*2,size*1.55,size*1.85,.94)
 }
}
flushInstances()

const viewBounds=new T.OrthographicCamera(-1,1,1,-1,1,6000)
viewBounds.up.set(0,0,-1)
let x=-590,z=-64,yaw=0,pitch=.12,topView=true,tilted=true,keys={},drag=null,aerialFocus=null,aerialCameraDirty=true,framePending=false
document.querySelector('#angle').textContent='切換正俯視'
camera.position.set(x,85,z);camera.rotation.set(pitch,yaw,0,'YXZ')
const mode=document.querySelector('#mode'),select=document.querySelector('#destination'),labelToggle=document.querySelector('#names')
const sites=[]
for(const group of destinationGroups){
 const g=document.createElement('optgroup');g.label=group.campus
 const siteOption=document.createElement('option');siteOption.value=`c:${group.campus}`;siteOption.textContent=`${group.campus} · 校區中心`;g.append(siteOption)
 for(const b of group.buildings){const o=document.createElement('option');o.value=`b:${sites.length}`;o.textContent=b.name;sites.push(b);g.append(o)}
 select.append(g)
}
let allNameMode=false
function setNameVisibility(){
 document.body.classList.toggle('show-buildings',allNameMode)
 labelToggle.textContent=allNameMode?'隱藏樓名':'顯示樓名'
}
function toggle(){topView=!topView;if(topView){aerialFocus=null;aerialCameraDirty=true}document.body.classList.toggle('air',topView);mode.textContent=topView?'回到步行':'全校鳥瞰';requestFrame()}
function focusAerial(x,z,width,depth){
 aerialFocus={x,z,width,depth};aerialCameraDirty=true;topView=true;document.body.classList.add('air');mode.textContent='回到步行';requestFrame()
}
mode.onclick=toggle
document.querySelector('#angle').onclick=()=>{tilted=!tilted;aerialCameraDirty=true;document.querySelector('#angle').textContent=tilted?'切換正俯視':'切換斜視';if(topView)requestFrame()}
labelToggle.onclick=()=>{allNameMode=!allNameMode;setNameVisibility()}
select.onchange=()=>{
 const value=select.value
 if(value.startsWith('c:')){
  const g=destinationGroups.find(a=>a.campus===value.slice(2));[x,z]=safeWalkPoint(g.center.x,g.center.z);pitch=.04;yaw=0
  focusAerial(g.center.x,g.center.z,g.size[0]*1.35+80,g.size[1]*1.35+80)
 }else if(value.startsWith('b:')){
  const b=sites[Number(value.slice(2))];[x,z]=safeWalkPoint(b.x,b.z,b);yaw=Math.atan2(x-b.x,z-b.z);pitch=.04
  const extent=Math.max(b.width*4+80,b.depth*4+80,b.height*2.5,260)
  focusAerial(b.x,b.z,extent,extent)
 }
 select.blur();select.value=''
}
document.querySelectorAll('[data-campus]').forEach(button=>button.onclick=()=>{
 const g=destinationGroups.find(a=>a.campus===button.dataset.campus);if(!g)return
 [x,z]=safeWalkPoint(g.center.x,g.center.z);yaw=0;pitch=.04
 focusAerial(g.center.x,g.center.z,g.size[0]*1.35+80,g.size[1]*1.35+80)
})

const overhead=new T.OrthographicCamera(-1000,1000,1000,-1000,1,6000)
const map=document.querySelector('#map').getContext('2d')
function mapDraw(){
 const canvas=map.canvas;map.clearRect(0,0,canvas.width,canvas.height);map.fillStyle='#dbe1d4';map.fillRect(0,0,canvas.width,canvas.height)
 const s=.18,ox=canvas.width/2,oz=canvas.height/2-2
 for(const c of plan.campuses){const [cx,cz]=c.center,[w,d]=c.size;map.fillStyle=c.color;map.fillRect(ox+(cx-w/2)*s,oz+(cz-d/2)*s,w*s,d*s);map.strokeStyle='#ffffffaa';map.lineWidth=1;map.strokeRect(ox+(cx-w/2)*s,oz+(cz-d/2)*s,w*s,d*s)}
 for(const name of ['小東路','大學路']){map.fillStyle='#777';map.fillRect(0,name==='小東路'?oz-405*s:oz+310*s,canvas.width,2)}
 for(const p of plan.landmarks){const c=plan.campuses.find(v=>v.name===p.campus),px=ox+(c.center[0]+p.offset[0])*s,pz=oz+(c.center[1]+p.offset[1])*s;map.fillStyle=p.kind==='lake'?'#428aa0':'#365e40';map.beginPath();map.arc(px,pz,p.kind==='garden'?3:2.5,0,Math.PI*2);map.fill()}
 map.fillStyle='#253b34';map.font='bold 8px system-ui';map.textAlign='center'
 for(const c of plan.campuses)map.fillText(c.name,ox+c.center[0]*s,oz+c.center[1]*s+3)
 map.fillStyle='#253b34';map.textAlign='left';map.fillText('N ↑',8,14)
}
mapDraw()

function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();aerialCameraDirty=true;if(topView)requestFrame()}
onresize=resize;resize()
const free=(u,v)=>Math.abs(u)<880&&Math.abs(v)<850&&!collision.some(([a,b,w,d])=>Math.abs(u-a)<w&&Math.abs(v-b)<d)
function safeWalkPoint(x,z,obstacle){
 if(free(x,z))return [x,z]
 const radius=obstacle?Math.hypot(obstacle.width/2+.8,obstacle.depth/2+.8)+3:12
 for(let r=radius;r<=radius+200;r+=8)for(let i=0;i<24;i++){
  const a=i*Math.PI/12,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r
  if(free(u,v))return [u,v]
 }
 return free(-860,830)?[-860,830]:[-860,-840]
}
;[x,z]=safeWalkPoint(x,z)
onkeydown=e=>{keys[e.code]=true;if(e.code==='KeyM'&&!e.repeat)toggle()}
onkeyup=e=>keys[e.code]=false
onblur=()=>{keys={};drag=null}
const el=renderer.domElement
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
el.onlostpointercapture=()=>drag=null
el.onpointermove=e=>{if(drag&&!topView){yaw-=(e.clientX-drag[0])*.004;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.004,-1.2,1.2);drag=[e.clientX,e.clientY]}}
for(const b of document.querySelectorAll('#pad button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true}
 b.onlostpointercapture=()=>keys[b.dataset.k]=false
}

let last=performance.now()
function requestFrame(){if(framePending)return;framePending=true;requestAnimationFrame(frame)}
function frame(now){
 framePending=false
 const dt=Math.min(.05,(now-last)/1000);last=now
 const f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown)),s=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))
 if(!topView){const speed=dt*(keys.ShiftLeft?140:72)/Math.max(1,Math.hypot(f,s)),dx=speed*(s*Math.cos(yaw)-f*Math.sin(yaw)),dz=speed*(-f*Math.cos(yaw)-s*Math.sin(yaw));if(free(x+dx,z))x+=dx;if(free(x,z+dz))z+=dz;camera.position.set(x,1.7,z);camera.rotation.set(pitch,yaw,0,'YXZ')}
 else{
  if(aerialCameraDirty){
   const viewWidth=aerialFocus?aerialFocus.width:1900,viewDepth=aerialFocus?aerialFocus.depth:1850
   const unit=Math.max(viewWidth/innerWidth,viewDepth/Math.max(1,innerHeight-90)),w=innerWidth*unit/2,h=innerHeight*unit/2
   const centerX=aerialFocus?aerialFocus.x:0,centerZ=aerialFocus?aerialFocus.z:0
   Object.assign(overhead,{left:-w,right:w,top:h,bottom:-h});overhead.position.set(centerX,tilted?1900:2500,centerZ+(tilted?780:0));overhead.rotation.set(tilted?-Math.atan2(1900,780):-Math.PI/2,0,0);overhead.updateProjectionMatrix();overhead.updateMatrixWorld()
   for(const [tag,pt] of places){const q=pt.clone().project(overhead);tag.style.left=(1+q.x)*50+'%';tag.style.top=(1-q.y)*50+'%'}
   aerialCameraDirty=false
  }
 }
 renderer.render(scene,topView?overhead:camera)
 if(!topView)requestFrame()
}
requestFrame()
