import {floors} from './links'
import {drop} from './lower-road'
import {switchbacks} from './stairwells'

const pi=Math.PI,tile=0xeeeae1,trim=0xe1e4df,ink=0x344f5a,teal='#286261'
const west=-21.75,east=18.15,span=(east-west)/3,aisle=1.85,inset=2.18
const centre=i=>west+(i+.5)*span
const floorNames=['','一楼','二楼','三楼','四楼','五楼']
// One core, including the flight below the first floor. The garage uses
// the same footprint so its ground plane never hides a half-landing.
export const labStair={x:22.12,half:2.04,front:.13,turn:-3.89,back:-5.89}
export const inLabStair=(u,v)=>Math.abs(u-labStair.x)<=labStair.half&&v>=labStair.back&&v<=labStair.front

// Both rows face inwards. The courtyard row uses a half-turn, so its
// doors fold into the room and its window reflections face the garden.
function row(f,side,w,d,k,y,clear,classroom){
 const {B,M,S,door,tag,slab,glass}=f
 const head=k===1?2.16:2.46,sill=.92,top=clear-.47
 const v=-aisle,depth=d-aisle,mid=-(d+aisle)/2
 for(let i=0;i<3;i++){
  const x=side*centre(i),l=x-span/2,r=x+span/2
  const width=span-2*inset-1.84,number=k*100+2*i+(side>0?1:2)
  slab(l,mid,.154,depth,y,clear,tile)
  if(i===(side>0?2:0))slab(r,mid,.154,depth,y,clear,tile)
  for(const hand of [-1,1]){
   const end=x+hand*(span/2-inset)
   slab(x+hand*(span/2-(inset-.92)/2),v,inset-.92,.19,y,head,trim)
   door(end,v,y,1.84,head)
   tag(end,v+.137,y+(head+clear)/2,1.64,.318,0,'实验教室  '+number,teal,'#fffdf5')
  }
  slab(x,v,width,.19,y,sill,trim)
  slab(x,v,span,.19,y+head,clear-head+.012,tile)
  S(x,v,width,.168,y+sill,y+head)
  B(x,v,width,.237,y+sill-.048,.085,ink)
  B(x,v,width,.124,y+head-.34,.063,ink)
  B(x,v,width,.166,y+head-.055,.072,ink)
  for(let j=0;j<=8;j++)B(x+width*(j/8-.5),v,.063,.141,y+sill,head-sill,ink)
  M(x,v+.106,width,.068,y+.017,.131,0x647c7c)
  classroom(f,l,r,v,d,y,true,k+i,clear)
 }
 // Continuous external wall with inset windows, including the lower
 // floor over the car park. No balcony or outer column aisle.
 function windows(l,r,bays){
  const x=(l+r)/2,len=r-l,pitch=len/bays
  slab(x,-d+.062,len,.245,y,sill,tile)
  slab(x,-d+.062,len,.245,y+top,clear-top+.015,tile)
  S(x,-d,len,.192,y+sill,y+top)
  glass(x,-d-.025,len-.205,y+sill,top-sill)
  B(x,-d-.062,len,.11,y+top-.398,.066,ink)
  B(x,-d-.037,len,.393,y+sill-.057,.096,trim)
  B(x,-d-.126,len,.482,y+clear-.081,.176,trim)
  for(let i=0;i<=bays;i++){
   const u=l+i*pitch
   B(u,-d,.38,.406,y,clear,tile)
   if(i===bays)break
   for(let j=1;j<5;j++)B(u+j*pitch/5,-d-.047,.061,.119,y+sill,top-sill,ink)
   if(i%3===1){
    B(u,-d-.36,.82,.64,y+1.39,.602,0xe2e3de)
    B(u,-d-.691,.631,.057,y+1.481,.411,0x909b9f)
   }
  }
 }
 const l=side>0?west:-east,r=side>0?east:-west
 windows(l,r,9)
 // The yellow hoods and the narrow stair bay are on the far east end.
 slab(side*(w+east)/2,-d+.06,w-east,.245,y,clear,tile)
 // At the courtyard corner the window line continues down to 1F.
 // Entry is through the west end of the central corridor only.
 if(side>0)windows(-w,west,1)
 else windows(-west,w,1)
}

