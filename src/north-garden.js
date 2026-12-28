import * as T from 'three'
import {graniteSets} from './street-garden'
import {hallPoint} from './lower-road'

// The path from the top of the new steps skirts the blue stair tower.
// Past the bend, separate stone slabs lead to the tables and yellow link.
export const gardenWalk=[[1.75,25.14],[2.94,25],[3.84,23.96],[4.76,23.18],[7.62,23.12],
 [9.31,23.76],[11.46,25.13],[13.51,26.22],[15.8,27.7],[17.9,29.17]].map(hallPoint)
export const gardenPaths=[
 [gardenWalk.at(-1),hallPoint([18.6,31.57]),[229.21,101.62],[231.83,102.85],
  [234.69,102.16],[237.83,101.76],[240.21,103.07],
  [241.38,105.85],[240.98,108.82],[241.52,111.84],[243.3,115.82],[244.11,119.9],[244.14,123.76]],
 [[240.04,107.28],[238.24,107.97],[237.14,109.28],[237.73,111.91],[239.52,114.46],[242.22,115.88]],
 [[242.45,111.02],[243.58,110.35],[244.76,110.11]]
]
const tables=[[234.69,109.18,4],[246.74,110.02,4]]
const {cos,sin,PI}=Math

// Anonymous illustrations, not photographs or a list of actual award winners.
function portrait(g,x,y,i,student){
 g.save()
 g.translate(x,y)
 const skin=['#edbc96','#f1c4a3','#e6ae89','#f1c59a'][i%4]
 const coat=student?'#25436a':['#405a70','#487b86','#6c4346','#546887'][i%4]
 const hair=['#242232','#423030','#2b2629'][i%3],long=i%3===1||i%5===3
 function oval(x,y,w,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill()
 }
 function shape(c,...pts){
  g.fillStyle=c;g.beginPath()
  for(const [x,y] of pts)g.lineTo(x,y)
  g.closePath();g.fill()
 }
 g.fillStyle='#fffcf4';g.fillRect(-74,-2,148,192)
 g.fillStyle=student?'#aacee1':'#b1c8d5';g.fillRect(-68,4,136,159)
 if(long)oval(0,87,43,56,hair)
 oval(0,63,39,47,hair)
 oval(0,74,34,42,skin)
 for(const s of [-1,1])oval(s*34,79,5,9,skin)
 if(i%2)shape(hair,[-37,74],[-36,32],[4,20],[33,34],[38,72],[16,43],[-8,57],[-24,55])
 else shape(hair,[-38,73],[-35,38],[-12,18],[31,31],[37,75],[27,50],[-18,46])
 for(const s of [-1,1]){
  oval(14*s,76,2.7,3.4,hair)
  oval(14*s,68,7.3,1.65,hair)
  if(i%4===0||(!student&&i%3===2)){
   g.strokeStyle=hair;g.lineWidth=2;g.beginPath();g.arc(14*s,78,11,0,2*PI);g.stroke()
   g.fillStyle=hair;g.fillRect(-4,76,8,2)
  }
 }
 g.strokeStyle='#a45046';g.lineWidth=2.6;g.beginPath();g.arc(0,88,10,.22*PI,.78*PI);g.stroke()
 shape(skin,[-14,104],[14,104],[14,125],[0,143],[-14,125])
 shape(coat,[-68,163],[-61,141],[-46,132],[-15,118],[0,134],[15,118],[46,132],[61,141],[68,163])
 for(const s of [-1,1]){
  shape('#f7faf8',[0,134],[s*15,118],[s*24,122],[s*10,146])
  if(student)shape('#f2f4f4',[s*30,125],[s*53,135],[s*66,156],[s*57,152])
 }
 if(!long&&!student)shape('#8a3640',[0,134],[6,140],[3,145],[7,163],[-7,163],[-3,145],[-6,140])
 g.fillStyle='#c4a269';g.fillRect(-49,176,98,2)
 oval(0,177,12,10,'#fffcf4')
 shape('#c9994a',[0,168],[3,174],[10,175],[5,180],[6,186],[0,183],[-6,186],[-5,180],[-10,175],[-3,174])
 g.restore()
}

function panel(section){
 const student=section>=3,cv=document.createElement('canvas')
 cv.width=960;cv.height=300
 const g=cv.getContext('2d')
 const bg=g.createLinearGradient(0,0,960,300)
 bg.addColorStop(0,student?'#18445d':'#83212e')
 bg.addColorStop(.52,student?'#296885':'#ba3840')
 bg.addColorStop(1,student?'#123c55':'#821927')
 g.fillStyle=bg;g.fillRect(0,0,960,300)
 g.strokeStyle='#edc785';g.lineWidth=3;g.strokeRect(8,8,944,284)
 g.fillStyle='#ffe3a1';g.textAlign='center'
 g.font='bold 42px "Microsoft YaHei",sans-serif'
 g.fillText(student?'优秀学生风采':'优秀教师风采',480,59)
 for(const x of [40,628]){
  g.fillRect(x,41,292,2);g.fillRect(x+38,48,216,1)
 }
 for(let i=0;i<5;i++)portrait(g,108+186*i,83,section*5+i,student)
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return new T.MeshBasicMaterial({map:tex})
}

