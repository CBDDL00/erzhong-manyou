import * as T from 'three'

// Pair of inward-folding iron grille leaves at the upper landing. They
// fold against the corridor side of the parapet, outside the stair path.
export function landingGate(draw,f,{x,z,front,opening,deck}){
 const v=front-z+.621,axis=opening-.089,length=axis-.021
 const paint=0x34494d,edge=0x637575,grip=0xa9b5af
 const leaves=[],mat=new T.MeshStandardMaterial({roughness:.6,metalness:.21})
 const unit=new T.BoxGeometry()
 const barrier=f.S(0,v,2*axis,.081,deck,deck+2.21)
 const height=2.25
 for(const side of [-1,1]){
  const u=side*(opening-.035)
  f.slab(u,v,.105,.111,deck,height+.04,paint)
  f.B(u,v,.151,.157,deck,.161,edge)
  f.B(u,v-.283,.084,.56,deck+1.024,.085,paint)
  for(const y of [.27,1.949])f.B(u,v+.057,.107,.071,deck+y,.155,edge)
  const parts=[]
  function strip(at,y,l,h,d,c=paint,dz=0){
   const m=new T.Matrix4().makeScale(l,h,d)
   m.setPosition(-side*at,y,dz)
   parts.push([m,c])
  }
  for(const at of [.025,length-.025])strip(at,1.141,.05,2.153,.064)
  for(const y of [.093,.31,1.04,1.155,1.935,2.186])strip(length/2,y,length,.047,.056)
  for(let j=1;j<9;j++){
   const at=.02+j*(length-.04)/9
   strip(at,1.14,.023,2.047,.033)
   if(j%2===0)strip(at,2.059,.042,.06,.042,edge)
  }
  strip(length-.121,1.098,.158,.17,.068,edge)
  for(const s of [-1,1]){
   strip(length-.121,1.109,.032,.31,.031,grip,.095*s)
   for(const y of [.974,1.243])strip(length-.121,y,.031,.029,.075,grip,.064*s)
  }
  const leaf=new T.InstancedMesh(unit,mat,parts.length)
  parts.forEach(([matrix,tint],i)=>{
   leaf.setMatrixAt(i,matrix)
   leaf.setColorAt(i,new T.Color(tint))
  })
  leaf.position.set(x+side*axis,deck,front+.621)
  leaf.castShadow=true;leaf.receiveShadow=true
  leaf.name=side<0?'艺术楼二楼铁门西扇':'艺术楼二楼铁门东扇'
  draw.details.add(leaf)
  leaves.push({leaf,side})
 }
 f.B(0,v,opening*2+.097,.113,deck+height,.092,paint)
 f.B(0,v,opening*2+.116,.131,deck+height+.089,.024,edge)
 let open=0
 draw.onWalk((p,dt)=>{
  const distance=p?Math.hypot(p.x-x,p.z-front-.621):Infinity
  const near=p&&p.y>deck-1.57&&p.y<deck+1.5&&distance<(open?3.83:3.52)
  // Handle direct arrivals on the landing as well as continuous movement.
  if(!p||distance>8)open=0
  else if(near&&distance<1.54)open=1
  else open=T.MathUtils.clamp(open+(near?1:-1)*dt*3.65,0,1)
  const swing=open*open*(3-2*open)*Math.PI*.994
  for(const {leaf,side} of leaves)leaf.rotation.y=side*swing
  barrier.open=open>.36
 })
}
