import {honourBoards} from './north-garden'
import {dormSlope} from './dorm-slope'
import {floors,streetRise,wingOffset,verandaHeight} from './links'
import {gardenAccess,openingInHedge} from './street-garden'
import {bay,throat,towerHalf,sideStair,toiletLine,wings,outsideSteps,photoDoor,eastOffice,endWashrooms,washWidth,washEntry,washroom} from './long-plan'
import {centralStair} from './center-stair'
import {switchbacks} from './stairwells'
import {laboratory} from './laboratory'
const pi=Math.PI, tile=0xedece5, porcelain=0xf7f6f2, blue=0x416c9c, ink=0x304852, alloy=0xa9b8ba, green=0x336451
const wingIDs={J2:'博学楼 1 号',J3:'博学楼 2 号',J4:'博学楼 3 号',J5:'博学楼 4 号'}

// Tiled ground floors meet the first riser at the same height.
function groundSlab(f,id,w,d,h,name,flight){
 const {B,M,stop}=f
 const D=Math.max(d+.42,7.4),W=w+.21
 B(0,0,W*2,D*2,-.062,.15,0xc5c6bd,false)
 M(0,0,W*2-.05,D*2-.05,.086,.009,0xd4d2c7)
 for(const s of [-1,1]){
  B(0,s*(D-.197),2*W,.36,.089,.008,0x879699,false)
  B(0,s*(D-.48),2*W,.052,.089,.008,0x859293,false)
  B(s*(W-.15),0,.252,2*D-.76,.089,.008,0x939e9c,false)
  for(let u=-11.6;u<16;u+=6){
   M(u,s*3.04,1.66,.23,h-.309,.054,0x848989)
   M(u,s*3.04,1.54,.162,h-.318,.028,0xf7f0d8,0,true)
  }
 }
 for(let u=-17.6;u<=17;u+=6){
  M(u,0,.038,2*D-.97,.095,.002,0x9da6a3)
 }
 const desc=id==='J2'?'西端有室内楼梯，沿柱廊往东到红顶连廊':'外端有室内楼梯，沿柱廊走到中间可去庭院旋梯'
 stop(flight+'-ground',name+' · 架空层',desc,-14.73,3.61,.095,pi/2+.182,{eye:true,tilt:.148,minor:id!=='J2'})
}

// The 00:14 book cubbies are beside garden planting, separate from
// the boards on the second-floor link. The precise bay is approximate.
function reportBoard(f,height){
 const {slab,B,M,tag,stop,S}=f
 const x=9.36,v=5.735
 slab(x,v,5.38,.172,.095,height-.34,tile)
 B(x,v-.11,4.94,.116,1.074,1.49,0x432e29)
 B(x,v-.18,4.81,.049,1.128,1.384,0x9f2435)
 tag(x,v-.219,2.361,4.29,.287,pi,'综 合 素 质 报 告',null,'#ffdc84')
 for(let j=-6;j<=6;j++){
  M(x+j*.37,v-.209,.014,.013,1.185,1.036,0xe9c28e)
  if(j===6)break
  for(let i=0;i<21;i++){
   const w=.286+.032*Math.cos(i*7+j)
   M(x+(j+.5)*.37,v-.211,w,.01,1.227+i*.045,.016,0xdc8361)
  }
 }
 const oak=0xb88c6b
 S(x,v-.292,5.28,.438,.095,1.062)
 B(x,v-.127,5.265,.085,.095,.942,0x8b654d)
 for(let i=0;i<=4;i++)M(x,v-.331,5.286,.461,.116+i*.226,.026,oak)
 for(let j=0;j<=13;j++){
  const u=x+(j-6.5)*.404
  M(u,v-.331,.029,.455,.131,.931,oak)
  if(j===13)break
  for(let i=0;i<4;i++){
   const n=(j*17+i*7)%5
   if(!n)continue
   for(let k=0;k<n;k++)M(u+.2,v-.343,.272,.324,.143+i*.226+.019*k,.018,[0xe2d1ae,0x526878,0xb85b52,0xf2eadf][(j+i+k)%4],.091*Math.cos(k+j))
  }
 }
 stop('book-shelf','架空层 · 红榜与书格','木格柜在一楼花园边，二楼连廊另有两排红榜',x-1.18,2.18,.095,.337,{eye:true,tilt:.069})
}

// From the outer end toward J7: washroom, the one return stair, four
// classrooms. Keep the cross passage from the two yellow links open.
function wingPlan(w,bridge){
 const side=bridge?-1:1,outer=w-(bridge?1.95:.34),wash=outer-washWidth
 const half=2.04,stair=wash-.083-.15-half
 const classroomEdge=stair-half-.15-.075,red=w-.335
 const start=side<0?-classroomEdge:-red,end=side<0?red:classroomEdge
 const at=i=>start+(end-start)*i/4
 const rooms=Array.from({length:4},(_,i)=>[at(i),at(i+1)])
 const number=i=>side<0?i+1:4-i
 return {side,outer,wash,half,stair:side*stair,rooms,number}
}

