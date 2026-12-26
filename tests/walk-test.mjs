import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {strict as assert} from 'node:assert'
// Run the same mesh and collider construction as the offline page. Canvas
// glyphs are checked separately in WebGL, no browser dependency for physics.
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})},{get:(o,p)=>o[p]??(()=>{})})
const ui=new Map()
globalThis.document={createElement:()=>({getContext:()=>ctx}),getElementById:id=>{
 if(!ui.has(id))ui.set(id,{width:432,height:320,setAttribute(){},getContext:()=>ctx})
 return ui.get(id)
}}
globalThis.matchMedia=()=>({matches:true})
const result=await build({stdin:{contents:`
 import {gymPath} from './gym'
 import {locator} from './locator'
 import {backLane} from './east-road'
 import {campus,solids,inside,steps} from './world'
 import {ground,resolve} from './player'
 import {stops,insideLevel} from './interiors'
 import {Scene} from 'three'
 const s=new Scene()
 campus(s)
 export {gymPath,locator,backLane,s,ground,resolve,stops,insideLevel,solids,inside,steps}
`,resolveDir:process.cwd()+'/src'},platform:'node',bundle:true,format:'cjs',write:false,loader:{'.glb':'binary'}})
const out={}
new Function('module','require',result.outputFiles[0].text)(out,createRequire(import.meta.url))
const {s,stops,insideLevel,solids,ground,resolve,inside}=out.exports
let total=0
s.traverse(mesh=>{if(mesh.isInstancedMesh)total+=mesh.count})
console.log('instances',total,'solids',solids.length)
let failed=0
const player={p:null,turn:0},loc=out.exports.locator(player)
for(const p of stops.values()){
 player.p=p;player.turn=p.turn
 loc.update()
 const name=ui.get('place').textContent
 assert(name,'missing map label for '+p.id)
 if(p.id==='rear-road')assert.match(name,/博闻楼后方/)
 if(p.id==='rear-annex')assert.match(name,/附楼后路/)
 if(p.id==='new-view')assert.match(name,/东侧楼梯间/)
}
console.log('map locations',stops.size)
function pos(o){return [o.x,o.y,o.z].map(a=>a.toFixed(2)).join(' ')}
function check(test,condition,point){
 if(!condition){
  failed++;console.log('FAIL',test,pos(point))
  const {x,y,z}=point
  console.log(solids.filter(s=>s.lo<y+1.54&&s.hi>y+.01&&x>=s.minX-.4&&x<=s.maxX+.4&&z>=s.minZ-.4&&z<=s.maxZ+.4).slice(0,5).map(s=>[s.minX,s.maxX,s.minZ,s.maxZ,s.lo,s.hi].map(n=>n.toFixed(2))))
 }
}
for(const [id,p] of stops){
 const [x,z]=resolve(p.x,p.z,p.y)
 const y=ground(x,z,p.y)
 check('start '+id,Math.hypot(x-p.x,z-p.z,y-p.y)<.09,p)
}
function walk(id,p,len,rot=0,log=false){
 let {x,y,z}=p
 const angle=p.turn+rot,steps=Math.ceil(Math.abs(len)/.075),dx=Math.sin(angle)*len/steps,dz=Math.cos(angle)*len/steps
 for(let i=0;i<steps;i++){
  const [xx,zz]=resolve(x+dx,z+dz,y)
  let floor=ground(xx,zz,y)
  if(floor>y+.27||y-floor>.265||Math.hypot(xx-x,zz-z)<.001)break
  x=xx;z=zz;y=floor
 }
 const dest={x,y,z,turn:p.turn}
 if(log)console.log('walk',id,pos(p),'=>',pos(dest),insideLevel(x,z,y)?.name)
 check('walk '+id,Math.hypot(x-p.x-dx*steps,z-p.z-dz*steps)<.34,dest)
 return dest
}
for(const [id,len] of Object.entries({'hall-door':35.8,'volley-door':7.4,'library-door':12.6,'dining-door':14,'street-class-door':9.1,'office-door':8})){
 const p=stops.get(id),dest=walk(id,p,len,0,true)
 walk(id+' return',dest,-len)
}
const pi=Math.PI,turn=stops.get('long-stairs').turn-pi
const street=stops.get('street')
const allStairs=[...stops.values()].filter(s=>s.stair)
assert.equal(allStairs.length,11)
for(const st of allStairs){
 const id=st.id,base=['west','east','long-stairs'].includes(id)?2.32:0
 let p=st
 const route=[]
 function go(len,rot=0){
  p=walk(id,p,len,rot)
  route.unshift([-len,rot])
 }
 for(let floor=1;floor<5;floor++){
  const next=base+3.9*floor+.063,prev=p.y
  go(7.23)
  check(id+' half '+floor,Math.abs(p.y-(next+prev)/2)<.025,p)
  go(2.04,-pi/2)
  go(-7.23)
  check(id+' height '+floor,Math.abs(p.y-next)<.025,p)
  if(floor<4)go(-2.04,-pi/2)
 }
 for(const [len,rot] of route)p=walk(id+' return',p,len,rot)
 check(id+' descent',Math.abs(p.y-st.y)<.06,p)
}
console.log('indoor staircases up and down, 1F to 5F',allStairs.length)
for(const id of ['j2','j3','j4','long','lab']){
 const q=stops.get(id)
 const lane=walk(id+' classroom to corridor',q,id==='lab'?8.63:id==='long'?4.41:5.07,Math.PI/2)
 walk(id+' aisle',q,id==='long'?5.23:7)
 if(stops.has(id+'-bridge')){
  let p=walk(id+' bridge',stops.get(id+'-bridge'),4.12)
  p.turn=turn
  p=walk(id+' arrive',p,id==='j2'?1.79:8.33)
  walk(id+' enter wing',p,13.2,pi/2)
 }
}
for(const [x,z] of [[351.7,210],[353.1,159]]){
 const oldStairs=out.exports.steps.filter(b=>Math.hypot(x-b.x,z-b.z)<3.1&&b.y>.24&&b.y<4)
 assert.equal(oldStairs.length,0,'phantom steps')
}
for(const u of [-45.6,-6.1,18.8,44.1]){
 const a=u-20.46,b=4.52-6.71
 const p={x:street.x+a*Math.cos(turn)+b*Math.sin(turn),z:street.z-a*Math.sin(turn)+b*Math.cos(turn),y:street.y,turn}
 const end=walk('outside stairs '+u,p,6.1,0,true)
 check('street height',Math.abs(end.y-p.y+.63)<.08,end)
 const back=walk('street to veranda '+u,end,-6.1)
 check('veranda height',Math.abs(back.y-p.y)<.08,back)
}
const onPorch=(u,v=4.28)=>{
 const a=u-20.46,b=v-6.71
 return {x:street.x+a*Math.cos(turn)+b*Math.sin(turn),z:street.z-a*Math.sin(turn)+b*Math.cos(turn),y:street.y,turn}
}
walk('whole colonnade',onPorch(-47),99.3,Math.PI/2)
for(let k=1;k<=4;k++){
 const level=2.32+3.9*k+.063
 const p=walk('upper floor '+(k+1),{...onPorch(-52.64,4.42),y:level},105.22,Math.PI/2)
 check('upper gallery height '+k,Math.abs(p.y-level)<.03,p)
}
walk('east stair window',onPorch(54.32),-7.5)
walk('gate shelter',stops.get('rain-walk'),22.43)
walk('east junction',stops.get('street-corner'),5.48)
let distance=0
const lane=out.exports.backLane
function connect(label,p,[x,z]){
 const len=Math.hypot(x-p.x,z-p.z)
 const q=walk(label,{...p,turn:Math.atan2(x-p.x,z-p.z)},len)
 check(label+' endpoint',Math.hypot(q.x-x,q.z-z)<.2,q)
 return q
}
connect('street corner to rear road',stops.get('street-corner'),lane[0])
connect('rear road north exit',{x:lane.at(-1)[0],z:lane.at(-1)[1],y:.095},[357.2,108.8])
for(const offset of [-.93,0,.93]){
 const pts=lane.map(([x,z],i)=>{
  const q=lane[Math.min(lane.length-1,i+1)],p=lane[Math.max(i-1,0)]
  const yaw=Math.atan2(q[0]-p[0],q[1]-p[1])
  return [x+offset*Math.cos(yaw),z-offset*Math.sin(yaw)]
 })
 for(const dir of [pts,pts.slice().reverse()]){
  const [x,z]=dir[0]
  let p={x,z,y:ground(x,z,2.415)}
  for(let i=1;i<dir.length;i++){
   const dx=dir[i][0]-p.x,dz=dir[i][1]-p.z
   if(offset===0&&dir===pts)distance+=Math.hypot(dx,dz)
   const n=walk('rear lane '+offset+' '+i,{...p,turn:Math.atan2(dx,dz)},Math.hypot(dx,dz))
   if(Math.hypot(n.x-dir[i][0],n.z-dir[i][1])>.26){check('edge blocked '+offset+' #'+i,false,n);break}
   p=n
  }
 }
}
console.log('rear lane, three tracks in both directions',distance.toFixed(1),'m')
const stepsGym=[]
let gp=stops.get('gym-stairs')
for(let next of [6.317,11.56]){
 const before=gp.y
 for(const [len,angle] of [[8.73,0],[2.04,-pi/2],[-8.73,0],[-2.04,-pi/2]]){
  gp=walk('gym stairs '+next,gp,len,angle)
  stepsGym.unshift([-len,angle])
  if(len===8.73)check('gym half floor',Math.abs(gp.y-(before+next)/2)<.025,gp)
 }
 check('gym upper court',Math.abs(gp.y-next)<.025,gp)
 walk('gym centre aisle',gp,-61)
}
for(const args of stepsGym)gp=walk('return to gym ground',gp,...args)
check('gym full descent',Math.abs(gp.y-.095)<.06,gp)
const path=out.exports.gymPath
let rp={x:path[0][0],z:path[0][1],y:.095}
for(const pt of path.slice(1))rp=connect('rink to back road',rp,pt)
for(const pt of path.slice(0,-1).reverse())rp=connect('back road to track',rp,pt)
let hockey=walk('rink entrance',stops.get('hockey-door'),4.36)
walk('rink floor',hockey,8,pi/2)
let gymLobby=connect('gym door to stair',{x:119,z:186.54,y:.095},[130.78,186.54])
connect('gym lobby to bottom',gymLobby,[136.07,184.86])
walk('gym door to volleyball', {x:139,z:186.5,y:.095,turn:pi/2},12.43)
walk('east side link to rink',{x:151.52,z:186.5,y:.095,turn:0},18.64)
const underground=walk('parking from low road',stops.get('garage'),11.1)
check('under classroom',underground.y<.143,underground)
walk('return from garage',underground,-11.1)
walk('parked car aisle',stops.get('garage'),39,pi/2)
// Walk around the eastern end of the building, up to the front doors.
const j5Point=(u,v)=>[296.82+u*Math.cos(.137)-v*Math.sin(.137),194.015+u*Math.sin(.137)+v*Math.cos(.137)]
const highFront=walk('high street to upper corridor',stops.get('high-side'),10.63)
check('street steps up to class',Math.abs(highFront.y-3.045)<.025,highFront)
const feeder=walk('eastern slope from car park',stops.get('garage-slope'),17.39)
check('upper landing on side',feeder.y>1.8,feeder)
let climb=stops.get('garage')
const upRoute=[j5Point(43,-10.61),j5Point(56,-10.61),j5Point(55.88,11.74),j5Point(44.46,11.74),j5Point(44.46,4.82),j5Point(47.16,4.82),j5Point(47.16,-1.41)]
for(const pt of upRoute)climb=connect('garage to upper corridor '+pt.map(x=>x.toFixed(1)),climb,pt)
check('garage to high side',Math.abs(climb.y-3.045)<.025,climb)
const origin=stops.get('garage')
for(const pt of [...upRoute.slice(0,-1).reverse(),[origin.x,origin.z]])climb=connect('classroom down to garage',climb,pt)
check('back to parking',Math.abs(climb.y-.095)<.025,climb)
console.log('grade change from garage to classroom and back', (3.045-climb.y).toFixed(2)+' m')
const shop=walk('across arcade to supermarket',stops.get('market-door'),8.93)
check('raised supermarket',Math.abs(shop.y-4.74)<.03,shop)
walk('leave supermarket',shop,-8.93)
walk('whole arcade',stops.get('under-dorm'),54)
walk('under dorm to court',stops.get('dorm-court'),15.18)
const fromRoad=(u,v,y,rot=0)=>({x:272.3+u*Math.cos(.1363)-v*Math.sin(.1363),z:212.28+u*Math.sin(.1363)+v*Math.cos(.1363),turn:rot-.1363,y:y+2.32})
let raised=walk('retaining wall steps',stops.get('terrace'),26.98)
check('raised street walk',Math.abs(raised.y-4.74)<.025,raised)
raised=walk('retaining wall to arcade',raised,12.17,-pi/2)
check('under building',Math.abs(raised.y-4.74)<.025,raised)
const door=stops.get('market-door')
const outside=connect('along raised colonnade',raised,[door.x-Math.sin(.137)*2.8,door.z+Math.cos(.137)*2.8])
const bought=connect('from wall into store',outside,[shop.x,shop.z])
check('store accessible from street',Math.abs(bought.y-4.74)<.025,bought)
const rightLanding=walk('right side retention',fromRoad(67.75,2.37,.095,-pi/2),8.71)
check('upper eastern landing',Math.abs(rightLanding.y-4.74)<.025,rightLanding)
walk('back down right side',rightLanding,-8.71)
console.log('gym 1-3F, hockey and rear route, supermarket, raised deck, underground garage')
let openings=0
for(const bays of [[-48.9,-39.2,-29.5,-19.8,-10,-4],[7,13.1,22.2,31.1,40,48.9]]){
 for(let i=1;i<bays.length;i++){
  const l=bays[i-1],r=bays[i]
  for(const u of r-l<7?[(l+r)/2]:[l+1.74,r-1.74]){
   const dest=walk('enter '+u,onPorch(u),-5.12)
   walk('exit '+u,dest,5.12)
   openings++
  }
 }
}
console.log('classroom and office doorways in both directions',openings)
walk('classroom to photo viewpoint',stops.get('street-class'),7.45,Math.PI/2,true)
walk('ground floor aisle',stops.get('street-class'),5.06)
for(const [id,len] of [['bowen-door',21.22],['seminar-door',13.5],['dorm-door',10.82]]){
 const start=stops.get(id)
 const dest=walk(id,start,len,0,true)
 walk(id+' return',dest,-len)
}
const entry=walk('bowen lobby',stops.get('bowen-door'),23.26)
const backHall=walk('bowen to stair aisle',entry,-12.07,-Math.PI/2)
const startBowen=walk('bowen to bottom step',backHall,2.33)
let bw=stops.get('bowen-stairs')
check('stair joins dining room',Math.hypot(startBowen.x-bw.x,startBowen.z-bw.z)<.09,bw)
const lobby=walk('porch to central stairs',onPorch(.48),-1.04)
check('porch joins teaching stairs',Math.hypot(lobby.x-stops.get('long-stairs').x,lobby.z-stops.get('long-stairs').z)<.09,lobby)

for(let floor=1;floor<=4;floor++){
 bw=walk('bowen up '+floor,bw,10.41,0,true)
 check('bowen floor '+floor,Math.abs(bw.y-[0,3.69,6.91,10.437,13.965][floor])<.024,bw)
 if(floor<4){
  bw=walk('bowen turn',bw,2.32,-Math.PI/2)
  bw=walk('bowen bypass',bw,-10.41)
  bw=walk('bowen flight',bw,-2.32,-Math.PI/2)
 }
}
bw=walk('bowen to corridor',bw,-4.54,Math.PI/2)
bw=walk('bowen to room door',bw,-4.45)
bw=walk('bowen to fifth floor window',bw,-9.9,Math.PI/2,true)
bw=walk('bowen panorama',bw,3.12)
check('bowen window',Math.hypot(bw.x-stops.get('window').x,bw.z-stops.get('window').z)<.44,bw)
console.log('spawns',stops.size,'failures',failed)
assert.equal(failed,0)
