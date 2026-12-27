import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// This small room has no direct sun. Approximate the bounce from the
// balcony in room space, without introducing lights into the campus scene.
function finish(shader){
 shader.vertexShader='varying vec3 roomPos,roomN;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 roomPos=(instanceMatrix*vec4(transformed,1.)).xyz;
 mat3 basis=mat3(instanceMatrix);
 roomN=normalize(basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
 `)
 shader.fragmentShader='varying vec3 roomPos,roomN;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 n=normalize(roomN);
 float d=-roomPos.z, x=abs(roomPos.x), y=roomPos.y;
 float day=smoothstep(2.4,8.6,d);
 float light=.69+.18*n.y-.12*n.z+.26*day;
 light+=.19*max(0.,-n.z)*smoothstep(1.5,6.1,d);
 light*=.72+.28*smoothstep(0.,.38,y+.39*abs(n.y));
 if(d>1.55&&d<6.09&&x>.95&&y<1.68){
  float below=smoothstep(.0,.82,1.83-x);
  float under=(.52+.48*below)*(.78+.22*smoothstep(.0,.38,1.54-y));
  float end=smoothstep(.0,.12,min(d-1.55,6.09-d));
  light*=mix(1.,under,end*smoothstep(.95,1.,x)*smoothstep(0.,.07,1.68-y));
 }
 if(d>6.32){
  // Soften the recesses around the wet-room corners and under the vanity.
  float intoStall=smoothstep(.89,2.37,-roomPos.x);
  float across=min(abs(d-7.4),min(8.49-d,d-6.32));
  light*=1.-intoStall*(.37-.14*smoothstep(.0,.28,across+abs(n.z)));
  if(roomPos.x>1.13&&y<.64)light*=1.-.47*smoothstep(1.13,1.49,x);
  if(y<.025){
   float bucket=min(distance(roomPos.xz,vec2(.46,-8.26)),distance(roomPos.xz,vec2(.93,-8.26)));
   light*=.52+.48*smoothstep(.13,.34,bucket);
   light*=.73+.27*smoothstep(.0,.26,across);
  }
 }
 if(y<.03&&d<6.32){
  float steps=length(max(vec2(.77-x,abs(d-3.8)-.28),vec2(0.)));
  light*=.62+.38*smoothstep(.0,.27,steps);
  light+=.34*smoothstep(3.35,6.31,d)*(1.-smoothstep(.33,.84,x));
 }
 float edge=min(1.97-x+abs(n.x),min(3.43-y+abs(n.y),d+abs(n.z)));
 light*=.68+.32*smoothstep(0.,.4,edge);
 outgoingLight*=light*mix(vec3(1.04,1.,.96),vec3(.96,.99,1.05),day);
 #include <opaque_fragment>
 `)
}

export function texture(w,h,paint){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}

// All dimensions are in the room frame. Batch by geometry and finish so
// the fine metalwork, fabric, taps and fittings cost few draw calls.
export function parts(root){
 const cube=new T.BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,2,.135)
 const tube=new T.CylinderGeometry(1,1,1,12),sphere=new T.SphereGeometry(.5,14,10)
 const queue=new Map(),up=new T.Vector3(0,1,0)
 const v=(x,d,y)=>new T.Vector3(x,y,-d)
 function add(geo,pos,scale,color,map,q){
  const key=geo.id+'/'+(map?.id??'-')
  if(!queue.has(key))queue.set(key,{geo,map,items:[]})
  queue.get(key).items.push([new T.Matrix4().compose(pos,q||new T.Quaternion(),scale),color])
 }
 function block(geo){
  return (x,d,w,l,b,h,c,map,angle=0)=>add(geo,v(x,d,b+h/2),new T.Vector3(w,h,l),c,map,
   angle?new T.Quaternion().setFromAxisAngle(up,angle):null)
 }
 function rod(p,q,r,c){
  const a=v(...p),b=v(...q),dir=b.clone().sub(a)
  add(tube,a.lerp(b,.5),new T.Vector3(r,dir.length(),r),c,null,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
 }
 function line(points,r,c){
  for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c)
 }
 function glass(x,d,w,l,b,h,angle=0,opacity=.17){
  const pane=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x8cbad1,transparent:true,opacity,depthWrite:false}))
  pane.position.copy(v(x,d,b+h/2))
  pane.scale.set(w,h,l)
  pane.rotation.y=angle
  root.add(pane)
  return pane
 }
 function flush(){
  for(const {geo,map,items} of queue.values()){
   const material=new T.MeshBasicMaterial({map:map||null})
   material.onBeforeCompile=finish
   const batch=new T.InstancedMesh(geo,material,items.length)
   items.forEach(([matrix,c],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,new T.Color(c))})
   root.add(batch)
  }
  queue.clear()
 }
 return {box:block(cube),soft:block(round),oval:block(sphere),rod,line,glass,flush}
}
