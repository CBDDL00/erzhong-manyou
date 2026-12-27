import {floors} from './links'
import {drop,stairEnd,retainingFace} from './lower-road'

// J7 north end. One revolution per floor including the level fan that
// leads into the gallery. The grade under the bridge is lower than 2F.
const ivory=0xf2eee0,pi=Math.PI
const cx=-1.94,cz=-38.14,outer=2.743,core=.843
const start=pi*.704, arc=2*pi+pi*.296-start
const decks=[.095-drop,.095,...floors.slice(0,4)],N=24
const tread=(t,r)=>[cx+r*Math.cos(t),cz+r*Math.sin(t)]
export const galleryStep=(i,r=1.78)=>tread(start+arc*i/N,r)
// The bottom landing faces the street across the open, paved forecourt.
// The retaining wall turns behind the winding flight, not across its foot.
function streetLanding(draw,f){
 const {P,B,S,stop,tag}=f
 const {poly,frame,add,boxG}=draw
 const v=stairEnd,base=-drop,iron=0x4b6169
 poly([P(-11.37,-41.37),P(3.76,-41.55),P(3.76,-36.04),P(3.46,-36.04),
  P(3.46,v-.17),P(-10.26,v-.17),P(-13.53,-37.3)],base+.018,.061,0xbebdb2)
 for(let j=0;j<8;j++)B(-4.68,-40.88+j*.854,11.66,.022,base+.079,.003,0x969b98,false)
 for(let j=-6;j<=0;j++)B(j*1.7,-38.11,.02,6.79,base+.079,.003,0x969b98,false)
 B(-5.16,-41.21,11.16,.133,base+.079,.006,iron,false)
 // The first-floor exit stays level with the covered gallery. Continue
 // its parapet over the bank, leaving the opening to the stair unobstructed.
 B(-.705,v+.008,8.82,.41,base,drop+.051,0xb8bcb9)
 S(-.705,v+.008,8.82,.41,base,.048)
 B(-4.36,v,1.55,.21,.046,.484,ivory)
 S(-4.36,v,1.55,.22,.038,1.24)
 B(-4.36,v,1.55,.077,1.07,.074,iron)
 for(const u of [-5.08,-4.4,-3.72])B(u,v,.056,.058,.53,.56,iron)
 const q=frame(P(-10.1,v),P(-5.11,v)),a=Math.atan2(drop,q.w)
 retainingFace(draw,q,0,drop,.43,0xa8b1b0)
 for(const [b,h,d,col] of [[.06,.174,.45,ivory],[.57,.06,.083,iron],[1.03,.078,.084,iron]]){
  add(boxG,q.x,b+(h-drop)/2,q.z,Math.hypot(q.w,drop)+.02,h,d,col,q.a,0,a)
 }
 for(let i=0;i<10;i++){
  const u=q.w*(i/10-.5),y=base+i*drop/10
  q.B(u,0,.065,.071,y+.155,.936,iron)
  q.S(u+q.w/20,0,q.w/10,.39,base,y+1.24)
 }
 // A rectangular return beneath the first-floor platform closes the
 // low-headroom end. The entrance is on the open side of the red fin.
 f.slab(.165,-35.49,1.82,1.82,base,drop+.012,0xe4e5e0)
 B(-4.688,cz,.316,1.127,base,.335,0x8b4844)
 B(-4.88,cz-.62,.957,.097,base+2.11,.508,0x25555b)
 tag(-4.88,cz-.674,base+2.362,.921,.432,pi,'↑  楼梯','#285962','#fff7dd')
 stop('red-foot','立身路 · 北旋梯下口','沿红柱旁的铺砖地面绕到梯脚，顺黄栏上到一楼和红顶连廊',-6.71,-43.68,base+.095,.123,{eye:true,tilt:-.208})
}
export function gallerySpiral(draw,f){
 const {P,B,S,tag,lamp,zone,stop}=f
 const {poly,tube,obstacle,frame,line}=draw
 const blue=0x386ca2,red=0xb8373e,gold=0xffcc44,rail=0x93722c
 const p=(angle,r)=>P(...tread(angle,r))
 const centre=P(cx,cz)
 const circle=(r,n)=>Array.from({length:n},(_,j)=>p(j*2*pi/n,r))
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
  g.S(0,0,g.w+.018,.135,y<=decks[1]?-drop:y-.22,y+1.023)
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
  if(!nx){
   const angle=start
   const q=frame(p(angle,core),p(angle,outer))
   q.B(0,0,q.w,.082,y+.98,.08,rail);q.S(0,0,q.w,.09,y,y+1.06)
   for(let j=0;j<=8;j++)q.B(q.w*(j/8-.5),0,.036,.059,y,1,gold)
  }
 }
 for(let k=0;k<decks.length;k++){
  const y=decks[k],nx=decks[k+1]
  if(k>0)landingAt(k,y,nx)
  if(!nx)break
  for(let i=0;i<N;i++){
   const h=y+(nx-y)*(i+1)/N,b=start+i*arc/N,e=b+arc/N
   const plate=[...sector(b,e,outer),...sector(e,b,core-.021)]
   const bottom=k?h-.229:-drop+.064
   poly(plate,bottom,h-bottom,i%2?0xd1cbc0:0xdbd6ce)
   obstacle(plate,h-.23,h).riser=true
   line(p(b+.024,core+.06),p(b+.024,outer-.112),.034,h,.006,0x817e76,false)
   band(b,e,h,(nx-y)/N)
  }
 }
 // Thin rounded cap stops rain over the exposed return.
 tube(...centre,outer+.1,18.38,.19,ivory,true)
 tube(...centre,outer+.045,18.57,.042,0x56667c,true)
 obstacle(circle(outer,32),18.38,18.64)
 zone(44,(u,v,y)=>{
  if(v>stairEnd||v<cz-outer-.03)return
  const r=Math.hypot(u-cx,v-cz)
  const q=(Math.atan2(v-cz,u-cx)-start+2*pi)%(2*pi)
  if(r<outer+.03&&q<arc){
   for(let k=decks.length-2;k>=0;k--){
    const h=decks[k]+(decks[k+1]-decks[k])*Math.ceil(q*N/arc)/N
    if(y+.263>=h)return h
   }
  }
  if(r>outer+.04&&(v<cz+2.09||u< -3.63||u>1.02))return
  return decks.findLast(d=>d<=y+.264)
 },(u,v,y)=>y<0?'立身路 · 北旋梯下段':'红顶连廊 · 北旋梯')
 stop('red-spiral','红顶连廊 · 半开放旋梯','面向红柱，沿左手边的黄色弧形护墙向上，平台可进连廊',-.57,-32.25,.095,pi+.31,{eye:true,tilt:-.12})
 stop('red-turn','北旋梯 · 二层平台','沿弧形护墙继续上楼，转身可进红顶连廊',-1.76,-36.38,decks[2],-1.8,{eye:true,tilt:.038})
}
