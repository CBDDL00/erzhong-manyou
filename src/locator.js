import {corner as courtStair} from './gallery-spiral'
import {redDoors} from './red-gallery'
import {gardenPaths,gardenWalk} from './north-garden'
import {gardenLawn,stairLine} from './boai-garden'
import {stoneWay} from './stone-lane'
import {diningArc,diningOutline} from './dining-arc'
import {backLane,apron,courtyardLine,northLink} from './east-road'
import {gymPath,ice,volleySteps} from './gym'
import {storeOutline} from './skate-store'
import {bay,towerHalf} from './long-plan'
import {spiral} from './art-stair'
import {bankOutline,outdoorSteps} from './field-side'
import {grade} from './terrain'
import {track,terracing,radial,rowRadius,depth,rows,tierAt,crossing,passage,covered,openCourt,northBridge,corner} from './sports'
import map from '../data/map.json'
import {links,corridor,centerline,galleryLevel,floors} from './links'
import layers from '../data/layers.json'
import {hallAsphalt,hallRoad,hallParking} from './lower-road'
import {distEdge,inside,boundary,libraryGarden,gateLink,blocks} from './world'

// A north-up diagram with a separate camera marker, updated only as the walker moves.
import {insideLevel} from './interiors'
export function locator(player){
 const button=document.getElementById('where'),canvas=document.getElementById('diagram')
 const name=document.getElementById('place'),ctx=canvas.getContext('2d')
 let show=matchMedia('(min-width:1001px) and (min-height:610px)').matches
 let prevX=-1,prevZ=-1,prevTurn=0,prevHigh=false
 const base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height
 const c=base.getContext('2d')
 c.lineCap=c.lineJoin='round'
 function path(pts,fill,stroke,w){
  c.beginPath();for(let p of pts)c.lineTo(...p)
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 }
 path(boundary,'#dceacb','#779995',2)
 c.save();c.clip()
 for(let [r,tint] of [[track.r,'#ce735d'],[track.inner,'#69b27e']]){
  let outline=[]
  for(let i=0;i<=36;i++)outline.push(radial(1,5*i,r))
  for(let i=36;i>=0;i--)outline.push(radial(-1,5*i,r))
  path(outline,tint,'#fdfbf4',.8)
 }
 for(let i of [1,4,6])path(map.sports[i],'#51997f','#f0fff3',.8)
 for(let [x,z] of [[74.55,86.56],[76.4,216]])path([[x-15,z-7],[x+15,z-7],[x+15,z+7],[x-15,z+7]],'#51997f')
 path([[37,68],[39,104]],null,'#af5246',7)
 path(gymPath,null,'#838989',2.73)
 path([[151.5,205],[151.5,166]],null,'#939797',2.83)
 const [hx,hz,w,dIce]=ice
 path([[hx-w/2,hz-dIce/2],[hx+w/2,hz-dIce/2],[hx+w/2,hz+dIce/2],[hx-w/2,hz+dIce/2]],'#408f8f','#fff',.71)
 path(bankOutline,'#2998bd','#fbfaf5',.55)
 path(outdoorSteps,null,'#d1c6aa',3.5)
 const hues=['#b24735','#348568','#e1a13d','#338ac5']
 for(let t of terracing){
  const p=Array.from({length:9},(_,i)=>{let a=t.a+(t.b-t.a)*i/8;return radial(t.s,a,t.platform?46.5:rowRadius(t.s,a,depth*rows*.5))})
  path(p,null,t.aisle?'#f4efd9':hues[t.color],t.platform?10.8:3.15)
 }
 for(let l of layers){
  if(l.id===1215058055||l.id===1215058056||l.id===1215058082||l.id===899711853)continue
  if(l.id===1209543734){path(northLink,null,'#c28b48',3.8);continue}
  if(l.id===1209543728){path(courtyardLine(l.pts),null,'#8d9da7',6);continue}
  if(l.id===1215058083){path(l.pts.slice(1),null,'#537ba5',3.8);continue}
  if(l.kind==='lot'){path(hallParking,'#558fa5','#fdfdfa',.75);continue}
  const fill=l.kind==='pond'?'#1c98af':l.kind==='park'?'#aed290':l.kind==='square'?'#ebd0a2':'#b0bbb8'
  if(l.area)path(l.id===1215058091?libraryGarden(l.pts):l.pts,fill)
  else if(l.kind!=='park')path(l.pts,null,l.kind==='road'?'#8d9da7':l.kind==='bridge'?'#c28b48':'#fff',l.kind==='road'?6:3.8)
 }
 path(gardenLawn,'#85b478','#63889a',.55)
 for(const points of [gardenWalk,...gardenPaths])path(points,null,'#fff6d6',1.42)
 path(volleySteps,null,'#908776',2.6)
 path([[199.82,150.4],[211.78,176.82]],null,'#8d9da7',8.85)
 path([[201.77,154.74],[209.98,172.84]],null,'#e9e1cb',2.86)
 path([[201.77,154.74],[209.98,172.84]],null,'#4e883b',1.99)
 // The service ramp and west tribune are inferred from the videos.
 path([[267.35,211.6],[268.02,221.43],[284,223.6],[325.47,229.3],[337.36,230.98],[340.55,229.72],[342.64,221.93]],null,'#b0905e',4.75)
 for(let j of [-1,1])for(let k=0;k<3;k++){
  let z=151+j*(18.65+11.4*k)
  path([[30,z-5.5],[30,z+5.5]],null,['#be5a42','#368774','#e1a143'][k],7)
 }
 path([[31,142],[31,160]],null,'#fbf4dc',10)
 path([[137.76,13.38],[153.4,47.5]],null,'#8d9da7',9.1)
 path([[157.54,51.91],[154.74,45.64]],null,'#e3c797',2.58)
 path([[161.17,48.44],[163.28,53.15]],null,'#566b79',4.64)
 path([[149.82,22.57],[158.11,40.81]],null,'#c9c9bc',5.2)
 path(backLane,null,'#899aa7',4)
 path(stoneWay,null,'#f1e2bb',3.24)
 for(let b of blocks)if(b.id!=='X2')path(b.id==='S1'?apron:b.id==='S6'?diningOutline(b.footprint):b.footprint,'#6c8995','#f9faf9',1.2)
 path(storeOutline,'#266776','#fff',.6)
 const teach=(x,z)=>(u,v)=>[x+u*Math.cos(.137)-v*Math.sin(.137),z+u*Math.sin(.137)+v*Math.cos(.137)]
 const school=teach(296.82,194.015),spine=teach(299.29,146.46)
 path([school(bay-towerHalf,5.84),school(bay+towerHalf,5.84),school(bay+towerHalf,14.22),school(bay-towerHalf,14.22)],'#587580','#fff',.68)
 path([spine(0,-36.8),spine(0,41.68)],null,'#ab5552',4.1)
 for(const {v,side,stair} of redDoors)if(!stair)path([spine(0,v),spine(side*6.3,v)],null,'#ab5552',1.55)
 path([spine(0,18.64),spine(courtStair.cx,18.64)],null,'#ab5552',1.78)
 path(Array.from({length:24},(_,i)=>spine(courtStair.cx+2.74*Math.cos(i*Math.PI/12),courtStair.cz+2.74*Math.sin(i*Math.PI/12))),'#c45944','#ffca46',1.4)
 // Show the open centre of Mingde and the Houde link in the same
 // local frame as the elevation model, preserving the source footprints.
 const mingde=(u,v)=>[308.175+u*Math.cos(.137)-v*Math.sin(.137),241.39+u*Math.sin(.137)+v*Math.cos(.137)]
 const court=[mingde(-32.88,-.7),mingde(-11.12,-.7),mingde(-11.12,6.88),mingde(-32.88,6.88)]
 path(court,'#bd7969','#fbfaf1',.94)
 path([mingde(-47.8,-4.95),mingde(-41.57,-4.95),mingde(-41.57,5.51),mingde(-32.23,5.51)],null,'#fff5da',2.55)
 path([mingde(-44.16,8.61),mingde(-44.16,12.11)],null,'#346561',1.38)
 path([mingde(-51.21,1.56),mingde(-51.21,9.1)],null,'#579bae',1.3)
 path(Array.from({length:15},(_,i)=>diningArc(i/14)),null,'#fff2d6',1.13)
 path([[246.5,249.98],[246.5,251.59]],null,'#ffc76c',1.27)
 const dormLine=[[359.42,209.79],[356.99,228.68],[353.39,255.72]]
 path(dormLine,null,'#335d9f',3.8)
 path(dormLine,null,'#89b9da',1.2)
 path([[355.39,219.13],[361.58,219.96]],null,'#f6f2e6',2.23)
 path(Array.from({length:32},(_,i)=>[spiral.x+2.7*Math.cos(i*Math.PI/16),spiral.z+2.7*Math.sin(i*Math.PI/16)]),'#377ba7','#fffbe7',.71)
 for(const l of links)path(l.pts,'#f6c950','#af7b31',.67)
 path(centerline,null,'#ffedac',2.5)
 path(gateLink,null,'#8d9da7',5.1)
 path(hallAsphalt,'#545e69')
 path(stairLine,null,'#547362',3.55)
 path(stairLine,null,'#fff1cd',1.91)
 path([[161.5,48],[169.8,64]],null,'#548442',3.7)
 path([[357.8,105.9],[365.8,106.7]],null,'#9f5126',2.4)
 for(const segment of [crossing,passage,covered,openCourt,northBridge,corner]){
  path(segment,null,'#246862',5.3)
  path(segment,null,segment===crossing||segment===northBridge?'#fbd080':'#fff8ea',3.35)
 }
 c.restore()
 function toggle(){
  canvas.hidden=!show
  button.setAttribute('aria-expanded',show)
  button.title=show?'收起位置图':'展开位置图'
  prevX=-100
 }
 button.onclick=()=>{show=!show;toggle()}
 toggle()
 const water=layers.find(l=>l.kind==='pond').pts
 function betweenBuildings(x,z){
  const u=(x-296.82)*Math.cos(.137)+(z-194.015)*Math.sin(.137)
  const v=(z-194.015)*Math.cos(.137)-(x-296.82)*Math.sin(.137)
  return u>55.2&&u<61.06&&v>-15.17&&v<10.1
 }
 function nearest(x,z,high){
  const d=(a,b)=>Math.hypot(a-x,b-z)
  if(d(spiral.x,spiral.z)<3.62)return '艺术楼 · 旋转楼梯'
  if(d(356.6,219.4)<5.46)return '厚德楼 · 宿舍入口'
  if(d(115.7,208.25)<3.3)return '冰球场旁 · 石阶'
  if(inside(x,z,storeOutline))return '轮滑社 · 器材仓库'
  if(x>=149.6&&x<=153.8&&Math.abs(z-200.11)<3)return '轮滑社仓库门口'
  if(z>=hz-dIce/2&&z<=hz+dIce/2&&x>hx-w/2&&x<hx+w/2)return '体育馆 · 小冰球场'
  if(x>=118&&x<=207&&z>203.84&&z<207.31)return '体育馆后路'
  if(x>43&&x<110&&z<99)return '田径场 · 北弯道'
  for(const l of links)if(inside(x,z,l.pts))return l.name+'下'
  if(!high&&betweenBuildings(x,z))return '教学楼东端 · 食堂前路口'
  if(!high&&x>345&&z<220&&backLane.some((q,i)=>i>0&&Math.hypot(...distEdge(x,z,backLane[i-1],q))<2.61))return z<155?'东侧附楼后路':z>198?'博闻楼与厚德楼之间':'博闻楼后方道路'
  if(inside(x,z,court))return '明德楼 · 女生宿舍内院'
  if(high&&x>343)return '空中连廊'
  if(d(361.7,106)<10)return '立身路侧门'
  if(inside(x,z,hallParking))return '礼堂后停车棚'
  if(Math.hypot(...distEdge(x,z,hallRoad[1],hallRoad[2]))<2.23)return '礼堂后路'
  if(Math.hypot(...distEdge(x,z,hallRoad[2],hallRoad[3]))<2.7)return '博爱楼与礼堂之间 · 礼堂侧路'
  if(x>169&&Math.hypot(...distEdge(x,z,hallRoad[0],hallRoad[1]))<2.7)return '礼堂侧路'
  if(Math.hypot(...distEdge(x,z,[139.66,16.04],[144,25]))<9.7)return '北门外 · 人民东路'
  if(Math.hypot(...distEdge(x,z,[148.57,22.66],[158.14,40.88]))<5.3)return '北门外 · 林荫步道'
  if(d(154,48)<18)return '北大门'
  let tier=tierAt(x,z)
  if(tier)return tier.name
  if(Math.hypot(...distEdge(x,z,...crossing))<2.15)return '望月池 · 南桥'
  if(Math.hypot(...distEdge(x,z,...northBridge))<2.15)return '望月池 · 北桥'
  if(x>=151&&x<174&&z>=141&&z<159.8)return '池畔架空层'
  if(x>128&&x<142&&Math.min(d(135,134),d(135,171))<13)return '架空篮球场'
  if(x<201&&z>110&&z<167&&water.some((p,i)=>Math.hypot(...distEdge(x,z,p,water[(i+1)%water.length]))<5.4))return '望月池'
  if(!high&&inside(x,z,gardenLawn))return '博爱楼 · 后花园'
  if(!high&&d(240,137.4)<3.65)return '博爱楼 · 弧面中梯'
  if(x>221&&x<241&&z>109&&z<154)return '博爱楼'
  if(Math.hypot(...distEdge(x,z,[201.77,154.74],[209.98,172.84]))<4.35)return '广场南坡 · 绿岛'
  if(d(195,139)<33)return '孔子德广场'
  if(x<37&&z>102&&z<200)return '西看台'
  if(x<119&&z>61&&z<241)return '田径场'
  if(x<=160&&x>=119&&z>66&&z<108)return '篮球场'
  for(let b of blocks)if(inside(x,z,b.id==='S1'?apron:b.footprint))return b.name
  const names={512688588:'立德路',1215058065:'立言路',1215058066:'立言路',1215058067:'立言路',1215058072:'立功路',1215058073:'立功路',1215058074:'立功路',1215058079:'树人路'}
  for(let {id,pts} of layers)if(names[id]&&pts.slice(1).some((q,i)=>Math.hypot(...distEdge(x,z,pts[i],q))<3.4))return names[id]
  if(x>239&&z<108+(x-290)*.13)return '立身路'
  if(x<161&&z>100&&z<204)return '体育馆'
  if(x>234&&x<354&&z>204&&z<224)return '树人路'
  if(x>265&&x<343&&z>214+.137*(x-272)&&z<226+.137*(x-272))return '树人路'
  if(z>220||x>355&&z>205)return '生活区'
  if(x>238&&z<206)return '教学区'
  if(d(197,79)<28)return '礼堂附近'
  return '校园漫游'
 }
 function area(x,z,y=10){
  for(const l of links)if(inside(x,z,l.pts)||l.pts.some((a,i)=>Math.hypot(...distEdge(x,z,a,l.pts[(i+1)%l.pts.length]))<.17))return l.name+(y<floors[0]-.35?'下':'')
  if(y>floors[0]-.35&&inside(x,z,corridor))return '博爱楼外廊'
  if(!inside(x,z,boundary))return '校园外沿'
  if(betweenBuildings(x,z))return '教学楼东端 · 食堂前路口'
  if(x>345&&z<220&&y<6&&backLane.some((q,i)=>i>0&&Math.hypot(...distEdge(x,z,backLane[i-1],q))<2.61))return z<155?'东侧附楼后路':z>198?'博闻楼与厚德楼之间':'博闻楼后方道路'
  if(inside(x,z,court))return '明德楼 · 女生宿舍内院'
  if(y<0){
   const room=insideLevel(x,z,y)
   if(room)return room.name
  }
  if(y>=6&&dormLine.slice(1).some((q,i)=>Math.hypot(...distEdge(x,z,dormLine[i],q))<=2.23))return '厚德楼连廊'
  if(y>=1.5&&Math.hypot(x-220,z-151)<5.29)return '博爱楼天文台'
  if(y>2.5&&Math.hypot(...distEdge(x,z,[213.17,98.14],[210.57,106.67]))<2.19)return '博爱楼'
  if(y>2.5&&Math.hypot(x-123.6,z-112.57)<4.37)return '体育馆钟楼'
  const b=blocks.find(b=>inside(x,z,b.footprint)||b.footprint.some((p,i)=>Math.hypot(...distEdge(x,z,p,b.footprint[(i+1)%b.footprint.length]))<.35))
  return b?.name||nearest(x,z,false)
 }
 let lastMarks,prevLevel
 function update(source=player,marks){
  const {x,z,y}=source.p,turn=source.turn,high=source===player&&y-grade(x,z)>3.9
  const level=source===player?galleryLevel(y):-1
  if(marks!==lastMarks||level!==prevLevel){prevX=-1000;lastMarks=marks;prevLevel=level}
  if(Math.abs(prevX-x)+Math.abs(prevZ-z)<.25&&Math.abs(turn-prevTurn)<.01&&prevHigh===high)return
  prevX=x;prevZ=z;prevTurn=turn;prevHigh=high
  let s=source===player?nearest(x,z,high):area(x,z,y)
  if(level>=0&&inside(x,z,corridor))s='博爱楼外廊'
  else if(level>=0&&links.some(l=>inside(x,z,l.pts)))s=area(x,z,y)
  if(source===player)s=insideLevel(x,z,y)?.name||s
  if(name.textContent!==s)name.textContent=s
  if(!show)return
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(base,0,0)
  for(let item of marks||[]){
   const {x:px,z:pz}=item.position
   ctx.beginPath();ctx.arc(px,pz,8,0,Math.PI*2);ctx.fillStyle='#bd3d23';ctx.fill()
   ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke()
  }
  ctx.save();ctx.translate(Math.max(9,Math.min(427,x)),Math.max(9,Math.min(302,z)));ctx.rotate(-turn)
  ctx.beginPath();ctx.moveTo(0,32);ctx.lineTo(12,7);ctx.lineTo(-12,7);ctx.closePath()
  ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='#fa6828';ctx.fill()
  ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.fillStyle='#e84e19';ctx.fill();ctx.stroke();ctx.restore()
 }
 return {update,area}
}
