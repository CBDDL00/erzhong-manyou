import * as T from 'three'

// Recollection, not a survey. Keep the shed within the strip of hardstanding
// between the east end of the rink and the path beside the ventilation grilles.
const x=149.6,z=200.11,half=2.95,depth=3.18,pi=Math.PI
export const storeOutline=[[x,z-half],[x,z+half],[x-depth,z+half],[x-depth,z-half]]
const wall=0xe8e6da,blue=0x27556a,trim=0x648894,iron=0x354958,white=0xf1f1e6
const orange=0xf38b3a,wood=0xc18a57

export function skateStore(draw){
 // Looking in from the lane, +u points towards the gym and +v back outside.
 const f=draw.room(x,z,-pi/2)
 const {B,M,S,slab,solid,tag,stop}=f
 B(0,-depth/2,half*2,depth,.045,.066,0x8d9898)
 slab(0,-depth+.07,half*2,.14,.06,3.13,wall)
 for(const t of [-1,1]){
  slab(t*(half-.07),-depth/2,.14,depth,.06,3.13,wall)
  slab(t*2.04,-.07,1.82,.14,.06,3.13,wall)
  B(t*2.04,.016,1.82,.044,.08,.42,trim)
  B(t*2.04,.023,1.82,.044,.51,.055,blue)
  B(t*1.135,.044,.096,.12,.09,2.42,iron)
  B(t*1.11,.113,.042,.025,.09,2.42,trim)
  B(t*2.945,-1.59,.052,3.19,.08,.48,trim)
 }
 slab(0,-.07,2.27,.14,2.49,.72,wall)
 slab(0,-1.45,6.13,3.64,3.16,.115,blue)
 for(let j=-12;j<=12;j++)B(j*.247,-1.45,.049,3.61,3.274,.035,trim,false)
 B(0,.34,6.14,.089,3.086,.188,blue)
 B(0,.39,6.14,.018,3.13,.025,0xa2c3c9)
 // Raised roller shutter. Keep the full opening clear below the bottom rail.
 S(0,0,2.23,.164,2.207,2.5)
 B(0,-.18,2.34,.38,2.42,.39,iron)
 for(let i=0;i<5;i++)M(0,.051,2.21,.057,2.225+.06*i,.055,0xaab7b8)
 M(0,.05,2.22,.082,2.207,.038,iron)
 B(0,.025,3.15,.096,2.594,.48,blue)
 tag(0,.082,2.835,3.04,.416,0,'轮 滑 社  ·  器 材 仓 库','#27556a','#fffbe7')
 // The blade can be seen on the walk south, before the front comes into view.
 B(2.66,.417,.061,.869,2.145,.845,iron)
 tag(2.696,.42,2.57,.795,.795,-pi/2,'',clubSign,'#fff')
 tag(2.624,.42,2.57,.795,.795,pi/2,'',clubSign,'#fff')
 B(2.66,.41,.075,.88,2.991,.049,iron)
 // Wayfinding visible from the original opening in the rink fence.
 B(-2.968,-1.52,.072,2.4,1.69,.514,blue)
 tag(-3.013,-1.52,1.946,2.29,.436,pi/2,'轮滑社仓库  →','#27556a','#fffbe7')
 B(-2.055,.04,1.23,.09,1.34,.901,blue)
 for(let j=0;j<8;j++)B(-2.055,.113,1.156,.108,1.396+.103*j,.045,trim,false)
 B(-2.055,.107,1.385,.24,1.273,.081,wall)
 // Small noticeboard on the lane side of the shutter.
 M(1.978,.044,1.067,.118,1.104,.875,iron)
 tag(1.978,.111,1.54,1.016,.823,0,'',notice,'#fff')
 f.zone(5,(u,v,y)=>Math.abs(u)<half&&v<=0&&v>=-depth&&y<3.16?.111:undefined,()=>'轮滑社 · 器材仓库')
 M(0,-1.5,5.59,2.97,.107,.004,0x688e8a)
 M(0,-.58,1.91,.98,.112,.013,iron)
 for(let j=-5;j<=5;j++)M(0,-.58+.08*j,1.88,.026,.125,.005,trim)
 f.lamp(0,-1.38,3.115,2.37,.245)
 // Shoe racks with a shared low bumper. No collision for individual wheels.
 S(0,-2.686,3.42,.669,.105,2.13)
 for(const u of [-1.67,0,1.67]){
  for(const v of [-2.98,-2.4])M(u,v,.053,.056,.11,2.02,iron)
 }
 for(const b of [.25,.89,1.53]){
  M(0,-2.69,3.41,.656,b-.061,.061,wood)
  M(0,-2.355,3.43,.036,b-.078,.077,blue)
 }
 M(0,-2.99,3.44,.064,2.178,.389,blue)
 tag(0,-2.946,2.37,3.36,.32,0,'用 后 归 位   ·   爱 护 器 材','#27556a','#fffced')
 // Sticks to the left, changing bench and low gear cubbies to the right.
 solid(-2.277,-2.604,.95,.751,.11,.145,iron)
 M(-2.277,-2.344,.916,.091,1.11,.083,blue)
 for(const t of [-1,1])M(-2.277+t*.41,-2.59,.05,.623,.232,1.01,trim)
 for(let i=0;i<5;i++){
  const u=-2.55+.132*i,v=-2.48-.08*(i%2),ht=1.42+.097*(i%3)
  M(u,v,.049,.04,.254,ht,i%2?blue:iron)
  M(u,v,.055,.047,.254+ht-.22,.222,i%2?white:orange)
  M(u+.132,v,.286,.042,.254,.078,iron,0,false,.12)
  for(let j=0;j<3;j++)M(u+.192+.025*j,v,.012,.045,.271,.079,white,0,false,.12)
 }
 solid(2.49,-1.61,.588,2.39,.47,.084,iron)
 for(let i=-1;i<=1;i++)M(2.49+i*.19,-1.61,.177,2.4,.553,.036,wood)
 for(let t of [-1,1])M(2.49,-1.61+t*.948,.536,.109,.11,.36,iron)
 for(let i=0;i<3;i++){
  const v=-2.24+.66*i
  M(2.51,v,.48,.583,.12,.271,blue)
  M(2.51,v,.505,.61,.39,.052,trim)
  M(2.264,v,.012,.173,.291,.054,iron)
 }
 for(let i=-1;i<=1;i++){
  M(2.748,-1.56+.49*i,.11,.065,1.643,.09,iron)
  M(2.704,-1.56+.49*i,.068,.067,1.72,.062,iron)
 }
 solid(-2.32,-.88,.846,1.034,.109,.118,blue)
 f.detail(0,-1.6,1,27,()=>gear(f))
 stop('skate-store','轮滑球场旁 · 轮滑社仓库','从体育馆和排球馆之间的小路进卷帘门，位置按校友回忆估绘',2.14,3.32,.095,pi+.536,{eye:true,tilt:-.03})
 stop('skate-rack','轮滑社 · 器材架','球杆在左侧，右边有换鞋长凳，转身可回到小路',0,-.14,.111,pi,{eye:true,tilt:.105})
 f.finish()
}

