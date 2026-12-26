import * as T from 'three'
// Slopes are inferred from the films. Units are local model metres, not surveyed levels.
const rise=(x,z)=>(z-155-.137*(x-200))*(2.32/19)
const edge=(x,z)=>(x-198)*.21
// On the classroom side the street sits one storey above the garage.
const c=Math.cos(.137),s=Math.sin(.137)
const u=(x,z)=>(x-296.82)*c+(z-194.015)*s
const lower=[(x,z)=>((z-194.015)*c-(x-296.82)*s-.92)*.57,
 (x,z)=>(u(x,z)-46.1)*.262,(x,z)=>(-u(x,z)-46.1)*.262]
export function grade(x,z){
 const old=Math.min(rise(x,z),edge(x,z),2.32)
 if(old<=0)return 0
 if(x<236||x>359||z>210)return old
 return Math.max(0,Math.min(old,Math.max(lower[0](x,z),lower[1](x,z),lower[2](x,z))))
}
// Split triangles at every grade break. Even overlapping footpaths/kerbs follow
// exactly the same surface, without bending walls or pitching buildings.
const cuts=[rise,edge,(x,z)=>rise(x,z)-2.32,(x,z)=>edge(x,z)-2.32,(x,z)=>edge(x,z)-rise(x,z)]
const allCuts=cuts.concat(...lower.map(f=>[f,(x,z)=>f(x,z)-2.32,(x,z)=>f(x,z)-rise(x,z)]),
 (x,z)=>lower[0](x,z)-lower[1](x,z),(x,z)=>lower[0](x,z)-lower[2](x,z))
export function drape(input){
 input.computeBoundingBox()
 const {min,max}=input.boundingBox
 const planes=max.x>235&&min.x<359&&max.z>156&&min.z<211?allCuts:cuts
 const g=input.index?input.toNonIndexed():input
 const a=g.attributes.position, out=[]
 function split(pts,k){
  for(;k<planes.length;k++){
   let ds=pts.map(([x,y,z])=>planes[k](x,z))
   if(Math.min(...ds)>-1e-6||Math.max(...ds)<1e-6)continue
   let left=[],right=[]
   for(let i=0;i<pts.length;i++){
    let j=(i+1)%pts.length,p=pts[i],d=ds[i]
    if(d<=0)left.push(p)
    if(d>=0)right.push(p)
    if(d*ds[j]<0){
     let t=d/(d-ds[j]), m=p.map((v,n)=>v+t*(pts[j][n]-v))
     left.push(m);right.push(m)
    }
   }
   split(left,k+1);split(right,k+1);return
  }
  for(let i=2;i<pts.length;i++)for(let [x,y,z] of [pts[0],pts[i-1],pts[i]])out.push(x,y+grade(x,z),z)
 }
 for(let i=0;i<a.count;i+=3)split([i,i+1,i+2].map(j=>[a.getX(j),a.getY(j),a.getZ(j)]),0)
 const r=new T.BufferGeometry()
 r.setAttribute('position',new T.Float32BufferAttribute(out,3))
 r.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(out.length/3*2),2))
 r.computeVertexNormals()
 return r
}
