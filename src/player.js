import * as T from 'three'
import {insideLevel} from './interiors'
import {grade} from './terrain'
import {tierAt} from './sports'
import {links,corridor,galleryLevel,floors} from './links'
import {solids,steps,boundary,inside,distEdge,V,PI,si,co} from './world'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

import {prepareSleeper} from './night-desk'
import {inspectors} from './inspector'
import {uniform} from './uniform'
import {modelBuffer} from './model.js'
import naiwa from '../assets/naiwa.glb'
function avatar(){
 const root=new T.Group()
 let kit,mixer,actions={},active=null,model=null
 async function load(){
  const bytes=await modelBuffer(naiwa)
  const data=await new GLTFLoader().parseAsync(bytes,'')
  const next=data.scene, rig=new T.AnimationMixer(next), clips={}
  prepareSleeper(next)
  next.updateMatrixWorld(true)
  let bounds=new T.Box3().setFromObject(next,true)
  let height=bounds.max.y-bounds.min.y
  if(!Number.isFinite(height)||height<.001)throw Error('模型尺寸无效')
  const group=new T.Group()
  group.scale.setScalar(1.34/height)
  next.position.y-=bounds.min.y
  group.add(next)
  for(let original of data.animations){
    const type=['idle','walk','run','jump'].find(k=>original.name.toLowerCase().includes(k))
    if(!type||clips[type])continue
    const clip=original.clone()
    // Horizontal motion and jump height belong to physics, so ignore demo root travel.
    const roots=next.children.map(node=>node.name+'.position')
    clip.tracks=clip.tracks.filter(track=>!roots.includes(track.name))
    if(!clip.tracks.length)continue
    const action=rig.clipAction(clip)
    if(type==='jump'){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.setDuration(2*6.15/18.6)}
    clips[type]=action
  }
  actions=clips;active=null;mixer=rig
  root.add(group)
  kit=inspectors(root,group,uniform(next))
  model=group
 }
 function pose(dt,v,air){
  if(!model)return
  let a=(air?actions.jump:null)||(v>6?actions.run:null)||(v>.15?actions.walk:null)||actions.idle
  if(a&&a!==active){
    if(active)active.fadeOut(.1)
    a.reset();if(active)a.fadeIn(.1);a.play()
    active=a
  }
  mixer.update(dt)
  kit.pose(dt,v,air)
 }
 return {root,load,pose,get kit(){return kit},get ready(){return !!model},get motion(){return active?.getClip().name}}
}
function near(x,z,p,r){return x>=p.minX-r&&x<=p.maxX+r&&z>=p.minZ-r&&z<=p.maxZ+r}
export function ground(x,z,y=0){
 const deck=insideLevel(x,z,y)
 if(deck)return deck.height
 if(x>211&&x<252&&z>96&&z<165&&y>floors[0]-.35){
  const level=galleryLevel(y)
  if(level>=0){
   const on=pts=>inside(x,z,pts)||pts.some((p,i)=>Math.hypot(...distEdge(x,z,p,pts[(i+1)%pts.length]))<.025)
   if(on(corridor)||level<4&&links.some(l=>on(l.pts)))return floors[level]
  }
 }
 let base=grade(x,z),h=tierAt(x,z)?.height??.095
 for(let s of steps){
 if(s.lo&&y-base<s.lo)continue
 let dx=x-s.x,dz=z-s.z
 if(Math.abs(dx)>s.hw+s.hd||Math.abs(dz)>s.hw+s.hd)continue
 let u=dx*co(s.a)+dz*si(s.a)
 if(Math.abs(u)<=s.hw&&Math.abs(-dx*si(s.a)+dz*co(s.a))<=s.hd)h=Math.max(h,s.y+(s.slope||0)*u)
 }
 return h+base
}
function push(x,z,poly,r,inner=false){
 let best=Infinity,X=0,Z=0
 for(let i=0;i<poly.length;i++){
 let [a,b]=distEdge(x,z,poly[i],poly[(i+1)%poly.length]),d=a*a+b*b
 if(d<best){best=d;X=a;Z=b}
 }
 let d=Math.sqrt(best),bad=inside(x,z,poly)!==inner
 if(d>.000001&&(bad||d<r)){
 let t=(bad? -r:r)/d-1;return [x+t*X,z+t*Z]
 }
 return [x,z]
}
// Static spatial grid shared by body, headroom and following camera.
const radius=.39, buckets=new Map(), cell=12
let indexed=0
function candidates(x,z){
 if(indexed!==solids.length){
  buckets.clear()
  for(const s of solids){
   for(let a=Math.floor((s.minX-11)/cell);a<=Math.floor((s.maxX+11)/cell);a++){
    for(let b=Math.floor((s.minZ-11)/cell);b<=Math.floor((s.maxZ+11)/cell);b++){
     const key=a*1024+b
     if(!buckets.has(key))buckets.set(key,[])
     buckets.get(key).push(s)
    }
   }
  }
  indexed=solids.length
 }
 return buckets.get(Math.floor(x/cell)*1024+Math.floor(z/cell))||[]
}
export function resolve(x,z,y){
 for(let i=0;i<2;i++){
 for(let s of candidates(x,z)){
 if(s.open||!near(x,z,s,radius)||s.lo>y+1.54||s.hi<y+.01||s.deck&&s.hi<=y+.27||s.riser)continue
 ;[x,z]=push(x,z,s.pts,radius)
 }
 ;[x,z]=push(x,z,boundary,.7,true)
 }
 return [x,z]
}
function freeDistance(pos,dir,limit){
 let end=pos.clone().addScaledVector(dir,limit)
 for(let s of candidates(pos.x,pos.z)){
 if(s.open||s.minX>Math.max(pos.x,end.x)+.2||s.maxX<Math.min(pos.x,end.x)-.2||s.minZ>Math.max(pos.z,end.z)+.2||s.maxZ<Math.min(pos.z,end.z)-.2||s.lo>Math.max(pos.y,end.y)+.15||s.hi<Math.min(pos.y,end.y)-.15)continue
 for(let t=.04;t<limit;t+=.105){
 let x=pos.x+t*dir.x,y=pos.y+t*dir.y,z=pos.z+t*dir.z
 if(y>=s.lo-.16&&y<=s.hi+.11&&near(x,z,s,.01)&&inside(x,z,s.pts)){limit=Math.max(.11,t-.24);break}
 }
 }
 return limit
}
export function makeWalker(scene,camera){
 let av=avatar(),actor=av.root,shadow=new T.Mesh(new T.CircleGeometry(.46,32),new T.MeshBasicMaterial({color:0x364339,transparent:true,opacity:.27,depthWrite:false}))
 shadow.rotation.x=-PI/2;scene.add(actor,shadow)
 const p=actor.position,keys=new Set(),stick={x:0,y:0}
 let turn,tilt,distance,smoothed,vy,air,speed
 let eye=false
 function reset(){
 eye=false
 // Start outside the gate with a straight run through the open vehicle lane.
 p.set(149.1840,.095,40.2299);actor.rotation.y=turn=.52;tilt=-.038;distance=5.45;smoothed=5.45;vy=0;air=false;speed=0;clear()
 }
 function clear(){keys.clear();stick.x=stick.y=0}
 function place(x,y,z,angle,first=false,pitch){
  eye=first
  clear();p.set(x,y,z);turn=actor.rotation.y=angle;tilt=pitch??(eye?.035:.16)
  distance=smoothed=y>3.5?3.3:5.45;vy=speed=0;air=false
  update(0,0)
 }
 function jump(){if(!air){vy=6.15;air=true}}
 function update(dt,t){
 let is=k=>+keys.has(k)
 let ix=is('KeyD')+is('ArrowRight')-is('KeyA')-is('ArrowLeft')+stick.x
 let iz=is('KeyW')+is('ArrowUp')-is('KeyS')-is('ArrowDown')+stick.y
 let mag=Math.hypot(ix,iz),run=is('ShiftLeft')||is('ShiftRight')
 speed=T.MathUtils.lerp(speed,mag?Math.min(1,mag)*(run?10.8:4.65):0,1-Math.exp(-18*dt))
 let dx=mag?(si(turn)*iz-co(turn)*ix)/mag:0,dz=mag?(co(turn)*iz+si(turn)*ix)/mag:0
 if(mag){let a=Math.atan2(dx,dz)-actor.rotation.y;actor.rotation.y+=Math.atan2(si(a),co(a))*(1-Math.exp(-19*dt))}
 let ox=p.x,oz=p.z
 let it=Math.max(1,Math.ceil(speed*dt/.113)),d=dt/it
 for(let k=0;k<it;k++){
 let [x,z]=mag?resolve(p.x+dx*speed*d,p.z+dz*speed*d,p.y):[p.x,p.z]
 let floor=ground(x,z,p.y)
 if(floor>p.y+.27){x=p.x;z=p.z;floor=ground(x,z,p.y)}
 if(air||p.y>floor+.25){
 vy-=18.6*d;p.y+=vy*d;air=true
 if(vy>0)for(let s of candidates(x,z))if(s.lo>grade(x,z)+1.55&&p.y+1.54>s.lo&&p.y<s.lo&&near(x,z,s,0)&&inside(x,z,s.pts)){p.y=s.lo-1.54;vy=0}
 if(p.y<=floor){p.y=floor;air=false;vy=0}
 }else p.y=floor
 p.x=x;p.z=z
 }
 if(!inside(p.x,p.z,boundary)||!Number.isFinite(p.x+p.y+p.z))reset()
 av.pose(dt,Math.hypot(p.x-ox,p.z-oz)/Math.max(dt,.0001),air)
 shadow.position.set(p.x,ground(p.x,p.z,p.y)+.029,p.z)
 let target=p.clone().add(new V(0,1.02,0)),dir=new V(-si(turn)*co(tilt),si(tilt),-co(turn)*co(tilt))
 if(eye){
  camera.position.copy(p).y+=1.48
  camera.lookAt(camera.position.clone().sub(dir))
  actor.visible=shadow.visible=false
  return
 }
 const safe=freeDistance(target,dir,distance)
 smoothed=Math.min(safe,T.MathUtils.lerp(smoothed,safe,1-Math.exp(-9*dt)))
 camera.position.copy(target).addScaledVector(dir,smoothed)
 camera.position.y=Math.max(ground(camera.position.x,camera.position.z,p.y)+.27,camera.position.y)
 camera.lookAt(target)
 actor.visible=av.ready&&smoothed>.66;shadow.visible=av.ready
 }
 reset()
 return {actor,shadow,keys,stick,p,av,reset,clear,jump,update,place,get turn(){return turn},get eye(){return eye},switchEye(){eye=!eye;tilt=eye?.035:.16;update(0,0)},rotate(dx,dy){turn+=dx*.0052;tilt=T.MathUtils.clamp(tilt+dy*.004,eye?-1.26:-.085,1.2)},zoom(d){distance=T.MathUtils.clamp(distance*Math.exp(d*.0011),2.4,10.5)}}
}
