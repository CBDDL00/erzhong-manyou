import {eastLane,backLane,northLink,courtyardLine,atTower,shoulder} from './east-road'
import {northGarden} from './north-garden'
import {boaiGarden,gardenLawn} from './boai-garden'
import {corner as courtStair} from './gallery-spiral'
import {labGarage} from './lab-garage'
import {hallRoad,hallParking,hallAsphalt,drop,labU,labV,stairEnd,stairU,stairV} from './lower-road'
import {bay as stairAxis} from './long-plan'
import {hallCut} from './rehearsal'
import {gymPath,volleySteps} from './gym'
import {plinth as diningPlinth} from './dining-arc'
import {indoorKit} from './interiors'
import {paintedWall,southFlight} from './sports-wall'
import * as T from 'three'
import {wallStart,wallEnd,diningLane,clearStoneWalk} from './stone-lane'
import {avenueDetails,gateReturn} from './avenue'
import {aerialParts} from './aerial'
import {grade,drape} from './terrain'
import {northSeats,track,terracing,radial,standBack,edgeRadius,rowRadius,depth,rows,crossing,passage,covered,openCourt,northBridge,corner} from './sports'
let datum=null
const level=(x,z)=>datum??grade(x,z)
import map from '../data/map.json'
import layers from '../data/layers.json'
import {links,core,outer,inner,corridor,atMouth,floors,streetRise,wingOffset} from './links'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const PI=Math.PI, TAU=2*PI, co=Math.cos, si=Math.sin, V=T.Vector3
const entrance=local(153.4,47.5,-.423)
// End the campus fence at the kerb. The last three edges only bound the
// walkable approach. They must never form a wall across the street.
const surveyBoundary=[entrance.P(-6.63,-27.8),...map.boundary.slice(1,-1),
 entrance.P(10.75,22.2),entrance.P(10.75,-2.3),entrance.P(10.75,-27.24),
 entrance.P(10.75,-37.68),entrance.P(-6.63,-37.68)]
// The wooded road between the library and volleyball hall is off campus.
// Keep the survey edge numbers for the gates and specialised fence sections.
const hallFence=[[201.05,206.91],[201.05,188.4],[202.25,189.18],[204.46,190.65],
 [206.9,191.53],[211.92,190.64],[214.12,189.9],[216.4,193.7],[218.1,197.2],
 [219.25,204.7],[218.1,218.6],[217.76,226.74],wallStart]
export const libraryGarden=pp=>[pp[0],[214.55,190.06],[218.49,197.45],[219.65,204.7],[218.49,218.6],...pp.slice(3)]
export const boundary=[...surveyBoundary.slice(0,8),...hallFence,...surveyBoundary.slice(10)]
// Keep the original survey intact. The near corner of the two-storey
// annex lines up with the right gate return, clear of the running track.
const annexOutline=[[-51.8,-12.1],[-51.8,5.26],[-8.64,5.26],[-8.64,-4.84],
 [-14.23,-7.12],[-19.48,-12.1]].map(p=>entrance.P(...p))
