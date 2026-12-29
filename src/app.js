import {canSwipe,swipeCard} from './bowen-dorm'
import {nearTV,tvPlayer} from './dorm-tv'
import {landscapeControls} from './landscape'
import {nearHistoryNote} from './school-history'
import {stops,updateRooms,updateDoors} from './interiors'
import * as T from 'three'
import {drape} from './terrain'
import {surroundings} from './surroundings'
import {reviews} from './review'
import {freeCamera} from './flight'
import viewpoints from '../data/aerial-views.json'
import {locator} from './locator'
import {floors,centerline,corridor,links,galleryLevel} from './links'
import {inside} from './world'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {campus,mobileCampus,updateSigns,labels,V,PI,co,si,boundary,blocks} from './world'
import {makeWalker,ground} from './player'
const $=id=>document.getElementById(id)
const canvas=$('stage')
if(self!==top&&location.search==='?compare=gate')document.documentElement.classList.add('gate-comparison')
async function init(){
const mobile=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=600
const ren=new T.WebGLRenderer({canvas,alpha:true,antialias:!mobile,powerPreference:'high-performance'})
const low=mobile&&((navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4||ren.capabilities.maxTextureSize<8192)
const maxRatio=mobile?(low?1:1.35):1.6
const pixels=mobile?(low?400000:740000):2900000
ren.shadowMap.enabled=!low;ren.shadowMap.type=mobile?T.PCFShadowMap:T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=true
const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.3,1900)
const ctr=new OrbitControls(camera,canvas)
ctr.screenSpacePanning=false;ctr.enableDamping=true;ctr.dampingFactor=.14;ctr.minDistance=9;ctr.maxPolarAngle=PI*.467;ctr.minPolarAngle=.05;ctr.zoomSpeed=1.29
const hemi=new T.HemisphereLight(0xeaf3ff,0xb9cae2,1.61);scene.add(hemi)
const sun=new T.DirectionalLight(0xf8fbff,2.02);sun.position.set(54,308,18);sun.target.position.set(208,0,151)
scene.add(sun,sun.target);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-253,right:253,bottom:-236,top:236,near:12,far:710})
sun.shadow.mapSize.setScalar(Math.min(mobile?1024:4096,ren.capabilities.maxTextureSize))
sun.shadow.normalBias=.12;sun.shadow.bias=-.00013
const player=makeWalker(scene,camera)
// Start fetching the default rig while the terrain and buildings are being made.
const loading=player.av.load().then(()=>null,error=>error)
const first=scene.children.length
let hd=false
const setSurface=mobile?await mobileCampus(scene,low):campus(scene)
const white=enabled=>setSurface(enabled,hd)
const targets=scene.children.slice(first)
const map=locator(player),air=freeCamera(camera,player)
let flying=false
player.actor.visible=player.shadow.visible=false
let sky=new T.Group();scene.add(sky)
// Keep the same shader variants for mobile overview and walking.
const clearSky=mobile?new T.FogExp2(0xdae9f5,0):null
scene.fog=clearSky
let haze=new T.FogExp2(0xdae9f5,.0027),airHaze=new T.FogExp2(0xd4e6fa,.00164)
const skyBall=new T.Mesh(new T.SphereGeometry(780,32,22),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec3 v;void main(){float y=normalize(v).y;gl_FragColor=vec4(mix(vec3(.94,.982,1.),vec3(.30,.68,.96),smoothstep(0.,.67,y)),1.);}'
}));sky.add(skyBall)
let hillgeo=new T.IcosahedronGeometry(1,1)
for(let i=0;i<22;i++){
 let a=i*.307,h=22+47*(1-si(a*2.43))*.5+(co(a)>.5?70:0)
 let hill=new T.Mesh(hillgeo,new T.MeshLambertMaterial({color:i%2?0x659c84:0x729f90,flatShading:true}))
 hill.scale.set(133,h,122);hill.position.set(213+si(a)*377,-17,150+co(a)*342);sky.add(hill)
}
let horizon=false
function ensureHorizon(){
 if(!horizon){surroundings(sky);horizon=true}
}
// The surrounding ground must stop at the fence. A flat disc across the
// site would cap the lowered road and intersect both basements.
const apron=new T.Shape()
apron.absarc(209,-154,710,0,2*PI,false)
apron.holes.push(new T.Path(boundary.map(([x,z])=>new T.Vector2(x,-z))))
const outerGround=new T.ShapeGeometry(apron,32).rotateX(-PI/2).translate(0,-.58,0)
sky.add(new T.Mesh(drape(outerGround,true),new T.MeshLambertMaterial({color:0x839681})))
let baseShade=document.createElement('canvas');baseShade.width=800;baseShade.height=660
let c=baseShade.getContext('2d');c.translate(80,120);c.scale(1.5,1.5);c.shadowColor='#14574ab0';c.shadowBlur=30;c.fillStyle='#385d52'
boundary.forEach(([x,z])=>c.lineTo(x,z));c.fill()
let shade=new T.Mesh(new T.PlaneGeometry(800/1.5,660/1.5),new T.MeshBasicMaterial({map:new T.CanvasTexture(baseShade),opacity:.31,transparent:true,depthWrite:false}))
shade.rotation.x=-PI/2;shade.position.set(320/1.5,-7.6,140);scene.add(shade)
let walk=false,show=true,mono=false,dirty=true,fly=null,toastID,last=0,homeD=600,view,frames=0
let center=new V(216,2,146)
let streetFocus=false
// Keep the selected stop shareable without reloading the scene or pushing
// each visit onto the browser's back stack. Local files can still run offline.
function rememberStop(hash){
 if(!/^https?:$/.test(location.protocol)||location.hash===hash)return
 try{history.replaceState(history.state,'',hash)}catch{}
}
function showStreet(){
 rememberStop('#street-map')
 if(review.armed)review.cancelPick()
 $('visits').close()
 mode(false);stop()
 streetFocus=true
 if(!show)$('names').click()
 const pos=new V(312,7,209)
 ctr.target.copy(pos)
 camera.position.copy(pos).add(new V(-.21,.902,.413).normalize().multiplyScalar(Math.max(138,194/camera.aspect)))
 ctr.update();dirty=true
 toast('树人路两侧　·　带大钟的长楼和宿舍隔路相望')
}

