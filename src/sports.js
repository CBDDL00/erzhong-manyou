// Model metres in the same frame as map.json. These are scene adjustments,
// kept separate from the source OpenStreetMap features.
import map from '../data/map.json'
export const track = {x:76.4,z:151.4,half:48,r:39.25,inner:30.55}
export const ends = [
 // The north turn has a hard apron, extended straight and trees.
 {s:1,sectors:[[32,180,10]],name:'南看台'}
]
// Cast from each bend to the campus perimeter. The seats grow inward
// from that edge, leaving a varying expanse between the track and steps.
export const depth=.8,rows=5
const limits={}
for(const [s,start,end] of [[-1,0,3],[1,2,7]]){
 limits[s]=[]
 for(let i=start;i<end;i++){
  const [x,z]=map.boundary[i],[xx,zz]=map.boundary[i+1]
  const a=x-track.x,b=s*(z-track.z)-track.half,u=xx-x,v=s*(zz-z)
  limits[s].push([a,b,u,v,a*v-b*u])
 }
}
export function edgeRadius(s,angle){
 const t=angle*Math.PI/180,c=Math.cos(t),d=Math.sin(t)
 for(const [x,z,u,v,k] of limits[s]){
  const den=c*v-d*u,l=(d*x-c*z)/den
  if(l>=-1e-6&&l<=1.000001&&k/den>0)return k/den-.23
 }
 throw Error('Stand exceeds boundary at '+s+' / '+angle)
}
// Three banks under the northern tree line, stopping before the sprint lanes.
export const northSeats={lo:79,hi:128,r:42.95,rows:4,depth:.602,rise:.226}
// The outer edge follows the surveyed wall. Broader rows at the two
// corners take up only part of the extra depth. Keep a trackside apron.
export const standBack=(s,t)=>s===1&&t>=122.444&&t<=152.592?
 Math.min(edgeRadius(s,t),50.07+.442*(t-122.444)-.0065*(t-122.444)**2):edgeRadius(s,t)
export const firstRow=(s,t)=>{
 const back=edgeRadius(s,t)
 return s===1?Math.max(40.12,back-4.04-Math.max(0,back-45)*.42):back-rows*depth
}
export const rowRadius=(s,t,r)=>firstRow(s,t)+(edgeRadius(s,t)-firstRow(s,t))*r/(depth*rows)

export const terracing=[]
for(const {s,sectors,name} of ends)for(const [lo,hi,count] of sectors){
 const gap=2.74,span=(hi-lo+gap)/count
 for(let i=0;i<count;i++){
  const a=lo+span*i,b=a+span-gap
  if(s===1&&(i===6||i===7)){
   if(i===6)terracing.push({s,a,b:a+span*2,name:'南弯道 · 升旗台',color:0,platform:true})
   continue
  }
  const color=s===1?[0,1,2,1,3,3,0,0,2,2][i]:i%3
  terracing.push({s,a,b,name,color,aisle:false})
  if(i+1<count)terracing.push({s,a:b,b:b+gap,name,aisle:true,wallStair:s===1&&i===5})
 }
}
export function radial(s,deg,r){
 let t=deg*Math.PI/180
 return [track.x+r*Math.cos(t),track.z+s*(track.half+r*Math.sin(t))]
}
export const wallFlight={foot:40.16,run:7.32,count:24,rise:.179}
export function tierAt(x,z){
 if(x<22||x>125)return null
 const dz=Math.abs(z-track.z)-track.half
 if(dz<=0)return null
 const dx=x-track.x,r=Math.hypot(dx,dz),s=Math.sign(z-track.z)
 if(r<track.r)return null
 const angle=Math.atan2(dz,dx)*180/Math.PI
 if(s<0&&angle>=northSeats.lo&&angle<=northSeats.hi){
  const {r:start,rows,depth,rise}=northSeats
  if(r<start||r>start+depth*rows+.114)return null
  return {name:'北弯道 · 彩色看台',height:.095+rise*Math.min(rows,1+Math.floor((r-start)/depth))}
 }
 const sector=terracing.find(t=>s===t.s&&angle>=t.a&&angle<=t.b)
 if(!sector)return null
 if(sector.wallStair){
  const {foot,run,count,rise}=wallFlight
  if(r<foot||r>edgeRadius(1,angle))return null
  return {name:'南弯道 · 看台楼梯',height:.095+rise*Math.min(count,1+Math.floor((r-foot)*count/run))}
 }
 if(sector.platform){
  if(r<40.08||r>standBack(s,angle))return null
  return {name:sector.name,height:r<40.55?.21:r<41?.34:.46}
 }
 const radius0=firstRow(s,angle),pitch=(edgeRadius(s,angle)-radius0)/rows
 if(r<radius0||r>=radius0+pitch*rows+.15)return null
 const subdivisions=sector.aisle?2:1
 const n=Math.min(rows*subdivisions,Math.floor((r-radius0)*subdivisions/pitch)+1)
 return {name:sector.name,height:.095+.36*n/subdivisions}
}
// Bridge axis points southwest from the plaza to the open ground floor.
export const crossing=[[183.49,147.87],[174.53,154.59]]
export const northBridge=[[181.17,133.40],[170.88,129]]
export const corner=[northBridge[1],[169.72,124.23],[161.2,120.07],[153.6,116.95],[150.6,109],[142.6,101.2]]
export const passage=[crossing[1],[170.3,156.25],[162.6,151.5],[151,143.6]]
export const covered=[passage.at(-1),[150.8,137.3],[146.6,137.3],[135,136.6]]
export const openCourt=[passage.at(-1),[150.8,119],[150.6,109],[142.6,101.2]]