// The long wall on the street, the bypass at the stair and the walkable
// part of each floor are all derived from the same longitudinal section.
export function teachingWing(draw,origin,id,w,d,h,n,a){
 if(id==='J6')return laboratory(draw,origin,w,d,h,n,a,classroom)
 const f=draw.room(origin.x,origin.z,a)
 const {B,S,P,M,slab,solid,tag,stop,lamp,door}=f
 const long=id==='J5',bridge=id==='J2'||id==='J3'
 const wall=d-2.87, mid=(wall-d)/2, name=wingIDs[id]
 const plan=long?null:wingPlan(w,bridge)
 const centres=long?[-sideStair,sideStair]:[plan.stair]
 const groups=long?wings.flatMap(row=>row.slice(1).map((r,i)=>[row[i],r])):plan.rooms
 const offset=wingOffset(long)
 const deck=k=>long?(floors[k]??floors[n-1]+h)-streetRise:k?h*k+offset+.063:.095
 const label=k=>long?(k===n-1?'顶层':(k+2)+'F'):(k+1)+'F'
 const stairs=switchbacks(f,centres,w,d,h,n,long,{deck,label,half:plan?.half}),stairY=stairs.deck
 const flight=long?'long':id.toLowerCase()
 if(!long)groundSlab(f,id,w,d,h+offset,name,flight)
 if(id==='J2'){
  reportBoard(f,h+offset)
  honourBoards(draw,f)
 }
 function schoolLevel(u,v,y){
  if(u< -(bridge?w+1.04:w+.03)||u>w+.03||Math.abs(v)>d+.06)return
  const step=stairs.surface(u,v,y)
  if(step!==undefined)return step
  for(let k=n-1;k>0;k--)if(y>=stairY(k)-.24){
   if(bridge&&u<-24.65&&v< -d)return
   return stairY(k)
  }
  if(!long)return stairY(0)
 }
 f.zone(w+3,schoolLevel,(u,v,y)=>{
  const j=centres.findIndex(c=>Math.abs(c-u)<2.27&&v<1.53&&v> -5.06)
  if(j>=0)return name+' · '+(centres[j]<0?'西侧':'东侧')+'楼梯'
  if(long&&Math.abs(u)>=toiletLine&&v<wall)return '临街教学楼 · '+(u<0?'西侧':'东侧')+'卫生间'
  if(!long&&y<.33)return name+' · 架空层'
  const k=Math.round((y-.063-offset)/h)
  if(plan&&v<wall){
   const outward=u*plan.side
   if(outward>=plan.wash&&outward<plan.outer)return name+' · '+(k+1)+' 层卫生间'
   const i=groups.findIndex(([l,r])=>u>l&&u<r)
   if(i>=0)return name+' · '+((k+1)*100+plan.number(i))+' 教室'
  }
  return name+' · '+(long&&k===n-1?'顶层':(k+(long?2:1))+' 层')
 })
 stairs.render()
 for(let k=1;k<n;k++){
  const y=stairY(k),toRed=long&&k<n-1
  stairs.plates(k)
  if(k===n-1)B(0,0,2*w,2*d,y+h-.32,.105,0xe7e8e4)
  if(k===n-1)S(0,0,2*w,2*d,y+h-.32,y+h+.52)
  // Do not leave a false ceiling across the next flight.
  for(const t of [-1,1]){
   const x=t*(w-.13)
   if(t<0&&bridge){
    const v=id==='J2'?3.32:-3.65
    for(const [l,r] of [[-d,v-1.59],[v+1.59,d]]){
     slab(-25.35,(l+r)/2,1.19,r-l,y-.23,h,blue)
    }
    slab(-25.35,v,1.19,3.18,y+2.75,h-2.98,blue)
    B(-25.48,v,1.28,3.12,y-.196,.196,0xbfc8cc)
    tag(-26.01,v,y+3.12,2.61,.49,pi/2,name,null,'#f7f1d3')
   }else if((bridge&&t>0)||(id==='J4'&&t<0)){
    const entry=d-1.44
    slab(x,-1.335,.26,entry-1.23+d,y-.02,h,porcelain)
    slab(x,d-.105,.26,.21,y-.02,h,porcelain)
    slab(x,entry,.26,2.46,y+2.79,h-2.8,porcelain)
    tag(x-t*.14,entry,y+3.06,1.96,.37,t*pi/2,'中央连廊  ↑','#31615e','#ffffff')
   }else slab(x,0,.26,2*d,y-.02,h,porcelain)
  }
  // Open the red gallery at the north return and the new stair at the
  // street return. The sill, panes and their colliders use the same spans.
  for(const [l,r] of toRed?[[-w,bay-throat],[bay+throat,w]]:[[-w,w]]){
   const x=(l+r)/2,len=r-l
   slab(x,-d+.08,len,.21,y-.03,1.03,porcelain)
   S(x,-d,len,.15,y+.91,y+3)
   f.glass(x,-d-.012,len-.13,y+1,1.94)
   B(x,-d-.1,len,.47,y-.22,.35,0xe5e9ea)
   B(x,-d-.06,len,.09,y+2.56,.075,ink)
   B(x,-d-.12,len,.44,y+.93,.096,porcelain)
  }
  slab(0,-d+.08,2*w,.21,y+2.94,.94,porcelain)
  if(toRed){
   B(bay,-d,2*throat,.55,y-.22,.214,0xc0c9c7)
   tag(bay,-d+.203,y+3.18,2.04,.35,0,'中央连廊  ↑','#31615e','#ffffff')
  }
  // Leave a full opening off the No. 3 wing's first corridor bay.
  const parapets=long?[[-w,bay-2.04],[bay+2.04,w]]:id==='J4'?[[-w,-24.55],[-21.46,w]]:[[-w,w]]
  for(const [l,r] of parapets){
   slab((l+r)/2,d-.04,r-l,.245,y-.05,.98,porcelain)
   B((l+r)/2,d,r-l,.095,y+1.09,.08,alloy)
  }
  B(0,d,2*w,.73,y+h-.55,.42,tile)
  const m=long?29:13,pitch=2*w/m
  for(let j=0;j<=m;j++){
   const u=-w+j*pitch
   const inDoor=x=>toRed&&Math.abs(x-bay)<throat+.42
   if(!inDoor(u))B(u,-d,.52,.4,y,3.79,tile)
   if(!long||Math.abs(u-bay)>2.26)B(u,d-.14,.305,.61,y,3.78,tile)
   if(j===m)break
   for(let q=1;q<=3;q++)if(!inDoor(u+q*pitch/4))B(u+q*pitch/4,-d-.037,.06,.105,y+1,1.95,ink,false)
   const stairMouth=id==='J4'&&j===0
   if(!stairMouth&&(!long||Math.abs(u+pitch/2-bay)>2.12))B(u+pitch/2,d,.051,.06,y+.87,.27,alloy,false)
   if(j%2===1&&j<m-1&&!inDoor(u))for(const s of [-1,1]){
    B(u,-d-.38,.83,.66,y+1.68+s*.49,.67,0xdadcdc)
    B(u,-d-.73,.65,.059,y+1.78+s*.49,.44,0x879aa1,false)
   }
   if(long&&u>12&&u<45){
    B(u+pitch/2,d+.171,pitch-.3,.296,y+.72,.226,porcelain)
    for(let i=1;i<=7;i++){
     const [x,z]=P(u+i*pitch/8,d+.284),t=i*2.4+j+k*3
     draw.add(draw.orbG,x,y+.948,z,.33,.12+.046*Math.cos(t),.21,Math.sin(t)>0?0x728d43:0x53743d,t,0,0,false)
     if(Math.cos(t)>.04)draw.add(draw.orbG,x,y+.763,z+.103,.087,.224+.11*Math.cos(t),.095,0x608240,t,0,.21,false)
    }
   }
   if(!long&&!stairMouth&&j%2===0){
    B(u+pitch/2,d+.22,3,.45,y+.56,.33,tile)
    for(let i=-2;i<=2;i++)draw.add(draw.orbG,P(u+pitch/2+i*.52,d+.42)[0],y+.96,P(u+pitch/2+i*.52,d+.42)[1],.44,.28+.1*Math.cos(i+k),.24,[0x547738,0x678747,0x82a755][(i+2+j)%3],a,0,0,false)
   }
   if(j%2===0)lamp(u+1,wall+1.38,y+3.56)
  }
  if(id==='J4')tag(-23,d-.39,y+3.09,2.06,.36,pi,'庭院旋梯  ↓','#31615e','#ffffff')
  if(long)endWashrooms(f,y,wall,d,h-.25,false)
  else{
   washroom(f,y,wall,d,h-.25,plan.side,plan.wash,true)
   // Align the stair opening with the doors on either side. The flight
   // itself is set back behind a full-width, walkable landing.
   const clear=2*(plan.half+.15)
   B(plan.stair,wall,clear,.202,y+2.63,h-2.87,porcelain)
   B(plan.stair,wall,clear,.249,y+2.61,.074,alloy)
   tag(plan.stair,wall+.134,y+2.97,1.64,.36,0,(k+1)+'F  ·  楼梯','#315764','#ffffff')
  }
  for(const [i,[l,r]] of groups.entries()){
   const width=r-l,u=(r+l)/2
   if(long&&width<7){
    slab(u<bay?r:l,mid,.15,d+wall,y,h-.25)
    for(const t of [-1,1])slab(u+t*(width/4+.77),wall,width/2-1.54,.19,y,h-.19,tile)
    slab(u,wall,3.08,.19,y+2.55,h-2.74,tile)
    door(u,wall,y,3.08,2.55)
    staffRoom(f,u,mid,y)
    if(k===1)tag(u,wall+.108,y+2.94,1.55,.42,0,'办公室','#376383','#ffffff')
    continue
   }
   const windows=width-5.5
   slab(l,mid,.15,d+wall,y,h-.25)
   if(!groups[i+1]||groups[i+1][0]!==r)slab(r,mid,.15,d+wall,y,h-.25)
   for(const t of [-1,1]){
    slab(u+t*(width/2-.44),wall,.88,.18,y,h-.2)
    door(u+t*(width/2-1.82),wall,y,1.88,2.61)
   }
   slab(u,wall,windows,.18,y,1.02)
   S(u,wall,windows,.15,y+1,y+2.7)
   slab(u,wall,width,.19,y+2.63,1.06)
   B(u,wall,windows,.12,y+2.26,.069,ink)
   for(let j=-3;j<=3;j++)B(u+j*windows/6,wall,.084,.15,y+1,1.67,ink)
   B(u,wall+.081,windows,.16,y+.91,.109,0x758786)
   if(plan){
    const room=(k+1)*100+plan.number(i)
    for(const x of [l+1.82,r-1.82])tag(x,wall+.123,y+2.989,1.54,.359,0,'教室  '+room,'#21645c','#ffffff')
   }else if(k===1)tag(l+1.82,wall+.11,y+3.01,1.74,.42,0,'教　室','#21645c','#ffffff')
   classroom(f,l,r,wall,d,y,false,k+i,3.6)
  }
  if(bridge){
   const v=id==='J2'?3.32:-3.65
   // Prevent stepping off the tiny overlap between the two survey polygons.
   const lip=draw.frame(P(-25.96,v),P(-24.58,v))
   lip.B(0,0,1.45,3.18,y-.21,.195,0xd9ddd7)
  }
 }
 if(bridge){
  slab(-25.35,0,1.19,d*2,0,h+offset-.166,blue)
  slab(-25.35,0,1.19,d*2,h*n+offset-.26,.72,blue)
  for(const t of [-1,1])slab(-22.5,t*(d-.02),5.76,.3,0,h*n+offset+.43,blue)
 }
 if(long){centralStair(draw,origin,h,n,d);veranda(draw,f,d,wings)}
 const [l,r]=groups[long?7:plan.side<0?0:3]
 stop(flight,long?'临街教学楼 · 课室':name+' · 课室','从课室穿过门口到外廊，楼梯可上下楼',r-1.48,mid+1.31,stairY(1),-pi/2,{floor:long?3:2,eye:true})
 for(const c of centres){
  const side=c<0?'西侧':'东侧'
  const key=long?(c<0?'west':'east'):flight+(c<0?'-stairs':'-east')
  stop(key,(long?'临街教学楼':name)+' · '+side+'楼梯','上半层后在平台右转，沿另一段上楼',c-1.02,3.24,stairY(0),pi,{minor:true,eye:true,tilt:.073,stair:side})
 }
 if(plan){
  const t=plan.side,doorX=t*(plan.wash+washEntry),lane=d-1.44
  stop(flight+'-hall',name+' · 二楼外廊','从外端往红顶连廊走，依次经过卫生间、楼梯和四间教室',t*(w-.78),lane+.54,stairY(1),-t*(pi/2+(bridge?.237:.382)),{eye:true,tilt:bridge?-.057:-.133})
  stop(flight+'-wc',name+' · 二楼卫生间','从外廊进入，隔壁是通往一楼的楼梯',doorX,lane+.146,stairY(1),pi,{eye:true,tilt:.046,minor:true})
 }
 if(bridge)stop(flight+'-bridge',name+' · 连廊','从黄色连廊走进教学楼',-27.72,id==='J2'?4.44:-3.9,stairY(1),id==='J2'?1.98:1.48,{minor:true})
 f.finish()
}

