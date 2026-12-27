import * as T from 'three'
import {doubleDoor} from './swing-doors'

const pi=Math.PI,steel=0x425b64,tile=0xe8ece9,trim=0x91a8a9,teal=0x21665e
// The rear street is raised. The blind second landing has its own datum.
const entry=2.415,gateV=17.43
let reader=null
export function canSwipe(){return !!reader}
export function swipeCard(){
 if(!reader)return false
 reader()
 reader=null
 return true
}
function turnstiles(draw,f){
 const {M,S,solid,tag}=f
 const lanes=[]
 for(const u of [-8.6,-7,-5.4]){
  solid(u,gateV,.31,1.49,entry,1.01,0x899ca2)
  M(u,gateV,.32,1.49,entry+.89,.105,steel)
  M(u,gateV,.33,1.51,entry+1.01,.046,0xd0dbdc)
  M(u,gateV+.47,.24,.39,entry+1.058,.03,0x172f3b)
  for(let k=0;k<3;k++)M(u,gateV+.4+k*.055,.065+k*.039,.018,entry+1.09,.009,0x5ae9de,0,true)
  M(u,gateV+.755,.19,.02,entry+.19,.58,steel)
 }
 for(const u of [-9.18,-4.82])solid(u,gateV,.87,.24,entry,1.22,trim)
 for(const u of [-7.8,-6.2]){
  const barrier=S(u,gateV,1.33,.11,entry,entry+2.08)
  const mesh=new T.Mesh(new T.BoxGeometry(1.28,.76,.055),new T.MeshPhongMaterial({color:0x66a5b4,transparent:true,opacity:.76}))
  const [x,z]=f.P(u,gateV)
  mesh.position.set(x,entry+.65,z)
  mesh.rotation.y=-f.a
  const led=new T.Mesh(new T.BoxGeometry(.39,.047,.022),new T.MeshBasicMaterial({color:0xff6047}))
  led.position.set(0,.29,.039)
  mesh.add(led)
  draw.details.add(mesh)
  lanes.push({u,mesh,led,barrier,time:0,progress:0})
 }
 tag(-8,14.37,3.83,1.62,.39,0,'楼梯  →','#21665e','#ffffff')
 draw.onWalk((p,dt)=>{
  reader=null
  const dx=p?p.x-f.x:0,dz=p?p.z-f.z:0
  const u=dx*Math.cos(f.a)+dz*Math.sin(f.a),v=dz*Math.cos(f.a)-dx*Math.sin(f.a)
  const near=p&&Math.abs(p.y-entry)<1.42&&Math.abs(v-gateV)<3.15
  for(const lane of lanes){
   const d=Math.abs(u-lane.u)
   lane.time=near?Math.max(0,lane.time-dt):0
   if(near&&d<=.8){
    if(v<gateV-.1&&v>gateV-1.86)lane.time=1.35
    if(lane.time&&Math.abs(v-gateV)<.86)lane.time=Math.max(.85,lane.time)
    if(!lane.time&&v>gateV&&v<gateV+2.42)reader=()=>{lane.time=4}
   }
   const open=lane.time>0
   lane.progress=T.MathUtils.clamp(lane.progress+(open?1:-1)*dt*6,0,1)
   lane.mesh.scale.x=1-.995*lane.progress
   lane.mesh.visible=lane.progress<1
   lane.led.material.color.setHex(open?0x38fa99:0xff6047)
   lane.barrier.open=lane.progress>.86
  }
 })
}

