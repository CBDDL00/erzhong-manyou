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
 import {bay,wings,photoDoor,eastDoor,outsideSteps} from './long-plan'
 import {stoneWay} from './stone-lane'
 import {nearHistoryNote} from './school-history'
 import {canSwipe,swipeCard} from './bowen-dorm'
 import {nearTV} from './dorm-tv'
 import {updateDoors,updateRooms} from './interiors'
 import {galleryStep,courtyardStep} from './gallery-spiral'
 import {gardenPaths,gardenWalk} from './north-garden'
 import {gardenStair,hallPoint} from './lower-road'
 export {gardenWalk,gardenStair,hallPoint}
 import {spiralPoint} from './art-stair'
 import {gymPath} from './gym'
 import {locator} from './locator'
 import {backLane,atTower} from './east-road'
 import {drop,lab,roadZ,hallRoute,hallRoad} from './lower-road'
 import {campus,boundary,solids,inside,steps} from './world'
 import {ground,resolve} from './player'
 import {stops,insideLevel} from './interiors'
 import {Scene,Raycaster,Color,Vector3} from 'three'
 const s=new Scene()
 campus(s)
 // Collision heights alone cannot distinguish asphalt from a paved footway.
 const surface=s.children.find(m=>m.isMesh&&!m.isInstancedMesh&&m.geometry.attributes.color)
 const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,1)
 function surfaceColor(x,z){
  ray.ray.origin.set(x,ground(x,z,.095)+.4,z)
  const hit=ray.intersectObject(surface,false)[0]
  return new Color().fromBufferAttribute(surface.geometry.attributes.color,hit.face.a)
 }
 export {nearTV,canSwipe,swipeCard,updateRooms,atTower,drop,lab,roadZ,surfaceColor,hallRoad,hallRoute,gardenPaths,galleryStep,courtyardStep,boundary,bay,wings,photoDoor,eastDoor,outsideSteps,nearHistoryNote,updateDoors,spiralPoint,stoneWay,gymPath,locator,backLane,s,ground,resolve,stops,insideLevel,solids,inside,steps}
