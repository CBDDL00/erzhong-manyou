// The supplied field notes identify the dining room, multi-purpose classroom
// and the fifth-floor view. The section and furnishings are for the tour.
import * as T from 'three'
import {apron,shoulder,foodN,foodS,foodFront} from './east-road'
const pi=Math.PI, enamel=0xe9edea, iron=0x435a63, jade=0x446e68, oak=0xc39d72, alloy=0x97a6a6
export function bowen(draw,origin,pts,foot,pitch,H){
 const f=draw.room(origin.x,origin.z,origin.a)
 const {B,S,M,slab,stop,tag,P,zone}=f
 const yf=[.65,3.69,foot+.11,foot+pitch+.11,foot+2*pitch+.11]
 const north=foodN,south=foodS,hall=4.27,lo=-9.48,hi=-1.37,half=1.16
 const top=foot+pitch*3
 function block(l,r,b,t,y,z){
  slab((l+r)/2,(b+t)/2,r-l,t-b,y,z-y,enamel)
 }
 // Retain all unvisited volumes of the podium. The visitor can walk from
 // the west canopy to the dining hall, stair and four landings above it.
 block(shoulder,10.28,-24.3,north,0,foot)
 block(shoulder,16.6,south,20.17,0,foot)
 // Close the upper sides of the dining room where it projects.
 for(const z of [north,south])slab((foodFront+shoulder)/2,z,shoulder-foodFront,.18,0,foot,enamel)
 block(9.9,16.6,-1.09,south,0,foot)
 block(9.9,10.28,north,-1.09,0,foot)
 block(-10.9,9.9,-20,north,foot,top)
 block(-10.9,9.9,south,20,foot,top)
 block(-10.9,9.9,-20,20,top,H)
 draw.poly(apron,0,.08,enamel)
 for(const [l,r,b,t] of [[foodFront,-10.9,north,south],[shoulder,10.28,-24.3,-20],[shoulder,-10.9,-20,north],[shoulder,-10.9,south,20],[shoulder,16.6,20,20.17],[9.9,16.6,-1,20],[9.9,10.28,-20,-1]]){
  B((l+r)/2,(b+t)/2,r-l,t-b,foot,.16,0x949ea7)
 }
 // Keep the photographed high windows along the return at the canteen.
 draw.edges(apron,(p,q,i)=>{
  const edge=draw.frame(p,q),m=Math.round(edge.w/2.1)
  for(let j=0;j<m;j++){
   const u=edge.w*((j+.5)/m-.5)
   if(i===2)continue // Enterable facade with separate doors and windows
   if(i===4&&edge.P(u,0)[1]>P(shoulder,13.02)[1])continue
   edge.B(u,.062,edge.w/m-.24,.16,.86,5.25,0x344956)
   edge.B(u,.15,edge.w/m-.29,.092,3.91,1.99,0x6b8593)
   edge.B(u,.17,edge.w/m-.24,.083,2.43,.085,0xcbd2d5,false)
   if(i!==4){
    const w=edge.w/m
    edge.B(u-w/2,.178,.108,.137,.73,5.53,0x9eaeb8,false)
    edge.B(u,.184,w,.134,3.86,.094,0x889da8,false)
    edge.B(u,.205,w,.211,6.025,.13,0xe7e6de)
    edge.B(u,.191,w,.185,.743,.116,0xb9bbba,false)
   }
  }
 })
 outside(f,draw)
 const levels=['博闻楼 · 一层食堂','博闻楼 · 二层综合教室','博闻楼 · 三层','博闻楼 · 四层','博闻楼 · 五层']
 function ground(u,v,feet){
  if(u< -19.1||u>9.91||v<north||v>south||feet>=top-.08)return
  if(u< -15.18){
   if(v<-.34||v>3.28||feet>2.3)return
   if(u<-18.64)return
   return u< -17.44?.461:u< -16.24?.551:.65
  }
  const t=(v-lo)/(hi-lo)
  if(t>=0&&t<=1&&Math.abs(u-hall)<=half+.02){
   for(let i=3;i>=0;i--){
    const y=yf[i]+Math.ceil(t*22)*(yf[i+1]-yf[i])/22
    if(feet>=y-.26)return y
   }
  }
  for(let i=4;i>=0;i--)if(feet>=yf[i]-.26){
   if(i>1&&u< -10.9)return
   return yf[i]
  }
 }
 zone(24,ground,(u,v,y)=>{
  if(y>yf[4]-.12&&u< -2.2&&v<-.43)return u<-9.18?'博闻楼 · 五层窗边':'博闻楼 · 八人宿舍示意'
  if(Math.abs(u-hall)<half+.01&&v>lo&&v<hi)return '博闻楼 · 楼梯'
  return levels[yf.findLastIndex(b=>b<=y+.15)]||levels[0]
 })
 for(let i=0;i<5;i++){
  const y=yf[i],next=yf[i+1]??top,L=i<2?-15.18:-10.9
  function plate(l,r,b,t){
   const u=(l+r)/2,v=(b+t)/2
   B(u,v,r-l,t-b,i?y-.21:0,i?.208:y-.002,0xd9dcd9)
   M(u,v,r-l,t-b,y-.007,.008,0xe0d9cd)
   S(u,v,r-l,t-b,i?y-.21:0,y-.002).deck=true
  }
  if(!i)plate(L,9.9,north,south)
  else{
   plate(L,hall-half,north,south);plate(hall+half,9.9,north,south)
   plate(hall-half,hall+half,north,lo);plate(hall-half,hall+half,hi,south)
  }
  slab(9.86,-4.2,.21,south-north,y,next-y,enamel)
  tag(hall+2.07,.24,y+1.61,.98,.66,pi/2,(i+1)+' F','#2c6972','#ffffff')
  B(hall+2.14,.24,.097,1.02,y+1.23,.76,iron)
  if(i===4){
   slab(hall,lo,half*2,.103,y,1.14,alloy)
   for(const s of [-1,1])B(hall+s*half,(lo+hi)/2,.086,hi-lo,y+.98,.096,oak)
  }else{
   const steps=22
   for(let j=1;j<=steps;j++){
    const v=lo+(hi-lo)*(j-.5)/steps,h=y+(next-y)*j/steps
    B(hall,v,half*2,(hi-lo)/steps+.004,h-.23,.23,0xb3b5b2)
    M(hall,v-.123,half*2,.055,h,.007,0x656966)
    if(i)S(hall,v,half*2,(hi-lo)/steps,h-.23,h-.002).riser=true
    for(const s of [-1,1])if(j%2===1)B(hall+s*half,v,.041,.062,h,1.06,alloy)
   }
   for(const s of [-1,1]){
    S(hall+s*half,(lo+hi)/2,.086,hi-lo,y,next+1.13)
    M(hall+s*half,(lo+hi)/2,Math.hypot(hi-lo,next-y),.086,(next+y)/2+1,.085,0x866449,pi/2,false,Math.atan2(next-y,hi-lo))
   }
  }
  for(const v of [2,-4,-10.79])for(const u of [1.51,7.56])f.lamp(u,v,next-.26,1.64)
  if(i<2){
   // Window bands flank the actual opening, with a solid low sill.
   for(const [l,r] of (i?[[north,south]]:[[north,-.34],[3.28,south]])){
    slab(L,(l+r)/2,.24,r-l,y-.11,1.05)
    slab(L,(l+r)/2,.24,r-l,y+2.36,next-y-2.34)
    S(L,(l+r)/2,.15,r-l,y+.93,y+2.48)
    B(L,(l+r)/2,.19,r-l,y+1.98,.064,iron)
    for(let z=l;z<r;z+=1.32)B(L,z,.29,.078,y+.92,1.5,iron)
   }
  }else{
   slab(L,1.908,.36,4.7,y,next-y)
   slab(L,-10.72,.36,3.84,y,next-y)
   const mid=-4.64
   // Deep sill and window frames on the teaching side, the dormitory view.
   slab(L,mid,.28,8.43,y,.83)
   slab(L,mid,.31,8.43,y+2.63,next-y-2.62)
   S(L,mid,.14,8.43,y+.77,y+2.66)
   B(L-.31,mid,.88,8.44,y+.754,.107,enamel)
   for(let j=-6;j<=6;j++)B(L,mid+j*.7,.17,j%4===2?.115:.062,y+.83,1.85,iron)
   B(L,mid,.15,8.44,y+2.26,.071,iron)
   B(L-.43,mid,.91,8.42,y+2.68,.16,enamel)
   for(let t of [-1,1])slab(-6.49,mid+t*4.21,8.8,.16,y,next-y)
   if(i===4)dorm(f,y,mid)
   else{
    slab(-2.2,mid,.17,8.46,y,next-y)
    B(-2.08,mid,.12,1.5,y,2.42,0x577681)
    B(-1.98,mid,.09,1.2,y+1.23,.8,0x395460)
   }
   for(let j=-2;j<=2;j++)B(-11.1,1.89+j*.87,.11,.64,y+.86,1.58,0x465f69)
  }
 }
 dining(f,yf[0])
 seminar(f,yf[1])
 stop('bowen-stairs','博闻楼 · 楼梯','沿楼梯上二楼，绕到下一段楼梯可继续上楼',hall,lo-1.12,yf[0],0,{minor:true,eye:true})
 stop('window','五楼看教学区','从博闻楼五楼朝教学区看',-10.23,-1.53,yf[4],-1.48,{eye:true,tilt:.088})
 f.finish()
}

