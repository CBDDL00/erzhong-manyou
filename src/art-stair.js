import * as T from 'three'
import {landingGate} from './art-gate'

// Local polar coordinates around the blue tiled core. A single helix
// terminates at 2F. The disk above is a canopy, not another landing.
const rad=Math.PI/180
export const spiral={x:157.53,z:165.16,core:1.066,rim:2.735,entry:316,exit:115,risers:22,
 ground:.095,deck:3.7,front:168.26,opening:1.19}
const {x,z,core,rim,entry,exit,risers,ground,deck,front,opening}=spiral
const point=(t,r)=>[x+r*Math.cos(t*rad),z+r*Math.sin(t*rad)]
const walkR=1.859,pitch=(entry-exit)/risers,rise=(deck-ground)/risers
export const spiralPoint=(step,r=walkR)=>point(entry-pitch*step,r)
const tile=0xf3eee0,coping=0xd0ccbd
const turn=(x,z)=>Math.atan2(x,z)
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// The wall follows the pitch continuously while each tread stays flat.
// A closed swept cross-section keeps the soffit and coping visible from below.
function ribbon(draw,inner,outer,low,high,paint){
 const positions=[]
 const quad=(a,b,c,d)=>positions.push(...a,...d,...c,...a,...c,...b)
 const section=t=>{
  const angle=entry-(entry-exit)*t,y=ground+(deck-ground)*t
  const vertex=(r,h)=>{
   const [px,pz]=point(angle,r)
   return [px,y+h,pz]
  }
  return [vertex(inner,low),vertex(outer,low),vertex(outer,high),vertex(inner,high)]
 }
 let a=section(0)
 quad(a[3],a[2],a[1],a[0])
 for(let i=1;i<=risers*4;i++){
  const b=section(i/(risers*4))
  for(let j=0;j<4;j++){
   const k=(j+1)%4
   quad(a[j],a[k],b[k],b[j])
  }
  a=b
 }
 quad(...a)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(positions.length/3*2),2))
 g.computeVertexNormals()
 draw.mergePaint(g,paint)
}
export function artStair(draw,f){
 const {tube,poly,line,obstacle,inside,frame}=draw
 const circle=(r)=>sample(48,t=>point(360*t,r)).slice(0,-1)
 tube(x,z,core,0,6.91,0x3078ac,true)
 obstacle(circle(core),0,6.99)
 tube(x,z,core+.035,.074,.175,0x366384,true)
 for(let i=1;i<7;i++)tube(x,z,core+.004,i*.981,.009,0x5389af,true,false)
 for(let i=0;i<24;i++){
  const t=i*15,[px,pz]=point(t,core+.001)
  draw.box(px,pz,.009,.013,.177,6.627,0x4b83ad,t*rad,false)
 }
 // A projecting circular shade with a shallow top lip and radial ribs.
 tube(x,z,2.887,6.776,.246,0xf0efea,true)
 tube(x,z,2.937,7.021,.16,0xe8e6dd,true)
 tube(x,z,2.781,7.181,.02,0x777d80,true)
 obstacle(circle(2.91),6.767,7.2)
 for(let t=0;t<360;t+=30)line(point(t,core-.02),point(t,2.87),.183,6.559,.224,0xeae8dd)
 for(let i=0;i<risers;i++){
  const h=ground+(i+1)*rise
  const outer=sample(4,t=>spiralPoint(i+t,rim-.065))
  const inner=sample(4,t=>spiralPoint(i+1-t,core-.031))
  const tread=[...outer,...inner]
  poly(tread,h-.254,.254,i%2?0xcac6b8:0xc7c4b7)
  obstacle(tread,h-.254,h).riser=true
  line(spiralPoint(i+.064,core+.044),spiralPoint(i+.064,rim-.157),.039,h,.005,0x87847b,false)
  // The barrier only stops a walker standing at the same elevation.
  const k=frame(outer[0],outer[4])
  k.S(0,0,k.w+.032,.154,h-.359,h+1.014)
 }
 ribbon(draw,rim-.159,rim,-.222,1.072,tile)
 ribbon(draw,rim-.173,rim+.014,1.071,1.122,coping)
 // Flat fan-shaped landing opens through the parapet of the north gallery.
 const r=core-.019,left=[x-opening,front+.084],right=[x+opening,front+.084]
 const landing=[...sample(10,t=>point(exit-50*t,r)),point(65,rim),right,left,point(exit,rim)]
 poly(landing,deck-.26,.26,0xcdc9bf)
 obstacle(landing,deck-.26,deck).deck=true
 function guard(p,q){
  const {B,S,w}=frame(p,q)
  B(0,0,w+.017,.153,deck-.25,1.326,tile)
  B(0,0,w+.023,.179,deck+1.071,.051,coping)
  S(0,0,w,.149,deck-.234,deck+1.13)
 }
 guard(point(exit,rim-.075),left)
 guard(right,point(65,rim-.076))
 guard(point(65,rim-.076),point(65,core))
 landingGate(draw,f,spiral)
 // Track the same angular boundaries as the rendered stone. Someone
 // underneath the high part of the spiral stays on the paved forecourt.
 f.zone(5,(u,v,y)=>{
  if(y>=deck-.264&&inside(x+u,z+v,landing))return deck
  const r=Math.hypot(u,v),theta=(Math.atan2(v,u)/rad+360)%360
  if(r<core-.04||r>rim||theta>entry||theta<exit)return
  const n=Math.min(risers,Math.floor((entry-theta)/pitch)+1)
  const h=ground+n*rise
  if(y>=h-.268)return h
 },(u,v,h)=>h>=deck-.01?'艺术楼 · 二楼平台':'艺术楼 · 旋转楼梯')
 const [u,v]=spiralPoint(0),a=entry*rad
 const dir=turn(Math.sin(a),-Math.cos(a))
 f.stop('art-stairs','艺术楼 · 旋梯入口','蓝色圆柱在左手边，沿台阶绕上二楼',u-x-.604*Math.sin(dir),v-z-.604*Math.cos(dir),ground,dir,{eye:true,tilt:.186,minor:true})
 f.stop('art-return','艺术楼 · 下旋梯','沿白色矮墙向右转，下到体育楼前',0,2.389,deck,-2.52,{eye:true,tilt:.45,minor:true})
}