export function dormAccess(draw,f,yf,top){
 const {slab,M,B,tag,zone,stop,lamp}=f
 const levels=[entry,4.63,...yf.slice(2)]
 const mid=-7,high=14.2,landing=8.53
 const wall=(l,r,b,t,y,h)=>slab((l+r)/2,(b+t)/2,r-l,t-b,y,h,tile)
 function deck(l,r,b,t,y){
  M((l+r)/2,(b+t)/2,r-l,t-b,y-.135,.135,0xdadcd6)
  f.S((l+r)/2,(b+t)/2,r-l,t-b,y-.135,y-.002).deck=true
 }
 // Keep the return facade, with a real opening at review pin 3.
 // Looking in from the street, +u is right. The right lane climbs
 // toward smaller v, turns left on the half landing and returns on the left.
 wall(-11.04,-9,4.24,20.17,0,top)
 wall(-9,-8.75,19.96,20.17,0,top)
 wall(-5.25,-5,19.96,20.17,0,top)
 wall(-8.75,-5.25,19.96,20.17,5.13,top-5.13)
 wall(-9,-5,16.52,19.96,5.94,top-5.94)
 wall(-9,-5,16.52,16.71,levels[1],top-levels[1])
 wall(-9,-5,4.41,landing,0,yf[2]-.15)
 wall(-9,mid,high,high+.14,entry,levels[1]-entry-.15)
 wall(-5,-2.4,9.3,16.52,yf[2]-.135,top-yf[2]+.135)
 wall(-5,-2.4,4.41,16.52,0,yf[2]-.135)
 wall(-5,9.9,16.52,20.17,0,top)
 wall(-2.4,9.9,4.24,14.3,0,yf[2]-.14)
 wall(-2.4,9.9,14.3,16.52,0,top)
 B(-7,20.69,3.63,.99,2.328,.078,0xbcc1bd)
 B(-7,20.64,4.36,1.35,5.74,.16,steel)
 B(-7,20.29,4.05,.18,5.11,.58,teal)
 tag(-7,20.392,5.4,3.22,.455,0,'博闻楼  ·  学生宿舍',null,'#ffffff')
 f.door(-7,20.07,entry,3.45,2.71)
 // First floor stays aligned with the gates. A straight flight from the
 // blind second landing brings the upper stairs against the dormitory wall.
 const low=10.7,turn=12.03
 const surfaces=[]
 function flat(l,r,b,t,y){
  deck(l,r,b,t,y)
  surfaces.push({l,r,b,t,height:()=>y})
 }
 function flight(u,from,to,bottom,top){
  const rise=top-bottom,run=to-from,n=Math.ceil(rise/.17)
  const edge=u<mid?mid-.09:mid+.09
  for(let j=0;j<n;j++){
   const v=from+(j+.5)*run/n,h=bottom+rise*(j+1)/n
   M(u,v,1.96,Math.abs(run)/n+.002,h-.18,.18,0xc3c8c6)
   M(u,v-run/(2*n)+Math.sign(run)*.04,1.94,.056,h,.005,steel)
   if(j%2===0)M(edge,v,.042,.042,h,.94,steel)
  }
  M(edge,(from+to)/2,Math.hypot(run,rise),.076,bottom+rise/2+.98,.075,0x916546,pi/2,false,Math.atan(rise/run))
  surfaces.push({l:u-1,r:u+1,b:Math.min(from,to),t:Math.max(from,to),
   height:v=>bottom+rise*Math.ceil(n*(v-from)/run)/n})
 }
 const second=levels[1],half=(entry+second)/2
 flat(-9,-5,high,20.28,entry)
 turnstiles(draw,f)
 lamp(-7,18.42,5.87,2.2)
 stop('dorm-entry','博闻楼 · 宿舍入口','右闸机刷卡后直上，左转折返',-6.2,24.42,entry,pi,{eye:true,tilt:-.11})
 stop('bowen-stairs','宿舍 · 折返楼梯','直上后左转折返，二楼无出口',-6.2,15.94,entry,pi,{eye:true,minor:true})
 flight(-6,high,low,entry,half)
 flat(-9,-5,8.67,low,half)
 flight(-8,low,high,half,second)
 flat(-9,-5,high,16.52,second)
 lamp(mid,9.68,5.83)
 lamp(mid,15.43,yf[2]-.18)
 tag(mid,16.49,second+1.42,1.02,.55,pi,'2 F','#21665e','#fff')
 tag(mid,16.49,second+.87,2.14,.31,pi,'本层无出口  ·  继续上楼','#4a5e63','#fff')
 flight(-6,high,landing,second,yf[2])
 wall(mid-.051,mid+.051,low,high,entry,yf[2]-entry)
 wall(mid-.051,mid+.051,landing,low,half+1.88,yf[2]-half-1.88)
 wall(-9,mid,landing,landing+.1,half,yf[2]-half-.15)
 wall(-9,-5,14.12,16.52,yf[2]-.13,top-yf[2]+.13)
 const names=['三','四','五']
 for(let i=2;i<=4;i++){
  const y=yf[i],next=yf[i+1]??top
  flat(-9,-5,4.41,landing,y)
  deck(-5,-2.4,4.41,9.3,y)
  lamp(mid,7.35,next-.18)
  tag(mid,4.44,y+1.46,1.02,.55,0,(i+1)+' F','#21665e','#fff')
  dormHall(draw,f,y,next,i===4)
  stop('dorm-'+(i+1)+'f','宿舍 · '+names[i-2]+'楼防火门','到平台右转，穿过防火门进入宿舍',-8.18,7.35,y,pi/2,{eye:true})
  if(i===4){
   slab(mid-1,landing+.01,2,.09,y,1.04,trim)
   break
  }
  const split=(y+next)/2
  flight(-8,landing,turn,y,split)
  flat(-9,-5,turn,14.12,split)
  lamp(mid,13.08,split+(next-y)-.2)
  flight(-6,turn,landing,split,next)
 }
 wall(mid-.051,mid+.051,landing,turn,yf[2],yf[4]-yf[2])
 zone(24,(u,v,h)=>{
  if(v<4.24||v>20.25||u< -9.6||u>9.9||h>=top-.05)return
  if(u>=-5)return levels.findLast(y=>h>=y-.26)
  let floor
  for(const s of surfaces){
   if(u<s.l||u>s.r||v<s.b||v>s.t)continue
   const target=s.height(v)
   if(h>=target-.26&&(floor===undefined||target>floor))floor=target
  }
  return floor
 },(u,v,h)=>h<3&&v>14?'博闻楼 · 宿舍门厅':u< -5?'博闻楼 · 宿舍楼梯':'博闻楼 · 宿舍走廊')
}