function outside(f,draw){
 const {B,S,M,tag,P,stop}=f
 const v=1.47
 for(let t of [-1,1]){
  B(-15.41,v+t*1.84,.5,.18,.47,2.97,0x233136)
  B(-14.45,v+t*1.837,1.84,.119,.63,2.64,0x67848a)
  B(-14.52,v+t*1.767,.106,.062,1.52,.61,alloy)
  B(-14.45,v+t*1.759,1.86,.047,1.62,.098,0xf4cb47)
  B(-15.66,v+t*.91,.15,1.806,2.88,.53,0xb33130)
  tag(-15.742,v+t*.91,3.162,1.424,.464,pi/2,'入    口',null,'#fffbea')
  for(const y of [2.892,3.376])B(-15.745,v+t*.91,.028,1.764,y,.023,0xf4c058)
 }
 B(-15.27,v,.36,3.79,3.27,.38,iron)
 B(-15.73,v,.093,3.85,2.807,.076,0x232829)
 // Overlapping clear vinyl strips, parted at the centre of the doorway.
 const material=new T.MeshPhongMaterial({color:0xcadcd8,opacity:.169,side:T.DoubleSide,transparent:true,depthWrite:false})
 for(let t of [-1,1])for(let k=0;k<5;k++){
  const at=v+t*(1.624-k*.283),height=2.094-.105*k
  const curtain=new T.Mesh(new T.PlaneGeometry(.295,height),material)
  const [x,z]=P(-15.675+.013*(k%2),at)
  curtain.rotation.y=-f.a-pi/2
  curtain.position.set(x,2.807+f.base-height/2,z);draw.details.add(curtain)
  M(-15.681,at+t*.135,.013,.009,2.807-height,height,0x9badb0)
 }
 const disk=new T.CylinderGeometry(1,1,1,48)
 for(let j=-1;j<=1;j++){
  const at=v+j*1.944
  for(let t of [-1,1])B(-18.347,at+t*.384,.1,.092,4.412,.65,iron)
  for(const [u,r,d,color] of [[-18.47,.907,.222,0xc96827],[-18.599,.871,.052,0xfff1de],[-18.629,.814,.025,0xeb811b]]){
   const [x,z]=P(u,at)
   draw.add(disk,x,5.641,z,r,d,r,color,f.a+pi/2,pi/2)
  }
  tag(-18.667,at,5.64,1.541,1.446,pi/2,'博味堂'[j+1],null,'#fffbef')
 }
 for(let j=0;j<3;j++){
  const h=[.461,.551,.65][j]
  B(-18.04+1.2*j,v,1.21,3.64,.035,h-.035,0xbdb9ae)
  M(-18.55+1.2*j,v,.062,3.64,h,.007,iron)
 }
 const g=draw.room(...f.P(shoulder+15.21,0),f.a)
 serviceWall(g,draw)
 g.finish()
 stop('bowen-front','博闻楼 · 博味堂','从三块橙色圆牌下方的入口进入食堂',-23.43,v,.397,pi/2,{eye:true,tilt:-.462})
 stop('bowen-door','博闻楼 · 食堂门外','沿雨棚下的小台阶走进食堂',-21.32,v,.49,pi/2,{eye:true,tilt:-.49,minor:true})
}
function serviceWall(f,draw){
 const {B,S,M,tag,P}=f
 // Move the wash trough and condensers with the south return.
 B(-15.3,16.72,.17,6.90,2.17,4.65,0xe8e6dc)
 B(-15.42,15.26,.081,3.92,2.18,4.62,0xaa6250)
 for(let j=0;j<3;j++){
  const z=17.63+j*.98
  B(-15.42,z,.096,.89,2.59,3.52,iron)
  for(let i=0;i<4;i++)B(-15.494,z,.083,.88,2.68+i*.85,.774,i%2?0x829792:0x607880)
 }
 for(const z of [17.99,19.38]){
  B(-15.62,z,.57,1.16,4.28,.89,0xdbd8ce)
  B(-15.937,z,.054,.822,4.36,.724,0x807e76)
  for(let j=0;j<10;j++)M(-15.98,z,.041,.8,4.4+j*.067,.024,0xd5d4cc)
  B(-15.49,z+.51,.085,.087,2.29,2.4,0xb5b6ae)
 }
 B(-15.5,18.57,.082,3.04,5.89,.099,0xb9c1bd)
 B(-15.5,20.03,.082,.093,2.21,3.74,0xc6c8c2)
 B(-16,15.44,.74,4.45,2.94,.17,alloy)
 S(-16,15.44,.81,4.45,2.25,3.36)
 for(let t of [-1,1]){
  B(-16+t*.34,15.44,.082,4.48,3.09,.11,0xe0e3df)
  B(-16,15.44+t*1.92,.58,.094,2.22,.74,iron)
 }
 for(let j=-2;j<=2;j++){
  const z=15.44+j*.77
  M(-15.77,z,.037,.038,3.1,.39,alloy);M(-15.92,z,.31,.034,3.47,.05,alloy)
  M(-16,z,.42,.65,3.11,.02,0x5d7a7f)
 }
 B(-15.83,15.1,.077,3.32,3.77,.97,0x2e7699)
 for(let j=0;j<5;j++){
  M(-15.91,13.83+j*.63,.073,.56,3.84,.65,0xe1efef)
  for(let i=0;i<3;i++)M(-15.966,13.83+j*.63,.051,.43,3.95+i*.12,.055,i===2?0xb77058:0x669388)
 }
 for(let i=0;i<5;i++){
  const [x,z]=P(-15.85,17.78+.53*i)
  draw.add(draw.orbG,x,2.59,z,.38,.38+.08*Math.cos(i),.42,i%2?0x617940:0x576538)
 }
 draw.tube(...P(-19.28,22.1),.373,2.41,.012,0x55595a,true)
}