// The central passage opens directly onto the red link. Its west lobby
// replaces the former return stair, including the opening in each slab.
function corridor(f,w,d,k,y,clear){
 const {B,M,slab,lamp,tag}=f
 const entrance=-w+.127,opening=2.4,head=k===1?2.19:2.69
 for(const t of [-1,1]){
  slab(entrance,t*(d+opening/2)/2,.26,d-opening/2,y,clear,tile)
  B(entrance,t*opening/2,.32,.09,y,head,ink)
  M((west+east)/2,t*(aisle-.236),east-west,.081,y+.003,.009,0x506f71)
  M((west+east)/2,t*(aisle-.34),east-west,.028,y+.003,.008,0x9d865d)
  lamp(-23.52,t*5.41,y+clear,1.15,.226)
 }
 slab(entrance,0,.26,opening,y+head,clear-head+.01,tile)
 B(entrance,0,.35,opening+.08,y+head-.064,.09,ink)
 B(entrance,0,.67,opening,y-.002,.013,0xa0aaa8)
 tag(entrance+.152,0,y+head+.243,2.01,.329,-pi/2,'红顶连廊',teal,'#ffffff')
 if(k===1)tag(entrance-.154,0,y+head+.245,1.57,.324,pi/2,'实 验 楼',teal,'#fff8da')
 slab(w-.13,0,.26,d*2,y,clear,tile)
 for(let j=0;j<11;j++)lamp(-21.77+j*4.09,0,y+clear,1.79,.248)
 // Perpendicular signage is visible from the whole corridor.
 const end=labStair.x-labStair.half-.15
 B(end-.048,-1.14,.091,1.85,y+1.18,.61,0x286261)
 tag(end-.101,-1.14,y+1.491,1.75,.42,pi/2,'楼 梯   →',null,'#ffffff')
 lamp(21.67,4.44,y+clear,1.69,.236)
 // Glass-fronted equipment cupboards against the end wall opposite the stairs.
 for(let i=0;i<4;i++){
  const v=2.66+i*1.48
  f.solid(w-.57,v,.61,1.43,y,2.08,0x7a979a)
  M(w-.91,v,.081,1.32,y+.818,1.186,0x46616b)
  M(w-.971,v,.044,.043,y+.103,1.928,0xd2ddd8)
  for(const t of [-1,1])M(w-.97,v+t*.069,.044,.043,y+.523,.205,ink)
 }
}

export function laboratory(draw,origin,w,d,h,n,a,classroom){
 const f=draw.room(origin.x,origin.z,a),garden=draw.room(origin.x,origin.z,a+pi)
 const {B,S,stop}=f
 const deck=k=>k<2?.095+(k-1)*drop:floors[k-2]
 const stairs=switchbacks(f,[labStair.x],w+.21,d+.42,h,n+1,false,{
  ...labStair,deck,label:k=>k?k+'F':'B1'
 })
 f.zone(w+3,(u,v,y)=>{
  if(Math.abs(u)>w+.21||Math.abs(v)>d+.42)return
  const step=stairs.surface(u,v,y)
  if(step!==undefined)return step
  for(let k=n;k>0;k--)if(y>=deck(k)-.24)return deck(k)
  return deck(0)
 },(u,v,y)=>{
  if(inLabStair(u,v))return '实验楼 · 东侧楼梯'
  const k=y<deck(2)?1:floors.indexOf(y)+2
  return '实验楼 · '+floorNames[k]+(u>west&&u<east&&Math.abs(v)>aisle?'实验教室':'大走廊')
 })
 stairs.render()
 // The first plate also serves as the garage ceiling. Using the same
 // cut-out on all five levels leaves the B1 flight clear to walk through.
 for(let k=1;k<=n;k++){
  const y=deck(k),clear=deck(k+1)-y-.249
  stairs.plates(k)
  row(f,1,w,d,k,y,clear,classroom)
  row(garden,-1,w,d,k,y,clear,classroom)
  corridor(f,w,d,k,y,clear)
 }
 B(0,0,2*w,2*d,deck(n+1)-.249,.19,tile)
 S(0,0,2*w,2*d,deck(n+1)-.249,deck(n+1)+.52)
 const door=centre(1)+span/2-inset,mid=-(d+aisle)/2
 stop('lab-ground','实验楼 · 一楼大走廊','中间走廊两侧都是实验教室，走到东端可以上下楼',-21.23,-.13,deck(1),pi/2-.045,{eye:true,tilt:.042,minor:true})
 stop('lab-first','实验楼 · 一楼实验教室','沿两排实验台间的通道走到讲台，两扇门都通向内走廊',door,mid,deck(1),-pi/2,{eye:true,tilt:.111})
 stop('lab-first-door','实验楼 · 一楼教室门口','站在内走廊，前后两侧都能进实验教室',door,.95,deck(1),pi,{eye:true,tilt:.057,minor:true})
 stop('lab-link','实验楼 · 二楼内廊','沿内廊直走能进红顶连廊，左右都有实验教室',16.91,.33,deck(2),-pi/2-.045,{eye:true,tilt:.048})
 stop('lab','实验楼 · 二楼实验教室','从实验台间走到内走廊，西端平接红顶连廊',door,mid,deck(2),-pi/2,{eye:true,tilt:.088,floor:2})
 stop('lab-east','实验楼 · 东侧楼梯','左边上楼，右边下到地下杂物间',labStair.x-1.02,labStair.front+2.2,deck(1),pi,{minor:true,eye:true,tilt:.073,stair:'东侧'})
 stop('lab-down','实验楼 · 通往地下室','下楼后右转，沿过道绕到楼梯背面就是杂物间',labStair.x+1.02,labStair.front+2.2,deck(1),pi,{eye:true,tilt:.35})
 f.finish()
 garden.finish()
}
