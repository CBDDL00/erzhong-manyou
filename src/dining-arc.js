// The wall, stair treads, landings, collision and locator use the same arc.
const pi=Math.PI,rad=pi/180,cx=248.9,cz=253.64
const start=75,end=142,count=22,inside=3.58,outside=5.56,base=.105
export const plinth=.39
export const street=.095-plinth
const at=(angle,r)=>[cx+r*Math.cos(angle*rad),cz-r*Math.sin(angle*rad)]
export const diningArc=(t,r=4.57)=>at(start+(end-start)*t,r)
const series=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const lip=series(3,t=>at(57+18*t,5.7))
export function diningOutline(pts){
 return [[244.12,249.72],...pts.slice(1,24),...lip,...series(9,t=>at(75+51*t,5.7)).slice(1)]
}
// The slab edge follows the inside handrail, leaving the whole flight clear.
export function stairCut(pts){
 return [...pts.slice(0,24),...lip,...series(count,t=>diningArc(t,inside)),diningArc(1,outside)]
}

export function approach(f,w){
 const {B,zone}=f
 for(let i=0;i<3;i++){
  const z=.18+.36*i,y=base-(base-street)*i/3
  B(0,z,w,.36,street-.04,y-street+.04,0xd6cebd)
  B(0,z+.12,w,.042,y,.005,0x947958)
 }
 zone(3,(u,v,y)=>Math.abs(u)<w/2&&v>=0&&v<1.08&&y<1.5?
  base-(base-street)*Math.floor(v/.36)/3:undefined,()=>'学生食堂 · 入口台阶')
}

export function curvedStairs(draw,pts,h,n){
 const f=draw.room(cx,cz),{M,zone,stop}=f
 const top=base+h*(n-1)
 function beam(p,q,y,dy,d,ht,color){
  const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz)
  M((p[0]+q[0])/2-cx,(p[1]+q[1])/2-cz,Math.hypot(len,dy)+.018,d,y+dy/2-ht/2,ht,color,
    Math.atan2(dz,dx),false,Math.atan2(dy,len))
 }
 const trim=0x879594,teal=0x235957
 function rail(p,q,y,dy=0){
  for(const offset of [.29,.56,.84,1.01])beam(p,q,y+offset,dy,.047,offset===1.01?.076:.032,offset===1.01?teal:trim)
  M(p[0]-cx,p[1]-cz,.052,.052,y-.16,1.18,trim)
 }
 // At the top there is no ascending flight. Close its opening with a rail.
 const foot=[diningArc(0,inside),diningArc(0,outside)]
 draw.frame(...foot).S(0,0,outside-inside,.09,top,top+1)
 rail(...foot,top)
 // Close the back of the stair bay behind the counter.
 const back=draw.local(243.93,251.26)
 back.B(0,0,.18,2.92,0,n*h,0xeae9df)
 back.S(0,0,.18,2.92,0,n*h)
 const endPost=diningArc(1,inside)
 for(let k=1;k<n;k++)M(endPost[0]-cx,endPost[1]-cz,.08,.08,base+k*h,1.03,trim)
 const rise=h/count
 for(let i=0;i<count;i++){
  const a=i/count,b=(i+1)/count,p=diningArc(a,inside),q=diningArc(b,inside)
  const r=diningArc(a,outside),s=diningArc(b,outside)
  const edge=draw.frame(p,q)
  edge.S(0,0,edge.w+.02,.064,0,top+1)
  if(start+(end-start)*b>126){
   const wall=draw.frame(r,s)
   wall.B(0,0,wall.w+.035,.18,0,h*n,0xe9e6dc)
   wall.S(0,0,wall.w+.035,.16,0,h*n)
  }
  for(let k=0;k<n-1;k++){
   const y=base+h*k+i*rise
   draw.poly([p,r,s,q],y+rise-.291,.291,0xe4dfd0)
   beam(p,r,y+rise+.004,0,.054,.009,i===0||i===count-1?0xdba343:0x9a9281)
   beam(p,q,y-.103,rise,.103,.201,0xc6c2b9)
   rail(p,q,y,rise)
   beam(r,s,y+1.04,rise,.13,.062,teal)
   if(i%4===0)beam(r,diningArc(a,5.69),y+1.005,0,.054,.055,trim)
  }
  // Protect the upper floor on the other side of the open well.
  for(let k=1;k<n;k++)rail(p,q,base+k*h)
 }
 const marker=draw.room(...at(93,5.49),-3*rad)
 for(let k=0;k<n-1;k++){
  marker.B(0,0,1.38,.07,k*h+3.08,.49,teal)
  marker.tag(0,.042,k*h+3.32,1.34,.45,0,'↖  食堂  '+(k+2)+'F','#235957','#fff8dc')
 }
 marker.finish()
 // Recessed entrance. Only this bay is open to the lane.
 const side=draw.frame(pts[23],pts[24]),entry=draw.room(side.x,side.z,side.a)
 approach(entry,side.w+.01)
 for(let k=0;k<n;k++){
  const y=k*h
  entry.B(0,0,side.w+.15,.36,y+h-.4,.4,0xf1eee5)
  if(k){
   entry.slab(0,0,side.w,.16,y,.9,0xe7e5dc)
   entry.B(0,0,side.w,.08,y+1.02,.08,teal)
  }
 }
 for(const t of [-1,1])entry.slab(t*side.w/2,0,.18,.37,0,n*h,0xe8e6dc)
 entry.tag(0,.201,h-.2,2.52,.354,0,'食堂入口   ·   奶茶','#22594f','#fff1cd')
 entry.zone(8,(u,v,y)=>v>=1.08&&v<7.6&&Math.abs(u)<3.6&&y<1.6?street:undefined,()=>'学生食堂 · 白墙侧入口')
 entry.stop('dining-entry','学生食堂 · 白墙侧入口','上台阶，左边小门进食堂，右边沿弧梯上楼',-.76,6.22,street,pi-.075,{eye:true,tilt:-.068,portraitTilt:-.095})
 entry.finish()

 // Project onto the arc. Pick the nearest of the stacked flights at this angle.
 zone(8,(x,z,y)=>{
  const t=(Math.atan2(-z,x)/rad-start)/(end-start),r=Math.hypot(x,z)
  if(t<0||t>=1||r<inside||r>outside)return
  const dy=(Math.floor(t*count)+1)*rise
  return base+dy+h*Math.max(0,Math.min(n-2,Math.round((y-base-dy)/h)))
 },(x,z,y)=>'学生食堂 · 贴墙弧梯 '+(Math.floor((y-base+.01)/h)+1)+'F')
 zone(6,(u,v,y)=>u>1.15&&u<3&&v> -4.72&&v< -2.72&&y<1.92?base:undefined,()=>'学生食堂 · 贴墙弧梯口')
 stop('dining-outer','学生食堂 · 贴墙弧梯','贴着实墙向左上楼，在二楼平台可接着上三楼',2.38,-3.21,base,-2.01,{eye:true,tilt:-.255})
 f.finish()
}
