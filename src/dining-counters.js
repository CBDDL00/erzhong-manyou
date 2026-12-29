import * as T from 'three'

// Facing the windows, from the long windows on the left to the side door.
// Based on the 2019 account linked in README. The five bays and dishes are
// illustrative. Keep the left stair outside the first bay on all floors.
const jade=0x21695a,red=0xb34032,blue=0x2b5972,ochre=0xa25424
const floors=[
 [
  ['面点汤粉','汤粉 · 拌面','noodles',jade],
  ['红区套餐','两荤两素','meal',red],
  ['绿区套餐','两荤两素','meal',jade],
  ['木桶饭','另有汤饭','wood',ochre],
  ['蛋包饭','番茄酱汁','egg',red]
 ],[
  ['烧味饭','叉烧 · 烧鸭','meal',blue],
  ['小炒','自选配菜','meal',blue],
  ['烤鸡','整只烤鸡','roast',ochre],
  ['炸鸡','鸡块 · 薯条','fries',red],
  ['粉面','汤粉 · 汤面','noodles',blue]
 ],[
  ['香炸小食','炸鸡 · 薯条','fries',red],
  ['烤鸡','整只烤鸡','roast',ochre],
  ['自选饭','自选荤素','meal',jade],
  ['双拼饭','双拼配菜','meal',jade],
  ['汤面','可加配菜','noodles',blue]
 ]
]
const steel=0xaab9bb,edge=0x506267,cream=0xfff4da,white=0xe7ede6
const center=i=>-12+3.71*i
const ink=color=>'#'+color.toString(16).padStart(6,'0')

// One printed fascia per bay, rendered through the existing sign cache.
function fascia([name,sub,kind,color],i){
 return (c,w,h)=>{
  c.save()
  c.scale(w/760,h/180)
  const fill=(col,x,y,a,b)=>{c.fillStyle=col;c.fillRect(x,y,a,b)}
  const label=(text,x,y,size,col)=>{
   c.fillStyle=col;c.font='bold '+size+'px "Microsoft YaHei",sans-serif'
   c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)
  }
  const gold='#ffda86',paper='#fff7df',paint=ink(color)
  fill(paint,0,0,760,180)
  fill(gold,0,173,760,7)
  fill(paper,0,0,122,173)
  label('0'+(i+1),61,70,69,paint)
  label('窗 口',61,127,25,paint)
  label(name,379,64,76,paper)
  label(sub,379,139,31,gold)
  // Small pictograms readable from across the tables.
  c.translate(660,86)
  c.strokeStyle=paper;c.lineWidth=7;c.lineJoin=c.lineCap='round'
  c.beginPath()
  if(kind==='fries'){
   c.moveTo(-45,-9);c.lineTo(-32,49);c.lineTo(32,49);c.lineTo(45,-9)
   c.quadraticCurveTo(0,15,-45,-9)
   for(let j=-2;j<=2;j++){c.moveTo(j*17,-21);c.lineTo(j*21,-46+j%2*8)}
  }else if(kind==='roast'){
   c.moveTo(20,6);c.bezierCurveTo(16,-23,-6,-62,-39,-33)
   c.bezierCurveTo(-69,0,-25,21,4,21);c.closePath()
   c.moveTo(13,15);c.lineTo(32,34)
   c.bezierCurveTo(30,54,51,50,45,38);c.bezierCurveTo(64,33,50,14,39,26);c.lineTo(23,10)
  }else{
   c.moveTo(-55,0);c.quadraticCurveTo(0,87,55,0);c.closePath()
   c.moveTo(-19,49);c.lineTo(19,49)
   if(kind==='noodles'){
    for(let j=-1;j<=1;j++){c.moveTo(j*24,-13);c.bezierCurveTo(j*24+12,-32,j*24-12,-32,j*24,-50)}
   }else{
    c.moveTo(-45,-10);c.quadraticCurveTo(0,-69,45,-10)
   }
  }
  c.stroke();c.restore()
 }
}

