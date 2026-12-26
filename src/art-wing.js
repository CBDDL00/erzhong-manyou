import {historyEntrance} from './school-history'
import {artStair,spiral} from './art-stair'
const {x:cx,z:cz,deck,front,opening}=spiral
const porcelain=0xf1efe6,steel=0x738387,ivory=0xe7e6df,dark=0x2c4046
const lerp=([x,z],[u,v],t)=>[x+t*(u-x),z+t*(v-z)]
// Round the surveyed outside corners, then offset the studio walls inward
// to create a real open walkway. Keep the pond elevation in its original frame.
export function artsOutline(west){
 let edge=[0,20,19,18,17,16].map(i=>west[i])
 edge.push(lerp(west[16],west[15],(front-west[16][1])/(west[15][1]-west[16][1])))
 for(let k=0;k<2;k++){
  const pts=[edge[0]]
  for(let i=1;i<edge.length;i++)for(const t of [.25,.75])pts.push(lerp(edge[i-1],edge[i],t))
  pts.push(edge.at(-1));edge=pts
 }
 const back=edge.map(([x,z],i)=>{
  const p=edge[Math.max(i-1,0)],q=edge[Math.min(i+1,edge.length-1)]
  const k=3.01/Math.hypot(q[0]-p[0],q[1]-p[1])
  return [x+(q[1]-p[1])*k,z-(q[0]-p[0])*k]
 })
 back[0]=[155.18,123.82]
 back.push([171.3,167.96])
 const end=[171.3,171.01]
 const core=[...west.slice(1,14),end,...back.slice().reverse()]
 const gallery=[...edge,[154.55,front],[154.55,171.01],end,...back.slice().reverse()]
 const north=back.findIndex(p=>p[1]>142.4)
 const wing=[...back.slice(0,north+1),west[3],west[2],west[1]]
 return {edge,back,gallery,core,north,wing}
}
export function artsArcade(draw,west){
 const {frame,poly,obstacle,inside,line,box}=draw
 const {edge,back,gallery,core,north,wing}=artsOutline(west)
 const f=draw.room(cx,cz)
 const levels=[deck,7.13,10.56]
 poly(core,deck,14-deck,0xe8e9e6)
 obstacle(core,deck-.02,14.45)
 poly(wing,0,deck,porcelain)
 obstacle(wing,.007,deck)
 const {left,corner}=historyEntrance(draw,west)
 // Tile paving continues out to the hard floor under the gym. Leave the
 // existing transverse bridge inlays visible above the main approach.
 const apron=[[148.11,122.54],[152.51,122.54],...edge.slice(1),[166,171.06],[154.46,171.06],[154.41,183.66],[148.4,183.66]]
 poly(apron,.028,.048,0xbebcb1)
 for(let i=0;i<16;i++){
  const z=151.46+i*1.285
  const right=z<161?154+(z-151)*.348:154+(z-157)*.69
  line([148.53,z],[right,z],.019,.076,.004,0x94958d,false)
 }
 for(let i=0;i<10;i++){
  const x=148.9+i*1.28
  line([x,Math.max(151.43,152+(x-154)*1.67)],[x,170.91],.014,.076,.004,0xa6a69d,false)
 }
 box(151.47,164.52,.193,17.46,.074,.009,0x525959,0,false)
 for(let j=0;j<120;j++)f.M(151.47-cx,155.86-cz+j*.145,.18,.075,.083,.003,0xa5a6a1)
 // At the stair the straight facade has an inset grid of dark windows
 // behind the two open storeys, below the tall fins of the upper hall.
 for(let i=0;i<5;i++){
  const u=156.16+i*3.151
  for(const y of [0,deck]){
   box(u,170.913,2.79,.096,y+.632,2.269,dark)
   for(let j=-1;j<2;j++)box(u+j*.903,170.845,.837,.045,y+.72,2.096,0x53707a)
   box(u,170.811,2.749,.057,y+2.133,.069,dark)
   box(u,170.734,2.93,.277,y+.568,.093,cap)
  }
 }
 const upper=frame([154.54,front],[171.3,front])
 upper.B(0,1.37,upper.w,2.78,7.13,6.222,ivory)
 upper.S(0,1.37,upper.w,2.78,7.13,13.63)
 upper.B(0,1.34,upper.w+.16,2.91,13.35,.295,porcelain)
 for(let j=0;j<6;j++){
  const u=(j-2.5)*upper.w/6
  upper.B(u,-.099,2.455,.17,7.49,5.44,0x334a56)
  for(let k of [-1,1])upper.B(u+k*.602,-.199,1.138,.039,7.54,5.34,0x5a798b)
  for(let h of [8.69,10.36,12.24])upper.B(u,-.224,2.431,.097,h,.079,0x253841)
  upper.B(u-1.395,-.164,.319,.584,7.12,6.311,porcelain)
 }
 for(const x of [154.78,159.26,162.44,165.39]){
  box(x,front+.241,.485,.482,.03,7.21,porcelain)
  box(x,front+.241,.521,.52,.06,.257,0x939c97)
  f.S(x-cx,front+.241-cz,.489,.49,.056,7.13)
  box(x,169.71,.427,2.77,3.147,.331,porcelain)
 }
 // Recessed studio glazing runs behind the walkway. On the ground floor
 // keep the transverse path between the pool bridge and the court open.
 function bay(p,q,y,light){
  const {B,w}=frame(p,q),n=Math.max(1,Math.round(w/2.61))
  for(let i=0;i<n;i++){
   const u=w*((i+.5)/n-.5),d=w/n-.114
   B(u,.012,d,.148,y+.862,2.068,dark)
   B(u,.098,d-.116,.036,y+.94,1.9,light?0x6b8592:0x435866)
   B(u,.143,.049,.058,y+.903,1.973,dark)
   B(u,.129,d,.073,y+2.35,.061,dark)
   B(u,.108,d+.026,.237,y+.798,.081,0xc1c8c6)
  }
 }
 for(let i=0;i<back.length-1;i++){
  const p=back[i],q=back[i+1]
  if(i<north)bay(p,q,0,false)
  for(const y of levels)bay(p,q,y,i%3===0)
 }
 for(const [p,q] of [[back[north],west[3]],[west[3],west[2]],[west[2],west[1]],[west[10],corner],[corner,left],[west[11],west[10]],[west[12],west[11]]])bay(p,q,0,true)
 // White ceramic parapets with a narrow dark inner coping. No glass or
 // solid collider spans the air gap between the coping and the beam above.
 function frontEdge(p,q,y){
  const {B,S,w}=frame(p,q)
  B(0,0,w+.041,.217,y-.285,1.207,porcelain)
  B(0,0,w+.057,.251,y+.923,.064,cap)
  B(0,.006,w+.042,.218,y-.326,.044,0xc3c7c1)
  B(0,0,w+.032,.093,y+1.043,.061,steel)
  B(-w*.485,0,.048,.052,y+.967,.092,steel)
  S(0,0,w+.018,.186,y-.273,y+1.13)
 }
 for(let i=0;i<edge.length-1;i++){
  const p=edge[i],q=edge[i+1],col=frame(p,q)
  for(const y of levels)frontEdge(p,q,y)
  if(i%3===1){
   col.B(0,-.198,.367,.381,deck,10.28,porcelain)
   col.S(0,-.198,.367,.381,deck,14)
   for(const y of levels){
    col.B(0,-1.51,.309,2.814,y+2.941,.257,ivory)
    col.B(.462,-1.38,.131,1.382,y+3.085,.057,0xfff5d9)
   }
  }
 }
 const seam=edge.at(-1)
 frontEdge(seam,[cx+opening,front],deck)
 frontEdge([cx-opening,front],[154.55,front],deck)
 frontEdge([154.55,front],[154.55,171.01],deck)
 for(let i=0;i<levels.length;i++){
  const y=levels[i]
  const pts=i===0?gallery:[...edge,[171.31,front],...back.slice().reverse()]
  poly(pts,y-.263,.263,0xd3d1c8)
  obstacle(pts,y-.263,y).deck=true
  if(i>0)frontEdge(seam,[171.3,front],y)
  // The far end terminates in the existing stair tower wall.
  const end=frame(edge[0],back[0])
  end.S(0,0,end.w,.207,y,y+3.42)
  for(let k=1;k<edge.length;k++)line(edge[k],back[k],.018,y,.005,0xadaba4,false)
 }
 poly([...edge,[171.31,front],...back.slice().reverse()],13.738,.262,ivory)
 obstacle(gallery,13.734,14.22)
 // The outer landing wraps into the long curved gallery.
 artStair(draw,f)
 const deckZone=draw.room(160,148)
 deckZone.zone(28,(u,v,h)=>{
  if(h<deck-.267||h>6.82||!inside(u+160,v+148,gallery))return
  return deck
 },()=> '艺术楼 · 二楼外廊')
 f.stop('art','体育楼一楼望向艺术楼','白色旋梯绕蓝柱上到二楼，左边是弧形外廊',147.72-cx,156.94-cz,.095,1.087,{eye:true,tilt:-.132})
 f.stop('art-gallery','艺术楼 · 二楼外廊','从旋梯平台沿弧形走廊往前，右边是窗，左边能看到体育楼',164.97-cx,166.286-cz,deck,-2.33,{eye:true,tilt:.088})
 f.stop('art-gate','旋梯二楼 · 铁栅栏门','沿走廊靠近铁门，两扇门自动打开，穿过后可下旋梯',161.86-cx,169.988-cz,deck,-1.84,{eye:true,tilt:.073})
 f.stop('art-arc','艺术楼 · 弧形走廊','沿走廊回到蓝色旋梯',155.34-cx,149.82-cz,deck,.343,{eye:true,tilt:.124,minor:true})
 f.finish()
}
const cap=0xb9bbb3