labels.push({name:'临街外廊',p:new V(301,4.63,201.8),prio:0,localOnly:true})
let tagList=labels.sort((a,b)=>a.prio-b.prio).map(t=>{
 let m=document.createElement('button');m.textContent=t.name;m.className=t.prio===0?'main':'';m.onclick=()=>t.localOnly?visit('street'):focus(t);$('labels').append(m)
 return {...t,el:m}
})
function setProjection(fov,near){
 camera.fov=fov;camera.near=near;camera.updateProjectionMatrix()
}
function locate(){
 document.body.classList.toggle('closeup',ctr.getDistance()<homeD*.68)
 let used=[],dist=ctr.getDistance()
 const area=streetFocus&&ctr.target.distanceTo(new V(312,7,209))<36&&dist<Math.max(210,215/camera.aspect)
 for(let t of tagList){
 let v=(area&&t.name==='博学楼 4 号'?new V(324.94,20.08,205.19):t.p.clone()).project(camera),x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2-45
 let half=12+t.name.length*(innerWidth<730?5.5:6.5)
 let skip=(innerWidth<730&&dist>350&&!['孔子德广场','田径场','博闻楼','博学楼 2 号'].includes(t.name))||!show||v.z>1||v.z<0||x<half+9||x>innerWidth-half-10||y<80||y>innerHeight-95||(t.prio===2&&dist>315)||(dist>315&&['厚德楼 B','北侧附楼','食堂'].includes(t.name))
 if(area){
  skip=!show||!['博学楼 4 号','明德楼','树人路','临街外廊','博闻楼','图书馆'].includes(t.name)||x<half+6||x>innerWidth-half-5||y<80||y>innerHeight-98
  if(t.name==='明德楼')t.el.textContent='宿舍楼'
  if(t.name==='博学楼 4 号')t.el.textContent='博学楼 4 号 · 大钟'
 }else{
  if(t.localOnly)skip=true
  if(t.el.textContent!==t.name)t.el.textContent=t.name
 }
 if(!skip)skip=used.some(([xx,yy,w])=>Math.abs(x-xx)<w+half+7&&Math.abs(y-yy)<43)
 t.el.hidden=skip
 if(!skip){t.el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translateX(-50%)';used.push([x,y,half])}
 }
 $('needle').style.transform='rotate('+ctr.getAzimuthalAngle()+'rad)'
}
function resize(){
 const w=innerWidth,h=innerHeight
 const ratio=hd?(low?1.65:2.25):Math.min(devicePixelRatio,maxRatio)
 const limit=hd?(low?950000:1900000):pixels
 ren.setPixelRatio(Math.min(ratio,Math.sqrt(limit/(w*h))))
 ren.setSize(w,h,false)
 camera.aspect=w/h;if(walk&&!flying)camera.fov=walkFov();camera.updateProjectionMatrix()
 homeD=(camera.aspect<.88?Math.max(660,474/camera.aspect):Math.max(434,734/camera.aspect))*1.055;ctr.maxDistance=homeD*1.45;camera.far=homeD*2+900;camera.updateProjectionMatrix();dirty=true
}
function bird(angle=camera.aspect<.88?1.83:.29){return new V(si(angle)*.681,.732,-co(angle)*.681).normalize().multiplyScalar(homeD)}
function moveTo(p,offset){
 fly={start:performance.now(),a:camera.position.clone(),b:p.clone().add(offset),c:ctr.target.clone(),d:p.clone()}
 dirty=true
}
function focus(t){
 let pos=t.p.clone();pos.y*=.45
 moveTo(pos,camera.position.clone().sub(ctr.target).normalize().multiplyScalar(Math.max(105,122/camera.aspect)))
}
function reset(){
 streetFocus=false
 ctr.target.copy(center);camera.position.copy(center).add(bird());ctr.update();dirty=true
}
function toast(s){
 clearTimeout(toastID);$('toast').textContent=s;$('toast').hidden=false
 toastID=setTimeout(()=>$('toast').hidden=true,3600)
}
const quality=$('quality')
quality.hidden=!mobile
let switching=false
function setQuality(next){
 hd=next
 const size=Math.min(hd&&!low?2048:1024,ren.capabilities.maxTextureSize)
 sun.shadow.map?.dispose()
 sun.shadow.map=null
 sun.shadow.mapSize.setScalar(size)
 ren.shadowMap.enabled=hd||!low
 ren.shadowMap.needsUpdate=true
 white(mono&&!walk&&!flying)
 resize()
}
quality.onclick=()=>{
 if(switching)return
 switching=true
 quality.disabled=true
 quality.setAttribute('aria-busy','true')
 toast(hd?'正在恢复自动画质…':'正在加载高清材质和阴影…')
 clearTimeout(toastID)
 // Let the loading message paint before compiling the new shaders.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  setQuality(!hd)
  qualityPending=true
 }))
}
let qualityPending=false
function finishQuality(){
 qualityPending=false
 switching=false
 quality.disabled=false
 quality.removeAttribute('aria-busy')
 quality.setAttribute('aria-pressed',String(hd))
 toast(hd?'已开启高清画质 · 再点一次恢复自动':'已恢复自动画质')
}
function hints(){
 if(flying){
  $('hint').innerHTML='<span>W A S D　移动</span><span>E 上升 · Q 下降</span><span>Shift 加速</span><span>拖动转向</span><span>M 标记</span><span>Esc 返回</span>'
  return
 }
 $('hint').innerHTML=walk?'<span>W A S D　移动</span><span>Shift　奔跑</span><span>空格　跳跃</span><span>拖动　转向</span><span>Esc　退出</span>':'<span><svg viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/></svg>拖动旋转</span><span>滚轮缩放</span><span>右键平移</span>'
}
function stop(){
 player.clear();drag=null;fly=null;$('stick').style.transform='none'
}
function walkFov(){
 return player.eye?Math.max(58,Math.min(84,73/camera.aspect)):58
}
function syncMode(){
 if(walk&&!flying)setProjection(walkFov(),.085)
 $('eye').setAttribute('aria-pressed',String(player.eye))
 document.body.classList.toggle('walking',walk||flying)
 document.body.classList.toggle('air',flying)
 $('height').hidden=!flying
 $('flight').setAttribute('aria-pressed',String(flying))
 $('flight').querySelector('span').textContent=flying?'退出飞行':'自由飞行'
 hints();dirty=true;document.activeElement?.blur()
}
function flight(on,mark){
 if(on===flying&&!mark)return
 stop()
 if(on){
  if(!flying&&!walk){
   ctr.update()
   view=[camera.position.clone(),ctr.target.clone()]
  }
  ctr.enabled=false
  sky.visible=true;scene.fog=airHaze;player.actor.visible=player.shadow.visible=false
  setProjection(mark?.view.fov||58,.09)
  if(mark){
   const eye=new V().copy(mark.view.eye)
   // Center the selected point even when opening on another aspect ratio.
   const point=new V().copy(mark.position)
   const offset=eye.sub(point)
   if(offset.length()>185)offset.setLength(185)
   air.aim(point,point.clone().add(offset))
  }else if(walk)air.align()
  else{
   let target=ctr.target.clone()
   let offset=view[0].clone().sub(target)
   if(offset.length()>195)offset.setLength(171)
   air.aim(target,target.clone().add(offset))
  }
  flying=true
  toast(matchMedia('(pointer:coarse)').matches?'摇杆移动 · 拖动转向 · 右侧按钮升降':'自由飞行　拖动转向，E 上升，Q 下降，M 标记')
 }else{
  flying=false
  if(walk){
   scene.fog=haze;setProjection(58,.085);player.update(0,0)
  }else{
   sky.visible=false;scene.fog=clearSky;setProjection(35,.3)
   camera.position.copy(view[0]);ctr.target.copy(view[1]);ctr.enabled=true;ctr.update()
  }
  $('toast').hidden=true
 }
 syncMode()
}
function mode(next){
 if(flying)flight(false)
 if(next===walk)return
 stop()
 walk=next
 if(walk){
 ctr.update();view=[camera.position.clone(),ctr.target.clone()];ctr.enabled=false
 setProjection(58,.085);sky.visible=player.shadow.visible=true;scene.fog=haze
 player.reset();player.update(0,0);white(false)
 toast(matchMedia('(pointer:coarse)').matches?'从北大门出发　左手摇杆移动，右手拖动转向':'从北大门出发　W A S D 移动，拖动转向')
 }else{
 sky.visible=player.actor.visible=player.shadow.visible=false;scene.fog=clearSky
 setProjection(35,.3);camera.position.copy(view[0]);ctr.target.copy(view[1]);ctr.enabled=true;ctr.update();white(mono);$('toast').hidden=true
 }
 syncMode()
}
// Render the button portrait once from the exact same GLB as the walking avatar.
function portrait(){
 const preview=new T.Scene(),cam=new T.OrthographicCamera(-.55,.55,.55,-.55,.1,12)
 const key=new T.DirectionalLight(0xfff7ed,2.12)
 key.position.set(-2,4,4)
 const obj=player.actor
 preview.add(obj,key,new T.HemisphereLight(0xfffaff,0xffead4,1.73))
 obj.position.set(0,0,0);obj.rotation.y=.29;obj.visible=true
 cam.position.set(0,.89,4);cam.lookAt(0,.89,0)
 const side=Math.min(200,canvas.width,canvas.height), size=side/ren.getPixelRatio()
 const target=$('portrait')
 try{
  ren.setViewport(0,0,size,size)
  ren.render(preview,cam)
  target.getContext('2d').drawImage(canvas,0,canvas.height-side,side,side,0,0,200,200)
 }finally{
  ren.setViewport(0,0,innerWidth,innerHeight)
  scene.add(obj);obj.visible=false;player.reset();ren.shadowMap.needsUpdate=true;dirty=true
 }
}
$('enter').disabled=true
function avatarReady(error){
 $('enter').disabled=false
 if(error){
  toast('角色加载失败，点「开始漫游」重试')
  return
 }
 portrait()
 openPlace()
}
loading.then(avatarReady)
$('enter').onclick=async()=>{
 if(!player.av.ready){
  $('enter').disabled=true
  try{await player.av.load()}catch(error){avatarReady(error);return}
  avatarReady()
  if(walk)return
 }
 mode(true)
}
// Render the actual rig into the fitting canvas with the shared WebGL renderer.
// Restore the walk transform before handing control back to the scene.
const closet=$('closet'), mirror=$('tryon')
let spin=0,held=null
function fitting(){
 const obj=player.actor, preview=new T.Scene(),cam=new T.OrthographicCamera(-.812,.812,.812,-.812,.1,12)
 const sun=new T.DirectionalLight(0xfff9ee,2.22),pos=obj.position.clone(),rot=obj.rotation.clone(),show=obj.visible
 sun.position.set(-2,4,4)
 preview.add(obj,sun,new T.HemisphereLight(0xf5faff,0xffe1bf,1.55))
 obj.position.set(0,0,0);obj.rotation.set(0,spin,0);obj.visible=true
 const umbrella=player.av.kit.current==='umbrella'
 if(umbrella){cam.zoom=.70;cam.updateProjectionMatrix()}
 const focus=umbrella?.96:.668
 cam.position.set(0,focus+.192,4);cam.lookAt(0,focus,0)
 const side=Math.min(460,canvas.width,canvas.height),size=side/ren.getPixelRatio()
 try{
  ren.setViewport(0,0,size,size);ren.render(preview,cam)
  const c=mirror.getContext('2d');c.clearRect(0,0,460,460)
  c.drawImage(canvas,0,canvas.height-side,side,side,0,0,460,460)
 }finally{
  ren.setViewport(0,0,innerWidth,innerHeight);scene.add(obj)
  obj.visible=show;obj.position.copy(pos);obj.rotation.copy(rot);dirty=true
 }
 for(let b of closet.querySelectorAll('[data-style]'))b.setAttribute('aria-pressed',String(player.av.kit.current===b.dataset.style))
}
$('uniform').onclick=()=>{
 if(!walk||flying||!player.av.ready)return
 stop();player.av.pose(.14,0,false);spin=.1;closet.showModal();fitting()
}
const outfits=closet.querySelectorAll('[data-style]')
for(let b of outfits)b.onclick=async()=>{
 const title=closet.querySelector('h2')
 for(const option of outfits)option.disabled=true
 title.textContent='加载造型中…'
 try{
  await player.av.kit.dress(b.dataset.style)
  title.textContent='角色与换装'
  if(closet.open)fitting()
 }catch{
  title.textContent='加载失败，请重试'
 }finally{
  for(const option of outfits)option.disabled=false
 }
}
$('finished').onclick=()=>closet.close()
$('flip').onclick=()=>{spin+=Math.PI;fitting()}
mirror.onpointerdown=e=>{held=e.clientX;mirror.setPointerCapture(e.pointerId)}
mirror.onpointermove=e=>{if(held!==null){spin+=(e.clientX-held)*.023;held=e.clientX;fitting()}}
mirror.onlostpointercapture=()=>held=null
closet.onclose=()=>{dirty=true;stop()}
$('return').onclick=()=>mode(false)
$('home').onclick=()=>{player.reset();syncMode();toast('已回到北大门')}
$('updates').onclick=()=>{stop();$('news').showModal();$('news').scrollTop=0}
$('help').onclick=()=>{stop();$('info').showModal()}
$('names').onclick=()=>{$('names').setAttribute('aria-pressed',String(show=!show));dirty=true}
$('model').onclick=()=>{white(mono=!mono);$('model').setAttribute('aria-pressed',String(mono));dirty=true}
$('reset').onclick=()=>{streetFocus=false;moveTo(center,bird())}
$('compass').onclick=()=>moveTo(ctr.target,new V(0,.823,.568).multiplyScalar(ctr.getDistance()))
for(let id of ['plus','minus'])$(id).onclick=()=>{
 let offset=camera.position.clone().sub(ctr.target)
 moveTo(ctr.target,offset.setLength(T.MathUtils.clamp(offset.length()*(id==='plus'?.71:1.39),ctr.minDistance,ctr.maxDistance)))
}
let drag=null
const review=reviews({canvas,camera,targets,map,toast,stop,redraw:()=>dirty=true,
 goTo:m=>flight(true,m),modeName:()=>flying?'飞行':walk?'漫游':'总览',render:()=>ren.render(scene,camera)})