function classroom(f,left,right,wall,d,y,lab,index,ceiling=3.6){
 const {M,S,solid,lamp,tag}=f, center=(wall-d)/2
 const frame=0x727f82,wood=0xd8aa74,leg=0x627c78
 const bottom=ceiling<3?.506:.71
 const scale=lab?Math.min(1,(ceiling-bottom-.093)/2.39):1
 M(left+.135,center,.11,6.47*scale,y+bottom,1.76*scale,0x634f42)
 f.board(left+.208,center,y+bottom+1.195*scale,scale)
 M(left+.242,center,.23,6.46*scale,y+bottom-.035,.046,0xadaba3)
 M(left+.3,center+1.62,.116,.268,y+bottom+.021,.05,0xb36c54)
 // Short-throw projector with ceiling arm and a small lens.
 const mounting=y+ceiling
 M(left+.35,center+.43,.079,.069,mounting-.68,.684,alloy)
 M(left+.82,center+.43,1.02,.082,mounting-.697,.05,alloy)
 M(left+1.31,center+.43,.309,.391,mounting-.793,.116,0xe7ebea)
 M(left+1.139,center+.34,.069,.096,mounting-.772,.079,0x2b454b)
 // Sliding panes, pale green side curtains, AC head and tile dado.
 M(left+.081,center,.031,d+wall-.16,y,.82,0xe4e5df)
 M(left+1.46,-d+.376,1.7,.422,mounting-.76,.57,0xe7e8e3)
 M(left+1.46,-d+.598,1.49,.038,mounting-.718,.126,0x62787d)
 for(let x of [left+2.62,right-.54]){
  for(let j=0;j<6;j++)M(x+j*.091,-d+.29+.065*(j%2),.109,.081,y+.812,ceiling-1.04,j%2?0xb3c8a6:0x899f86)
 }
 M((left+right)/2,-d+.252,right-left-.21,.094,mounting-.235,.082,0xb2b8ae)
 for(const t of [-1,1]){
  M(left+.21,center+t*(lab?3.22:3.56),.29,.29,y+Math.min(2.38,ceiling-.51),.48,0x364043)
  M(right-.145,center+t*(lab?1.62:1.9),.09,lab?2.99:3.34,y+.98,1.35,0x637b69)
  for(let j=-2;j<3;j++)M(right-.2,center+t*(lab?1.62:1.9)+j*.56,.035,.47,y+1.22,.79,[0xe5d7b1,0xc4dbe2,0xe7d1bb][(j+2+index)%3])
 }
 M(left+1.04,center,1.81,6.69,y,.09,0x977954)
 solid(left+1.32,center,.68,1.44,y+.09,.83,0xa57349)
 M(left+1.32,center,.79,1.55,y+.92,.061,wood)
 for(let i=0;i<3;i++)for(let j=-1;j<=1;j++)lamp(left+(right-left)*(.18+.32*i),center+j*2.89,y+ceiling-.1,1.54,.22)
 for(let i=0;i<2;i++){
  const x=left+(right-left)*(.32+.35*i),lift=lab&&ceiling<3?.216:0
  M(x,center,.071,.071,y+ceiling-.49+lift,.45-lift,frame)
  M(x,center,.25,.25,y+ceiling-.55+lift,.16,leg)
  for(let k=0;k<3;k++)M(x+.36*Math.cos(k*2.094),center+.36*Math.sin(k*2.094),.81,.12,y+ceiling-.52+lift,.039,tile,k*2.094)
 }
 if(lab){
  for(let i=0;i<3;i++)for(const t of [-1,1]){
   const x=(left+right)/2+(i-1)*2.78,z=center+t*1.61
   solid(x,z,1.1,2.03,y,.78,0x72999a)
   M(x,z,1.22,2.12,y+.78,.088,0x333f48)
   M(x+.58,z,.06,1.94,y+.15,.42,0xd9e4df)
   for(const j of [-.52,.52]){
    M(x+.61,z+j,.04,.76,y+.61,.05,0x374c52)
    M(x+.92,z+j,.32,.32,y+.42,.094,0x64868d)
    M(x+.92,z+j,.084,.084,y,.44,leg)
   }
   M(x,z-.75,.061,.064,y+.86,.31,0xbccacd)
   M(x+.22,z-.5,.396,.458,y+.866,.012,0x8b9da2)
   M(x+.22,z-.5,.313,.371,y+.878,.009,0x435360)
   M(x+.03,z-.625,.06,.295,y+1.14,.052,0xbccacd)
   M(x,z+.47,.43,.64,y+.86,.061,0xe7e4d5)
   for(let j=0;j<3;j++)M(x,z+.27+j*.18,.097,.11,y+.92,.26,[0x76999d,0xbc803c,0x91ab9f][j])
  }
  return
 }
 // Two aisles remain clear between the three paired desk banks.
 for(let j=-1;j<=1;j++){
  const v=center+2.61*j
  const rows=right-left<10.5?4:6
  for(let i=0;i<rows;i++){
   const u=left+2.79+i*(right-left-5.78)/(rows-1)
   S(u+.18,v,.97,1.45,y,y+.84)
   for(const t of [-1,1]){
    const z=v+t*.382
    M(u,z,.51,.721,y+.72,.06,wood)
    M(u-.15,z,.16,.66,y+.51,.21,0xad8459)
    for(const side of [-1,1]){
     M(u,z+.277*side,.065,.056,y,.72,leg)
     M(u,z+.277*side,.41,.056,y,.043,leg)
     M(u+.56,z+.17*side,.041,.045,y,.787,leg)
    }
    M(u+.42,z,.354,.43,y+.404,.061,0xd5a370)
    M(u+.59,z,.047,.44,y+.63,.209,wood)
    if((i+index+2*j+t)%4===0){
     const high=((i+index)%4)+2
     for(let q=0;q<high;q++){
      M(u-.045,z,.335,.257,y+.783+.035*q,.033,[0x597e80,0xb7c0af,0xc89e76,0x6687ac][(index+i+q)%4],q*.046)
      M(u-.043,z,.336,.25,y+.788+.035*q,.021,0xefead6,q*.046)
     }
    }else if((index+i+t+j)%3===0){
     M(u,z,.32,.24,y+.786,.039,0xaebec1,.09)
     M(u,z,.32,.24,y+.826,.015,0xf1eede,.09)
    }
   }
  }
 }
}