// Six cases fit between the columns of building 1. Their faces look
// into the undercroft, with space behind the west stair for viewing.
export function honourBoards(draw,f){
 const {B,P,S,stop}=f,v=-6.78
 const steel=0x546569,edge=0xb5bdbb
 const glass=new T.PlaneGeometry(5.18,1.62)
 for(let j=0;j<6;j++){
  const u=-14.6+j*6
  for(const s of [-1,1]){
   const x=u+s*2.38
   B(x,v,.38,.48,.096,.117,steel)
   B(x,v,.122,.145,.19,2.36,edge)
   B(x,v,.166,.174,.19,.24,steel)
  }
  S(u,v,5.4,.32,.095,2.58)
  B(u,v,5.39,.164,.606,1.842,steel)
  B(u,v+.082,5.29,.045,.663,1.728,edge)
  B(u,v,5.53,.43,2.446,.074,steel)
  B(u,v+.193,5.53,.064,2.49,.061,edge)
  B(u,v+.099,5.36,.093,.61,.061,edge)
  const [x,z]=P(u,v+.117),face=new T.Mesh(glass,panel(j))
  face.position.set(x,f.base+1.53,z);face.rotation.y=-f.a
  draw.details.add(face)
 }
 stop('honours','博学楼 1 号 · 师生风采栏','沿架空层北面看展示栏，西端是楼梯，东端通向红顶连廊',-5.32,-1.42,.095,PI-.66,{eye:true,tilt:.063})
}

// Plant on the terrain, not on the level slab of the classroom wing.
export function northGarden(draw,wing){
 const {add,ballG,orbG,local,rooms,stepping}=draw
 for(const path of gardenPaths)stepping(path,.78,-.011,.064)
 graniteSets(draw,local(0,0),tables)
 for(const [x,z] of tables){
  draw.treeShadows.push([x,z,1.09])
  draw.tube(x,z,1.559,.013,.058,0x89908d,true,false)
  draw.tube(x,z,1.465,.069,.013,0xb9b8ac,true,false)
 }
 const greens=[0x2f5941,0x447241,0x49764d,0x65844a,0x375f3e,0x557e43]
 function shrub(x,z,r,h,i,bloom=false){
  const a=i*2.4
  draw.treeShadows.push([x,z,.86*r])
  add(ballG,x,h*.41,z,r,.51*h,r*.88,greens[i%3],a)
  for(let k=0;k<3;k++){
   const t=a+k*2.1
   const px=x+r*.37*cos(t),pz=z+r*.36*sin(t)
   add(orbG,px,(.68+.055*cos(t))*h,pz,r*.69,h*.32,r*.66,greens[(i+2*k)%6],t)
   if(bloom)for(let b=0;b<3;b++)
    add(orbG,px+.13*sin(b*4),h*(.985+.055*cos(t)),pz+.13*cos(b*4),.068,.054,.065,b?0xd88082:0xe5ae9a,t)
  }
 }
 // Stagger the two rows so the view stays green between neighbouring cases.
 for(let i=0;i<47;i++){
  const u=-20.56+i*.862
  shrub(...wing.P(u,-8.47+.09*sin(i)),.91,2.44+.29*sin(1.9*i)+.17*cos(i),i)
  if(i%2===0)shrub(...wing.P(u+.27,-9.79+.24*cos(i)),1.21,2.36+.39*cos(i*1.19),i+11)
 }
 // Keep solid foliage out of the walking line, with open ends on the lawn.
 for(let i=0;i<20;i++)wing.S(-19.9+i*2,-8.64,2.03,1.54,-.7,2.21)
 const beds=[
  [230.4,100.5,1.08,1.1],[231.48,101.43,.82,.86],[232.21,101.87,.72,.62],
  [235.4,103.78,.72,.68],[236.08,104.31,.97,1.21],[237.1,104.4,.71,.76],
  [232.03,107.76,.81,.83],[232.45,109.25,.67,.58],[233.04,110.4,.69,.94],
  [235.6,112.27,.62,.57],[236.16,112.92,.69,.78],[236.8,113.61,.54,.47],
  [238.9,111,.51,.67],[239.49,111.45,.58,.44],[240.07,112.27,.49,.44],
  [240.1,117.54,1.12,.91],[241.23,118.21,.83,1.16],[241.71,119.29,.61,.63],
  [244.05,105.18,1.04,1.18],[244.65,106.52,.78,.91],[245.54,106.76,.58,.73],
  [246.69,113.85,.82,.66],[247.69,113.16,.76,.9],[248.18,112.39,.74,.75],
  [249.93,106.27,1.07,.95],[250.64,105.31,1.02,1.2],[251.79,105.31,1.18,.84],
  [292.54,109.64,1.02,.84],[293.84,110.34,1.08,1.12],[294.83,110.93,.74,.66],
  [296.49,112.68,.82,.91],[297.58,112.74,.86,.78],[298.3,112.42,.63,.58]
 ]
 beds.forEach(([x,z,r,h],i)=>shrub(x,z,r,h,i+5,i%4===2))
 rooms.room(241.56,111.27).stop('north-garden','博爱楼后花园 · 石桌','沿弯曲的石板路走到博爱楼背面，绕过楼角可下到礼堂侧路',0,0,.095,PI+.69,{eye:true,tilt:.227})
}