function clubSign(c,w,h){
 c.save()
 c.scale(w/256,h/256)
 c.fillStyle='#15586a';c.fillRect(0,0,256,256)
 c.strokeStyle='#91cecb';c.lineWidth=4;c.strokeRect(7,7,242,242)
 c.fillStyle='#fff8de'
 c.beginPath();c.moveTo(53,39);c.lineTo(122,39);c.lineTo(127,79)
 c.lineTo(185,95);c.quadraticCurveTo(204,100,204,120)
 c.lineTo(53,120);c.closePath();c.fill()
 c.fillStyle='#ef8941';c.fillRect(53,53,72,13);c.fillRect(48,124,162,7)
 for(let j=0;j<4;j++){
  c.beginPath();c.arc(67+41*j,149,15,0,2*pi);c.fill()
 }
 c.fillStyle='#fff8de';c.textAlign='center';c.font='bold 53px "Microsoft YaHei",sans-serif'
 c.fillText('轮滑社',128,225)
 c.restore()
}
function notice(c,w,h){
 c.save()
 c.fillStyle='#fff6db';c.fillRect(0,0,w,h)
 c.fillStyle='#225965';c.fillRect(0,0,w,51)
 c.textAlign='center';c.font='bold 29px "Microsoft YaHei",sans-serif'
 c.fillStyle='#fff';c.fillText('训 练 提 示',w/2,36)
 c.font='bold 24px "Microsoft YaHei",sans-serif';c.fillStyle='#254358'
 c.fillText('戴好头盔和护具',w/2,93)
 c.fillText('检查轮轴和鞋扣',w/2,134)
 c.fillStyle='#e68736';c.fillRect(26,164,w-52,8)
 c.restore()
}

