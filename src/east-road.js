// Local metres along / across the tower footprint. Match the bend and bays
// visible at 01:29.8, 01:38.4 and 01:42.6. The stretch hidden behind the
// podium follows the remaining gap between the cladding and the perimeter.
import {grade} from './terrain'
import {BufferGeometry, Float32BufferAttribute, CylinderGeometry} from 'three'
const a=.137,c=Math.cos(a),s=Math.sin(a)
export const atTower=(u,v)=>[372.915+c*u-s*v,179.755+s*u+c*v]
// Only the dining hall projects toward the courtyard. The flank walls
// return under the tower. Preserve the back lane and the upper footprint.
export const shoulder=-11.04
export const foodFront=-15.18,foodN=-12.64,foodS=4.24
const podium=[[shoulder,-24.3],[shoulder,foodN],[foodFront,foodN],[foodFront,foodS],
 [shoulder,foodS],[shoulder,20.17],[16.6,20.17],[16.6,-1.09],[10.28,-1.09],[10.28,-24.3]]
export const northLink=[[350.2,163.48],atTower(shoulder+.12,-13.05)]
export function courtyardLine(pts){
 // Blend the bend at Shuren Road back into the surveyed approach.
 const k=pts.findIndex(([x,z])=>x===350.9&&z===216.51)
 if(k<0)return pts
 return [...pts.slice(0,k+1),atTower(-14.96,32.19),atTower(-14.82,28.66),
  atTower(-14.82,20.23),atTower(-15.19,17.27),atTower(-16.03,13.91),...pts.slice(k+1)]
}
export const apron=podium.map(p=>atTower(...p))
const nodes=[
 [-16.8,37.2,4.65],[-16.45,33.7,4.65],[-12.1,27.44,4.57],
 [-7.3,23.37,4.52],[-2.7,22.99,4.5],[6.3,22.99,4.5],[13.77,23.02,4.45],
 [17.45,22.8,4.39],[21.91,19.78,4.3],[21.78,14.42,4.2],
 [19.37,2.6,3.79],[18.77,-2.86,3.65],[13.67,-6.03,3.73],
 [12.83,-18.07,3.82],[12.01,-26.44,3.08],[7.67,-29.18,3.55],
 [4.14,-43.78,3.54],[1.08,-52.05,3.54],[-2.57,-60.71,3.31],
 [-3.91,-66.93,3.04],[-6.56,-69.04,3.19],[-15.82,-69.21,3.41],[-22.99,-68.04,3.63]
]
const mix=(a,b,t)=>a.map((x,j)=>x*(1-t)+b[j]*t)
const line=[nodes[0]]
for(let i=1;i<nodes.length-1;i++){
 const p=nodes[i],l=mix(p,nodes[i-1],.36),r=mix(p,nodes[i+1],.36)
 for(let k=0;k<=6;k++){
  const t=k/6
  line.push(mix(mix(l,p,t),mix(p,r,t),t))
 }
}
line.push(nodes.at(-1))
export const backLane=line.map(p=>atTower(...p))
function point(i,offset){
 const [u,v,w]=line[i],r=offset(w)
 const l=line[Math.max(0,i-1)],q=line[Math.min(line.length-1,i+1)]
 const theta=Math.atan2(q[1]-l[1],q[0]-l[0])
 return atTower(u-Math.sin(theta)*r,v+Math.cos(theta)*r)
}
export function eastLane({poly,roads,local,rooms,add}){
 // Offset a single continuous centreline. The draped surface and both
 // edges share the same samples, including on the slope behind the tower.
 const ribbon=(left,right,y,color,start=0,end=line.length)=>{
  const side=d=>backLane.slice(start,end).map((_,i)=>point(i+start,d))
  poly(side(left).concat(side(right).reverse()),y,.008,color)
 }
 ribbon(w=>-w/2-.175,w=>w/2+.175,.067,0xc2c4be,8,line.length-2)
 ribbon(w=>-w/2,w=>w/2,.078,0x686e75)
 for(const d of [-1,1])ribbon(w=>d*(w/2-.19),w=>d*(w/2-.105),.087,0xe8e8df,d>0?6:14,line.length-2)
 for(let k=1;k<line.length;k++)roads.push([backLane[k-1],backLane[k],Math.max(line[k][2],line[k-1][2])+.39])
 const f=local(372.915,179.755,a)
 // Narrow parking strip alongside the first dormitory. Keep the bend open.
 f.B(7.71,25.92,22.35,2.41,.061,.014,0x747980,false)
 f.B(7.73,27.05,22.29,.146,.073,.042,0xc3c4bd,false)
 for(let j=0;j<=4;j++)f.B(-3.33+5.51*j,26.02,.083,2.01,.088,.01,0xe4e3d6,false)
 for(let j=0;j<4;j++)f.B(-.59+5.51*j,26.86,5.42,.077,.091,.009,0xe5e1d9,false)
 roads.push([atTower(-3.4,26),atTower(18.82,26),2.35])
 // V02 01:38.4. One light and one dark car give scale to the parking
 // strip. No registration plates, people or vehicle brands are reproduced.
 parked(f,add,4.94,25.94,0xe7e9e5,false)
 parked(f,add,15.82,25.94,0x46505a,true)
 // A few flush slotted drains, with the same grade correction as the road.
 for(let k=12;k<line.length-2;k+=13){
  const p=point(k,w=>w/2-.38),q=point(k+1,w=>w/2-.38)
  const l=mix(p,q,.5),th=Math.atan2(q[1]-p[1],q[0]-p[0])
  const b=local(...l,th)
  b.B(0,0,.72,.31,.088,.009,0x40494f,false)
  for(let j=-4;j<=4;j++)b.B(j*.074,0,.036,.28,.097,.006,0x929a9e,false)
 }
 const addr=rooms.room(372.915,179.755,a)
 for(const [id,name,desc,u,v,yaw] of [
  ['rear-bend','博闻楼与厚德楼之间','从树人路拐入，沿车位旁的弯道向前走',-11.36,26.96,1.964],
  ['rear-road','博闻楼后方沿墙路','左边是玻璃外墙，顺着围墙可转到东侧附楼',21.35,12.63,Math.PI+.185],
  ['rear-annex','东侧附楼后方','沿着后方小路往博闻楼方向走',1.22,-51.46,.37]
 ]){
  const [x,z]=atTower(u,v)
  addr.stop(id,name,desc,u,v,grade(x,z)+.095-addr.base,yaw,{eye:true,tilt:.092})
 }
}

