import * as T from 'three'

// A small floor drawing designed for the school. The centre in the middle
// of the stone apron also determines the trigger, for either camera mode.
let mark
export function nearHistoryNote(p,active=false){
 if(!p||!mark||p.y<mark.y-.35||p.y>mark.y+2.34)return false
 const dx=p.x-mark.x,dz=p.z-mark.z
 // Do not read the note through the closed doors or from the floor above.
 return dx*mark.nx+dz*mark.nz> -1.16&&dx*dx+dz*dz<(active?2.07:1.736)**2
}
function groundNote(draw,f){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=384
 const pen=canvas.getContext('2d')
 pen.translate(384,192)
 pen.save();pen.scale(1,.49)
 const glow=pen.createRadialGradient(0,0,14,0,0,355)
 glow.addColorStop(0,'rgba(255,106,6,.53)')
 glow.addColorStop(.6,'rgba(238,69,0,.32)')
 glow.addColorStop(1,'rgba(225,76,0,0)')
 pen.fillStyle=glow;pen.fillRect(-360,-360,720,720)
 pen.restore()
 // A split diamond, sun and broken rays, cut as tapered strokes.
 const cuts=[
  [-55,0,0,-78],[0,-78,57,-2],[57,0,7,73],[-7,73,-55,0],
  [-21,1,16,-12],[6,-38,-8,37],[-35,-91,36,-92],
  [-105,-41,-201,-69],[-62,-24,-165,-27],[-74,5,-284,-13],
  [-107,22,-198,25],[-58,34,-181,79],[-132,-72,-193,52],
  [-220,33,-265,52],[-233,-28,-255,22],[-89,-16,-108,55]
 ]
 for(const [x,z,r,s] of cuts.slice(7))cuts.push([-x,z,-r,s])
 pen.lineCap='round';pen.lineJoin='round'
 for(const [w,color,blur] of [[19,'#7c270b',24],[12,'#e84608',16],[6,'#ff9221',9],[2.8,'#fff5aa',3]]){
  pen.shadowBlur=blur;pen.shadowColor='#f65c01';pen.strokeStyle=color;pen.lineWidth=w
  for(const [x,z,r,s] of cuts){
   pen.beginPath();pen.moveTo(x,z);pen.lineTo(.42*x+.58*r+1,.42*z+.58*s-2);pen.lineTo(r,s);pen.stroke()
  }
 }
 pen.fillStyle='#ffb540'
 for(let i=0;i<59;i++)pen.fillRect(Math.sin(73*i)*307,Math.cos(237*i)*81,1+i%6,1+i%3)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const note=new T.Mesh(new T.PlaneGeometry(1.86,.937),new T.MeshBasicMaterial({
  map,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 }))
 const [x,z]=f.P(0,1.18)
 note.name='校史馆门前 · 余烬留言'
 note.rotation.set(-Math.PI/2,-f.a,0,'YXZ')
 note.position.set(x,f.base+.104,z)
 mark={x,z,y:note.position.y,nx:-Math.sin(f.a),nz:Math.cos(f.a)}
 draw.details.add(note)
 let phase=0
 draw.onWalk((p,dt)=>{
  if(!p||Math.abs(p.x-x)+Math.abs(p.z-z)>20)return
  phase+=dt
  note.material.opacity=.92+.065*Math.sin(phase*3.67)+.015*Math.sin(phase*9.31)
 })
}

// Straight inset facade facing the blue spiral. Both door leaves are shut.
export function historyEntrance(draw,west){
 const left=[164.05,160.18],right=[174.95,170.96]
 const face=draw.frame(left,right),center=-4.11,y=.095
 const f=draw.room(...face.P(center,0),face.a)
 const {B,tag,slab,stop}=f
 const tile=0xebece7,cap=0xa2acac,frame=0x293d48,pane=0x486372,bronze=0x94754a
 const corner=[168.86,156.92]
 const room=[left,right,west[13],west[12],west[11],west[10],corner]
 draw.poly(room,0,3.699,tile)
 draw.obstacle(room,.007,3.699)
 const l=-face.w/2-center,r=face.w/2-center
 for(const [a,b] of [[l,-1.32],[1.32,r]]){
  const u=(a+b)/2,w=b-a
  slab(u,0,w,.143,.022,3.676,tile)
  B(u,.089,w,.063,.085,.19,cap)
 }
 slab(0,0,2.65,.149,2.531,1.169,tile)
 slab(0,.061,2.641,.173,y,2.455,frame)
 B(0,.148,2.732,.342,.082,.047,cap)
 B(0,.092,3.42,.062,2.682,.556,frame)
 for(const h of [2.697,3.199])B(0,.132,3.42,.02,h,.024,bronze)
 tag(0,.148,2.951,2.59,.479,0,'校 史 馆',null,'#ffe7af')
 for(const t of [-1,1]){
  const u=t*1.829
  B(u,.086,.832,.046,.338,2.211,frame)
  B(u,.117,.713,.032,.438,2.022,pane)
  B(u,.139,.733,.027,1.786,.054,frame)
  B(u,.122,.862,.084,.316,.064,cap)
  B(t*.624,.159,1.222,.034,.142,2.335,0x455762)
  B(t*.624,.183,1.112,.028,.31,2.088,pane)
  B(t*.633,.211,1.12,.036,.954,.052,bronze)
  B(t*.633,.206,1.121,.034,.888,.015,bronze)
  B(t*.624,.189,1.186,.053,.171,.111,frame)
  B(t*.162,.297,.043,.049,.831,.834,0xe1c390)
  for(const h of [.91,1.54])B(t*.162,.247,.041,.134,h,.039,bronze)
  for(const h of [.406,2.158])B(t*1.232,.19,.048,.077,h,.163,bronze)
 }
 B(0,.161,.023,.077,.129,2.363,0x18262e)
 draw.poly([left,right,[171.22,170.93],[161.58,168.58],[158.76,162.76]],.066,.015,0xc1bfb5)
 for(let i=-2;i<=2;i++)B(i*.704,1.153,.012,2.31,.082,.004,cap)
 groundNote(draw,f)
 stop('history','艺术楼 · 校史馆入口','校史馆门关闭，沿着地面上的亮光往前走',0,4.31,y,Math.PI,{eye:true,tilt:.008})
 // Keep the old bookmark, now facing the shut doors from outside.
 stop('history-in','校史馆 · 门前留言','后退几步离开门口',0,2.75,y,Math.PI,{eye:true,tilt:.425,minor:true})
 f.finish()
 return {left,corner}
}