export const blocks=map.buildings.map(b=>b.id==='S9'?{...b,footprint:annexOutline}:b)
export const labels=[], solids=[], steps=[]
const white=0xfff9e9, blue=0x557aa2, dark=0x335361, glass=0x46778c, rim=0xe3e9de, cool=0xb7cace, yellow=0xffca52, green=0x83b975
let seed=9184
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function pick(a){return a[Math.floor(rand()*a.length)]}
export function inside(x,z,pp){
 let ok=false
 for(let i=0,j=pp.length-1;i<pp.length;j=i++){
 const [ax,az]=pp[i],[bx,bz]=pp[j]
 if((az>z)!=(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax) ok=!ok}
 return ok
}
export function distEdge(x,z,p,q){
 let dx=q[0]-p[0],dz=q[1]-p[1],u=T.MathUtils.clamp(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1),0,1)
 return [x-p[0]-u*dx,z-p[1]-u*dz]
}
const bins={}, shapes=[], dummy=new T.Object3D(), paint=new T.Color()
const boxG=new T.BoxGeometry(), orbG=new T.IcosahedronGeometry(1,0), ballG=new T.IcosahedronGeometry(1,1), tubeG=new T.CylinderGeometry(1,1,1,12),roundG=new T.CylinderGeometry(1,1,1,48),coneG=new T.ConeGeometry(1,1,8)
function add(geo,x,y,z,w,h,d,c,a=0,rx=0,rz=0,shadow=true){
 if(datum===null && y<.2 && h<.3 && (geo===boxG||geo===tubeG) && x+Math.max(w,d)>165){
  dummy.position.set(x,y,z);dummy.rotation.set(rx,-a,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix()
  mergePaint(drape(geo.clone().applyMatrix4(dummy.matrix)),c);return
 }
 // Keep each batch local so that the walking camera can cull whole blocks.
 let key=geo.id+'_'+shadow+'_'+Math.floor(x/76)+'_'+Math.floor(z/76)
 let b=bins[key]??={geo,shadow,items:[]}
 dummy.position.set(x,y+level(x,z),z);dummy.rotation.set(rx,-a,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix()
 b.items.push([dummy.matrix.clone(),c])
}
function box(x,z,w,d,b,h,c,a=0,shadow=true){add(boxG,x,b+h/2,z,w,h,d,c,a,0,0,shadow)}
function tube(x,z,r,b,h,c,fine=false,shadow=true){add(fine?roundG:tubeG,x,b+h/2,z,r,h,r,c,0,0,0,shadow)}
function line(p,q,w,b,h,c,shadow=true){
 let dx=q[0]-p[0],dz=q[1]-p[1]
 box((p[0]+q[0])/2,(p[1]+q[1])/2,Math.hypot(dx,dz)+.02,w,b,h,c,Math.atan2(dz,dx),shadow)
}
function poly(pts,b,h,c){
 let shape=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)))
 if(pts===boundary&&b===-4.6)shape.holes.push(new T.Path(hallCut().map(([x,z])=>new T.Vector2(x,-z))))
 let g=new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:h})
 g.rotateX(-PI/2);g.translate(0,b,0)
 if(datum===null&&b<.1)g=drape(g)
 else g.translate(0,level(...centered(pts)),0)
 mergePaint(g,c)
}
function mergePaint(g,c){
 let color=paint.setHex(c);let ct=g.attributes.position.count
 let arr=new Float32Array(ct*3);for(let i=0;i<ct;i++)color.toArray(arr,3*i)
 g.setAttribute('color',new T.BufferAttribute(arr,3));shapes.push(g)
}
function ring(x,z,r,w,b,c,start=0,len=TAU){
 let g=new T.RingGeometry(r-w,r,Math.max(10,Math.ceil(len*17)),1,start,len)
 g.rotateX(PI/2);g.translate(x,b,z);let m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}))
 details.add(m)
}
const details=new T.Group()
function label(name,x,y,z,prio=1){labels.push({name,p:new V(x,y+level(x,z),z),prio})}
function obstacle(pts,lo,hi){
 let xx=pts.map(t=>t[0]),zz=pts.map(t=>t[1])
 let y=level(...centered(pts))
 solids.push({pts,lo:lo+y,hi:hi+y,minX:Math.min(...xx),maxX:Math.max(...xx),minZ:Math.min(...zz),maxZ:Math.max(...zz)})
 return solids.at(-1)
}
function local(x,z,a=0){
 let P=(u,v)=>[x+co(a)*u-si(a)*v,z+si(a)*u+co(a)*v]
 let B=(u,v,w,d,b,h,c,cast=true)=>box(...P(u,v),w,d,b,h,c,a,cast)
 let S=(u,v,w,d,l,h)=>obstacle([P(u-w/2,v-d/2),P(u+w/2,v-d/2),P(u+w/2,v+d/2),P(u-w/2,v+d/2)],l,h)
 return {P,B,S,x,z,a}
}
function post(x,z,r,b,h,c){
 tube(x,z,r,b,h,c)
 local(x,z).S(0,0,r*1.8,r*1.8,b,b+h)
}
function edges(p,cb){for(let i=0;i<p.length;i++)cb(p[i],p[(i+1)%p.length],i)}
function frame(p,q){
 let x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,dx=q[0]-p[0],dz=q[1]-p[1],a=Math.atan2(dz,dx)
 return {...local(x,z,a),x,z,a,w:Math.hypot(dx,dz)}
}
function centered(pts){return [0,1].map(k=>(Math.min(...pts.map(p=>p[k]))+Math.max(...pts.map(p=>p[k])))/2)}
function pad(pts,size){
 const [x,z]=centered(pts)
 return pts.map(([px,pz])=>{let s=1+size/Math.max(1,Math.hypot(px-x,pz-z));return [x+(px-x)*s,z+(pz-z)*s]})
}
function roof(pts,H,c=cool){
 poly(pts,H,.19,c)
 edges(pts,(p,q)=>line(p,q,.33,H,.63,white))
}
function facade(pts,H,n,base=0,style='window',accent=blue){
 let dh=H/n
 edges(pts,(p,q,i)=>{
 if(pts===annexOutline&&i>=2&&i<=4)return
 let {B,P,w}=frame(p,q)
 if(w<.65)return
 let count=Math.max(1,Math.round(w/3.6)),pitch=w/count
 for(let k=base;k<n;k++){
 let y=k*dh
 if(style==='gallery'){
 B(0,0,w+.12,.72,y,.24,white)
 B(0,0,w,.39,y+.23,dh-.25,dark)
 B(0,0,w+.07,1.01,y+.26,.74,white)
 B(0,0,w,.96,y+1.22,.09,cool,false)
 if(w>21)for(let t=0;t<count;t+=3){
  let u=(t+.5)*pitch-w/2
  B(u,0,pitch*.8,1.29,y+.82,.36,0x729552,false)
  for(let j=0;j<5;j++){
   let [x,z]=P(u+pitch*(j-2)*.16,((t+k)%2?1:-1)*.66)
   add(orbG,x,y+.98+.1*si(t+j),z,.47,j%3?.31:.53,.22,[0x83ae48,0x568342,0x83a448,0x658b42,0x95b15f][j],0,0,0,false)
  }
 }
 B(0,0,w,.82,y+dh-.43,.39,0xebece5)
 }else{
 B(0,0,w-.15,.33,y+dh*.26,dh*.56,glass)
 B(0,0,w+.05,.57,y+dh*.23,.14,rim)
 B(0,0,w+.08,.55,y+dh*.84,.15,white)
 }
 }
 for(let j=0;j<=count;j++){
 let u=pitch*j-w/2
 B(u,0,.26,style==='gallery'?1.04:.44,base*dh,H-base*dh,white)
 if(j<count&&style!=='gallery'&&w>2) B(u+pitch*.5,0,.095,.39,base*dh,H-base*dh,0xc1d9df,false)
 }
 if(style==='gallery'&&w<19) B(0,0,w*.63,1.1,base*dh,H-base*dh,accent)
 })
}
let deferSigns=false
const signs=[]
export function updateSigns(pos,hd=false){
 for(const item of signs){
  const visible=pos.distanceToSquared(item.p)<item.range*(hd?4:1)
  if(visible&&!item.mesh)item.mesh=item.make()
  if(item.mesh)item.mesh.visible=visible
 }
}
function sign(POS,w,h,a,text,bg,fg){
 const p=new V(POS[0],POS[1]+level(POS[0],POS[2]),POS[2])
 if(deferSigns)signs.push({p,range:Math.max(55,45*w)**2,make:()=>makeSign(p,w,h,a,text,bg,fg)})
 else makeSign(p,w,h,a,text,bg,fg)
}
function makeSign(p,w,h,a,text,bg,fg){
 let canvas=document.createElement('canvas');canvas.width=w<1.5?256:768;canvas.height=Math.round(canvas.width*h/w)
 let ctx=canvas.getContext('2d')
 if(typeof bg==='function')bg(ctx,canvas.width,canvas.height)
 else if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height)}
 ctx.fillStyle=fg;ctx.font='bold '+Math.floor(Math.min(canvas.height*.76,canvas.width*.94/text.length))+'px "Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,canvas.width*.5,canvas.height*.51)
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,alphaTest:bg?0:.47}));m.position.copy(p);m.rotation.y=-a;details.add(m);return m
}
// Single texture for each vertical inscription, including spacing.
function inscription(x,z,azimuth,top,bottom,width,words,ink){
 const canvas=document.createElement('canvas')
 canvas.width=172; canvas.height=172*words.length
 const ctx=canvas.getContext('2d')
 ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold 148px KaiTi, STKaiti, "Microsoft YaHei", serif'
 Array.from(words).forEach((ch,i)=>ctx.fillText(ch,86,(i+.536)*172))
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const m=new T.Mesh(new T.PlaneGeometry(width,top-bottom),new T.MeshBasicMaterial({map:tex,alphaTest:.28}))
 m.position.set(x,level(x,z)+(top+bottom)/2,z);m.rotation.y=-azimuth;details.add(m)
}
function teachingLinks(){
 const trim=0xfff4d0, band=0xffd442, soffit=0xe2e5dc
 for(const {name,to,pts} of links){
  const {height:H,floors:n}=blocks.find(b=>b.id===to)
  const h=H/n
  const sides=[pts.slice(0,3),pts.slice(-3)]
  const [x,z]=centered(pts)
  label(name,x,H+1.9,z,2)
  for(let k=1;k<=n;k++){
   const y=floors[k-1]-.063,top=k===n
   poly(pts,y-.26,.27,soffit)
   poly(pts,y+.01,.053,top?0x535762:0x949c9e)
   obstacle(pts,y-.26,y+.063)
   for(const side of sides)segments(side,(a,b)=>{
    const f=frame(a,b)
    f.B(0,0,f.w+.06,.26,y-.31,top?.98:1.27,band)
    f.B(0,0,f.w+.08,.29,y-.33,.086,0xe7a62f)
    f.B(0,0,f.w+.1,.29,y+(top?.67:.96),.085,trim)
    f.S(0,0,f.w,.26,y-.33,y+(top?.755:1.29))
    if(!top){
     f.B(0,0,f.w+.04,.063,y+1.17,.056,0x8c9a9f)
     const count=Math.ceil(f.w/2.3)
     for(let j=0;j<count;j++)f.B(j*f.w/count-f.w/2,0,.055,.055,y+1.04,.14,0x889494)
    }
   })
  }
  // Keep the pedestrian path clear below. Thin piers sit at the ends,
  // leaving the open space between each pair of yellow parapets.
  for(const side of sides)for(const i of [0,side.length-1]){
   const p=along(side[i],side[i===0?1:i-1],.085)
   post(...p,.134,0,floors[n-1]+.657,0xe8eae5)
  }
 }
}
const rooms=indoorKit({box,boxG,roundG,mergePaint,inscription,sign,level,details,local,frame,edges,obstacle,poly,tube,add,orbG,ballG,line,inside,steps})
const aerial=aerialParts({rooms,details,inscription,box,tube,post,add,boxG,ballG,orbG,poly,roof,line,frame,edges,local,obstacle,sign,along,canopy})
function makeSchool(b){
 let {id,name,height:H,floors:n,footprint:pts}=b
 let [x,z]=centered(pts),a=.137
 let {B,P,S}=local(x,z,a)
 if(['J1','X2','T1','T2','T3','T4'].includes(id))return
 label(name,x,H+1.1,z,['S1','S2','S4','S6','S8','J6','J3'].includes(id)?1:2)
 let teach=id[0]==='J',bridge=id==='J7'
 let h=H/n
 if(bridge){
  // End the approach slab at the upper landing, clear of the lower flight.
  poly([P(-2.8,stairEnd),...pts.slice(2,-2),P(3.1,stairEnd)],-.046,.1,0xbfc2b9)
  const height=floors[4]-.063
  rooms.redGallery({x,z,a},height)
  roof(pts,height,0x98585b);aerial.crossHall({P,B,S},height)
  return
 }
 const origin={B,P,S,x,z,a}
 if(id==='S1')return aerial.tower(origin,pts,H,n,a)
 if(['S2','S3','S4','S5'].includes(id)){
  if(id==='S4')aerial.dormLinks()
  return aerial.residences(origin,id,H,n,a)
 }
 if(['S6','S7','S8'].includes(id))return aerial.curved(id,pts,H,n)
 if(id==='X1'){
  poly(pts,-drop,.01+drop,0xaab3b5)
  obstacle(pts,-drop,0)
  edges(pts,(p,q)=>{
   line(p,q,.16,-.23,.235,0x859596)
   line(p,q,.19,-.055,.081,0xd7dbd4)
   const f=frame(p,q),n=Math.ceil(f.w/3.18)
   for(let j=0;j<n;j++)f.B(j*f.w/n-f.w/2,0,.031,.044,-drop,drop-.23,0x788789)
  })
  return aerial.annex(pts,H,n)
 }
 if(!teach){
  poly(pts,0,H,white);roof(pts,H,0x9eabb2)
  obstacle(pts,0,H+.63);facade(pts,H,n)
 }
 if(teach){
 const offset=wingOffset(id==='J5')
 const sill=k=>k===0?0:k*h+offset
 H+=offset
 aerial.classrooms(origin,id,pts,H,n,a,h)
 let w=id==='J5'?109:50,d=id==='J6'?18:id==='J5'?12:14
 for(let u=-w/2+1.4;u<w/2;u+=6)for(let v of [-1,1]){
 if(id==='J5'||id==='J6'||Math.abs(u)>17.58)continue
 B(u,v*(d/2-1.25),.67,.67,0,sill(1),white);S(u,v*(d/2-1.25),.67,.67,0,sill(1))
 B(u,v*(d/2-1.25),.729,.729,.09,.29,0x95a0a0)
 }
 if(id==='J5'){
   // The clock and its tiled facade are part of the central stairwell.
   // Continue the veranda planters through the former freestanding clock bay.
   for(let i=1;i<n;i++)for(let j=-15;j<14;j++){
    const t=stairAxis+3.58*(j+.5),base=sill(i)
    if(t>stairAxis||Math.abs(t-stairAxis)<4.75||Math.abs(t)>50)continue
    B(t,6.69,3.47,.46,base+.62,.36,0xeeeeda)
    for(let m=-2;m<=2;m++){
     const [tx,tz]=P(t+m*.65,6.94),len=.21+.18*co(i+j*1.73+m)
     add(orbG,tx,base+1,tz,.48,.23+len*.55,.32,[0x799949,0x60873d,0x638046][(j+18+i+m)%3],a,0,0,false)
     if(len>.2)add(orbG,tx,base+.8-len,tz,.134,len+.15,.107,0x759349,a,0,0,false)
    }
   }
  }
 let side=['J4','J6'].includes(id)?1:-1
 let end=side*(w/2-2.8)
 // Thin end cladding only. The stair cores and the actual openings are
 // constructed in the same frame as the classrooms in teaching.js.
 if(!['J2','J3'].includes(id)){
  const edge=side*(id==='J5'?55.18:id==='J6'?25.44:25.1)
  B(edge,0,.26,d+.31,0,H+.55,0x4168a0)
  if(id!=='J5')S(edge,0,.26,d+.31,0,sill(1))
  for(let j=0;j<n;j++){
   B(edge+side*.15,-d*.24,.11,1.78,sill(j)+.53,2.34,0x334856)
   B(edge+side*.217,-d*.24,.075,1.7,sill(j)+1.86,.08,edgeWhite)
  }
 }
 if(id==='J2'||id==='J3'){
  // The blue face is proud of the generic end facade, including its fins.
  const v=id==='J2'?-4.28:4.28
  B(-25.97,v,.087,1.93,.64,H-1.24,0x365784)
  for(let j=0;j<n;j++){
   B(-26.04,v,.095,1.57,sill(j)+.72,2.03,0x9eb6c8)
   for(let k=0;k<3;k++)B(-26.1,v,.068,1.67,sill(j)+.94+k*.68,.068,0x344d68)
   B(-26.1,v,.072,.077,sill(j)+.72,2.03,0x3d536c)
  }
  B(-25.32,0,1.54,14.28,H+.48,.13,0xe3e9ec)
 }
 for(const finish of id==='J5'?[-1,1]:[side]){
  const cx=finish*(w/2-2.8)
  for(let v of [-1,1]){
   for(let k=0;k<n;k++){
    if(k===0&&v>0&&id==='J5')continue
    const y=sill(k)
    B(cx,v*(d/2+.16),5.5,.16,y+.19,sill(k+1)-y-.26,0xeaece6)
    B(cx,v*(d/2+.26),3.86,.075,y+.96,1.91,0x435d70)
    for(let j=-2;j<=2;j++)B(cx+j*.71,v*(d/2+.32),.066,.068,y+.96,1.92,0xb2c0c2)
    B(cx,v*(d/2+.33),3.87,.084,y+2.29,.063,0xc0ced0)
    B(cx-finish*2.44,v*(d/2+.26),.56,.09,y+1.69,.42,0x41586a)
   }
   for(let k=1;k<=n;k++){
    const w1=id==='J5'?(k===n?3.21:3.97):id==='J4'?4.06:4.75
    B(cx+finish*.52,v*(d/2+.55),w1,1.06,sill(k)-.211,.488,0xffcf40)
    B(cx+finish*.52,v*(d/2+.55),w1+.04,1.09,sill(k)-.255,.062,0xf6f8f1)
   }
  }
 }
 let px=P(end,-d/2-1.14)
 sign([px[0],H-1.45,px[1]],4.1,1.5,a+PI,name.replace('博学楼 ','博学'),'#40749e','#ffffff')
 if(id==='J5'){
   // V01 01:16 and V02 01:34. The white frame projects toward the
   // courtyard, several bays back from the east end, not into the junction.
   // Looking towards Shuren Road, the blue tiled return is on the right.
   // Leave a narrow window at the cafeteria end of the stairwell.
   B(55.171,1.94,.19,8.04,.038,H+.452,0x40638c)
   S(55.171,1.94,.19,8.04,.038,H+.452)
   for(let k=0;k<n;k++){
    B(55.267,1.94,.018,8.035,sill(k)+.057,.043,0x2e4e74)
    if(!k)continue
    B(55.133,-4.061,.076,2.86,sill(k)+.82,2.11,0x48617a)
    for(let j=-1;j<=1;j++)B(55.199,j*.71-4.061,.071,.067,sill(k)+.82,2.12,0xb2c6cb)
    B(55.18,-4.061,.134,2.88,sill(k)+2.32,.072,0xb2c6cb)
    B(55.18,-4.061,.181,2.92,sill(k)+.736,.094,0xe9ebe9)
   }
   // Glass-fronted noticeboard and a low recycling station, outside
   // the paved walking strip.
   B(55.342,1.14,.181,6.37,.96,1.468,0x828e93)
   B(55.47,1.14,.433,6.48,2.417,.087,0xd5ddde)
   for(let i=0;i<3;i++){
    const v=1.14+(i-1)*2.08
    B(55.445,v,.051,2.009,1.048,1.306,0xf4eedf)
    const tint=[0x2f8066,0x2d6d90,0xa6493e][i]
    B(55.471,v,.028,1.971,2.078,.23,tint)
    for(let k of [-1,1]){
     B(55.478,v+k*.493,.019,.859,1.679,.31,tint)
     for(let j=0;j<4;j++)B(55.491,v+k*.493,.015,.844-j*.032,1.215+j*.083,.023,0x94a3a4)
    }
   }
   B(55.393,5.097,.344,1.64,.09,.878,0x8d9a9f)
   for(let i=0;i<3;i++){
    const v=5.1+(i-1)*.518
    B(55.568,v,.033,.454,.147,.52,[0x3b7564,0x40658d,0xa1a29f][i])
    B(55.568,v,.048,.448,.715,.187,0x233139)
   }
   const bay=39.76
   for(let s of [-1,1]){
    const t=bay+s*3.14
    B(t,-9.02,.48,.52,0,H+.58,0xe9ebe9)
    S(t,-9.02,.48,.52,-2.32,H+.58)
    B(t,-9.02,.49,.56,-2.32,2.36,0x959eaa)
    B(t,-7.45,.49,3.63,H-.38,.93,0xe9ebe9)
    for(let k=1;k<n;k++)B(t,-7.36,.43,3.4,sill(k)-.22,.37,edgeWhite)
   }
   B(bay,-9.02,6.71,.52,H-.39,.98,0xe9ebe9)
   for(let k=1;k<n;k++){
    B(bay,-7.54,6.29,3.02,sill(k)-.22,.27,edgeWhite)
    B(bay,-8.96,6.53,.21,sill(k),.85,0xe0e5dd)
    B(bay,-8.96,6.42,.115,sill(k)+1.046,.074,0x758a91)
    for(let j=-6;j<=6;j++)B(bay+j*.459,-8.96,.05,.061,sill(k)+.81,.25,0x8a9b9b)
   }
 }
 }else if(id==='S9'){
 gateReturn({frame,steps,add,boxG},pts,H)
 const w=36,set=local(...entrance.P(-31.21,-2.86),entrance.a)
 for(let j=0;j<Math.floor(w/3);j++){
    let u=-w/2+2+j*3
    set.B(u,0,2.65,6,H+.46,.31,0x465c77)
    for(let t of [-1,1])set.B(u+t*1.28,0,.069,6,H+.77,.055,0xbbc6cc,false)
    for(let k=-2;k<=2;k++)set.B(u,k*1.4,2.61,.067,H+.77,.073,0x94a6b1,false)
   }
 }
}
// The concave elevation still faces the plaza. The opposite elevation
// has a recessed teaching wing and a continuous, open-sided gallery.
function outerGallery(){
 const stone=0xf1f1e9,steel=0x55727d
 const end=outer.length-1
 // Recess the soffit in the two bays over the nine-step flight. Its top
 // tread is at 1.50 m, just 1.545 m below the first gallery surface.
 const rim=i=>along(outer[i],inner[i],.18)
 const soffit=[...outer,...inner.slice(7).reverse(),rim(7),rim(6),rim(5),...inner.slice(0,6).reverse()]
 for(let i=0;i<=end;i++){
  const [x,z]=outer[i]
  if(i&&i<end&&(atMouth(i-1)&&atMouth(i)||frame(outer[i-1],outer[i]).w<1.55&&!atMouth(i)))continue
  const pier=local(x,z,frame(outer[Math.max(0,i-1)],outer[Math.min(end,i+1)]).a)
  pier.B(0,0,.37,.43,floors[0]-.27,23.27-floors[0],stone)
  pier.S(0,0,.37,.43,floors[0]-.27,23)
 }
 function rail(a,b,y){
  const f=frame(a,b),w=f.w
  f.B(0,0,w+.046,.19,y-.035,.43,stone)
  f.B(0,0,w+.048,.22,y+.39,.061,0x9caaae)
  f.B(0,0,w+.034,.082,y+1.117,.073,steel)
  f.B(0,0,w+.036,.046,y+.53,.05,steel)
  const count=Math.ceil(w/.194)
  for(let j=0;j<count;j++){
   const thick=j%7===0?.06:.032
   f.B((j/count-.5)*w,0,thick,thick,y+.43,.72,steel,false)
  }
  f.S(0,0,w+.025,.19,y-.03,y+1.24)
 }
 for(let [k,y] of floors.entries()){
  const ceiling=k===4?23:floors[k+1]-.27
  const slab=k?corridor:soffit,finish=k?.02:.004
  poly(slab,y-.27,.27-finish,stone)
  poly(corridor,y-finish,finish,0xd6d3c5)
  obstacle(slab,y-.27,y)
  if(!k)obstacle(corridor,y-finish,y)
  for(let i=0;i<end;i++){
   const f=frame(outer[i],outer[i+1]),wall=frame(inner[i],inner[i+1])
   if(!atMouth(i)||k===4)rail(outer[i],outer[i+1],y)
   f.B(0,0,f.w+.04,.21,y-.29,.25,stone)
   f.B(0,0,f.w+.05,.23,y-.275,.046,0x8d9da3)
   // The openings remain clear where the yellow decks arrive.
   if(!atMouth(i)){
    f.B(0,-.25,f.w+.03,.075,y,.012,0x8a958c,false)
    f.B(0,0,f.w+.08,.38,ceiling-.21,.21,stone)
   }
   const w=wall.w
   wall.B(0,0,w+.06,.21,y,ceiling-y,0xeceee9)
   wall.B(0,.118,w+.04,.055,y,.17,0x8297a2)
   const door=w>3.8&&i%2===0
   if(door){
    const u=1.03-w/2
    wall.B(u,.144,1.43,.086,y,2.54,0x34515d)
    for(const t of [-1,1]){
     wall.B(u+t*.33,.198,.62,.046,y+.06,2.37,0x5c8592)
     wall.B(u+t*.33,.227,.53,.021,y+1.2,1.09,0x29495a)
     wall.B(u+t*.09,.267,.039,.072,y+.93,.43,0xe0e1d9)
    }
   }
   const count=Math.max(1,Math.round((w-(door?1.8:0))/.84))
   const pitch=(w-(door?1.8:0)-.45)/count
   for(let j=0;j<count;j++){
    const u=w/2-.225-(j+.5)*pitch
    wall.B(u,.122,pitch+.01,.044,y+.97,1.61,0x344e5e)
    wall.B(u,.153,pitch-.067,.037,y+1.02,1.51,0x6e8e9e)
    wall.B(u,.18,pitch,.039,y+2.06,.053,0x2d4450,false)
   }
   wall.B((door?.9:0),.192,pitch*count+.09,.21,y+.91,.075,stone)
   line(outer[i],inner[i],.025,y,.009,0x9da398,false)
   if(w>3.1)f.B(0,-1.33,1.35,.21,ceiling-.065,.066,0xfff9df,false)
  }
  for(const i of [0,end])rail(outer[i],inner[i],y)
 }
 obstacle(corridor,23,23.6)
}
// Arc roof and the vertical glazed stairwell at the end opposite the dome.
// Recess the tower on the plaza side. The north entrance to the upper
// gallery is behind its wall and must remain clear at all five levels.
function observatory(arc){
 const f=frame(arc.at(-1),arc[0]),c=0xeaeff0
 f.B(.52,.51,8.09,1.92,0,24.51,0x426fa3);f.S(.52,.51,8.09,1.92,0,24.51)
 f.B(1.58,1.54,6.1,.24,0,24.43,c)
 f.B(-.04,1.74,3.08,.23,.46,23.87,0x344958)
 for(let j=0;j<6;j++){
  for(let i=-1;i<=1;i++){
   f.B(-.06+i,1.884,.93,.08,.54+j*3.9,3.72,0x718797,false)
   f.B(-.06+i,1.952,.938,.074,1.86+j*3.9,.095,0x263746,false)
  }
  f.B(3.26,1.715,1.41,.14,1.38+j*3.9,1.66,0x374959)
  f.B(3.26,1.801,.067,.061,1.38+j*3.9,1.71,0xa6b8c2,false)
 }
 f.B(.49,-.81,8.96,6.13,24.48,.46,blue)
 f.B(.49,-.81,8.56,5.76,24.94,.089,0x505864)
 // The black title occupies the white cheek beside the glazed stair.
 f.B(3.03,1.768,2.84,.208,17.38,4.08,0xf4f4f1)
 const [fx,fz]=f.P(3.03,1.894)
 sign([fx,19.64,fz],2.56,1.18,f.a,'博 爱 楼',null,'#313741')
 for(let i=0;i<arc.length;i++){
  const g=frame(arc[i],arc[(i+1)%arc.length])
  g.B(0,0,g.w+.08,.095,23.94,.07,0x83919d,false)
  let m=Math.ceil(g.w/1.69)
  for(let k=0;k<m;k++)g.B(g.w*(k/m-.5),0,.062,.062,23.52,.46,0x88969e,false)
  if(i>=12)continue
 // Recessed maintenance ledge and continuous parapet on the concave side.
 g.B(0,.946,g.w+.41,2.47,22.87,.29,0xe0e2e1)
 g.B(0,1.17,g.w+.29,1.97,23.16,.094,0x505a68)
 g.B(0,2.13,g.w+.36,.112,23.2,.18,0xe6eaed)
 g.B(0,2.1,g.w+.36,.062,23.78,.064,0x76828e)
 for(let j=0;j<m;j++)g.B(g.w*(j/m-.5),2.1,.045,.066,23.29,.52,0x8998a1)
 if(i>1&&i<10)for(let j of [-.23,.19]){
   g.B(j*g.w,.51,.81,.48,23.23,.58,0xb4c3c7)
   g.B(j*g.w,.76,.55,.07,23.31,.39,0x798891,false)
 }
  // Black square tile inlays and a thin inlaid line inside the colonnade.
  g.B(0,-1.3,g.w+.18,.087,1.505,.014,0x384954,false)
  g.B(0,-4.57,g.w+.22,.091,1.506,.014,0x374353,false)
  g.B(-g.w*.5,-3,.104,6.19,1.506,.015,0x384756,false)
 for(let t of [-.29,.29])for(let v of [-.82,1.07])g.B(t*g.w,v,.55,.53,1.524,.014,0x233138,false)
 g.B(0,2.68,g.w+.42,.084,1.527,.014,0x24374a,false)
 g.B(-g.w*.5,1.41,.10,4.02,1.53,.014,0x263849,false)
 tube(...arc[i],.636,1.502,.069,0x222d37,true,false)
 tube(...arc[i],.421,1.548,.105,0xe6e7e4,true,false)
 }
 const x=220,z=151
 post(x,z,4.24,0,24.6,c)
 for(let i=0;i<12;i++){
  const a=i*PI/6,g=local(x,z,a)
  g.B(4.13,0,.36,2.18,.25,22.93,c)
  if(i===8){
   g.B(4.33,0,.085,1.98,.26,22.7,0xf7f8fa)
   inscription(...g.P(4.394,0),a-PI/2,22.29,2.11,1.76,'让勤奋成为二中人的习惯','#212d3c')
  }else{
   g.B(4.34,0,.116,1.29,1.89,20.53,0x2e4051)
   for(let k=0;k<11;k++){
    g.B(4.414,0,.05,1.16,2+k*1.85,1.69,k%2?0x768c98:0x5f7384,false)
    g.B(4.452,0,.032,.046,2+k*1.85,1.71,0x334d61,false)
   }
  }
  g.B(4.29,1.085,.3,.23,.18,22.76,0xf9f9fa)
 }
 for(let i=0;i<16;i++){
  let a=i*PI/8
  box(x+4.99*co(a),z+4.99*si(a),.124,1.977,23.39,1.12,0x90aab5,a)
  for(let j=0;j<3;j++){
   let t=a+(j-1)*.131
   box(x+5.1*co(t),z+5.1*si(t),.092,.063,23.36,1.24,white,t)
  }
  box(x+5.07*co(a),z+5.07*si(a),.133,2.06,24.56,.082,c,a)
 }
 tube(x,z,5.22,22.94,.45,c)
 tube(x,z,4.47,23.39,2.14,c,true)
 tube(x,z,4.34,25.53,.45,0x455561,true)
 tube(x,z,4.49,25.98,.21,0xccd2da,true)
 add(new T.SphereGeometry(1,48,24,0,TAU,0,PI/2),x,26.11,z,4.39,4.29,4.39,0xf5f7fd)
 const meridian=new T.TorusGeometry(1,.006,4,36,PI)
 for(let i=0;i<13;i++)add(meridian,x,26.11,z,4.415,4.31,4.415,0xb6c3ce,PI*i/13,0,0,false)
 const parallel=new T.TorusGeometry(1,.006,4,48)
 for(let i=1;i<9;i++){
  let t=i*PI/18,r=4.415*co(t)
  add(parallel,x,26.11+4.31*si(t),z,r,r,4.32,0xc0c8d2,0,PI/2,0,false)
 }
}
// Pale standing seams and equipment clusters visible in 01 00:51–01:09.
function gymRoof(){
 let {B,P}=local(135.06,154.34,-.007)
 for(let j=-5;j<=5;j++)B(0,7.78*j,26.11,.059,21.71,.034,0x9ca6ad,false)
 for(let i=-7;i<=7;i++)B(1.62*i,0,.046,83.61,21.71,.032,0xc4c9c8,false)
 for(let s of [-1,1]){
  B(s*12.39,0,.068,82.71,22.29,.074,edgeWhite,false)
  for(let j=-39;j<41;j+=5)B(s*12.39,j,.063,.073,21.68,.69,edgeWhite,false)
 }
 for(let j=0;j<4;j++){
  let v=27.51+1.65*j
  B(-1.01,v,11.94,.11,22.13,.083,0xb9babc,false)
  for(let i=-4;i<=4;i++){
   B(-.61+i*1.35,v,.46,.39,21.7,.37,0x8f9498,false)
   B(-.61+i*1.35,v,.51,.43,22.06,.09,edgeWhite,false)
  }
 }
 for(let i=0;i<2;i++){
  const [x,z]=P(-9.72,32.66+i*2.91)
  tube(x,z,1.12,21.69,1.94,0xa6b6c0)
  tube(x,z,1.19,23.64,.11,edgeWhite)
  B(-8.01,32.66+i*2.91,2.05,.21,22.29,.215,edgeWhite)
 }
 for(let [u,v] of [[-10.5,-24],[9.87,35.31],[-8,24.62]]){
  tube(...P(u,v),.069,21.68,3.64,0x66737e)
  B(u,v,.84,.104,24.86,.083,edgeWhite)
 }
}
function volleyball(vol){
 rooms.volley(vol);roof(vol,13.48,0x858d96)
 const {B}=local(176.34,186.78,.003)
 // Very shallow pitched roof, with four bays and a narrow inset to the south.
 for(let j=0;j<4;j++){
  const u=(j-1.5)*10.61,s=j>=2?1:-1
  const d=(j>1?28.05:30.98),v=(j>1?-1.46:0)
  B(u,v,10.56,d,13.69,1.01-Math.abs(u)*.032,0xc3cdd2)
  add(boxG,176.34+u,14.97-Math.abs(u)*.034,186.78+v,10.62,.47,d,0xdfe9ef,.003,0,-s*.034)
  for(let i=0;i<d-.4;i+=.85)
   add(boxG,176.34+u,15.203-Math.abs(u)*.034,186.78+v-d/2+i+.24,10.57,.06,.051,0xb6cad3,.003,0,-s*.034,false)
 }
 for(let s of [-1,0,1])B(s*10.61,-.04,.161,30.86,15.13-Math.abs(s)*.36,.19,0xb2c1cb)
 B(10.68,13.99,20.97,2.21,13.75,.16,0x93564e)
 for(let j=0;j<16;j++)B(.79+j*1.29,13.99,.094,2.12,13.91,.16,0xb58c86,false)
 for(let i=0;i<14;i++){
  B(-19.56+i*3.03,15.84,2.32,.34,2.9,8.86,0x364d60)
  B(-19.56+i*3.03,16.04,.089,.13,2.91,8.81,edgeWhite,false)
 }
 for(let s of [-1,1]){
  for(let i=-5;i<=5;i++){
   if(s<0&&i===0)continue
   B(21.84*s,i*2.68,.45,2.38,1.21,10.4,0x24384a)
   B(22.11*s,i*2.68,.17,.098,1.22,10.31,0x778e99,false)
   B(21.87*s,i*2.68-1.31,.74,.32,0,12.86,0xf7f6f4)
  }
  if(s===-1){
   // Tall gridded windows and the low ventilated plinth behind the rink.
   for(let j=1;j<=5;j++){
    const v=j*2.68
    B(-22.16,v,.17,2.42,.62,3.57,0xe2e3dd)
    B(-22.28,v,.098,1.49,1.56,1.33,0x415658)
    for(let k=0;k<8;k++)B(-22.36,v,.074,1.5,1.68+.146*k,.051,0x9faead,false)
    B(-22.23,v,.25,2.72,4.11,.185,0xcad0c7)
    for(let k=0;k<7;k++)B(-22.187,v,.112,2.41,4.74+1.034*k,.07,0x364443,false)
    for(const s of [-1,1])B(-22.214,v+s*.46,.075,.068,4.29,7.38,0x364645)
   }
   B(-22.18,7.826,.144,14.04,11.51,.137,edgeWhite)
  }else for(let y of [2.75,6.4,9.15,11.39])B(22.15*s,0,.12,29.23,y,.12,edgeWhite,false)
 }
}
function streetFaces(west){
 const f=frame(west[0],west[1])
 f.B(0,-.37,f.w+.21,.85,0,14.42,0xf5f5f3)
 // White end tower from the main drive, with a dark corner light.
 const F=local(...f.P(5.39,-.85),f.a),mullion=0x293943
 F.B(0,0,4.52,4.37,.019,18.47,0xf2eee6)
 F.S(0,0,4.52,4.37,0,18.5)
 F.B(0,0,4.98,5.96,18.47,.49,0xf7f5ec)
 F.B(0,0,4.6,5.61,18.963,.063,0x9aa29e)
 F.B(.986,-2.211,1.24,.164,.427,17.94,mullion)
 F.B(2.258,1.088,.149,1.344,.427,17.94,mullion)
 for(let j=0;j<14;j++){
  const y=.521+1.274*j
  for(const t of [-1,1]){
   F.B(.985+t*.292,-2.302,.531,.045,y,1.187,j%3===0?0x374452:0x506575)
   F.B(2.352,1.09+t*.31,.046,.555,y,1.187,j%4===0?0x3b4952:0x516978)
  }
 }
 for(let j=0;j<4;j++){
  F.B(.022-j*.589,-2.215,.593,.189,16.29,2.084,mullion)
  F.B(.022-j*.589,-2.318,.535,.041,16.36,1.929,0x526674)
  F.B(2.27,.081-j*.592,.16,.594,16.29,2.084,mullion)
  F.B(2.366,.081-j*.592,.041,.523,16.36,1.929,0x4e6272)
 }
 inscription(...F.P(-.86,-2.224),F.a+PI,12.14,5.71,.994,'体育艺术中心','#bc8d43')
 f.B(-1.73,-.84,1.09,.31,.38,13.43,0x344357)
 for(let j=0;j<4;j++)f.B(-1.73,-1.019,1.1,.15,1.84+3.4*j,.107,edgeWhite,false)
 f.B(3.07,-.64,.31,.58,0,14.38,0xdce1e3)
 f.B(0,-.56,f.w+.21,.8,13.46,.68,edgeWhite)
 let [x,z]=f.P(-4.98,-.846)
 sign([x,11.39,z],4.31,1.33,f.a+PI,'博 雅 楼',null,'#27374a')
 box(196.56,164.09,3.41,7.24,0,16.32,0xf4f4f3)
 box(196.56,164.09,3.23,7.03,16.32,.16,0x515763)
 box(190,163,10.75,4.81,15.01,.153,0x63666f)
 box(198.31,164.43,.21,3.69,1.73,13.93,0x456499)
 inscription(196.56,160.441,PI,14.47,2.65,1.37,'做一个有高度责任感的人','#74262f')
 for(let s of [-1,1]){
  box(196.56+s*1.639,164.09,.14,7.24,16.33,.41,0xd6dcd9)
  box(196.56,164.09+s*3.55,3.41,.14,16.33,.41,0xd6dcd9)
 }
 local(196.56,164.09).S(0,0,3.41,7.24,0,16.45)
}
const edgeWhite=0xeef0f1
function canopy(f,w,d,v,y){
 const g=new T.BoxGeometry(w,.073,d)
 const mat=new T.MeshStandardMaterial({color:0x56859a,metalness:.18,roughness:.27,transparent:true,opacity:.62,depthWrite:false})
 const m=new T.Mesh(g,mat), [x,z]=f.P(0,v)
 m.rotation.y=-f.a;m.position.set(x,y+level(x,z),z)
 m.receiveShadow=true;details.add(m)
}
function landmarks(){
 let find=id=>blocks.find(b=>b.id===id).footprint
 let arc=find('J1')
 // Continue the hard finish behind the curved raised gallery. The
 // existing fan stairs and 1.5 m high terrace remain above this slab.
 poly(arc,-.041,.095,0xc8c9c1)
 poly(core,4.72,18.28,0xf1f3f2);obstacle(core,3.92,23.6);roof(arc,23,0xad6c68)
 outerGallery()
 const words='秉承优秀传统文化培育现代文明青年'
 // Equal distances along the real segment lengths, with a gap at the caesura.
 const span=arc.slice(1,11).map((p,k)=>frame(p,arc[k+2]))
 const width=span.reduce((s,f)=>s+f.w,0)
 for(let i=0;i<words.length;i++){
  let t=width*.498+(i-7.5)*1.87+(i>=8?.39:-.39)
  for(let f of span){
   if(t<=f.w){
    const [px,pz]=f.P(t-f.w/2,.495)
    sign([px,5.37,pz],1.38,1.55,f.a,words[i],null,'#ab221e');break
   }
   t-=f.w
  }
 }
 edges(arc,(p,q,i)=>{
 let {B,P,a,w}=frame(p,q)
 if(i<13||i===arc.length-1)for(let k=0;k<5;k++){
  let y=4.72+k*3.65
  let open=k===4&&i>=2&&i<10
  const setback=open?-.24:0
  B(0,setback,w+.08,.42,y+1.37,2.19,open?0x263645:0x597382)
  B(0,0,w+.12,.69,y,1.38,0xeceeed)
  B(0,0,w+.09,.64,y+3.52,.137,0xf9faf9)
  B(0,setback,w+.08,.52,y+2.79,.083,0x202e39,false)
  let n=Math.ceil(w/.698)
  for(let t=0;t<n;t++){
   let u=w*((t+.5)/n-.5)
   B(u,setback,.077,.55,y+1.32,2.22,0x192631,false)
   if((i+t+3*k)%5===0)B(u+.21,setback+.218,.287,.029,y+1.4,1.35,0x92a8ae,false)
   if(t%2===0)B(u,0,.021,.705,y,1.36,0xa2afaf,false)
  }
  if(i<12){
   if(open){
    for(let t=0;t<4;t++)B(0,.59,w+.09,.11,y+1.38+t*.144,.052,0xb0babb,false)
    for(let t=-1;t<=1;t++)B(t*w*.41,.59,.073,.123,y+1,.87,white)
    B(0,.67,w+.28,1.39,y+3.33,.32,white)
   }else if(k<4){
    for(let t=0;t<4;t++)B(.22,0,w*.51,.723,y+.87+t*.092,.049,0x909b9c,false)
   }
  }
 }
 if(i<12){
  // Tile soffit and suspended pipes visible from the arcade.
  B(0,-2.25,w+.66,5.14,4.52,.21,0xeeeae2)
  B(0,-2.36,.245,4.92,4.25,.29,white)
  B(0,-2.2,w+.72,.086,4.14,.102,0x993d30)
  B(0,-4.32,w+.42,.103,4.11,.11,0x856753)
  let n=9,m=w/n
  for(let j=0;j<n;j++)B(-w/2+(j+.5)*m,-3.4,m-.021,6.8,1.38,.12,0xced0ca,false)
  let [x,z]=P(0,-3.38)
  steps.push({x,z,a,hw:w/2+.74,hd:3.52,y:1.5})
  B(0,-3.4,w+1.34,6.89,0,1.44,0xdcdad2)
  if(i===6){
   staircase(P(0,-10.72),P(0,-6.66),w-.53,.09,1.5,9)
   // Keep both tour links on the surviving central flight and its landing.
   const view=rooms.room(0,0)
   view.stop('boai-side','博爱楼 · 弧面中梯','沿九级台阶走上架空层',...P(0,-11.74),.095,-a,{eye:true,tilt:-.14})
   view.stop('boai-arcade','博爱楼 · 架空层','从中梯平台沿弧形柱廊向前走',...P(0,-3.38),1.5,PI/2-a,{eye:true,tilt:-.062})
  }

 }
 if(i<13||i%2===0)post(...p,.36,0,i<13?4.72:3.7,0xf6f6f1)
 })
 // Three beds divide the stair fan (flight 1, 00:10). Fit the landing
 // to the existing colonnade and keep the walking surface on each tread.
 const stairPt=(t,r)=>[201.2+r*co(t),135.3+r*si(t)]
 for(let i=0;i<25;i++){
  const a=-1.15+(i+.5)*.075, left=a-.0375,right=a+.0375
  const slab=(r,R,b,h,c)=>poly([stairPt(left,r),stairPt(right,r),stairPt(right,R),stairPt(left,R)],b,h,c)
  slab(27.16,30.73,0,1.5,i%2?0xe0e3e3:0xd9dfe2)
  for(const r of [27.24,27.52,29.93])slab(r,r+.067,1.5,.016,0x485560)
  line(stairPt(left,27.21),stairPt(left,30.63),.035,1.502,.012,0x76848f,false)
  const [x,z]=stairPt(a,28.94)
  steps.push({x,z,a,hw:1.82,hd:1.18,y:1.5})
  for(let k=0;k<10;k++){
   const r=22.6+.458*k,top=.195+.145*k
   slab(r,r+.459,0,top,k%2?0xb98272:0xbb8877)
   slab(r,r+.062,top,.012,0xd6ab94)
   const [x,z]=stairPt(a,r+.229)
   steps.push({x,z,a,hw:.255,hd:r*.038+.044,y:top})
  }
 }
 for(let a of [-.696,-.235,.225]){
  const l=local(201.2,135.3,a)
  for(let j=0;j<10;j++){
   let u=22.85+.458*j,y=.195+.145*j
   l.B(u,0,.467,1.44,0,y+.22,0xa6a698)
   l.B(u,0,.471,1.29,y+.21,.47,0x487240)
   for(let s of [-1,1]){
    const [x,z]=l.P(u,s*.311)
    add(ballG,x,y+.66,z,.341,.214,.404,[0x507834,0x527c3f,0x63883e][(j+s+1)%3],a,0,.16)
   }
  }
  l.S(24.92,0,4.62,1.46,0,2.27)
 }
 observatory(arc)
 label('博爱楼',228,24,126)
 let west=find('T4')
 rooms.arts(west)
 poly(west,.015,.049,0x888f94)
 // The two wings frame a darker, recessed ground floor.
 for(let j=3;j<=8;j++){
  const d=frame(west[j],west[j+1])
  d.B(0,.24,d.w+.38,1.32,.066,.018,0x949b9d,false)
  for(let k=0;k<3;k++)d.B(d.w*(k/3-.5),.96,.032,2.41,.084,.006,0xb2b8ba,false)
 }
 for(let [p,q] of [[3,20],[4,19],[5,18],[8,17],[9,16]]){
  let f=frame(west[p],west[q])
  f.B(0,0,f.w,.39,3.37,.36,0xf8f4ea)
  for(let s of [-1,1]){
   let [px,pz]=f.P(s*(f.w*.5-.65),0)
   post(px,pz,.30,0,3.54,0xf8f8f4)
   tube(px,pz,.353,0,.31,0x8a9697)
   tube(px,pz,.376,3.12,.32,0xe9e8df)
  }
  f.B(0,0,2.05,.199,3.305,.066,0xfff5bf,false)
 }
 for(let i=3;i<=9;i++){
  let f=frame(west[i],west[i+1])
  f.B(0,0,f.w+.12,.41,3.25,.48,white)
  f.B(0,0,f.w+.12,.43,3.22,.058,0x879c99)
 }
 roof(west,14,0x59686b)
 // Recessed ground-floor windows beside the north entrance. Keep the
 // central two bays clear for the path from the south bridge to the gym.
 for(const i of [3,4]){
  const g=frame(west[i],west[i+1]),step=g.w/4
  g.B(0,.13,g.w+.09,.29,.07,3.27,edgeWhite)
  g.S(0,.13,g.w,.28,0,3.34)
  for(let j=0;j<4;j++){
   const u=(j-1.5)*step
   g.B(u,-.046,step-.17,.1,.94,2.17,0x303941)
   for(const t of [-1,1]){
    g.B(u+t*.221*step,-.11,step*.42-.04,.037,1,2.03,0xbab8ad)
    for(let k=-1;k<=1;k++)g.B(u+t*.221*step+k*.12,-.137,.029,.022,1.04,1.95,0x918e85,false)
   }
   g.B(u,-.16,step-.19,.062,2.52,.063,0x3f474b)
   g.B(u,-.073,step-.21,.127,.18,.58,0x384347)
   for(let k=0;k<5;k++)g.B(u,-.149,step-.26,.041,.24+k*.107,.035,0x5b6669,false)
  }
  g.B(.38,-.37,1.06,.51,.13,.72,edgeWhite)
  for(let j=0;j<9;j++)g.B(.38,-.636,.92,.04,.22+j*.062,.031,0x7a8182,false)
 }
 // Pond-facing lettering follows the arc from the south bridge to the north.
 const motto='现代化开放式高质量有特色'
 const spans=west.slice(3,10).map((p,i)=>frame(west[i+4],p)).reverse()
 const length=spans.reduce((n,g)=>n+g.w,0)
 for(let i=0;i<motto.length;i++){
  let t=length/2+(i-5.5)*1.42+(Math.floor(i/3)-1.5)*1.19
  for(const g of spans){
   if(t<=g.w){
    const [x,z]=g.P(t-g.w/2,.74)
    sign([x,7.76,z],1.46,1.4,g.a,motto[i],null,'#9c2026')
    break
   }
   t-=g.w
  }
 }
 // The plaza elevation faces -v. The glass bays are staggered around
 // the curve. Solid spandrels alternate with the darker lower panes.
 for(let i=3;i<12;i++){
 let p=west[i],q=west[i+1],f=frame(p,q)
 const bays=Math.max(2,Math.round(f.w/1.57)),pitch=f.w/bays
 const ivory=0xe9ece9
 f.B(0,-.265,f.w+.11,.23,3.7,10.36,ivory)
 for(let j=0;j<bays;j++){
  const u=(j+.5)*pitch-f.w/2
  for(let k=0;k<3;k++){
   const base=3.79+k*3.41
   f.B(u,-.405,pitch-.19,.09,base+.12,3.02,0x31434b,false)
   f.B(u,-.464,pitch-.28,.05,base+.18,.58,0x4a5961,false)
   f.B(u,-.464,pitch-.28,.05,base+1.09,1.97,(i+j+k)%3?0x61737b:0x819198,false)
   f.B(u,-.477,pitch-.17,.095,base+.77,.27,ivory,false)
   f.B(u,-.491,.041,.055,base+1.04,2.08,0x374952,false)
   for(let y of [1.64,2.72])f.B(u,-.491,pitch-.23,.053,base+y,.051,0x354853,false)
  }
  f.B(u-pitch/2,-.468,.188,.25,3.7,10.54,ivory)
 }
 if(i<=10){
  // Thin ribs run above the glazing, with daylight between each pair.
  const count=Math.ceil(f.w/1.13)
  for(let j=0;j<count;j++){
   const u=f.w*((j+.5)/count-.5)
   f.B(u,-.257,.17,.24,14.14,1.05,ivory)
   f.B(u,-1.327,.16,3.54,15.05,.22,ivory)
  }
  const a=frame(...[i,i+1].map(j=>{
   const p=west[j],q=west[j+1],b=west[j===1?j:j-1]
   const h=Math.atan2(q[1]-b[1],q[0]-b[0])
   return [p[0]+3.035*si(h),p[1]-3.035*co(h)]
  }))
  a.B(0,0,a.w+.091,.24,15.025,.412,ivory)
 }
 const slots=Math.max(1,Math.round(f.w/2.68))
 for(let j=0;j<slots;j++){
  const t=f.w*((j+.5)/slots-.5)
  f.B(t,2.29,.94,3.58,14.19,.124,ivory)
  f.B(t,2.29,.77,3.53,14.315,.042,0x2b3440)
  for(let k of [1.75,3.1])f.B(t,k,.76,.042,14.359,.048,0x687788,false)
 }
 if(i<11){
  const [x,z]=f.P(.53*si(3*i),5.14+.38*si(i))
  tube(x,z,.34,14.19,.31,0x8c8982)
  tube(x,z,.039,14.47,.79,0x79644e)
  for(let j=0;j<5;j++){
   const t=2.4*j+i
   add(orbG,x+.31*si(t),15.12+.176*co(3*j+i),z+.26*co(t),.41,.35+.136*si(t),.37,[0x587549,0x698743,0x77914f][(j+i)%3],t)
  }
  if(i>1&&i<9&&i!==4)for(let t of [-1,1]){
   f.B(t*.66,6.56+.3*si(i),1.03,.64,14.19,.51,0x9daeb4)
   f.B(t*.66,6.56+.3*si(i),.86,.66,14.31,.29,0x56616c,false)
  }
 }
 f.B(0,-.51,f.w+.14,1.11,13.83,.59,ivory)
 }
 // The rear line of small objects sits along the outer parapet.
 for(let i=14;i<west.length;i++){
  const g=frame(west[i],west[(i+1)%west.length]),n=Math.ceil(g.w/1.58)
  for(let j=0;j<n;j++){
   const u=g.w*((j+.5)/n-.5),[x,z]=g.P(u,.62)
   tube(x,z,.223,14.19,.37,0x8e9396,false,false)
   tube(x,z,.281,14.51,.084,0xbcc0c0,false,false)
   add(orbG,x,14.61,z,.272,.178,.25,0x65734c,0,0,0,false)
  }
  g.B(0,1.12,g.w+.3,.066,14.24,.06,0xa8b2b3,false)
 }
 box(190,163,11,5,0,15,white)
 box(190,160.31,9.86,.45,3.49,10.09,0x354958)
 for(let i=0;i<10;i++)for(let j=0;j<7;j++){
  const x=185.64+i*.964,y=3.54+j*1.42
  box(x,160.047,.921,.086,y,1.35,(j===5&&i%4===1)?0x314552:[0x9dbdcb,0x8dabbc,0x9bb7bf][(i+2*j)%3],0,false)
  if(j%2===0)box(x,159.99,.941,.045,y+.582,.035,0x4b6273,0,false)
 }
 for(let i=0;i<=10;i++)box(185.158+i*.964,160.06,.057,.22,3.46,10.08,0x324655)
 for(let j=0;j<=7;j++)box(190,160.06,9.72,.217,3.5+j*1.42,.08,0x273a49)
 local(190,163).S(0,0,11,5.65,0,15)
 streetFaces(west)
 rooms.room(0,0).stop('arts-name','体育艺术中心','抬头看博雅楼端部竖塔、转角窗和弧形挑檐',182.86,111.01,.095,-.745,{eye:true,tilt:-.32})
 label('博雅楼',159,15,145)
 // Twelve window bays facing the track (sports film, 07:24–07:32).
 let gym=find('T1')
 // Continuous paved apron under the gym. Keep all basketball markings above it.
 poly(gym,.009,.044,0xa49e94)
 box(119.04,154.34,5.28,84.4,.003,.024,0xc0b9aa,0,false)
 for(const cz of [134,171]){
  box(135,cz,16.8,28.8,.053,.013,0x97514b,0,false)
 }
 for(let i=0;i<3;i++)box(132+i*6.62,76.5+i*13.92,31.4,15.34,.009,.045,0x974549,-.437,false)
 const gymPlate=[[121.38,115.83],gym[1],gym[2],gym[3],[126.525,112.27],[126.525,115.83]]
 rooms.gym(gymPlate);roof(gymPlate,21.5,0xd0d3d3)
 for(let side of [0,1]){
  let f=side?frame(gym[2],gym[3]):frame(gym[0],gym[1])
  let {B,S,P,w}=f, pitch=w/12
  // In both frames positive v points outside.
  for(let j=0;j<=12;j++){
   let u=(j-6)*pitch
   if(side||j){B(u,-.48,.93,1.14,0,6.36,0xf4eae3);S(u,-.48,.93,1.14,0,6.36)}
   B(u,.085,.045,.04,6.25,15.28,0xbfc1c2,false)
   B(u,.21,.72,.44,20.3,.71,white)
   if(!side){
    B(u,j?-13.42:-15.962,.45,j?26.8:21.72,5.7,.59,0xffeee7)
    for(let r of [5.55,21.22])post(...P(u,-r),.32,0,5.98,0xffeee6)
    if(j>=1&&j<=9)B(u,-.48,1.011,1.187,.04,.378,0xa9afab)
   }
   if(j===12)continue
   if(!side&&!j)continue
   let m=u+pitch/2
   for(let [y,h] of [[7.63,3.15],[12.24,7.32]]){
    B(m,.04,4.34,.18,y,h,0x203745)
    for(let t=-1;t<=1;t++){
     B(m+t*1.4,.142,1.29,.075,y+.11,h-.22,t===0?0x52849c:0x45778c)
     for(let k of (h>5?[.145,.286,.428,.57,.713,.856]:[.34,.66]))B(m+t*1.4,.21,1.3,.085,y+k*h,.07,0x253d49,false)
    }
    for(let t of [-1,1]){
     B(m+t*2.18,.265,.18,.61,y-.08,h+.16,0xfaf8eb)
     B(m+t*.7,.299,.134,.42,y,h,0xf0e6d9)
    }
    B(m,.28,4.55,.68,y-.14,.16,0xdad2ca)
    B(m,.25,4.44,.49,y+h,.15,white)
   }
   if(!side&&j>5&&j!==11){
    // Outdoor condenser between adjacent window frames.
    B(u+.08,.467,1.13,.57,7.41,.726,0xced0cb)
    B(u+.08,.39,1.31,.866,7.334,.089,0xb8b9b7)
    for(let k=0;k<9;k++)B(u+.205,.755,.68,.029,7.51+.06*k,.029,0x87918f,false)
    B(u-.34,.758,.19,.042,7.53,.047,0x638fa1,false)
   }
  }
  for(let y of [6.25,11.48,16.8,21.25])B(0,.04,w,.12,y,.052,0xb8b6b0,false)
  B(0,-6.4,w,.32,5.78,.53,0xffefe4)
  B(0,.18,w,.42,6.07,.24,0xe8ddd4)
  if(!side){
   B(0,1.44,14.4,3.45,3.25,.4,white);S(0,1.44,13.38,3.45,3.25,3.65)
   B(0,1.4,15.2,3.95,6.83,.5,0xe2e0d9)
   B(0,3.09,14.4,.23,3.6,.65,0xf7eee5)
   for(let j=-23;j<=23;j++)B(j*.297,3.14,.045,.055,4.21,.52,dark,false)
   B(0,3.14,14.25,.1,4.71,.072,dark)
   for(let s of [-1,1]){
    B(s*6.95,2.84,.48,.47,0,6.93,white);S(s*6.95,2.84,.48,.47,0,6.93)
    staircase(P(s*12,1.45),P(s*7.2,1.45),2.28,.08,3.65,21)
   }
   steps.push({x:P(0,1.44)[0],z:P(0,1.44)[1],a:f.a,hw:7.23,hd:1.73,y:3.65,lo:2.46})
  }
 }
 gymRoof()
 // Two deep rectangular openings under the gym, either side of the
 // central pier. Keep the approach to the track and the interior open.
 for(const x of [126.96,136.13,145.3]){
  box(x,112.21,.87,1.37,0,6.42,0xf0ece6)
  local(x,112.21).S(0,0,.86,1.36,0,6.42)
  box(x,111.53,.89,.086,.12,.56,0xb9bcb9)
 }
 for(const x of [131.545,140.715]){
  box(x,112.18,9.29,1.4,5.61,.72,0xf6f3eb)
  box(x,112.9,8.42,.41,5.52,.36,0xc6cbd1)
  for(let t of [-1,1]){
   box(x+t*4.09,112.9,.21,.64,.13,5.56,0xcbd0d2)
   box(x+t*4.71,112.07,.57,.36,6.21,15.22,0xe6ebee)
  }
  for(let base of [7.12,11.03]){
   const ht=base<10?2.83:8.66
   box(x,111.85,7.94,.32,base-.21,ht+.44,0xf3f2ef)
   for(let k=-1;k<2;k++){
    box(x+k*2,111.62,1.71,.17,base,ht,0x243b4e)
    box(x+k*2,111.519,1.52,.039,base+.08,ht-.18,0x485f72)
    for(let j=1;j<(ht>3?4:2);j++)box(x+k*2,111.49,1.6,.039,base+j*ht/(ht>3?4:2),.052,0x25394b)
   }
  }
 }
 for(let z of [196.55]){
  for(let j=-2;j<=2;j++){
   box(135+j*5,z,3,.44,8.25,10.7,glass)
   for(let v of [-1,0,1])box(135+j*5+v*1.51,z,.13,.68,8.25,10.7,white)
  }
 }
 box(123.6,111.67,6.37,8.83,26.2,.47,0xf7f6ed)
 for(let i of [1,2]){
 let a=PI*i/2,{B,P}=local(123.6,111.67,a),out=i===1?2.96:4.19
 B(-.65,out,4.35,.31,.23,20.21,0x356886)
 B(-.65,out,4.71,.65,20.44,.25,0x254966)
 for(let j=0;j<12;j++){
 let t=j*PI/6,[x,z]=P(si(t)*1.58,out+.08)
 add(boxG,x,23.35+co(t)*1.58,z,.135,j%3?.42:.56,.09,0x372e29,a,0,-t,false)
 }
 for(let k=0;k<12;k++)B(-.65,out+.165,4.42,.06,.35+k*1.75,k%2?.083:.22,0x24394c)
 for(let k of [-2,-1,0,1,2])B(k*1.06-.65,out+.165,.08,.07,.23,20.21,0x20394a)
 let [x,z]=P(.39,out+.15);add(boxG,x,23.86,z,.116,1.41,.092,dark,a,0,-.65,false)
 ;[x,z]=P(-.34,out+.15);add(boxG,x,23.15,z,.14,.93,.095,dark,a,0,-1.02,false)
 tube(x,z,.04,0,.1,dark)
 }
 label('体育馆',134,22,153)
 label('钟楼',124,25,112,2)
 for(let z of [134,171])court(135,z,PI/2,1)
 let vol=find('T2')
 volleyball(vol)
 label('排球馆',176,16,187)
 let hall=find('T3')
 rooms.hall();roof(hall,14.3,cool)
 let {B,P}=local(197,79,-.423)
 B(0,0,38.68,31.89,14.29,.64,0x5a626c)
 // The rear edge runs all the way along the fly tower. Only the two
 // entrance corners are chamfered (flight 2, 00:01 and 00:16).
 const cap=[[13.36,11.5],[-10.53,11.5],[-15.86,8.48],[-15.86,-8.31],[-10.14,-11.43],[13.36,-11.43]].map(([x,z])=>P(x,z))
 poly(cap,14.93,1.56,0xebf0f3)
 edges(cap,(p,q)=>{line(p,q,.38,16.49,.25,0xf8fbfc);line(p,q,.49,15.1,.18,0xd5dadf)})
 for(let t of [-1,1]){
  B(1.32,t*13.54,22.88,3.71,14.93,.093,0x303d49)
  B(1.55,t*15.74,34.58,.23,14.93,.67,0xcdd4d7)
  for(let j=0;j<3;j++){
   const u=-7.86+j*5.32,v=t*13.42
   B(u,v,4.78,2.94,15.03,.39,0x495864)
   B(u,v,4.38,2.49,15.42,.59,0x626973)
   for(let k=-3;k<=3;k++)B(u+.59*k,v,.067,2.38,16.019,.056,0x888e97,false)
   for(let s of [-1,1]){
    B(u+s*2.25,v,.13,2.69,15.36,.73,0x36414a)
    B(u+s*2.25,v,.14,3.91,15.93,.09,0x53606c)
   }
  }
  B(9.36,13.32*t,6.44,.45,15.21,.49,0xa8b0be)
  B(6.37,12.64*t,.51,1.78,15.21,.49,0xa8b0be)
 }
 for(let j=-1;j<=1;j++){
  const v=j*6.61
  B(-17.42,v,1.93,2.13,14.93,.25,0x414951)
  for(let s of [-1,1]){
   const pt=P(-17.33,v+s*.532)
   B(-17.33,v+s*.532,1.52,.99,15.18,1.18,0xdbe1df)
   tube(...pt,.39,16.36,.05,0x506373)
   tube(...pt,.28,16.41,.03,0x8a969f)
   for(let m=0;m<4;m++)B(-18.109,v+s*.532,.073,.85,15.4+m*.183,.067,0x829399,false)
  }
  B(-16.23,v,.92,.22,15.46,.36,0x8997a3)
 }
 B(-18.96,0,.22,30.42,14.93,.71,0xd7dfe1)
 B(0,-16.43,30.9,.51,1.96,10.1,0x222c39)
 for(let j=0;j<9;j++)B(-14.69+j*3.69,-16.79,.52,.36,1.9,10.56,0xf4cd53)
 for(let j=0;j<8;j++){
  const u=-12.85+j*3.69
  B(u,-16.71,.083,.135,1.99,10.32,0x445468,false)
  for(let y of [4.5,7.1,9.7])B(u,-16.713,3.19,.116,y,.068,0x485765,false)
 }
 // Continuous blue-grey plinth and three stacked slot windows at
 // the eastern return. Keep the unreadable vertical lettering blank.
 for(let s of [-1,1]){
  B(0,s*16.422,39.36,.38,.02,1.87,0x68798c)
  B(0,s*16.78,39.41,.28,1.56,.28,0x263f64)
  B(0,s*16.79,39.47,.31,1.84,.13,0x9aa9b6)
  B(-.31,s*16.77,31.14,.34,12.41,.46,0x777e8b)
  B(16.07,s*16.56,6.47,.28,1.99,12.42,0xf1f1ef)
  for(let k=0;k<4;k++){
   B(16.53,s*16.76,1.91,.113,2.36+k*2.74,.432,0x324856)
   for(let j=-1;j<=1;j++)B(16.53+j*.45,s*16.821,.057,.041,2.36+k*2.74,.44,0x97a9b5)
  }
  B(-17.36,s*16.56,4.27,.24,1.97,12.42,0xefefec)
  for(let k=-1;k<=1;k++)B(-17.42+k*.31,s*16.704,.171,.07,8.64,4.91,0xcfd4d6,false)
 }
 B(16.43,0,6.19,31.34,14.86,2.74,0xe5e7e7)
 B(16.43,0,5.83,31.05,17.59,.18,0x5b6571)
 B(16.43,0,.14,30.65,17.78,.092,edgeWhite)
 for(let t of [-1,0,1]){
  const u=16.43,v=11.92*t
  B(u,v,3.73,3.82,17.78,.17,0x304e59)
  // Four sloping surfaces and a narrow ridge for each skylight.
  for(let j=0;j<12;j++){
   const span=3.66-j*.269
   B(u,v,span,span*1.023,17.947+j*.076,.083,j%4?0x3d737a:0x487f83)
  }
  for(let k of [-1,1])for(let l of [-1,1]){
   const [x,z]=P(u+k*.91,v+l*.93)
   add(boxG,x,18.47,z,2.67,.068,.068,0x2c525b,-.423+Math.atan2(l,k),0,-.344)
  }
  B(u,v,.73,.78,18.843,.12,0x4a8787)
 }
 for(let j=-15;j<=12;j++)B(j*1.02,0,.057,22.5-Math.max(-j-10,0)*1.12,16.49,.025,0xbccfda,false)
 for(let v of [-7.55,0,7.55])B(-1.31,v,28.74,.072,16.49,.042,0xc0d2dd,false)
 B(.32,0,.16,22.54,16.49,.066,edgeWhite)
 B(-22.4,0,4.3,29,.023,.062,0xd9d6ce,false)
 local(197,79,-.423).S(-20.32,0,1.78,25.8,4,12.8)
 B(-19.98,-1,1,23,4.43,8.37,glass)
 for(let j=-4;j<=4;j++)B(-20.5,j*2.7-1,.75,.2,4.46,8.54,white)
 B(0,16.6,31,.64,2,10,0x243e53)
 for(let i=-4;i<=4;i++)B(i*3.3,17,.76,.46,2,10.8,yellow)
 B(-21,0,4,16,4,.46,white)
 for(let j=-5;j<=5;j++){
  B(-21.82,j*1.46,2.38,.083,4.46,.067,0x8095a2,false)
  B(-21.3,j*2.66,.132,.132,4.14,9.38,0xcbd4dc)
 }
 for(let k of [-1,1])B(-21.57,k*11.56,.77,.41,4,9.45,0xe3e8eb)
 for(let j=-4;j<=4;j++){
  B(-20.29,j*2.81,.46,2.66,4.5,7.62,0x365267)
  B(-20.65,j*2.81-1.4,.62,.22,4,8.4,j%2?0xffce43:white)
  if(j!==0)B(-20.3,j*2.81,.33,2.78,.09,3.93,glass)
  if(Math.abs(j)>2)B(-21,j*2.81,.6,.46,.05,4,white)
 }
 // White lattice outside the glass frontage, clear of the entrance canopy.
 for(let k=-4;k<=4;k++){
  B(-21.27,k*2.76,.128,.136,4.34,8.98,edgeWhite)
  for(let t of [4.48,7.34,10.19,13.08])B(-20.87,k*2.76,.89,.138,t,.115,edgeWhite)
  if(k!==4)for(let i=0;i<3;i++){
   const [x,z]=P(-21.26,(k+.5)*2.76)
   add(boxG,x,5.92+i*2.87,z,.091,3.96,.106,edgeWhite,-.423,(i+k)%2?.765:-.765,0,false)
  }
 }
 for(let t of [4.48,7.34,10.19,13.08])B(-21.27,0,.13,22.32,t,.139,edgeWhite)
 for(let y of [7.1,9.6,12.13])B(-20.63,0,.25,25,y,.113,0x8aa6b1)
 // Entrance glazing and tubular handles, from the avenue shots.
 for(let j of [-1,1]){
  for(let k=0;k<3;k++){
   if(!k)continue
   let t=j*(.95+k*1.94)
   B(-20.63,t,.19,1.87,.1,3.72,0x658e97)
   B(-20.75,t,.096,1.87,1.28,.136,0x1a7ea9)
   B(-20.77,t-j*.74,.12,.064,.75,1.53,0xe7f0ec)
  }
  for(let k=0;k<3;k++){
   let t=j*(2.28+2.69*k)
   for(let side of [-1,1]){
    let [x,z]=P(-21.11,t+side*.45)
    add(boxG,x,2.06,z,.081,4.04,.085,white,-.423,side*.24,0)
   }
  }
 }
 B(-21.67,0,2.68,16.87,3.97,.094,0xbadce1)
 B(-22.96,0,.11,16.88,3.94,.169,white)
 B(-22.86,0,.35,7.24,4.4,1.6,0xe5dfca)
 let hp=P(-23.05,0)
 sign([hp[0],5.2,hp[1]],7,1.44,PI/2-.423,'礼　堂','#25485b','#ffdf92')
 label('礼堂',197,18,79)
}
const turfLine=0xa1b292
const chalk=0xfff7da
function mark(p,q,w=.16,b=.109,c=chalk){line(p,q,w,b,.018,c,false)}
function court(x,z,a=0,small=0){
 let {B,P}=local(x,z,a), w=small?25:30,d=small?13:14
 B(0,0,w,d,.055,.031,x<100?(z<100?0x398976:0x63a08d):small?0x3d897a:0x428978,false)
 for(let k of [-1,1]){
 B(0,k*(d/2-.42),w-.85,.1,.09,.016,chalk,false)
 B(k*(w/2-.43),0,.1,d-.76,.09,.016,chalk,false)
 B(k*(w/2-3.25),0,5.5,4,.087,.014,0x993e49,false)
 ring(...P(k*(w/2-6),0),1.7,.096,.113,chalk)
 if(!small){
  const center=k*(w/2-2.5),angle=a+(k>0?PI:0)
  ring(...P(center,0),6.17,.10,.117,chalk,angle-PI/2,PI)
  ring(...P(center,0),1.16,.074,.116,chalk,angle-PI/2,PI)
  for(let s of [-1,1]){
   B(k*(w/2-1.47),s*6.12,2.13,.093,.108,.012,chalk,false)
   B(k*(w/2-3.248),s*2.005,5.55,.097,.108,.012,chalk,false)
  }
 }
 let end=k*(w/2-.83),[px,pz]=P(end,0)
 let steel=0x2765a0
 post(px,pz,.14,.08,2.12,steel)
 B(end,0,.86,.86,.1,.34,steel)
 let tip=P(end-.78*k,0)
 add(boxG,tip[0],2.65,tip[1],2.18,.23,.26,steel,a,0,-k*.73)
 B(end-k*1.42,0,1.02,.18,3.29,.18,steel)
 B(end-k*1.77,0,.09,1.75,3,1.1,0xbbe0e0)
 for(let s of [-1,1]){
  B(end-k*1.77,s*.845,.14,.058,3,1.1,steel)
  B(end-k*1.83,s*.31,.043,.043,3.13,.43,white)
 }
 for(let y of [3,4.07])B(end-k*1.77,0,.14,1.76,y,.057,steel)
 for(let y of [3.12,3.56])B(end-k*1.83,0,.043,.64,y,.043,white)
 ring(...P(end-k*2.11,0),.3,.06,3.09,0xe74b26)
 for(let i=0;i<8;i++)B(end-k*2.11+.205*co(i*PI/4),.205*si(i*PI/4),.019,.019,2.73,.36,white,false)
 }
 tube(x,z,1.497,.087,.009,0x993e49,true,false)
 B(0,0,.112,d-.92,.098,.014,chalk,false);ring(x,z,1.57,.14,.112,chalk)
}
// Flight 1, 01:09. The pale curved screen breaks the coloured seating.
function presentationCorner(a,b){
 const arc=r=>Array.from({length:27},(_,i)=>{
  const t=a+(b-a)*i/26
  return radial(1,t,typeof r==='function'?r(t):r)
 })
 const wall=t=>standBack(1,t)-.71
 const band=(r,R,base,h,c)=>poly([...arc(r),...arc(R).reverse()],base,h,c)
 band(40.08,40.55,.012,.198,0x9a4449)
 band(40.55,41,.012,.328,0x9f4549)
 band(41,t=>edgeRadius(1,t),0,.46,0xa74649)
 for(let r of [40.11,40.6,41.04])band(r,r+.065,r===40.11?.21:r===40.6?.34:.46,.014,0xe4b499)
 band(wall,t=>edgeRadius(1,t),.41,4.59,0xd8d5c7)
 band(t=>wall(t)-.18,t=>wall(t)+.58,.41,4.76,0xf0ebd9)
 band(t=>wall(t)-.28,t=>wall(t)+.67,5.17,.19,0xfff8dc)
 band(t=>wall(t)-.22,t=>wall(t)+.59,.47,.42,0xc7beb1)
 for(const y of [1.16,1.33,4.57,4.748])band(t=>wall(t)-.26,t=>wall(t)-.171,y,.065,0x987e5c)
 for(const t of [a+.45,a+1,b-1,b-.45]){
  const p=radial(1,t,wall(t)-.236)
  box(...p,.084,.077,1.18,3.59,0x998361,t*PI/180)
 }
 paintedWall({frame,tube,add,ballG,details},a,b,wall)
 segments(arc(wall),(p,q,i)=>{
  const f=frame(p,q)
  f.S(0,0,f.w+.05,.56,0,5.36)
  if(i===1||i===26)f.B(-f.w/2,0,.22,.56,.76,4.47,0xc6baa0)
  if(i%5===1)f.B(-f.w/2,.171,.026,.04,1.36,3.17,0xbebeae)
 })
 // The stand follows the boundary even where the wall straightens.
 for(let t of [a,b]){
  const f=frame(radial(1,t,wall(t)),radial(1,t,edgeRadius(1,t)))
  f.S(0,0,f.w,.34,0,5.22)
 }
 const mid=(a+b)/2,l=local(...radial(1,mid,46.12),mid*PI/180)
 for(let i=0;i<3;i++){
  const w=4.2-i*.56,d=6.76-i*.58,y=.46+.16*i
  l.B(0,0,w,d,y,.16,i===2?0xe5e1db:0xc9c6c2)
  const [x,z]=l.P(0,0)
  steps.push({x,z,a:mid*PI/180,hw:w/2,hd:d/2,y:y+.16})
 }
 for(let j=-1;j<=1;j++){
  const [x,z]=l.P(.61,1.83*j)
  tube(x,z,.228,.94,.39,0x8a9ba3)
  post(x,z,.079,.96,j===0?12.4:10.9,0xd5dfe6)
  add(ballG,x,j===0?13.4:11.9,z,.132,.132,.132,0xc6ac6c)
 }
}
function additionalStands(){
 const paints=[0x9e414b,0x307f73,0xdcae55,0x338ebc], trim=[0xbe645c,0x539881,0xeac77f,0x58abcb]
 const rear=rows*depth
 for(let {s,a,b,aisle,color:k,platform,wallStair} of terracing){
  if(wallStair){southFlight({poly,line,frame,boxG,add},a,b);continue}
  if(platform){presentationCorner(a,b);continue}
  let point=(deg,r)=>radial(s,deg,rowRadius(s,deg,r))
  const n=Math.ceil((b-a)/1.45), div=aisle?2:1
  const arc=r=>Array.from({length:n+1},(_,i)=>point(a+i*(b-a)/n,r))
  if(s===1){
   const trackside=Array.from({length:n+1},(_,i)=>radial(s,a+i*(b-a)/n,40.05))
   poly([...trackside,...arc(0).reverse()],.009,.025,k===2?0x558b88:0x914849)
  }
  for(let j=0;j<rows*div;j++){
   const r=depth*j/div,y=.095+.36*(j+1)/div
   poly([...arc(r),...arc(r+depth/div).reverse()],0,y,aisle?0xb3b8ae:paints[k])
   if(aisle&&s===1)for(let side of [-1,1]){
    // Thin the pale dividing strip, retaining the original walkable risers.
    let u=side<0?a:b,v=u-side*(b-a)*.218
    const tint=paints[side<0?k:([0,1,2,1,3,3,0,0,2,2][Math.round((a-32)/15.074)]??k)]
    poly([point(u,r),point(v,r),point(v,r+depth/div),point(u,r+depth/div)],y,.009,tint)
   }
   segments(arc(r+.043),(p,q)=>line(p,q,.057,y,.016,aisle?0x908f86:trim[k],false))
  }
  segments(arc(rear+.08),(p,q)=>{
   let f=frame(p,q)
   f.B(0,0,f.w+.036,.226,0,2.08,0xeae5d9)
   f.B(0,0,f.w+.07,.115,2.78,.093,0x76908d)
   f.B(0,0,f.w+.06,.075,2.42,.055,0xa7b4b4)
   f.S(0,0,f.w+.02,.19,0,2.88)
   for(let t of [-.5,0])f.B(t*f.w,0,.092,.092,2.06,.74,0x7b8f8b)
  })
  if(aisle){
   let p=point((a+b)/2,-.035), q=point((a+b)/2,rear)
   let f=frame(p,q)
   for(let k=0;k<4;k++)f.B((k/3-.5)*f.w,0,.069,.069,.23+.565*k,.88,0x8c9b9a)
   add(boxG,f.x,1.95,f.z,Math.hypot(f.w,1.69),.085,.085,0x94a7a5,f.a,0,Math.atan2(1.69,f.w))
   f.S(0,0,f.w,.068,0,2.78)
  }
 }
 for(let [x,z,n] of [[31,151,'西看台'],[76,62,'北弯道'],[76,243,'南看台']])label(n,x,3,z,2)
}
function field(){
 const {x,z,half,r:outer,inner}=track
 function stadium(r,y,c){
 box(x,z,2*r,2*half,.001,y,c,0,false)
 for(let side of [-1,1])tube(x,z+side*half,r,.001,y,c,true,false)
 }
 stadium(outer+.86,.024,0x629684)
 stadium(outer,.041,0xa04740);stadium(inner,.055,0x569484)
 for(let i=0;i<=6;i++){
 let r=inner+.06+(outer-inner-.11)*i/6
 for(let s of [-1,1]){
 ring(x,z+s*half,r,.115,.067,0xede2d2,s<0?PI:0,PI)
 box(x+s*(r-.06),z,.115,2*half,.065,.012,0xede2d2,0,false)
 }
 }
 for(let i=0;i<14;i++)box(x,z-52+3.715+i*7.43,57.6,7.43,.059,.015,[0x567e58,0x567e57,0x59805a,0x547c59][i%4],0,false)
 for(let s of [-1,1]){
 const chalkLine=(p,q)=>mark(p,q,.126,.091,turfLine)
 chalkLine([x+s*28.8,z-52],[x+s*28.8,z+52])
 chalkLine([x-28.8,z+52*s],[x+28.8,z+52*s])
 for(let [w,d] of [[19,16],[9,5.5]]){
  chalkLine([x-w,z+s*(52-d)],[x+w,z+s*(52-d)])
  for(let k of [-1,1])chalkLine([x+k*w,z+s*52],[x+k*w,z+s*(52-d)])
 }
 ring(x,z+41*s,9,.086,.129,0x93a486,s>0?PI+.6:.6,PI-1.2)
 tube(x,z+41*s,.201,.111,.016,turfLine)
 for(let k of [-1,1])post(x+3.71*k,z+52*s,.088,.1,2.55,white)
 box(x,z+52*s,7.6,.15,2.58,.15,white)
 for(let k=-9;k<10;k++)box(x+k*.398,z+s*53.53,.037,.037,.07,2.32,white,0,false)
 for(let j=0;j<6;j++)box(x,z+s*53.53,7.3,.036,.25+j*.39,.045,white,0,false)
 }
 ring(x,z,9.1,.106,.14,0x93a486);mark([x-28.8,z],[x+28.8,z],.112,.091,turfLine);tube(x,z,.223,.095,.018,turfLine)
 // Short training goals at the edge of the turf, inside the inner lane.
 for(let s of [-1,1])for(let dz of [-34,-11,11,34]){
  const f=local(x+28.99*s,z+dz,s>0?0:PI)
  for(let v of [-1.49,1.49]){
   post(...f.P(0,v),.051,.08,1.92,0xe7e7df)
   f.B(.45,v,.96,.055,.08,.06,0xe7e7df,false)
   const [gx,gz]=f.P(.45,v)
   add(boxG,gx,1.04,gz,2.102,.038,.052,0xe7e7df,s>0?0:PI,0,-1.131)
  }
  f.B(0,0,.068,3.07,1.97,.074,0xe7e7df)
  for(let j=-5;j<=5;j++){
   const [gx,gz]=f.P(.45,.26*j)
   add(boxG,gx,1.04,gz,2.08,.015,.014,0xc5c8c5,s>0?0:PI,0,-1.131,false)
  }
 }
 // One white finish stripe, lane numerals and staggered starts. Avoid
 // the former ladder of transverse stripes across the whole straight.
 mark([x+inner,198.87],[x+outer,198.87],.143,.081,0xeee5cf)
 const numbers=['bc','abdeg','abcdg','bcfg','acdfg','acdefg']
 const strokes={a:[-.18,.34,.18,.34],g:[-.18,0,.18,0],d:[-.18,-.34,.18,-.34],
  b:[.18,.34,.18,0],c:[.18,0,.18,-.34],f:[-.18,.34,-.18,0],e:[-.18,0,-.18,-.34]}
 for(let i=0;i<6;i++){
  const r=inner+(i+.5)*(outer-inner)/6
  const angle=4.9+i*3.27
  mark(radial(1,angle,r-.69),radial(1,angle,r+.69),.093,.077,0xefe2cd)
  const lens=(u,v)=>[x+r-u,197.89+v]
  for(const seg of numbers[i]){
   const [a,b,c,d]=strokes[seg]
   mark(lens(a,b),lens(c,d),.058,.074,0xf1c459)
  }
 }
 // Second aerial 00:09. The southern row extends into a returning
 // half-court at the clock, over the pale strips between earlier slabs.
 const bank=local(145.24,104.34,-.437)
 poly([[118.1,95.61],[122.46,95.61],[130.51,103.16],[146.11,107.67],[146.21,112.62],[118.05,112.3]],.041,.0137,0x418e81)
 const cornerPts=[[-25.88,-7.63],[-15.63,-7.63],[-15.63,7.67],[-25.43,7.67],[-27.11,1.65]]
 poly(cornerPts.map(p=>bank.P(...p)),.059,.011,0x418e81)
 bank.B(-15.53,0,1.57,15.47,.072,.012,0x984450,false)
 bank.B(-18.95,0,5.38,4.03,.076,.024,0x9c4852,false)
 for(let s of [-1,1]){
  bank.B(-18.95,s*2,5.41,.099,.101,.012,chalk,false)
  bank.B(-20.77,6.57*s,9.16,.1,.082,.018,chalk,false)
 }
 bank.B(-16.24,0,.094,13.18,.098,.015,chalk,false)
 ring(...bank.P(-21.59,0),1.68,.095,.117,chalk)
 ring(...bank.P(-18.25,0),6.17,.109,.117,chalk,PI/2-.437,PI)
 // Connect the red cross-band and its far baseline all the way to the building.
 poly([[118.05,108.45],[121.28,106.84],[123.91,110.95],[121.17,112.68],[118.04,111.28]],.068,.009,0x418e81)
 poly([[127,111.05],[145,111.05],[145,117.65],[127,117.65]],.072,.014,0x94454b)
 for(let j=0;j<3;j++)court(132+j*6.62,76.5+j*13.92,-.437)
 for(let cz of [86,216]){
  const side=cz<151?-1:1
  const start=Math.asin(5.7/(inner-.38))*180/PI
  const zone=Array.from({length:49},(_,i)=>radial(side,start+(180-2*start)*i/48,inner-.32))
  poly(zone,.057,.016,side<0?0x6d999b:0x5d998a)
  if(side<0){northApron();continue}
  box(x,cz,34.6,17.4,.035,.042,0xa0535e,0,false)
  court(x,cz)
  if(side===1){
    for(let s of [-1,1]){
     box(x+s*15.57,cz,1.54,18.34,.077,.012,0x994556,0,false)
     box(x+s*18.22,cz,3.76,4.06,.078,.017,0x964553,0,false)
     for(let h of [-1,1])box(x+s*18.21,cz+h*2.01,3.81,.074,.096,.013,chalk,0,false)
     ring(x+s*20.09,cz,1.63,.099,.106,chalk)
     ring(x+s*17.06,cz,6.08,.096,.107,chalk,s===1?-PI/2:PI/2,PI)
     box(x,cz+s*7.41,32.17,.817,.078,.015,0x944350,0,false)
    }
    line([x-17,cz-8.7],[x-22.9,cz-12.64],1.16,.079,.017,0x9c4652,false)
  }
 }
 additionalStands()
 // Green track runoff, slotted drain and tiled lip of the covered platform.
 box(36.054,151.4,2.13,96.13,.059,.029,0x58b38c,0,false)
 for(const [x,z,len] of [[35.19,119.96,33.65],[35.19,182.22,33.65],[36.883,151,12.26]]){
  box(x,z,.214,len,.088,.006,0x282e2f,0,false)
  for(let i=-len/2;i<len/2;i+=.169)box(x,z+i,.196,.045,.094,.005,0x697475,0,false)
 }
 for(const s of [-1,1]){
  box(34.867,151+s*7.99,.128,5.46,.081,1.23,0xecece9)
  box(34.85,151+s*7.99,.237,5.47,1.31,.027,0xe2ded6)
  box(30.76,151+s*10.72,8.19,.147,1.193,.157,0xe8e8df)
 }
 // Western tribune. Blocks are ordered as seen from the field.
 const wallX=z=>26.14-3.3*(z-56.53)/170.11
 const west=[[wallX(103.4),103.4],[26.72,103.4],[26.72,199.4],[wallX(199.4),199.4]]
 poly(west,0,6.86,0xf6f5e9);obstacle(west,0,7.11);poly(west,6.86,.25,white)
 for(let s of [-1,1]){
  for(let k=0;k<3;k++){
   let zz=151+s*(18.65+11.4*k)
   for(let i=0;i<9;i++){
    let y=.58+i*.448,x=34.41-i*.91
    box(x,zz,.937,11.39,0,y,[0xb44b43,0x348366,0xddac42][k])
    box(x+.401,zz,.14,11.39,y,.039,[0xd26958,0x509978,0xecc773][k],0,false)
    steps.push({x,z:zz,a:0,hw:.47,hd:5.71,y})
    if(i>0&&i%2===0)local(x,zz).S(0,0,.9,11.39,0,y-.29)
   }
   box(34.8,zz,.073,11.34,1.42,.065,0xcad9d8)
   for(let i=0;i<24;i++)box(34.8,zz-5.59+i*.485,.047,.04,.58,.86,white,0,false)
   local(34.8,zz).S(0,0,.1,11.3,0,1.45)
  }
  staircase([35.6,151+s*11.87],[26.55,151+s*11.87],2.06,.08,4.16,23)
  staircase([35.1,151+s*48.53],[26.55,151+s*48.53],2.32,.08,4.16,23)
  for(let x of [26.9,29.9])post(x,151+s*10,.24,1.26,5.61,0xfaf5ea)
 }
 box(30.65,151,8.47,21.6,0,1.31,white)
 steps.push({x:30.65,z:151,a:0,hw:4.27,hd:10.8,y:1.31})
 box(30.84,151,12.6,23.64,6.85,.43,white)
 box(31,151,12.31,23.33,6.75,.11,0xa5abb1)
 for(let j=-60;j<=60;j++)box(31,151+j*.191,12.22,.165,6.673,.079,0xedece1,0,false)
 for(let j=-2;j<=2;j++){
  tube(35.423,151+4.53*j,.145,6.592,.102,0x7e8584)
  tube(35.423,151+4.53*j,.104,6.566,.048,0xfff7de)
 }
 rooms.room(0,0).stop('west-stand','西看台 · 主席台','走下白砖台阶，沿绿色缓冲带到跑道边',33.66,142.31,1.31,.285,{eye:true,tilt:.069})
 box(26.52,151,.1,17.72,1.73,4.55,0xc0d9dc)
 sign([26.59,4.14,151],16,2.6,-PI/2,'珠 海 市 第 二 中 学','#bed9dc','#295e70')
 staircase([36.78,151],[34.78,151],10.46,.08,1.31,8)
 for(let s of [-1,1])staircase([34.6,151+s*10.74],[27,151+s*10.74],1.61,1.31,4.16,18)
 label('田径场',x,2,z);label('篮球场',138,2,85,2)
}
// OSM coordinates in metres, same local frame as map.json.
const byId=id=>layers.find(o=>o.id===id).pts
const roads=[], gardens=[], pond=byId(1209742917)
function segments(pp,cb){
 for(let i=1;i<pp.length;i++)cb(pp[i-1],pp[i],i)
}
function along(p,q,t){return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]}
function path(pp,w=4,c=0xbfbdb3,y=.044,trim=true){
 segments(pp,(p,q)=>{
  roads.push([p,q,w])
  for(let edge of trim?[1,0]:[0]){
   let d=w+edge*.52,h=y-edge*.015,clr=edge?0xe3e0d5:c
   line(p,q,d,h,.012,clr,false)
   for(let pt of [p,q])tube(...pt,d/2,h,.012,clr,false,false)
  }
 })
}
function stepBlock(p,q,width,y,top=0,thickness=y){
 let f=frame(p,q)
 const stone=f.x>267&&f.z>199?0xa9b1b0:f.z<119&&f.x>229?0x969f97:0xe4d5bd
 f.B(0,0,f.w+.032,width,y-thickness,thickness,stone)
 steps.push({x:f.x,z:f.z,a:f.a,hw:f.w/2+.018,hd:width/2,y,lo:top})
}
function staircase(p,q,width,b,h,n){
 const f=frame(p,q)
 roads.push([p,q,width+.6])
 for(let j=0;j<n;j++){
  const y=b+(h-b)*(j+1)/n, u=(j+.5)*f.w/n-f.w/2
  stepBlock(along(p,q,j/n),along(p,q,(j+1)/n),width,y)
  f.B(u-f.w/n*.5+.04,0,.095,width,y,.008,0xb1855b,false)
  if(j%3===0||j===n-1)for(let s of [-1,1])f.B(u,s*(width/2-.09),.065,.065,y,.93,0x627981)
 }
 for(let s of [-1,1]){
  let [x,z]=f.P(0,s*(width/2-.09))
  add(boxG,x,(b+h)*.5+1,z,Math.hypot(f.w,h-b),.084,.09,0x42616c,f.a,0,Math.atan2(h-b,f.w))
 }
}
function landing(p,q,w,y){
 roads.push([p,q,w]);stepBlock(p,q,w,y)
 for(let pt of [p,q])stepBlock([pt[0]-w*.45,pt[1]],[pt[0]+w*.45,pt[1]],w*.92,y)
}
function ramp(f,u,v,len,width,low,high){
 const [x,z]=f.P(u+len/2,v),a=.1363
 const slope=(high-low)/len, angle=Math.atan(slope),mid=(low+high)/2
  add(boxG,x,mid-.085/co(angle),z,Math.hypot(len,high-low),.17,width,0x777d80,a,0,angle)
  // Red brick shoulder on the low-road side. Its joints follow the ramp.
  for(let [side,w,c] of [[-2.08,1.405,0x994f49],[-1.335,.121,0xc8bca8],[-2.748,.14,0xac9684]]){
   const [u1,z1]=f.P(u+len/2,v+side)
   add(boxG,u1,mid+.012,z1,Math.hypot(len,high-low),.025,w,c,a,0,angle,false)
  }
  for(let k=.12;k<len;k+=.298){
   const [u1,z1]=f.P(u+k,v-2.06)
   add(boxG,u1,low+k*slope+.026,z1,.013,.004,1.343,0x673d38,a,0,angle,false)
  }
  for(let j=-1;j<=1;j++){
   const [px,pz]=f.P(u+len/2,v-2.06+j*.335)
   add(boxG,px,mid+.026,pz,Math.hypot(len,high-low),.004,.014,0x674036,a,0,angle,false)
  }
 steps.push({x,z,a,hw:len*.5+.035,hd:width*.5,y:mid,slope})
 for(let i=0;i<Math.ceil(len);i++){
  let step=len/Math.ceil(len)
  let h=low+slope*step*(i+(slope<0?1:0))
  f.B(u+(i+.5)*step,v,step+.016,width,0,Math.max(.02,h-.1),0xaaa498)
 }
 const [xx,zz]=f.P(u+len/2,v+width/2-.22)
 add(boxG,xx,mid+.013,zz,Math.hypot(len,high-low),.02,.086,white,a,0,angle,false)
}
function postSign(x,z,a,name){
 const f=local(x,z,a),timber=0x724836
 f.S(0,0,1.08,.22,0,2.04)
 f.B(0,0,1.08,.21,0,1.28,timber)
 f.B(0,0,1.05,.205,1.52,.38,timber)
 for(let s of [-1,1]){
  f.B(s*.51,0,.109,.24,0,2.16,0x593329)
  let [px,pz]=f.P(0,s*.113)
  sign([px,1.71,pz],.91,.31,a+(s<0?PI:0),name,'#75432d','#ffe0a0')
 }
 for(let y of [1.28,1.9]){
  for(let i=-3;i<=3;i++)f.B(i*.124,0,.04,.08,y,.22,timber)
  f.B(0,0,.96,.088,y+.107,.034,timber)
 }
 f.B(0,0,1.32,.43,2.11,.102,0x503833)
 f.B(0,0,1.17,.35,2.21,.069,0x926048)
}
// At the library end of Shuren Road the two lanes meet around a rounded
// planted divider. The path to the podium goes around it, not over it.
function westBend(f){
 const {P,a}=f
 const start=-.5,end=8.1,mid=4.68,r=2.13
 const arc=(u,v,rad)=>Array.from({length:25},(_,i)=>{
  const angle=i*PI/24
  return [u-rad*si(angle),v-rad*co(angle)]
 })
 // A single level apron joins the street and the foot of the existing ramp.
 const bend=arc(-3.2,4.825,7.65)
 poly([...bend,[.04,12.475],[.04,-2.825]].map(p=>P(...p)),.035,.048,0x696e75)
 const route=arc(-3.2,4.825,4.825).map(p=>P(...p))
 segments(route,(p,q)=>roads.push([p,q,5.65]))
 const nose=radius=>[...arc(start,mid,radius),[end,mid+radius],[end,mid-radius]]
 const height=u=>.43+2.07*Math.max(0,(u-start)/(end-start))
 // The curved end is level; the stone cap and earth rise continuously
 // to the existing retaining wall. Keep the kerb out of both lanes.
 function bed(inset,base,top,col){
  const shape=new T.Shape(nose(r-inset).map(([u,v])=>new T.Vector2(u,-v)))
  const g=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false})
  const pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const y=height(pos.getX(i))
   pos.setZ(i,pos.getZ(i)?y+top:base(y))
  }
  g.computeVertexNormals()
  g.rotateX(-PI/2);g.rotateY(-a);g.translate(f.x,level(f.x,f.z),f.z)
  mergePaint(g,col)
 }
 bed(.045,()=>.02,-.105,0x846b5c)
 bed(0,y=>y-.108,0,0xcebea5)
 bed(.164,y=>y-.01,.016,0x52583a)
 obstacle(nose(r).map(p=>P(...p)),.02,height(end)+.18)
 const edging=arc(start,mid,r+.18).map(p=>P(...p))
 segments(edging,(p,q)=>line(p,q,.083,.084,.006,0xccc6ad,false))
 for(let row=-2;row<=2;row++)for(let j=0;j<16;j++){
  const u=start+j*.61-1.23+(row%2)*.17,v=mid+row*.67
  if(u>end-.22||Math.hypot(Math.min(0,u-start),v-mid)>r-.49)continue
  const [x,z]=P(u,v)
  add(orbG,x,height(u)+.14,z,.51,.29+.07*si(j*4+row),.49,
    [0x496536,0x59783e,0x708848,0x466941][(j+row+4)%4],j*.63)
 }
}
function treeRoad(){
 let f=local(272.3,212.28,.1363),{P,B,S}=f
 westBend(f)
 ramp(f,-3.2,9.65,16.2,5.65,.095,2.42)
 // The upper road stays at the shop level all the way to the dormitory gap.
 ramp(f,13,9.65,58.45,5.65,2.42,2.42)
 for(let [u,w] of [[16.4,16.7],[49.65,43.65]]){
  B(u,5.97,w,1.85,0,2.46,0xc9c3b7)
  B(u,5.97,w+.05,1.95,2.46,.115,0xe2d9c8)
  S(u,5.97,w,1.83,0,3.02)
  for(let j=.37;j<w;j+=.8){
   let [x,z]=P(u-w/2+j,5.97)
   add(ballG,x,2.835,z,.69,.47,.77,pick([0x57794a,0x779544,0x538045]),.136)
  }
 }
 // Curb, planted strip, parking bays and bollards beside the galleries.
 B(1,-4.5,76,2.93,.026,.038,0x767a7d,false)
 B(53,-4.52,28,3.07,.025,.045,0x656c75,false)
 B(15,-5.99,104,.16,.052,.105,white,false)
 for(let j=-35;j<39;j+=5.9)B(j,-4.52,.104,2.87,.065,.01,white,false)
 for(let j=-31;j<-9;j+=3.08){
  let [x,z]=P(j,-.55)
  post(x,z,.232,0,.55,0xbcb7ad)
  tube(x,z,.235,.43,.041,0x646668)
 }
 // Broken centre markings end short of the two junctions.
 for(let j=-23;j<39;j+=5.8)B(j,0,1.67,.119,.082,.012,0xd5b966,false)
 for(let j of [-17,23])arrow(f,j,1.49,j<0)
 for(let j=-33;j<66;j+=2.04){
  if(j>-24&&j<68)continue
  if(j<-6&&j>-14||Math.abs(j-40.6)<2.72||Math.abs(j-65.91)<2.72)continue
  B(j,-10.85,2.09,1.31,.07,.34,0xe5dfd2)
  B(j,-10.85,2.12,1.18,.42,.56,0x578045)
  for(let v of [-.56,.56]){let [x,z]=P(j+v,-10.85);add(ballG,x,1.18,z,.67,.61,.65,0x77a044)}
 }
 // Individually placed shade trees. Maintain a gap at the stair breaks.
 for(const [j,r,h] of [[3.26,2.24,5.64],[8.62,2.52,6.31],[13.39,1.79,5.23],[17.57,2.91,7],[22.52,2.08,6.24],[31.64,3.36,8.13],[37.71,2.03,5.52],[44.2,2.89,7.02],[49.15,3.35,7.71],[54.98,3.18,8.29],[65.75,2.35,6.32]]){
  if(j===37.71||j===49.15||j===54.98)continue
  // Only the first tree is on the incline.
  const atStep=j===3.26,foot=atStep?1.56:2.455
  const v=atStep?6.18:6.05,span=atStep?1.19:1.48
  const [x,z]=P(j,v)
  if(atStep)B(j,v,1.54,1.17,.04,foot-.036,0xc5c9bb)
  B(j,v,1.56,span,foot,.137,0xc5c9bb)
  B(j,v,1.31,span-.16,foot+.137,.027,0x6f724a)
  post(x,z,.146,foot,h+1.44-foot,0x6d5642)
  add(ballG,x,h+.79,z,r,r*1.12,r,0x306247)
  for(let k=0;k<8;k++){
   const a=k*2.4+j
   add(ballG,x+r*.65*co(a),h+.27+.87*si(j*k),z+r*.56*si(a),r*.62,r*(.6+.12*si(a)),r*.606,[0x376849,0x426f46,0x4b774d,0x385f3e][k%4],a)
  }
 }
 postSign(...P(-10.91,3.91),1.707,'树人路')
 // Upper dormitory galleries now follow the actual bridge alignment in aerial.js.
}
function arrow(f,u,v,branch=false,dir=1){
 const c=0xffd169
 f.B(u,v,3.52,.18,.083,.013,c,false)
 for(let s of [-1,1]){
  line(f.P(u+dir*1.75,v),f.P(u+dir*.82,v+s*.46),.16,.082,.016,c,false)
  if(branch)line(f.P(u,v+1.18),f.P(u+s*.35,v+.61),.14,.082,.018,c,false)
 }
 if(branch)f.B(u,v+.5,.16,1.21,.082,.014,c,false)
}
function railing(p,q){
 const f=frame(p,q),n=Math.ceil(f.w/2.6)
 fenceStrip(f,.24,.04,.17,0xebe7db)
 for(let j=0;j<n;j++)f.S(((j+.5)/n-.5)*f.w,0,f.w/n+.02,.18,-.2,1.48)
 for(const y of [.34,1,1.18])fenceStrip(f,.074,y,.067,0x385d65)
 for(let j=0;j<=n*11;j++){
  const u=(j/n/11-.5)*f.w
  if(j%11)f.B(u,0,.038,.038,.37,.65,0x4c7077,false)
  else{
   f.B(u,0,.125,.13,.2,1.076,0x385d65)
   f.B(u,0,.16,.16,1.276,.055,0xb4bfb7)
   f.B(u,0,.19,.19,.21,.13,0x7d9492)
  }
 }
}
function parking(pp){
 const f=frame(pp[0],pp[1])
 poly(pp,.006,.071,0x909da3)
 const slope=.076
 // The long eave faces the rear drive. Drain toward the perimeter.
 for(let i=0;i<8;i++){
  const u=(i-3.5)*4.38,[x,z]=f.P(u,-3.42)
  add(boxG,x,3.23,z,4.38,.112,6.25,i%2?0x5798ac:0x65a4b6,f.a,-slope)
  for(let j=-3;j<4;j++){
   const [px,pz]=f.P(u+.62*j,-3.42)
   add(boxG,px,3.302,pz,.053,.05,6.25,0x98c4cb,f.a,-slope,0,false)
  }
  f.B(u,-5.86,1.78,.18,.08,.13,0x4b5966)
 }
 for(let t of [-1,1]){
  f.B(0,-3.42+3.085*t,35.16,.134,3.04+t*.234,.25,0xe2eaeb)
  f.B(0,-3.42+t*2.58,34.98,.14,2.84+t*.196,.21,0x376479)
 }
 for(let j=-4;j<=4;j++){
  const u=j*4.32,[x,z]=f.P(u,-3.42)
  add(boxG,x,3.095,z,.131,.15,6.18,0xcee2e3,f.a,-slope)
  for(const t of [-1,1]){
   const v=-3.42+t*2.58
   f.B(u,v,.143,.154,.08,2.83+t*.196,0x386679)
   f.B(u,v,.3,.31,.08,.32,0xbdc8c6)
   f.S(u,v,.27,.27,0,3.12)
   for(let k=0;k<3;k++)f.B(u,v,.151,.16,.41+k*.167,.093,0xffcb54)
  }
 }
 f.S(0,-3.42,35.1,6.24,2.78,3.54)
 const [x,z]=f.P(-11,-.234)
 sign([x,3.21,z],2.81,.63,f.a,'停车棚','#265567','#ffffff')
 label('停车棚',220,4.12,67,2)
}
const asphalt=0x656c75,roadYellow=0xffce58
export const gateLink=[[357.2,108.8],[361.52,106.7]]
function hallLane(){
 // A single surface keeps both sloped drives flush with the narrow rear lane.
 poly(hallAsphalt,.065,.017,asphalt)
 segments(hallRoad,(p,q,i)=>roads.push([p,q,i===2?4.36:5.3]))
 const f=local(197,79,-.423)
 rooms.room(0,0).stop('boai-lane','博爱楼与礼堂之间','从立德路沿礼堂侧路下坡，中途右边上小梯去后花园，直走到停车棚',...along(hallRoad[3],hallRoad[2],.16),.095,PI/2-f.a,{eye:true,tilt:.09})
 for(const v of [-19.25,19.86]){
  for(let u=-19;u<18;u+=4.6)f.B(u,v,2.22,.155,.083,.007,roadYellow,false)
 }
 railing(f.P(-19.18,-21.94),f.P(18.54,-21.94))
 for(let i=0;i<39;i++){
  let [px,pz]=f.P(i-18.8,-23.22+.13*si(i))
  add(orbG,px,.33,pz,.84,.51+.13*si(i*1.04),.91,[0x77a44c,0x559056,0x66944e][i%3],f.a)
 }
 const [x,z]=f.P(-18,-21.85)
 sign([x,.754,z],2.17,.47,f.a,'立身路  →','#2c5f62','#fbf5d8')
 label('礼堂侧路',188,1.8,62.78,2)
 const road=frame([236.97,93.8],gateLink[0])
 // The polygon at the gate forms the apron. Avoid a round path end outside it.
 roads.push([...gateLink,5.1])
 for(let k of [-1,1])road.B(0,2.84*k,road.w,.087,.071,.012,0xf9f3de,false)
 for(let i=-58;i<58;i+=5)road.B(i,0,2.1,.12,.072,.014,0xf9c451,false)
 for(let i=-2;i<=2;i++)road.B(55,i*.93,2.16,.45,.086,.009,0xfff9eb,false)
}
function sideGate(p,q){
 const g=frame(q,p)
 poly([g.P(-4.15,.16),g.P(4.15,.16),g.P(3.56,4.86),g.P(2.62,6.21),g.P(-2.84,5.37),g.P(-5.48,3.33)],.03,.044,asphalt)
 g.B(0,.96,7.38,.51,.075,.018,0xc0bcb2)
 for(let k of [-1,1]){
  g.B(k*4.04,.51,.92,1.02,0,3.24,0xece5cd)
  g.B(k*4.04,.51,1.02,1.1,3.24,.2,0x506575)
  g.B(k*4.04,.51,.98,1.1,0,.48,0x606e73)
  g.B(k*4.04,1.034,.44,.05,.78,2.1,0xc69b60)
  g.B(k*5.11,.28,1.39,.46,0,1.49,0xe1d9c4)
  g.B(k*5.11,.28,1.42,.49,1.49,.13,0x527486)
  g.S(k*4.65,.53,2.21,1.06,0,3.43)
  g.B(k*1.81,.49,3.55,.23,.16,.26,0x43616c)
  for(let y of [.6,1.64,1.87])g.B(k*1.81,.49,3.54,.125,y,.09,0x41606e)
  for(let j=0;j<17;j++)g.B(k*(.105+.211*j),.49,.06,.076,.41,1.61,0x6a858b)
  g.B(k*.087,.49,.146,.18,.17,1.87,0x355260)
 }
 g.S(0,.49,7.18,.23,0,2.04)
 g.B(0,1.77,6.52,.126,.075,.012,0xf1f0df,false)
 for(let u of [-3,3]){
  g.B(u,1.75,.192,.192,.08,.81,0x445762)
  g.B(u,1.75,.204,.204,.65,.092,0xf2c554)
  g.S(u,1.75,.21,.21,0,.89)
 }
 const [x,z]=g.P(0,.651)
 sign([x,1.39,z],3.4,.56,g.a,'珠海市第二中学','#22526a','#ffebc1')
 label('立身路侧门',g.x,3.7,g.z)
}
// Raised island on the slope. Both carriageways, curbs and soil share
// terrain cuts. Use short solids so the collision follows the grade too.
function islandRoad(p,q){
 const f=frame(p,q)
 path([p,q],8.85,0x646c73,.056,false)
 const capsule=r=>[-1,1].flatMap(s=>Array.from({length:13},(_,j)=>{
  const a=(j-6)*PI/12
  return f.P(.4+s*(9+r*co(a)),s*r*si(a))
 }))
 poly(capsule(.91),.067,.168,0xd3d4cd)
 poly(capsule(.775),.085,.169,0x635949)
 for(let j=0;j<31;j++){
  const u=-8.9+j*.62
  f.S(u,0,.64,1.56,-.06,.97)
  for(let s of [-1,1]){
   const [x,z]=f.P(u,s*.314)
   add(ballG,x,.49+.049*si(j*2.4),z,.53,.369,.431,[0x45723c,0x668943,0x72924a,0x53803a][(j+s+1)%4],f.a)
   if((j+1)%7===0)add(orbG,x,.826,z,.194,.084,.16,0xd68879)
  }
 }
 for(let s of [-1,1]){
  f.B(1.54,s*4.18,f.w-3.31,.104,.078,.012,0xe1ded1,false)
  f.B(.4,s*1.13,18.9,.096,.079,.013,0xf7dc86,false)
  arrow(f,s*3.72,s*2.68,false,s)
 }
}
function walks(){
 hallLane()
 for(let {id,kind,pts:pp,area} of layers){
  if(kind==='road'){
   // The source lines continue outside the school at three points.
   let r=id===1209543728?courtyardLine(pp):pp.slice()
   if(id===512688588)r=[...pp.slice(0,4),[152.1,44.7]]
   if(id===899711853)r=pp.slice(2)
   if(id===1215058081)r=[...pp.slice(0,-1),[253.8,288.4]]
   let w=id===512688588?9.1:id===1209543716?5.5:id===899711853?6.4:id===1209543728?6.1:4.6
   path(r,w,asphalt,.055,false)
   segments(r,(p,q)=>{
    if(id===899711853&&q===r.at(-1)){islandRoad(q,p);return}
    const f=frame(p,q)
    if((id===512688588||id===899711853||id===1209543728&&p[0]<236)&&!(id===1209543728&&p[0]>218&&p[0]<234&&p[1]>182)){
     if(id!==512688588)for(let j=1.65;j<f.w;j+=4.6)f.B(j-f.w/2,0,Math.min(2.22,f.w-j),.155,.076,.014,roadYellow,false)
     for(let s of [-1,1])f.B(0,s*(w/2-.24),f.w+.06,.095,.068,.005,0xe6e2cf,false)
    }
   })
  }else if(kind==='park'&&area){
   if(id===1215058091)pp=libraryGarden(pp)
   gardens.push(pp)
   poly(pp,.003,.012,0x86b36a)
   edges(pp,(p,q)=>line(p,q,.21,.012,.041,0xd7d2c1,false))
  }else if(kind==='lower'){
   path(pp,3.25,0xb7b5ab)
   let f=frame(...pp)
   for(let s of [-1,1]){f.B(0,1.32*s,4,.12,floors[0]-.35-grade(...f.P(0,1.32*s)),.07,0xffe8b6);f.B(0,1.49*s,5,.095,.06,.015,0xf9f2d3,false)}
  }else if(kind==='walk'){
   if(id===1215058055||id===1215058082)continue
   if(id===1215058060)pp=[pp[0],[106.62,75.82]]
   if(id===1215058087)segments(pp,(p,q)=>{roads.push([p,q,2.72]);stepBlock(p,q,2.72,2.42)})
   if(id===1215058089)segments(pp,(p,q)=>landing(p,q,2.72,2.42))
   else path(pp,([1215058064,1215058065,1215058066,1215058072,1215058074].includes(id)?3.16:2.46))
  }else if(kind==='lot'){
   parking(hallParking)
  }
 }
 // Skip the mapped stair 1215058086. West access is the bend in treeRoad;
 // the separate eastern switchback is in dorm-slope.js.
 // Supplement unmapped court access and the perimeter paths from the school plan.
 for(let r of [[[159,108],[178,109]],[[164,74],[166,92],[158,100],[155,108],[130,106],[118,106],[118,111],[118,194],[118,199.4],[120.57,203.76],[123.2,205.14],[150.98,205.14],[151.52,202.38],[151.52,164],[151,118],[159,108]],[entrance.P(-9.3,7.02),entrance.P(-53.58,7.02),entrance.P(-53.58,-2.39)],[[244,134],[230,131]],[[354,186],[350,220],[347,251]],[[351,221],[390,225]],[[348,246],[391,248]],[[262,237],[267,255],[295,262],[304,250],[349,256]],[[215,182],[225,168],[238,169]],[[170,127],[164,126],[157,118]]])path(r,2.82,0xc1bfb2,.045)
 path(gymPath.slice(4,-1),2.42,0x737a80,.069,false)
 path(gymPath.slice(-2),2.12,0x737a80,.069,false)
 // The low apron ends at the rising ground beside the classroom wing.
 // Drape the approaches so they meet the upper paths and the east road.
 const approach=local(296.82,194.015,.137)
 for(const side of [-1,1]){
  const at=(u,v)=>approach.P(side*u,v)
  const feeder=side<0?[at(45.7,-10.61),at(52,-10.61),at(57.28,-12.26),[238.36,168.95]]:[at(45.7,-10.61),at(57.4,-10.61)]
  path(feeder,6.25,0x787f83,.071,false)
  for(const u of [46.59,51.28])approach.B(side*u,-10.61,2.14,.105,.087,.01,0xe8debf,false)
 }
 // Gate crossing
 let entry=local(158.85,59.85,-.423)
 for(let i=-5;i<=5;i++)entry.B(i*.756,0,.38,3.36,.074,.012,0xfdf4dd,false)
 for(let [x,z,a,name] of [[173,90,-.423,'立德路'],[278,101,.131,'立身路'],[281,139,.14,'立言路'],[276,174,.14,'立功路'],[285,214,.135,'树人路']]){
  label(name,x,1.35,z,2)
 }
 for(let args of [[163.3,82,-.423,'立德路'],[252,99.6,1.7,'立身路'],[248,132.36,1.71,'立言路'],[244,167.45,1.71,'立功路']])postSign(...args)
 treeRoad()
 let main=frame([156.16,53.87],[189.7,128.66])
 for(let j=-29;j<40;j+=4.38)main.B(j,0,2.21,.18,.076,.014,roadYellow,false)
 for(let s of [-1,1]){
  // Leave the two auditorium driveways open all the way to the street.
  const spans=s<0?[[-32,-23.36],[-17.87,15.75],[21.41,38]]:[[-32,38]]
  for(const [l,r] of spans){
   main.B((l+r)/2,s*5.73,r-l,2.24,.021,.054,0xd6ccc1,false)
   main.B((l+r)/2,s*4.68,r-l,.27,.037,.121,0xfff5da,false)
   for(let j=l+.6;j<r;j+=1.66)main.B(j,s*5.74,.032,2.04,.076,.01,0xa59c9a,false)
  }
  for(let j=-28;j<34;j+=9.9){
   main.B(j,s*4.31,.78,.34,.07,.016,0x364448,false)
   for(let i=-3;i<=3;i++)main.B(j+i*.1,s*4.31,.035,.34,.088,.01,0x889395,false)
  }
 }
 arrow(main,16,2.02,true)
 arrow(main,20,-1.96,false,-1)
 for(let k=0;k<22;k++)main.B(27.65,(k-10.5)*.398,.39,.393,.069,.062,k%2?0x33373a:0xe5a247,false)
 avenueDetails({local,boxG,add,orbG,roundG,sign,tube,rooms},main)
 for(let [x,z,a,name] of [[299.96,142.12,.14,'立言路'],[294.98,177.16,.14,'立功路']]){
  let f=local(x,z,a)
  for(let u of [-3.24,3.24]){
   const height=floors[0]+.25
   f.B(u,0,.32,5.35,height-.47-grade(...f.P(u,0)),.94,0xf5bf37)
   let [px,pz]=f.P(u+Math.sign(u)*.18,0)
   sign([px,height-grade(px,pz),pz],3.87,.76,a+(u>0?-PI/2:PI/2),name,'#f5bf37','#3a4541')
  }
 }
}
function bridges(){
 // Columns and barriers are separate from floor slabs so that walkers can also pass underneath.
 const h=4.12
 for(let {pts,id} of layers.filter(t=>t.kind==='bridge'&&t.id===1209543734)){
  segments(northLink,(p,q,k)=>{
   let f=frame(p,q),width=2.76
   roads.push([p,q,width+.7])
   stepBlock(p,q,width,h,2.75,.32);f.S(0,0,f.w,width,h-.32,h-.02)
   for(let [x,z] of [p,q]){
    stepBlock([x-1.31,z],[x+1.31,z],2.62,h,2.75,.32)
   }
   for(let side of [-1,1]){
    const offset=side*1.31, margin=1.35
    if(f.w>3.3){
     f.B(0,offset,f.w-2*margin,.13,h,.38,white)
     f.B(0,offset,f.w-2*margin,.105,h+1,.108,0x3e737e)
     f.S(0,offset,f.w-2*margin,.1,h,h+1.05)
     let cnt=Math.ceil((f.w-margin*2)/1.5)
     for(let a=0;a<=cnt;a++)f.B((a/cnt-.5)*(f.w-margin*2),offset,.08,.08,h+.32,.7,0x60858a)
    }
    f.B(0,side*1.36,f.w,.12,h-.33,.31,0xf5c754)
   }
   if(f.w>6){
    for(let t of [-1,1]){
     let pos=f.P(t*(f.w/2-1.04),1.03)
     post(...pos,.205,0,h-.3,white)
    }
   }
  })
 }
 // V01 01:16 and V02 01:32–01:49. The dormitory link already has
 // its own blue galleries. There is no second yellow approach, freestanding
 // stair, stair collider or floating landing across the two intersections.
 label('空中连廊',357,5.7,229,2)
}