// The first turn leads past 518. Closed bays describe the other rooms.
function dormHall(draw,f,y,next,has518){
 const {slab,M,tag,lamp}=f
 const h=next-y
 function wall(x,b,t){slab(x,(b+t)/2,.17,t-b,y,h)}
 wall(-5,4.41,6.41)
 wall(-5,8.29,14.12)
 slab(-5,7.35,.17,1.88,y+2.3,h-2.3)
 doubleDoor(draw,f,-5,7.35,pi/2,1.88,2.24,'fire',y)
 tag(-5.14,7.35,y+2.58,1.29,.33,pi/2,'防火安全门','#167052','#fff')
 tag(-4.87,7.35,y+2.58,1.23,.32,-pi/2,'安全出口','#167052','#fff')
 // Follow the recessed outline around the outside of the stair core.
 // The left wing turns out past the first room, then rejoins the far row.
 slab(3.75,14.24,12.3,.12,y,h)
 slab(3.15,9.3,10.92,.17,y,h)
 // The middle run projects into the hall. Both ends return to the outer wall.
 const outer=8.62,front=6.37,north=-14.42,south=6.18
 wall(outer,-17.6,north)
 wall(front,north,south)
 wall(outer,south,9.3)
 for(const v of [north,south])slab((outer+front)/2,v,outer-front+.17,.17,y,h)
 // All room fronts stay on the perimeter. Keep the shared floor clear.
 if(!has518)wall(-2.25,-.43,4.41)
 // Recessed room fronts on the three outer runs.
 function bay(u,v,a){
  const panel=(d,w,b,t,col)=>M(u-Math.sin(a)*d,v+Math.cos(a)*d,w,.055,y+b,t,col,a)
  panel(0,1.3,0,2.38,steel)
  panel(.044,1.14,.05,2.22,0x789497)
  panel(.078,.64,1.58,.38,0x344e5c)
  panel(.084,.68,.16,.14,trim)
  M(u+.39*Math.cos(a)-.1*Math.sin(a),v+.39*Math.sin(a)+.1*Math.cos(a),.19,.056,y+1.04,.04,0xdce1cd,a)
 }
 for(const x of [-8.95,-5.97,-2.99,0,2.99,5.97])bay(x,-17.55,0)
 bay(outer-.11,-15.85,pi/2)
 for(const v of [-11.52,-7.41,-3.3,.81,4.92])bay(front-.11,v,pi/2)
 for(const x of [.4,2.42,4.44,6.46])bay(x,9.19,pi)
 for(const x of [-4.32,-7.61])bay(x,-8.96,pi)
 for(const v of [-10.72,-15.4])bay(-10.57,v,-pi/2)
 if(has518)for(const v of [-6.74,-2.54])bay(-2.08,v,-pi/2)
 for(const v of [-15.8,-10.4,-5,1.3,7.35])for(const x of [0,4.78])lamp(x,v,next-.24)
 for(const v of [-15.8,-10.4])lamp(-7.9,v,next-.24)
 // Both drums face the open floor from the lower right recess.
 const washer=outer-.54,center=(south+9.3)/2
 for(const v of [center-.46,center+.46]){
  f.solid(washer,v,.81,.82,y,1.08,0xe8edec)
  M(washer-.43,v,.049,.78,y+.84,.18,steel)
  M(washer-.46,v+.18,.017,.25,y+.907,.054,0x74ebe3,0,true)
  for(const [r,col,offset] of [[.316,trim,0],[.272,steel,.031],[.218,0x314b5c,.061]]){
   const [px,pz]=f.P(washer-.44-offset,v)
   draw.add(draw.roundG,px,y+.45,pz,r,.056,r,col,f.a+pi/2,pi/2)
  }
 }
 tag(outer-.11,center,y+1.57,1.16,.32,pi/2,'洗衣区','#28675d','#fff')
}
