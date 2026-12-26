import * as T from 'three'

// North approach. Positive u is on the LEFT when walking in from Renmin
// East Road. Front elevation based on the SZTU visit photograph of 2021.
// Only the short vaulted canopy beside the gatehouse is covered.
const pi=Math.PI,steel=0xbcc7c6,stone=0xa6afad,rim=0xd2d8d4,kerb=0xc7c7bc
const road=0x737d86,gold=0xf4c24f
const shaft=new T.CylinderGeometry(1,1,1,10)
function pole(draw,f,p,q,r,color){
 const A=new T.Vector3(...p),B=new T.Vector3(...q),d=B.clone().sub(A)
 const length=d.length(),mid=A.add(B).multiplyScalar(.5)
 const [x,z]=f.P(mid.x,mid.z)
 const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
 const e=new T.Euler().setFromQuaternion(rotation,'YXZ')
 draw.add(shaft,x,mid.y,z,r,length,r,color,f.a-e.y,e.x,e.z)
}

// One transparent face for the calligraphy, raised edges and the blue roundel.
// The underlying granite joint lines continue behind every glyph.
function nameplate(draw,f){
 const w=4.08,h=7.44
 const canvas=document.createElement('canvas')
 canvas.width=1020;canvas.height=1860
 const ctx=canvas.getContext('2d')
 ctx.textAlign='center';ctx.textBaseline='middle'
 function gilt(text,x,y,font,limit){
  ctx.font=font
  ctx.shadowColor='rgba(17,23,28,0.77)';ctx.shadowBlur=12;ctx.shadowOffsetX=5;ctx.shadowOffsetY=12
  ctx.fillStyle='#533c16';ctx.fillText(text,x+3,y+4,limit)
  ctx.shadowColor='transparent'
  ctx.fillStyle='#a46e28'
  for(let i=6;i>0;i--)ctx.fillText(text,x+i*.49,y+i,limit)
  const height=parseInt(font.match(/([0-9]+)px/)[1])
  const color=ctx.createLinearGradient(0,y-height*.5,0,y+height*.49)
  for(const [v,c] of [[0,'#f2ca74'],[.36,'#fff1b5'],[.56,'#f3bf50'],[.84,'#ffe29b'],[1,'#b98a42']])color.addColorStop(v,c)
  ctx.fillStyle=color;ctx.fillText(text,x,y,limit)
 }
 Array.from('珠海市第二中学').forEach((ch,k)=>gilt(ch,457,220+209*k,'bold 191px KaiTi, STKaiti, FangSong, "Microsoft YaHei", serif',194))
 const cx=807,cy=176,r=110
 ctx.beginPath();ctx.arc(cx,cy,r,0,pi*2)
 ctx.shadowColor='#172334a3';ctx.shadowBlur=9;ctx.shadowOffsetX=5;ctx.shadowOffsetY=9
 ctx.fillStyle='#11418b';ctx.fill();ctx.shadowColor='transparent'
 ctx.beginPath();ctx.moveTo(cx-87,cy-66)
 ctx.bezierCurveTo(cx+43,cy-72,cx+119,cy-19,cx+71,cy+24)
 ctx.bezierCurveTo(cx+35,cy+55,cx-83,cy+20,cx-68,cy+77)
 ctx.lineWidth=16;ctx.lineCap='round';ctx.strokeStyle='#ffce3d';ctx.stroke()
 gilt('ZHUHAI  NO.2',807,342,'bold 54px Arial, sans-serif',316)
 gilt('MIDDLE SCHOOL',807,410,'bold 53px Arial, sans-serif',336)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.14,transparent:true,depthWrite:false}))
 const [x,z]=f.P(8.38,2.934)
 mesh.position.set(x,3.88,z);mesh.rotation.y=pi-f.a
 draw.details.add(mesh)
}
function granite(f,u,v,w,d,h,nx,ny){
 const {B,S}=f
 // Each panel has a separate chamfer shadow and a slightly different colour.
 B(u,v,w-.057,d-.057,.045,h-.06,0x737e7e)
 S(u,v,w,d,0,h)
 const tones=[0xb1b8b5,0xb8bfbd,0xb9bdb6,0xb5b9b6,0xb2b8b8,0xadb4b3]
 for(let j=0;j<ny;j++){
  const dy=(h-.06)/ny
  for(let k of [-1,1]){
   for(let i=0;i<nx;i++){
    const col=tones[(j*31+i*23+i*j*3+ny)%tones.length]
    B(u+w*((i+.5)/nx-.5),v+k*(d/2-.008),w/nx-.013,.042,.052+j*dy,dy-.014,col)
   }
   const nz=Math.ceil(d/1.22)
   for(let i=0;i<nz;i++)B(u+k*(w/2-.008),v+d*((i+.5)/nz-.5),.041,d/nz-.014,.052+j*dy,dy-.014,tones[(j+i)%6])
  }
 }
 B(u,v,w+.045,d+.046,h-.036,.067,0xc2c7c6)
}
function gatehouse(draw,f){
 const {B,P,S,slab}=f
 granite(f,8.38,3.43,4.08,.92,7.61,5,9)
 granite(f,10.54,3.71,.29,3.26,7.37,1,9)
 B(10.417,2.59,.056,.74,1.18,6.12,0x536063)
 granite(f,6.49,4.52,.39,2.08,6.77,1,8)
 B(8.26,4.63,4.23,1.51,6.47,.31,stone)
 nameplate(draw,f)
 // Offset glazed porter's room tucked under the stone return.
 const u=5.55,v=6.25
 slab(u,v,2.05,4.91,.042,4.02,0x44565d)
 B(u,v,2.18,5.04,.06,.59,stone)
 B(u,v,2.21,5.06,2.86,1.39,stone)
 B(u,v,2.34,5.16,4.25,.132,rim)
 B(u,v,2.06,4.89,4.382,.04,0x758286)
 for(const k of [-1,1]){
  for(let i=-1;i<=1;i++)B(u+i*.654,v+k*2.46,.616,.061,.64,2.21,0x253f51)
  for(let i=-3;i<=3;i++)B(u+k*1.034,v+i*.682,.644*.08,.645,.64,2.21,0x274857)
  for(let y of [.59,2.23,2.82]){
   B(u,v+k*2.476,2.14,.082,y,.068,0x202f39)
   B(u+k*1.05,v,.084,5,y,.068,0x202f39)
  }
  for(let a of [-1,1])B(u+k*1.016,v+a*2.425,.26,.267,.042,4.29,0xb7bfbd)
  for(let y of [3.48,4.12]){
   B(u,v+k*2.535,2.2,.012,y,.013,0x6b7574)
   B(u+k*1.108,v,.012,5.046,y,.013,0x6b7574)
  }
 }
 B(8.35,6.65,3.78,4.32,.04,3.73,stone)
 B(8.35,6.65,3.95,4.43,3.77,.18,rim)
 S(8.35,6.65,3.86,4.4,0,3.95)
 // Low kerb and clipped two-tone planting in front of the lettering.
 const plant=(u,v,y,w,h,d,c,a=0)=>{
  const [x,z]=P(u,v)
  draw.add(draw.ballG,x,y,z,w,h,d,c,a)
 }
 slab(8.17,1.94,4.87,2.06,.048,.294,kerb)
 B(8.17,1.94,4.69,1.9,.343,.038,0x574739)
 for(let i=0;i<12;i++){
  plant(6.13+.363*i,1.34,.573,.39,.29,.44,[0x83a436,0x9cb843,0x94aa37][i%3],i)
  plant(6.12+.36*i,1.92,.63,.48,.331,.408,[0x54713b,0x456536][i%2],i)
 }
 for(let i=0;i<7;i++)plant(6.49+.56*i,2.34,.79,.654,i===1?.84:.55,.56,[0x754451,0x457039,0x466d36][i%3],i)
 slab(5.05,2.84,1.49,1.74,.044,.281,kerb)
 for(let i=0;i<4;i++)plant(4.6+i*.32,2.97,.62,.478,.412+.19*Math.sin(i),.58,i===1?0x743947:0x537031,i)
 // Low granite plinth and a short metal return up to the annex jamb.
 // The vehicle gate folds back against the masonry on this side.
 granite(f,-5.446,5.32,1.185,1.15,2.43,2,4)
 B(-5.446,5.32,1.27,1.25,2.43,.087,0xbfc6c4)
 slab(-7.355,5.32,2.66,.51,.038,.52,stone)
 B(-7.355,5.32,2.68,.63,.553,.079,kerb)
 for(let j=0;j<=15;j++)B(-6.08-j*.167,5.32,.047,.074,.61,1.063,0x4e666b)
 for(const y of [.71,1.53,1.673])B(-7.355,5.32,2.67,.093,y,.068,0x465e62)
 S(-7.355,5.32,2.66,.148,.59,1.74)
 slab(-7.32,4.496,2.45,1.028,.045,.345,kerb)
 B(-7.32,4.49,2.25,.849,.39,.05,0x78624c)
 for(let i=0;i<6;i++)plant(-6.39-i*.368,4.46,.597,.36,.372,.423,i%2?0x487453:0x67924b,i)
}

