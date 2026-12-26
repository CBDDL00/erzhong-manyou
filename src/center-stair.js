import {schoolClock} from './school-clock'
import {floors,streetRise,wingOffset} from './links'
import {switchbacks} from './stairwells'

// Local v increases out towards the dorms. Rotate the stair frame so both
// flights and their half-landing sit beyond the full width of the veranda.
import {bay,towerHalf} from './long-plan'
export const pitHalf=2.115, pitStart=.72, pitEnd=13.91
export function centralStair(draw,origin,h,n,d){
 const pi=Math.PI, frame=draw.room(...origin.P(bay,0),origin.a+pi)
 const {B,S,M,slab,stop,tag,zone,lamp}=frame
 const bottom=.095-streetRise,front=7.84,back=13.84
 const deck=k=>k===0?bottom:k<=n?floors[k-1]-streetRise:floors[n-1]+h-streetRise
 const label=k=>!k?'车库':k===n?'顶层':(k+1)+'F'
 const stairs=switchbacks(frame,[0],0,0,h,n+1,true,{
  front:-front,turn:-11.86,back:-back,deck,label
 })
 stairs.render()
 const porcelain=0xefeee7,slate=0x717e89,base=h*n+wingOffset(true),cap=deck(n)+h-.28
 // A covered B1 passage under the ground floor, open into the parking aisle.
 const mid=(front+pitStart)/2,len=front-pitStart
 B(0,-mid,4.36,len+.055,bottom-.185,.183,0xabb5b4)
 S(0,-mid,4.36,len,bottom-.186,bottom-.003).deck=true
 for(const t of [-1,1]){
  slab(t*pitHalf,-mid,.15,len+.16,bottom-.1,.13-bottom,0xcbd1cb)
  M(t*2.03,-mid,.035,len,bottom+.65,.128,0xd1a53b)
  slab(t*pitHalf,-(d+front)/2,.15,front-d+.2,0,cap,porcelain)
  M(t*1.956,-mid,.093,len,bottom+.98,.065,slate)
 }
 for(const v of [2.18,4.77])lamp(0,-v,-.025,1.77,.24)
 tag(0,-1.337,-.292,2.09,.29,pi,'B1   地下车库  ↑','#2f5657','#ffffff')
 B(0,-1.31,2.1,.045,-.45,.319,0x31595e)
 for(let k=2;k<=n;k++){
  const y=deck(k)
  B(0,-(d+front)/2,4.09,front-d+.02,y-.24,.24,0xe1dcd2)
  S(0,-(d+front)/2,4.09,front-d+.02,y-.24,y).deck=true
 }
 // One envelope for the projecting stair, return windows and the clock.
 // The clock is mounted directly on the outside of the half-landing wall.
 const half=towerHalf,face=back+.38,depth=face-d,center=-(d+face)/2
 const width=2*half,side=half-2.19
 B(0,center,4.38,depth,cap,base+.51-cap,porcelain)
 for(let t of [-1,1]){
  slab(t*(half-side/2),center,side,depth,0,base+.51,porcelain)
  B(t*(half-.065),center,.13,depth,base+.65,.23,porcelain)
  B(0,center+t*(depth/2-.06),width-.258,.13,base+.65,.23,porcelain)
  for(let k=1;k<=n;k++)B(t*(half+.006),center,.025,depth,deck(k)-.14,.039,0xc8cfcd)
 }
 slab(0,-face+.12,4.38,.24,0,cap,porcelain)
 S(0,center,width,depth,cap,base+.51)
 B(0,center,width+.16,depth+.15,base+.51,.136,0xdddeda)
 B(0,center,width-.17,depth-.16,base+.649,.035,slate)
 schoolClock(draw,origin,frame,bay,face,half,base,deck,n)
 zone(15,(p,q,y)=>{
  const v=-q
  if(Math.abs(p)>2.04||v<pitStart-.1||v>back)return
  if(v>=front)return stairs.surface(p,q,y)
  if(y<-.46)return bottom
  if(v>=d-.02)for(let k=n;k>=1;k--)if(deck(k)<=y+.26)return deck(k)
 },(p,q,y)=>y<=bottom+.025?'临街教学楼 · 地下车库通道':'临街教学楼 · 大钟下的楼梯')
 stop('long-stairs','临街教学楼 · 大钟下的楼梯','钟在这座楼梯间正面。面向宿舍，左边上楼，右边下车库',-1.02,-5.64,deck(1),pi,{eye:true,minor:true,tilt:.073,stair:'中间'})
 stop('down-garage','中间楼梯 · 下车库','向前下半层，在平台向左折返，下到车库',1.02,-5.64,deck(1),pi,{eye:true,tilt:.27})
 stop('garage-stairs','地下车库 · 回教学楼','沿通道走到尽头，左边上楼到二楼外廊',-1.02,3.8,bottom,pi,{eye:true,tilt:.04})
 frame.finish()
}
