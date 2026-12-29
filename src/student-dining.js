import * as T from 'three'
import {diningStairs,innerX,innerZ,well} from './dining-stairs'
import {curvedStairs,stairCut,street,approach} from './dining-arc'
import {teaShop} from './tea-shop'
import {diningCounters} from './dining-counters'

const pi=Math.PI,base=.105,ivory=0xeeeae1,steel=0x728487
const floors=['一层','二层','三层']
const colors=[
 [0x396d60,0x7b9c85,0xb86749,'#216356'],
 [0x356582,0x5686a5,0xb49a68,'#325e78'],
 [0x994d37,0xb76350,0xe6b151,'#8d4133']
]

export function studentDining(draw,pts,H,n){
 const face=draw.frame(pts[20],pts[21]),h=H/n
 const room=draw.room(face.x,face.z,face.a)
 const inner=draw.room(...room.P(innerX,innerZ),face.a+pi/2)
 const {B,M,stop,zone,tag,door,plant,P}=room
 // Register both wells before the broad dining floors so their heights win.
 diningStairs(inner,h,n)
 curvedStairs(draw,pts,h,n)
 teaShop(draw)
 approach(room,2.81)
 zone(32,(u,v,y)=>{
  if(!draw.inside(...P(u,v),pts))return
  return base+h*Math.min(n-1,Math.max(0,Math.round((y-base)/h)))
 },(u,v,y)=>'学生食堂 · '+floors[Math.round((y-base)/h)])
 draw.poly(pts,street-.08,base-street+.08,0xdcd5c7)
 // Continue the footway around the curved windows to the side entrance.
 draw.poly([...pts.slice(20,25),[252.04,246],[257.6,246],[259.07,259.74]],street-.058,.058,0xc2bdb2)
 draw.obstacle(pts,H-.09,H+.62)
 const deck=floorPieces(stairCut(pts),room)
 for(let k=0;k<n;k++){
  const y=k*h
  if(k)for(const piece of deck){
   draw.poly(piece,y-.148,.148+base,0xe2ded1)
   draw.obstacle(piece,y-.148,y+base).deck=true
  }
  diningRoom(room,k,y,h)
 }
 envelope(draw,pts,h,n,room)
 for(const t of [-1,1]){
  const len=face.w/2-1.33
  room.slab((len/2+1.33)*t,0,len+.035,.205,0,h-.25,ivory)
  plant(t*2.2,-1.14,.106,1.13)
 }
 room.slab(0,0,2.66,.226,2.94,h-3.12,0x375966)
 door(0,0,.102,2.66,2.83)
 tag(0,.19,3.38,3.99,.61,0,'学生食堂','#305b54','#f7f1df')
 B(0,.109,4.1,.13,3.01,.741,0x243f48)
 B(0,1.04,5.04,2.14,3.83,.153,0xced8d6)
 M(0,-.16,3.06,.065,3.04,.51,0x305b54)
 tag(0,-.204,3.3,3,.48,pi,'出 口    ·    弧梯及奶茶店','#305b54','#fff8d8')
 stop('dining-door','食堂门外','正门进一层，弧形窗右侧是奶茶店和弧梯',0,3.27,street,pi,{minor:true})
 stop('dining','学生食堂 · 一层','直行取餐，内梯在面点档口左边的长窗尽头',0,-2.36,base,pi,{eye:true})
 stop('dining-meals','一层 · 红绿套餐','面点和汤粉在左边，右边有木桶饭和蛋包饭',-9.21,-6.35,base,pi-.394,{eye:true,tilt:-.06})
 stop('dining-2','学生食堂 · 二层','找找烤鸡、炸鸡和薯条，最右边是粉面档',-.35,-6.6,h+base,pi+.338,{eye:true,tilt:-.06})
 stop('dining-3','学生食堂 · 三层','从左往右依次是炸物、烤鸡、米饭和汤面',-4.78,-3.26,2*h+base,pi-.02,{eye:true,tilt:-.025})
 stop('dining-rice','三层 · 取筷加饭处','从汤面档往右走，饭桶就在筷子旁边',8.87,-11.38,2*h+base,pi+.96,{eye:true,tilt:.01})
 for(const f of [inner,room])f.finish()
}

// Partition the measured perimeter around the rectangular opening. The same
// polygons support the visible slabs and the following-camera collision.
function floorPieces(pts,f){
 const c=Math.cos(f.a),s=Math.sin(f.a)
 const [l,r,b,t]=well,pieces=[]
 let rest=pts.map(([x,z])=>[(x-f.x)*c+(z-f.z)*s,(z-f.z)*c-(x-f.x)*s])
 for(const [axis,cut,sign] of [[0,l,-1],[0,r,1],[1,b,-1],[1,t,1]]){
  const part=[],next=[]
  for(let j=0;j<rest.length;j++){
   const a=rest[j],b=rest[(j+1)%rest.length],da=(a[axis]-cut)*sign,db=(b[axis]-cut)*sign
   if(da>=0)part.push(a)
   if(da<=0)next.push(a)
   if(da*db<0){
    const p=a.map((v,i)=>v+(b[i]-v)*da/(da-db))
    part.push(p);next.push(p)
   }
  }
  pieces.push(part.map(p=>f.P(...p)))
  rest=next
 }
 return pieces
}

