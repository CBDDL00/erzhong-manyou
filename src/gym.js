import {switchbacks} from './stairwells'
const white=0xecece6,navy=0x2a5268,blue=0x3d7d9a,steel=0x81969f,paint=0xf8f8e7,red=0xb84c41
const pi=Math.PI
export const ice=[135.02,200.78,22.35,6.04]
export const gymPath=[[118,193],[118,199.4],[120.57,203.76],[123.2,205.14],[150.98,205.14],[172.16,205.02],[197.69,204.64],[202.26,204.33],[210.25,201.28]]
export function gymWing(draw,pts){
 const f=draw.room(0,0),{B,M,S,slab,stop,lamp,zone,tag}=f
 const g=draw.room(135.05,186.52,pi),levels=[.095,6.317,11.56,16.82]
 const stair=switchbacks(g,[0],0,0,5.26,3,false,{front:-.01,turn:-6.09,back:-8.23,N:18,deck:k=>levels[k]})
 stair.render();g.finish()
 // Continuous end wall behind the court, with the staircase inside it.
 slab(135.31,196.34,26.66,.339,.017,6.37,white)
 for(const x of [123.94,128.72,141.04,145.93]){
  B(x,196.54,3.36,.124,1.4,3.41,navy)
  for(let j=-1;j<=1;j++)B(x+j*1.083,196.624,.997,.068,1.49,3.19,0x628799,false)
  B(x,196.68,3.36,.103,3.97,.088,white)
  B(x,196.66,3.68,.36,1.328,.113,white)
  M(x,196.12,3.35,.093,1.46,3.2,0x90acb6)
  M(x,196.048,3.44,.098,3.96,.09,white)
 }
 for(const [x,side] of [[122.15,-1],[148.43,1]]){
  // Keep opposite doors opposite the lobby. The north openings by the
  // clock remain clear, matching the aerial pass over the outdoor courts.
  for(const [a,b] of [[183.35,185.14],[187.83,196.37]])slab(x,(a+b)/2,.339,b-a,.016,6.32,white)
  slab(x,186.485,.338,2.71,3.34,2.99,white)
  B(x,186.485,.53,2.91,3.27,.14,navy)
  for(let z of [185.12,187.86])B(x,z,.48,.138,.026,3.25,navy)
  B(x+side*.44,186.51,1.46,3.69,3.96,.145,white)
  tag(x+side*.211,186.5,3.651,2.38,.449,-side*pi/2,'体 育 馆','#2e605f','#ffffff')
  for(const j of [0,1,2]){
   const z=189.37+j*2.68
   B(x+side*.19,z,.13,2.08,1.27,2.86,navy)
   for(const t of [-1,1])B(x+side*.264,z+t*.492,.034,.92,1.34,2.7,0x7594a6)
   B(x+side*.29,z,.064,2.11,3.46,.06,white)
  }
 }
 // A low dado wraps the stair enclosure. Leave the two portals and
 // the first landing clear, including the full width of the stair.
 for(const s of [-1,1]){
  const x=135.05+s*2.19
  M(x,190.7,.046,8.46,.09,1.16,blue)
  M(x,190.7,.054,8.46,1.25,.057,navy)
  M(x,190.7,.061,8.46,.072,.16,iron)
  M(x,190.7,.05,8.46,1.408,.032,blue)
  tag(x+s*.043,189.43,2.14,2.87,.53,-s*pi/2,s<0?'←  楼 梯　2F · 3F':'2F · 3F  楼 梯  →','#29586a','#f4fcf9')
  const bench=x+s*.46
  f.solid(bench,192.38,.59,3.49,.469,.105,0xb48250)
  for(let v of [-1.38,1.38])M(bench,192.38+v,.467,.127,.064,.41,navy)
  for(let j of [-1,0,1])M(bench+j*.181,192.38,.17,3.49,.57,.022,0xcb955c)
 }
 M(133.99,186.51,2.22,.073,.11,1.14,blue)
 M(133.99,186.51,2.22,.084,1.25,.057,navy)
 M(133.99,186.51,2.22,.088,.06,.17,iron)
 M(133.99,186.51,2.22,.071,1.408,.032,blue)
 tag(134.02,186.458,2.31,1.46,.509,pi,'←  上 楼','#225d62','#f9fffd')
 for(const x of [129.76,140.34])lamp(x,187.45,5.92,2.58,.16)
 // A secondary track-side wall and a pair of large doors at midcourt.
 for(let [b,t] of [[115.19,150.33],[153.46,155.15],[158.31,183.38]]){
  const x=121.53+.0067*(b-112),m=(t+b)/2
  slab(x,m,.277,t-b,.02,6.24,white)
  const count=Math.floor((t-b)/3.4)
  for(let i=0;i<count;i++){
   const z=b+(i+.5)*(t-b)/count
   B(x-.15,z,.119,2.59,2.26,2.4,navy)
   M(x+.16,z,.101,2.55,2.26,2.42,0x74939e)
   for(const s of [-1,1])B(x-.226,z+s*.45,.111,.058,2.26,2.42,0x99b4bc)
   B(x-.229,z,.109,2.59,4.05,.063,0xd9e1e2)
  }
 }
 for(const z of [151.895,156.73])slab(121.82,z,.361,3.17,3.24,3.03,white)
 // Only the ceiling and exterior wall remain solid above the ground court.
 draw.poly(pts,21.19,.31,white);draw.obstacle(pts,21.19,22.61)
 for(const [x,z,w,d] of [[121.87,154.5,.24,84.2],[148.28,154.5,.24,84.2],[135,112.43,26.61,.34],[135,196.28,26.79,.23]])slab(x,z,w,d,6.25,14.97,white)
 for(const [index,y] of levels.entries()){
  if(index===0||index===3)continue
  const floor=(l,r,b,t)=>{
   const x=(l+r)/2,z=(b+t)/2
   B(x,z,r-l,t-b,y-.314,.305,0xd8dcd8)
   M(x,z,r-l,t-b,y-.012,.018,index===1?0x749c99:0xc89960)
   S(x,z,r-l,t-b,y-.314,y-.008).deck=true
  }
  floor(121.42,148.79,112.07,186.53)
  floor(121.42,133.01,186.53,194.75)
  floor(137.09,148.79,186.53,194.75)
  floor(121.42,148.79,194.75,196.49)
  for(const x of [122.15,147.98]){
   M(x,154.3,.133,83.47,y,1.19,blue)
   for(let j=0;j<12;j++){
    const z=115.71+7.034*j,ht=index===1?3.05:7.24
    M(x,z,.163,4.27,y+.98,ht,navy)
    for(let k=-1;k<=1;k++)M(x+(x<130?.11:-.11),z+k*1.389,.061,1.296,y+1.08,ht-.21,0x94b7c8)
    for(let k=1;k<=(index===1?1:3);k++)M(x+(x<130?.154:-.154),z,.065,4.24,y+1.08+k*ht/(index===1?2:4),.079,navy)
   }
  }
  const ht=index===1?11.18:21.13
  for(let j=0;j<11;j++){
   const z=116.9+6.77*j
   B(135.07,z,26.08,.243,ht-.44,.45,0xd9e1df)
   for(const x of [126.5,135.05,143.57])lamp(x,z-.48,ht-.173,3.07,.231)
  }
 }
 zone(202,(x,z,y)=>{
  if(x<121.96||x>148.26||z<112.4||z>196.43)return
  const step=stair.surface(135.05-x,186.52-z,y)
  return step??(y>11.29?11.56:y>6.052?6.317:.095)
 },(x,z,y)=>z>186.5&&Math.abs(x-135.05)<2.14?'体育馆 · 室内楼梯':y>11?'体育馆 · 三层球场':y>6?'体育馆 · 二层乒乓球区':z>183?'体育馆 · 南侧门厅':'体育馆 · 一层球场')
 for(let j=0;j<8;j++)for(const x of [127.59,141.89]){
  const z=121+j*8.29,y=levels[1]
  S(x,z,2.76,1.56,y,y+.95)
  M(x,z,2.74,1.531,y+.744,.067,0x2c6390)
  M(x,z,.043,1.59,y+.81,.16,navy)
  M(x,z,.049,1.6,y+.963,.025,paint)
  M(x,z,2.75,.018,y+.81,.009,white)
  for(let k of [-1,1]){
   M(x,z+.75*k,2.74,.032,y+.813,.014,paint)
   for(const s of [-1,1])M(x+1.087*k,z+.61*s,.065,.065,y,.75,iron)
  }
 }
 for(const x of [128.48,141.62])for(const z of [126,146,166]){
  const y=levels[2]
  M(x,z,7.51,15.12,y+.012,.007,0x398a79)
  for(const s of [-1,1]){
   for(const i of [2.59,3.05])M(x+s*i,z,.065,13.48,y+.022,.009,paint)
   for(const i of [1.98,5.94,6.7])M(x,z+i*s,6.12,.067,y+.022,.009,paint)
   M(x,z+s*4.35,.049,4.7,y+.022,.009,paint)
   M(x+s*3.08,z,.069,.067,y,1.568,navy)
  }
  S(x,z,6.17,.081,y,y+1.57)
  for(let k=-30;k<=30;k++)M(x+k*.101,z,.011,.012,y+.79,.75,iron)
  for(let k=0;k<=8;k++)M(x,z,6.18,.016,y+.79+.094*k,.014,iron)
  M(x,z,6.19,.038,y+1.532,.039,white)
 }
 for(const y of [6.317,11.56])for(let x of [124.36,145.58])for(let z of [152,178,190]){
  f.solid(x,z,.62,4.1,y+.4,.112,0xc59658)
  for(let k of [-1,1])M(x,z+k*1.66,.45,.146,y,.42,navy)
 }
 for(let x of [124.38,145.65])lamp(x,192,5.55,3.16,.16)
 tag(135.05,112.71,14.8,8.9,1.04,0,'珠 海 市 第 二 中 学',null,'#385976')
 stop('gym-stairs','体育馆 · 南侧楼梯','沿楼梯上半层，在平台向右折返，可继续上三层',136.07,184.86,.095,0,{eye:true,tilt:-.05,minor:true,gym:true})
 stop('gym','体育馆 · 南侧门厅','小冰球场这一侧是封闭端墙，从门厅走楼梯上楼',131.25,182.46,.095,.732,{eye:true,tilt:-.073})
 stop('gym-second','体育馆 · 二层','向前穿过乒乓球区，转身可走回楼梯',135.05,183.95,levels[1],pi,{eye:true})
 stop('gym-top','体育馆 · 三层','挑高的室内球场，球网之间留有通道',135.05,180.38,levels[2],pi-.205,{eye:true})
 rink(draw,f)
 f.finish()
}
const iron=0x374856

