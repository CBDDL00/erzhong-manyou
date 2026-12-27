import * as T from 'three'
import {openGarage} from './garage'
import {gymWing} from './gym'
import {artsArcade} from './art-wing'
import {dormPodium} from './mingde'
import {gateApproach} from './shelter'
import {placeBoard} from './classroom-board'
import {bowen} from './bowen'
import {redGallery} from './red-gallery'
import {teachingWing, streetDetails} from './teaching'
import {auditorium, curvedRooms, volleyballHall} from './venues'

export const stops = new Map()
const zones=[], batches=[],walkUpdates=[]
export function updateDoors(position,dt){
 for(const animate of walkUpdates)animate(position,dt)
}
const ivory=0xf3f2ea, trim=0xb8c8ca, black=0x31434b
const unit=new T.BoxGeometry(), dummy=new T.Object3D(), colour=new T.Color()
const cloth=new T.MeshLambertMaterial()
const light=new T.MeshBasicMaterial()
const pane=new T.PlaneGeometry()
const roundG=new T.CylinderGeometry(1,1,1,16)
const stainless=new T.MeshPhongMaterial({color:0xa6b0b6,specular:0xffffff,shininess:42})
const skyTint=new T.MeshBasicMaterial({color:0x527587,transparent:true,opacity:.57,depthWrite:false})
// Diffuse bounce and fine floor joints for the furniture and interior lining.
// Leave the outside masonry on the original sun and shadow material.
cloth.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 roomPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 roomPoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 `)
 shader.fragmentShader='varying vec3 roomPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 n=abs(normalize(cross(dFdx(roomPoint),dFdy(roomPoint))));
 float nearFactor=1.-smoothstep(12.,42.,length(vViewPosition));
 vec2 grid=roomPoint.xz*1.25;
 vec2 dist=abs(fract(grid+.5)-.5);
 vec2 aa=smoothstep(vec2(0.),max(fwidth(grid),vec2(.018)),dist);
 float grout=1.-min(aa.x,aa.y);
 vec3 pigment=diffuseColor.rgb;
 float pools=.5+.5*cos(roomPoint.x*1.6)*cos(roomPoint.z*1.6);
 outgoingLight+=pigment*vec3(.31,.275,.24)*(.8+.29*pools);
 if(n.y>.96&&pigment.b>.37&&pigment.r>.44)outgoingLight*=1.-.11*nearFactor*grout;
 if(pigment.r>pigment.b*2.&&pigment.g>pigment.b*1.45)
  outgoingLight*=1.+.045*sin((roomPoint.z+roomPoint.y*.06)*198.+sin(roomPoint.x*3.4)*3.)*nearFactor;
 #include <opaque_fragment>
 `)
}
export function insideLevel(x,z,y){
 for(const zone of zones){
  if(Math.abs(zone.x-x)>zone.r||Math.abs(zone.z-z)>zone.r)continue
  const u=(x-zone.x)*zone.c+(z-zone.z)*zone.s,v=(z-zone.z)*zone.c-(x-zone.x)*zone.s
  const local=zone.surface(u,v,y-zone.base)
  if(local!==undefined)return {height:local+zone.base,name:zone.title(u,v,local)}
 }
}
export function updateRooms(pos,mono){
 for(const batch of batches){
  const {p,r}=batch
  if(!batch.mesh&&!mono&&p.distanceToSquared(pos)<r*r){
   batch.mesh=batch.create()
   batch.create=null
  }
  if(batch.mesh)batch.mesh.visible=!mono&&batch.p.distanceToSquared(pos)<batch.r*batch.r
 }
}
export function indoorKit(draw){
 const {local,sign,level,details}=draw
 function room(x,z,a=0){
  const {P,B,S}=local(x,z,a),base=level(x,z),s=Math.sin(a),c=Math.cos(a)
  const groups=new Map()
  function inRoom(u,v,w,d,b,h,tint,rot=0,lit=false,lean=0){
   const [px,pz]=P(u,v)
   const key=[Math.floor(u/16),Math.floor(v/16),Math.floor(b/4),lit].join('/')
   let bucket=groups.get(key)
   if(!bucket){bucket={lit,items:[],p:new T.Vector3(px,base+b+h/2,pz),radius:0};groups.set(key,bucket)}
   // Retain dimensions only. Colliders, doors and destinations are registered immediately.
   const y=base+b+h/2
   bucket.radius=Math.max(bucket.radius,Math.hypot(px-bucket.p.x,y-bucket.p.y,pz-bucket.p.z)+Math.hypot(w,h,d)/2)
   bucket.items.push([px,y,pz,w,h,d,-a-rot,lean,tint])
  }
  function finish(){
   for(const bucket of groups.values()){
    const batch={p:bucket.p,r:57+bucket.radius*2,create(){
     const {lit,items}=bucket
     const mesh=new T.InstancedMesh(unit,lit?light:cloth,items.length)
     items.forEach(([px,y,pz,w,h,d,angle,lean,tint],i)=>{
      dummy.position.set(px,y,pz);dummy.scale.set(w,h,d)
      dummy.rotation.set(0,angle,lean,'YXZ');dummy.updateMatrix()
      mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,colour.setHex(tint))
     })
     mesh.computeBoundingSphere()
     batch.p=mesh.boundingSphere.center
     batch.r=mesh.boundingSphere.radius+57
     details.add(mesh)
     return mesh
    }}
    batches.push(batch)
   }
   groups.clear()
  }
  function slab(u,v,w,d,b,h,col=ivory){
   B(u,v,w,d,b,h,col);S(u,v,w,d,b,b+h)
  }
  function solid(u,v,w,d,b,h,col=ivory){
   inRoom(u,v,w,d,b,h,col);S(u,v,w,d,b,b+h)
  }
  function tag(u,v,y,w,h,rot,text,bg,fg){
   const [px,pz]=P(u,v)
   sign([px,y,pz],w,h,a+rot,text,bg,fg)
  }
  function rail(u,v,w,y){
   const [px,pz]=P(u,v)
   const mesh=new T.Mesh(roundG,stainless)
   mesh.position.set(px,base+y,pz)
   mesh.rotation.set(0,-a,Math.PI/2,'YXZ')
   mesh.scale.set(.053,w,.053)
   details.add(mesh)
  }
  function board(u,v,y,scale=1){
   const [px,pz]=P(u,v)
   batches.push({p:new T.Vector3(px,base+y,pz),r:46,create:()=>{
    const face=placeBoard(details,px,pz,base+y,a)
    face.scale.setScalar(scale)
    return face
   }})
  }
  function glass(u,v,w,b,h){
   // Exterior sky reflection. The indoor view through the window is clear.
   const [px,pz]=P(u,v),mesh=new T.Mesh(pane,skyTint)
   mesh.position.set(px,base+b+h/2,pz)
   mesh.scale.set(w,h,1)
   mesh.rotation.y=Math.PI-a
   details.add(mesh)
  }
  function stop(id,name,desc,u,v,y,angle,options={}){
   const [px,pz]=P(u,v)
   stops.set(id,{id,name,desc,x:px,z:pz,y:base+y,turn:angle-a,...options})
  }
  function zone(r,surface,title){
   zones.push({x,z,c,s,r,base,surface,title})
  }
  function lamp(u,v,y,w=1.38,d=.23){
   inRoom(u,v,w+.11,d+.1,y-.07,.075,0x889799)
   inRoom(u,v,w,d,y-.11,.045,0xfff8db,0,true)
  }
  // A clear opening, flanked by a pair of real inward-folding door leaves.
  function door(u,v,y,width,ht,sgn=1){
   const half=width/2
   for(const t of [-1,1]){
    const q=u+t*half
    B(q,v,.11,.26,y,ht,black)
    B(q,v-sgn*.53,.085,1.07,y,ht-.04,0x739199)
    B(q,v-sgn*1.04,.11,.092,y,ht-.04,black)
    B(q-t*.09,v-sgn*.86,.046,.059,y+.75,.63,trim)
    for(let top of [.05,.9,ht-.17])B(q,v-sgn*.53,.108,1.08,y+top,.096,black)
   }
   B(u,v,width+.23,.27,y+ht-.08,.13,black)
   inRoom(u,v,width,.45,y-.004,.021,0x989785)
  }
  function plant(u,v,y,k=1){
   const p=P(u,v)
   draw.tube(...p,.27*k,y,.46*k,0xb98163)
   draw.tube(...p,.31*k,y+.39*k,.092*k,0xf4e3bd)
   for(let j=0;j<8;j++){
    const b=j*2.39
    draw.add(draw.ballG,p[0]+.2*k*Math.sin(b),y+k*(.64+.07*(j%4)),p[1]+.2*k*Math.cos(b),.13*k,(j%3?.36:.49)*k,.123*k,[0x699349,0x377451,0x4b8549][j%3],b,.42)
   }
  }
  // Build a detailed room only when the camera approaches it. Its surfaces
  // and collisions are registered separately, even on a direct visit.
  function detail(u,v,y,r,build){
   const [px,pz]=P(u,v)
   batches.push({p:new T.Vector3(px,base+y,pz),r,create(){
    const group=build()
    details.add(group)
    return group
   }})
  }
  return {x,z,a,base,P,B,S,M:inRoom,finish,slab,solid,stop,zone,lamp,tag,door,plant,glass,rail,board,detail}
 }
 const api={...draw,room,onWalk:fn=>walkUpdates.push(fn)}
 return {
  room,
  bowen:(...args)=>bowen(api,...args),
  redGallery:(...args)=>redGallery(api,...args),
  school:(...args)=>teachingWing(api,...args),
  road:()=>streetDetails(api),
  approach:()=>gateApproach(api),
  garage:()=>openGarage(api),
  gym:pts=>gymWing(api,pts),
  arts:pts=>artsArcade(api,pts),
  mingde:(...args)=>dormPodium(api,...args),
  hall:()=>auditorium(api),
  curve:(...args)=>curvedRooms(api,...args),
  volley:()=>volleyballHall(api)
 }
}
