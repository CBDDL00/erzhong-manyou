import * as T from 'three'
import {drop,gardenEdge,gardenRise,gardenStair,gardenWall,hallPoint,northGrade} from './lower-road'
import {gardenWalk} from './north-garden'

const {u,half,foot,first,count,tread}=gardenStair
const top=first+count*tread,ground=.095,base=ground-gardenRise
const at=(a,b)=>hallPoint([a,b])
export const stairLine=[at(u,19.86),at(u,top),gardenWalk[0]]
export const gardenLawn=[...gardenWall,[248.21,109.42],[248.46,116.41],[242.58,118.83],
 [237.71,120.23],[234,113.85],[230.55,109.11],[226.77,105.1],[221.33,100.62],
 [213.12,98.11],[210.5,106.77],[207.02,106.51],[201.7,106.02],[198.23,106.43]]

// Built at the datum of Boai's colonnade. The drive below is still
// draped over its original lengthwise slope, all the way to the car park.
export function boaiGarden(draw){
 const f=draw.rooms.room(197,79,-.423)
 const {B,M,S,zone,stop}=f
 const grey=0x788581,cap=0xc6c6b9,pale=0xdbd9cc
 const tube=new T.CylinderGeometry(1,1,1,10)
 function rail([x,z],y,[X,Z],Y,r=.024,col=0x889b9a){
  const a=Math.atan2(Z-z,X-x),w=Math.hypot(X-x,Z-z)
  draw.add(tube,(x+X)/2,(y+Y)/2,(z+Z)/2,r,Math.hypot(w,Y-y),r,col,a,0,Math.atan2(-w,Y-y),false)
 }
 // Retaining masonry with two courses of coping. The final run loses
 // height where it meets the uninterrupted bank under building 1.
 function wall(p,q,hedge=true){
  const g=draw.frame(p,q),len=g.w
  const y1=northGrade(...p),y2=northGrade(...q),slope=(y2-y1)/len
  const yAt=t=>y1+(t+len/2)*slope
  function strip(t,w,v,d,y,h,col){
   const [x,z]=g.P(t,v)
   draw.add(draw.boxG,x,yAt(t)+y+h/2,z,w*Math.hypot(1,slope),h,d,col,g.a,0,Math.atan(slope))
  }
  strip(0,len+.09,-.111,.228,-3.22,3.34,0x686e68)
  if(hedge)strip(0,len+.15,-.114,.297,.106,.084,cap)
  strip(0,len+.09,-.131,.243,.057,.051,0x525e5c)
  const stones=[0x91958b,0x858986,0x89918e,0x828982,0x9da19b,0x8a8e87]
  for(let k=0;k<11;k++)for(let j=-1;j<len/.793+1;j++){
   const start=j*.793+(k%2)*.389,l=Math.max(0,start),r=Math.min(len,start+.78)
   if(r-l<.04)continue
   const t=(l+r-len)/2,y=.047-.297*k,low=northGrade(...g.P(t,-.31))
   if(yAt(t)+y<low+.02)continue
   strip(t,r-l,-.232,.034,y-.284,.284,stones[(k*7+(j+2)*5)%stones.length])
  }
  if(hedge){
   const n=Math.ceil(len/.41)
   strip(0,len,.316,.62,.046,.504,0x315b36)
   for(let j=0;j<n;j++){
    const t=((j+.5)/n-.5)*len,angle=j*2.4
    const [x,z]=g.P(t,.254+.053*Math.cos(angle))
    draw.add(draw.ballG,x,yAt(t)+.522+.043*Math.sin(angle),z,.424,.253,.448,
     [0x477742,0x577e40,0x466d36,0x3f683e][j%4],g.a,0,0,false)
    draw.add(draw.orbG,x,yAt(t)+.687,z,.286,.121,.272,j%2?0x527e42:0x688e4a,angle,0,0,false)
   }
   const panels=slope?Math.ceil(len):1
   for(let j=0;j<panels;j++){
    const t=len*((j+.5)/panels-.5)
    g.S(t,.21,len/panels,.83,-drop-.03,yAt(t)+.78)
   }
  }else{
   // A projecting strip of paving keeps the route past the tower clear.
   const v=-.49
   g.B(0,-.255,len,.668,-.154,.207,cap)
   g.B(0,v,len,.157,.051,.128,cap)
   g.S(0,v,len,.133,-drop-.03,1.09)
   for(const y of [.48,.766,1.083])rail(g.P(-len/2,v),y,g.P(len/2,v),y,y>1?.039:.018)
   const n=Math.ceil(len/1.185)
   for(let i=0;i<=n;i++){
    const p=g.P((i/n-.5)*len,v)
    rail(p,.168,p,1.08,.026)
   }
   zone(27,(a,b)=>a>=u+half&&a<=10.91&&b>gardenEdge+v&&b<=gardenEdge+.03?ground:undefined,()=>'博爱楼 · 后花园')
  }
 }
 wall(gardenWall[0],at(u-half-.09,gardenEdge))
 wall(at(u+half+.09,gardenEdge),at(10.91,gardenEdge),false)
 wall(at(10.91,gardenEdge),gardenWall[1])
 for(let j=1;j<gardenWall.length-1;j++)wall(gardenWall[j],gardenWall[j+1])

 // The landing transitions from the sloping drive to five level treads.
 const rise=gardenRise/count
 const steps=Array.from({length:count},(_,i)=>({
  start:first+i*tread,end:first+(i+1)*tread,y:base+(i+1)*rise
 }))
 const apron=(x,z)=>base+(first-z)/(first-foot)*(northGrade(...at(x,foot-.07))+gardenRise)
 // Narrow strips follow the camber at the road and meet at a flat top.
 for(let i=0;i<12;i++){
  const x=u+half*((i+.5)/6-1),z=(foot+first)/2,[px,pz]=at(x,z)
  const slope=Math.atan2(base-apron(x,foot),first-foot)
  draw.add(draw.boxG,px,apron(x,z)-.081,pz,half/6+.003,.149,(first-foot)/Math.cos(slope)+.04,pale,f.a,-slope)
 }
 for(const {start,end,y} of steps){
  const v=(start+end)/2
  B(u,v,2*half+.04,end-start,base-.25,y-base+.232,0x98998d)
  B(u,v-.008,2*half+.046,end-start+.016,y-.045,.045,pale)
  M(u,start+.039,half*2,.021,y,.004,0x8c8f88)
  for(let j=-1;j<=1;j++)M(u+j*.55,v,.012,end-start,y,.004,0x94978e)
 }
 for(const side of [-1,1]){
  const a=u+side*(half+.056),end=top-.122
  S(a,(end+foot)/2,.163,end-foot,base-.26,ground+1)
  B(a,(end+foot)/2,.193,end-foot,base-.258,gardenRise+.426,grey)
  B(a,(end+foot)/2,.226,end-foot,ground+.143,.063,cap)
  const start=foot+.143
  for(const v of [start,end-.1]){
   const t=(v-start)/(end-.1-start),p=at(a,v)
   rail(p,ground+.2,p,base+1.06+gardenRise*t,.032)
  }
  rail(at(a,start),base+1.06,at(a,end-.1),ground+1.06,.043)
 }
 zone(28,(x,z,y)=>{
  if(Math.abs(x-u)>half+.06||z<foot||z>=top||y>1.66)return
  return z<first?apron(x,z):steps.find(t=>z<t.end).y
 },()=> '博爱楼 · 后花园小梯')
 paveWalk(draw)
 plantGarden(draw,f)
 stop('boai-garden-steps','博爱楼 · 后花园小梯','背对礼堂上五级台阶，左转沿石径绕过楼角',u,18.53,base,0,{eye:true,tilt:.075})
 stop('boai-garden','博爱楼 · 后花园','上方是黄色连廊，沿石板路可到花园里的石桌',15.8,27.7,ground,.733,{eye:true,tilt:-.058})
 f.finish()
}

