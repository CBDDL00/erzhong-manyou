import * as T from 'three'

// The reported 2020 classroom photograph shows the divided writing surface,
// the clock and the inscription in one view. Reuse one texture across rooms.
let material
const surface=new T.PlaneGeometry(6.51,2.39)
function face(){
 if(material)return material
 const canvas=document.createElement('canvas')
 canvas.width=1560;canvas.height=572
 const c=canvas.getContext('2d')
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function disk(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function line(x0,y0,x1,y1,width,color){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()
 }
 function star(x,y,r,a){
  c.beginPath()
  for(let i=0;i<10;i++){
   const t=a+i*Math.PI/5,rr=i%2?.382*r:r
   c.lineTo(x+rr*Math.cos(t),y+rr*Math.sin(t))
  }
  c.closePath();c.fillStyle='#ffdc59';c.fill()
 }
 rect(694,7,172,114,'#cb2429')
 star(722.5,35.5,17,-Math.PI/2)
 for(const [x,y] of [[751,18],[762,30],[762,47],[751,58]])star(x,y,5.7,Math.atan2(35.5-y,722.5-x))
 c.font='bold 62px KaiTi, STKaiti, "Microsoft YaHei", serif'
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#9a362d'
 for(const [x,label] of [[433,'爱国爱校'],[1097,'立志成才']]){
  for(let i=0;i<4;i++)c.fillText(label[i],x+(i-1.5)*99,65)
 }
 const cx=1393,cy=73
 disk(cx,cy,61,'#505556');disk(cx,cy,55,'#f7f5e9')
 for(let j=0;j<60;j++){
  const a=j*Math.PI/30,b=j%5?45:39
  line(cx+b*Math.sin(a),cy-b*Math.cos(a),cx+49*Math.sin(a),cy-49*Math.cos(a),j%5?1:3,'#3c4544')
 }
 line(cx,cy,cx-23,cy-16,5,'#243736');line(cx,cy,cx+36,cy-20,3,'#393e3e')
 disk(cx,cy,4,'#26342f')
 rect(6,148,1548,420,'#533e33')
 for(let k=0;k<4;k++){
  const x=16+382*k
  rect(x,159,380,397,k===1||k===2?'#907660':'#786251')
  const panel=c.createLinearGradient(x,0,x+375,0)
  panel.addColorStop(0,'#1d4941');panel.addColorStop(.6,k<2?'#375e50':'#305447');panel.addColorStop(1,'#23483f')
  rect(x+6,166,367,381,panel)
  for(let j=0;j<58;j++){
   const u=x+41+(j*137)%258,v=181+(j*49)%346
   line(u-22,v,u+61,v+Math.sin(j)*17,6+j%9,'rgba(180,209,193,.019)')
  }
 }
 rect(6,557,1548,9,'#b2aba1')
 c.textAlign='left';c.font='italic 30px Georgia,serif';c.fillStyle='#c8d7c7'
 c.fillText('y = a x² + b x + c',57,220)
 line(61,401,343,401,2,'#c2d3c5');line(187,253,187,509,2,'#c2d3c5')
 c.beginPath();c.moveTo(62,279);c.quadraticCurveTo(183,645,323,254);c.strokeStyle='#cbd7bb';c.lineWidth=3;c.stroke()
 c.fillText('x',327,424);c.fillText('y',199,263)
 const t=new T.CanvasTexture(canvas)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 material=new T.MeshBasicMaterial({map:t,alphaTest:.45})
 return material
}
export function placeBoard(group,px,pz,y,a){
 const mesh=new T.Mesh(surface,face())
 mesh.rotation.y=Math.PI/2-a
 mesh.position.set(px,y,pz)
 group.add(mesh)
 return mesh
}
