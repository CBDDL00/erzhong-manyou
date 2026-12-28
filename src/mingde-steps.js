import {finishDetail,foliage,paint,seedRandom} from './mingde-detail'

// Shared with the corridor and the map. u increases through the door,
// v runs along the street towards the curved end of the dining hall.
export const street=.095-2.42,gate=5.51,stair=-41.57
const start=-2.12,tread=.34,lower=5,upper=9,landing=start+lower*tread
const restart=landing+1.36,top=restart+upper*tread,foot=-4.16,end=6.79
const outer=-42.91,wall=-40.12,rise=-street/(1+lower+upper)
const tile=0xd5c8b5,trim=0x877e73,pi=Math.PI

export function staircase(draw,f){
 const {B,S,M,tag}=f
 // Each tread supplies both its geometry and its walking height. The
 // street-side apron is one riser above the asphalt.
 const spans=[]
 function treadBlock(from,to,i){
  const y=street+i*rise,v=(from+to)/2,len=to-from
  spans.push({to,y})
  B(stair,v,2.72,len,street-.06,y-street+.05,0xaca59a)
  B(stair,v-.008,2.74,len+.018,y-.043,.043,i%2?tile:0xe6daca)
  M(stair,from+.027,2.71,.019,y,.004,trim)
  for(let j=1;j<=4;j++){
   const u=stair-1.36+j*.544
   M(u,v,.008,len,y,.004,trim)
   M(u,from-.002,.008,.007,y-rise,.112,trim)
  }
  if([1,6,10,15].includes(i)){
   const u=stair-.24
   M(u,from-.011,.568,.018,y-.146,.108,0xc52524)
   tag(u,from-.022,y-.093,.54,.103,pi,'⚠ 小心台阶',null,'#ffdf59')
  }
 }
 treadBlock(foot,start,1)
 for(let i=0;i<lower;i++)treadBlock(start+i*tread,start+(i+1)*tread,i+2)
 treadBlock(landing,restart,1+lower)
 for(let i=0;i<upper;i++)treadBlock(restart+i*tread,restart+(i+1)*tread,2+lower+i)
 treadBlock(top,end,1+lower+upper)
 for(const [l,r,y] of [[foot,start,street+rise],[landing,restart,street+6*rise],[top,end,0]]){
  for(let i=l+.46;i<r-.06;i+=.46)M(stair,i,2.72,.008,y,.003,trim)
  if(l===landing)M(stair,l+.064,2.715,.123,y+.002,.011,0xae6258)
 }
 // Keep collisions along the sides, clear of the horizontal step noses.
 S(outer+.05,(start+end)/2,.11,end-start,street,1.04)
 S(stair,end,2.73,.145,street,1.06)
 S(wall-.046,(4.44+foot)/2,.118,4.44-foot,street,1.02)
 B(outer+.047,(top+end)/2,.109,end-top,street,-street,0xa19c8a)
 B(wall-.055,(top+end)/2,.16,end-top,street,-street,0xcfc5b4)
 B(stair,end,2.78,.11,street,-street,0x817e74)
 f.zone(49,(u,v,feet)=>{
  if(u<outer||u>wall||v<foot||v>end||feet>1.88)return
  return spans.find(s=>v<=s.to)?.y
 },(u,v)=>v>=top?'明德楼 · 女生宿舍门口':'女生宿舍 · 门前楼梯')
 // A grey cement repair interrupts the old stone face beside the lower flight.
 B(wall-.04,-3.58,.11,15.49,street,-street,0x615d56)
 B(wall-.075,-1.891,.16,3.28,street,-street+.04,0x969594)
 B(wall-.107,-3.58,.22,15.49,-.042,.088,0xb4b3a8)
 for(const v of [-3.82,-2.89]){
  M(-39.82,v,.245,.28,0,3.26,0xf2f1e9)
  M(-39.82,v,.31,.32,.18,.124,0x959896)
 }
 // Pocket of garden beside the stainless-steel balustrade.
 const verge=-44.08
 B(verge,2.49,2.29,9.51,street-.043,.14,0x989580)
 B(verge,2.49,2.16,9.34,street+.086,.025,0x536b38)
 S(verge,2.49,2.23,9.49,street,street+1.13)
 const rnd=seedRandom(188),shrubs=[]
 for(let i=0;i<36;i++){
  const u=verge+.75*(rnd()-.5),v=-1.93+i*.245,[x,z]=f.P(u,v)
  const ht=.72+rnd()*.5+.11*(i*.245),r=.57+rnd()*.54
  shrubs.push([u,v,ht,r])
  draw.add(draw.ballG,x,street+ht*.54,z,r,ht*.53,.61,[0x466433,0x38563a,0x5e8342,0x4a713e][i%4],i,0,0,false)
 }
 finishDetail(f,'明德楼 · 西侧外梯',stair,1,street,35,kit=>{
  const {rod,panel,box}=kit,leaf=foliage(kit)
  for(const [u,v,h,r] of shrubs)for(let j=0;j<7;j++){
   const a=pi*j/6,x=u+.82*r*Math.cos(a),y=h*(.51+.47*Math.sin(a))
   for(let k=0;k<4;k++)leaf(x,v,y,1.58*k+rnd(),.143,.19,.208,[0x63843c,0x386939,0x89a34b,0x396444][k],rnd()-.87)
  }
  const run=[[start,1],[landing,6],[restart,6],[top,15],[end,15]]
  for(const x of [outer+.133,wall-.31]){
   const section=x===outer+.133?run:run.slice(2,-1)
   for(let i=1;i<section.length;i++){
    const [l,b]=section[i-1],[r,t]=section[i]
    const m=Math.ceil((r-l)/1.35)
    for(let j=i===1?0:1;j<=m;j++){
     const v=l+(r-l)*j/m,y=(b+(t-b)*j/m)*rise
     rod([x,v,y-.033],[x,v,y+1.024],.032)
     rod([x,v,y],[x,v,y+.046],.062,0xd0d3d4)
    }
    for(const q of [.237,.421,.613,.791,1.04]){
     rod([x,l-.018,b*rise+q],[x,r+.018,t*rise+q],q===1.04?.044:.019)
    }
   }
  }
  for(const y of [.216,.407,.599,.79,1.04])rod([outer+.13,end,-street+y],[wall,end,-street+y],y>1?.043:.02)
  for(const u of [-41.5,-40.22])rod([u,end,-street],[u,end,-street+1.04],.031)
  const face=stonework()
  panel(face,wall-.098,-3.58,1.14,15.47,2.26,-pi/2)
  panel(repair(),wall-.159,-1.89,1.151,3.28,2.302,-pi/2)
  // Riser, bent water mains, metal couplings and red elbows on the parapet.
  const tint=0xbfc9cd
  function pipe(points){
   for(let i=1;i<points.length;i++)rod(points[i-1],points[i],.059,tint)
   for(const [x,z,y] of points)rod([x,z,y-.073],[x,z,y+.07],.079,0x983f32,false)
  }
  pipe([[-40.19,-10.76,2.46],[-40.19,-2.61,2.46],[-40.19,-2.61,3.95],[-40.19,-3.38,3.95],[-40.19,-3.38,2.46]])
  rod([-40.09,-3.82,2.28],[-40.09,-3.82,14.36],.079,tint)
  for(let i=0;i<8;i++)rod([-40.09,-3.82,2.78+1.51*i],[-40.09,-3.82,2.84+1.51*i],.093,0x727b7f)
  for(let i=0;i<13;i++)box(-40.21,-10.46+i*.53,.109,.038,2.374,.174,0x5f6666)
 })
}

