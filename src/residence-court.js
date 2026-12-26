// The view along the gap between the canteen and the blue end wall. Local
// u points along the dormitory, v across the lane towards the classroom wing.
const tile=0xe6e7e3,granite=0xa6a7a0,rail=0x879295,frame=0x36434d
const pi=Math.PI
export function residenceCourt(draw,f,gate){
 const {B,S,P,M,slab,tag,zone,stop}=f
 const deck=3.846,west=gate-5.16,east=-7.08,edge=5.84,mid=(west+east)/2
 const width=east-west
 const cap=0xcbd0cc
 B(mid,3.71,width,4.26,deck-.316,.315,tile)
 B(mid,3.69,width-.12,4.19,deck-.018,.019,0xc6c4b9)
 S(mid,3.71,width,4.26,deck-.316,deck).deck=true
 for(let u of [west+.272,gate+2.79,east-.253]){
  for(let v of [2.04,edge-.284]){
   slab(u,v,.466,.481,.054,deck-.26,tile)
   B(u,v,.49,.506,.062,.177,0x868c8b)
   B(u,v,.537,.58,deck-.583,.295,tile)
  }
  B(u,3.73,.48,4.19,deck-.587,.279,tile)
 }
 for(let u of [gate,gate-3.81,gate+4.39])f.lamp(u,3.915,deck-.346,.27,1.37)
 // Sheltered window under the terrace and yellow-black movable barrier.
 const counter=gate+2.71
 slab(counter,3.756,.183,3.89,.065,3.521,tile)
 B(counter-.116,3.802,.094,2.53,.898,1.338,frame)
 for(const t of [-1,1])B(counter-.184,3.81+t*.614,.067,1.175,.946,1.218,0x68767a)
 B(counter-.279,3.797,.449,2.683,.864,.099,granite)
 tag(counter-.11,3.78,2.502,2.39,.259,pi/2,'学 生 公 寓',null,'#354342')
 for(let u of [west-.948,west-1.038]){
  B(u,3.453,.043,2.747,.891,.051,0xe2b24b)
  B(u,3.453,.039,2.747,.159,.045,0xe2b24b)
  for(let j of [-1,0,1]){
   const v=3.453+j*1.158
   B(u,v,.072,.412,.104,.075,frame)
   for(let s of [-1,1])M(u,v+s*.117,.818,.057,.516,.064,0xf2b847,pi/2,false,s*1.263)
   B(u,v,.096,.413,.886,.062,frame)
  }
 }
 S(west-.988,3.45,.13,2.7,.089,.95)
 // Continuous parapet and silver tubes along the entrance roof.
 const edgeRail=(p,q)=>{
  const g=draw.frame(P(...p),P(...q)),len=g.w
  g.B(0,0,len+.03,.173,deck,.532,tile)
  g.B(0,0,len+.052,.202,deck+.527,.044,cap)
  for(let h of [.692,.87,1.045])g.B(0,0,len,.059,deck+h,.052,rail)
  const posts=Math.ceil(len/1.59)
  for(let k=0;k<=posts;k++)g.B((k/posts-.5)*len,0,.053,.053,deck+.546,.533,rail)
  g.S(0,0,len,.143,deck,deck+1.116)
 }
 edgeRail([west,edge-.078],[east,edge-.078])
 for(const u of [west+.071,east-.063])edgeRail([u,1.682],[u,edge-.071])
 for(let j=0;j<3;j++)B(west+.148,3.76,.103,4.12,deck-.284+j*.104,.015,0xb3b4b0)
 // The roof above the entrance has no direct stair from the street.
 zone(25,(u,v,h)=>{
  if(u>=west&&u<=east&&v>1.639&&v<edge+.015&&h>deck-.244)return deck
 },()=>'厚德楼 · 门厅屋面')
 // Light concrete forecourt, with transverse joints and a pair of covers.
 const start=-34.22,end=west+.07
 for(let j=0;j<5;j++){
  const l=(end-start)/5
  B(start+(j+.5)*l,5.284,l-.012,7.228,.073,.03,[0xbcbab6,0xb2b1ab,0xbab9b2,0xbdbdb7,0xb3b2ae][j],false)
 }
 for(const [u,v,r] of [[-26.14,4.248,.373],[-24.37,7.82,.326]]){
  const [x,z]=P(u,v)
  draw.tube(x,z,r,.102,.01,0x5a6265,true,false)
  draw.tube(x,z,r*.91,.111,.008,0x7d8483,true,false)
  for(let i=-3;i<=3;i++)B(u+i*r*.21,v,.027,1.21*r,.119,.005,0x626867,false)
 }
 B((start+end)*.5,8.615,end-start,.123,.103,.005,0xeeeae3,false)
 // Set the palm beside the entrance, clear of the lane into the gap.
 const [tx,tz]=P(east+.71,2.71)
 B(east+.71,2.71,1.24,1.48,.085,.241,0xa19888)
 B(east+.71,2.71,1.12,1.32,.326,.033,0x534d3f)
 for(let j=0;j<8;j++){
  const a=j*pi/4
  draw.add(draw.ballG,tx+.465*Math.sin(a),.443,tz+.49*Math.cos(a),.218,.183,.212,j%2?0x456543:0x608347)
 }
 draw.post(tx,tz,.269,.099,7.86,0x544337)
 for(let i=0;i<16;i++){
  const a=i*2.4,r=2.438+.623*Math.sin(i*7)
  for(let j=0;j<6;j++){
   const d=(j+.51)*r/6,h=8.151+d*(1.37+(i%3)*.171)-.64*d*d
   draw.add(draw.orbG,tx+Math.cos(a)*d,h,tz+Math.sin(a)*d,.523,.122,.321,[0x336145,0x306347,0x466936][i%3],a,0,Math.atan(1.41-1.28*d))
  }
 }
 for(let j=0;j<13;j++)B(west-.352,5.374+j*.286,.237,.284,.087,.044,j%2?0xdaaf4d:0x41444a)
 for(let u of [west-.028,west+2.076,gate+2.815]){
  const [x,z]=P(u,5.92)
  draw.post(x,z,.157,.076,.51,0xb9bcb8)
  draw.tube(x,z,.161,.471,.035,0x717876)
 }
 // The underlying colonnade continues below the raised platform.
 stop('houde-lane','从食堂看学生公寓','左侧是宿舍入口和平台，前方右转到树人路',-32.04,6.43,.095,pi/2-.017,{eye:true,tilt:-.272})
 // Preserve old links at street level without putting visitors on the roof.
 stop('houde-deck','厚德楼 · 入口平台下','左边为铁栏，门厅上方是独立屋面',gate,4.51,.095,pi,{eye:true,tilt:-.189})
}
