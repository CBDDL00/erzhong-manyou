import {clockTower} from './clock-tower'
import {switchbacks} from './stairwells'
import {hockeyNet,trackCorner} from './field-side'
import {skateStore} from './skate-store'
const white=0xecece6,navy=0x2a5268,blue=0x3d7d9a,steel=0x81969f,paint=0xf8f8e7,red=0xb84c41
const pi=Math.PI
export const ice=[133.34,200.78,25.72,6.04]
export const gymPath=[[118,193],[118,199.4],[120.57,203.76],[123.2,205.14],[150.98,205.14],[172.16,205.02],[197.69,204.64],[199.73,204.58],[199.73,185.82]]
export const volleySteps=[[200.22,185.65],[209.24,182.65]]
export function gymWing(draw,pts){
 const f=draw.room(0,0),{B,M,S,slab,stop,lamp,zone,tag}=f
 clockTower(draw)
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
  if(side<0){
   // The last bay beside the hockey end has two horizontal bands of small windows.
   slab(x,179.435,.34,7.84,.01,6.31,white)
   slab(124.34,175.57,4.68,.206,.015,6.307)
   slab(126.557,179.47,.176,7.97,.02,6.278)
   for(const zz of [176.8,178.96,181.12,183.28,184.54]){
    const width=zz>184?.61:1.19
    for(const h of [1.05,3.93]){
     B(121.956,zz,.082,width,h,1.672,navy)
     for(const k of [-1,1])B(121.89,zz+k*width*.228,.053,width*.422,h+.069,1.53,0x527889)
     B(121.85,zz,.044,width,h+1.124,.059,navy)
     B(121.8,zz,.28,width+.112,h-.09,.107,white)
    }
   }
   B(121.939,180.48,.438,9.317,3.047,.213,white)
  }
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
 // The plate above the clock end spans an open court. Only the narrow
 // central pier behind the rostrum and the far stair lobby are enclosed.
 slab(121.814,154.305,.277,1.69,.02,6.24,white)
 for(let i=1;i<=9;i++){
  const z=112.31+(i-.5)*7.022
  for(let k=0;k<3;k++)lamp(125.09+k*7.29,z,5.79,1.57,.161)
 }
 for(const z of [151.895,156.73])slab(121.82,z,.361,3.17,3.24,3.03,white)
 // Only the ceiling and exterior wall remain solid above the ground court.
 draw.poly(pts,21.19,.31,white);draw.obstacle(pts,21.19,22.61)
 for(const [x,z,w,d] of [[121.87,156.18,.24,80.64],[148.28,154.5,.24,84.2],[137.42,112.43,21.85,.34],[135,196.28,26.79,.23]])slab(x,z,w,d,6.25,14.97,white)
 for(const [index,y] of levels.entries()){
  if(index===0||index===3)continue
  const floor=(l,r,b,t)=>{
   const x=(l+r)/2,z=(b+t)/2
   B(x,z,r-l,t-b,y-.314,.305,0xd8dcd8)
   M(x,z,r-l,t-b,y-.012,.018,index===1?0x749c99:0xc89960)
   S(x,z,r-l,t-b,y-.314,y-.008).deck=true
  }
  floor(126.53,148.79,112.07,115.82)
  floor(121.42,148.79,115.82,186.53)
  floor(121.42,133.01,186.53,194.75)
  floor(137.09,148.79,186.53,194.75)
  floor(121.42,148.79,194.75,196.49)
  for(const x of [122.15,147.98]){
   M(x,154.3,.133,83.47,y,1.19,blue)
   for(let j=0;j<12;j++){
    if(x<130&&!j)continue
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
 stop('gym-end','体育馆 · 右侧窗墙','小冰球场旁的两排小窗，入口在窗墙右侧',109.88,171.93,.095,pi/2-.558,{eye:true,tilt:-.178})
 stop('gym-open','体育馆 · 钟楼侧架空球场','正对一楼开口，从跑道穿过柱廊进入篮球场',111.22,129.86,.095,Math.PI/2,{eye:true,tilt:-.102})
 stop('gym','体育馆 · 南侧门厅','小冰球场这一侧是封闭端墙，从门厅走楼梯上楼',131.25,182.46,.095,.732,{eye:true,tilt:-.073})
 stop('gym-second','体育馆 · 二层','向前穿过乒乓球区，转身可走回楼梯',135.05,183.95,levels[1],pi,{eye:true})
 stop('gym-top','体育馆 · 三层','挑高的室内球场，球网之间留有通道',135.05,180.38,levels[2],pi-.205,{eye:true})
 rink(draw,f)
 skateStore(draw)
 trackCorner(draw,f)
 f.finish()
}
const iron=0x374856

function rink(draw,f){
 const {S,M,B,tag,stop}=f
 const [cx,cz,w,d]=ice,end=w/2,edge=d/2,r=1.69,points=[]
 function pt(u,v){points.push([cx+u,cz+v])}
 for(let i=0;i<4;i++){
  const x=(i===0||i===3?1:-1)*(end-r),z=(i<2?1:-1)*(edge-r)
  if(i===1){
   pt(-end+2.61,edge);pt(-end,edge-2.61)
  }else{
   pt(x+r*Math.cos(pi*i/2),z+r*Math.sin(pi*i/2))
   pt(x+r*Math.cos(pi*(i+1)/2),z+r*Math.sin(pi*(i+1)/2))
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
 hockeyNet(draw,points,cx)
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
 stop('hockey','体育馆旁 · 小冰球场','从围网开口出去，沿后路往排球馆方向走，左转到轮滑社仓库',cx-6.18,cz+.34,.095,pi/2+.062,{eye:true,tilt:.144})
 stop('hockey-door','从后路进球场','直走进围板内',cx,205.14,.095,pi,{eye:true,minor:true})
 stop('gym-path','体育馆沿墙后路','前方经过小冰球场，沿排球馆外墙转弯可到广场石阶',122.92,205.03,.095,pi/2+.087,{eye:true})
}
