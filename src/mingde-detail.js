import * as T from 'three'

// Close-up finishes share the indoor kit's distance culling. Geometry stays
// in Mingde's u/v frame, with heights measured from the local walking level.
export function finishDetail(f,name,u,v,level,radius,build){
 f.detail(u,v,level+1.6,radius,()=>{
  const group=new T.Group(),batches=new Map()
  group.name=name
  group.position.set(f.x,f.base+level,f.z)
  group.rotation.y=-f.a
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,10)
  const diffuse=new T.MeshLambertMaterial({side:T.DoubleSide})
  const up=new T.Vector3(0,1,0)
  function put(geo,x,z,y,w,h,d,color,rotation,metal=false){
   const key=geo.id+(metal?'/steel':'')
   if(!batches.has(key))batches.set(key,{geo,metal,items:[]})
   const m=new T.Matrix4().compose(new T.Vector3(x,y,z),rotation||new T.Quaternion(),new T.Vector3(w,h,d))
   batches.get(key).items.push([m,color])
  }
  function box(x,z,w,d,y,h,c,metal=false,angle=0){
   put(cube,x,z,y+h/2,w,h,d,c,angle?new T.Quaternion().setFromAxisAngle(up,angle):null,metal)
  }
  function rod([x,z,y],[X,Z,Y],r,c=0xffffff,metal=true){
   const delta=new T.Vector3(X-x,Y-y,Z-z),l=delta.length()
   put(tube,(x+X)/2,(z+Z)/2,(y+Y)/2,r,l,r,c,new T.Quaternion().setFromUnitVectors(up,delta.normalize()),metal)
  }
  function panel(map,x,z,y,w,h,angle,horizontal=false){
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
   mesh.position.set(x,y,z)
   mesh.rotation.set(horizontal?-Math.PI/2:0,angle,0,'YXZ')
   group.add(mesh)
  }
  build({box,put,rod,panel})
  for(const {geo,metal,items} of batches.values()){
   const mesh=new T.InstancedMesh(geo,metal?steel():diffuse,items.length)
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
   group.add(mesh)
  }
  return group
 })
}

// A slightly folded leaf, with a central ridge and a curved tip.
export function foliage({put}){
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute([
  0,0,0, -.46,.34,.29, 0,.45,.3, .46,.34,.29,
  -.38,.5,.64, 0,.58,.64, .38,.5,.64, 0,.29,1
 ],3))
 shape.setIndex([0,2,1,0,3,2,1,2,4,2,5,4,2,3,6,2,6,5,4,5,7,5,6,7])
 shape.computeVertexNormals()
 return (u,v,y,a,w,h,l,c,tilt=0)=>put(shape,u,v,y,w,h,l,c,new T.Quaternion().setFromEuler(new T.Euler(tilt,a,0,'YXZ')))
}

export function paint(w,h,fn){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 fn(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}

// A pale sky above the dark corridor and a warm floor below. The same
// reflection runs along the handrails, cubby edges and curved taps.
let polished
function steel(){
 if(!polished){
  const matcap=paint(128,128,(ctx,w,h)=>{
   const g=ctx.createLinearGradient(0,0,12,h)
   for(const [y,c] of [[0,'#627075'],[.13,'#d7dfe4'],[.24,'#fcffff'],[.32,'#818c92'],[.385,'#ecf3f6'],[.43,'#919899'],[.49,'#44484a'],[.57,'#878688'],[.64,'#ded9d0'],[.81,'#878680'],[1,'#353838']])g.addColorStop(y,c)
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  })
  polished=new T.MeshMatcapMaterial({matcap})
 }
 return polished
}

export function seedRandom(seed){
 return ()=>{seed=seed*16807%2147483647;return seed/2147483647}
}
