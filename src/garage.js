import {bay} from './long-plan'
import {parked} from './east-road'
// North elevation of J5. Ground floor at 3.045, soffit at 2.32,
// garage and drive below. Coordinate origin shared with the teaching wing.
export function openGarage(draw){
 const f=draw.room(296.82,194.015,.137),{B,S,M,P,slab,tag,lamp,stop,zone}=f
 const wall=0xb8c3c0,amber=0xe3b541,iron=0x374553
 B(0,-7.19,92.1,16.08,.035,.055,0x787f83,false)
 B(0,-2.66,92.16,7.15,.082,.012,0x969e9b,false)
 for(const [l,r] of [[-46.24,bay-2.04],[bay+2.04,46.24]]){
  const x=(l+r)/2
  slab(x,.837,r-l,.28,0,2.327,wall)
  B(x,.68,r-l,.059,0,.948,0x5a7274)
  B(x,.66,r-l,.087,.95,.104,amber)
 }
 for(const x of [bay-2.05,bay+2.05]){
  B(x,.69,.16,.16,.09,2.18,iron)
  for(let k=0;k<5;k++)B(x,.599,.169,.036,.26+k*.36,.16,amber)
 }
 B(bay,.685,4.06,.097,1.97,.304,0x325857)
 tag(bay,.619,2.12,2.96,.286,Math.PI,'↑   教学楼   ·   中间楼梯','#325857','#ffffff')
 for(let k=0;k<2;k++)for(const t of [-1,1])M(bay+t*.23,-3.33+k*1.6,.622,.095,.109,.009,amber,-t*.67)
 B(0,-2.54,92.66,7.06,2.286,.035,0xd6d9d4)
 for(const s of [-1,1]){
  // Tapered masonry cheek meets the approaching grade on each end.
  for(let i=0;i<18;i++)B(s*(46.1+(i+.5)*.5),-2.43,.507,7.12,i*.13,2.36-i*.13,wall)
  slab(46.09*s,-2.45,.32,7.13,0,2.36,wall)
  B(45.9*s,-2.45,.069,7.12,.92,.129,amber)
 }
 for(let j=-6;j<=6;j++){
  const u=j*7.62
  slab(u,-5.52,.53,.57,.049,2.28,0xd6d9d3)
  B(u,-5.52,.549,.589,.093,.802,iron)
  for(let k=0;k<=2;k++)B(u,-5.52,.564,.603,.282+.214*k,.093,amber)
  B(u,-2.38,.422,6.92,2.151,.15,wall)
  if(j===6)continue
  const mid=u+3.81
  lamp(mid,-3.92,2.26,1.67,.206)
  for(let k=0;k<4;k++){
   const x=u+.294+2.34*k
   M(x,-2.395,.069,5.147,.097,.009,0xf1e9cd)
  }
  M(mid,-4.982,7.081,.063,.098,.012,0xece8db)
  for(let k=-1;k<=1;k++){
   const x=mid+k*2.34
   if(Math.abs(x-bay)<2.91)continue
   M(x,-.247,1.446,.145,.095,.112,iron)
   for(let q of [-1,1])M(x+q*.41,-.247,.245,.149,.101,.116,amber)
  }
  if(Math.abs(mid-bay)>3&&j%2===0)tag(mid,.599,1.519,1.45,.41,Math.PI,'B1 · '+String(j+7).padStart(2,'0'),'#4c706e','#ffffff')
 }
 for(let z of [-.06,-1.58]){
  for(const [l,r] of [[-45.765,bay-2.14],[bay+2.14,45.765]])B((l+r)/2,z,r-l,.119,2.089,.126,0xa54e3f)
  for(let j=-10;j<=10;j++)if(Math.abs(j*4.5-bay)>2.34)M(j*4.5,z,.046,.186,2.07,.215,0x5a6868)
 }
 B(0,-6.01,92.34,.213,2.22,.399,0xbabdbb)
 B(0,-6.139,92.35,.078,2.246,.077,amber)
 for(const k of [-29,0,29])tag(k,-6.191,2.441,3.46,.402,Math.PI,'P   地下车库','#2e5874','#ffffff')
 for(const [i,j] of [-6,-5,-3,-2,1,2,4,5].entries()){
  const g=draw.local(...P(7.62*j+3.81+(i%2?2.34:0),-2.499),.137+Math.PI/2)
  parked(g,draw.add,0,0,[0xd6d3ca,0x425464,0x989d9e,0xe3e8ec,0x424d58][i%5],i%3===0)
 }
 for(let i=-8;i<=8;i++)B(i*5.12,-10.61,2.03,.111,.095,.008,0xe8debf,false)
 for(const x of [-44.8,44.8])B(x,-11.34,.13,7.08,.093,.006,0xc0c7b8,false)
 zone(47,(u,v,y)=>Math.abs(u)<45.99&&v>=-14.98&&v<.87&&y<1.98?.095:undefined,(_u,v)=>v< -6?'临街楼 · 车库前路':'临街楼 · 开放式地下车库')
 stop('garage-slope','沿楼侧坡道回教室','直走上坡，在楼角向右转，经过楼端再右转到树人路',38.61,-10.61,.095,Math.PI/2,{eye:true,tilt:-.068})
 stop('garage','低处 · 开放式地下车库','直走进入停车层，正上方是二楼教室',3.81,-12.12,.095,0,{eye:true,tilt:.038})
 stop('garage-in','地下车库内','从车位看向教学区的低处道路',3.81,-1.26,.095,Math.PI-.41,{eye:true})
 f.finish()
}
