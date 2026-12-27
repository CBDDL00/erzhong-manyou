import {northGrade,northBreak} from './lower-road'
import {bay} from './long-plan'
import {pitHalf,pitStart,pitEnd} from './center-stair'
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
 if(x>165&&z<152)return northGrade(x,z)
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
// Cut the ground mesh only, retaining the street datum on the walls
// and upper slab. Split before discarding so the tunnel has clean edges.
const v=(x,z)=>(z-194.015)*c-(x-296.82)*s
const pit=[(x,z)=>u(x,z)-bay+pitHalf,(x,z)=>bay+pitHalf-u(x,z),
 (x,z)=>v(x,z)-pitStart,(x,z)=>pitEnd-v(x,z)]
export function drape(input,northOnly=false){
 const height=northOnly?northGrade:grade
 input.computeBoundingBox()
 const {min,max}=input.boundingBox
 const north=max.x>165&&min.z<152&&northBreak([[min.x,0,min.z],[min.x,0,max.z],[max.x,0,min.z],[max.x,0,max.z]])
 const cutPit=!northOnly&&max.x>288&&min.x<296&&max.z>192&&min.z<209
 const candidates=northOnly?[]:cutPit?allCuts.concat(pit):max.x>235&&min.x<359&&max.z>156&&min.z<211?allCuts:cuts
 // Every cut is affine. A plane with the entire bounding box on one
 // side cannot split any triangle, including those made by earlier cuts.
 const planes=candidates.filter(f=>{
  const a=f(min.x,min.z),b=f(max.x,min.z),c=f(min.x,max.z),d=f(max.x,max.z)
  return Math.min(a,b,c,d)<=-1e-6&&Math.max(a,b,c,d)>=1e-6
 })
 const g=input.index?input.toNonIndexed():input
 const a=g.attributes.position, out=[]
 if(!planes.length&&!cutPit&&!north){
  for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)+height(a.getX(i),a.getZ(i)))
  const result=new T.BufferGeometry()
  result.setAttribute('position',a)
  result.setAttribute('uv',new T.BufferAttribute(new Float32Array(a.count*2),2))
  result.computeVertexNormals()
  return result
 }
 function split(pts,k){
  for(;k<planes.length||north;k++){
   const f=planes[k]??northBreak(pts)
   if(!f)break
   let ds=pts.map(p=>f(p[0],p[2]))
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
  if(cutPit){
   const x=pts.reduce((a,p)=>a+p[0],0)/pts.length,z=pts.reduce((a,p)=>a+p[2],0)/pts.length
   if(pit.every(f=>f(x,z)>0))return
  }
  for(let i=2;i<pts.length;i++)for(let [x,y,z] of [pts[0],pts[i-1],pts[i]])out.push(x,y+height(x,z),z)
 }
 for(let i=0;i<a.count;i+=3)split([i,i+1,i+2].map(j=>[a.getX(j),a.getY(j),a.getZ(j)]),0)
 const r=new T.BufferGeometry()
 r.setAttribute('position',new T.Float32BufferAttribute(out,3))
 r.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(out.length/3*2),2))
 r.computeVertexNormals()
 return r
}