// Shared cross-sections give the paving stones a mitred edge at every
// turn. The first pair extends across the full width of the landing.
function paveWalk({poly}){
 const tiles=[0xc0beb0,0xd1cfc1,0xb9bcb4,0xcdcec4]
 const points=[at(u-half,25.14),...gardenWalk]
 const mix=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t]
 function normal([x,z],[a,b]){
  const len=Math.hypot(a-x,b-z)
  return [(z-b)/len,(a-x)/len]
 }
 const rows=points.map((p,i)=>{
  const a=i?normal(points[i-1],p):normal(p,points[1])
  const b=points[i+1]?normal(p,points[i+1]):a
  const half=i<=1?.62:i<4?.52:.649
  const k=half/(1+a[0]*b[0]+a[1]*b[1])
  return [-1,0,1].map(s=>p.map((v,j)=>v+s*k*(a[j]+b[j])))
 })
 for(let i=1;i<rows.length;i++){
  const [l,p,r]=rows[i-1],[L,q,R]=rows[i]
  const corner=(t,s)=>mix(mix(l,L,t),mix(r,R,t),s)
  const n=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/.55)
  poly([l,L,R,r],-.016,.084,0x7c837b)
  for(let j=0;j<n;j++)for(const side of [0,1]){
   const a=(j+.014)/n,b=(j+.986)/n,c=side*.5,d=c+.494
   poly([corner(a,c),corner(b,c),corner(b,d),corner(a,d)],.066,.018,tiles[(i+j+side)%4])
  }
 }
}

