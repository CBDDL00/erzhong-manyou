import * as T from 'three'
import {wallFlight,radial,edgeRadius} from './sports'

// Faded ochre panel and a pair of flowing green stripes from the south
// bend photo. Poses are original line figures, with no invented inscription.
function mural(){
 const cv=document.createElement('canvas')
 cv.width=3072;cv.height=384
 const c=cv.getContext('2d')
 c.fillStyle='#e2d7bf';c.fillRect(0,0,3072,384)
 for(const [j,col] of ['#b5bc91','#94a179','#c8c798','#a9b689'].entries()){
  c.fillStyle=col;c.beginPath()
  const y=119+34*j
  c.moveTo(0,y);c.bezierCurveTo(978,379+j*12,1912,325-j*13,3072,110+j*38)
  c.lineTo(3072,146+j*38)
  c.bezierCurveTo(1829,343-j*11,1059,418+j*11,0,y+29)
  c.closePath();c.fill()
 }
 // Head, shoulders, waist, two pairs of elbows/hands and knees/feet.
 const poses=[
  [[22,54],[14,80],[0,159],[-33,107],[-58,81],[54,120],[85,72],[47,210],[100,258],[-22,213],[-58,302]],
  [[65,112],[35,123],[-24,171],[-18,112],[-57,133],[88,175],[123,163],[26,214],[54,291],[-76,204],[-135,242]],
  [[-6,67],[-12,101],[-35,175],[-54,82],[-93,39],[42,110],[99,110],[23,202],[78,238],[-73,219],[-96,289]],
  [[19,64],[14,95],[-5,175],[57,66],[85,14],[-34,132],[-92,135],[52,205],[80,273],[-44,227],[-71,286]],
  [[22,60],[15,94],[-7,179],[-28,59],[-76,18],[62,46],[38,0],[34,214],[73,275],[-55,224],[-122,217]],
  [[-4,50],[-13,85],[4,169],[-42,45],[-36,0],[35,52],[50,2],[43,224],[106,244],[-35,218],[-43,291]],
  [[33,86],[15,114],[-35,171],[-30,128],[-68,94],[56,153],[93,102],[26,177],[63,237],[-67,232],[-125,256]],
  [[-31,87],[-27,119],[-7,182],[14,145],[68,135],[-74,99],[-93,55],[50,202],[116,164],[-23,234],[-3,296]],
  [[29,76],[26,106],[-8,183],[-22,126],[-78,108],[64,96],[82,55],[59,203],[86,265],[-56,228],[-112,279]]
 ]
 c.lineCap='round';c.lineJoin='round'
 for(const [index,p] of poses.entries()){
  c.save();c.translate(170+index*341,38)
  c.fillStyle=c.strokeStyle=['#85735e','#766858','#76675a','#81735f'][index%4]
  const line=(a,b,w)=>{
   c.beginPath();c.lineWidth=w;c.moveTo(...p[a]);c.lineTo(...p[b]);c.stroke()
  }
  c.beginPath();c.arc(...p[0],18,0,Math.PI*2);c.fill()
  line(0,1,16);line(1,2,32)
  for(const i of [3,5,7,9]){
   line(i<7?1:2,i,i<7?15:22);line(i,i+1,i<7?11:14)
   const [x,y]=p[i+1]
   if(i>5){
    c.beginPath();c.lineWidth=11;c.moveTo(x,y);c.lineTo(x+(index===7?-18:18),y+5);c.stroke()
   }
  }
  if(index===4||index===5||index===7){
   const xy=index===4?[63,1]:index===5?[12,-8]:[142,164]
   c.beginPath();c.arc(...xy,17,0,Math.PI*2);c.fill()
  }
  c.restore()
 }
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 return tex
}
export function paintedWall(draw,a,b,wall){
 const {frame,tube,add,ballG,details}=draw,vs=[],uv=[]
 // Sample the same facets as the masonry. The decal wraps the curve.
 const pt=(i,r)=>{const t=a+(b-a)*i/26;return radial(1,t,wall(t)+r)}
 for(let i=0;i<26;i++){
  const e=frame(pt(i,.03),pt(i+1,.03))
  e.B(0,0,e.w+.048,.22,5.333,.088,0x879a9e)
  e.B(0,0,e.w+.044,.064,6.392,.076,0x628786)
  e.B(0,0,e.w+.043,.052,5.63,.059,0x768b88)
  const n=Math.ceil(e.w/.188)
  for(let j=0;j<n;j++)e.B((j/n-.5)*e.w,0,j?.033:.064,.064,5.39,1.03,0x7f9593)
  if(i>0&&i<25){
   const [x,z]=pt(i,-.237),[X,Z]=pt(i+1,-.237),lo=1.415,hi=4.54
   const l=(i-1)/24,r=i/24
   vs.push(x,lo,z,X,lo,Z,X,hi,Z,X,hi,Z,x,hi,z,x,lo,z)
   uv.push(l,0,r,0,r,1,r,1,l,1,l,0)
  }
  if(i===2||i===22){
   const [x,z]=pt(i,.3)
   tube(x,z,.076,5.34,4.25,0xc9cdcb)
   e.B(-e.w/2,.29,1.26,.12,9.5,.103,0xa3b2af)
   for(let j=-1;j<=1;j++){
    e.B(-e.w/2+j*.442,.29,.39,.245,9.51,.296,0x647175)
    e.B(-e.w/2+j*.442,.427,.348,.036,9.543,.24,0xf9f7e1)
   }
  }else if(i%4===0){
   const [x,z]=pt(i,.14)
   tube(x,z,.049,5.36,1.35,0x58665f)
   add(ballG,x,6.747,z,.149,.15,.149,0xf8edce)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:mural(),side:T.DoubleSide}))
 details.add(m)
}
// Narrow concrete flight immediately beside the red flag platform.
export function southFlight(draw,a,b){
 const {poly,frame,line,boxG,add}=draw
 const {foot,run,count,rise}=wallFlight
 const pos=(t,r)=>radial(1,t,r),p=r=>pos(a,r),q=r=>pos(b,r)
 const y=.095+rise*count
 for(let i=0;i<count;i++){
  const l=foot+i*run/count,r=l+run/count,h=.095+(i+1)*rise
  poly([p(l),q(l),q(r),p(r)],0,h,0x999f9b)
  line(p(l+.026),q(l+.026),.055,h,.006,0xd2cfc0,false)
 }
 const pe=pos(a,edgeRadius(1,a)),qe=pos(b,edgeRadius(1,b))
 poly([p(foot+run),q(foot+run),qe,pe],0,y,0xc7c3b3)
 const back=frame(pe,qe)
 back.B(0,0,back.w,.22,.01,y+.19,0xe3e4df)
 back.B(0,0,back.w,.075,y+.96,.068,0x758a86)
 back.S(0,0,back.w,.113,0,y+1)
 for(let k=0;k<=10;k++)back.B(back.w*(k/10-.5),0,.034,.034,y,.963,0x879892)
 for(const t of [a+.066,b-.066]){
  const e=frame(pos(t,foot),pos(t,foot+run))
  for(let j=0;j<=8;j++)e.B(e.w*(j/8-.5),0,.067,.067,.11+j*rise*count/8,1.077,0x8f9e99)
  for(const h of [.69,1.147])add(boxG,e.x,h+rise*count*.5,e.z,Math.hypot(run,rise*count),.074,.065,0xb3bdbc,e.a,0,Math.atan2(rise*count,run))
  e.S(0,0,e.w,.062,0,y+.97)
  const lip=frame(pos(t,foot+run),pos(t,edgeRadius(1,t)))
  lip.B(0,0,lip.w,.073,y+.966,.069,0x94a59f)
  lip.S(0,0,lip.w,.064,0,y+1)
  for(let j=0;j<6;j++)lip.B((j/6-.5)*lip.w,0,.048,.048,y,.984,0x84908e)
 }
}
