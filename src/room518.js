import * as T from 'three'
import {furnish518,windowFrame518} from './room518-detail'
import {installTV} from './dorm-tv'

// In metres from the corridor door, looking toward the teaching buildings.
// x is positive to the right and d increases along the aisle (local -Z).
const layout={
 half:1.96, divider:6.26, end:8.54, stall:-1.04,
 beds:[2.53,5.07], length:1.9, edge:1, ladder:3.8,
 first:.68, tread:.13, steps:7, rise:.24, hinge:-.59, door:1.18
}
const {half,divider,end,stall,beds,length,edge,ladder,first,tread,steps,rise,hinge,door}=layout
const mattress=rise*steps
const front=-2.2,pi=Math.PI

export function room518(draw,f,y,mid,height){
 installTV(f,front,mid,y)
 const at=(x,d)=>f.P(front-d,mid-x)
 const wall=(x,d,w,l,b,h)=>f.slab(front-d,mid-x,l,w,y+b,h)
 const block=(x,d,w,l,h,b=0)=>f.S(front-d,mid-x,l,w,y+b,y+b+h)
 const [px,pz]=at(0,0)
 const angle=pi/2-f.a
 const group=new T.Scene(),leaf=new T.Group()
 group.background=new T.Color(0xcce4f7) // Sky outside the reflected window.
 group.name='518 宿舍'
 group.rotation.y=angle
 group.position.set(px,f.base+y,pz)
 leaf.name='518 左铰链金属门'
 leaf.position.set(hinge,0,-.074)
 group.add(leaf)
 f.detail(front-4.3,mid,y+1.6,21,()=>{
  furnish518(group,leaf,layout,height)
  return group
 })

 // Join the front to the adjacent rooms and the wall of the stair core.
 for(const [l,r] of [[-.43,mid-.615],[mid+.615,4.41]])
  f.slab(front,(l+r)/2,.2,r-l,y,height)
 for(const side of [-1,1]){
  wall(side*(half+.06),divider/2,.12,divider,0,height)
  block(side*1.66,1.06,.58,.94,2.14)
  for(const d of beds){
   // Clearance at the ladder ends accommodates the walker's 39 cm radius.
   block(side*1.47,d,.94,length-.32,mattress)
   block(side*1.01,d,.04,1.32,.32,mattress)
  }
 }
 wall(0,0,1.25,.2,2.58,height-2.58)
 block(0,0,1.23,.14,.42,2.16)
 block(-1.08,.24,.48,.3,.96) // telephone shelf
 block(-1.61,.36,.42,.4,.63)
 // A single collider follows the actual leaf. Keep the original bounds
 // of the entire swing for the static grid used by both cameras.
 const panel=block(0,.67,1.31,1.31,2.16)
 let opened=0
 const orient=t=>{
  const a=t*t*(3-2*t)*pi/2
  leaf.rotation.y=a
  const c=Math.cos(a),s=Math.sin(a)
  panel.pts=[[0,-.027],[door,-.027],[door,.027],[0,.027]].map(([x,d])=>
   at(hinge+x*c-d*s,.074+x*s+d*c))
 }
 orient(0)
 draw.onWalk((p,dt)=>{
  const dist=p&&Math.abs(p.y-f.base-y)<1.55?Math.hypot(p.x-px,p.z-pz):Infinity
  // Start earlier from inside, where the outer edge swings toward the walker.
  const inside=p&&(p.x-px)*Math.cos(f.a)+(p.z-pz)*Math.sin(f.a)<0
  // Walking back along the left beds gives access to the phone alcove
  // without the door swinging into it. Only trigger from the doorway.
  const x=inside?(p.x-px)*Math.sin(f.a)-(p.z-pz)*Math.cos(f.a):0
  if(!opened&&x<-.26)return
  const start=inside?2.76:1.94
  const next=dist<(inside?1.77:1.08)?1:dist>3.25?0:T.MathUtils.clamp(opened+dt*(dist<start+(opened?.28:0)?4.8:-3),0,1)
  if(next!==opened)orient(opened=next)
 })

 // Solid left pier. Only the right side has a short parapet and a window.
 wall(-1.45,divider,1.02,.14,0,height)
 wall(1.45,divider,1.02,.14,0,1.13)
 wall(1.45,divider,1.02,.14,2.23,height-2.23)
 block(1.45,divider,1.02,.13,1.1,1.13)
 wall(0,divider,1.89,.14,2.62,height-2.62)
 block(.47,divider,.94,.116,2.62)
 block(-.47,divider,.94,.1,.43,2.19)
 // The left leaf is parked behind the right one, leaving the left track open.
 const depth=end-divider,center=divider+depth/2
 wall(half+.06,center,.12,depth,0,height)
 wall(-2.48,center,.12,depth,0,height)
 wall(-2.19,divider,.47,.14,0,height)
 wall(-1.73,center,1.38,.095,0,2.36)
 for(const d of [center-depth/4,center+depth/4]){
  block(stall,d,.085,depth/2,1.23,2.18)
  for(const t of [-1,1])block(stall,d+t*.51,.085,.075,2.18)
 }
 wall(-1.73,end,1.38,.13,0,2.65)
 block(1.64,7.38,.62,1.8,.94)
 block(.93,8.26,.39,.4,.52)
 block(.46,8.29,.39,.34,.34)
 block(.46,end,3,.26,2.62)
 // Keep the facade visible even when the furnishings are culled.
 windowFrame518((x,d,w,l,b,h,c)=>f.B(front-d,mid-x,l,w,y+b,h,c),end)
 // The top bunks are reached along the shared treads only. Keep the floor
 // underneath as the fallback when approaching the frame from the aisle.
 f.zone(16,(u,v,feet)=>{
  const x=mid-v,d=front-u,a=Math.abs(x)
  if(feet<y-.25||feet>=y+height-.04||d<.1||d>end||x>half||x<(d<divider?-half:-2.42))return
  if(a>=first&&Math.abs(d-ladder)<=.32){
   const step=Math.min(steps,1+Math.floor((a-first)/tread))*rise
   if(feet>=y+step-.26)return y+step
  }
  if(a>=edge&&d>=beds[0]-length/2&&d<=beds[1]+length/2&&feet>=y+mattress-.26)return y+mattress
  return y
 },(u,v,h)=>front-u>divider?'博闻楼 · 518 阳台':h>y+.01?'博闻楼 · 518 床梯与上铺':'博闻楼 · 518 宿舍')
 const eye={eye:true}
 f.stop('dorm-door','博闻楼 · 五楼走廊','走近 518，金属门向左内开',.64,mid,y,-pi/2,{...eye,minor:true,tilt:-.07})
 f.stop('dorm','博闻楼 · 五楼 518 宿舍','两侧共八个床位，从左侧推拉门走到阳台',front-.73,mid,y,-pi/2+.084,{...eye,tilt:.105})
 f.stop('dorm-balcony','518 · 阳台','左侧两间卫浴，右侧双盆洗手台',front-6.86,mid+.45,y,-pi/2-1.19,{...eye,tilt:.19})
 f.stop('window','五楼看教学区','从 518 阳台望向两栋教学楼之间的天文台',front-7.62,mid-.46,y,-pi/2,{...eye,tilt:-.018})
}