export function diningCounters(f,k,y,h,accent,lunches){
 const {M,S,tag,solid}=f
 const menus=floors[k]
 // Recess the kitchen instead of painting a black opening on the wall.
 // The counter edge is also the collision boundary for the tray rail.
 const mid=center(2)
 S(mid,-14.55,18.55,4,y+.102,y+h-.17)
 M(mid,-16.45,18.55,.2,y+.1,h-.25,0xe2dfd2)
 M(mid,-14.77,18.55,3.48,y+2.46,h-2.61,0xe5deca)
 M(mid,-13.21,18.55,.76,y+.1,.91,edge)
 M(mid,-13.1,18.55,1.07,y+1,.083,steel)
 M(mid,-12.56,18.55,.041,y+1.002,.045,white)
 M(mid,-12.78,18.55,.068,y+.91,.045,edge)
 M(mid,-13.16,18.55,.22,y+2.29,.17,edge)
 M(mid,-13.14,18.55,.24,y+2.28,.02,cream,0,true)
 for(let i=0;i<=5;i++){
  const x=center(i)-1.855
  M(x,-14.78,.116,3.48,y+.1,h-.25,0xe1dece)
  M(x,-13.01,.113,.12,y+1.08,1.32,steel)
 }
 for(const [i,menu] of menus.entries()){
  const u=center(i),color=menu[3]
  M(u,-12.99,3.64,.18,y+2.415,.934,edge)
  tag(u,-12.892,y+2.88,3.57,.85,0,'',fascia(menu,i),'#fff')
  M(u,-12.812,3.62,.07,y+.22,.712,color)
  M(u,-12.767,3.62,.025,y+.29,.025,0xe5ba6c)
  for(const dx of [-1.21,0,1.21])M(u+dx,-12.69,.046,.252,y+.92,.086,steel)
  M(u,-13.022,3.66,.045,y+1.86,.045,steel)
  // Warm task lighting, tiled back wall, extractor and prep shelf.
  M(u,-15.97,3.65,.79,y+.1,.92,0x74878a)
  M(u,-15.95,3.65,.87,y+.99,.08,steel)
  M(u,-15.91,3.65,.91,y+2.06,.36,0x859397)
  M(u,-15.43,3.58,.065,y+2.08,.041,cream,0,true)
  M(u,-16.324,3.62,.06,y+1.07,.98,0xc2d3cc)
  for(let j=0;j<3;j++)M(u,-16.288,3.62,.018,y+1.26+j*.235,.013,0x8a9b99)
  M(u,-16.12,3.49,.41,y+1.59,.055,edge)
  // Floor line breaks at each service point.
  M(u,-12.04,2.87,.068,y+.108,.005,0xecba4f)
 }
 // Leave a clear route around the right end to the tables behind the kitchen.
 const x=6.19
 solid(x,-13.07,2.62,.96,y+.105,.89,accent)
 M(x,-13.07,2.69,1,y+.995,.083,white)
 M(x,-13.5,2.62,.125,y+1.078,1.36,0xd6e2db)
 tag(x,-13.425,y+2.14,2.54,.49,0,k===2?'取 筷  ·  加 饭':'餐 具 自 取',ink(accent),'#fff9df')
 M(x,-13.32,2.55,.43,y+1.841,.041,cream,0,true)
 // The return is on the back face away from the queue.
 solid(1.87,-16.91,3.61,.72,y+.105,.81,edge)
 M(1.87,-16.95,3.68,.85,y+.915,.07,steel)
 tag(1.87,-16.57,y+2.14,3.52,.54,Math.PI,'餐 具 回 收',ink(accent),'#fff9df')
 for(let i=0;i<3;i++){
  const u=.69+1.18*i
  M(u,-16.94,1.07,.636,y+.98,.073,0x637276)
  M(u,-16.94,.98,.56,y+1.05,.011,0x344449)
  tag(u,-17.282,y+.62,.93,.254,Math.PI,['筷 勺','餐 盘','剩 饭 菜'][i],'#36474b','#fff9df')
 }
 M(-2.2,-16.59,3.36,.085,y+1.06,1.56,edge)
 tag(-2.2,-16.642,y+1.84,3.24,1.45,Math.PI,'',bulletin(menus,accent),'#fff')
 f.detail(mid,-13.5,y+1.3,30,()=>counterDetails(f,y,menus,k,lunches))
}

function bulletin(menus,accent){
 return (c,w,h)=>{
  c.save()
  c.fillStyle='#fff9e9';c.fillRect(0,0,w,h)
  c.fillStyle=ink(accent);c.fillRect(0,0,w,74)
  c.fillStyle='#fff';c.font='bold 42px "Microsoft YaHei",sans-serif'
  c.textAlign='center';c.fillText('学生食堂公示栏',w/2,52)
  c.fillStyle='#283e44';c.font='bold 30px "Microsoft YaHei",sans-serif'
  c.textAlign='left'
  menus.forEach(([name],i)=>c.fillText('0'+(i+1)+'   '+name,34,119+i*48))
  c.fillStyle=ink(accent);c.fillRect(w/2,95,3,h-119)
  const notes=['取餐前请洗手','按需取餐，珍惜粮食','餐后请分类归还餐具']
  notes.forEach((line,i)=>c.fillText(line,w/2+36,146+i*68))
  c.restore()
 }
}

