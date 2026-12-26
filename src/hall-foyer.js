import {doubleDoor} from './swing-doors'
import {switchbacks} from './stairwells'
import {rehearsalWing} from './rehearsal'

const pi=Math.PI,white=0xf2f3ee,stone=0xaaa79e,bronze=0xa98757,dark=0x43535a,oak=0x854834
export const high=5.68
export function hallLobbies(draw,f){
 const {M,S,slab,lamp,tag,stop,zone}=f
 const ground=.112
 rehearsalWing(draw,f)
 const stairs=[]
 const wall=-13.62
 const tile=(l,r,b,t)=>{
  M((l+r)/2,(b+t)/2,r-l,t-b,-.112,.227,0xe2e3df)
  // Narrow joints show the change from the white foyer tiles to the carpet.
  const pitch=.945
  for(let u=Math.ceil(l/pitch)*pitch;u<r;u+=pitch)
   M(u,(b+t)/2,.011,t-b,.115,.001,0xb8b6af)
  for(let v=Math.ceil(b/pitch)*pitch;v<t;v+=pitch)
   M((l+r)/2,v,r-l,.011,.115,.001,0xb8b6af)
  // Leave one tread of clearance for a walker returning from below.
  const end=r===1.2?r-.32:r
  S((l+end)/2,(b+t)/2,end-l,t-b,-.127,.108).deck=true
 }
 tile(-19.4,-13.62,-15.94,15.94)
 // The double wooden doors swing out into the main white foyer.
 for(const s of [-1,1]){
  const m=s*6.341
  slab(wall,m,.234,10.05,.06,5.11,white)
  for(const side of [-1,1]){
   const x=wall+side*.146
   M(x,m,.061,10.01,.1,.149,side<0?stone:oak)
   M(x,m,.044,9.99,4.67,.092,bronze)
   if(side===1)M(x,m,.061,10.01,.27,4.32,0xd6b798)
  }
  for(const j of [2.28,4.92,7.56,10.26]){
   M(wall-.163,s*j,.052,.061,.235,4.36,0xd0c9b9)
   M(-16.43,s*j,5.24,.076,5.066,.044,0xf9e6ac,0,true)
  }
  for(const z of [3.6,6.29]){
   M(wall-.171,z*s,.07,1.375,1.03,1.898,bronze)
   M(wall-.219,z*s,.031,1.279,1.09,1.78,0xf8f6ef)
   M(wall-.24,z*s,.015,1.143,1.207,1.187,z<5?0x356867:0x992c39)
   tag(wall-.265,z*s,2.565,1.05,.216,pi/2,z<5?'艺 术 节':'校 园 之 声',null,'#765239')
   for(let j=0;j<9;j++)M(wall-.253,z*s-.4+j*.1,.023,.066,1.34,.31+.51*Math.sin(.39*j),z<5?0xe6d2a4:0xffc387)
  }
  // Both side lobbies have an entrance from the foyer and two pairs of
  // upholstered portals into the hall, away from the seating blocks.
  const t=s*11.36
  if(s<0)tile(wall,10.31,-15.96,-11.36)
  else{
   tile(wall,1.2,11.36,15.96);tile(1.2,7.8,11.36,13.56)
   tile(1.2,7.8,15.55,15.96);tile(7.8,10.31,11.36,15.96)
  }
  for(const [a,b] of [[wall,-10.97],[-8.73,6.02],[8.26,10.32]]){
   const mid=(a+b)*.5,w=b-a
   slab(mid,t,w,.182,.08,5.056,white)
   M(mid,t+s*.1,w,.047,.11,.156,stone)
   M(mid,t-s*.131,w,.088,.105,1.655,0xbe8865)
   M(mid,t-s*.137,w,.089,1.762,3.367,0xf4e6d4)
   for(let x=a+.24;x<b;x+=1.14)M(x,t-s*.195,.071,.072,.13,4.87,0xb68250)
  }
  for(const x of [-9.85,7.14]){
   slab(x,t,2.242,.19,2.818,2.32,white)
   for(const j of [-1,1]){
    M(x+j*1.079,t,.105,.31,.11,2.751,oak)
    M(x+j*.983,t+s*.583,.103,1.055,.11,2.641,0x6e3524)
   }
   M(x,t,2.33,.312,2.762,.174,oak)
   tag(x,t-s*.104,3.192,1.14,.294,s>0?pi:0,'安 全 出 口','#225449','#fffdea')
   tag(x,t+s*.104,3.192,1.463,.31,s<0?pi:0,x<0?'后 区 入 场':'前 区 入 场','#79513a','#fffdea')
  }
  M(-1.68,13.62*s,24.48,4.57,5.028,.137,white)
  M(-1.64,12.124*s,24.36,.054,.115,.008,bronze)
  for(let j=-12;j<10;j+=3.18)lamp(j,13.631*s,5.008,1.28,.329)
  for(const x of [-6.7,-3.13]){
   f.solid(x,s*15.43,2.44,.578,.47,.105,oak)
   for(const k of [-1,1])M(x+k*.97,s*15.43,.11,.49,.11,.37,dark)
  }
  slab(10.292,13.688*s,.174,4.596,.052,5.128,white)
  // Twin stairs at the field end, each opened at balcony level.
  const a=s>0?pi:0,base=f.P(-17.457,8.79*s)
  const g=draw.room(...base,f.a+a)
  const well=switchbacks(g,[0],0,0,4.05,2,false,{half:1.674,front:0,turn:-5.012,back:-6.974,N:16,deck:i=>[ground,high,9.97][i]})
  well.render();g.finish()
  stairs.push({s,well})
  tag(-17.453,8.586*s,3.61,1.69,.386,s>0?pi:0,'二 层 楼 座','#21554f','#ffffff')
  if(s===1)stop('hall-up','礼堂 · 右侧楼梯','在半层平台向右折返，上楼可通二层楼座',-16.621,7.235,ground,0,{eye:true,tilt:-.13})
 }
 slab(wall,0,.239,2.68,3.12,2.03,white)
 doubleDoor(draw,f,wall,0,pi/2,2.668,3.015,true)
 tag(wall-.147,0,3.858,2.513,.513,pi/2,'大　礼　堂',null,'#805925')
 for(let s of [-1,1]){
  M(-16.455,s*1.665,5.4,.046,.116,.008,bronze)
  M(-16.455,s*1.739,5.4,.039,.116,.008,dark)
 }
 lamp(-16.22,0,5.097,2.73,.57)
 // Infill around the two stairwells ends exactly at the balcony.
 for(const s of [-1,1]){
  M(-17.35,s*8.646,3.933,.313,5.158,.52,white)
  M(-14.68,s*11.978,1.625,6.763,5.158,.52,white)
  S(-14.45,s*8.77,2.22,.095,high,high+1.05)
  M(-14.45,s*8.77,2.22,.109,high,1.05,white)
 }
 zone(29,(u,v,y)=>{
  if(u< -19.5||u>10.29||Math.abs(v)>15.99)return
  if(u<-15.677&&Math.abs(v)>8.789){
   const s=Math.sign(v)
   const step=stairs.find(t=>t.s===s).well.surface(-(u+17.457)*s,8.79-v*s,y)
   if(step!=null)return step
  }
  if(y>high-.256&&u<=-8.082-.017*v*v&&Math.abs(v)<14.508)return high
  if(u<wall||Math.abs(v)>11.36)return ground
 },(u,v,h)=>h>=high?'礼堂 · 二层楼座':h>.16?'礼堂 · 侧梯':Math.abs(v)>11.36?'礼堂 · 侧厅':'礼堂 · 前厅')
 stop('hall-foyer','礼堂 · 白色前厅','走近木门进入观众席。左右都有通往二楼的侧梯',-19.021,0,ground,pi/2,{eye:true,tilt:-.075})
 stop('hall-balcony','礼堂 · 二层楼座','沿中央过道走到弧形栏板前，转身可从两边下楼',-16.273,0,high,pi/2,{eye:true,tilt:.089})
 stop('hall-side','礼堂 · 右侧厅','两处木门通观众席，靠墙有往下的入口',-12.746,13.41,ground,pi/2,{eye:true})
}
