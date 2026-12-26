import * as T from 'three'
const pi=Math.PI,basement=-3.56,ash=0x222930,panel=0x28393e,metal=0x46555a
const top=.112,steps=22,rise=(top-basement)/steps
// Only the underground volume is subtracted. A separate slab closes it
// around the stair slot so daylight cannot shine through the auditorium.
export function hallCut(){
 const angle=-.423,c=Math.cos(angle),s=Math.sin(angle)
 return [[-12.15,-15.6],[12.32,-15.6],[12.32,15.83],[-12.15,15.83]].map(([u,v])=>[197+u*c-v*s,79+u*s+v*c])
}
export function rehearsalWing(draw,f){
 const {M,S,P,slab,zone,stop,tag}=f
 function lid(a,b,c,d){
  M((a+b)/2,(c+d)/2,b-a,d-c,-.197,.235,0x202b30)
  S((a+b)/2,(c+d)/2,b-a,d-c,-.194,.035).deck=true
 }
 lid(-12.22,12.41,-15.654,13.56)
 lid(-12.22,1.2,13.56,15.88)
 lid(7.8,12.41,13.56,15.88)
 lid(1.2,7.8,15.55,15.88)
 M(.03,.08,24.45,31.214,basement-.184,.182,ash)
 for(const s of [-1,1]){
  f.solid(.084,s*15.456,24.226,.19,basement,3.41,ash)
  f.solid(s*11.941,0,.207,31.08,basement,3.417,panel)
 }
 // Screen wall and a recessed opening on the right, behind the side foyer.
 for(const v of [13.53,15.59]){
  f.solid(4.49,v,6.72,.14,basement,3.616,0x333c40)
  slab(4.49,v,6.72,.135,.038,5.03,0xecece7)
  M(4.5,v-.073,6.74,.034,.117,.132,metal)
 }
 slab(7.866,14.54,.164,2.168,.061,5.033,0xecece7)
 slab(1.205,14.545,.152,2.03,2.409,2.642)
 for(const s of [-1,1])M(1.144,14.55+s*.946,.167,.127,.101,2.344,metal)
 M(1.144,14.55,.192,2.071,2.354,.132,metal)
 tag(1.102,15.233,2.676,.443,.208,pi/2,'B1','#344344','#e5e4c1')
 for(let j=0;j<steps;j++){
  const x=1.2+.30*(j+.5),y=top-(j+1)*rise
  M(x,14.55,.301,1.992,y-.21,.21,j<6?0x888982:j<13?0x464e50:0x2e3539)
  M(x+.132,14.55,.023,1.968,y,.006,0x899591)
  S(x,14.55,.301,1.98,y-.209,y).riser=true
 }
 for(const side of [-1,1]){
  M(4.476,14.55+side*.872,Math.hypot(6.6,steps*rise),.067,basement+steps*rise/2+.91,.067,0x545559,0,false,-Math.atan2(steps*rise,6.6))
 }
 const cv=document.createElement('canvas');cv.width=cv.height=128
 const p=cv.getContext('2d'),r=p.createRadialGradient(64,64,0,64,64,64)
 r.addColorStop(0,'rgba(255,255,255,.62)');r.addColorStop(.58,'rgba(255,255,255,.18)');r.addColorStop(1,'rgba(255,255,255,0)')
 p.fillStyle=r;p.fillRect(0,0,128,128)
 const falloff=new T.CanvasTexture(cv),plate=new T.PlaneGeometry(1,1)
 const glows=[0x335868,0x782424,0x574935].map(color=>new T.MeshBasicMaterial({map:falloff,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 function pool(x,z,w,d,k=0,base=basement+.012){
  const pos=P(x,z),glow=new T.Mesh(plate,glows[k])
  glow.position.set(pos[0],base,pos[1]);glow.scale.set(w,d,1)
  glow.rotation.set(-pi/2,-f.a,0,'YXZ')
  draw.details.add(glow)
 }
 for(const s of [-1,1]){
  const x=s*10.295
  for(let j=0;j<5;j++){
   const z=-12+j*6
   M(x,z,3.116,.34,-.631,.431,0x1c2427)
   M(x,z,1.55,.213,-.754,.131,metal)
   if(j!==1&&j!==3){
    M(x,z,1.36,.15,-.806,.061,j===2?0xff502e:0x9db9bf,0,true)
    pool(x,z,3.31,6.74,j===2?1:0)
   }
   M(11.739*s,z,.23,.448,basement,3.165,0x363e41)
  }
  for(const q of [0,.31,.63])M((11.257-q)*s,0,.095,30.862,-.894,.107,q===0?0x701e18:metal)
  for(let j=-13;j<=13;j+=2.71)M(10.97*s,j,1.063,.061,-.917,.058,0x303b43)
  M(11.711*s,0,.061,30.81,basement+.88,.054,0x546a65)
  M(11.709*s,0,.063,30.81,basement+.29,.028,0x417265)
  tag(11.82*s,0,basement+1.718,2.05,.357,s*pi/2,'B1   ·   排 练 厅','#273737','#779b96')
  // Two studios open on both ends of the loop. A sprung wood floor,
  // divided mirror wall, ballet barres, benches and folded mats.
  const mid=s*5.595
  M(0,mid,17.246,10.72,basement,.019,0x644735)
  for(let i=-18;i<=18;i++)M(i*.466,mid,.009,10.62,basement+.019,.003,0x372c2c)
  for(const v of [s*.096,s*11.091])f.solid(0,v,17.49,.175,basement,3.417,0x222830)
  for(const t of [-1,1]){
   const x=t*8.721
   for(const [a,b] of [[.05,5.77],[7.91,11.12]])f.solid(x,s*(a+b)/2,.167,b-a,basement,3.41,panel)
   f.solid(x,s*6.84,.166,2.16,basement+2.26,1.132,panel)
   for(const j of [-1,1]){
    M(x,s*(6.84+j*1.025),.221,.093,basement,2.277,metal)
    M(x+t*.107,s*(6.84+j*1.025),.024,.094,basement+.483,.09,0x71a196,0,true)
   }
   M(x,s*6.84,.211,2.16,basement+2.21,.098,metal)
   tag(x+t*.1,s*6.84,basement+2.562,1.72,.269,-t*pi/2,'舞 蹈 排 练 室   '+(s===1?'01':'02'),'#1b282b','#b3bda9')
   M(t*6.48,10.64*s,3.27,.646,basement+.364,.09,0x684231)
   for(const q of [-1,1])M(t*6.48+q*1.39,10.64*s,.186,.521,basement,.382,metal)
  }
  for(let j=-5;j<=5;j++){
   const x=j*1.546
   M(x,s*.234,1.51,.058,basement+.158,2.79,j%3?0x344751:0x3c4f57)
   M(x+.751,s*.276,.044,.096,basement+.104,2.92,metal)
   M(x,s*.277,1.45,.023,basement+2.607,.034,0x607781)
   M(x,s*.631,.049,.053,basement,.992,0x63676b)
   M(x,s*.466,.047,.343,basement+.783,.045,0x43484b)
   if(!(j%2))M(x,s*10.917,.063,.084,basement,3.31,metal)
  }
  for(const h of [.827,1.061])M(0,s*.649,16.813,.068,basement+h,.062,0x996443)
  for(let j=0;j<5;j++)M(-6+j*.033,s*9.889,2.106,.849,basement+.066+j*.116,.103,j%2?0x183b41:0x3e444d,.019*j)
  for(const x of [-5.8,0,5.8]){
   M(x,mid,.21,5.573,-.453,.217,0x131d25)
   if(x!==0){
    M(x,mid,.105,4.74,-.489,.051,s>0?0x93c1ce:0xd7b88e,0,true)
    pool(x,mid,6.8,9.4,s>0?0:2,basement+.025)
   }
  }
 }
 zone(24,(u,v,y)=>{
  if(u< -11.96||u>11.96||Math.abs(v)>15.61)return
  if(v>13.54&&v<15.57&&u>=1.2&&u<7.8){
   const h=top-rise*(1+Math.floor((u-1.2)/.3))
   if(y>=h-.258)return h
  }
  if(y<-.263)return basement
 },(u,v,h)=>h>basement+.04?'礼堂 · 地下楼梯':Math.abs(u)<8.7&&Math.abs(v)<11?'舞蹈排练室':'礼堂 · 地下连廊')
 stop('hall-hidden','礼堂 · 侧厅里的暗梯','从小门下楼，走到尽头左转',-.71,14.537,.112,pi/2,{eye:true,tilt:.282})
 stop('hall-cellar','礼堂 · 地下连廊','两端可绕回另一条走廊，从门框两侧绿灯处进入排练室',10.074,13.96,basement,pi,{eye:true,tilt:.02})
 stop('studio','地下舞蹈排练室','从木地板走回两侧的门口，可到地下连廊',5.49,9.364,basement,-2.531,{eye:true,tilt:.047})
}