const wheel=new CylinderGeometry(1,1,1,20)
export function parked(f,add,u,v,paint,tall){
 const {P,S,B}=f,glass=0x344a5d
 const [x,z]=P(u,v)
 function shell(color,rows){
  const positions=[],index=[]
  for(let i=0;i<rows.length;i++){
   const [y,l,r,w,cut]=rows[i]
   for(const [px,pz] of [[l+cut,-w],[r-cut,-w],[r,-w+cut],[r,w-cut],[r-cut,w],[l+cut,w],[l,w-cut],[l,-w+cut]])positions.push(px,y,pz)
   if(i){
    for(let j=0;j<8;j++){
     const a=(i-1)*8+j,b=(i-1)*8+(j+1)%8
     index.push(a,a+8,b,b,a+8,b+8)
    }
   }
  }
  const t=8*(rows.length-1)
  for(let i=1;i<=6;i++)index.push(t,t+i+1,t+i,0,i,i+1)
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setIndex(index)
  const mesh=g.toNonIndexed()
  mesh.computeVertexNormals()
  add(mesh,x,0,z,1,1,1,color,f.a)
 }
 const top=tall?1.69:1.52,back=tall?-1.76:-1.21
 shell(paint,[[.302,-2.12,2.13,.79,.197],[.461,-2.20,2.22,.896,.23],[.81,-2.19,2.19,.885,.216],[.948,-2.08,1.63,.83,.164],[.984,-1.97,1.27,.826,.141]])
 shell(glass,[[.982,-1.94,1.31,.816,.14],[top-.076,back,.652,.695,.117]])
 shell(paint,[[top-.088,back-.038,.682,.717,.116],[top,back+.081,.537,.629,.129]])
 S(u,v,4.38,1.81,0,top)
 B(u,v,3.96,1.58,.28,.145,0x262d30,false)
 for(let side of [-1,1]){
  B(u-.292,v+side*.754,.098,.093,.977,top-.992,0x202f37,false)
  B(u-.285,v+side*.885,3.02,.043,.838,.028,0xa1b4bf,false)
  for(const dx of [-1.03,.183])B(u+dx,v+side*.889,.204,.032,.754,.047,0x9cadb7,false)
  B(u+.848,v+side*.945,.194,.262,.989,.131,paint)
  B(u+2.19,v+side*.538,.077,.423,.619,.129,0xe3eadb)
  B(u-2.178,v+side*.498,.074,.506,.635,.139,0xb53a35)
  for(const dx of [-1.397,1.418]){
   for(const [radius,pos,width,col] of [[.322,.828,.243,0x232b32],[.207,.949,.048,0xb3b7b6],[.113,.972,.024,0x617281],[.062,.991,.019,0xbec9c7]]){
    const [px,pz]=P(u+dx,v+side*pos)
    add(wheel,px,.397,pz,radius,width,radius,col,f.a,Math.PI/2)
   }
  }
 }
 B(u+2.224,v,.037,.91,.489,.129,0x353e46,false)
 B(u-2.203,v,.041,1.21,.498,.047,0x606b72,false)
}
