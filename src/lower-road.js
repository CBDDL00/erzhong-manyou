// The north road, the back of the auditorium and the lab apron share
// one low datum. The drop is an estimate, not a surveyed elevation.
export const drop=3
export const lab={x:331.385,z:123.93,a:.137}
const c=Math.cos(lab.a),s=Math.sin(lab.a),hc=Math.cos(.423),hs=Math.sin(.423)
export const labU=(x,z)=>(x-lab.x)*c+(z-lab.z)*s
export const labV=(x,z)=>(z-lab.z)*c-(x-lab.x)*s
export const roadZ=x=>93.8+(x-236.97)*15/120.23
const cross=(x,z)=>z-roadZ(x)
// The exposed end of J7 sits between the lab and the bank beside the road.
// J7 and J6 share an axis. Keep the cut inside the landing's back wall.
export const stairEnd=-34.45
export const stairU=(x,z)=>labU(x,z)+28.717
export const stairV=(x,z)=>labV(x,z)-26.702
// The two drives start on Lide Road and meet behind the auditorium.
// Offsets let the walking checks exercise the sides as well as the centre.
const hallPoint=([u,v])=>[197+hc*u+hs*v,79-hs*u+hc*v]
export const hallRoute=(offset=0)=>[
 [-27,-19.25-offset],[22.08+offset,-19.25-offset],[22.08+offset,19.86+offset],[-27,19.86+offset]
].map(hallPoint)
export const hallRoad=hallRoute()
export const hallParking=[[24.3,-19.92],[24.3,16.43],[31.05,16.43],[31.05,-19.92]].map(hallPoint)
const corner=(v,start)=>Array.from({length:9},(_,k)=>{
 const a=start+k*Math.PI/16
 return [20.12+4.18*Math.cos(a),v+4.18*Math.sin(a)]
})
export const hallAsphalt=[
 [-23.55,-21.82],...corner(-17.64,-Math.PI/2),...corner(18.38,0),[-23.55,22.56],
 [-23.55,17.16],[19.93,17.16],[19.93,-16.68],[-23.55,-16.68]
].map(hallPoint)
const hallU=(x,z)=>(x-197)*hc-(z-79)*hs
const hallV=(x,z)=>(x-197)*hs+(z-79)*hc
const behind=(x,z)=>(hallU(x,z)-19.62)/.24

// Each convex patch is the minimum of its ramps, clamped to [0,1].
// Overlap takes the deeper cut. Narrow returns are inside retaining walls.
const patches=[
 [behind,(x,z)=>(3.62-cross(x,z))/.36],
 ...[-1,1].map(side=>[(x,z)=>(hallU(x,z)+4)/23,
   (x,z)=>(side*hallV(x,z)-16.19)/.27,(x,z)=>(29-hallV(x,z))/5.8]),
 // The bank meets the road shoulder at 3.2 m and the teaching wing at
 // 13 m. Ease the slope near the top and toe, including the lawn at the bend.
 ...[(x,z)=>(13-cross(x,z))/15,(x,z)=>(11.86-cross(x,z))/7.32].map(slope=>[
  (x,z)=>(x-222-(z-100))/6.35,(x,z)=>(hallV(x,z)-20.7)/2.4,
  (x,z)=>(301.62-x)/4.1,slope,(x,z)=>(18.2-cross(x,z))/15]),
 // Wrap the lawn around the end of the spiral's paved landing. The sharp
 // vertical cut only remains inside the wall supporting the upper gallery.
 [x=>(x-287.84)/8.1,(x,z)=>(-31.1-stairV(x,z))/3.51,
  (x,z)=>(-3.76-stairU(x,z))/1.08],
 [(x,z)=>(stairU(x,z)+5.15)/.25,(x,z)=>(4.4-stairU(x,z))/.6,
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
