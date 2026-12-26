import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'

// The visitor and the sleeping student have independent skeletons.
// Load the original model only once, even during a mobile cold start.
let alcove,rest
export function prepareSleeper(rig){
 rest=clone(rig)
 if(alcove)seat()
}
function seat(){
 const doll=rest
 if(!doll||alcove.getObjectByName('午睡的奶娃'))return
 doll.name='午睡的奶娃'
 doll.scale.setScalar(.86)
 doll.position.set(122.035,22.685,113.851)
 doll.rotation.y=.205
 const part=n=>doll.getObjectByName(n)
 part('Body').rotation.x=1.043
 part('Pear').rotation.y=.44
 for(const s of ['L','R']){
  part('Hip'+s).rotation.x=-1.46
  part('Knee'+s).rotation.x=1.54
  part('Shoulder'+s).rotation.x=-2.012
  part('Shoulder'+s).rotation.z=(s==='L'?.14:-.14)
  part('Eye'+s).scale.y=.145
 }
 doll.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 alcove.add(doll)
 rest=null
}
export function studyCorner(draw,f,y){
 alcove=draw.details
 seat()
 const {S,M}=f,oak=0xbc8853,walnut=0x6e4230,iron=0x2e383e,brass=0xcb9b51
 const block=(x,z,w,d,h,b,c,r=0,lit=false,tilt=0)=>M(x,z,w,d,y+h,b,c,r,lit,tilt)
 // Bent plywood chair and steel-frame school desk.
 S(122.12,114.23,1.63,1.56,y,y+1.098)
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   block(122.12+s*.709,114.61+t*.285,.044,.047,0,.672,iron)
   block(122.02+s*.193,113.82+t*.167,.038,.039,0,t<0?.926:.45,iron)
  }
  block(122.12+s*.71,114.61,.051,.572,.088,.042,iron)
 }
 block(122.02,113.82,.49,.426,.406,.058,oak)
 block(122.02,113.646,.482,.055,.753,.205,walnut)
 block(122.12,114.61,1.55,.69,.576,.09,walnut)
 block(122.12,114.61,1.61,.743,.666,.067,oak)
 block(122.12,114.986,1.6,.014,.672,.024,brass)
 function paper(x,z,a,h){
  block(x,z,.29,.379,h,.005,0xfff5dd,a)
  function stroke(u,v,w,d,col){
   block(x+u*Math.cos(a)-v*Math.sin(a),z+v*Math.cos(a)+u*Math.sin(a),w,d,h+.005,.0019,col,a)
  }
  stroke(0,.153,.15,.011,0x554e42)
  stroke(0,.13,.254,.002,0x8a745c)
  for(let j=0;j<12;j++){
   const q=.109-j*.023
   stroke(-.119,q,.011,.006,0x463f3b)
   for(let i=0;i<2;i++)stroke(-.067+.113*i,q,i?.077+.027*Math.cos(j):.074,.003,0x887869)
   if(!(j%3))stroke(.089,q-.008,.045,.003,0xa22f2b)
  }
 }
 paper(121.964,114.684,.24,.735);paper(122.506,114.603,-.21,.74);paper(122.416,114.627,.105,.749)
 block(122.647,114.543,.018,.207,.754,.014,0x303945,-.53)
 block(122.688,114.624,.019,.05,.758,.016,0xaa884f,-.53)
 // A cone shade with a warm bulb, pools of light baked onto desk and wall.
 const lampX=121.568,lampZ=114.738
 draw.tube(lampX,lampZ,.137,y+.734,.039,0x284f4d,true)
 draw.tube(lampX,lampZ,.016,y+.769,.367,brass)
 block(121.645,lampZ,.26,.037,1.208,.033,0x274541,0,false,.616)
 const shade=new T.Mesh(new T.CylinderGeometry(.075,.158,.162,24,1,true),new T.MeshPhongMaterial({color:0x286654,side:T.DoubleSide,shininess:75}))
 shade.position.set(121.766,y+1.21,lampZ)
 alcove.add(shade)
 draw.tube(121.766,lampZ,.076,y+1.284,.031,brass,true)
 block(121.774,lampZ,.159,.137,1.115,.018,0xffe3a3,0,true)
 const glow=document.createElement('canvas');glow.width=glow.height=128
 const ctx=glow.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'rgba(255,199,82,.62)');gradient.addColorStop(1,'rgba(255,171,73,0)')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 const pool=new T.Mesh(new T.PlaneGeometry(.919,.667),new T.MeshBasicMaterial({map:new T.CanvasTexture(glow),blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 pool.rotation.x=-Math.PI/2;pool.position.set(121.846,y+.762,114.612);alcove.add(pool)
 // An uneven quilt with stitched stripes and two scuffed canvas shoes.
 const cloth=new T.PlaneGeometry(1.08,.626,42,32),p=cloth.attributes.position,cols=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),v=p.getY(i),s=.56+.34*Math.sin(x*17+v*6)+.1*Math.sin(v*23)
  p.setXYZ(i,x+.048*Math.sin(v*12),v+.035*Math.sin(x*16),.034+s*.173*(1-.74*Math.pow(x/.54,4)))
  const stripe=Math.abs(Math.sin(x*17))<.32||Math.abs(Math.sin(v*17))<.27
  cols.push(...new T.Color(stripe?0x96b7be:0x476985).toArray())
 }
 cloth.setAttribute('color',new T.Float32BufferAttribute(cols,3));cloth.computeVertexNormals()
 const quilt=new T.Mesh(cloth,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 quilt.rotation.set(-Math.PI/2,-.18,0,'YXZ');quilt.position.set(121.685,y,115.238)
 alcove.add(quilt)
 for(const [x,z,r] of [[122.94,113.99,.26],[123.115,114.164,-.147]]){
  draw.add(draw.ballG,x,y+.042,z,.088,.043,.175,0xe0dacc,r)
  draw.add(draw.ballG,x,y+.092,z,.084,.068,.157,0x222e39,r)
  draw.add(draw.orbG,x+.06*Math.sin(r),y+.137,z-.06,.065,.026,.069,0x15191f,r)
  for(let j=0;j<3;j++)block(x-.033*j*Math.sin(r),z+.033*j,.094,.014,.148-j*.006,.009,0xe6ddd0,r)
 }
}