`,resolveDir:process.cwd()+'/src'},platform:'node',bundle:true,format:'cjs',write:false,loader:{'.glb':'binary'}})
const out={}
new Function('module','require',result.outputFiles[0].text)(out,createRequire(import.meta.url))
const {bay,wings,photoDoor,eastDoor,outsideSteps,s,stops,insideLevel,solids,ground,resolve,inside}=out.exports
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
 if(p.id==='boai-lane')assert.match(name,/博爱楼与礼堂之间/)
 if(p.id==='boai-garden-steps')assert.match(name,/博爱楼与礼堂之间/)
 if(p.id==='boai-garden'||p.id==='north-garden')assert.match(name,/博爱楼 · 后花园/)
 if(p.id==='boai-side'||p.id==='boai-arcade')assert.match(name,/博爱楼/)
 if(p.id==='dorm')assert.match(name,/518 宿舍/)
 if(p.id==='girls-court')assert.match(name,/女生宿舍内院/)
 if(p.id==='girls-steps')assert.match(name,/女生宿舍 · 门前楼梯/)
 if(p.id==='student-cabinet')assert.match(name,/学生售卖柜/)
 if(p.id==='canteen-sinks')assert.match(name,/洗手槽/)
 if(p.id==='canteen-lane')assert.match(name,/食堂路/)
 if(p.id==='dining-entry')assert.match(name,/学生食堂 · 白墙侧入口/)
 if(p.id==='dining-front')assert.match(name,/餐饮中心/)
 if(p.id==='dining-inner')assert.match(name,/室内楼梯/)
 if(p.id==='dining-outer')assert.match(name,/贴墙弧梯/)
 if(p.id==='dining-meals')assert.match(name,/学生食堂 · 一层/)
 if(p.id==='dining-rice')assert.match(name,/学生食堂 · 三层/)
 if(p.id==='milk-tea')assert.match(name,/梯下奶茶店/)
 if(p.id==='skate-store')assert.equal(name,'轮滑社仓库门口')
 if(p.id==='skate-rack')assert.equal(name,'轮滑社 · 器材仓库')
 if(p.id==='window'||p.id==='dorm-balcony')assert.match(name,/518 阳台/)
 if(p.id==='lab-ground')assert.match(name,/实验楼 · 一楼大走廊/)
 if(p.id==='lab-link')assert.match(name,/实验楼 · 二楼大走廊/)
 if(p.id==='lab-store')assert.match(name,/地下杂物间/)
 if(p.id==='honours')assert.match(name,/博学楼 1 号 · 架空层/)
 if(p.id==='food-lane')assert.match(name,/教学楼东端/)
 if(p.id==='rear-road')assert.match(name,/博闻楼后方/)
 if(p.id==='rear-annex')assert.match(name,/附楼后路/)
 if(p.id==='new-view')assert.match(name,/东侧卫生间/)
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
  out.exports.updateDoors({x,y,z},.013)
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
const pi=Math.PI,turn=stops.get('west').turn-pi
const street=stops.get('street')
const allStairs=[...stops.values()].filter(s=>s.stair)
assert.equal(allStairs.length,7)
assert.ok(!stops.has('j2-east')&&!stops.has('lab-stairs'))
assert.equal(stops.get('j2-stairs').stair,'西侧')
assert.equal(stops.get('lab-east').stair,'东侧')
assert.ok(!stops.has('j3-east')&&!stops.has('j4-stairs'))
assert.equal(stops.get('j3-stairs').stair,'西侧')
assert.equal(stops.get('j4-east').stair,'东侧')
for(const st of allStairs){
 const id=st.id,base=['west','east','long-stairs'].includes(id)?3.045:-.855
 let p=st
 const route=[]
 function go(len,rot=0){
  p=walk(id,p,len,rot)
  route.unshift([-len,rot])
 }
 for(let floor=1;floor<5;floor++){
  const next=base+3.9*floor,prev=p.y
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
console.log('indoor staircases up and down, ground through top storey',allStairs.length)
for(const id of ['j2','j3','j4','long','lab']){
 const q=stops.get(id)
 const lane=walk(id+' classroom to corridor',q,id==='lab'?5.38:id==='long'?4.41:5.07,Math.PI/2)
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
for(const u of outsideSteps){
 const a=u-photoDoor,b=4.52-6.71
 const p={x:street.x+a*Math.cos(turn)+b*Math.sin(turn),z:street.z-a*Math.sin(turn)+b*Math.cos(turn),y:street.y,turn}
 const end=walk('outside stairs '+u,p,6.1,0,true)
 check('street height',Math.abs(end.y-p.y+.63)<.08,end)
 const back=walk('street to veranda '+u,end,-6.1)
 check('veranda height',Math.abs(back.y-p.y)<.08,back)
}
const onPorch=(u,v=4.28)=>{
 const a=u-photoDoor,b=v-6.71
 return {x:street.x+a*Math.cos(turn)+b*Math.sin(turn),z:street.z-a*Math.sin(turn)+b*Math.cos(turn),y:street.y,turn}
}
walk('whole colonnade',onPorch(-47),99.3,Math.PI/2)
for(let k=1;k<=4;k++){
 const level=3.045+3.9*k
 const p=walk('upper floor '+(k+1),{...onPorch(-52.64,4.42),y:level},105.22,Math.PI/2)
 check('upper gallery height '+k,Math.abs(p.y-level)<.03,p)
}
for(const name of ['wc-east','wc-west']){
 const entry=stops.get(name)
 for(let k=0;k<5;k++){
  const basin=walk(name+' to basin',{...entry,y:entry.y+3.9*k},6.15)
  walk(name+' to corridor',basin,-6.15)
 }
}
console.log('both end washrooms, 5 levels, return to side stairs')
walk('tree walk',stops.get('rain-walk'),22.43)
walk('east junction',stops.get('street-corner'),5.48)
let distance=0
const lane=out.exports.backLane
function connect(label,p,[x,z]){
 const len=Math.hypot(x-p.x,z-p.z)
 const q=walk(label,{...p,turn:Math.atan2(x-p.x,z-p.z)},len)
 check(label+' endpoint',Math.hypot(q.x-x,q.z-z)<.2,q)
 return q
}
{
 // Walk a circuit without teleporting. Visit both doors on both upper floors
 // and take each staircase in both directions, including the shop approach.
 const point=({x,z,turn},u,v)=>[x-u*Math.cos(turn)+v*Math.sin(turn),z+u*Math.sin(turn)+v*Math.cos(turn)]
 const main=stops.get('dining'),shop=stops.get('milk-tea'),door=stops.get('dining-door')
 const hall=(u,v)=>point(main,u,v)
 const inner=(u,v)=>hall(-15.05-v,9.79-u)
 const lobby=stops.get('dining-inner')
 const entry=stops.get('dining-entry')
 const arrivalLane=stops.get('dining-front')
 const turnIn=connect('along curved dining frontage',arrivalLane,[259.24,246.47])
 connect('right turn at white wall',turnIn,[entry.x,entry.z])
 const landing=[249.74,251.71],side=[249.74,253.83],foot=[251.12,249.62]
 const counter=[shop.x,shop.z]
 const arrival=connect('side steps',entry,[251.12,250.41])
 assert(Math.abs(arrival.y-entry.y-.4)<.01)
 const tea=connect('tea shop',arrival,counter)
 const smallDoor=connect('side door',tea,side)
 connect('side door to tables',smallDoor,hall(0,0))
 const arc=Array.from({length:17},(_,i)=>{
  const a=(75+67*i/16)*Math.PI/180
  return [248.9+4.57*Math.cos(a),253.64-4.57*Math.sin(a)]
 })
 const curved=[foot,...arc,[244.79,251.62],[245.86,252.12],landing]
 const stairs=[inner(1.16,3.3),inner(-4.64,3.3),inner(-4.64,1.21),inner(1.16,1.21)]
 const lateral=([x,z])=>(z-main.z)*Math.sin(main.turn)-(x-main.x)*Math.cos(main.turn)
 assert(stairs.every(p=>lateral(p)<-13.84)&&lateral(foot)>0,'inner stairs beyond the leftmost food counter, curved stairs on the right')
 const approach=[lobby.x,lobby.z]
 const cross=[stairs.at(-1),approach,hall(0,0),side,landing]
 const path=[[door.x,door.z],hall(0,0),approach]
 for(let k=0;k<2;k++){
  path.push(...stairs,...cross.slice(1))
  if(!k)path.push(...cross.slice(0,-1).reverse())
 }
 for(let k=0;k<2;k++){
  path.push(...curved.slice(0,-1).reverse())
  if(!k)path.push([251.12,251.3],landing)
 }
 path.push([251.12,251.3],counter,[251.12,250.41],[entry.x,entry.z],[door.x,door.z])
 for(const way of [path,path.slice().reverse()]){
  let p=door
  const visited=new Set()
  for(const target of way.slice(1)){
   p=connect('dining circuit',p,target)
   const label=insideLevel(p.x,p.z,p.y)?.name
   visited.add(label)
   if(label==='学生食堂 · 二层'||label==='学生食堂 · 三层'){
    assert(Math.abs(p.y-stops.get(label.endsWith('二层')?'dining-2':'dining-3').y)<.01)
   }
  }
  for(const place of ['一层','二层','三层','梯下奶茶店'])assert(visited.has('学生食堂 · '+place),place)
  assert(Math.abs(p.y-door.y)<.01)
 }
 // Walk the serving aisle on each floor, then round the right end to the
 // return bins. The reference stop is 2.36 m inside the front entrance.
 const at=(u,v)=>hall(u,-v-2.36)
 const rice=stops.get('dining-rice')
 for(const [id,x] of [['dining-meals',-9.21],['dining-2',-.35],['dining-3',-4.78]]){
  const start=stops.get(id)
  const route=[[start.x,start.z],at(x,-11.76),at(-12,-11.76),at(6.19,-11.76),
   [rice.x,rice.z],at(8.12,-13.8),at(4.94,-17.05),at(4.21,-17.54),at(1.87,-18),at(-2.2,-17.43)]
  let p=start
  for(const target of [...route.slice(1),...route.slice(0,-1).reverse()]){
   p=connect(id+' counter circuit',p,target)
   assert(Math.abs(p.y-start.y)<.01)
  }
  for(const [u,v] of [[-8.29,-12.5],[6.19,-12.54],[1.87,-17.33]]){
   const [x,z]=at(u,v),[a,b]=resolve(x,z,start.y)
   assert(Math.hypot(a-x,b-z)>.26,id+' counter edge')
  }
 }
 console.log('Three dining floors, service aisles, returns, both stairways and tea shop passed')
}
{
 const H=(u,v)=>[197+Math.cos(.423)*u+Math.sin(.423)*v,79+Math.cos(.423)*v-Math.sin(.423)*u]
 let p=stops.get('hall-foyer')
 function visit(label,pts){
  for(const pt of pts)p=connect(label,p,H(...pt))
 }
 for(const s of [-1,1]){
  const start=[-17.457+s*.837,s*7.24]
  const line=[start,[-17.457+s*.837,s*14.84],[-17.457-s*.837,s*14.84],[-17.457-s*.837,s*7.24],[-17.451,0],[-10.45,0]]
  visit('foyer to balcony',line)
  check('arrive balcony',Math.abs(p.y-5.68)<.02,p)
  visit('return from balcony',line.slice(0,-1).reverse())
  check('arrive foyer',Math.abs(p.y-.112)<.02,p)
  visit('foyer to side hall',[[-14.678,7.435*s],[-14.678,s*13.1],[-9.85,13.1*s],[-9.85,10.624*s],[-9.85,13.1*s],[-14.678,s*13.1],[-14.678,s*7.435],[-17.451,0]])
 }
 const down=[[-14.69,7.49],[-14.69,13.02],[-1.21,13.02],[-.75,14.55],[10.29,14.55]]
 visit('hidden passage down',down)
 check('in hall basement',Math.abs(p.y+3.56)<.018,p)
 visit('studios loop',[[10.29,6.84],[-10.29,6.84],[-10.29,-6.84],[10.29,-6.84],[10.29,14.55]])
 visit('return from basement',down.slice(0,-1).reverse())
 check('return from hidden stair',Math.abs(p.y-.112)<.02,p)
}
// Walk each portal from the red spine deep into its wing and back. No
// teleports between the four courtyard wings, long wing or garage.
const redPoint=(u,v)=>[299.29+u*Math.cos(.137)-v*Math.sin(.137),146.46+v*Math.cos(.137)+u*Math.sin(.137)]
{
 let p=stops.get('red-foot')
 const exit=[-.57,-32.25],pad=[-1.67,-35.68],on=[-1.95,-36.36]
 const arc=[pad,on,...Array.from({length:25},(_,i)=>out.exports.galleryStep(i)),[-1.26,-36.12],pad,exit]
 const lower=[[-6.71,-43.68],[-6.71,-36.06],[-5.74,-35.48],[-2.28,-35.48],on,
  ...Array.from({length:25},(_,i)=>out.exports.galleryStep(i)),[-1.26,-36.12],pad,exit]
 for(const pt of lower.slice(1))p=connect('street to stair foot',p,redPoint(...pt))
 check('street flight arrives at 1F',Math.abs(p.y-.095)<.012,p)
 for(let k=0;k<4;k++){
  for(const pt of arc)p=connect('north spiral up',p,redPoint(...pt))
  check('level north landing',Math.abs(p.y-3.045-3.9*k)<.02,p)
 }
 for(let k=3;k>=0;k--){
  for(const pt of [exit,...arc.slice(0,-1)].reverse())p=connect('north spiral down',p,redPoint(...pt))
  check('north stair descent',Math.abs(p.y-(k?3.045+3.9*(k-1):.095))<.02,p)
 }
 for(const pt of lower.slice(0,-1).reverse())p=connect('spiral to street',p,redPoint(...pt))
 check('lower landing reaches road',Math.abs(p.y-(.095-out.exports.drop))<.012,p)
 const entry=stops.get('lab-entry')
 p=connect('walk from stair to garage',p,[entry.x,entry.z])
 check('garage and stair at same grade',Math.abs(p.y-entry.y)<.01,p)
}
// Walk the service end, stair landing and all eight classroom doors on
// every teaching floor. The last room now spans the former inner stair.
{
 const wings=[
  ['j2',274.85,119.655,6.56,-1,-18.096],
  ['j3',269.65,155.19,7.14,-1,18.396],
  ['j4',325.59,160.01,6.56,1,14.951]
 ]
 let visited=0
 for(const [id,x,z,d,side,redV] of wings){
  const at=(u,v)=>[x+u*Math.cos(.137)-v*Math.sin(.137),z+u*Math.sin(.137)+v*Math.cos(.137)]
  const lane=d-1.44,edge=side<0?13.172:14.782,span=(edge+24.665)/4
  const stair=side*(edge+2.265),wc=side*(edge+7.158)
  for(let k=2;k<=5;k++){
   const y=3.045+(k-2)*3.9
   let p={...stops.get(id+'-hall'),y}
   const go=(u,v)=>{
    p=connect(id+' '+k+'F '+[u,v],p,at(u,v))
    assert.ok(Math.abs(p.y-y)<.01,'flat floor in '+id)
   }
   go(wc,lane);go(wc,-.49)
   assert.match(insideLevel(p.x,p.z,p.y).name,/卫生间/)
   go(wc,lane);go(stair,lane);go(stair,1.83);go(stair,lane)
   for(let i=0;i<4;i++){
    const first=side*(edge-i*span),last=side*(edge-(i+1)*span)
    const a=first-side*1.82,b=last+side*1.82
    go(a,lane);go(a,-.125);go((a+b)/2,-.125)
    assert.ok(insideLevel(p.x,p.z,p.y).name.endsWith((k*100+i+1)+' 教室'))
    if(i===3){
     go(-side*20.45,-.125)
     assert.ok(insideLevel(p.x,p.z,p.y).name.endsWith((k*100+4)+' 教室'))
    }
    go(b,-.125);go(b,lane)
    visited++
   }
   const hall=connect(id+' to red link',p,redPoint(0,redV))
   assert.ok(Math.abs(hall.y-y)<.01)
   if(side<0){
    p={...stops.get(id+'-bridge'),y}
    p=walk(id+' yellow link '+k,p,4.12)
    go(-23.91,lane);go(stair,lane)
    p=connect(id+' across to red link',p,redPoint(0,redV))
    assert.ok(Math.abs(p.y-y)<.01)
   }
  }
 }
 assert.equal(visited,48)
 console.log('three teaching wings: toilets, stair landings, 48 rooms, both doors and connecting galleries')
}
// One unbroken walk from the courtyard via the open spiral to each
// gallery, through the doors of the new fourth classrooms and back down.
{
 let p=stops.get('court-spiral')
 const start=[4.76,18.64],approach=[5.85,18.28]
 const route=[approach,...Array.from({length:25},(_,i)=>out.exports.courtyardStep(i)),start]
 const go=(pt,name)=>p=connect('courtyard spiral '+name,p,redPoint(...pt))
 for(let k=1;k<=4;k++){
  for(const pt of route)go(pt,'up '+k)
  const y=3.045+(k-1)*3.9
  for(const q of [[0,18.64],[-5.325,18.396],[-5.325,12.571],[-7.72,12.571],[-5.325,12.571],[-5.325,18.396],[0,18.64],start,
   [5.059,14.951],[5.059,9.706],[7.45,9.706],[5.059,9.706],[5.059,14.951],[4.76,14.951],start]){
   go(q,'wing '+k)
   assert.ok(Math.abs(p.y-y)<.01,'level court landing and former stair bay')
  }
 }
 for(let k=3;k>=0;k--){
  for(const pt of route.slice(0,-1).reverse())go(pt,'down '+k)
  go(start,'exit '+k)
  assert.ok(Math.abs(p.y-(k?3.045+3.9*(k-1):.095))<.01,'descend courtyard stair')
 }
}
for(let floor=1;floor<=4;floor++){
 const base=3.045+3.9*(floor-1)
 let p={...stops.get('red'),y:base}
 const visit=(u,v)=>{
  p=connect('central gallery '+floor+' ('+u+','+v+')',p,redPoint(u,v))
  check('central gallery height '+floor,Math.abs(p.y-base)<.005,p)
 }
 for(const [v,t] of [[-26.702,1],[-18.096,-1],[14.951,1],[18.396,-1]]){
  visit(0,v);visit(17*t,v);visit(0,v)
 }
 visit(0,23);visit(0,52);visit(1.02,52)
 if(floor===1){
  const landing=walk('enter clock stairs from flat 2F link',{...p,turn},1.08)
  let parking=walk('move to descending flight',landing,-2.04,pi/2)
  for(const [len,rot] of [[7.23,0],[2.04,pi/2],[-16.67,0]])parking=walk('red to garage',parking,len,rot)
  check('arrive in garage from red',Math.abs(parking.y-.095)<.04,parking)
 }
 visit(0,52);visit(0,23);visit(0,-30)
 for(const offset of [-2.18,-1.05,0,1.05,2.18]){
  const [x,z]=redPoint(offset,34)
  const toLink=connect('full gallery width '+offset,{x,z,y:base},redPoint(offset,51.78))
  connect('leaving gallery '+offset,toLink,[x,z])
 }
 const [sx,sz]=redPoint(0,47.4467501375+5.64)
 const door=stops.get('long-stairs')
 assert.ok(Math.abs(Math.hypot(door.x-sx,door.z-sz)-1.02)<.01,'clock stair aligned with centre of gallery')
}
// Sample between the junctions as well, including the former inclined span.
for(let floor=0;floor<4;floor++)for(let j=0;j<=152;j++){
 const [x,z]=redPoint(0,-29+j*.5),y=3.045+3.9*floor
 assert.ok(Math.abs(ground(x,z,y)-y)<.002,'flat gallery '+floor+' sample '+j)
}
const [topX,topZ]=redPoint(0,41.52)
const [bx,bz]=resolve(topX,topZ,18.645)
assert.ok(Math.hypot(bx-topX,bz-topZ)>.26,'top storey has no opening onto the red roof')
console.log('all five buildings linked on 2F to 5F, no change of level, both ways')
let basement=stops.get('down-garage')
const down=[[7.23,0],[2.04,pi/2],[-16.67,0]]
for(const [d,a] of down)basement=walk('2F to parking',basement,d,a)
const b1=stops.get('garage-stairs')
check('arrive in B1',Math.hypot(basement.x-b1.x,basement.z-b1.z,basement.y-.095)<.06,basement)
walk('B1 to open road',basement,-8.32)
for(const [d,a] of down.reverse())basement=walk('parking to 2F',basement,-d,a)
check('return to 2F',Math.abs(basement.y-3.045)<.026,basement)
const dormHall=walk('through left entrance',stops.get('houde-door'),11.53)
check('inside gate',Math.abs(dormHall.y-2.415)<.03,dormHall)
walk('back onto tree road',dormHall,-11.53)
walk('canteen towards residence',stops.get('houde-lane'),16.56)
{
const side=stops.get('houde-deck-stairs')
const roadPt=(u,v)=>[272.3+u*Math.cos(.1363)-v*Math.sin(.1363),212.28+u*Math.sin(.1363)+v*Math.cos(.1363)]
// Pass the projected steps at street level and walk below the dorm roof.
const oldBase=roadPt(73.6,-1.46)
let court={x:oldBase[0],z:oldBase[1],y:2.415}
for(const pt of [[79.55,-1.46],[79.55,.62],[81.47,.62]])court=connect('under dorm canopy',court,roadPt(...pt))
check('no direct second-floor stairs',Math.abs(court.y-2.415)<.03,court)
const stepsToRoad=[[72.42,0],[78.21,0],[78.21,1.71],[74.2,1.71],[74.2,9.62],[49.38,9.62]]
let turn=side
for(const [u,v] of stepsToRoad.slice(1)){
 turn=connect('two turns to high lane',turn,roadPt(u,v))
 if(u===78.21)check('both turns are at half height',Math.abs(turn.y-3.5775)<.014,turn)
}
for(let j=0;j<=30;j++)check('no middle risers',Math.abs(ground(...roadPt(78.21,j*.06),3.5775)-3.5775)<.003,turn)
check('east lane stays on podium',Math.abs(turn.y-4.74)<.024,turn)
const shopDoor=stops.get('market-door')
turn=connect('eastern stair to market door',turn,[shopDoor.x,shopDoor.z])
turn=connect('return from market door',turn,roadPt(49.38,9.62))
for(const [u,v] of stepsToRoad.slice(0,-1).reverse())turn=connect('return to lower street',turn,roadPt(u,v))
turn=connect('to classroom side',turn,roadPt(72.42,-2.36))
check('eastern stairs reach street only',Math.abs(turn.y-2.415)<.023,turn)
let gap=stops.get('dorm-rise')
gap=connect('ramp to gap',gap,roadPt(81.6,11.24))
check('level with gap',Math.abs(gap.y-4.74)<.014,gap)
gap=connect('from gap to upper lane',gap,roadPt(62,11.24))
gap=connect('from high lane to gap',gap,roadPt(81.6,11.24))
gap=connect('end grille',gap,roadPt(81.6,23.09))
check('uphill to end grille',gap.y>5.53,gap)
for(let i=0;i<30;i++)[gap.x,gap.z]=resolve(gap.x-.01359,gap.z+.099,gap.y)
check('gate stays closed',gap.z<roadPt(81.6,23.61)[1],gap)
gap=connect('return down gap',gap,roadPt(81.6,2.04))
check('ramp returns to road',Math.abs(gap.y-2.415)<.03,gap)
}
console.log('residence lane, two-turn stair and gated dorm slope, both ways')
// Cross the pond, enter Boya, turn into the arcade, then come back
// through the same moving leaves. The history museum remains separate.
const boyaDoor=stops.get('boya-door')
const boyaRoute=[[181.17,133.4],[170.88,129],[169.48,129.72],[164.1,129.72],[164.1,138],[164.1,144]]
let boya={x:181.17,z:133.4,y:.095}
for(const pt of boyaRoute.slice(1))boya=connect('north bridge to Boya arcade',boya,pt)
for(const pt of boyaRoute.slice(0,-1).reverse())boya=connect('Boya arcade to north bridge',boya,pt)
const foyer=walk('Boya entrance from visit menu',boyaDoor,7.7)
assert.match(insideLevel(foyer.x,foyer.z,foyer.y)?.name,/博雅楼/)
walk('leave Boya foyer',foyer,-7.7)
{
 const base=stops.get('boai-side'),landing=stops.get('boai-arcade')
 for(const side of [-1.85,0,1.85]){
  const dx=side*Math.cos(base.turn),dz=-side*Math.sin(base.turn)
  const start={...base,x:base.x+dx,z:base.z+dz}
  const top=walk('Boai central steps '+side,start,8.36)
  check('Boai central landing',Math.hypot(top.x-landing.x-dx,top.z-landing.z-dz,top.y-1.5)<.04,top)
  const street=walk('Boai descent '+side,top,-8.36)
  check('Boai street',Math.hypot(street.x-start.x,street.z-start.z,street.y-start.y)<.04,street)
 }
 const start=stops.get('boai-lane')
 const rear=connect('south drive to rear lane',start,out.exports.hallRoad[2])
 check('southern approach grade',Math.abs(rear.y-(.095-out.exports.drop))<.02,rear)
 connect('back to southern approach',rear,[start.x,start.z])
}
const museum=stops.get('history'),nearNote=out.exports.nearHistoryNote
assert.ok(!nearNote(museum))
const noteSpot=walk('approach inscription',museum,2.8)
assert.ok(nearNote(noteSpot)&&nearNote(stops.get('history-in')))
assert.ok(!nearNote({...noteSpot,y:3.7})&&!nearNote(null))
assert.ok(!nearNote(walk('leave inscription',noteSpot,-2.8),true))
const intoMuseum=(u,v)=>[museum.x+Math.sin(museum.turn)*v+Math.cos(museum.turn)*u,museum.z+Math.cos(museum.turn)*v-Math.sin(museum.turn)*u]
for(let i of [-.92,0,.92]){
 let [x,z]=intoMuseum(i,3.71)
 for(let j=0;j<30;j++)[x,z]=resolve(x+.08*Math.sin(museum.turn),z+.08*Math.cos(museum.turn),museum.y)
 assert.ok(Math.hypot(x-museum.x,z-museum.z)<4.23,'museum door closed')
}
console.log('museum door closed, message inside approach zone only')
// Follow the paved apron from the gym under the high return of the spiral.
let art=stops.get('art')
for(const pt of [[150,158],[152.8,164.21],[155.91,167.34],[159.38,167.31],[159.95,165.16],[stops.get('art-stairs').x,stops.get('art-stairs').z]])art=connect('gym to art stair',art,pt)
const arcPts=[...Array.from({length:23},(_,i)=>out.exports.spiralPoint(i)),[157.53,167.06],[157.53,169.46],[165.84,169.46],[166.59,168.18],[163,164.3],[159.65,160.94],[157.03,155.16],[155.34,149.82],[153.94,144],[153.81,127]]
for(const pt of arcPts)art=connect('art spiral ascent',art,pt)
check('arrive art gallery',Math.abs(art.y-3.7)<.02,art)
for(const pt of arcPts.slice(0,-1).reverse())art=connect('art spiral descent',art,pt)
art=connect('foot of spiral',art,[stops.get('art-stairs').x,stops.get('art-stairs').z])
check('art back at foot',Math.abs(art.y-.095)<.02,art)
const gateLeaf=s.getObjectByName('艺术楼二楼铁门东扇')
for(let j=0;j<30;j++)out.exports.updateDoors(stops.get('art-return'),.02)
assert.ok(Math.abs(gateLeaf.rotation.y)>3,'opens from the gallery side')
for(let j=0;j<30;j++)out.exports.updateDoors(stops.get('art-stairs'),.02)
assert.ok(Math.abs(gateLeaf.rotation.y)<.05,'closes behind the visitor')
console.log('B1 central stairs, semi-enclosed residence and spiral to second-floor arc, both ways')
walk('start outside through north gate',{x:149.1840,z:40.2299,y:.095,turn:.52},33.4)
const northPoint=(u,v)=>[153.4+u*Math.cos(.423)+v*Math.sin(.423),47.5-u*Math.sin(.423)+v*Math.cos(.423)]
for(const u of [-2.39,0,2.25,3.61]){
 const [x,z]=northPoint(u,-36.6)
 const q=connect('north approach to avenue',{x,y:.095,z},northPoint(u,19.26))
 connect('avenue to north approach',q,[x,z])
}
let treeWalk=stops.get('rain-walk')
const shadedPath=[[6.91,-3.49],[3.61,-2.38],[3.61,10.57],[3.61,19.16]]
for(const p of shadedPath)treeWalk=connect('tree walk to gate',treeWalk,northPoint(...p))
for(const p of [...shadedPath.slice(0,-1).reverse(),[6.91,-27.42]])treeWalk=connect('gate to tree walk',treeWalk,northPoint(...p))
{
 // Sightlines are important, but the new furniture must leave a
 // continuous route to the crossing and along the middle of the garden.
 const ave=stops.get('avenue'),a=Math.atan2(128.66-53.87,189.7-156.16)
 const end=connect('inside divider on Lide Road',ave,[ave.x+47*Math.cos(a),ave.z+47*Math.sin(a)])
 connect('back along Lide Road',end,[ave.x,ave.z])
 const court=stops.get('palm-court')
 connect('path through palm court',court,[court.x+47*Math.cos(.146),court.z+47*Math.sin(.146)])
 const u=109*Math.PI/180
 const seat=r=>[76.4+r*Math.cos(u),103.4-r*Math.sin(u)]
 const [x,z]=seat(40.21)
 const row=connect('four low bleacher tiers',{x,z,y:.095},seat(45.04))
 assert.ok(Math.abs(row.y-.999)<.02)
 connect('bleachers back to apron',row,[x,z])
}
console.log('north gate, four tracks and tree walk to pedestrian entrance both ways')
connect('street corner to rear road',stops.get('street-corner'),lane[0])
{
 const {drop,lab,roadZ,surfaceColor,hallRoad,hallRoute}=out.exports,low=.095-drop
 const atLab=(u,v)=>[lab.x+u*Math.cos(lab.a)-v*Math.sin(lab.a),lab.z+u*Math.sin(lab.a)+v*Math.cos(lab.a)]
 const start=([x,z],y)=>({x,z,y})
 const traverse=(name,points,y)=>{
  let p=start(points[0],y)
  for(const q of points.slice(1))p=connect(name,p,q)
  for(const q of points.slice(0,-1).reverse())p=connect(name+' return',p,q)
  assert.ok(Math.abs(p.y-y)<.02,name+' return height')
 }
 // From the two upper drives, past the auditorium, through the bend and
 // up the two ramps at the annex. Test the same routes in reverse.
 const north=[[225.19,88.61],[228.96,91.45],[231.98,92.72],[236.97,93.8],[357.2,108.8]]
 for(const q of [...north,hallRoad[1],hallRoad[2],lane.at(-1)])assert.ok(Math.abs(ground(...q,.095)-low)<.01)
 traverse('auditorium to side gate',[...hallRoad.slice(0,3),...north,lane.at(-1)],.095)
 traverse('southern approach',[hallRoad[3],hallRoad[2],north[0]],.095)
 for(const offset of [-1.35,0,1.35])traverse('auditorium drive '+offset,hallRoute(offset),.095)
 const roadTint=surfaceColor(233,92)
 for(const q of [[188.79,60.76],[204.8,96.33],[217.06,69.97],[224.65,87.39],[228,90]])
  assert.ok(surfaceColor(...q).equals(roadTint),'asphalt mismatch at '+q)
 for(const q of [[250,103.4],[271,106.5],[283,108.3]]){
  const {r,g,b}=surfaceColor(...q)
  assert.ok(g>r&&g>b,'expected grass behind building 1 at '+q)
 }
 // Walk from the middle of the south drive to the raised garden, past
 // the stair tower, to the tables and the yellow link. Return the same way.
 const {gardenWalk,gardenStair:stair,hallPoint:pt}=out.exports
 const street=stops.get('boai-garden-steps')
 const [trail,...spurs]=out.exports.gardenPaths
 traverse('Boai garden from hall',[[street.x,street.z],...gardenWalk,...trail.slice(1)],street.y)
 for(const du of [-.59,0,.59]){
  const x=stair.u+du,point=v=>pt([x,v])
  const bottom=ground(...point(19.86),.095)
  traverse('garden stairs '+du,[point(19.86),point(25.05)],bottom)
  let y=ground(...point(stair.first-.005),bottom)
  for(let i=0;i<stair.count;i++){
   const next=ground(...point(stair.first+stair.tread*(i+.5)),y)
   assert(Math.abs(next-y-.15)<.005,'small garden riser')
   y=next
  }
  assert(Math.abs(y-.095)<.01&&y-bottom>.6)
 }
 for(const u of [5.6,11.5,15.5]){
  const street=ground(...pt([u,20]),0),garden=ground(...pt([u,23.88]),0)
  assert(garden-street>1.15&&Math.abs(garden-.095)<.01,'garden above the drive')
  const [x,z]=pt([u,22.5]),[a,b]=resolve(x,z,street)
  assert(Math.hypot(a-x,b-z)>.11,'retaining wall blocks walking through the bank')
 }
 console.log('Boai garden, five risers, level path and return passed')
 for(const spur of spurs)traverse('garden seating',spur,.095)
 for(const pt of [[213.17,98.14],[231.83,102.85],[235.1,113.7],[241.27,111.4],[243.8,118.51]])assert.equal(ground(...pt,.095),.095)
 // East of the tapered end of the new wall the lawn still drops
 // continuously to Lishen Road without crossing the laboratory driveway.
 for(let x=248;x<298;x++){
  let y=low
  for(let d=3;d<=14;d+=.125){
   const next=ground(x,roadZ(x)+d,y)
   assert.ok(next>=y-.002&&next-y<.12,'discontinuous lawn at '+[x,d])
   y=next
  }
  assert.ok(Math.abs(y-.095)<.01,'lawn must meet the upper slab')
 }
 const wingPt=(u,v)=>[274.85+u*Math.cos(.137)-v*Math.sin(.137),119.655+u*Math.sin(.137)+v*Math.cos(.137)]
 traverse('through undercroft along honour boards',[wingPt(-19,-2.3),wingPt(-19,-5.85),wingPt(-12.58,-5.85),wingPt(-12.58,-2.3),wingPt(17,-2.3)],.095)
 traverse('annex approach',[[356.46,149.9],[356.44,149.03],[361.83,115.21],[361.76,113.84],
  [361.35,112.43],[360.67,110.97],[359.24,109.67],north.at(-1)],.095)
 // Seven garage bays are still open to the road. The east bay now
 // contains the store and an enclosed landing, with no garage access.
 for(let i=0;i<7;i++){
  const u=-20.6+6*i
  traverse('lab bay '+i,[atLab(u,-18.2),atLab(u,-1.86)],low)
  for(const v of [-17,-12,-9.31,-8,-2,1])assert.ok(Math.abs(ground(...atLab(u,v),low)-low)<.01)
  assert.equal(insideLevel(...atLab(u,-2),low)?.name,'实验楼 · 地下车库')
  assert.ok(Math.abs(ground(...atLab(u,-2),.095)-.095)<.01)
 }
 traverse('apron to annex road',[atLab(-24,-12.55),atLab(28.96,-12.55)],low)
 for(let u=24;u<=29;u+=.04)for(const v of [-14,-12,-9.42]){
  assert.ok(Math.abs(ground(...atLab(u,v),low)-low)<.01,'raised lip across driveway')
 }
 traverse('lab aisle',[atLab(-23.5,-1.86),atLab(16.3,-1.86),atLab(16.3,1.37),atLab(17.48,1.37)],low)
 const store=[[19.25,1.37],[19.25,-7.61],[22.35,-7.61]].map(([u,v])=>atLab(u,v))
 assert.equal(insideLevel(...atLab(17.48,1.37),low)?.name,'实验楼 · 地下车库')
 assert.equal(insideLevel(...store[0],low)?.name,'实验楼 · 地下室楼梯间')
 assert.equal(insideLevel(...store.at(-1),low)?.name,'实验楼 · 地下杂物间')
 const blocked=(u,v,y)=>{
  const [x,z]=atLab(u,v),[xx,zz]=resolve(x,z,y)
  assert.ok(Math.hypot(xx-x,zz-z)>.19,'missing wall at '+[u,v,y])
 }
 // Neither side of the return partition can be crossed. Include the
 // former aisle, the entire parking side and the road-facing window.
 for(let v=-9.04;v<3.15;v+=.17){
  blocked(18.25,v,low)
  blocked(18.55,v,low)
  blocked(24.9,v,low)
 }
 for(let u=18.55;u<25;u+=.17){
  blocked(u,3.28,low)
  blocked(u,3.02,low)
  blocked(u,-9.33,low)
 }
 blocked(21.76,-9.36,low)
 traverse('clear storeroom floor',[...store,atLab(23.98,-7.61),atLab(23.98,-8.47),atLab(19.26,-8.47)],low)
 // Descend the east stair, turn beside the landing, visit the store
 // and walk back to the upper corridor. Check both half-landings.
 let p=stops.get('lab-down')
 const toStore=[[23.14,-4.9],[21.1,-4.9],[21.1,1.37]].map(q=>atLab(...q)).concat(store)
 for(const [j,q] of toStore.entries()){
  p=connect('lab stair to B1',p,q)
  assert.ok(Math.abs(p.y-(j<2?.095-drop/2:low))<.02,'B1 descent '+j)
 }
 for(const q of toStore.slice(0,-1).reverse())p=connect('store return',p,q)
 p=connect('B1 to 1F',p,atLab(23.14,2.33))
 assert.ok(Math.abs(p.y-.095)<.01)
 // The courtyard side of the west lobby is a window bay, even on 1F.
 for(const u of [-24.55,-23.55,-22.55]){
  blocked(u,9.025,.095)
  blocked(u,8.78,.095)
 }
 traverse('west lab entrance',[atLab(-28.72,0),atLab(-23.55,0),atLab(-23.55,8.09)],.095)
 for(const [floor,y] of [.095,3.045,6.945,10.845,14.745].entries()){
  traverse('lab central corridor '+floor,[atLab(-28.72,0),atLab(19.06,0),atLab(19.06,1.59),atLab(22.88,1.59)],y)
  if(floor===0)traverse('former 1st wing stair on open ground floor',[redPoint(-7.72,-18.1),redPoint(-7.72,-27.63)],y)
  assert.match(insideLevel(...atLab(-20.45,0),y).name,/大走廊/)
  // The two doors of every room lead back into the same central corridor.
  for(const centre of [-15.1,-1.8,11.5])for(const side of [-1,1]){
   const l=centre-4.47,r=centre+4.47
   traverse('through lab '+[floor,centre,side],[atLab(l,0),atLab(l,side*5.38),atLab(r,side*5.38),atLab(r,0)],y)
   assert.match(insideLevel(...atLab(centre,side*5.38),y)?.name,/实验教室/)
   blocked(centre,side*8.76,y)
   blocked(centre,side*1.76,y)
  }
 }
 console.log('lower road, seven garage bays, stair-only B1 storage, both sides of the lab corridor on five floors')
}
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
{
 const route=[[123.63,114.29],[122.6,114.29]]
 let p=stops.get('tower-door')
 const go=pt=>{p=connect('clock stair',p,pt)}
 for(const pt of route)go(pt)
 const path=[[122.6,108.69],[124.64,108.69],[124.64,114.32]]
 for(const h of [6.317,11.56,16.81,22.47]){
  for(const pt of path)go(pt)
  check('clock floor '+h,Math.abs(p.y-h)<.024,p)
  if(h<12){go([124.13,114.32]);go([124.13,119.15]);go([124.13,114.32])}
  if(h<22)go(route[1])
 }
 go([123.76,115.227]);go(path[2])
 for(const h of [16.81,11.56,6.317,.095]){
  for(const pt of [path[1],path[0],route[1]])go(pt)
  check('clock descent '+h,Math.abs(p.y-h)<.024,p)
  if(h>.1)go(path[2])
 }
 go(route[0]);go([123.63,119.2])
}
// The two glazed storeys at the hockey end and the doorway to their
// right must not be interchanged. Test collision from the track side.
for(const z of [176.8,179.1,181.1,183.9]){
 const [x]=resolve(121.91,z,.095)
 assert.ok(x<121.86,'closed bays by the small rink')
}
connect('south entrance between window bays',{x:118,z:186.48,y:.095},[128,186.48])
const banner=s.getObjectByName('EDG 2021')
assert.ok(banner?.isMesh&&banner.position.y>12,'sill banner above the palm canopy')
for(const [id,name] of [['hall-foyer','礼堂木门'],['tower-door','钟楼铁门']]){
 const leaf=s.getObjectByName(name+'右扇'),p=stops.get(id)
 out.exports.updateDoors(null,1)
 const shut=leaf.rotation.y
 out.exports.updateDoors(leaf.position,1)
 assert.ok(Math.abs(leaf.rotation.y-shut)>1.5,name+' opens')
 out.exports.updateDoors(p,1)
 assert.ok(Math.abs(leaf.rotation.y-shut)<.001,name+' returns')
}
// The five clock-side gaps must be walkable from the track as well as
// visible. The last one is just before the stair up to the rostrum.
for(const z of [116.95,122.84,129.86,136.88,141.84]){
 const q=connect('clock-side colonnade '+z,{x:113.2,z,y:.095},[130.1,z])
 connect('court to running track '+z,q,[113.2,z])
}
console.log('all five open gym bays, both ways')
const path=out.exports.gymPath
let rp={x:path[0][0],z:path[0][1],y:.095}
for(const pt of path.slice(1))rp=connect('rink to back road',rp,pt)
// The lane in the trees belongs to the neighbourhood. The stairs, rear
// path and library approach must all stay on the walkable side of the wall.
for(const [x,z] of [[208,197],[211,203],[214,214],[214,221]])
 assert(!inside(x,z,out.exports.boundary),'wooded lane inside campus')
for(const [x,z] of [...path,[209,183],[215,184],[222,197]])
 assert(inside(x,z,out.exports.boundary),'campus approach outside wall')
for(const [x,z] of [[201.1,195],[207,191.7],[217.9,211]]){
 const [xx,zz]=resolve(x,z,2.415)
 assert(inside(xx,zz,out.exports.boundary),'escaped through perimeter at hall')
}
const stairFoot=stops.get('volley-steps')
connect('back road to plaza steps',rp,[stairFoot.x,stairFoot.z])
const plazaCorner=connect('steps to tiled plaza',stairFoot,[199.13,184.32])
const plazaSide=connect('walk beside volleyball hall',plazaCorner,[199.13,179])
const backToSteps=connect('tiled plaza to landing',plazaSide,[199.13,184.32])
connect('return to steps',backToSteps,[stairFoot.x,stairFoot.z])
const heights=new Set()
for(let i=0;i<90;i++){
 const d=.6+i*.1
 heights.add(ground(stairFoot.x+Math.sin(stairFoot.turn)*d,stairFoot.z+Math.cos(stairFoot.turn)*d))
}
assert.equal(heights.size,14,'expected 14 distinct stone treads')
const stairTop=walk('volley steps up',stairFoot,13.4)
check('volley upper landing',Math.abs(stairTop.y-2.415)<.01,stairTop)
const stairReturn=walk('volley steps down',stairTop,-13.4)
check('volley return to plaza',Math.abs(stairReturn.y-stairFoot.y)<.03,stairReturn)
for(const pt of path.slice(0,-1).reverse())rp=connect('back road to track',rp,pt)
let hockey=walk('rink entrance',stops.get('hockey-door'),4.36)
walk('rink floor',hockey,8,pi/2)
let gymLobby=connect('gym door to stair',{x:119,z:186.54,y:.095},[130.78,186.54])
connect('gym lobby to bottom',gymLobby,[136.07,184.86])
walk('gym door to volleyball', {x:139,z:186.5,y:.095,turn:pi/2},12.43)
walk('east side link to rink',{x:151.52,z:186.5,y:.095,turn:0},18.64)
{
 // Follow the player's screenshot between the two halls, enter from the
 // east, visit both ends of the racks, then walk to the original rink gate.
 const door=stops.get('skate-store'),rack=stops.get('skate-rack')
 let p={x:151.52,z:186.5,y:.095}
 for(const [x,z] of [[151.52,196.66],[door.x,door.z],[151.52,200.11],[rack.x,rack.z],
   [148.1,200.11],[148.1,201.49],[148.1,198.89],[148.1,200.11],[151.52,200.11],
   [151.52,205.14],[133.34,205.14],[133.34,201.14]]){
  p=connect('skate store and rink',p,[x,z])
  assert(Math.abs(p.y-.095)<.03)
 }
 for(const [x,z] of [[149.68,198.11],[148.6,203.13],[147.31,200.11],[148,197.96]]){
  const [a,b]=resolve(x,z,.095)
  assert(Math.hypot(a-x,b-z)>.24,'skate store wall, shelving or bench')
 }
}
const underground=walk('parking from low road',stops.get('garage'),11.1)
check('under classroom',underground.y<.143,underground)
walk('return from garage',underground,-11.1)
walk('parked car aisle',stops.get('garage'),39,pi/2)
// Walk the teaching bays and lab corridor. The labels and
// support heights belong to the slab even near the stair landings.
for(const id of ['j2','j3','j4','lab']){
 const p=stops.get(id+'-ground')
 const t=id==='lab'?Math.PI/2-out.exports.lab.a:p.turn-.182
 const q=walk(id+' colonnade',{...p,turn:t},29.5)
 walk(id+' return',q,-29.5)
 for(let u=0;u<31;u+=2.48){
  const x=p.x+Math.sin(t)*u,z=p.z+Math.cos(t)*u
  const a=insideLevel(x,z,.095)
  check(id+' floor',a?.name.includes(id==='lab'?'一楼大走廊':'架空层')&&Math.abs(a.height-.095)<.001,{x,z,y:a?.height??0})
 }
}
const wallPoint=r=>[76.4+r*Math.cos(121.074*pi/180),199.4+r*Math.sin(121.074*pi/180)]
const [sx,sz]=wallPoint(39.33)
const topOfWall=connect('stair next to mural',{x:sx,y:.095,z:sz},wallPoint(48.19))
check('south stair landing',topOfWall.y>4.3,topOfWall)
connect('down from mural',topOfWall,[sx,sz])
const startBank=stops.get('bank-steps')
let bank=connect('stair to bank',startBank,[122.94,208.25])
check('raised terrace behind the bars',bank.y>2.9,bank)
const curve=Array.from({length:10},(_,i)=>{
 const t=(14+1.84*i)*pi/180
 return [76.4+47.86*Math.cos(t),199.4+47.86*Math.sin(t)]
})
for(const to of [...curve,...curve.slice(0,-1).reverse(),[122.94,208.25]])bank=connect('blue terrace',bank,to)
bank=connect('back down to track',bank,[startBank.x,startBank.z])
check('lower apron',Math.abs(bank.y-.095)<.005,bank)
let flat=connect('round the stone kerb',bank,[115.96,204.56])
flat=connect('stair to rink',flat,[117.9,204.11])
for(const p of [[120.57,203.76],[123.2,205.14],[stops.get('hockey-door').x,205.14]])flat=connect('passing the net',flat,p)
const ann=northPoint(-6.74,-23.92)
let right=connect('past annex facade',{x:ann[0],z:ann[1],y:.095},northPoint(-6.74,2.14))
for(const p of [[-2.26,2.14],[-2.26,7.13],[-51.51,7.13]])right=connect('around gate return',right,northPoint(...p))
console.log('four teaching ground floors, bank stairs, blue stand, rink path and gate return')
// Walk around the eastern end of the building, up to the front doors.
const j5Point=(u,v)=>[296.82+u*Math.cos(.137)-v*Math.sin(.137),194.015+u*Math.sin(.137)+v*Math.cos(.137)]
const rampRoute=[[31.18,14.97],[31.18,8.78],[41.52,8.78],[41.52,4.5],[eastDoor,4.5],[eastDoor,-1.24]].map(p=>j5Point(...p))
let rampUser=stops.get('ramp-door')
for(const q of rampRoute.slice(1))rampUser=connect('sidewalk to classroom',rampUser,q)
check('top of slope',Math.abs(rampUser.y-3.045)<.02,rampUser)
for(const q of rampRoute.slice(0,-1).reverse())rampUser=connect('classroom to sidewalk',rampUser,q)
check('bottom of slope',Math.abs(rampUser.y-2.415)<.02,rampUser)
const streetPoint=(u,v)=>{const [x,z]=j5Point(u,v);return {x,z,y:2.415}}
for(const v of [8.4,9.16])connect('ramp edge',streetPoint(31.18,v),j5Point(41.52,v))
connect('access to stone table',streetPoint(37.14,14.95),j5Point(37.14,13.12))
for(const v of [16.8,18.55,20.3])connect('Shuren lane past paired trees',streetPoint(47,v),j5Point(23,v))
connect('table sidewalk',streetPoint(22,14.95),j5Point(54,14.95))
for(const u of [56.3,58.45,60.49])connect('room between buildings',streetPoint(u,6.5),j5Point(u,-6.25))
let lunch=stops.get('food-lane')
for(const p of [[58.46,-6.38],[57.2,-10.61],[55.9,-15.8],[52.11,-21.5],[52.11,-23.05]])lunch=connect('street to canteen',lunch,j5Point(...p))
check('canteen entrance plaza',Math.abs(lunch.y-stops.get('bowen-door').y)<.12,lunch)
const stoneWay=out.exports.stoneWay
let behindDining={x:stoneWay[0][0],z:stoneWay[0][1],y:2.415}
for(const q of [...stoneWay.slice(1),...stoneWay.slice(0,-1).reverse()])behindDining=connect('dining walk both ways',behindDining,q)
console.log('stone walk in both directions, accessible slope and classroom, table path and widened canteen junction')
const highFront=walk('high street to upper corridor',stops.get('high-side'),10.63)
check('street steps up to class',Math.abs(highFront.y-3.045)<.025,highFront)
const feeder=walk('eastern slope from car park',stops.get('garage-slope'),17.39)
check('upper landing on side',feeder.y>1.8,feeder)
let climb=stops.get('garage')
const upRoute=[j5Point(43,-10.61),j5Point(56,-10.61),j5Point(55.88,11.74),j5Point(44.46,11.74),j5Point(44.46,4.82),j5Point(eastDoor,4.82),j5Point(eastDoor,-1.41)]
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
// Approach the dorm from Shuren Road, take both stair runs, turn left
// into the courtyard and leave via the same door before going to lunch.
{
 const c=Math.cos(.137),sine=Math.sin(.137)
 const pt=(u,v)=>[308.175+c*u-sine*v,241.39+sine*u+c*v]
 const stop=id=>{const {x,z}=stops.get(id);return [x,z]}
 const gate=pt(-39.64,5.51)
 const atGate=()=>Math.hypot(...resolve(...gate,4.74).map((x,i)=>x-gate[i]))
 out.exports.updateDoors(null,1)
 assert(atGate()>.3,'Mingde gate closes')
 let p=stops.get('terrace')
 const to=(x,z)=>{p=connect('canteen approach '+x+','+z,p,[x,z])}
 to(...pt(-47.49,-23.93));to(...stop('canteen-lane'))
 to(...pt(-47.71,-5.46));to(...stop('girls-steps'))
 for(const v of [-3.28,.21,3.65,5.51])to(...pt(-41.57,v))
 assert(Math.abs(p.y-4.74)<.01,'Mingde west landing')
 to(...gate)
 assert(atGate()<.02,'Mingde gate opens')
 to(...pt(-30.86,5.51));to(...stop('girls-court'))
 assert(Math.abs(p.y-4.5)<.01&&atGate()>.3,'lower court and gate relock')
 to(...pt(-30.86,5.51));to(...gate);to(...pt(-41.57,5.51))
 to(...stop('girls-steps'))
 assert(Math.abs(p.y-2.415)<.01,'descend to canteen lane')
 to(...pt(-47.71,-5.46));to(...stop('canteen-sinks'));to(...pt(-49.79,5.33))
 to(...stop('student-cabinet'));to(...pt(-47.92,12.3));to(...stop('dining-door'))
 to(...stop('dining'))
 assert(insideLevel(p.x,p.z,p.y)?.name.includes('食堂'))
 for(const [u,v] of [[-44.58,10.36],[-50.51,4],[-39.65,1.61]]){
  const q=pt(u,v),r=resolve(...q,u>-40?4.74:2.415)
  assert(Math.hypot(q[0]-r[0],q[1]-r[1])>.18,'Mingde cabinet, trough and grille are solid')
 }
 console.log('Mingde entry, court and return to dining lane passed')
}
const fromRoad=(u,v,y,rot=0)=>({x:272.3+u*Math.cos(.1363)-v*Math.sin(.1363),z:212.28+u*Math.sin(.1363)+v*Math.cos(.1363),turn:rot-.1363,y:y+2.32})
// The western route wraps the end of the island at street grade and
// reaches the shop by the existing continuous slope on the dorm side.
const westPoint=(u,v)=>{
 const {x,z}=fromRoad(u,v,0)
 return [x,z]
}
const bend=Array.from({length:17},(_,i)=>{
 const angle=i*pi/16
 return westPoint(-3.2-4.825*Math.sin(angle),4.825*(1-Math.cos(angle)))
})
let raised=stops.get('terrace')
for(const pt of bend){
 raised=connect('round west divider',raised,pt)
 check('level west bend',Math.abs(raised.y-2.415)<.005,raised)
}
for(let j=0;j<80;j++){
 const [x,z]=westPoint(j*.1,4.21)
 assert.ok(Math.abs(ground(x,z,2.415)-2.415)<.005,'removed western treads')
}
const [tipX,tipZ]=westPoint(-2.5,4.68)
const [pushedX,pushedZ]=resolve(tipX,tipZ,2.415)
assert.ok(Math.hypot(pushedX-tipX,pushedZ-tipZ)>.39,'divider blocks shortcuts')
for(let j=1;j<=54;j++){
 raised=connect('continuous west ramp',raised,westPoint(-3.2+j*.3,9.65))
 check('ramp grade',Math.abs(raised.y-(2.415+2.325*j/54))<.005,raised)
}
raised=connect('upper lane to crossing',raised,westPoint(26.87,9.65))
check('raised street walk',Math.abs(raised.y-4.74)<.025,raised)
let back=raised
for(const pt of [westPoint(13,9.65),...bend.slice().reverse(),westPoint(8.6,.35)])back=connect('west bend return',back,pt)
check('back to Shuren Road',Math.abs(back.y-2.415)<.005,back)
raised=connect('retaining wall to arcade',raised,westPoint(26.87,16.38))
check('under building',Math.abs(raised.y-4.74)<.025,raised)
const door=stops.get('market-door')
const outside=connect('along raised colonnade',raised,[door.x-Math.sin(.137)*2.8,door.z+Math.cos(.137)*2.8])
const bought=connect('from wall into store',outside,[shop.x,shop.z])
check('store accessible from street',Math.abs(bought.y-4.74)<.025,bought)
for(const v of [7.63,9.5,11.24]){
 let lane=fromRoad(-3.35,v,.095,pi/2)
 lane=walk('approach past supermarket',lane,v<8?76.4:81.92)
 check('no eastern dip',Math.abs(lane.y-4.74)<.024,lane)
 lane=walk('return on raised lane',lane,v<8?-76.4:-81.92)
 check('back to lower grade',Math.abs(lane.y-2.415)<.024,lane)
}
console.log('gym 1-3F, hockey and rear route, supermarket, raised deck, underground garage')
let openings=0
for(const bays of wings){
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
for(const [id,len] of [['bowen-door',21.22],['seminar-door',12.8],['dorm-door',8.32]]){
 const start=stops.get(id)
 const dest=walk(id,start,len,0,true)
 walk(id+' return',dest,-len)
}
// The 3.9.7 east wall closes the old inclined link on the second floor.
{
 const a=.137,x=325.59+24.79*Math.cos(a)-5.12*Math.sin(a),z=160.01+24.79*Math.sin(a)+5.12*Math.cos(a)
 const [xx,zz]=resolve(x,z,3.045)
 check('J4 east wall',Math.hypot(xx-x,zz-z)>.035,{x,y:3.045,z})
}
check('no pillar through wash trough',!solids.some(b=>b.hi>5.83&&inside(359.4,192.58,b.pts)),{x:359.4,y:5.836,z:192.58})
const lobby=walk('porch to central stairs',onPorch(bay+1.02),1.36)
check('porch joins teaching stairs',Math.hypot(lobby.x-stops.get('long-stairs').x,lobby.z-stops.get('long-stairs').z)<.09,lobby)

const tower=out.exports.atTower
let bw=stops.get('dorm-entry')
const go=(u,v)=>{bw=connect('residence '+u+','+v,bw,tower(u,v))}
go(-6.2,18.21)
out.exports.updateDoors(bw,.1)
function blockedAt(label,u,v,y){
 const [x,z]=tower(u,v),[xx,zz]=resolve(x,z,y)
 check(label,Math.hypot(xx-x,zz-z)>.035,{x,y,z})
}
blockedAt('closed west window above the canteen',-15.04,-11.07,3.69)
blockedAt('left gate closed',-7.8,17.59,2.415)
blockedAt('right gate closed',-6.2,17.59,2.415)
blockedAt('wall facing left gate',-7.8,14.51,2.415)
blockedAt('closed canteen return',-5,4.03,.65)
blockedAt('blind second landing',-5.16,15.35,4.63)
for(const v of [-9,-5,-2]){
 const [x,z]=tower(4.27,v)
 check('no dining stairs',ground(x,z,.65)===.65&&ground(x,z,3.69)===3.69,{x,z,y:.65})
}
check('reader',out.exports.canSwipe()&&out.exports.swipeCard(),bw)
out.exports.updateDoors(bw,.25)
go(-6.2,15.68)
out.exports.updateDoors(null,5)
blockedAt('gate relocks',-6.2,17.59,2.415)
go(-6,15.35)
go(-6,9.64);go(-8,9.64);go(-8,15.35)
check('blind landing height',Math.abs(bw.y-4.63)<.02,bw)
go(-6,15.35);go(-6,7.35)
for(let i=2;i<=4;i++){
 check('upper landing '+i,Math.abs(bw.y-[0,4.63,6.91,10.437,13.965][i])<.024,bw)
 if(i<4){go(-8,7.35);go(-8,13.07);go(-6,13.07);go(-6,7.35)}
}
const dormMid=1.68
go(0,7.35);go(0,dormMid)
const roomFloor=bw.y
const roomGo=(x,d)=>go(-2.2-d,dormMid-x)
const fixture=(name,x,d)=>blockedAt(name,-2.2-d,dormMid-x,roomFloor)
blockedAt('previous central bay now closed',-2.06,-4.64,roomFloor)
blockedAt('fourth floor stays closed',-2.06,dormMid,10.437)
assert(!s.getObjectByName('518 宿舍'),'518 detail loaded before first visit')
assert(!s.getObjectByName('五楼走廊小电视'))
out.exports.updateRooms(bw,false)
{
 const tv=s.getObjectByName('五楼走廊小电视')
 assert(tv?.visible)
 const inRange=(d,h=0)=>out.exports.nearTV({
  x:tv.position.x+d*Math.sin(tv.rotation.y),y:roomFloor+h,z:tv.position.z+d*Math.cos(tv.rotation.y)
 })
 assert(inRange(1.99)&&!inRange(2.01),'TV interaction radius')
 assert(!inRange(-1)&&!inRange(1,-3.53)&&!out.exports.nearTV(stops.get('dorm')),'no interaction through walls or floors')
 blockedAt('TV bracket',-1.69,dormMid+1.36,roomFloor)
}
const dormLeaf=s.getObjectByName('518 左铰链金属门')
assert(dormLeaf&&s.getObjectByName('518 洗手台镜面')?.isReflector)
for(const side of ['左','右']){
 const sash=s.getObjectByName('518 '+side+'外开窗')
 assert(sash?.isMesh&&sash.position.z< -9.05,'casement beyond the sill')
 assert(side==='左'?sash.rotation.y>0:sash.rotation.y<0)
}
out.exports.updateDoors(null,1)
assert.equal(dormLeaf.rotation.y,0)
fixture('closed 518 leaf',0,-.12)
const direct=walk('518 direct to balcony',stops.get('dorm'),6.17)
check('through left slider',insideLevel(direct.x,direct.z,direct.y)?.name.includes('518 阳台'),direct)
roomGo(0,.75)
assert.equal(dormLeaf.rotation.y,pi/2)
fixture('inward leaf on the left',-.46,.64)
fixture('phone shelf',-1.03,.47)
roomGo(0,3.8)
roomGo(-.5,3.8);roomGo(-.5,1.12);roomGo(-.904,1.12)
assert.equal(dormLeaf.rotation.y,0)
roomGo(-.5,1.12);roomGo(-.5,3.8);roomGo(0,3.8)
for(const side of [-1,1]){
 fixture('four-door locker',side*1.3,1.13)
 fixture('lower bunk',side*.92,2.5)
 roomGo(side*1.514,3.8)
 check('climbed shared steps',Math.abs(bw.y-roomFloor-1.68)<.01,bw)
 for(const d of [2.53,5.07]){
  roomGo(side*1.514,d)
  check('upper bunk',Math.abs(bw.y-roomFloor-1.68)<.01,bw)
  roomGo(side*1.514,3.8)
 }
 roomGo(0,3.8)
 check('back in aisle',Math.abs(bw.y-roomFloor)<.01,bw)
}
fixture('solid white pier',-1.32,6.12)
fixture('stacked sliding panels',.43,6.12)
fixture('window parapet',1.52,6.12)
roomGo(0,5.51);roomGo(-.46,5.51);roomGo(-.46,6.83)
for(const d of [6.83,7.97]){
 roomGo(-.46,d);roomGo(-1.78,d);roomGo(-.46,d)
}
fixture('shower partition',-1.77,7.25)
fixture('double basin',1.19,7.37)
fixture('stone sill',-.2,8.31)
roomGo(-.46,7.62);roomGo(.46,7.62)
check('bowen window',Math.hypot(bw.x-stops.get('window').x,bw.z-stops.get('window').z)<.12,bw)
roomGo(-.46,7.34);roomGo(-.46,5.5);roomGo(0,5.5);go(0,dormMid);go(0,-4.64)
out.exports.updateRooms(stops.get('north-gate'),false)
assert(!s.getObjectByName('518 宿舍').visible)
for(let i=4;i>=2;i--){
  // Cross the shared floor and the recessed end on every residential level.
  const floorY=bw.y
  go(5.52,-4.64);go(0,7.35);go(5.52,-15.5)
  blockedAt('east room wall',6.18,-4.64,floorY)
  for(const v of [7.28,8.2])blockedAt('washer',7.56,v,floorY)
  go(-9.08,-10.35);go(-9.08,-15.5)
  check('open residence '+(i+1),Math.abs(bw.y-floorY)<.02,bw)
  go(7.05,-15.5);go(5.52,-15.5);go(5.52,7.74);go(7,7.74);go(-1.13,8.55);go(0,7.35);go(-6,7.35)
 if(i>2){
  go(-6,13.07);go(-8,13.07);go(-8,7.35);go(0,7.35);go(0,-4.64)
 }
}
go(-6,15.35);go(-8,15.35);go(-8,9.64);go(-6,9.64);go(-6,15.35)
go(-7.8,15.5);go(-7.8,22)
console.log('spawns',stops.size,'failures',failed)
assert.equal(failed,0)