function gear(f){
 const group=new T.Group()
 group.position.set(f.x,f.base,f.z)
 group.rotation.y=-f.a
 const shape=new T.Object3D(),parts=new Map()
 function part(geometry){
  const list=[]
  parts.set(geometry,list)
  return (u,v,y,w,d,h,color,lean=0)=>{
   shape.position.set(u,y,v)
   shape.scale.set(w,h,d)
   shape.rotation.z=lean
   shape.updateMatrix()
   list.push([shape.matrix.clone(),color])
  }
 }
 const block=part(new T.BoxGeometry()),oval=part(new T.SphereGeometry(.5,12,8))
 const wheel=part(new T.CylinderGeometry(.5,.5,1,12).rotateX(pi/2))
 const cone=part(new T.CylinderGeometry(.076,.5,1,12))
 const dark=0x1f3042,teal=0x40998f
 function skate(u,v,b,col,t){
  for(let j=0;j<4;j++){
   const x=u+(j-1.5)*.086
   wheel(x,v,b+.042,.084,.039,.084,dark)
   wheel(x,v+.019,b+.042,.061,.008,.061,col)
   wheel(x,v+.024,b+.042,.024,.005,.024,white)
  }
  block(u,v,b+.088,.341,.063,.025,trim)
  block(u,v,b+.113,.355,.131,.033,dark)
  oval(u+.056*t,v,b+.163,.266,.158,.121,col)
  block(u-.084*t,v,b+.216,.162,.156,.196,dark)
  block(u-.09*t,v,b+.314,.155,.147,.045,iron)
  block(u-.085*t,v,b+.268,.184,.164,.044,col)
  block(u-.006*t,v,b+.212,.052,.17,.103,white,-t*.56)
  block(u+.06*t,v,b+.191,.029,.154,.064,dark,-t*.41)
 }
 for(const [j,u] of [-1.256,-.419,.419,1.256].entries()){
  for(const b of [.25,.89]){
   const col=[orange,teal,white,0xe14d42][(j+(b>.3?1:0))%4]
   for(const t of [-1,1])skate(u+t*.191,-2.55,b,col,-t)
  }
  for(const t of [-1,1]){
   const x=u+t*.181
   const col=[orange,white,0x3586ae,0xd74b42][j]
   oval(x,-2.613,1.636,.314,.365,.211,col)
   oval(x,-2.601,1.572,.327,.373,.076,dark)
   for(const dx of [-.085,-.03,.03,.085])oval(x+dx,-2.51,1.699,.026,.118,.032,dark,-dx*4)
   oval(x,-2.474,1.594,.283,.171,.04,dark)
   for(const t of [-1,1])block(x+t*.119,-2.56,1.568,.016,.033,.073,dark,t*.31)
  }
 }
 // Paired pads hang from the hooks over the bench.
 for(const j of [-1,1]){
  const v=-1.56+j*.49
  block(2.685,v,1.61,.03,.073,.208,iron)
  oval(2.666,v,1.381,.16,.27,.386,dark)
  oval(2.598,v,1.38,.097,.219,.229,j<0?teal:trim)
  for(const b of [1.251,1.521])block(2.624,v,b,.041,.202,.039,iron)
 }
 for(let i=0;i<3;i++){
  const u=-2.509+.365*(i%2),v=i===2?-1.14:-.676
  for(let j=0;j<=i+1;j++){
   const y=.24+j*.041
   block(u,v,y,.321,.321,.025,orange)
   cone(u,v,y+.2,.273,.273,.39,orange)
   cone(u,v,y+.233,.177,.177,.134,white)
  }
 }
 const material=new T.MeshLambertMaterial({emissive:0x181613}),color=new T.Color()
 for(const [geometry,items] of parts){
  const mesh=new T.InstancedMesh(geometry,material,items.length)
  items.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.setHex(col))})
  group.add(mesh)
 }
 return group
}