const tv=tvPlayer(()=>walk&&!flying&&!review.armed&&nearTV(player.p)&&!canSwipe(),stop,()=>dirty=true)
$('flight').onclick=()=>flight(!flying)
// A local inspection shortcut avoids introducing a guessed stairway.
function onGallery(){
 const {x,y,z}=player.p,k=galleryLevel(y)
 return k>=0&&(inside(x,z,corridor)||links.some(l=>inside(x,z,l.pts)))?k:-1
}
function galleryUI(){
 const k=walk&&!flying?onGallery():-1
 const {x,z}=walk?player.p:ctr.target
 const near=walk?x>211&&x<253&&z>97&&z<168:ctr.getDistance()<180&&Math.hypot(x-232,z-132)<26
 $('gallery').hidden=flying||review.armed||!player.av.ready||!near
 $('galleryBtn').textContent=k<0?'上外廊':'回地面'
 $('floorChooser').hidden=k<0
 if(k>=0)$('deck').textContent=(k+2)+' 层'
}
function visitGallery(step=0){
 if(!player.av.ready||review.armed)return
 if(flying)flight(false)
 if(!walk)mode(true)
 stop()
 const k=onGallery()
 if(k>=0&&!step){
  player.place(243.47,ground(243.47,133.92),133.92,-.14)
 }else{
  const [x,z]=k<0?centerline[7]:[player.p.x,player.p.z]
  const count=inside(x,z,corridor)?floors.length:floors.length-1
  const n=k<0?0:(k+count+step)%count
  player.place(x,floors[n],z,k<0?.01:player.turn)
  if(k<0||n===4)toast(n===4?'顶层外廊 · 下方四层接黄色连廊':'沿外廊走，黄色连廊通往教学楼')
 }
 galleryUI();dirty=true
}
$('galleryBtn').onclick=()=>visitGallery()
$('upDeck').onclick=()=>visitGallery(1)
$('downDeck').onclick=()=>visitGallery(-1)
ctr.addEventListener('change',()=>dirty=true)
ctr.addEventListener('start',()=>fly=null)
canvas.onpointerdown=e=>{if(!walk&&!flying)return;canvas.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY]}
canvas.onpointermove=e=>{if((walk||flying)&&drag?.[0]===e.pointerId){(flying?air:player).rotate(e.clientX-drag[1],e.clientY-drag[2]);drag=[e.pointerId,e.clientX,e.clientY]}}
canvas.onlostpointercapture=()=>drag=null
canvas.addEventListener('wheel',e=>{if(walk||flying){e.preventDefault();(flying?air:player).zoom(e.deltaY)}},{passive:false})
canvas.oncontextmenu=e=>e.preventDefault()
addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
 if(e.code==='Escape'){
  if(review.armed)review.cancelPick()
  else if(flying)flight(false)
  else mode(false)
  return
 }
 if(e.code==='KeyI'&&!e.repeat){$('visit').click();return}
 if(e.code==='KeyV'&&!e.repeat&&walk&&!flying){$('eye').click();return}
 if(e.code==='KeyU'&&!e.repeat&&walk&&!flying){$('uniform').click();return}
 if(e.code==='KeyM'&&!e.repeat){review.toggle();return}
 if(e.code==='KeyF'&&!e.repeat){flight(!flying);return}
 if(e.code==='KeyG'&&!e.repeat){visitGallery();return}
 if(!walk&&!flying)return
 if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Space'].includes(e.code))e.preventDefault()
 if(e.code==='KeyE'&&!flying&&!e.repeat){
  if(canSwipe()){useCard();return}
  if(tv.open()){e.preventDefault();return}
 }
 if(e.code==='Space'&&!e.repeat&&!flying)player.jump()
 if(e.code==='KeyR'){if(flying){setProjection(58,.09);air.reset()}else {player.reset();syncMode()}}
 player.keys.add(e.code)
})
addEventListener('keyup',e=>player.keys.delete(e.code));addEventListener('blur',stop)
const pad=$('pad')
function stick(e){
 let r=pad.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
 let length=Math.max(35,Math.hypot(x,y))
 player.stick.x=x/length;player.stick.y=-y/length
 $('stick').style.transform='translate('+35*x/length+'px,'+35*y/length+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);stick(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))stick(e)}