function rink(draw,f){
 const {S,M,B,tag,stop}=f
 const [cx,cz,w,d]=ice,end=w/2,edge=d/2,r=1.39,points=[]
 function pt(u,v){points.push([cx+u,cz+v])}
 for(let i=0;i<4;i++){
  const x=(i===0||i===3?1:-1)*(end-r),z=(i<2?1:-1)*(edge-r)
  for(let j=0;j<=9;j++){
   const a=pi*(i+j/9)/2
   pt(x+r*Math.cos(a),z+r*Math.sin(a))
  }
  if(i===0){pt(.97,edge);pt(-.97,edge)}
 }
 draw.poly(points,.031,.059,0x4c9c93)
 const arc=(x,z,r,color)=>{
  for(let i=0;i<32;i++){
   const a=i*pi/16,b=a+pi/16
   draw.line([x+r*Math.cos(a),z+r*Math.sin(a)],[x+r*Math.cos(b),z+r*Math.sin(b)],.055,.094,.006,color,false)
  }
 }
 draw.edges(points,(p,q)=>{
  if(Math.abs((p[0]+q[0])/2-cx)<.1&&p[1]>cz)return
  const e=draw.frame(p,q)
  e.B(0,0,e.w+.025,.103,.09,.787,white)
  e.B(0,0,e.w+.02,.112,.092,.139,0xefb73f)
  e.B(0,0,e.w+.01,.119,.866,.068,red)
  e.S(0,0,e.w,.105,0,.918)
  if(Math.abs(e.x-cx)>end-1.43){
   e.B(-e.w/2,0,.042,.045,.923,1.49,steel)
   for(let i=0;i<11;i++)e.B(0,0,e.w,.014,1.011+.137*i,.016,steel,false)
   const count=Math.ceil(e.w/.157)
   for(let i=1;i<count;i++)e.B(e.w*(i/count-.5),0,.014,.014,.919,1.46,steel,false)
  }
 })
 arc(cx,cz,1.196,white)
 B(cx,cz,.097,d,.092,.008,0xaf353e,false)
 for(const s of [-1,1]){
  B(cx+3.58*s,cz,.112,d,.092,.008,0x2b6bab,false)
  B(cx+9.74*s,cz,.066,d,.092,.009,white,false)
  for(let t of [-1,1]){
   arc(cx+s*7.27,cz+t*1.381,.648,white)
   draw.tube(cx+s*7.27,cz+t*1.381,.11,.091,.012,red,true,false)
   B(cx+s*9.74,cz+t*.716,.071,.065,.097,.926,red)
   B(cx+s*10.064,cz+t*.716,.71,.065,.097,.062,red)
  }
  B(cx+s*9.74,cz,.081,1.5,.99,.086,red)
  B(cx+s*10.38,cz,.07,1.47,.099,.055,red)
  for(let j=-8;j<=8;j++)M(cx+s*10.076,cz+j*.082,1.091,.014,.545,.016,white,0,false,-s*.936)
  for(let j=1;j<11;j++)M(cx+s*(9.74+.059*j),cz,.015,1.43,1.017-.082*j,.015,white)
  S(cx+s*10.05,cz,.721,1.45,0,1.08)
 }
 B(cx,196.61,4.52,.139,2.48,.759,0x205c5f)
 tag(cx,196.707,2.86,4.37,.656,0,'小 冰 球 场',null,'#faf8ea')
 stop('hockey','体育馆旁 · 小冰球场','场边开口通向围墙小路，往排球馆方向走能绕到后方',cx-6.18,cz+.34,.095,pi/2+.062,{eye:true,tilt:.144})
 stop('hockey-door','从后路进球场','直走进围板内',cx,205.14,.095,pi,{eye:true,minor:true})
 stop('gym-path','体育馆沿墙后路','前方经过小冰球场，沿围墙直走接校内道路',122.92,205.03,.095,pi/2+.087,{eye:true})
}