// The readers are scenery. A single small display texture serves all five.
function displays(){
 const canvas=document.createElement('canvas')
 canvas.width=192;canvas.height=80
 const c=canvas.getContext('2d')
 c.fillStyle='#a8e5bb';c.fillRect(0,0,192,80)
 c.fillStyle='#1b413b';c.font='bold 40px "Microsoft YaHei",sans-serif'
 c.fillText('请刷卡',9,54)
 c.strokeStyle=c.fillStyle;c.lineWidth=5
 for(let j=0;j<3;j++){
  c.beginPath();c.arc(135,40,16+j*12,-.68,.68);c.stroke()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map})
}

// Small props share five draw calls per storey and load only near the hall.
function counterDetails(f,y,menus,k,lunches){
 const group=new T.Group()
 group.position.set(f.x,f.base+y,f.z)
 group.rotation.y=-f.a
 const sets=new Map(),obj=new T.Object3D()
 function stamp(shape){
  const items=[]
  sets.set(shape,items)
  return (x,z,w,d,b,h,col,lean=0)=>{
   obj.position.set(x,b+h/2,z)
   obj.scale.set(w,h,d)
   obj.rotation.z=lean
   obj.updateMatrix()
   items.push([obj.matrix.clone(),col])
  }
 }
 const box=stamp(new T.BoxGeometry()),oval=stamp(new T.SphereGeometry(.5,7,5))
 const pot=stamp(new T.CylinderGeometry(.5,.5,1,10)),bowl=stamp(new T.CylinderGeometry(.5,.29,1,10))
 const face=new T.PlaneGeometry(),screen=stamp(face)
 const dark=0x283c40,silver=0xd0d9d7,clay=0x9f522a,gold=0xfab733
 function stack(x,z,b,n){
  for(let j=0;j<n;j++)bowl(x,z,.23,.23,b+j*.032,.094,j%2?white:silver)
 }
 function urn(x,z,b,open=false){
  pot(x,z,.49,.49,b,.36,edge)
  pot(x,z,.502,.502,b+.042,.29,steel)
  pot(x,z,.535,.535,b+.36,.035,silver)
  if(open){
   pot(x,z,.483,.483,b+.39,.01,dark)
   oval(x,z,.466,.466,b+.353,.13,cream)
   oval(x+.081,z+.02,.108,.065,b+.446,.135,white,-.51)
   box(x+.162,z+.02,.036,.022,b+.55,.18,white,-.51)
  }else pot(x,z,.112,.112,b+.395,.064,dark)
  for(const t of [-1,1])box(x+t*.277,z,.093,.126,b+.236,.048,dark)
 }
 function reader(x){
  box(x,-12.8,.268,.274,1.083,.044,dark)
  box(x,-12.86,.047,.047,1.1,.265,edge)
  box(x,-12.86,.325,.122,1.29,.272,dark)
  screen(x,-12.797,.28,1,1.398,.12,0xffffff)
  box(x,-12.792,.156,.018,1.345,.018,cream)
  box(x+.118,-12.792,.026,.018,1.341,.026,0xffb335)
 }
 function dish(x,kind,j){
  const z=-12.99
  if(kind==='noodles'){
   bowl(x,z,.336,.336,1.083,.145,white)
   pot(x,z,.3,.3,1.211,.02,clay)
   oval(x,z,.24,.24,1.225,.049,0xf7d78b)
   oval(x-.055,z+.07,.1,.058,1.24,.056,0x62a047)
   oval(x+.06,z,.104,.116,1.235,.046,cream)
   oval(x+.06,z,.06,.07,1.268,.028,gold)
  }else if(kind==='wood'||kind==='egg'){
   const wood=kind==='wood'
   pot(x,z,.38,.38,1.083,wood?.149:.036,wood?0xb5793c:white)
   if(wood)pot(x,z,.388,.388,1.124,.021,edge)
   const b=wood?1.213:1.104
   oval(x,z,.32,.29,b,.121,wood?cream:gold)
   for(let i=-1;i<=1;i++)oval(x+i*.064,z,wood?.093:.026,.168,b+.088,.045,wood?clay:0xca3722)
  }else{
   box(x,z,.51,.425,1.083,.074,edge)
   box(x,z,.548,.45,1.14,.029,silver)
   box(x,z,.493,.394,1.165,.015,dark)
   if(kind==='roast'){
    oval(x,z,.364,.318,1.156,.224,clay)
    for(const t of [-1,1]){
     oval(x+t*.132,z+.082,.124,.15,1.19,.181,0xce712d,-t*.53)
     oval(x+t*.187,z+.092,.059,.077,1.308,.08,cream,-t*.53)
    }
   }else if(kind==='fries'&&j%2===0){
    for(let i=0;i<16;i++)box(x+(i%8-3.5)*.047,z+(i<8?.069:-.072),.039,.164,1.174,.088+(i%3)*.024,gold,Math.sin(i)*.46)
   }else{
    const fried=kind==='fries'
    const col=fried?0xe49935:[clay,0x679142,0xe6ae43,0xad4e2e,0x82ae46][j]
    const garnish=[0xe09260,0xb7cc58,0xe54a28,0xe68552,0x509649][j]
    for(let i=0;i<9;i++){
     const a=x+(i%3-1)*.139,b=z+(Math.floor(i/3)-1)*.115,t=Math.cos(i*4+j)
     if(fried||j===0)oval(a,b,.156,.129,1.17,.11+.04*t,col)
     else box(a,b,.135,.118,1.18,.062+.014*t,i%4?col:garnish,.23*t)
     if(i%2)box(a,b,.069,.051,1.241,.051,fried?gold:garnish,t)
    }
   }
  }
 }
 for(const [i,[,,kind]] of menus.entries()){
  const u=center(i)
  reader(u+1.474)
  for(let j=0;j<5;j++)dish(u+(j-2)*.594-.153,kind,kind==='meal'?(j+i+k)%5:j)
  const side=i%2?-1:1
  for(let j=0;j<4;j++)stack(u+side*(-1.32+.289*j),-16.093,1.645,3+j%2)
  for(let j=0;j<4;j++){
   const x=u+side*(.26+.32*j)
   pot(x,-16.084,.196,.196,1.645,.226,[gold,clay,white,0x588e65][(j+i)%4])
   pot(x,-16.084,.211,.211,1.871,.044,dark)
  }
  urn(u-1.1*side,-15.851,1.07)
  stack(u+.94*side,-15.76,1.07,7)
  stack(u+1.22*side,-15.76,1.07,5)
 }
 for(let j=0;j<7;j++)box(5.334,-12.978,.603,.438,1.078+j*.032,.028,j%2?steel:silver)
 for(const t of [-1,1]){
  box(5.334+t*.144,-13.074,.266,.187,1.297,.004,edge)
  box(5.334+t*.144,-12.875,.266,.175,1.297,.004,edge)
 }
 for(let j=0;j<2;j++){
  const x=5.943+.319*j
  pot(x,-12.936,.244,.244,1.078,.24,edge)
  pot(x,-12.936,.25,.25,1.288,.032,silver)
  for(let i=0;i<12;i++)box(x+(i%6-2.5)*.031,-12.94+(i<6?.039:-.039),.015,.016,1.29,.158+.024*(i%3),j?clay:0xe6bc81,(2.5-i%6)*.076)
 }
 if(k===2)urn(6.95,-12.96,1.078,true)
 else for(let j=0;j<2;j++)stack(6.81+j*.307,-12.98,1.078,6+j)
 for(const [i,[x,z]] of lunches.entries()){
  box(x,z,.47,.323,.896,.029,steel)
  box(x,z,.492,.342,.925,.012,silver)
  oval(x-.121,z+.031,.204,.19,.933,.089,cream)
  for(let j=0;j<3;j++){
   const a=x+.036+.081*j
   box(a,z,.074,.23,.937,.006,edge)
   for(let n=-1;n<=1;n++)oval(a,z+.068*n,.066,.075,.941,.046,[clay,0x71a543,gold][(j+i)%3])
  }
  for(const dx of [.281,.303])box(x+dx,z,.009,.253,.896,.009,clay)
  bowl(x-.315,z-.128,.15,.15,.896,.087,white)
  pot(x-.315,z-.128,.137,.137,.982,.002,0xd3a04e)
 }
 const material=new T.MeshLambertMaterial({emissive:0x151008})
 const tint=new T.Color()
 for(const [geometry,items] of sets){
  const mesh=new T.InstancedMesh(geometry,geometry===face?displays():material,items.length)
  items.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint.setHex(c))})
  group.add(mesh)
 }
 return group
}