function pondBridge(){
 // V02 at 00:16 shows two bridges. Cut the water barrier and the coping
 // independently to avoid creating a new wall across either bridge mouth.
 let banks=[pond], coping=pond.map((p,i)=>[p,pond[(i+1)%pond.length]])
 for(const pair of [crossing,northBridge]){
  const f=frame(...pair)
  const v=p=>-(p[0]-f.x)*si(f.a)+(p[1]-f.z)*co(f.a)
  function trim(points,closed,side){
   const out=[]
   const add=(p,q)=>{
    const a=side*v(p)-1.94,b=side*v(q)-1.94
    if(a>=0)out.push(p)
    if(a*b<0)out.push(along(p,q,a/(a-b)))
    if(!closed&&b>=0)out.push(q)
   }
   if(closed)edges(points,add);else add(...points)
   return out
  }
  banks=banks.flatMap(b=>[-1,1].map(s=>trim(b,true,s))).filter(b=>b.length>2)
  coping=coping.flatMap(b=>[-1,1].map(s=>trim(b,false,s))).filter(b=>b.length===2)
  stoneDeck(pair)
 }
 for(const bank of banks)obstacle(bank,-.5,2.3)
 for(const [p,q] of coping){
  line(p,q,.327,.013,.276,0x81897c)
  line(p,q,.386,.289,.083,0xbfc6bd)
 }
}
function stoneDeck(pair){
 const f=frame(...pair),{B,S,P}=f
 const height=.47,half=3.43,edge=1.92
 B(0,0,half*2,4.18,.23,.196,0xb6b3a7)
 for(let i=0;i<10;i++){
  const pitch=half/5
  B((i-4.5)*pitch,0,pitch-.014,4.12,.41,.06,i%2?0xe0dacc:0xdad6c9,false)
 }
 steps.push({x:f.x,z:f.z,a:f.a,hw:half+.01,hd:2.07,y:height})
 for(let s of [-1,1]){
  const len=f.w/2-half,u=s*(half+len*.5),slope=s*(.095-height)/len
  let [x,z]=P(u,0)
  add(boxG,x,(.095+height)/2-.081,z,Math.hypot(len,height-.095),.16,4.13,0xddd8cb,f.a,0,Math.atan(slope))
  steps.push({x,z,a:f.a,hw:len/2+.02,hd:2.07,y:(height+.095)/2,slope})
  B(s*3,0,.46,4,.05,.29,0xaaa798)
  B(0,s*edge,7.21,.265,height,.137,0xbabcb4)
  B(0,s*edge,7.21,.19,1.336,.14,0xdadbd4)
  S(0,s*edge,7.38,.252,0,1.67)
  for(let j=0;j<=5;j++){
   let u=(j-2.5)*1.416
   B(u,s*edge,.265,.286,.453,1.13,0xc5c9c2)
   B(u,s*edge,.316,.323,1.573,.097,0xe2e1d6)
   B(u,s*edge,.229,.228,1.67,.079,0xd9dace)
   if(j===5)continue
   B(u+.708,s*edge,1.25,.118,.648,.087,0xd3d5cc)
   for(let k of [.39,.708,1.026])B(u+k,s*edge,.064,.094,.72,.644,0xc9cec8)
  }
 }
 roads.push([...pair,4.2])
 if(pair===northBridge){
  path(corner,3.44,0xd5d0c4,.067)
  label('池北步桥',f.x,2.42,f.z,2)
  return
 }
 // The pale splayed threshold continues into the darker arcade. Leave
 // the ramp-height calculation and clear width of both bridges intact.
 poly([[167.46,149.21],[171.65,148.55],[175.96,152.88],[176.37,156.31],[174.18,158.21],[171.52,160.29],[165.65,156.41]],.045,.031,0x959da4)
 for(let s of [-1,1]){
  const u=s*f.w/2
  poly([P(u,-2.09),P(u,2.09),P(u+s*2.49,2.96),P(u+s*2.49,-2.97)],.063,.029,0xb1b9b9)
  for(let k=0;k<4;k++)B(u+s*(.2+k*.62),0,.046,4.14+.39*k,.092,.009,0xdce0d7,false)
 }
 path(passage,4.12,0xa8b2b8,.071)
 path(covered,3.18,0xc1c6be,.054)
 path(openCourt,3.09,0xc1c6be,.054)
 // Tile edge inlay continues into the arcade; a small sign identifies the fork.
 segments(passage,(p,q)=>{
  let t=frame(p,q)
  for(let s of [-1,1])t.B(0,1.72*s,t.w-.94,.11,.083,.01,0x829997,false)
  for(let i=.65;i<t.w-.3;i+=.85)t.B(i-t.w/2,0,.02,3.3,.083,.007,0xb8b6af,false)
 })
 sign([167.175,2.99,154.33],3.32,.6,-PI/2,'篮球场  ↑','#27665f','#fffaea')
 box(167.09,154.33,.15,3.42,2.627,.695,0x1e514f)
 for(let i of [-1,1])box(167.08,154.33+i*1.38,.049,.046,3.31,.415,0x46555a)
 label('池南步桥',f.x,2.42,f.z,2)
}
// Continuous clipped beds with a separate coping and varying foliage.
function trimmed(pts,w,h,base=.075){
 segments(pts,(p,q,i)=>{
  const f=frame(p,q),n=Math.ceil(f.w/.48)
  f.B(0,0,f.w+.08,w+.21,base,.18,0xb1afa3)
  f.B(0,0,f.w+.08,w,base+.18,h*.72,0x335a36)
  for(let j=0;j<n;j++){
   let a=i*1.91+j
   const [x,z]=f.P(f.w*((j+.5)/n-.5),.048*co(a))
   add(ballG,x,base+h*.82+.061*si(a*1.7),z,.416,.24+.09*h,w*.57,[0x406d39,0x507946,0x375d32,0x617f3c][(j+i)%4],f.a,0,0,false)
  }
 })
}
function stepping(pts,gap=.78,b=.07,h=.065){
 const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>new V(x,0,z)))
 const n=Math.round(curve.getLength()/gap)
 for(let j=0;j<=n;j++){
  const t=j/n,p=curve.getPointAt(t),v=curve.getTangentAt(t)
  box(p.x,p.z,gap*.66,1.13+.11*co(j*8),b,h,[0xc7c7ba,0xaebab7,0xb2b6ae][j%3],Math.atan2(v.z,v.x)+.065*si(j),false)
 }
}
function plaza(){
 const wing=local(...centered(blocks.find(b=>b.id==='J2').footprint),.137)
 poly(gardenLawn,.003,.011,0x6a9053)
 northGarden({add,ballG,orbG,local,rooms,stepping,tube,obstacle,treeShadows},wing)
 // The two nested arcs are independent of the pool and of the circular road.
 const cx=194.93,cz=139.29,stone=0xe4d6c0
 poly(byId(1209742915),.008,.014,0xcbc6bd)
 // Fan of slate panels, inset arcs and square-headed lamp posts at the
 // transition from the curved steps to the circular drive (01 00:10).
 const radialPoint=(t,r)=>[201.2+r*co(t),135.3+r*si(t)]
 // 01 00:01.5. The kerb meets the foot of the stairs before it sweeps
 // away from the observatory. Leave the measured centre island untouched.
 const kerb=(i,r)=>radialPoint(-1.176+.095*i,r)
 for(let i=-1;i<21;i++){
  const p=kerb(i,18.36),q=kerb(i+1,18.36)
  const mid=([x,z])=>{const a=Math.atan2(z-cz,x-cx);return [cx+13.3*co(a),cz+13.3*si(a)]}
  poly([p,q,mid(q),mid(p)],.043,.034,0x666e78)
  poly([p,q,kerb(i+1,18.8),kerb(i,18.8)],.043,.064,0xb8b1a4)
  line(p,q,.147,.087,.047,0xe0ddd5,false)
  line(kerb(i,18.03),kerb(i+1,18.03),.078,.079,.007,0xece8d8,false)
  if(i%5===1)line(kerb(i,18.3),kerb(i+.39,18.3),.204,.129,.018,0x3a4648,false)
 }
 trimmed([[208.53,117.21],[207.21,114.12],[206.87,110.89],[208.03,107.35]],1.02,.71)
 trimmed([[215.26,148.46],[217.23,151.08],[217.71,153.92],[219.43,155.82],[222.16,157.09]],1.08,.73)
 // Tangent returns blend the new arc into the two approaches.
 for(let side of [-1,1]){
  const t=side===1?21:-1
  const end=kerb(t,18.36), theta=Math.atan2(end[1]-cz,end[0]-cx)
  const target=side===1?[207.34,159.13]:[193.28,121.75]
  const bend=side===1?[211.75,149.63]:[203.03,114.02]
  const ctrl=side===1?[213.05,153.81]:[197.12,118.05]
  const curve=new T.CubicBezierCurve(new T.Vector2(...end),new T.Vector2(...bend),new T.Vector2(...ctrl),new T.Vector2(...target))
  const far=side===1?1.09:-1.91
  const outer=curve.getPoints(18).map(p=>p.toArray())
  const mid=i=>{let a=theta+(far-theta)*i/18;return [cx+13.27*co(a),cz+13.27*si(a)]}
  segments(outer,(p,q,j)=>{
   poly([p,q,mid(j),mid(j-1)],.045,.034,0x666e78)
   line(p,q,.218,.066,.063,0xd9d6c8,false)
  })
 }
 trimmed([[215.8,149.62],[215.18,151.33],[216.3,153.99],[219.15,156.29],[223,158.43]],.97,.88)
 trimmed([[217.32,156.36],[220.19,158.43],[223.89,159.86]],1.33,.61)
 // Granite inlay inside the lane. Fit the arch to the outer kerb and
 // the unmodified statue, with a gradual taper back to the original ring.
 const returnPt=(t,r)=>[cx+co(t)*r,cz+si(t)*r]
 const sweep=t=>9.37+7.32*Math.pow(Math.sin(Math.PI*t),1.72)
 for(let j=0;j<48;j++){
  const a=j/48,b=(j+1)/48,lo=-1.97+3.17*a,hi=-1.97+3.17*b
  const A=returnPt(lo,sweep(a)),B=returnPt(hi,sweep(b))
  poly([returnPt(lo,9.18),returnPt(hi,9.18),B,A],.078,.014,j%3?0xb2b1ad:0xb6b7b4)
  line(A,B,.19,.093,.025,0xdedcd3,false)
  if(sweep(a)>10)line(returnPt(lo,9.38),A,.038,.093,.007,0x848684,false)
  if(sweep(a)>11)line(returnPt(lo,sweep(a)-.41),returnPt(hi,sweep(b)-.41),.069,.093,.009,0x737d7f,false)
 }
 for(let a of [-.799,.006]){
  const g=local(...returnPt(a,sweep((a+1.97)/3.17)+3.84),a+PI/2)
  g.B(0,0,2.21,.17,.081,.009,0xf1ede0,false)
  poly([g.P(1.76,0),g.P(.68,-.54),g.P(.95,0),g.P(.68,.54)],.082,.012,0xedeae0)
 }
 for(let i=0;i<20;i++){
  const a=-1.176+i*.095,b=a+.095
  for(let [r,R,c] of [[18.77,19.09,0xd2d4d0],[19.09,21.97,i%2?0x929ba5:0x87939f],[21.97,22.63,0xc6c7bf]]){
   poly([radialPoint(a,r),radialPoint(b,r),radialPoint(b,R),radialPoint(a,R)],.024,.027,c)
  }
  line(radialPoint(a,18.74),radialPoint(a,22.68),.29,.052,.019,0xe2e3dd,false)
 }
 for(let t of [-1.081,-.61,.183,.644]){
  const [x,z]=radialPoint(t,19.27)
  const {B}=local(x,z,t)
  B(0,0,.62,.62,.055,.84,0xd3d4d3)
  B(0,0,.374,.374,.88,4.88,edgeWhite)
  B(0,0,1.52,1.52,5.76,.116,0xa2acb1)
  for(let s of [-1,1]){
   B(0,s*.73,1.54,.11,5.87,.27,edgeWhite)
   B(s*.73,0,.11,1.54,5.87,.27,edgeWhite)
   B(s*.33,0,.44,1.12,5.86,.23,0x5c6b73)
  }
  local(x,z).S(0,0,.61,.61,0,6.11)
 }
 for(let [x,z] of [[178.65,131.06],[181.97,145.88],[188.87,154.07]]){
  const {B,S}=local(x,z,.44)
  B(0,0,.47,.47,.12,4.95,edgeWhite)
  B(0,0,1.39,1.39,5.05,.32,edgeWhite)
  for(let s of [-1,1])B(s*.29,0,.39,1.14,5.37,.09,0x546874)
  S(0,0,.53,.53,0,5.4)
 }

 tube(cx,cz,15.6,.002,.021,0xc5c9c3,true,false)
 ring(cx,cz,14.24,.11,.072,0xeae9d8,-1.65,2.51)
 ring(cx,cz,14.24,.11,.072,0xeae9d8,1.45,2.48)
 const island=byId(1209742916)
 poly(island,.014,.081,0xeae3d5)
 edges(island,(p,q)=>line(p,q,.19,.077,.023,0xfbf3df,false))
 for(let i=0;i<24;i++){
  let a=i*TAU/24
  box(cx+6.07*co(a),cz+6.07*si(a),5.78,.064,.096,.009,0xc6af97,a,false)
 }
 for(let r of [4.6,6.85,8.66,8.97])ring(cx,cz,r,r===8.66?.61:.091,.106,0xd6a895)
 // Stone scholar, robe, beard, folded sleeves and headdress facing the north approach.
 tube(cx,cz,3.82,.072,.31,0xe9e2d3,true)
 tube(cx,cz,3.53,.38,.14,0x799449,true)
 obstacle(Array.from({length:24},(_,i)=>[cx+3.84*co(i*PI/12),cz+3.84*si(i*PI/12)]),0,1.8)
 for(let i=0;i<46;i++){
  let a=i/46*TAU
  let x=cx+3.17*co(a),z=cz+3.17*si(a)
  add(ballG,x,.61,z,.52,.36,.52,i%3?0x77a449:0x92b04d)
  add(orbG,x,.908,z,.21,.2,.19,i%4?0xe37873:0xffca6b)
 }
 let stat=local(cx,cz,PI-.423),marble=0xfff7e4
 stat.B(0,0,2.55,2.55,.5,.36,0xc3baa8);stat.B(0,0,2.1,2.1,.86,.87,0xe3decb)
 stat.B(0,0,2.26,2.26,1.73,.2,0xf4f4e9)
 function form(u,v,y,w,h,d,rx=0,rz=0,c=marble,g=ballG){
  let [x,z]=stat.P(u,v)
  add(g,x,y,z,w,h,d,c,PI-.423,rx,rz)
 }
 form(0,0,3.46,1.08,3.28,.89,0,0,marble,new T.CylinderGeometry(.62,1.02,1,16))
 for(let i=-2;i<=2;i++)form(i*.29,.59,2.91,.115,1.11,.12,-.14,i*.035)
 form(0,.04,4.58,.87,.84,.62)
 form(0,.14,5.6,.47,.61,.48,.12)
 form(0,.61,5.57,.084,.153,.098)
 form(0,.55,5.15,.31,.55,.23,-.25)
 form(0,.012,6.04,.485,.14,.5);form(0,-.09,6.24,.26,.21,.28)
 for(let s of [-1,1]){
  form(s*.785,.25,4.23,.39,.88,.44,-.37,s*.16)
  form(s*.48,.67,4.39,.38,.71,.45,.18,s*.97)
  form(s*.135,.88,4.67,.22,.17,.21)
  form(s*.44,.1,5.55,.1,.15,.12)
 }
 let [sx,sz]=stat.P(0,1.064)
 sign([sx,1.397,sz],1.62,.58,PI-.423,'孔  子',null,'#a52b20')
 ;[sx,sz]=stat.P(0,1.285)
 sign([sx,.686,sz],1.75,.312,PI-.423,'孔 子 德 广 场','#46382e','#fff3cd')
 for(let i=0;i<140;i++){
  let a=i*TAU/140
  box(cx+3.84*co(a),cz+3.84*si(a),.087,.103,.1,.464,0xfffbf0,a)
  let r=2.17+rand()*.84
  add(orbG,cx+r*co(a),.786+rand()*.158,cz+r*si(a),.218,.207,.216,pick([0xab2632,0xc63834,0xef5c48,0x639535]))
 }
 for(let j of [-1,1]){
  form(j*.191,.556,5.67,.144,.043,.063,0,-j*.21,0xaea99a)
  form(j*.176,.535,5.598,.085,.029,.059,0,.02,0x978f83)
  form(j*.145,.701,5.34,.088,.24,.103,0,j*.868)
  form(j*.645,.739,3.782,.26,.88,.218,.042,j*.216)
  for(let k=0;k<3;k++){
   let [x,z]=stat.P(j*(3.98+.422*k),1.47-k*1.43)
   tube(x,z,.41,.1,.647,0xb36342);tube(x,z,.468,.64,.164,0xcd8161)
   tube(x,z,.074,.78,1.06,0x7e683e)
   for(let i=0;i<11;i++){
    let a=i*2.4
    add(orbG,x+.555*co(a),1.78+si(i)*.345,z+.555*si(a),.92,.113,.247,pick([0x548132,0x76a646,0x97b354]),a,0,.28*si(i))
   }
  }
 }
 label('孔子德广场',cx,7.5,cz,0)
 // Raised coping, green water, rockery and planting along the actual pond polygon.
 poly(pond,.022,.086,0x335e45)
 pondBridge()
 for(let i=0;i<178;i++){
  let x=171+rand()*23,z=117+rand()*45
  if(!inside(x,z,pond)||pond.some((p,j)=>Math.hypot(...distEdge(x,z,p,pond[(j+1)%pond.length]))<.48))continue
  box(x,z,.15+rand()*.65,.038+rand()*.047,.11,.011,pick([0x74b9ad,0xa6d3bf,0x63b6a9]),-.3,false)
  if(i%4===0){
   tube(x,z,.18,.113,.02,0x90b453,false,false)
   tube(x+.14,z+.17,.11,.114,.022,0x87ac58,false,false)
   if(i%3===0)add(orbG,x,.195,z,.083,.13,.1,0xffbba8)
  }else if(i%7===0)add(orbG,x,.129,z,.24,.026,.067,0xff9848,rand()*PI)
 }
 for(let [x,z] of [[174.56,135.4],[175.6,145],[187.95,157.23]]){
  for(let j=0;j<11;j++){
   let u=x+rand()*1.9-1,v=z+rand()*3.8-1.9
   let h=.63+rand()*1.5
   if(!inside(u,v,pond)||Math.hypot(...distEdge(u,v,...northBridge))<3)continue
   for(let k=0;k<h*2;k++)add(orbG,u+.33*si(k*3),.22+.49*k,v,1-k*.089,.56,.9-k*.079,pick([0x676b66,0x828476,0x5b665e,0xa7a697]),rand()*PI,.19,rand()*.47)
   if(j%2===0)add(ballG,u,.46+h,v,.76,.52,.73,0x57814e)
  }
 }
 let plaque=local(176,135,-PI/2)
 plaque.B(0,0,2.36,.56,.46,1.22,0x94998c)
 sign([176.31,1.07,135],2.25,.92,-PI/2,'望 月 池',null,'#af212c')
 label('望月池',175,2.9,136,2)
 for(let i=0;i<pond.length;i++){
  if(i<16)continue
  let p=pond[i],q=pond[(i+1)%pond.length],f=frame(p,q)
  for(let j=0;j<f.w;j+=.69){
   let [x,z]=f.P(j-f.w/2,.74)
   if(inside(x,z,pond))[x,z]=f.P(j-f.w/2,-.74)
   if(Math.min(Math.hypot(...distEdge(x,z,...crossing)),Math.hypot(...distEdge(x,z,...northBridge)))<2.8)continue
   add(ballG,x,.54,z,.64,.55,.56,pick([0x608543,0x567844,0x84a045]))
   if(j%2<1)add(orbG,x,.98,z,.24,.18,.26,0xd77869)
  }
 }
}
// The court beside the gym widens as the avenue bends away.
// Paving is draped with the same slope as the road.
const dormSpine=frame([359.42,209.79],[353.39,255.72])
const dormTrees=[[7.52,6.51],[12.4,7.72],[17.29,7.41]].map(p=>dormSpine.P(...p))
// Stone steps on the campus side of the wooded bend. Use the same absolute
// tread elevations for the mesh and the walker, above the sloping terrain.
function volleyStairs(){
 const [foot,top]=volleySteps,{a,w}=frame(foot,top)
 const f=rooms.room(...foot,a),count=14,run=w/count,width=2.28
 const low=grade(...foot)+.095,high=grade(...top)+.095,rise=(high-low)/count
 for(let j=0;j<count;j++){
  const u=(j+.5)*run,y=low+(j+1)*rise
  f.B(u,0,run+.003,width,y-.34,.34,0xbab6ac)
  f.B(u-run/2+.047,0,.094,width,y+.001,.005,0x787d7b,false)
  for(const side of [-1,1]){
   const v=side*width/2
   f.B(u,v,run+.006,.18,y-.36,.5,0x777e7b)
   if(j%2===0||j===count-1)f.B(u,v,.061,.061,y+.13,.79,0x536260)
  }
 }
 for(const side of [-1,1]){
  const v=side*width/2,[x,z]=f.P(w/2,v)
  add(boxG,x,(low+high+rise)/2+.92,z,Math.hypot(w,high-low),.074,.084,0xb7c4c3,a,0,Math.atan2(high-low,w))
  f.S(w/2,v,w,.17,low-.25,high+1)
 }
 f.B(w+.99,0,1.98,width,high-.13,.13,0xbab6ac)
 f.zone(w+1,(u,v)=>u>=0&&u<w&&Math.abs(v)<width/2?low+(1+Math.floor(u/run))*rise:undefined,()=>'排球馆旁石阶')
 f.stop('volley-steps','排球馆旁石阶','从铺砖广场沿石阶上行，通往图书馆方向的校内道路',-.52,0,grade(...f.P(-.52,0))+.095,PI/2,{eye:true,tilt:.14})
}
function forecourts(){
 const edge=z=>Math.min(207.11,199.17+(z-161.38)*.448)
 const outline=[[198.23,161.38],[edge(161.38),161.38],[edge(179.14),179.14],[207.11,184.31],[198.23,184.31]]
 poly(outline,.016,.015,0xc9b7a3)
 for(let i=0;i<7;i++){
  const z=163.7+3.24*i
  line([198.23,z],[edge(z)-.07,z],.23,.031,.009,0x878784,false)
 }
 for(let i=0;i<3;i++){
  const x=199.11+3.31*i
  line([x,161.53+(x-199.1)/.448],[x,184.29],.21,.031,.01,0x878784,false)
  for(let j=0;j<7;j++){
   const z=163.7+3.24*j
   if(edge(z)>x+.47)tube(x,z,.19,.041,.012,0x586066,false,false)
  }
 }
 // Stop the raised trim at the flight, clear of the tread surfaces.
 edges(outline,(p,q,i)=>{
  if(i===2)q=[207.11,181.93]
  if(i===3)p=[200.93,184.31]
  line(p,q,.14,.034,.042,0xe2dfcf,false)
 })
 trimmed([[202.1,187.85],[204.85,189.56],[207,190.28],[211.75,189.49],[213.87,188.72]],.89,.64)
 // Follow the glass wing, then turn towards the water in short steps.
 trimmed([[194.28,160.41],[191.71,159.47],[188.33,159.36],[185.15,158.24],[182.15,156.63],[180.31,155.84]],1.39,.9,.106)
 trimmed([[185.74,154.67],[188.57,156.23],[191.67,157.09],[194.28,157.68]],.83,.68,.115)
 trimmed([[196.61,157.59],[196.94,159.71],[198.17,161.91]],.68,.63)
 stepping([[196.23,159.64],[195.57,157.83],[194.71,156.86],[193.62,155.49],[192.86,154.38]],.74,.083)
 stepping([[194.39,158.28],[191.31,158.22],[188.2,157.69],[185.44,156.59],[182.38,154.73],[180.98,153.09]],.84,.088)
 for(let j=0;j<2;j++){
  const yz=156.14+j*1.14
  line([197.53,yz],[198.01,yz+.63],.43,.051,.067,0xc5c6c0,false)
 }
 // Clusters of violet flowers lie at the waterline, clear of both bridges.
 for(let [x,z] of [[174.01,143.45],[174.45,145.11],[175.03,147.17],[176.02,148.11],[178.87,154.02],[180,155.06],[182.58,157.1],[184.21,157.83],[175.4,135.6]]){
  for(let j=0;j<11;j++){
   const xx=x+.85*si(2.719*j),zz=z+.62*co(2.719*j)
   if(!inside(xx,zz,pond)||Math.hypot(...distEdge(xx,zz,...crossing))<2.02)continue
   add(ballG,xx,.39,zz,.53,.47,.48,0x4e7959,0,0,0,false)
   add(orbG,xx,.751+.085*co(j),zz,.266,.196,.28,[0x968ad1,0x889edd,0xb1a4cb][j%3],0,0,0,false)
   for(let k=0;k<2;k++)add(orbG,xx+.16*co(j+k),.91+.058*si(k+j),zz+.16*si(j+k),.107,.095,.108,k?0xb8b4e4:0x8b8cca,0,0,0,false)
  }
 }
 // Paved threshold at the library and under the blue dormitory link.
 const lib=blocks.find(b=>b.id==='S8').footprint
 const front=frame(lib[18],lib[1])
 // A recessed forecourt with a clean kerb on the turning lane.
 const apron=[[226.1,212.84],[230.32,207.34],[236.05,207.91],[242.13,209.32],[251.14,210.74],[251.32,212.23],[242.08,215.39],[232.16,222.06],[228.11,222.68]]
 poly(apron,.047,.038,0x727980)
 for(let i=0;i<13;i++)for(let j=0;j<4;j++){
  const u=(i-6)*1.26,v=j*.99+.22
  front.B(u,v,1.239,.972,.074,.022,j===3||i===1||i===11?0x8997a1:0x9fa8a9,false)
 }
 for(let s of [-1,1]){
  front.B(s*5.23,2.77,.102,5.42,.098,.011,0xf0eee1,false)
  front.B(s*5.88,5.48,1.39,.096,.098,.011,0xf0eee1,false)
 }
 front.B(0,4.28,10.37,.148,.098,.011,0xe5e6df,false)
 for(let j=0;j<4;j++)front.B(0,.96+j*.5,8.76,.039,.099,.009,0x667581,false)
 for(let [x,z] of [[225.84,217.7],[228.47,212.01],[246.91,211.71]]){
  tube(x,z,1.54,.086,.13,0xb9c0b6,false,false)
  tube(x,z,1.344,.216,.041,0x4f6847,false,false)
  for(let j=0;j<9;j++)add(orbG,x+1.04*si(j*.7),.476,z+1.04*co(j*.7),.47,.371,.44,j%2?0x4e7734:0x467149)
 }
 trimmed([[223.48,216.08],[224.41,219.72],[226.49,223.31]],.81,.61)
 // The setback of the glass podium makes room for stone paving and
 // a curved verge. Drape both shoulders so that they meet the uphill lane.
 const west=local(372.915,179.755,.137)
 for(const [v0,v1] of [[-24.33,-12.62],[4.22,20.23]]){
  const width=shoulder+18.22
  west.B(shoulder-width/2,(v0+v1)/2,width,v1-v0,.036,.041,0xbcbfbc,false)
  for(let t=-17.53;t<shoulder;t+=1.16)west.B(t,(v0+v1)/2,.021,v1-v0,.077,.004,0x929e9e,false)
  for(let v=v0+.91;v<v1;v+=.92)west.B(shoulder-width/2,v,width,.018,.077,.004,0x929e9e,false)
 }
 // A flared turn, following the light edge line visible in the second film.
 const curvePts=[[-24.29,8.72],[-22.21,9.12],[-20.07,10.04],[-18.11,11.37],[-16.08,13.58],[-14.96,16.16],[-14.77,19.47],[-14.77,23.1],[-14.79,29.81]].map(p=>atTower(...p))
 path(curvePts,4.69,0x666f78,.084,false)
 const edgePts=curvePts.map(([x,z],i)=>{
  const [a,b]=curvePts[Math.max(0,i-1)],[c,d]=curvePts[Math.min(i+1,curvePts.length-1)]
  const k=2.16/Math.hypot(c-a,d-b)
  return [x+k*(d-b),z-k*(c-a)]
 })
 segments(edgePts,(p,q)=>line(p,q,.092,.099,.007,0xeee9d9,false))
 // The junction runs all the way up to the glass entrance of Bowen.
 const court=[[344.9,175.12],[349.05,170.99],[357.9,171.9],[356.27,186.64],[349.6,189.31],[343.46,185.02]]
 poly(court,.052,.033,0x9ca3a6)
 for(let j=0;j<8;j++)line([348.42+j*.99,175.05],[347.04+j,185.07],.038,.086,.008,0xd8d8ce,false)
 for(let j=0;j<7;j++)line([347.67,174.94+j*1.72],[355.72,176.06+j*1.71],.045,.087,.008,0xd8d8ce,false)
 path([[354.99,169.81],[354.21,174.97],[350.11,181.63],[346.2,184.83],[346.05,187.34]],4.24,0x69717a,.084)
 path([[346.2,184.83],[339.91,183.73],[332.82,182.76],[315.24,180.1],[301.2,178.07]],3.93,0x656d78,.083)
 for(let j=0;j<7;j++)line([305.21+j*5.63,178.65+j*.846],[306.81+j*5.63,178.88+j*.846],.095,.096,.014,0xdedfd4,false)
 trimmed([[348.96,172.24],[345.79,173.08],[344.49,175.45],[343.97,178.69]],.87,.62)
 stepping([[337.76,180.98],[341.04,179.62],[342.31,177.34],[342.68,174.59],[344.52,172.09]],.76,.075)

 const spine=dormSpine
 spine.B(-.34,1.92,51.03,13.65,.006,.022,0xcbc8bf,false)
 for(let s of [-1,1]){
  spine.B(-.34,1.91+s*6.03,51.04,.46,.028,.009,0x93989b,false)
  spine.B(-.34,1.92+s*5.46,51.04,.09,.028,.009,0x909697,false)
 }
 for(let i=-8;i<=8;i++)spine.B(i*3,1.92,.097,13.63,.029,.011,0xa0a3a2,false)
 for(let [x,z] of dormTrees){
  tube(x,z,1.21,.038,.096,0xe0ddd4,false,false)
  tube(x,z,1.022,.132,.013,0x648059,false,false)
 }
}
function fenceStrip(f,width,base,h,col){
 dummy.position.set(f.x,base+h/2,f.z)
 dummy.rotation.set(0,-f.a,0,'YXZ');dummy.scale.set(f.w+.086,h,width);dummy.updateMatrix()
 mergePaint(drape(boxG.clone().applyMatrix4(dummy.matrix)),col)
}
function* landscape(){
 poly(boundary,-4.6,4.6,0xabc48b)
 poly(boundary,-6,1.55,0xe9d9b2)
 poly(boundary,-6.45,.5,0x458778)
 edges(surveyBoundary,(p,q,i)=>{
  if(i===7)q=hallFence[0]
  if(i===8||i===9)return
  if(i===10)p=wallEnd
  if(i>=33)return // The approach has its own openwork fence.
  if(i===27){sideGate(p,q);return}
  if(i===31||i===32||i===30){railing(p,q);return}
  let f=frame(p,q),n=Math.ceil(f.w/4.6)
  if(i>=19&&i<27){
   // Fit the entire sill and metalwork to the ramp. Shared joints at
   // the grade breaks keep the lower part of the fence on the ground.
   fenceStrip(f,.53,-.13,.665,0xe6e7dc)
   fenceStrip(f,.558,.535,.069,0xf4f1e4)
   fenceStrip(f,.12,.69,.046,0x688888)
   fenceStrip(f,.148,1.64,.082,0x477578)
   for(let j=0;j<n;j++){
    const u=j*f.w/n-f.w/2
    f.B(u,0,.35,.382,.45,1.349,white)
    f.B(u,0,.404,.431,1.792,.087,0xc2c7c4)
    const count=Math.ceil(f.w/n/.22)
    for(let k=1;k<count;k++)f.B(u+k*f.w/n/count,0,.029,.032,.68,.973,0x799496,false)
   }
   return
  }
  line(p,q,.5,0,.54,0xeff3e4)
  line(p,q,.21,1.64,.12,0x508083)
  for(let j=0;j<n;j++)f.B(j*f.w/n-f.w/2,0,.34,.38,.54,1.39,white)
 })
 segments(hallFence,(p,q)=>{
  const f=frame(p,q),n=Math.ceil(f.w/2.7)
  // Follow the grade continuously around the stone wall at the plaza.
  fenceStrip(f,.46,-.15,1.22,0x646d6c)
  fenceStrip(f,.53,1.07,.1,0xadb5ac)
  fenceStrip(f,.09,1.88,.08,0x344e4e)
  for(let j=0;j<n*10;j++){
   const post=j%10===0,w=post?.105:.028
   f.B(j*f.w/(n*10)-f.w/2,0,w,w,1.14,post?.89:.78,0x3a5754,post)
  }
 })
 yield;walks();yield;bridges();plaza();yield;forecourts();yield
 diningLane({frame,local,add,rooms,level,orbG,ballG,tube,sign,details,poly,obstacle})
 eastLane({poly,roads,local,rooms,add})
 rooms.approach()
 label('北大门',156.2,8.35,51.39)
}