pad.onlostpointercapture=()=>{player.stick.x=player.stick.y=0;$('stick').style.transform='none'}
$('jump').onpointerdown=player.jump
$('run').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);player.keys.add('ShiftLeft')}
$('run').onlostpointercapture=()=>player.keys.delete('ShiftLeft')
addEventListener('resize',()=>{let fit=(walk||flying?view[0].distanceTo(view[1]):ctr.getDistance())>homeD*.8;resize();if(fit){fly=null;if(walk||flying)view=[center.clone().add(bird()),center.clone()];else reset()}})
landscapeControls($('landscape'),toast,stop)
resize();reset();sky.visible=false;hints()
// A report link starts a normal flight. No temporary pin is added to the
// user's review list. The camera presets use the V3.4 comparison angles.
function openAerialView(key=location.hash.match(/^#aerial-([a-z0-9]+_\d+)$/)?.[1]){
 if(!key||!viewpoints[key])return
 if(review.armed)review.cancelPick()
 $('visits').close()
 const [x,y,z,heading,down,fov]=viewpoints[key],a=heading*Math.PI/180,d=down*Math.PI/180
 const eye=new V(x,y,z)
 const position=eye.clone().addScaledVector(new V(co(a)*co(d),-si(d),si(a)*co(d)),100)
 const vertical=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,16/(9*camera.aspect)))*180/Math.PI
 flight(true,{position,view:{eye,fov:Math.min(89,vertical)}})
}
openAerialView()
window.addEventListener('hashchange',()=>{tv.close();openAerialView();openPlace()})
function openPlace(){
 if(location.hash==='#street-map'){showStreet();return}
 const name=location.hash.match(/^#visit-([a-z0-9-]+)$/)?.[1]
 if(name&&stops.has(name)&&player.av.ready)visit(name)
}
function visit(id){
 const a=stops.get(id)
 if(!a||!player.av.ready){toast('正在加载角色，请稍后再试');return}
 if(review.armed)review.cancelPick()
 $('visits').close()
 mode(true);stop()
 const tilt=camera.aspect<1?a.portraitTilt??a.tilt:a.tilt
 player.place(a.x,a.y,a.z,a.turn,a.eye,tilt)
 rememberStop('#visit-'+id)
 syncMode()
 if(['history','history-in','clock'].includes(id)){clearTimeout(toastID);$('toast').hidden=true;return}
 toast(a.name+'　·　'+((a.stair||a.gym)?'半层平台向右转':a.eye?'按 V 切换跟随视角':'按 V 切换第一人称'))
}
$('visit').onclick=()=>{stop();$('visits').showModal();$('visits').scrollTop=0}
$('visits').onclose=()=>{stop();dirty=true}
$('visitClose').onclick=()=>$('visits').close()
$('planBridge').onclick=()=>visit('red-south')
$('porch').onclick=()=>visit('porch')
const bayStops=Array.from(stops.values()).filter(q=>q.bay)
bayStops.splice(5,0,{id:'long-stairs',bay:'中梯',stair:'中央'})
bayStops.unshift({id:'wc-west',bay:'厕所'},{id:'west',bay:'西梯',stair:'西侧'})
bayStops.push({id:'east',bay:'东梯',stair:'东侧'},{id:'wc-east',bay:'厕所'})
for(const [i,bay] of bayStops.entries()){
 const b=document.createElement('button')
 b.textContent=bay.bay
 b.className=bay.bay==='办公室'?'office':bay.stair?'steps':''
 b.title=bay.stair?bay.stair+'楼梯':(i<7?'远离博闻楼一侧':'靠博闻楼一侧')+' · '+bay.bay
 b.setAttribute('aria-label',b.title+' · 图上从左数第 '+(i+1)+' 格')
 b.onclick=()=>visit(bay.id)
 $('bays').append(b)
}
$('eye').onclick=()=>{player.switchEye();syncMode()}
const groups=[
 ['人民东路校门',['north-gate','gate-right','avenue','rain','gate-stone','gate-path']],
 ['女生宿舍与食堂路',['canteen-lane','girls-steps','girls-court','student-cabinet','canteen-sinks']],
 ['学生食堂',['dining-front','dining-entry','milk-tea','dining-outer','dining','dining-meals','dining-inner','dining-2','dining-3','dining-rice','smoking-club','stone-wall']],
 ['教学楼连廊与中梯',['red','red-spiral','red-turn','court-spiral','court-turn','red-boards','book-shelf','palm-court','red-west','red-south','long-link','clock','long-stairs','down-garage','garage-stairs']],
 ['临街教学楼的两面',['ramp','stone','food-lane','high-side','garage','garage-in','garage-slope']],
 ['学生公寓与宿舍高台',['houde-lane','houde','houde-deck-stairs','dorm-brick','dorm-bend','dorm-rise','houde-in','edg','terrace','under-dorm','market','dorm-court']],
 ['艺术楼与旋梯',['arts-name','boya-door','art','history','art-gate','art-gallery','art-return']],
 ['运动场与体育馆',['track-corner','bank-steps','mural','north-arc','north-seats','west-stand','gym-open','gym-end','tower-door','tower-up','tower-desk','gym','gym-second','gym-top','hockey','skate-store','skate-rack','gym-path']],
 ['实验楼与立身路',['lab-ground','lab-first','lab-link','lab','lab-down','lab-store','lab-window','lab-entry','lab-garage','red-foot','hall-lane']],
 ['博闻楼后方道路',['rear-bend','rear-road','rear-annex']],
 ['博学楼 1 至 3 号',['j2-hall','j2','j3-hall','j3','j4-hall','j4']],
 ['树人路与教学区',['j2-ground','honours','street-corner','street','street-east','street-class','office','long']],
 ['博闻楼',['bowen-front','new-view','bowen','seminar','dorm-entry','dorm-3f','dorm-4f','dorm-5f','dorm-door','dorm','dorm-balcony','window']],
 ['博爱楼与礼堂之间',['boai-lane','boai-garden-steps','boai-garden','north-garden','boai-side','boai-arcade']],
 ['礼堂与地下排练室',['hall-foyer','hall','hall-side','hall-up','hall-balcony','stage','hall-hidden','hall-cellar','studio']],
 ['校园公共空间',['library','volley','volley-steps']]
]
let num=0
for(const [title,ids] of groups){
 const head=document.createElement('h3')
 head.textContent=title;$('choices').append(head)
 for(const id of ids){
  const a=stops.get(id), row=document.createElement('div'),button=document.createElement('button')
  row.className='destination'
  button.innerHTML='<span class="num">'+String(++num).padStart(2,'0')+'</span><span><strong>'+a.name+'</strong><small>'+a.desc+'</small></span><span class="direct">↗</span>'
  button.onclick=()=>visit(id);row.append(button)
  const flyKey={'court-spiral':'courtyard_1','court-turn':'courtyard_2','lab-ground':'courtyard_3','boai-garden':'boai_1','boai-garden-steps':'boai_2','north-garden':'lawn_1',honours:'lawn_2','lab-entry':'lower_1','hall-lane':'hallroad_1','lab-garage':'lower_3','red-foot':'lower_4','red-spiral':'helix_1',edg:'fan_1','tower-door':'tower_1','gym-open':'gym_1','north-seats':'stands_1','houde-deck-stairs':'fold_1','dorm-rise':'slope_1','dorm-bend':'shelf_1','north-gate':'gate_1','gate-right':'gate_2','track-corner':'field_3',art:'arts_1',red:'red_1','long-link':'axis_1','red-south':'level_1','art-gate':'iron_1','long-stairs':'stair_1',stone:'garden_1','food-lane':'gap_1','rear-bend':'east_1','rear-road':'east_2','north-arc':'field_1','hockey':'field_2','under-dorm':'raised_1',garage:'raised_2'}[id]
  if(flyKey){
   const btn=document.createElement('button')
   btn.textContent='从空中看';btn.className='fromDoor'
   btn.onclick=()=>{
    const key=flyKey
    rememberStop('#aerial-'+key)
    openAerialView(key)
   }
   row.append(btn)
  }
  if(id==='street'){
   const btn=document.createElement('button')
   btn.textContent='看位置';btn.className='fromDoor';btn.onclick=showStreet;row.append(btn)
  }
  if(id.endsWith('-hall')&&stops.has(id.slice(0,-5)+'-wc')){
   const wc=document.createElement('button')
   wc.className='fromDoor';wc.textContent='看卫生间'
   wc.onclick=()=>visit(id.slice(0,-5)+'-wc');row.append(wc)
  }
  const suffix=stops.has(id+'-ground')?'-ground':stops.has(id+'-walk')?'-walk':stops.has(id+'-bridge')?'-bridge':stops.has(id+'-stairs')?'-stairs':stops.has(id+'-door')?'-door':null
  if(suffix){
   const btn=document.createElement('button')
   btn.textContent=id==='ramp'?'从路边走':suffix==='-ground'?(id==='lab'?'一楼大走廊':'一楼架空层'):suffix==='-walk'?'沿步道走':suffix==='-door'?'从门外进':suffix==='-stairs'?'从楼梯上':'从连廊进'
   btn.title=stops.get(id+suffix).desc
   btn.className='fromDoor';btn.onclick=()=>visit(id+suffix);row.append(btn)
  }
  $('choices').append(row)
 }
}
const cardButton=$('dormCard')
function useCard(){
 if(swipeCard()){cardButton.hidden=true;toast('学生卡验证通过 · 请通行')}
}
cardButton.onclick=useCard
const historyNote=$('historyNote')
function tick(now){
 let dt=Math.min(.095,(now-last)*.001);last=now
 if(!dirty&&document.querySelector('dialog[open]')){requestAnimationFrame(tick);return}
 if(flying||walk){
  ensureHorizon()
  if(!document.querySelector('dialog[open]')){
   if(flying){
    if(air.update(dt))dirty=true
   }else{
    player.update(dt,now*.001)
    if(review.armed)player.actor.visible=player.shadow.visible=false
    dirty=true
   }
  }
  skyBall.position.copy(camera.position);map.update(flying?air:player,review.markers)
 }
 else{
 if(fly){
 let f=T.MathUtils.clamp((now-fly.start)/620,0,1);f=f*f*(3-2*f)
 camera.position.lerpVectors(fly.a,fly.b,f);ctr.target.lerpVectors(fly.c,fly.d,f);if(f===1)fly=null
 }
 ctr.target.clamp(new V(23,0,20),new V(413,52,290));ctr.update()
 }
 if(dirty){
 if(flying){
  camera.near=Math.max(.085,(camera.position.y-18)*.014)
  camera.updateProjectionMatrix()
 }
 if(!walk&&!flying){camera.near=Math.max(.35,ctr.getDistance()*.082);camera.updateProjectionMatrix()}
 camera.updateMatrixWorld();if(!walk&&!flying)locate()
 galleryUI()
 updateDoors(walk&&!flying?player.p:null,dt)
 tv.update()
 if(cardButton.hidden===canSwipe())cardButton.hidden=!canSwipe()
 const nearNote=nearHistoryNote(flying?air.p:walk?player.p:null,!historyNote.hidden)
 if(historyNote.hidden===nearNote)historyNote.hidden=!nearNote
 if(mobile&&(!mono||walk||flying))updateSigns(camera.position,hd)
 updateRooms(camera.position,mono&&!walk&&!flying)
 review.project()
 ren.render(scene,camera);dirty=false;frames++
 if(qualityPending)finishQuality()
 if(frames===1)$('boot').hidden=true
 }
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
if(location.search==='?test')window.campusTest={ground,scene,camera,player,ctr,blocks,labels,ren,mode,review,air,get flying(){return flying},get frames(){return frames}}
}
init().catch(e=>{$('boot').textContent='校园未能加载。请在支持 WebGL 2 的新版 Edge 或 Chrome 中打开。 '+e.message;console.error(e)})
