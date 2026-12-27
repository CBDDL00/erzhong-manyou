// The north road, the back of the auditorium and the lab apron share
// one low datum. The drop is an estimate, not a surveyed elevation.
export const drop=3
export const lab={x:331.385,z:123.93,a:.137}
const c=Math.cos(lab.a),s=Math.sin(lab.a),hc=Math.cos(.423),hs=Math.sin(.423)
export const labU=(x,z)=>(x-lab.x)*c+(z-lab.z)*s
export const labV=(x,z)=>(z-lab.z)*c-(x-lab.x)*s
export const roadZ=x=>93.8+(x-236.97)*15/120.23
const cross=(x,z)=>z-roadZ(x)
// The exposed end of J7 sits between the lab and the descending path.
// J7 and J6 share an axis. Keep the cut inside the landing's back wall.
export const stairEnd=-34.45
export const stairU=(x,z)=>labU(x,z)+28.717
export const stairV=(x,z)=>labV(x,z)-26.702
const hallU=(x,z)=>(x-197)*hc-(z-79)*hs
const hallV=(x,z)=>(x-197)*hs+(z-79)*hc
const behind=(x,z)=>(hallU(x,z)-19.62)/.24

// Each convex patch is the minimum of its ramps, clamped to [0,1].
// Overlap takes the deeper cut. Narrow returns are inside retaining walls.
const patches=[
 [behind,(x,z)=>(3.62-cross(x,z))/.36],
 ...[-1,1].map(side=>[(x,z)=>(hallU(x,z)+4)/23,
   (x,z)=>(side*hallV(x,z)-16.19)/.27,(x,z)=>(29-hallV(x,z))/8]),
 // Winding approach to the high path behind building 1, then back down
 // beside the red roof. The paved path stays level across its width.
 [behind,(x,z)=>(237.7-x)/7.92,(x,z)=>(11.4-cross(x,z))/1.7],
 [(x,z)=>(x-266)/22,(x,z)=>(299-x)/5,(x,z)=>(12.7-cross(x,z))/2.45],
 [(x,z)=>(stairU(x,z)+12.3)/1.8,(x,z)=>(4.4-stairU(x,z))/.6,
  (x,z)=>(stairEnd-stairV(x,z))/.18],
 // The cut continues *under* the first floor, up to the three closed
 // walls. The two roads round the annex climb back to the courtyard.
 [(x,z)=>(labU(x,z)+25.43)/.28,(x,z)=>(25.43-labU(x,z))/.28,
  (x,z)=>(9.23-labV(x,z))/.36],
 // Overlap the flat part of both cuts. A gap would put a ridge of
 // grass across the east end of the apron before the uphill turn.
 [(x,z)=>(labU(x,z)-24.2)/.82,(x,z)=>(34-cross(x,z))/24.3]
].map(patch=>[...patch,(x,z)=>(z-34)/6,x=>(408-x)/15])
export function northGrade(x,z){
 let depth=0
 for(const patch of patches){
  let cut=1
  for(const plane of patch){
   cut=Math.min(cut,plane(x,z))
   if(cut<=depth)break
  }
  depth=Math.max(depth,cut)
  if(depth===1)break
 }
 return -drop*depth
}

// Shear the top of a retaining wall to meet the verge. Keeping the
// ends plumb avoids triangular gaps where the sloping wall turns flat.
export function retainingFace({boxG,mergePaint},frame,left,right,depth,tint){
 const face=boxG.clone().toNonIndexed(),pos=face.attributes.position
 for(let i=0;i<pos.count;i++){
  const end=pos.getX(i)>0?right:left
  pos.setY(i,(pos.getY(i)>0?end+.096:-.04)-drop)
 }
 face.scale(frame.w+.012,1,depth)
 face.rotateY(-frame.a)
 face.translate(frame.x,0,frame.z)
 face.computeVertexNormals()
 mergePaint(face,tint)
}

const zero=()=>0,one=()=>1
// Find a plane that actually crosses this polygon. Splitting only when
// the active ramp changes avoids a grid of cuts through the whole campus.
export function northBreak(points){
 const below=(f,g)=>points.every(([x,,z])=>f(x,z)<=g(x,z)+1e-6)
 const delta=(f,g)=>(x,z)=>f(x,z)-g(x,z)
 let active=zero
 for(const patch of patches){
  if(patch.some(f=>below(f,active)))continue
  let floor=one
  for(const f of patch){
   if(below(floor,f))continue
   if(!below(f,floor))return delta(f,floor)
   floor=f
  }
  if(below(floor,active))continue
  if(!below(active,floor))return delta(floor,active)
  active=floor
 }
}