// A barrel edge on the narrow pedestrian canopy. Ribs and the tinted
// infill share the same section, leaving the vehicle lane open to the sky.
function passage(draw,f){
 const {P,B,S}=f
 const section=[[4.56,3.28],[2.42,3.28]]
 for(let i=1;i<=12;i++){
  const a=pi*i/24
  section.push([2.42-.94*Math.sin(a),2.34+.94*Math.cos(a)])
 }
 const points=[],v0=3.19,v1=9.27
 function point([u,y],v){const [x,z]=P(u,v);return [x,y,z]}
 for(let i=1;i<section.length;i++){
  const p=section[i-1],q=section[i]
  points.push(...point(p,v0),...point(p,v1),...point(q,v0),...point(q,v0),...point(p,v1),...point(q,v1))
  for(let j=0;j<=6;j++){
   const v=v0+(v1-v0)*j/6
   pole(draw,f,[...p,v],[...q,v],j%3===0?.066:.041,0xd6ddda)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals()
 const canopy=new T.Mesh(g,new T.MeshStandardMaterial({color:0xb6d9d7,roughness:.38,side:T.DoubleSide,opacity:.68,transparent:true,depthWrite:false}))
 canopy.receiveShadow=true;draw.details.add(canopy)
 for(const [u,y] of [section[0],section[1],section[7],section.at(-1)])B(u,6.23,.053,6.17,y-.035,.081,rim)
 for(const v of [v0,6.23,v1]){
  draw.tube(...P(1.48,v),.074,.069,2.326,steel)
  draw.tube(...P(1.48,v),.128,.074,.158,0x77828a)
  S(1.48,v,.161,.161,0,2.48)
 }
 // Two open lanes, clear of the folding gate and the planter.
 for(const u of [1.57,2.93,4.29]){
  f.slab(u,5.98,.205,1.57,.082,.867,0x839497)
  B(u,5.98,.219,1.58,.949,.083,0xc6c9c1)
  B(u,5.54,.166,.482,1.033,.032,0x243742)
  B(u,5.16,.117,.014,.738,.054,0x55d99b)
  for(const v of [5.26,6.68])B(u,v,.223,.099,.09,.08,0x253e4b)
 }
 for(const u of [1.57,4.29]){
  for(const v of [-1.22,.52,2.26]){
   draw.tube(...P(u,v),.037,.088,.908,steel)
   draw.tube(...P(u,v),.181,.088,.052,0x7c898e)
   draw.tube(...P(u,v),.052,.919,.129,steel)
   S(u,v,.147,.147,.094,1.071)
  }
  B(u,.52,.019,3.49,.915,.059,0xb7343c)
  S(u,.52,.038,3.49,.88,1.026)
 }
 B(3,6.14,2.97,6.58,.067,.02,0x9e9e94,false)
 for(let i=0;i<8;i++)B(3,3.51+i*.76,2.93,.016,.088,.004,0x777c78,false)
 // Retracted metal lattice at the opposite pier.
 for(let i=0;i<8;i++){
  const u=-4.73+i*.161
  for(const t of [-1,1]){
   B(u,5.32+t*.232,.052,.057,.149,1.264,steel)
   if(i<7)pole(draw,f,[u,.235,5.32+t*.229],[u+.16,1.295,5.32-t*.229],.027,0xc39b57)
  }
  B(u,5.32,.053,.54,1.4,.062,steel)
  B(u,5.32,.081,.556,.106,.085,0x47535b)
 }
 f.slab(-3.484,5.32,.303,.62,.093,1.43,0x626d71)
 B(-3.48,5,.221,.032,.69,.72,0xb79854)
 S(-4.24,5.32,1.27,.655,.04,1.54)
}

function approach(draw,f){
 const {P,B,S}=f
 // Level link from the public crossing through the old perimeter line.
 B(-.28,-17.49,9.31,40.91,.008,.061,road,false)
 B(-.28,-32.36,9.31,11.12,-.49,.521,road,false)
 B(-5.81,-32.84,1.73,10.21,-.502,.588,kerb,false)
 B(7.53,-32.43,6.35,10.87,-.5,.592,kerb,false)
 for(let i=-5;i<=5;i++)B(-.28+i*.745,-35.4,.385,3.01,.071,.011,0xeee9dd,false)
 for(let k of [-1,1])B(-.28+k*4.24,-18.34,.097,30.18,.072,.008,0xe4dfc9,false)
 for(let v=-30;v<-5;v+=5.06)B(-.28,v,.123,2.41,.071,.011,gold,false)
 B(-.28,-32.96,8.6,.214,.071,.012,0xf2eee5,false)
 // Paved apron directly in front of the smaller pedestrian canopy.
 B(2.79,1.28,15.62,7.31,-.06,.123,0x898c89,false)
 // Right kerb continues all the way from the crossing to the annex.
 B(-6.88,-11.35,3.89,33.01,-.05,.139,0xc6c4b9,false)
 B(-5.016,-11.35,.135,33.09,.077,.038,0xd3d5cf,false)
 for(let i=0;i<23;i++)B(-6.89,4.2-1.415*i,3.71,.021,.089,.005,0x9a9992,false)
 for(const u of [-6.13,-7.37])B(u,-11.33,.017,32.95,.089,.004,0xa9a89f,false)
 // Wrap the paving around the splayed window wall, and around the end
 // facing the courts. The original low building projected into this path.
 draw.poly([[-8.72,-4.45],[-8.72,-8.32],[-13.51,-10.22],[-18.84,-14.86],
  [-52.93,-14.86],[-52.93,-11.82],[-19.46,-11.82],[-14.45,-6.87]].map(p=>P(...p)),.016,.071,0xc1c1b9)
 B(-28.55,7.054,49.47,3.6,.018,.059,0xb9bab1,false)
 B(-30.14,5.73,43.36,.33,.076,.014,0x929998,false)
 for(const s of [-1,1]){
  B(-.21,s*3.1,8.92,.11,.075,.009,gold,false)
  B(-.21+s*4.46,0,.12,6.29,.075,.009,gold,false)
  for(let k=-3;k<=3;k++){
   const t=2.03*k,l=Math.max(-4.68,t-3.1),r=Math.min(4.25,t+3.1)
   draw.line(P(l,s*(l-t)),P(r,s*(r-t)),.087,.073,.009,gold,false)
  }
 }
 B(5.53,13.51,1.934,9.93,.03,.048,kerb,false)
 B(4.64,13.53,.137,9.72,.059,.066,0xd8ddcf,false)
 for(let i=0;i<5;i++)B(5.55,10.3+i*1.73,1.804,.034,.078,.008,0x989e9d,false)
 f.slab(8.53,15.54,3.93,13.09,.04,.296,kerb)
 B(8.53,15.54,3.71,12.96,.336,.051,0x735f48)
 for(let i=0;i<14;i++)for(let j=0;j<3;j++){
  const [x,z]=P(7.31+1.082*j+.075*Math.sin(i),9.54+i*.924)
  draw.add(draw.orbG,x,.74,z,.816,.553+.17*Math.sin(i*2+j)+j*.083,.81,[0x639147,0x428455,0x82a742,0x689a52][(i+3*j)%4],i*1.56)
 }
 S(8.53,15.54,3.93,13.09,.04,1.22)
 // White branching rail along the tree strip, visible on the left in the
 // January 2024 photograph. No visible rail crosses either lane.
 const edge=10.69
 for(let j=0;j<10;j++){
  const v=-27.29+2.502*j
  B(edge,v+1.251,.1,2.515,1.052,.08,rim)
  B(edge,v+1.251,.148,2.518,.115,.118,kerb)
  B(edge,v,.151,.16,.089,1.07,rim)
  for(let k=-1;k<=1;k++){
   const d=v+1.25+k*.763
   for(let t of [-1,1])pole(draw,f,[edge,.163,d],[edge,1.071,d+t*.315],.053,0xe1e3df)
  }
 }
 S(edge,-14.781,.14,25.02,.057,1.17)
 // Dense planting around the stone return, leaving the path in front clear.
 for(const [u,v,h] of [[13.14,1.7,9.63],[11.49,7.12,10.19],[8.24,12.36,9.4],[9.21,18.23,8.79]]){
  const [x,z]=P(u,v)
  draw.tube(x,z,.231,-.5,h+.4,0x654d3b)
  for(let i=0;i<10;i++){
   const a=i*2.37+u,du=1.92*Math.sin(a),dv=2.29*Math.cos(a),y=h+.97*Math.cos(i*1.68)
   const [px,pz]=P(u+du,v+dv)
   pole(draw,f,[u,.53*h,v],[u+du,y,v+dv],.112,0x68513a)
   draw.add(draw.ballG,px,y,pz,1.77,1.71,1.82,[0x477348,0x407750,0x56824b,0x5f8346][i%4],a)
  }
  draw.add(draw.ballG,x,h+1.3,z,2.61,2.13,2.94,0x48764a)
 }
 for(let k=0;k<72;k++){
  const v=-27.31+k*.405,[x,z]=P(11.26,v)
  draw.add(draw.orbG,x,.25,z,.485,.45+.24*Math.sin(k*1.51),.72,[0x4e7044,0x5b7645,0x426d4f][k%3],k)
 }
 for(let i=0;i<6;i++){
  const u=9.97+(i%2)*.26,v=-26.52+4.55*i,[x,z]=P(u,v),h=7.96+1.81*Math.sin(i*4.24)
  draw.tube(x,z,.193,.013,h,0x655643)
  for(let j=0;j<6;j++){
   const a=j*2.34+i,dx=2.15*Math.sin(a),dz=2.25*Math.cos(a)
   pole(draw,f,[u,h*.63,v],[u+dx,h+.493*Math.sin(j),v+dz],.086,0x665344)
   const [px,pz]=P(u+dx,v+dz)
   draw.add(draw.ballG,px,h+.837*Math.cos(j),pz,2.25,1.73,2.48,[0x456943,0x55813e,0x628945,0x54865b][(i+j)%4],a)
  }
  draw.add(draw.ballG,x,h+1.34,z,3.32,2.14,3.17,0x678447,i*.942)
  S(u,v,.381,.381,.05,h)
 }
}
export function northEntrance(draw,f){
 approach(draw,f)
 gatehouse(draw,f)
 passage(draw,f)
 f.stop('north-gate','人民东路 · 北大门','在门外看校名石、玻璃门岗和弧形雨篷',-1.46,-8.36,.095,.438,{eye:true,tilt:-.139})
 f.stop('gate-stone','北门 · 校名石近景','竖排校名和门岗相邻，右手边是步行通道',6.61,-3.315,.095,.172,{eye:true,tilt:-.32,minor:true})
 f.stop('gate-front','北门 · 石墙和弧形雨篷','朝校内看，右边为门岗旁的步行通道',3.28,-4.91,.095,.253,{eye:true,tilt:-.22,minor:true})
 f.stop('gate-right','北门 · 右侧矮楼','向右看两层附楼，靠门的楼角和校门齐平',1.59,-13.19,.095,-.526,{eye:true,tilt:-.093})
 f.stop('gate-path','门岗旁 · 步行通道','沿红带前行，经过弧形雨篷进入立德路',2.25,-2.89,.095,0,{eye:true,tilt:.008})
 f.zone(40,(u,v,h)=>h<1.8&&v>=-37.67&&v<10.4&&u>-6.51&&u<10.74 ? .095 : undefined,
  (u,v)=>v< -27.2?'北门外 · 人民东路':v< -3.68&&u>4.31?'北门外 · 林荫步道':u>1.33&&u<4.46&&v>2.94?'北大门 · 步行通道':'北大门')
}