function envelope(draw,pts,h,n,outer){
 // Street-facing panes catch the sky. From the tables the view out is clear.
 const panes=[]
 draw.edges(pts,(p,q,i)=>{
  const g=draw.frame(p,q),w=g.w+.057
  for(let k=0;k<n;k++){
   const y=k*h
   if(!k&&i===20)continue
   if(i===23)continue
   if(i>=24||i===0){
    g.B(0,0,w,.23,y,h,ivory)
    g.S(0,0,w,.23,y,y+h)
    g.B(0,0,w,.265,y+.1,.28,0xbecbc7)
    continue
   }
   const low=k===n-1?.73:1.14,closed=!k&&i>=9&&i<=14
   g.S(0,0,w,.23,y,y+h)
   g.B(0,0,w,.21,y,closed?h:low,ivory)
   if(closed)continue
   g.B(0,0,w,.22,y+3.56,h-3.56,ivory)
   g.B(0,-.08,w,.32,y+low-.072,.083,0xbfafa0)
   g.B(0,-.108,w,.063,y+2.91,.066,0x364a50)
   panes.push([g,w,y+low,3.56-low])
  }
 })
 // Recess the glazed dining wall and the side door behind the open bay.
 const side=draw.room(249.74,252.71,pi)
 for(let k=0;k<n;k++){
  const y=k*h
  for(const [a,b] of [[-2.85,-.86],[.86,9.77]]){
   const w=b-a,u=(a+b)/2
   side.S(u,0,w,.17,y,y+h)
   side.B(u,0,w,.17,y,1.01,ivory)
   side.B(u,0,w,.17,y+3.14,h-3.14,ivory)
   side.B(u,0,w,.217,y+2.66,.055,0x243b42)
   const num=Math.ceil(w/1.25)
   for(let j=0;j<=num;j++)side.B(a+w*j/num,0,.062,.217,y+1,2.18,0x243b42)
   const [x,z]=side.P(u,0)
   panes.push([{x,z,a:pi},w,y+1,2.14])
  }
  side.slab(0,0,1.72,.18,y+2.9,h-2.9,ivory)
  side.door(0,0,y+base,1.72,2.8)
  side.tag(0,.12,y+3.35,1.65,.44,0,'食堂  '+(k+1)+'F','#275b59','#fffcef')
  side.tag(0,-.12,y+3.35,1.66,.44,pi,k?'弧形楼梯':'弧梯 · 奶茶','#275b59','#fffcef')
  side.lamp(.35,1.4,y+h-.19,1.83)
 }
 side.finish()
 const glass=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
  color:0x344f60,transparent:true,opacity:.75,depthWrite:false
 }),panes.length)
 const o=new T.Object3D()
 panes.forEach(([g,w,y,height],i)=>{
  o.position.set(g.x,outer.base+y+height/2,g.z)
  o.rotation.y=-g.a;o.scale.set(w,height,1);o.updateMatrix()
  glass.setMatrixAt(i,o.matrix)
 })
 draw.details.add(glass)
}

function diningRoom(f,k,y,h){
 const [accent,seat,alt,sign1]=colors[k]
 const {M,S,tag,lamp}=f
 const lunches=[]
 function table(u,z,col,served=0){
  S(u,z,2.3,1.98,y+.102,y+.9)
  M(u,z,2.37,.795,y+.83,.066,0xe6d7b5)
  M(u,z,2.35,.77,y+.776,.054,0x806047)
  for(const t of [-1,1]){
   M(u+t*.84,z,.08,.096,y+.1,.76,steel)
   M(u+t*.84,z,.08,1.78,y+.11,.064,steel)
   for(let j=-1;j<=1;j++){
    M(u+j*.746,z+t*.78,.46,.406,y+.49,.106,col)
    M(u+j*.746,z+t*.78,.082,.072,y+.124,.39,steel)
   }
  }
  M(u,z,.224,.131,y+.895,.144,accent)
  M(u,z,.122,.024,y+1.039,.041,0xfaf6e6)
  if(served)lunches.push([u+served*.746,z])
 }
 // Keep a clear cross aisle between the left stairs and the right side door.
 for(const u of [-11.41,-3.05,3.7,7.06])table(u,-9.98,alt,u===3.7?-1:0)
 for(const u of [-3.05,3.7])table(u,-7.11,seat,u<0?-1:0)
 for(let i=0;i<4;i++)table(-14.34+3.79*i,-19.04,i%2?seat:alt,i===2?1:0)
 for(const z of [-7.46,-10.14])table(-6.88,z,seat,z< -9?-1:0)
 diningCounters(f,k,y,h,accent,lunches)
 lamp(-15.85,-10.16,y+h-.18,1.72)
 for(const u of [-10.6,-3.14,0,3.14,6.28])for(let j=0;j<3;j++)lamp(u,-5.4-3.21*j,y+h-.18,1.64)
 for(let i=-1;i<=1;i++){
  M(i*3.91,-8.56,.062,.06,y+3.28,h-3.43,steel)
  for(let j=0;j<3;j++)M(i*3.91+.43*Math.cos(j*2.094),-8.56+.43*Math.sin(j*2.094),.93,.134,y+3.25,.07,steel,2.094*j)
 }
 for(const u of [-13,-8,-3])lamp(u,-18.66,y+h-.18,2)
 const level=(k+1)+'F'
 M(.12,-6.21,3.68,.083,y+2.96,.512,accent)
 for(const u of [-1.37,1.61])M(u,-6.21,.029,.027,y+3.47,h-3.62,steel)
 tag(.12,-6.16,y+3.22,3.66,.49,0,'←  内梯     '+level+'     弧梯  →',sign1,'#fff9dc')
 tag(.12,-6.26,y+3.22,3.66,.49,pi,'←  弧梯    '+(k?level:'正门 ↑')+'    内梯  →',sign1,'#fff9dc')
}
