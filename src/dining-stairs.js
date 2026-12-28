// Both flights share one coordinate system. Start at u=0 on the wide-v
// side, turn at -run and come back on the side nearest the wall.
const pi=Math.PI,steps=12,pitch=.31,run=steps*pitch,back=run+1.93
const left=.18,mid=2.26,right=4.34
const steel=0x728487,trim=0xc0c9c6,edge=0x495e5d,base=.105
// At the end of the long windows, beyond the left edge of the service counter.
export const innerX=-15.05,innerZ=-12.15
export const well=[innerX-right,innerX-left,innerZ-back,innerZ]
export function diningStairs(f,h,n){
 const half=h/2,rise=half/steps,top=base+(n-1)*h
 const {B,M,S,tag,zone}=f,color=0x315568
 const post=(u,v,y)=>M(u,v,.051,.053,y,.99,steel)
 function fence(u,v,w,d,y){
  const len=Math.hypot(w,d),rot=Math.atan2(d,w),count=Math.ceil(len/.98)
  S(u,v,Math.abs(w)+.07,Math.abs(d)+.07,y,y+1.05)
  for(let i=0;i<=count;i++)post(u+w*(i/count-.5),v+d*(i/count-.5),y)
  for(const dy of [.19,.44,.69,.96])M(u,v,len+.067,.056,y+dy,dy>.9?.077:.035,dy>.9?edge:trim,rot)
 }
 // The barriers cover the stairwell at every storey, including the last
 // floor where only the descending flight remains accessible.
 S(-back/2,left,back,.09,base,top+1)
 S(-back/2,right,back,.09,base,top+1)
 S(-back,mid,.1,right-left,base,top+1)
 S(-run/2,mid,run,.082,base,top+1)
 S(0,(left+mid)/2,.16,mid-left,base,base+1.05)
 fence(0,(mid+right)/2,0,right-mid,top)
 for(let k=0;k<n-1;k++){
  const y=base+k*h
  B(-(back+run)/2,mid,back-run+.04,right-left+.14,y+half-.21,.21,0xd8d8cd)
  fence(-back,mid,0,right-left,y+half)
  for(const v of [left,right])fence(-(back+run)/2,v,back-run,0,y+half)
  for(const returning of [false,true]){
   const dir=returning?1:-1,v=mid-dir*1.04,start=y+(returning?half:0)
   for(let j=0;j<steps;j++){
    const u=(returning?-run:0)+dir*(j+.5)*pitch,level=start+(j+1)*rise
    B(u,v,pitch+.007,2.075,level-.27,.27,0xddd9ce)
    M(u-dir*(pitch/2-.042),v,.05,2.04,level,.006,j===0||j===steps-1?0xd99e35:0x888e89)
    M(u-dir*(pitch/2-.096),v,.016,2.04,level,.005,0x969890)
    if(j%3===0||j===steps-1)for(const sign of [-1,1])post(u,v+sign*1.01,level)
   }
   const angle=dir*Math.atan2(half,run),len=Math.hypot(half,run)
   for(const side of [-1,1]){
    const z=v+side*1.01
    for(const dy of [-.18,.31,.62,1.02]){
     const thick=dy<0?.23:dy>1?.075:.034
     M(-run/2,z,len+.04,dy<0?.115:.064,start+half/2+dy-thick/2,thick,dy<0?0xb6bab6:dy>1?edge:trim,0,false,angle)
    }
   }
  }
  M(-back-.04,mid,.16,right-left+.18,y,h,0xe1e3d8)
  M(-back+.05,mid,.04,right-left,y+half+.93,.32,color)
  tag(-back+.08,3.13,y+half+1.58,1.74,.5,-pi/2,'↶  '+(k+2)+'F','#315568','#ffffff')
  M(.02,(mid+right)/2,2.07,.07,y+2.88,.5,color,pi/2)
  tag(.062,(mid+right)/2,y+3.13,2.05,.48,-pi/2,'楼梯  ↑  '+(k+2)+'F','#315568','#ffffff')
 }
 // Keep the ascending flight visible along the window aisle.
 M(.01,(mid+left)/2,.16,mid-left,base,1.05,0xf0ebe1)
 M(.01,(mid+left)/2,.23,mid-left,base+1.05,.06,edge)
 M(.095,1.21,.044,1.69,.42,.51,color)
 tag(.124,1.21,.675,1.61,.49,-pi/2,'学生食堂  1F','#315568','#ffffff')
 M(0,mid,.09,.09,base,n*h-base,steel)
 for(const v of [left,right])for(const u of [-back,0]){
  B(u,v,.18,.18,.06,n*h-.06,0xe5e5dc)
 }
 for(let k=1;k<n;k++){
  const y=base+k*h
  M(0,1.22,2.04,.081,y+2.84,.5,color,pi/2)
  tag(.06,1.22,y+3.09,2.01,.45,-pi/2,'↓  下楼   '+k+'F','#315568','#ffffff')
  tag(-.06,1.22,y+3.09,1.98,.45,pi/2,'学生食堂  '+(k+1)+'F','#315568','#ffffff')
 }
 // Select the nearest of the stacked flights at the same horizontal point.
 // A jump is shorter than half a storey, so jumping never changes storeys.
 const clamp=(i,max)=>Math.max(0,Math.min(max,i))
 zone(12,(u,v,y)=>{
  if(v<left-.04||v>right+.04||u< -back-.04||u>=0)return
  const j=Math.min(steps,1+Math.floor(-u/pitch))
  const offset=u< -run?half:v>mid?j*rise:h-(j-1)*rise
  return base+offset+h*clamp(Math.round((y-base-offset)/h),n-2)
 },(u,v,y)=>'学生食堂 · 室内楼梯 '+(Math.floor((y-base+.01)/h)+1)+'F')
 zone(8,(u,v,y)=>u>=0&&u<4.5&&v> -1.3&&v<right&&y<1.91?base:undefined,
  ()=>'学生食堂 · 室内楼梯口')
 f.stop('dining-inner','学生食堂 · 室内楼梯','沿长窗走到面点档口左侧，楼梯在尽头的墙角',
  4.15,-.97,base,-pi/2+.72,{eye:true,tilt:-.095})
}