function lamp(x,z){
 let bone=0xfff6df,brass=0xa88b55
 post(x,z,.089,.04,4.97,bone)
 tube(x,z,.243,0,.47,0x989895)
 tube(x,z,.174,.46,.55,0xf9f5e9)
 for(let y of [.92,3.75,4.66])tube(x,z,.164,y,.101,brass)
 add(ballG,x,5.18,z,.277,.357,.277,0xfff2ce)
 for(let j=0;j<4;j++){
  let a=j*PI/2+.44
  let xx=x+.648*co(a),zz=z+.648*si(a)
  add(boxG,(x+xx)/2,4.01,(z+zz)/2,.76,.078,.079,bone,a,0,.54)
  tube(xx,zz,.071,4.16,.27,bone);tube(xx,zz,.15,4.34,.08,brass)
  add(ballG,xx,4.59,zz,.217,.28,.217,0xfff2cf)
 }
}
// Test a crown's horizontal envelope against the actual projecting
// entrance canopy as well as the walls. Keep the lane and shed clear.
function nearHall(x,z,r=0){
 const dx=x-197,dz=z-79
 const u=dx*co(-.423)+dz*si(-.423),v=-dx*si(-.423)+dz*co(-.423)
 return (u>=-23.4-r&&u<=20.4+r&&Math.abs(v)<17.6+r)
  ||(x>202-r&&x<233+r&&z>46-r&&z<86+r)
}
// Arched leaf with separate upper and lower surfaces. All courtyard palms
// share a mesh, including the taller pair visible behind the observatory.
function palmFrond(){
 const g=new T.BufferGeometry(),p=[],idx=[]
 for(let j=0;j<=9;j++){
  const t=j/9,h=1.74*t-2.82*t*t,w=.51*Math.pow(Math.sin(PI*t),.55)+.014
  p.push(3.61*t,h-w*.68,-w,3.61*t,h,0,3.61*t,h-w*.68,w)
  if(j===9)continue
  for(let k=0;k<2;k++){
   const u=j*3+k
   idx.push(u,u+1,u+3,u+3,u+1,u+4)
  }
 }
 let count=p.length/3
 p.push(...p)
 idx.push(...idx.map(v=>v+count).reverse())
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals()
 return g
}
const leaf=palmFrond()
function featherCrown(x,z,h,r=1){
 for(let j=0;j<16;j++){
  const a=j*2.4+x,s=r*(.78+.19*co(j*2.18))
  const tilt=(j%4)*.227-.119
  add(leaf,x,h+.33,z,s,s*1.16,s,[0x37684c,0x427455,0x538446,0x6a994f][j%4],a,0,tilt)
 }
 tube(x,z,.295,h-.61,1.19,0x685d42)
 for(let i=0;i<5;i++)tube(x,z,.246,h-.83-i*.65,.058,0x8b8069,false,false)
}
// Garden edges predate the lower drive and the rink. Exclude the actual
// paving, including room for foliage to extend beyond each planting point.
function onNewPaving(x,z){
 if(x>198&&x<213&&z>174&&z<186)return true
 if(clearStoneWalk(x,z,.69))return true
 const gx=(x-entrance.x)*co(entrance.a)+(z-entrance.z)*si(entrance.a)
 const gz=(z-entrance.z)*co(entrance.a)-(x-entrance.x)*si(entrance.a)
 if(gx< -3.82&&gx> -54.13&&gz> -15.84&&gz<9.66)return true
 if(blocks.some(b=>b.id.startsWith('J')&&inside(x,z,b.footprint)))return true
 if(x>=119&&x<=153.2&&z>=195&&z<=207.92)return true
 if(x>153&&x<211&&z>=201.87&&z<=207.3)return true
 const u=(x-296.82)*co(.137)+(z-194.015)*si(.137)
 const v=(z-194.015)*co(.137)-(x-296.82)*si(.137)
 return Math.abs(u)<59.09&&v>=-16.39&&v<=1.2
}
// The tall tree below 518 rises past the roofline of the link. Branch
// from the planted trunk, leaving the dome visible to its right. No
// random draws here, so the rest of the courtyard keeps its layout.
function upperCrown(x,z,h){
 const bark=0x614b36,leaf=[0x476b39,0x385e42,0x5b8042,0x628644]
 tube(x,z,.152,h,15.6-h,bark)
 for(let i=0;i<17;i++){
  const a=i*2.4+.35,t=i/16,dy=3.65+.6*si(i*2),r=3.91+.65*co(4*i)-2.99*t*t
  const y=8.87+9.89*t,dx=r*co(a),dz=r*si(a),w=.115-.074*t
  add(tubeG,x+dx/2,y-dy/2,z+dz/2,w,Math.hypot(r,dy),w,bark,a,0,-Math.atan2(r,dy))
  const size=1.96-1.6*t
  add(orbG,x+dx,y,z+dz,size,size*.88,size,leaf[i%4],a)
  for(const k of [-1,1]){
   const b=a+k*(.76+.4*si(i)),l=1.45+.42*co(i*3+k),rise=1.07+.42*si(i+k)
   const u=l*co(b),v=l*si(b)
   add(boxG,x+dx+u/2,y+rise/2,z+dz+v/2,.063,Math.hypot(l,rise),.063,bark,b,0,-Math.atan2(l,rise))
   for(let j=0;j<4;j++){
    const f=.52+j*.17,s=size*(.31+.11*si(i+j*2))
    add(orbG,x+dx+u*f+s*.76*si(j*4),y+rise*f+s*.55*co(j*3),z+dz+v*f,s*1.46,s,s,leaf[(i+j)%4],b)
   }
  }
 }
}
const treeShadows=[]
function vegetation(){
 let placed=[]
 const street=local(296.82,194.015,.137)
 for(const [u,v] of [[33.07,12.94],[34.76,12.16]])treeShadows.push([...street.P(u,v),4.3])
 function tree(x,z,size,palm=false){
  if(x>198&&x<213&&z>180&&z<189)return
  if(x>286&&x<296&&z>196&&z<210)return
  if(x>146&&x<169&&z>150&&z<172)return
  // Keep the entrance and its two former tree wells clear of seeded planting.
  if(x>343&&x<358&&z>215&&z<226.4)return
  if(x>113&&x<136&&z>=208&&z<=230)return
  if(x>113&&x<208&&z>187&&z<208||x>=26&&x<113&&z<105)return
  if(x>243&&x<350&&z>176+.137*(x-296.82)&&z<193+.137*(x-296.82))return
  if(x>259&&x<352&&z>222+.137*(x-270)&&z<249+.137*(x-270)||x>261&&x<306&&z>=232&&z<262)return
  if(x>345&&z<220&&backLane.some((q,i)=>i>0&&Math.hypot(...distEdge(x,z,backLane[i-1],q))<3.01))return
  if(x<99&&z<53||nearHall(x,z,palm?4:Math.max(size*.49,size*.35+2.8))||x>143&&x<182&&z<69||x>345&&x<373&&z<115||x<123&&z>47&&z<246)return
  if(x>334&&x<360&&z>168&&z<194||x>229&&x<247&&z>205&&z<219||x>230&&x<240&&z>96.8&&z<109||x>241&&x<248&&z>108&&z<119)return
  const courtyard=x>240&&x<355&&z>120&&z<194
  const original=size
  const pathOffset=Math.abs(z-(134+(x-244)*.147))
  const central=x>244&&x<298&&pathOffset<11.5
  if(central&&pathOffset<4.6)return
  const upgraded=central&&!palm&&pathOffset>=4.6&&pathOffset<8.6
  palm=palm||upgraded
  if(x>243&&x<351&&z>153+(x-244)*.147&&z<180+(x-244)*.147){
   palm=false;size*=x<294?.92:.81
  }
  // Keep the crown off the building. A trunk can be in the right place
  // while its canopy intersects a window, especially along the south road.
  let clearance=12
  for(const b of blocks)for(let j=0;j<b.footprint.length;j++){
   clearance=Math.min(clearance,Math.hypot(...distEdge(x,z,b.footprint[j],b.footprint[(j+1)%b.footprint.length])))
  }
  const tall=courtyard||x>205&&x<258&&z>154&&z<248
  let h=central&&palm?14.38+2.2*si(x+z):size*(palm?(courtyard?1.59:1.03):tall?1.08:.69)
  if(central&&!palm)size=Math.min(7,size)
  size=Math.max(1.86,Math.min((clearance-.19)*1.97,size*(tall?1.28:1)))
  if(nearHall(x,z,.58*size))h=Math.min(h,7.18)
  // Leave the projecting stair facade and the steps beside it clear.
  // Draw the same amount of randomness when replacing a blocked planting.
  const alongWing=(x-296.82)*co(.137)+(z-194.015)*si(.137)
  const acrossWing=(z-194.015)*co(.137)-(x-296.82)*si(.137)
  const rampBed=alongWing>30&&alongWing<45&&acrossWing>10&&acrossWing<14
  if(rampBed||inside(x,z,gardenLawn)||Math.hypot(stairU(x,z)-courtStair.cx,stairV(x,z)-courtStair.cz)<6.3||
    (Math.abs(labU(x,z))<25.8&&labV(x,z)<-8.5)||
    (stairU(x,z)>-12&&stairU(x,z)<4&&stairV(x,z)<stairEnd+.5)||clearStoneWalk(x,z,.36)||(Math.abs(alongWing-stairAxis)<5.34&&acrossWing>7.5&&acrossWing<14.6)){
   // Keep the same sequence and spacings in the rest of the grounds.
   for(let j=0;j<(palm&&!upgraded?10:4);j++)rand()
   placed.push([x,z])
   return
  }
  if(alongWing>18&&alongWing<49&&acrossWing>10&&acrossWing<14){
   h+=3.4
   size*=.81
  }
  treeShadows.push([x,z,palm?3.68:size*.47])
  post(x,z,.22,0,h+.36,0x715640)
  if(palm){
   featherCrown(x,z,h,Math.min(clearance/3.69,1.05))
   // Preserve the established scatter pattern of later rows of planting.
   for(let j=0;j<(upgraded?4:10);j++)rand()
  }else{
   const c=pick([0x3f7552,0x407648,0x598448,0x2f6854,0x628951,0x356e51,0x447242])
   const span=Math.min(1,size*.154)
   add(ballG,x,h+.86,z,size*.342,size*.337,size*.317,c,rand()*6)
   add(orbG,x+1.22*span,h+1.86*span,z+.6*span,size*.27,size*.31,size*.27,pick([0x65914e,0x528040,0x457b51]),rand()*3)
   add(orbG,x-1.06*span,h+.54,z-1*span,size*.23,size*.26,size*.26,c)
   for(let i=0;i<5;i++){
    let a=2.4*i+x,r=size*.245,dx=r*co(a),dz=r*si(a)
    add(boxG,x+dx*.45,h*.785,z+dz*.45,r*1.39,.18,.18,0x705542,a,0,.824)
    add(orbG,x+dx,h+.46+si(3*z+i)*.78,z+dz,size*.226,size*.159,size*.2,[c,0x437745,0x5a8850,0x346644,0x548545][i],a)
    if(original>9||size>8.03)for(let j=0;j<3;j++)add(orbG,x+dx*1.24+si(j*2)*span,h+.127+si(x+j)*1.04,z+dz*1.24+co(j*2)*span,size*.115,size*.137,size*.124,[0x43764e,0x578648,0x375f3f][j],a)
   }
   tube(x,z,.228,0,.76,0xd3d3be,false,false)
   tube(x,z,.233,.76,.072,0x955338,false,false)
   if(Math.hypot(x-334,z-179.43)<1)upperCrown(x,z,h)
  }
  placed.push([x,z])
 }
 function clear(x,z,min=1.12){
  if(x<99&&z<53||x<123&&z>48&&z<246||nearHall(x,z,2)||x>345&&x<373&&z<115||x>148&&x<182&&z<69)return false
  if(x>207&&x<240&&z>104&&z<160)return false
  if(x>265&&x<346&&z>209+.137*(x-265)&&z<226+.137*(x-265))return false
  if(x>345&&x<365&&z>202&&z<262)return false
  if(x>208&&x<228&&z>211&&z<236&&Math.abs(x+z-443)<6.7)return false
  if(!inside(x,z,boundary)||Math.hypot(x-195,z-140)<22||inside(x,z,pond)||inside(x,z,hallParking))return false
  if(blocks.some(b=>inside(x,z,b.footprint)||b.footprint.some((p,i)=>Math.hypot(...distEdge(x,z,p,b.footprint[(i+1)%b.footprint.length]))<min)))return false
  if(roads.some(([p,q,w])=>Math.hypot(...distEdge(x,z,p,q))<w/2+.72))return false
  if(placed.some(([xx,zz])=>Math.hypot(x-xx,z-zz)<4.18))return false
  return true
 }
 for(let layer of layers.filter(t=>t.kind==='park'&&!t.area))segments(layer.pts,(p,q)=>{
  let count=Math.ceil(frame(p,q).w/6.64)
  for(let i=0;i<count;i++){
   let [x,z]=along(p,q,i/count)
   if(clear(x,z,.5))tree(x,z,6.2+rand()*2.85,i%4===0)
  }
 })
 // Aligned avenue trees and lamps leave clear sight lines down the road.
 for(let i=0;i<11;i++){
  let f=local(158.85+2.4*i,59.85+i*5.36,-.423)
  for(let k of [-1,1]){
   let [x,z]=f.P(k*5.49,i===10&&k<0?4.74:0)
   if(i%2===0){
    if(nearHall(x,z,1.1)||k===1&&i<3||blocks.some(b=>inside(x,z,b.footprint)))continue
    lamp(x,z)
   }else if(clear(x,z,.72))tree(x,z,10.45,false)
  }
 }
 for(let k of [-1,1])for(let t of [9,23,35]){
  if(k===1&&t===35)continue
  let [x,z]=local(199.82,150.4,1.146).P(t,k*(t<29?4.92:4.12))
  lamp(x,z)
 }
 for(let j=0;j<7;j++){
  let x=166.55+2.61*j,z=64.7+5.8*j
  let pos=local(x,z,-.423).P(-11.6,0)
  if(clear(...pos,1))tree(...pos,11.8)
 }
 for(let [u,s] of [[-22,7.9],[-13,10.8],[-1,9.46],[11.48,7.84],[28.13,8.34],[33.13,9.38],[45.1,12.5]]){
  const [x,z]=local(272.3,212.28,.1363).P(u,-8.18)
  tree(x,z,s)
 }
 for(let pp of gardens){
  let xx=pp.map(p=>p[0]),zz=pp.map(p=>p[1])
  for(let i=0;i<125;i++){
   let x=Math.min(...xx)+rand()*(Math.max(...xx)-Math.min(...xx))
   let z=Math.min(...zz)+rand()*(Math.max(...zz)-Math.min(...zz))
   if(!inside(x,z,pp)||!clear(x,z,1.68))continue
   if(x>150&&x<162&&z<108)continue
   tree(x,z,5.4+rand()*3.76,rand()<.19)
  }
  edges(pp,(p,q)=>{
   let f=frame(p,q)
   if(f.w<14)return
   for(let j=.45;j<f.w;j+=1.35){
    let [x,z]=f.P(j-f.w/2,.63)
    if(!inside(x,z,pp))[x,z]=f.P(j-f.w/2,-.63)
    if(x>335&&x<361&&z>169&&z<192||x>228&&x<248&&z>206&&z<220)continue
    if(nearHall(x,z,1.2)||x>148&&x<182&&z<69||!inside(x,z,pp)||roads.some(([a,b,w])=>Math.hypot(...distEdge(x,z,a,b))<w/2+.41))continue
    const leafColor=pick([0x689147,0x74a14e,0x5d883e])
    if(!onNewPaving(x,z)&&Math.hypot(stairU(x,z)-courtStair.cx,stairV(x,z)-courtStair.cz)>4.12)add(orbG,x,.33,z,.99,.62,.58,leafColor,f.a)
   }
  })
 }
 for(let i=0;i<3400;i++){
  let x=23+rand()*386,z=22+rand()*266
  if(Math.hypot(x-195,z-140)<33||(x<119&&z>61&&z<242)||(x<164&&x>104&&z>53&&z<113)||z<62&&x>136||x>234&&x<358&&z<220)continue
  if(!clear(x,z,2.5))continue
  if(rand()<.72)tree(x,z,5.6+rand()*4.5)
  else if(!onNewPaving(x,z))add(ballG,x,.51,z,1.9,1.04,1.42,0x609b45)
 }
 // Leave the north stair entrance clear at the bottom of the bank.
 for(let i=0;i<15;i++){
  let x=245+i*6.68,z=98.74+(x-237)*.124
  if(clear(x,z,3.5)&&!(x>289&&x<304))tree(x,z,9.44+si(i)*1.33)
 }
 // Keep the new trees after the seeded pass so earlier walking lanes do not shift.
 for(const [x,z,size] of [[332,213.4,12.5],[341.8,214.6,11.49],[278,212.35,11.52],[269.5,211.48,12],[313.3,216.7,12.8],[269,250.6,8.96],[203.7,166.9,10.87],[231,202,12.12],[243.5,202.1,11.63],[359.92,195,9.66],[352.1,235.2,9.55],[208.9,110.3,8.11],[197.62,113.87,10.84]]){
  if(clear(x,z,3.4))tree(x,z,size)
 }
 // Low palm clusters in the gap between J2 and J3. Each bed stops
 // short of the next crossing so there is a way through from the arcade.
 const court=local(244,134,.146)
 for(const s of [-1,1]){
  for(const [start,end] of [[3.91,14.14],[17.48,28.73],[32.54,42.64],[46.92,50.91]]){
   const points=[[start,5.14],[start,3.35],[start+.21,2.77],[start+.71,2.48],[end-.74,2.48],[end-.21,2.78],[end,3.35],[end,5.14]]
   segments(points.map(([u,v])=>court.P(u,s*v)),(p,q)=>{
    const f=frame(p,q),count=Math.ceil(f.w/.57)
    f.B(0,0,f.w+.04,.56,.032,.104,0xb8b6a8)
    for(let i=0;i<count;i++){
     const [x,z]=f.P(f.w*((i+.5)/count-.5),.015*si(i))
     add(orbG,x,.404,z,.502,.38+.04*co(2*i),.416,i%2?0x487442:0x56814b,f.a)
    }
   })
   const [x,z]=court.P(start+1.63,4.632*s),h=3.98+si(start+s)*.53
   tube(x,z,.166,0,h,0x65523c)
   featherCrown(x,z,h,.484)
   for(let k=0;k<7;k++)add(orbG,x+co(2.399*k)*.92,.38,z+si(2.399*k)*.759,.55,.615,.429,k%2?0x799451:0x40694b,k)
  }
 }
 for(const [u,v] of [[7.94,3.69],[27.24,-3.59],[40.92,3.65]])lamp(...court.P(u,v))
 for(let j=0;j<5;j++){
  const [x,z]=court.P(10.53+j*.549,4.21+.51*si(j)),h=j===2?1.62:.57+.343*si(4*j)
  add(orbG,x,.61*h,z,.51,h*.758,.609,0x968b78,j*.532,.23,-.19)
 }
 rooms.room(244,134,.146).stop('palm-court','立言路 · 棕榈庭院','沿绿篱间的小路往红顶连廊走',2.31,.015,.095,1.61,{eye:true,tilt:-.132})
 // Palm avenue in the north court and broadleaf canopy beyond the second wing.
 for(let s of [-1,1])for(let j=0;j<6;j++){
  const x=249.89+j*7.78+(s>0?1.33:0),z=134+(x-244)*.147+s*(5.87+.43*si(j))
  if(placed.every(([u,v])=>Math.hypot(u-x,v-z)>2.97))tree(x,z,9+j%3,true)
 }
 for(let [x,z,h] of [[249.74,165.01,10.91],[261.61,168.3,10.4],[277.9,170.64,11.67],[285.18,173.41,9.84],[252.5,178.07,10.97],[266.23,180.06,10.31],[221.33,163.15,12.97],[226.54,166.73,13.72],[216.88,166.3,11.9],[355.21,204.73,10.75],[225.84,217.7,8.85],[228.47,212.01,7.23],[246.91,211.71,7.44]]){
  if(placed.every(([a,b])=>Math.hypot(x-a,z-b)>2.6)&&blocks.every(b=>!inside(x,z,b.footprint))&&roads.every(([a,b,w])=>Math.hypot(...distEdge(x,z,a,b))>w*.5+.22))tree(x,z,h)
 }
 // Keep the trees west of the blue link, clear of the walkable ramp.
 // bridge and outside the ramp. Keep a free passage into the court.
 for(let [x,z] of [[346.1,225.83],[349.78,229.29],[348.6,236.33],[344.2,204.87],[280.88,232.61],[300.5,234.52]]){
  if(clear(x,z,2.66))tree(x,z,9.85)
 }
 // Keep the hall entrance and the cross path to the courts clear.
 const avenue=frame([156.16,53.87],[189.7,128.66])
 for(let j=0;j<10;j++){
  const [x,z]=avenue.P(-26.08+j*4.83,7.33+.51*si(j))
  if(Math.abs(z-108)<1.97||placed.some(([u,v])=>Math.hypot(u-x,v-z)<2.92))continue
  tree(x,z,10.6+1.34*si(j*3.67))
 }
 for(const [x,z] of dormTrees){
  if(!placed.some(([a,b])=>Math.hypot(a-x,b-z)<2.76))tree(x,z,9.52+.7*si(z))
 }
 for(const [x,z,size] of [[366.61,220.75,8.52],[372.73,221.48,9.86],[367.84,243.15,11.63],[378,244.31,10.19],[388.65,249.94,8.54],[228.17,218.98,10.32],[261.12,252.55,9.39],[252.92,209.97,8.11]]){
  if(!placed.some(([a,b])=>Math.hypot(a-x,b-z)<3.38)&&blocks.every(b=>!inside(x,z,b.footprint))&&roads.every(([a,b,w])=>Math.hypot(...distEdge(x,z,a,b))>w/2+.24))tree(x,z,size)
 }
 for(let [x,z,a] of [[178.8,140,1.4],[185,164,0],[279,132,.14],[315,174,.13]]){
  let f=local(x,z,a)
  datum=grade(x,z)
  f.B(0,0,3.5,.76,.42,.16,0x995b32);f.B(0,.32,3.5,.13,.65,.47,0xb67843)
  for(let k of [-1,1])f.B(k*1.4,0,.16,.57,-.23,.68,dark)
  f.S(0,0,3.5,.7,0,.95);datum=null
 }
}
// World-aligned fine grain and ceramic tile joints fade into the distance.
// The neutral massing view uses separate materials.
// Repeatable, band-limited variation for grass, foliage and roof surfaces.
 // Generated once, shared by the instanced and static campus materials.