// Irregular shade trees on the lawn and a second, lower planting layer
// along the road. Leave the view through the centre open to the link.
function plantGarden(draw,f){
 const {ballG,orbG,add,treeShadows}=draw
 const greens=[0x3d7046,0x38673d,0x507c43,0x608141,0x467849]
 function tree(x,z,h,r){
  draw.tube(x,z,.148,.005,h+.2,0x655749)
  treeShadows.push([x,z,r*1.2])
  draw.local(x,z).S(0,0,.34,.34,0,h)
  for(let j=0;j<9;j++){
   const a=j*2.399+x,d=r*(.57+.08*Math.sin(a*2))
   const dx=d*Math.cos(a),dz=d*Math.sin(a)
   if(j%2===0)add(draw.boxG,x+dx/2,h-d*.31,z+dz/2,d*1.41,.088,.088,0x665747,a,0,.718)
   add(ballG,x+dx,h+.44*Math.cos(a*3),z+dz,r*.594,r*(.53+.106*Math.sin(a)),r*.58,greens[j%5],a)
   add(orbG,x+1.15*dx,h+.53*Math.cos(a*3)+.3,z+dz*1.26,r*.45,r*.421,r*.467,greens[(j+3)%5],a)
  }
  add(ballG,x,h+r*.378,z,r*.69,r*.66,r*.68,greens[2],x)
 }
 for(const [x,z,h,r] of [[-5.82,25.42,6.32,2.96],[-1.81,26.79,5.31,2.24],
  [14.49,24.36,5.3,2.36],[18.42,26.7,6.77,3.17],[22.37,31.67,7.17,3.46]]){
  tree(...at(x,z),h,r)
 }
 tree(236.25,99.13,6.44,2.74)
 tree(244.34,113.48,5.22,2.31)
 for(const [a,b,r] of [[-3.45,23.89,1.12],[-1.47,24.58,.87],[-.46,26.96,.7],[.34,27.45,.86],
  [13.19,24.05,.66],[14.63,24.43,1.16],[16.22,25.1,.92],[15.66,29.62,.51],
  [18.73,26.94,.87],[20.38,29.54,1.21],[21.51,30.31,.97],[22.51,31.57,1.11],[23.77,32.62,.69]]){
  for(let i=0;i<6;i++){
   const t=i*2.4+a,[x,z]=f.P(a+.42*r*Math.cos(t),b+.52*r*Math.sin(t)),size=r*(.32+.106*Math.cos(t*4))
   add(ballG,x,.367*r,z,size,r*.417,size*1.26,greens[i%5],t,0,0,false)
   if(i%2)for(let j=0;j<3;j++)add(orbG,x+.09*Math.cos(j*2),.758*r,z+.09*Math.sin(j*2),.058,.052,.064,j?0xc86779:0xe6a290,t,0,0,false)
  }
 }
}
