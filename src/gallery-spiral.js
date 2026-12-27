import {floors} from './links'
import {drop,stairEnd} from './lower-road'

// One turn per storey including the level fan. Both stairs use the J7 frame.
const ivory=0xf2eee0,pi=Math.PI,blue=0x386ca2,red=0xb8373e,gold=0xffcc44,rail=0x93722c
const outer=2.743,core=.843,N=24,arc=pi*1.592
const levels=[.095,...floors.slice(0,4)]
const north={cx:-1.94,cz:-38.14,start:pi*.704,decks:[.095-drop,...levels]}
export const corner={cx:6.98,cz:20.68,start:pi*1.454,decks:levels}
const tread=({cx,cz},t,r)=>[cx+r*Math.cos(t),cz+r*Math.sin(t)]
export const galleryStep=(i,r=1.78)=>tread(north,north.start+arc*i/N,r)
export const courtyardStep=(i,r=1.78)=>tread(corner,corner.start+arc*i/N,r)
export const gallerySpiral=(draw,f)=>spiral(draw,f,north)
export const courtyardSpiral=(draw,f)=>spiral(draw,f,corner)

// The bottom landing faces the street across the open, paved forecourt.
// The retaining wall turns behind the winding flight, not across its foot.
function streetLanding(draw,f){
 const {P,B,S,stop,tag}=f
 const {poly}=draw
 const v=stairEnd,base=-drop,iron=0x4b6169
 poly([P(-8.19,-41.37),P(3.76,-41.55),P(3.76,-36.04),P(3.46,-36.04),
  P(3.46,v-.17),P(-4.95,v-.17),P(-6.31,-35.16),P(-8.19,-35.16)],base+.018,.061,0xbebdb2)
 for(let j=0;j<7;j++)B(-3.6,-40.88+j*.854,9.16,.022,base+.079,.003,0x969b98,false)
 for(let j=-4;j<=0;j++)B(j*1.7,-38.23,.02,6.04,base+.079,.003,0x969b98,false)
 B(-3.89,-41.21,8.56,.133,base+.079,.006,iron,false)
 // The first-floor exit stays level with the covered gallery. Continue
 // its parapet over the bank, leaving the opening to the stair unobstructed.
 B(-.705,v+.008,8.82,.41,base,drop+.051,0xb8bcb9)
 S(-.705,v+.008,8.82,.41,base,.048)
 B(-4.36,v,1.55,.21,.046,.484,ivory)
 S(-4.36,v,1.55,.22,.038,1.24)
 B(-4.36,v,1.55,.077,1.07,.074,iron)
 for(const u of [-5.08,-4.4,-3.72])B(u,v,.056,.058,.53,.56,iron)
 // A rectangular return beneath the first-floor platform closes the
 // low-headroom end. The entrance is on the open side of the red fin.
 f.slab(.165,-35.49,1.82,1.82,base,drop+.012,0xe4e5e0)
 B(-4.688,north.cz,.316,1.127,base,.335,0x8b4844)
 B(-4.88,north.cz-.62,.957,.097,base+2.11,.508,0x25555b)
 tag(-4.88,north.cz-.674,base+2.362,.921,.432,pi,'↑  楼梯','#285962','#fff7dd')
 stop('red-foot','立身路 · 北旋梯下口','沿红柱旁的铺砖地面绕到梯脚，顺黄栏上到一楼和红顶连廊',-6.71,-43.68,base+.095,.123,{eye:true,tilt:-.208})
}
function spiral(draw,f,plan){
 const {P,B,S,tag,lamp,zone,stop}=f
 const {poly,tube,obstacle,frame,line}=draw
 const {cx,cz,start,decks}=plan,northEnd=plan===north
 const p=(angle,r)=>P(...tread(plan,angle,r))
 const centre=P(cx,cz)
 const circle=(r,n)=>Array.from({length:n},(_,j)=>p(j*2*pi/n,r))
 if(northEnd){
  streetLanding(draw,f)
  tube(...centre,core,-drop,18.69+drop,red,true)
  obstacle(circle(core,32),-drop,18.58)
  // Blue spine at the back. The closed side shelters the eastern run.
  f.slab(2.05,-37.97,1.95,7.0,-drop,18.63+drop,blue)
  f.slab(3.36,-37.97,.68,7.0,-drop,drop+.074,blue)
  f.slab(-.41,-41.244,3.56,.28,-drop,18.62+drop,blue)
  f.slab(-2.14,-34.35,.25,.24,0,18.52,blue)
  f.slab(-4.69,cz,.274,1.08,-drop,17.82+drop,red)
  B(-4.88,cz,.133,1.23,17.63,.255,0xd75a54)
 }else{
  // The courtyard flight is open to the sky. Only the drum continues above 5F.
  const top=decks.at(-1)
  tube(...centre,core,0,top+1.34,red,true)
  tube(...centre,core+.055,top+1.34,.1,ivory,true)
  obstacle(circle(core,32),0,top+1.44)
  tube(...centre,outer+.16,.018,.058,0xb9bdb5,true)
  stop('court-spiral','庭院旋梯 · 一楼','从红顶连廊东侧的转角上楼，转完一圈即到下一层',4.25,17.43,decks[0],1.03,{eye:true,tilt:.128})
  stop('court-turn','庭院旋梯 · 二楼平台','直走进红顶连廊，右转进博学楼 3 号外廊',4.76,18.64,decks[1],-pi/2,{eye:true,tilt:.048})
 }
 const sector=(a,b,r)=>Array.from({length:5},(_,i)=>p(a+(b-a)*i/4,r))
 function band(a,b,y,rise){
  const g=frame(p(a,outer),p(b,outer))
  // The yellow concrete parapet climbs continuously, independent of
  // individual risers. Tilt the top and bottom edges, keep joints plumb.
  const slope=rise/g.w
  const skin=draw.boxG.clone().toNonIndexed()
  skin.scale(g.w+.013,.857,.157)
  const points=skin.attributes.position
  for(let i=0;i<points.count;i++)points.setY(i,points.getY(i)+points.getX(i)*slope)
  skin.computeVertexNormals()
  skin.rotateY(-g.a);skin.translate(g.x,f.base+y+.212-rise/2,g.z)
  draw.mergePaint(skin,gold)
  for(const [h,w,d,c] of [[.639,.047,.187,0xffdb76],[1.012,.056,.055,rail]]){
   draw.add(draw.boxG,g.x,y+h-rise/2,g.z,Math.hypot(g.w,rise)+.027,w,d,c,g.a,0,Math.atan(slope))
  }
  g.B(-g.w/2,0,.043,.048,y+.617-rise,.391,rail)
  g.S(0,0,g.w+.018,.135,northEnd&&y<=.095?-drop:y-.22,y+1.023)
 }
 function landingAt(k,y,nx){
  const a=pi*.296
  const landing=[...sector(start,a,core-.02),p(a,outer),P(.99,-35.25),P(.99,-34.44),P(-3.61,-34.44),p(start,outer)]
  poly(landing,y-.231,.229,ivory)
  obstacle(landing,y-.234,y-.003).deck=true
  for(const u of [-3.61,.99]){
   const q=frame(p(u<0?start:a,outer),P(u,-34.45))
   q.B(0,0,q.w+.021,.156,y-.21,1.23,gold)
   q.S(0,0,q.w,.15,y-.18,y+1.07)
  }
  B(-2.87,-34.52,1.52,.15,y-.19,1.22,gold)
  S(-2.87,-34.52,1.52,.15,y-.19,y+1.03)
  B(1.94,-34.45,1.96,.187,y-.19,1.23,blue)
  S(1.94,-34.45,1.96,.16,y-.19,y+1.04)
  tag(-1.94,cz+core+.024,y+1.52,.63,.45,0,k+'F','#8b2b2f','#fff8d7')
  lamp(-1.08,-35.26,(nx??18.52)-.27,.83,.18)
  if(!nx)endRail(y)
 }
 function endRail(y){
  const q=frame(p(start,core),p(start,outer))
  q.B(0,0,q.w,.082,y+.98,.08,rail);q.S(0,0,q.w,.09,y,y+1.06)
  for(let j=0;j<=8;j++)q.B(q.w*(j/8-.5),0,.036,.059,y,1,gold)
 }
 // The two straight edges of this landing meet the open gallery and
 // No. 3's veranda. Neither connection crosses the winding treads.
 const end=start+arc-2*pi
 const [east]=tread(plan,start,outer),[,south]=tread(plan,end,outer)
 function cornerLanding(k,y,nx){
  const lip=[...sector(start,end,core-.02),p(end,outer),P(2.95,south),P(2.95,16.38),P(east,16.38),p(start,outer)]
  poly(lip,y-.215,.213,ivory)
  obstacle(lip,y-.216,y-.003).deck=true
  if(k){
   for(const [a,b] of [[P(east,16.39),p(start,outer)],[p(end,outer),P(2.91,south)]]){
    const g=frame(a,b)
    g.B(0,0,g.w+.054,.157,y-.207,.856,gold)
    g.B(0,0,g.w,.06,y+1.005,.067,rail)
    for(let s of [-1,0,1])g.B(s*(g.w/2-.05),0,.05,.05,y+.63,.41,rail)
    g.S(0,0,g.w,.15,y-.21,y+1.07)
   }
  }
  const face=tread(plan,1.25*pi,core+.025)
  tag(...face,y+1.51,.61,.42,.75*pi,(k+1)+'F','#8b2b2f','#fff8d7')
  if(nx)lamp(4.57,18.33,nx-.25,1.16,.19)
  // The upper landing has no flight continuing beyond the last tread.
  if(!nx)endRail(y)
 }
 for(let k=0;k<decks.length;k++){
  const y=decks[k],nx=decks[k+1]
  if(!northEnd)cornerLanding(k,y,nx)
  else if(k)landingAt(k,y,nx)
  if(!nx)break
  for(let i=0;i<N;i++){
   const h=y+(nx-y)*(i+1)/N,b=start+i*arc/N,e=b+arc/N
   const plate=[...sector(b,e,outer),...sector(e,b,core-.021)]
   const bottom=northEnd&&k===0?-drop+.064:h-.229
   poly(plate,bottom,h-bottom,i%2?0xd1cbc0:0xdbd6ce)
   obstacle(plate,h-.23,h).riser=true
   line(p(b+.024,core+.06),p(b+.024,outer-.112),.034,h,.006,0x817e76,false)
   band(b,e,h,(nx-y)/N)
  }
 }
 if(northEnd){
  // Thin rounded cap stops rain over the exposed return.
  tube(...centre,outer+.1,18.38,.19,ivory,true)
  tube(...centre,outer+.045,18.57,.042,0x56667c,true)
  obstacle(circle(outer,32),18.38,18.64)
 }
 zone(44,(u,v,y)=>{
  if(northEnd){
   if(v>stairEnd||v<cz-outer-.03)return
  }else if(v<16.34||u<2.92||u>cx+outer+.04||v>cz+outer+.04)return
  const r=Math.hypot(u-cx,v-cz)
  const q=(Math.atan2(v-cz,u-cx)-start+4*pi)%(2*pi)
  if(r<outer+.03&&q<arc){
   for(let k=decks.length-2;k>=0;k--){
    const h=decks[k]+(decks[k+1]-decks[k])*Math.ceil(q*N/arc)/N
    if(y+.263>=h)return h
   }
  }
  if(r>outer+.04&&(northEnd?(v<cz+2.09||u< -3.63||u>1.02):(u>east+.02||v>south+.02)))return
  return decks.findLast(d=>d<=y+.264)
 },(u,v,y)=>!northEnd?'博学楼 · 庭院旋梯':y<0?'立身路 · 北旋梯下段':'红顶连廊 · 北旋梯')
 if(!northEnd)return
 stop('red-spiral','红顶连廊 · 半开放旋梯','面向红柱，沿左手边的黄色弧形护墙向上，平台可进连廊',-.57,-32.25,.095,pi+.31,{eye:true,tilt:-.12})
 stop('red-turn','北旋梯 · 二层平台','沿弧形护墙继续上楼，转身可进红顶连廊',-1.76,-36.38,decks[2],-1.8,{eye:true,tilt:.038})
}