function staffRoom(f,c,mid,y){
 const {M,S,lamp,solid}=f
 for(const t of [-1,1]){
  const u=c+t*1.64
  solid(u,mid-3.45,2.37,.49,y,2.32,0x78918f)
  for(let i=-1;i<=1;i++){
   M(u+.77*i,mid-3.19,.73,.04,y+.11,2.12,0xd6d6c9)
   M(u+.77*i,mid-3.14,.62,.054,y+1.12,.91,0x556973)
   for(let j=-2;j<=2;j++)M(u+.77*i+j*.096,mid-3.1,.081,.055,y+1.18,.51-.03*j,[0xa6beb4,0xb1b7c0,0xcda183][(j+2)%3])
  }
  for(let j=-1;j<=1;j++){
   const v=mid+.4+j*1.85
   S(u,v-.24,1.38,1.45,y,y+.98)
   M(u,v,1.48,.72,y+.73,.071,0xc29873)
   M(u+t*.52,v,.37,.68,y,.746,0x996f58)
   M(u-t*.62,v,.071,.67,y,.74,0x688385)
   M(u,v+.09,.089,.073,y+.78,.33,0x38474d)
   M(u,v+.09,.53,.073,y+.94,.32,0x233e47)
   M(u,v-.58,.44,.42,y+.44,.08,0x437175)
   M(u,v-.79,.45,.065,y+.41,.55,0x497078)
   M(u,v-.58,.084,.084,y,.44,0x657777)
   for(let i=0;i<4;i++)M(u+t*.51,v,.28,.39,y+.81+i*.038,.037,i%2?0xe2e0ce:0x93aebb)
   lamp(u,v,y+(y<1?2.805:3.53))
  }
 }
}
// Camera-facing street side. The photo fixes the relationship of the
// railing, column and retaining wall. Bay numbers and platform rise are estimates.
function veranda(draw,f,d,wings){
 const {B,S,P,M,tag,stop,zone,slab}=f
 const y=verandaHeight,v=d+1.86
 const doors=outsideSteps,rise=(y-.095)/4
 const west=-54.92,east=54.92,wall=1.85,mid=(wall-d)/2
 // Eight classrooms, with an office on either side of the central stair.
 // The room count and adjacency are known. The bay widths are estimates.

 let index=0
 zone(58,(u,z,feet)=>{
  if(feet>2.55||feet<-.19||u<west||u>east)return
  if(z>=-d&&z<=v+.035)return y

  if(z>v&&z<=v+1.68&&doors.some(x=>Math.abs(x-u)<1.53))return y-Math.floor((z-v)/.42)*rise
 },(u,z)=>{
  if(z>wall)return '树人路 · 二楼外廊'
  const end=u<0?'西侧':'东侧'
  if(Math.abs(u)>=toiletLine)return '临街教学楼 · '+end+'卫生间'
  if(Math.abs(u)>=45.02)return '临街教学楼 · '+end+'楼梯间'
  if(Math.abs(u-bay)<throat)return '博学楼 · 连廊入口'
  return Math.abs(u-bay)<throat+6.1?'临街教学楼 · 办公室':'临街教学楼 · 二楼课室'
 })
 const length=east-west,center=(east+west)/2
 B(center,(v-d)/2,length,v+d,0,y,0xd9d6cd)
 M(center,(v-d)/2,length,v+d,y-.014,.019,0xe3dcd0)
 S(center,(v-d)/2,length,v+d,0,y-.02).deck=true
 // Street classrooms are above the garage, exactly at the first red deck.
 // Leave the same real opening here as on the three storeys above.
 // Wide, uninterrupted continuation from the central gallery to the clock.
 B(bay,-d,2*throat,.54,y-.203,.194,0xdad6cd)
 B(bay,-d,2*throat,.22,3.47,.22,porcelain)
 // The lower soffit has a real hole for each side stair, not for the toilets.
 const soffit=(u,v,w,l)=>{
  B(u,v,w,l,3.69,verandaHeight-.063+.046,porcelain)
  S(u,v,w,l,3.69,3.69+verandaHeight-.063)
 }
 soffit(0,0,2*(sideStair-2.04),2*d)
 for(const t of [-1,1]){
  const end=sideStair+2.04
  soffit(t*(east+end)/2,0,east-end,2*d)
  soffit(t*sideStair,(d+1.04)/2,4.08,d-1.04)
  soffit(t*sideStair,(-d-4.98)/2,4.08,d-4.98)
 }
 endWashrooms(f,y,wall,d,3.69-y,true)
 // Closed return at the blue end, open view through the eastern window.
 for(const t of [-1,1]){
  const x=t*54.85
  slab(t*49.93,-d+.07,9.86,.195,0,3.72,porcelain)
  if(t<0)slab(x,mid,.19,wall+d,0,3.74,blue)
  else{
   slab(x,mid,.18,wall+d,0,y+.73,porcelain)
   slab(x,mid,.18,wall+d,y+2.44,.555,porcelain)
   S(x,mid,.15,wall+d,y+.71,y+2.44)
   for(let i of [-3,-2.4,.4,1.54,3])B(x,mid+i,.16,.065,y+.72,1.74,ink)
  }
  slab(t*sideStair,wall,4.47,.24,y+2.37,.7,porcelain)
 }
 for(const line of wings){
  for(const [j,left] of line.entries()){
   slab(left,mid,.2,wall+d,0,3.73,porcelain)
   B(left,-d,.49,.49,0,3.73,tile)
   if(j===line.length-1)continue
   const right=line[j+1],c=(left+right)/2,w=right-left,office=w<7
   slab(c,-d+.09,w,.21,0,y+.9,porcelain)
   slab(c,-d+.09,w,.21,y+2.42,.61,porcelain)
   S(c,-d,w,.13,y+.9,y+2.42)
   f.glass(c,-d-.01,w,y+.9,1.52)
   const bars=Math.round(w/1.1)
   for(let k=1;k<bars;k++)B(left+k*w/bars,-d,.055,.081,y+.9,1.52,ink)
   B(c,-d,w,.086,y+2.06,.074,ink)
   slab(c,wall,w,.19,y+2.43,.59,porcelain)
   const gap=office?w-3.22:w-5.32
   for(const t of [-1,1]){
    const side=office?gap/2:.82
    slab(c+t*(w-side)/2,wall,side,.19,y,2.44,porcelain)
    if(!office)f.door(c+t*(w/2-1.74),wall,y,1.84,2.44)
    B(c+t*(w/2-.41),wall+.116,.44,.048,y+1.17,.64,0x51728c)
    for(let m=0;m<4;m++)M(c+t*(w/2-.41),wall+.149,.32,.022,y+1.29+m*.106,.021,porcelain)
   }
   const label=office?'办公室':'教　室'
   stop('bay-'+(++index),office?'临街二楼 · 办公室':'临街二楼 · 教室','临街外廊',
    office?c:right-1.74,office?.68:mid+1.31,y,office?pi:-pi/2,{minor:true,eye:true,bay:office?'办公室':'教室'})
   tag(office?c:right-1.74,wall+.112,y+2.67,1.34,.36,0,label,office?'#305c77':'#21645c','#ffffff')
   if(office){
    f.door(c,wall,y,3.22,2.44)
    staffRoom(f,c,mid,y)
   }else{
    slab(c,wall,gap,.19,y,.99,tile)
    S(c,wall,gap,.16,y+.96,y+2.46)
    B(c,wall,gap,.25,y+.94,.074,0x819ba0)
    B(c,wall,gap,.13,y+2.08,.081,ink)
    for(let i=-3;i<=3;i++)B(c+gap*i/6,wall,.073,.14,y+1,1.46,ink)
    classroom(f,left,right,wall,d,y,false,j,2.96)
   }
  }
 }
 stop('street-class','外廊背后 · 二楼课室','整条走廊有八间教室，两间办公室靠中间楼梯',photoDoor,mid+1.31,y,-pi/2,{eye:true})
 stop('street-class-door','白砖柱旁 · 二楼门口','向前走进外廊背后的教室',photoDoor,5.37,y,pi,{eye:true,minor:true})
 stop('office','中间楼梯旁 · 办公室','左右各一间，办公桌和资料柜按示意布置',eastOffice,.68,y,pi,{eye:true})
 stop('office-door','办公室门外','从外廊走进办公室',eastOffice,4.54,y,pi,{eye:true,minor:true})
 stop('new-view','教学楼尽头看食堂','东端窗边，朝博闻楼食堂的洗手槽看',54.31,-3.22,y,2.41,{eye:true,tilt:.145})
 for(let x of [west,east])slab(x,4.79,.17,5.93,y,1.03,porcelain)
 B(center,4.83,length+.32,6.13,3.67,.16,porcelain)
 for(let i=-9;i<=6;i++){
  const u=10.5+i*6.6+(i===2?.86:0)
  if(Math.abs(u-bay)<towerHalf+.29)continue
  B(u,6.81,.82,.78,y,3.1,porcelain);S(u,6.81,.82,.78,y,3.12+y)
  // A 10 cm ceramic module, as seen on the near pillars in the street view.
  for(let j=2;j<30;j++)M(u,6.81,.826,.786,y+.1*j,.005,0xb6aba2)
  for(let j=-3;j<=3;j++){
   M(u+j*.1025,6.81,.004,.787,y+.18,2.81,0xbdb6ab)
   M(u,6.81+j*.0975,.827,.004,y+.18,2.81,0xbdb6ab)
  }
  B(u,6.81,.85,.81,y,.18,0x747c79)
  B(u,4.94,.23,6.24,3.38,.31,porcelain)
  f.lamp(u-1.3,4.1,3.6)
 }
 const rampOpening=gardenAccess(draw,f,v,y,doors.at(-1))
 for(let i=0;i<=doors.length;i++){
  const lo=i===0?west:doors[i-1]+1.56,hi=i===doors.length?east:i===doors.length-1?rampOpening:doors[i]-1.56
  for(const [l,r] of i===2?[[lo,bay-towerHalf],[bay+towerHalf,hi]]:[[lo,hi]]){
  const m=(l+r)/2
  slab(m,v-.18,r-l,.49,y,.44,porcelain)
  B(m,v-.18,r-l-.053,.33,y+.44,.044,0x695431)
  f.rail(m,v-.19,r-l,y+1.07)
  B(m,v-.401,r-l,.085,y+.44,.083,porcelain)
  B(m,v+.036,r-l,.083,y+.44,.083,porcelain)
  S(m,v-.18,r-l,.15,y+.43,y+1.14)
  for(let u=l+.15;u<r;u+=.48){
   const [x,z]=P(u,v-.17)
   if(u>18&&u<40&&Math.sin(4.6*u)>.19){
    const [px,pz]=P(u,v+.12)
    draw.add(draw.orbG,px,y+.42,pz,.125,.21+.13*Math.sin(2*u),.106,0x638042)
   }
   draw.add(draw.ballG,x,y+.564,z,.28,.12+.053*Math.sin(u*8),.18,0x67863f)
   if(Math.sin(u*12)>.43)draw.add(draw.orbG,x,y+.69,z,.06,.046,.06,0xd5778f)
  }
  for(let u=l+.12;u<r;u+=1.37)B(u,v-.19,.066,.064,y+.44,.65,alloy)
  }
 }
 for(const u of doors)for(let j=0;j<4;j++){
  const h=y-j*rise
  B(u,v+j*.42+.21,3.1,.423,0,h,0xc6c5ba)
  B(u,v+j*.42+.37,3.07,.052,h,.008,0x717978)
  for(const t of [-1,1]){
   if(t<0&&u===doors.at(-1))continue
   B(u+t*1.53,v+j*.42+.2,.057,.056,h,1,alloy)
   M(u+t*1.53,v+j*.42+.2,.483,.07,h+.94,.08,alloy,pi/2,false,-.36)
   M(u+t*1.53,v+j*.42+.2,.483,.043,h+.72,.056,alloy,pi/2,false,-.36)
   for(let m=1;m<3;m++)M(u+t*1.53,v+j*.42+.2-m*.14,.027,.024,h,.89,alloy)
  }
 }
 stop('high-side','高处 · 宿舍对面的教室','从树人路上四级台阶，穿过白砖外廊就能进教室',44.46,15.45,.095,pi,{eye:true,tilt:-.112})
 stop('street','树人路看宿舍','从白砖柱旁望向宿舍，转身可进入二楼教室',photoDoor,6.71,y,-.724,{eye:true,tilt:-.021})
 stop('street-east','沿树人路看连廊','沿临街外廊向蓝白色连廊望去',34.88,6.42,y,.754,{eye:true,tilt:-.047,minor:true})
 stop('food-lane','教学楼东端 · 食堂前路口','左侧是教学楼楼梯间，右侧是博闻楼，沿路可从树人路到食堂',58.46,7.06,.095,pi+.033,{eye:true,tilt:-.047})
 stop('street-corner','教学楼东端路口','从白砖花槽旁往前走，可拐进博闻楼与宿舍之间',50.74,10.68,.095,2.03,{eye:true,tilt:-.086})
 stop('long-link','博学楼 · 从连廊看中梯','正前方是钟下楼梯，左边上楼，右边下车库',bay,-4.59,y,0,{eye:true,tilt:.041})
 stop('porch','沿整条外廊走','从东端卫生间出发，依次经过楼梯、四间教室、办公室',53.79,4.21,y,-pi/2,{eye:true})
}
export function streetDetails(draw){
 const f=draw.room(272.3,212.28,.1363),{B,S,M,P}=f
 f.stop('terrace','树人路 · 西端回弯','绕过绿化带圆头，沿明德楼一侧的坡道上高台',8.6,.35,.095,-Math.PI/2+.16,{eye:true,tilt:.035})
 for(const [l,r] of [[8.1,30.6],[30.6,73.35],[75.1,79.5]]){
  // The south face is concealed by the current stair landing. Put the
  // facing at the lower kerb, and keep the upper walking surface clear.
  B((l+r)/2,2.713,r-l,.32,0,2.42,0x785d50)
  S((l+r)/2,2.713,r-l,.31,0,2.419)
  B((l+r)/2,2.74,r-l,.44,2.34,.113,0xceb298)
  B((l+r)/2,2.536,r-l,.11,2.14,.13,0x68483f)
  if(l>73)continue // The stone stair occupies the full kerb here.
  B((l+r)/2,2.19,r-l,.62,.028,.226,0xab9d8a)
  B((l+r)/2,2.19,r-l,.54,.255,.094,0x4e613b)
  for(let i=l+.28;i<r-.14;i+=.57){
   const [xx,zz]=P(i,2.19)
   draw.add(draw.ballG,xx,.385,zz,.36,.193+.056*Math.cos(i*6),.246,Math.sin(i)<0?0x516935:0x779045)
  }
  for(let u=l+.55;u<r;u+=2.7){
   let width=Math.min(2.51,2*(r-u))
   if(u-l<1)continue
   M(u,2.52,width,.086,.48,1.54,0x6d5148)
   M(u,2.46,width-.16,.069,.58,1.35,0x936e5c)
   // Vary the weathered surface and relief without inventing an inscription.
   for(let i=-5;i<=5;i++){
    const q=i*.183
    if(Math.abs(q)+.12>=width/2)continue
    const y=1+.24*Math.sin(u+q*3)
    M(u+q,2.395,.159,.079,y-.34,.47+.328*Math.cos(q*2.1+u),0x77544a)
    M(u+q,2.389,.149,.1,y+.43,.149,0x875e4c,0,false,.4)
   }
  }
  // Broken-joint masonry and a contrasting stone cap facing the lower road.
  for(let row=0;row<8;row++){
   for(let j=0;j<(r-l)/.72;j++){
    const u=l+(j+.5)*.72+(row%2?.34:0)
    if(u>r)break
    B(u,2.542,.697,.115,.045+row*.273,.262,[0x846b5c,0x6d584f,0x957964,0x89766a,0x5d504b][(j*3+row*7)%5])
   }
  }
 }
 for(const [l,r] of [[8.1,24.82],[27.86,71.45]]){
  B((l+r)/2,5.07,r-l,.35,2.496,.155,0xd4c1a5)
  B((l+r)/2,4.71,r-l,.59,2.425,.23,0x405532)
  for(let i=l+.3;i<r;i+=.58){
   const [x,z]=P(i,4.7)
   draw.add(draw.ballG,x,2.63,z,.38,.21+.066*Math.cos(i*2),.26,i%2<1?0x66803c:0x81954a)
  }
 }
 dormSlope(draw,f)
 // The taller planting follows the retaining wall opposite the ramp.
 // Keep the low kerb and the approach to the return stair clear.
 for(let i=0;i<36;i++){
  const u=39.8+i*.857,[x,z]=P(u,2.14)
  draw.add(draw.ballG,x,.84+.22*Math.sin(i),z,.89,.7,.66,0x395b32,i)
  if(i%5!==0)continue
  for(let j=-1;j<=1;j++){
   const h=5.1+1.16*Math.cos(i+j),[px,pz]=P(u+.28*j,2.18)
   draw.tube(px,pz,.084,.32,h,0x534934)
   for(let k=0;k<3;k++)draw.add(draw.orbG,px+.97*Math.sin(i+k+j),h+.43+k*.69,pz+.65*Math.cos(k*3),1.7,1.54,1.32,[0x294933,0x365735,0x486333][k],i+j)
  }
 }
 // Lower landscaping and uneven tree silhouettes, keeping both camera rays open.
 for(let i=30;i<69;i+=.57){
  if(i>53.7&&i<67.6||openingInHedge(i)||Math.abs(i-40.64)<2.08||Math.abs(i-65.95)<1.97)continue
  const [x,z]=P(i,-9.64)
  draw.add(draw.orbG,x,.255,z,.47,.236,.43,Math.cos(i)<0?0x44603d:0x5b6734)
  if(Math.sin(7*i)>.26)draw.add(draw.orbG,x,.464,z,.118,.12,.108,0xc56982)
 }
 for(let u of [30.92,51.1,74.5]){
  const [x,z]=P(u,-8.18)
  draw.tube(x,z,.39,.06,6.45,0x665340)
  S(u,-8.18,.76,.76,.06,6.38)
  for(let i=0;i<7;i++){
   const b=i*2.39,span=u===74.5?.67:u===30.92?.79:1
   draw.add(draw.ballG,x+Math.cos(b)*1.85*span,8.25+.64*(i%3),z+Math.sin(b)*1.85*span,2.67*span,2.78*span,2.73*span,[0x315441,0x3b6942,0x3a644d][i%3])
   draw.add(draw.orbG,x+Math.cos(b)*.36,.52,z+Math.sin(b)*.37,.22,.66,.27,0x665340,b,.43)
  }
 }
 // Dark timber-coloured display cases under the shaded teaching arcade.
 for(let u of [-15,-10.7,-6.4]){
  B(u,-12.6,4.13,.15,.69,1.63,0x84352d)
  B(u,-12.49,3.94,.069,.83,1.26,0xf1e6d1)
  for(const t of [-1,1]){
   B(u+t*1.97,-12.6,.103,.18,0,2.62,0x81332a)
   for(let k=0;k<4;k++)B(u+t*(1.01+k*.264),-12.6,.041,.14,2.31,.27,0x84352d)
  }
  B(u,-12.6,4.2,.23,2.57,.079,0x723328)
  for(let i=-2;i<=2;i++){
   M(u+i*.742,-12.44,.59,.044,.91,1.06,i%2?0xe4ddd1:0xb0c5cb)
   for(let k=0;k<4;k++)M(u+i*.742,-12.405,.46,.018,1.05+k*.11,.027,0x677a82)
  }
  S(u,-12.6,4.08,.23,0,2.58)
 }
 f.finish()
}