function dining(f,y){
 const {M,S,solid,lamp,tag,stop}=f
 for(let j=0;j<4;j++){
  const u=-12.58+j*3.54
  solid(u,-11.25,3.53,2.59,y,2.86,0xf2e8d6)
  M(u,-9.93,3.31,.09,y+.96,1.31,0x394f50)
  M(u,-9.71,3.48,.64,y+.9,.116,alloy)
  M(u,-9.87,3.47,.12,y+2.17,.53,j%2?0x497469:0x9c483e)
  tag(u,-9.795,y+2.43,2.25,.42,0,'取餐窗口',null,'#fffae7')
  for(let i=-2;i<=2;i++){
   M(u+i*.59,-9.59,.52,.39,y+1.02,.063,0xabc0be)
   M(u+i*.59,-9.59,.46,.34,y+1.08,.052,[0xcd8547,0x8d9f50,0xc76039][(i+j+2)%3])
  }
 }
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const u=-13.04+i*3.86,v=-6.89+j*2.89
  if(i===2)continue
  S(u,v,2.23,1.84,y,y+.87)
  M(u,v,2.43,.85,y+.72,.076,0xe5dcbf)
  for(let t of [-1,1]){
   M(u+t*.79,v,.09,.086,y,.76,alloy);M(u+t*.79,v,.091,1.65,y,.085,alloy)
   M(u,v+t*.774,2.2,.34,y+.42,.073,j%2?0x49827a:0xb5764d)
   for(let s of [-1,1])M(u+s*.79,v+t*.77,.08,.07,y,.43,alloy)
  }
  lamp(u,v,3.36,1.8)
 }
 tag(2.5,-10.76,2.83,2.22,.44,0,'楼梯  ↑','#305859','#ecf6eb')
 stop('bowen','博闻楼 · 一楼食堂','进门后左侧有取餐窗口，向里走可到楼梯',-5.32,1.52,y,pi,{eye:true})
}
function seminar(f,y){
 const {M,slab,solid,stop,tag,lamp}=f
 for(const [l,r] of [[-12.64,-6.44],[-4.04,4.24]])slab(-1.52,(l+r)/2,.22,r-l,y,3.03)
 slab(-1.52,-5.24,.22,2.4,y+2.53,.51)
 tag(-1.37,-5.24,y+2.77,2.17,.42,-pi/2,'综合教室','#26645e','#ffffff')
 M(-14.94,-5.24,.14,8.63,y+.74,1.82,0x285858)
 M(-14.828,-5.24,.094,4.05,y+.8,1.72,0x29444b)
 M(-14.762,-5.24,.039,3.86,y+.914,1.49,0xd2e0d4)
 solid(-13.41,-3.47,1.1,1.32,y,.95,oak)
 for(const t of [-1,1])for(let j=0;j<3;j++)for(let k=0;k<5;k++){
  const u=-11.42+k*1.83,v=-5.24+t*(2.03+1.93*j)
  solid(u,v,.64,1.74,y,.78,0x779594)
  M(u,v,.72,1.85,y+.78,.063,0xd5b084)
  for(let b of [-1,1]){
   M(u+.49,v+b*.437,.41,.58,y+.41,.074,0x746c62)
   M(u+.68,v+b*.437,.08,.59,y,.92,0x536563)
  }
  if(k%2===0)lamp(u,v,6.66,1.28)
 }
 stop('seminar','博闻楼 · 二楼综合教室','沿中间通道走到讲台',-2.48,-5.24,y,-pi/2,{eye:true})
 stop('seminar-door','二楼综合教室门外','穿过楼梯旁的走廊',.61,-5.24,y,-pi/2,{eye:true,minor:true})
}