const weathering=(()=>{
 const bytes=new Uint8Array(128*128)
 let state=59203
 for(let i=0;i<bytes.length;i++){
  state=16807*state%2147483647
  bytes[i]=Math.floor(256*state/2147483647)
 }
 const texture=new T.DataTexture(bytes,128,128,T.RedFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
 texture.generateMipmaps=true;texture.needsUpdate=true
 return texture
})()
// One low resolution, static canopy/footprint occlusion texture. It is
// sampled only near ground, so the parapets stay lit and white mode is unchanged.
function groundShade(){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=768
 const c=cv.getContext('2d');c.fillStyle='#ffffff';c.fillRect(0,0,1024,768)
 c.scale(2,2);c.lineJoin='round'
 for(const b of blocks){
  if(b.id==='X2'||b.id==='J7')continue
  c.beginPath()
  for(let [x,z] of b.footprint)c.lineTo(x,z)
  c.closePath()
  c.fillStyle='rgba(0,0,0,.25)';c.fill()
  c.strokeStyle='rgba(0,0,0,.058)'
  for(let w of [1,2,4,6,9,13]){c.lineWidth=w;c.stroke()}
 }
 for(let [x,z,r] of treeShadows){
  let g=c.createRadialGradient(x,z,0,x,z,r*1.62)
  g.addColorStop(0,'rgba(0,0,0,.59)');g.addColorStop(.42,'rgba(0,0,0,.33)');g.addColorStop(1,'rgba(0,0,0,0)')
  c.fillStyle=g;c.fillRect(x-2*r,z-2*r,r*4,r*4)
 }
 const map=new T.CanvasTexture(cv);map.anisotropy=2
 return map
}
function finish(material,shadeMap,low){
 material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 sitePoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   vec4 pt=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    pt=instanceMatrix*pt;
   #endif
   sitePoint=(modelMatrix*pt).xyz;
   #include <project_vertex>
 `)
 shader.uniforms.uWeather={value:weathering}
  shader.uniforms.uGroundShade={value:shadeMap}
  if(low){
   shader.fragmentShader='varying vec3 sitePoint; uniform sampler2D uGroundShade;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float shade=texture2D(uGroundShade,vec2(sitePoint.x/512.,1.-sitePoint.z/384.)).r;
    diffuseColor.rgb*=mix(1.,max(.4,shade),1.-smoothstep(2.7,6.4,sitePoint.y));
   `)
   return
  }
  shader.fragmentShader='varying vec3 sitePoint; uniform sampler2D uGroundShade; uniform sampler2D uWeather;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec3 albedo=diffuseColor.rgb;
  vec3 nrm=abs(normalize(cross(dFdx(sitePoint),dFdy(sitePoint))));
  float closeup=1.-smoothstep(18.,72.,length(vViewPosition));
  vec2 coords=vec2(nrm.x>.62?sitePoint.z:sitePoint.x,nrm.y>.78?sitePoint.z:sitePoint.y);
  vec3 grain=fract(vec3(floor(coords*58.).xyx)*vec3(.1031,.1030,.0973));
  grain+=dot(grain,grain.yzx+33.33);
  float fleck=fract((grain.x+grain.y)*grain.z)-.5;
  float rough=nrm.y>.78?.17:.066;
  diffuseColor.rgb*=1.+fleck*rough*closeup;
  bool indigo=albedo.r>.050 && albedo.r<.053 && albedo.g>.12 && albedo.g<.127 && albedo.b>.25 && albedo.b<.27;
  if(nrm.y<.1 && (indigo||(albedo.r>.65 && albedo.g>.65))){
   vec2 grid=coords*(indigo?9.:6.);
   vec2 seam=abs(fract(grid+.5)-.5);
   vec2 blend=smoothstep(vec2(0.),max(fwidth(grid),vec2(.036)),seam);
   diffuseColor.rgb*=1.-.21*(1.-min(blend.x,blend.y))*closeup;
  }
  if(!indigo && nrm.y<.2 && albedo.b>albedo.r*1.68 && albedo.g>albedo.r*1.28 && albedo.b>.083){
   float sky=smoothstep(-.16,.32,-normalize(vViewPosition).y);
   float pane=fract(floor(coords.x*1.43)*.467);
   diffuseColor.rgb*=.82+sky*.49+pane*.19;
   diffuseColor.rgb+=vec3(.048,.095,.127)*sky;
  }
  // Red ceramic roof in the aerial views. Keep fine lines stable under zoom.
  if(nrm.y>.98 && abs(sitePoint.y-${(floors[4]+.127).toFixed(3)})<.05 && albedo.r>albedo.g*1.8){
   vec2 tile=sitePoint.xz*2.;
   vec2 seam=smoothstep(vec2(0.),max(fwidth(tile),vec2(.047)),abs(fract(tile+.5)-.5));
   diffuseColor.rgb+=vec3(.082,.069,.061)*(1.-min(seam.x,seam.y))*(1.-smoothstep(.2,.97,length(fwidth(tile))));
  }
  vec2 uvW=sitePoint.xz+vec2(.493,-.697)*sitePoint.y;
  if(sitePoint.y<.01 && sitePoint.z<148. && nrm.y<.96)uvW=coords;
  float patchLow=texture2D(uWeather,uvW*.0028).r-.5;
  float patchMid=texture2D(uWeather,uvW*.0175).r-.5;
  float patchHigh=texture2D(uWeather,uvW*.085).r-.5;
  if(sitePoint.y<6.4){
   float occlusion=texture2D(uGroundShade,vec2(sitePoint.x/512.,1.-sitePoint.z/384.)).r;
   float coverage=1.-smoothstep(2.7,6.4,sitePoint.y);
   diffuseColor.rgb*=mix(1.,max(.4,occlusion),coverage);
  }
  bool leaf=albedo.g>albedo.r*1.22&&albedo.g>albedo.b*1.17&&albedo.g<.59;
  if(leaf){
   float shade=clamp(.72+.31*patchLow+.54*patchMid+.52*patchHigh,.34,1.19);
   diffuseColor.rgb*=vec3(shade*.77,shade*.91,shade*1.06);
   if(sitePoint.y>2.7){
    float frond=texture2D(uWeather,uvW*.026+vec2(sitePoint.y*.012)).r;
    diffuseColor.rgb*=.75+.48*frond;
   }
   if(sitePoint.y<.09 && sitePoint.x>47.4 && sitePoint.x<105.4 && sitePoint.z>99.1 && sitePoint.z<203.7){
    diffuseColor.rgb+=vec3(.016,.019,.011)*patchLow;
    diffuseColor.rgb*=1.12+.063*sin(sitePoint.z*.39);
   }
  }else if(nrm.y>.91 && sitePoint.y>6.5){
   diffuseColor.rgb*=.96+.085*patchLow+.10*patchMid+.064*patchHigh;
   if(albedo.r<.23 && albedo.g<.29)diffuseColor.rgb*=.91+.21*patchLow+.17*patchMid;
  }else if(sitePoint.y<2.47 && nrm.y>.97 && albedo.r<.59){
   diffuseColor.rgb*=.932+.069*patchLow+.09*patchMid+.082*patchHigh;
  }
  if(nrm.y<.2 && albedo.r>.6 && albedo.b>.5){
   diffuseColor.rgb*=.967+.04*patchLow+.038*patchMid;
  }
  `)
 }
}
export function campus(scene){
 const steps=campusStages(scene)
 let result
 do{result=steps.next()}while(!result.done)
 return result.value
}
export async function mobileCampus(scene,low){
 const stages=campusStages(scene,true,low)
 let last=performance.now()
 for(;;){
  const part=stages.next()
  if(part.done)return part.value
  if(performance.now()-last>22){
   await new Promise(resolve=>setTimeout(resolve,0))
   last=performance.now()
  }
 }
}
function* campusStages(scene,mobile=false,low=false){
 deferSigns=mobile
 yield* landscape();yield;field();yield
 datum=-drop;labGarage({rooms,add,local,poly});yield
 for(const b of blocks){
  datum=b.id==='J5'?streetRise:['J6','J7','S1','X1'].includes(b.id)?0:grade(...centered(b.footprint))+(b.id==='S2'?2.42:b.id==='S6'?diningPlinth:0)
  makeSchool(b);yield
 }
 datum=0;volleyStairs();landmarks()
 boaiGarden({rooms,frame,local,boxG,ballG,orbG,add,tube,poly,treeShadows})
 yield;teachingLinks();yield;rooms.garage();datum=2.32;rooms.road();datum=null
 // Independent tree seed keeps the garden layout reproducible as features change.
 yield;seed=52713;vegetation();yield
 const surface=vertexColors=>mobile?new T.MeshLambertMaterial({vertexColors}):new T.MeshStandardMaterial({vertexColors,roughness:.91})
 let standard=surface(false),pmat=surface(true)
 const shadeMap=groundShade()
 for(let material of [standard,pmat])finish(material,shadeMap,low)
 let whiteMat=new T.MeshStandardMaterial({color:0xe0e4e7,roughness:.94}), whiteSet=[]
 const paving=new T.MeshStandardMaterial({roughness:.95})
 const combined=new T.Mesh(mergeGeometries(shapes),pmat);combined.castShadow=combined.receiveShadow=true
 scene.add(combined);scene.add(details)
 shapes.length=0
 for(let {geo,items,shadow} of Object.values(bins)){
 let mesh=new T.InstancedMesh(geo,standard,items.length)
 items.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,paint.setHex(c))})
 mesh.castShadow=shadow;mesh.receiveShadow=true;scene.add(mesh)
 let mono=null
 if(!shadow){
   mono=mesh.instanceColor.clone()
   items.forEach(([,c],i)=>{
     let neutral=c===chalk||c===0xede2d2||c===white?0xf9f9f7:
      [asphalt,0x828e96,0x9aa3a3,0x8c9b9d,0xcd6149].includes(c)?0x99a6b1:0xc3cbd0
     paint.setHex(neutral).toArray(mono.array,3*i)
   })
 }
 whiteSet.push([mesh,mesh.instanceColor,mono]);items.length=0;yield
 }
 // Allocate the higher quality material pair only on the first explicit request.
 let hdSurface
 return (enabled,hd=false)=>{
 if(hd&&!hdSurface){
  hdSurface=[false,true].map(vertexColors=>{
   const material=new T.MeshStandardMaterial({vertexColors,roughness:.91})
   finish(material,shadeMap,false)
   return material
  })
 }
 combined.material=enabled?whiteMat:hd?hdSurface[1]:pmat
 for(let [mesh,colors,mono] of whiteSet){mesh.instanceColor=enabled?mono:colors;mesh.material=enabled?(mono?paving:whiteMat):hd?hdSurface[0]:standard}
 details.visible=!enabled
 }
}



// Orthophoto of the north end: the straight runs past the bend, with a
// dark apron between the outer lane and the trees along the boundary.
// There is no mirrored copy of the south flagstand here.
function northApron(){
 const pts=(r,a=68,b=180)=>Array.from({length:65},(_,i)=>radial(-1,a+(b-a)*i/64,r))
 const back=Array.from({length:65},(_,i)=>{
  const t=77+i*(180-77)/64
  return radial(-1,t,Math.max(40.18,edgeRadius(-1,t)-1.76))
 })
 poly([...pts(39.45,77),...back.reverse()],.024,.011,0x8d4748)
 poly([...pts(40.21,91,156),...pts(42.99,91,156).reverse()],.035,.007,0x48484a)
 // Track extension, a shallow runoff with staggered lane starts.
 poly([[29.17,103.39],[29.17,68.46],[41.75,68.46],[48.28,73.18],[41.18,91.34],[37.13,103.39]],.033,.007,0xa34849)
 for(let i=0;i<=6;i++){
  const x=30.1+i*1.089
  box(x,86.9,.073,33,.054,.008,0xe9c8ae,0,false)
 }
 for(let z of [70.49,75.21,81.67])box(33.39,z,6.64,.092,.064,.009,0xefd9c5,0,false)
 for(let j=0;j<8;j++){
  const t=112+4.57*j
  line(radial(-1,t,40.9),radial(-1,t,42.46),.088,.049,.01,0xd0bba8,false)
 }
 // Low north terraces follow the bend. Only the back wall is solid.
 const {lo,hi,r,rows,depth,rise}=northSeats
 for(let j=0;j<3;j++){
  const a=lo+(hi-lo)*j/3,b=a+(hi-lo)/3,c=[0xe6b04e,0x389a72,0xc65549][j]
  const arc=radius=>pts(radius,a,b).filter((_,i)=>i%4===0)
  for(let i=0;i<rows;i++){
   const front=r+i*depth,y=.095+rise*(i+1)
   poly([...arc(front),...arc(front+depth).reverse()],0,y,c)
   poly([...arc(front),...arc(front+.086).reverse()],y,.014,[0xf5c671,0x63b591,0xd27163][j])
  }
  const back=r+depth*rows
  poly([...arc(back),...arc(back+.21).reverse()],0,1.666,0xedece0)
  segments(arc(back+.127),(p,q)=>{
   const f=frame(p,q)
   f.B(0,0,f.w+.025,.275,1.664,.073,0xcecec3)
   f.S(0,0,f.w+.02,.252,0,1.74)
  })
 }
 // Red cross band, two practice keys and a single full court.
 const x=74.55,z=86.56
 box(x,z,32.62,16.18,.068,.013,0xa4504a,0,false)
 court(x,z)
 for(let k of [-1,1]){
  const len=k<0?4.38:4.91
  box(x+k*(16.31+len/2),z,len,4.16,.074,.021,0xa4504a,0,false)
  for(let side of [-1,1])box(x+k*(16.31+len/2),z+side*2.065,len,.089,.098,.009,chalk,0,false)
  ring(x+k*(16.31+len),z,1.52,.082,.116,chalk)
  const u=x+15.62*k
  box(u,z,.43,.796,.11,.53,0x255b84)
  post(u,z,.11,.1,3.29,0x225881)
  box(u+.651*k,z,1.31,.155,3.16,.166,0x2b6295)
  box(u+1.13*k,z,.087,1.64,2.92,1.16,0x9dcace)
  ring(u+1.43*k,z,.284,.057,3.04,0xd85832)
 }
 for(const z of [94.9,95.51])box(x,z,33.11,.043,.089,.013,0xd7c7ad,0,false)
 // Vary the canopy widths, keeping trunks off the track and the entry.
 for(const [i,[x,z]] of [[28.46,60.8],[35.23,59.46],[42.54,58.94],[48.79,58.56],[55,57.94],[62.13,57.38],[68.61,55.49],[75.13,53.66],[80.78,51.03],[86.32,48.38],[91.78,46.03],[27.85,68.71],[27.62,76.71]].entries()){
  const h=6.56+1.03*si(2.6*i),r=2.68+.27*(i%4)
  post(x,z,.224,0,h,0x65513c)
  tube(x,z,.23,.048,.98,0xe2e1d4)
  add(ballG,x,h+.55,z,r*1.23,r,r*1.16,0x38735a)
  for(let j=0;j<7;j++){
   const a=j*2.39+i
   add(ballG,x+co(a)*r*.65,h+.85*si(a*1.5),z+si(a)*r*.595,r*.745,r*.751,r*.688,[0x35764a,0x31614f,0x54834d,0x356a49,0x628d54][(i+j)%5],a)
  }
  for(let j=-2;j<=2;j++)add(orbG,x+j*.724,.34,z,.726,.509,.64,j%2?0x507d40:0x64934e)
 }
 const f=rooms.room(0,0)
 f.stop('north-seats','北弯道 · 彩色看台','从直道尽头望向树下的三色台阶',48.45,86.36,.095,2.45,{eye:true,tilt:-.031})
 f.stop('north-arc','田径场 · 北弯道','从弯道看篮球场、直道延伸区和树带',98.57,69.26,.095,-.941,{eye:true,tilt:.034})
}