function weather(ctx,w,h,rand){
 for(let i=0;i<w*5;i++){
  const x=rand()*w,y=rand()**3*h
  ctx.fillStyle=i%3?'#1520200a':'#ebe5d612'
  ctx.fillRect(x,y,rand()*4,(1-y/h)*rand()*h*.23)
 }
 for(let i=0;i<w*22;i++){
  ctx.fillStyle=i%2?'#201c1b29':'#ebe6e327'
  ctx.fillRect(rand()*w,rand()*h,rand()*3,rand()*3)
 }
}
function stonework(){
 return paint(1536,224,(ctx,w,h)=>{
  const rand=seedRandom(811)
  ctx.fillStyle='#776f64';ctx.fillRect(0,0,w,h)
  for(let row=0;row<6;row++)for(let j=0;j<28;j++){
   const x=j*58+(row%2)*29,y=row*47
   const g=ctx.createLinearGradient(x-24,y-21,x+7,y+23)
   g.addColorStop(0,'#98928a');g.addColorStop(.2,'#6b645d')
   g.addColorStop(.71,rand()>.5?'#463f3d':'#564c42');g.addColorStop(1,'#322d28')
   ctx.fillStyle=g;ctx.beginPath()
   for(let k=0;k<9;k++){
    const a=k*Math.PI*2/9,r=.79+.26*rand()
    ctx.lineTo(x+30*r*Math.cos(a),y+25*r*Math.sin(a))
   }
   ctx.closePath();ctx.lineJoin='round';ctx.strokeStyle='#aba59b';ctx.lineWidth=3;ctx.stroke();ctx.fill()
  }
  weather(ctx,w,h,rand)
 })
}
function repair(){
 return paint(512,352,(ctx,w,h)=>{
  const r=seedRandom(158)
  ctx.fillStyle='#a5a4a3';ctx.fillRect(0,0,w,h)
  for(let j=0;j<4;j++)for(let i=0;i<450;i++){
   const d=37/(j+1),x=w*r(),y=h*r()
   ctx.fillStyle=r()<.5?'#dad8d119':'#39404417'
   ctx.fillRect(x,y,d*r(),d)
  }
  weather(ctx,w,h,r)
  ctx.beginPath();ctx.moveTo(0,205)
  for(let i=0;i<=w;i+=5)ctx.lineTo(i,205-.09*i+17*Math.sin(i*.017)+r()*5)
  ctx.strokeStyle='#373938';ctx.lineWidth=2.3;ctx.stroke()
 })
}
