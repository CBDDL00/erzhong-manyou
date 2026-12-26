import * as T from 'three'
import {track,radial,edgeRadius} from './sports'

// View from the running track. The first bay of the bank meets the
// straight stair flank, then bends around to the original south stand.
const rad=Math.PI/180,steel=0xbac1be,blue=0x2182a8,cap=0xea6664
const start=116.83,step=.319,count=17,rise=.17,end=start+count*step
const height=.095+count*rise,join=210.51,inner=43.12,top=47.02,rear=48.91
const flank=x=>205.2+Math.min(1.42,Math.max(0,(x-118.86)*.442))
const baseAngle=r=>Math.asin((join-199.4)/r)/rad
const Pt=(r,k)=>radial(1,baseAngle(r)+(32-baseAngle(r))*k,r)
export const bankOutline=[...Array.from({length:17},(_,i)=>Pt(inner,i/16)),
 ...Array.from({length:17},(_,i)=>Pt(rear,1-i/16))]
export const outdoorSteps=[[start,207.91],[end,208.55],[end,join],[start,join]]

// One continuous mesh for the wire, with actual posts, rails, chamfers
// and an unmeshed gate. The texture repeats in metres, even at the mitres.
export function hockeyNet(draw,outline,entranceX){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const c=canvas.getContext('2d')
 c.strokeStyle='#526953';c.lineWidth=3.6
 c.beginPath()
 for(let i=-4;i<=8;i++){
  c.moveTo(i*32,0);c.lineTo(i*32+128,128)
  c.moveTo(i*32,0);c.lineTo(i*32-128,128)
 }
 c.stroke()
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 const vs=[],uv=[],paint=0x819883
 draw.edges(outline,(p,q)=>{
  if(Math.abs((p[0]+q[0])/2-entranceX)<.03&&p[1]>203)return
  const e=draw.frame(p,q),n=Math.ceil(e.w/2.73)
  const h=4.37,lo=.436
  for(const y of [lo,2.27,h])e.B(0,0,e.w+.056,.084,y-.043,.086,paint)
  for(let i=0;i<n;i++)draw.tube(...e.P(e.w*(i/n-.5),0),.062,.02,h+.08,paint)
  if(Math.abs(q[0]-entranceX)<1.1&&q[1]>203)draw.tube(...q,.062,.02,h+.08,paint)
  e.S(0,0,e.w,.097,0,h+.04)
  // Half-height pale kick plate with the diagonal wire continuing above it.
  e.B(0,0,e.w+.026,.103,.083,.331,0xbfc8bb)
  e.B(0,0,e.w+.026,.109,.082,.097,0x719087)
  const a=[p[0],lo,p[1]],b=[q[0],lo,q[1]],d=[q[0],h,q[1]],g=[p[0],h,p[1]]
  vs.push(...a,...b,...d,...d,...g,...a)
  const x=e.w/.475,y=(h-lo)/.475
  uv.push(0,0,x,0,x,y,x,y,0,y,0,0)
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vs,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.81}))
 mesh.material.forceSinglePass=true
 draw.details.add(mesh)
}
function stair(draw,f){
 const {B,S}=f
 // Let the foot of the stair flare toward the angled rink corner. At
 // the top it pulls in so a level path still passes under the trees.
 for(let i=0;i<count;i++){
  const x=start+(i+.5)*step,l=flank(x),d=join-l,y=.095+rise*(i+1)
  B(x,join-d/2,step+.003,d,.01,y-.01,[0xb0a799,0xada599,0xb5ac9f,0xa99f91][i%4])
  B(x-step*.5+.026,join-d/2,.052,d-.02,y,.006,0xc7bcaa,false)
  for(let j=1;j<4;j++)B(x,l+j*d/4,.315,.012,y,.005,0x898375,false)
  B(x,l+.07,step+.01,.164,y-.055,.214,0xc8c4b8)
  if(i===4||i===11)B(x,l+d*.61,.279,.652,y+.003,.008,0xd3c9b8,false)
  // The side of each riser is solid. Leave the tread itself unobstructed.
  if(i>1)S(x,l+.054,step,.119,0,y+.12)
 }
 const far=Pt(rear,0)[0]
 B((end+far)/2,(206.62+join)/2,far-end+.018,join-206.62,.005,height-.005,0xb6b1a3)
 for(let j=0;j<5;j++)B(end+(far-end)/2,206.95+j*.782,far-end,.021,height,.006,0x918a81,false)
 const guard=(p,q,base)=>{
  const {w,B,S}=draw.frame(p,q)
  B(0,0,w+.03,.13,base-.021,.154,0xd4d4c4)
  B(0,0,w+.06,.071,base+1.03,.072,steel)
  B(0,0,w+.04,.048,base+.54,.052,steel)
  const n=Math.ceil(w/.21)
  for(let i=0;i<n;i++)B(w*(i/n-.5),0,.036,.036,base+.08,.97,0x9eacaa)
  S(0,0,w,.12,base-.1,base+1.1)
 }
 guard([end,206.685],[far,206.685],height)
 guard([far,206.65],[far,join],height)
 const corner=Pt(inner,0)[0]
 // Short parapet separates the exposed flank from the lower concourse.
 for(let i=0;i<5;i++){
  const d=(corner-start)/5,x=start+(i+.5)*d,y=.095+rise*Math.ceil((x-start)/step)
  B(x,join-.066,d+.012,.152,.043,y+.132,0xbab6a6)
 }
 f.zone(233,(x,z)=>{
  if(x>=start&&x<=far&&z>=flank(x)&&z<=join)return .095+rise*Math.min(count,1+Math.floor((x-start)/step))
  if(x<=track.x||z<join)return
  const t=Math.atan2(z-199.4,x-track.x)/rad,r=Math.hypot(z-199.4,x-track.x)
  if(t>32||r<inner||r>rear)return
  return .095+rise*count/6*Math.min(6,1+Math.floor((r-inner)*6/(top-inner)))
 },(x,z)=>z<=join?'冰球场旁 · 石阶':'南看台 · 蓝色台阶')
 // Keep the landing continuous into the back of the blue bank.
 f.stop('bank-steps','冰球场旁 · 看台石阶','从围网旁走上石阶，右转进入蓝色看台',115.68,208.25,.095,Math.PI/2,{eye:true,tilt:-.184})
 f.stop('bank-top','蓝色看台上方','下方是单杠和跑道，左手边是南弯道',end+.68,209.43,height,-1.116,{eye:true,tilt:.221,minor:true})
 return guard
}
function tree(draw,x,z,y,h,seed){
 draw.tube(x,z,.219,y,h*.86,0x66503a)
 for(let i=0;i<10;i++){
  const a=i*2.4+seed,d=1.22+.95*Math.sin(i*.8)**2
  const px=x+d*Math.cos(a),pz=z+d*Math.sin(a),py=y+h-.61+1.06*Math.cos(i*2.97)
  const delta=py-y-h*.46
  if(i%2===0)draw.add(draw.orbG,(px+x)*.5,py-delta*.5,(pz+z)*.5,Math.hypot(delta,d)*.61,.103,.126,0x594936,a,0,Math.atan2(delta,d))
  draw.add(draw.ballG,px,py,pz,1.88,2.02,1.77,[0x47743d,0x37684a,0x638641,0x4d8146,0x5a863e][i%5],a)
 }
 draw.add(draw.ballG,x,y+h+1.25,z,2.94,2.3,2.82,0x56854b,seed)
}
function bank(draw,f,guard){
 const arc=r=>Array.from({length:17},(_,i)=>Pt(r,i/16))
 const band=(r,q,y,h,col)=>draw.poly([...arc(r),...arc(q).reverse()],y,h,col)
 for(let k=0;k<6;k++){
  const r=inner+k*.65,y=.095+(height-.095)*(k+1)/6
  band(r,r+.65,.009,y-.009,k%2?0x1e96bc:0x19a2c4)
  band(r,r+.085,y,.011,0x54bad2)
  band(r+.085,r+.65,y,.008,0x2999bb)
 }
 band(top,rear,.004,height-.004,0x9b9d92)
 for(let i=0;i<16;i++){
  const a=i/16,b=(i+1)/16
  const p=Pt(rear,a),q=Pt(rear,b)
  guard(p,q,height)
  // A planted bank fills the triangular space out to the boundary.
  const wall=k=>{
   const t=baseAngle(rear)+(32-baseAngle(rear))*k
   return radial(1,t,edgeRadius(1,t)-.046)
  }
  draw.poly([p,q,wall(b),wall(a)],.01,height-.094,0x756b56)
  draw.poly([p,q,wall(b),wall(a)],height-.084,.046,0x567147)
  if(i===0||i===15)continue
  const e=draw.frame(Pt(inner+.032,a),Pt(inner+.032,b))
  e.B(0,0,e.w+.027,.058,1.274,.064,steel)
  e.B(0,0,e.w+.026,.036,.676,.049,steel)
  for(let j=0;j<5;j++)e.B(e.w*(j/5-.5),0,.033,.031,.55,.75,steel)
  e.S(0,0,e.w,.063,.06,1.34)
 }
 for(const [i,t] of [13.79,18.36,24.7,30.71,37.48,44.72,53.3,61.2,69.3,79.5,92,102,112,118.3].entries()){
  const r=t<32?(rear+edgeRadius(1,t))/2:edgeRadius(1,t)+.91
  tree(draw,...radial(1,t,r),t<32?height-.14:0,(t<32?7.96:8.97)+1.29*Math.sin(i*4),i)
 }
}
function exercise(draw,f){
 // Rubber squares below the bars. The apparatus follows the curve and
 // stays off both the painted track and the stair landing.
 const p=(t,r)=>radial(1,t,r)
 for(let k=0;k<6;k++)for(let j=0;j<30;j++){
  const t=15.76+j*.523,r=39.92+k*.465
  draw.poly([p(t,r),p(t+.523,r),p(t+.523,r+.465),p(t,r+.465)],.035,.052,0x352e2c)
  draw.poly([p(t+.012,r+.008),p(t+.511,r+.008),p(t+.511,r+.457),p(t+.012,r+.457)],.086,.012,[0x594640,0x604b46,0x564641][(j*7+k*2)%3])
 }
 for(let j=0;j<3;j++){
  const t=16.48+j*5.08
  const heights=[[2.41,2.13],[2.02,1.68],[1.73,1.39]][j]
  for(let k=0;k<3;k++){
   const pos=p(t+k*1.96,41.47),h=Math.max(heights[k-1]||0,heights[k]||0)
   draw.tube(...pos,.068,.099,h,blue,true)
   draw.tube(...pos,.116,.099,.073,0x315876,true)
   draw.tube(...pos,.077,h+.075,.066,cap,true)
   f.S(...pos,.162,.162,.044,h+.135)
   if(k===2)continue
   const e=draw.frame(pos,p(t+(k+1)*1.96,41.47))
   e.B(0,0,e.w,.049,heights[k],.053,0xffdd65)
   for(let s of [-1,1])e.B(s*(e.w/2-.064),0,.099,.097,heights[k]-.024,.107,0xebe4c7)
   if(heights[k]<1.6)e.S(0,0,e.w,.072,heights[k]-.026,heights[k]+.081)
  }
 }
}
export function trackCorner(draw,f){
 // Hard paving between the track, gym, rink and the rear road.
 const outside=Array.from({length:33},(_,i)=>radial(1,i,39.336))
 draw.poly([[115.74,195.47],...outside,Pt(inner,1),Pt(inner,0),[131,join],[132,206.94],[151.75,206.93],[151.76,196.57],[121.75,196.57],[121.75,195.47]],.003,.053,0xb9b39f)
 // Regular grooves and a yellow tactile strip on the approach.
 for(let i=0;i<8;i++){
  const x=115.85+i*.67
  f.B(x,203.94,.018,2.41,.056,.006,0x938f80,false)
 }
 for(let i=0;i<6;i++){
  const x=116.12+.44*i
  f.B(x,204.29,.428,.46,.057,.012,0xc1a465,false)
  for(let j=0;j<5;j++)f.M(x,204.125+j*.081,.351,.039,.068,.015,0xdcc188)
 }
 const guard=stair(draw,f)
 bank(draw,f,guard)
 exercise(draw,f)
 f.stop('track-corner','跑道边 · 冰球场和单杠','正对石阶，左边是冰球场围网，右边是蓝色看台',105.89,205.67,.095,1.374,{eye:true,tilt:-.084})
 f.stop('mural','南弯道 · 运动壁画','沿红色看台左侧的石阶走上平台',56.89,222.45,.095,-.727,{eye:true,tilt:-.09})
 f.stop('track-gym','南弯道 · 体育馆外立面','从草坪看体育馆架空层、冰球场和南看台',78.73,174.28,.095,1.131,{eye:true,tilt:-.099,minor:true})
}