function dorm(f,y,v){
 const {S,M,slab,solid,tag,lamp,stop}=f
 // This is a furnished, unoccupied example, not a particular student's room.
 for(let s of [-1,1]){
  slab(-2.2,v+s*2.56,.2,3.29,y,3.42)
  slab(-9.18,v+s*2.6,.14,3.2,y,.84)
  S(-9.18,v+s*2.6,.12,3.21,y+.81,y+2.54)
  for(let j=0;j<5;j++)M(-9.18,v+s*(1+.78*j),.088,.082,y+.82,1.76,iron)
  M(-9.18,v+s*2.6,.13,3.2,y+2.47,.9,enamel)
  M(-2.2,v+s*.94,.27,.11,y,2.62,iron)
  M(-2.84,v+s*.94,1.36,.071,y,2.58,0x648a91)
  for(let j=0;j<2;j++){
   const u=-4.52-2.63*j,z=v+s*2.23
   S(u,z,2.14,1.14,y,y+2.33)
   for(let t of [-1,1])for(let b of [-1,1])M(u+t*1.024,z+b*.514,.058,.061,y,2.25,iron)
   for(const h of [.42,1.71]){
    M(u,z,2.09,1.11,y+h,.092,0x46616d)
    M(u,z,2,1.04,y+h+.093,.105,0xdfedee)
    M(u-.32,z,1.34,.983,y+h+.202,.076,j?0x7896b1:0x829dab)
    M(u-.746,z,.441,.943,y+h+.28,.13,0x577583)
    M(u+.707,z,.375,.772,y+h+.21,.109,0xf0eee7)
   }
   for(let r=0;r<6;r++)M(u+.63,z-s*.58,.43,.053,y+.25+r*.28,.041,alloy)
   for(let t of [-1,1])M(u+.63+t*.218,z-s*.58,.042,.069,y,1.86,iron)
   for(let h of [1.995,2.201])M(u-.382,z-s*.52,1.36,.055,y+h,.059,iron)
   for(let t of [-1,1])M(u-.382+t*.659,z-s*.52,.04,.049,y+1.78,.46,iron)
  }
  solid(-5.89,v+s*3.77,4.92,.61,y,2.01,0xa9b9b7)
  for(let j=0;j<4;j++){
   const x=-7.69+j*1.21
   M(x,v+s*3.437,1.17,.037,y+.08,1.87,0xdce2d7)
   M(x+.43,v+s*3.39,.064,.088,y+.76,.28,iron)
  }
  const sink=v-2.61+s*.667
  solid(-10.36,sink,.79,1.14,y,.82,0xa6bfc2)
  M(-10.36,sink,.91,1.24,y+.82,.07,enamel)
  M(-10.36,sink,.64,.86,y+.89,.05,0x80999d)
  M(-10.72,sink,.064,.064,y+.91,.271,alloy)
  M(-10.59,sink,.291,.061,y+1.17,.057,alloy)
  M(-5.04,v+s*3.92,1.56,.43,y+2.47,.57,enamel)
  M(-5.04,v+s*3.68,1.4,.055,y+2.52,.11,iron)
  lamp(-5.96,v+s*1.81,y+3.14)
 }
 M(-5.93,v,.06,.06,y+2.71,.52,alloy)
 for(let i=0;i<3;i++)M(-5.93+.43*Math.cos(i*2.094),v+.43*Math.sin(i*2.094),.934,.134,y+2.71,.061,0x5e7d81,2.094*i)
 slab(-2.2,v,.2,2,y+2.56,.89)
 M(-9.18,v,.16,2.26,y+2.47,.92,enamel)
 stop('dorm','博闻楼 · 五楼宿舍示意','八个床位，沿中央过道到窗边看教学区',-2.58,v,y,-pi/2,{eye:true})
 stop('dorm-door','博闻楼 · 五楼走廊','从走廊走进宿舍示意间',.64,v,y,-pi/2,{minor:true,eye:true})
}
