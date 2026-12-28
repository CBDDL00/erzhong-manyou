import * as T from 'three'
import {doubleDoor} from './swing-doors'
import {finishDetail,paint,seedRandom} from './mingde-detail'
import {street,gate,stair,staircase} from './mingde-steps'

const tile=0xf3f3ef,bar=0x9babae,ink=0x45555b,pi=Math.PI
// The two tiled risers go all the way around the sunken red court.
export function courtHeight(u,v){
 const inset=Math.min(u+32.55,-11.45-u,v+.38,6.56-v)
 return inset<=0?0:inset<.3?-.12:-.24
}

export function westGallery(draw,f,h,n){
 const {B,M,S,tag,stop}=f
 const H=n*h
 staircase(draw,f)
 // Three open bays, with the entrance in the southern one. From the
 // courtyard facing west it is at the lower left, beside the turnstiles.
 for(const u of [-39.52,-32.94]){
  for(const v of [-.7,1.87,4.32,6.88]){
   const w=v===4.32?.26:.32
   B(u,v,.38,w,0,H+.16,tile)
   S(u,v,.38,w,0,H+.16)
   M(u,v,.414,w+.03,0,.14,0x798887)
  }
  B(u,3.09,.34,7.9,H-.07,.86,tile)
 }
 for(let k=1;k<=n;k++){
  const y=k*h
  B(-36.21,3.09,6.93,7.73,y-.206,.215,tile)
  M(-36.21,3.09,6.52,7.56,y-.227,.024,0xfffae9)
  S(-36.21,3.09,6.93,7.73,y-.21,y+.02)
  for(const v of [-.7,1.87,4.32,6.88])B(-36.22,v,6.57,.2,y-.449,.25,tile)
  for(const u of [-39.52,-32.94]){
   B(u,3.09,.39,7.76,y-.42,.54,tile)
   if(k===n)continue
   for(let j=0;j<5;j++)B(u,3.09,j===4?.068:.033,7.57,y+.255+j*.21,j===4?.065:.036,bar,false)
   for(let j=0;j<6;j++)B(u,-.07+j*1.26,.054,.047,y+.115,.98,bar,false)
   for(const v of [.58,3.09,5.57]){
    const [x,z]=f.P(u+(u< -35?1.61:-1.61),v)
    draw.tube(x,z,.173,y-.288,.064,0xaaa99e)
    draw.tube(x,z,.136,y-.301,.019,0xfff8dc)
   }
  }
 }
 // High transom and vertical grilles leave a real opening in the rail.
 function grille(u,l,r,b,t){
  const v=(l+r)/2,d=r-l
  for(const y of [b+.034,t-.03])M(u,v,.072,d,y,.052,bar)
  const posts=Math.ceil(d/.124)
  for(let i=0;i<=posts;i++)M(u,l+d*i/posts,.037,.027,b,t-b,bar)
 }
 grille(-39.64,-.7,gate-1.06,0,h-.42)
 grille(-39.64,gate-1.06,6.86,2.39,h-.42)
 S(-39.64,(-.7+gate-1.06)/2,.12,gate-.36,0,h-.42)
 S(-39.64,6.69,.14,.39,0,h-.42)
 for(let j=0;j<5;j++)M(-39.76,1.88,.07,5.06,.17+.225*j,.051,bar)
 doubleDoor(draw,f,-39.64,gate,-pi/2,2.12,2.36,'grille',0)
 for(const v of [gate-1.07,gate+1.07]){
  f.solid(-33.55,v,.94,.262,0,.96,0xa8b2b5)
  M(-33.55,v,.966,.27,.956,.062,ink)
  M(-33.19,v,.12,.18,1.019,.014,0x67c39f,0,true)
  M(-33.07,v,.021,.155,.27,.51,0x5b6b71)
 }
 for(const v of [.12,2.5]){
  M(-33.04,v,.044,.041,.073,2.49,bar)
  M(-33.04,v,.073,2.41,.89,.043,bar)
 }
 grille(-33.04,-.66,4.26,.035,2.692)
 S(-33.04,1.8,.12,4.92,0,2.69)
 // Shallow step and an unbroken strip of pale tile around the court.
 for(const sign of [-1,1]){
  B(-22,3.09+sign*3.32,21.1,.3,-.245,.125,0xc6bcb0)
  B(-22+sign*10.4,3.09,.3,6.34,-.245,.125,0xc6bcb0)
  B(-22,3.09+sign*3.49,21.16,.047,.003,.012,0xb9ac9e)
  B(-22+sign*10.58,3.09,.046,7.01,.003,.012,0xb9ac9e)
  for(let j=0;j<35;j++)M(-32.25+.6*j,3.09+sign*3.32,.011,.3,-.122,.006,0x9a9085)
 }
 // Short ground-floor returns flank the entrance, leaving the open
 // crossing from the sunken court to the market and raised road intact.
 for(const side of [-1,1]){
  const v=3.09+side*5.98
  f.slab(-32,v,13.96,.16,0,h-.22,tile)
  for(let i=0;i<4;i++){
   const u=-37.36+3.56*i
   if(side<0&&i===2)continue // wall behind the notice board
   M(u,v-side*.102,1.19,.088,0,2.37,ink)
   M(u,v-side*.154,1.047,.038,.043,2.21,0x89a29b)
   M(u,v-side*.178,.722,.021,1.49,.51,0x52666b)
   M(u+.371,v-side*.24,.191,.061,1.04,.034,0xc4c9c8)
   if(i===3)continue
   M(u+1.66,v-side*.103,1.36,.057,.93,1.28,0x527178)
   for(const du of [1.36,1.96])M(u+du,v-side*.139,.55,.036,1.02,1.11,0x96bdc3)
  }
  const z=3.09+side*4.42
  M(-29.93,z,18.26,.068,h-.64,.062,ink)
 }
 M(-30.19,-2.72,2.32,.19,1.04,1.18,0x27736e)
 tag(-30.19,-2.614,2.07,2.19,.21,0,'宿 舍 公 告 栏','#aa3e32','#fff6de')
 for(let j=0;j<4;j++){
  M(-30.98+.526*j,-2.62,.459,.015,1.18,.743,j%2?0xf4ecd7:0xe6edf0)
  for(let l=0;l<7;l++)M(-30.98+.526*j,-2.606,.342-l%3*.036,.01,1.82-.082*l,.009,l?0x929d9f:0xae5347)
 }
 finishDetail(f,'明德楼 · 内院晾衣与红砖',-22,3,0,32,kit=>courtDetails(kit,h,n))
 // Keep the threshold in frame on wide monitors and include the top
 // galleries in the taller field of view used in portrait orientation.
 stop('girls-court','女生宿舍 · 内院','左前方的铁门通往食堂路，两侧是晾衣的外廊',-20.72,3.09,courtHeight(-20.72,3.09),-pi/2,{eye:true,tilt:-.185,portraitTilt:-.435})
 stop('girls-steps','女生宿舍 · 门前楼梯','沿扶手上两段台阶，登顶左转穿过铁门',stair,-5.46,street,.087,{eye:true,tilt:-.11,portraitTilt:-.226})
}

function courtDetails({put,box,rod,panel},h,n){
 const random=seedRandom(2038)
 const map=paint(1024,320,(ctx,w,d)=>{
  ctx.fillStyle='#954f43';ctx.fillRect(0,0,w,d)
  for(let i=0;i<32;i++)for(let j=0;j<10;j++){
   const u=32*i,v=32*j
   ctx.fillStyle='hsl(11,34%,'+(42+random()*6)+'%)';ctx.fillRect(u,v,31.5,31.5)
   ctx.fillStyle='#52261c0f'
   for(let k=0;k<22;k++)ctx.fillRect(u+random()*31,v+random()*31,1.2,1.2)
  }
  for(const [x,z] of [[w,0],[0,d]]){
   const g=ctx.createLinearGradient(0,0,x,z)
   for(const [p,alpha] of [[0,.42],[.09,.14],[.38,0],[.8,.04],[.98,.23],[1,.45]])g.addColorStop(p,'rgba(47,31,34,'+alpha+')')
   ctx.fillStyle=g;ctx.fillRect(0,0,w,d)
  }
 })
 panel(map,-22,3.09,-.229,20.5,6.34,0,true)
 // Shirts drape over individual hangers. Their collars and trousers
 // break up the straight silhouettes on the two inward-facing rails.
 function cloth(points){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  return new T.ExtrudeGeometry(shape,{depth:.044,bevelEnabled:false})
 }
 const shirt=cloth([[-.11,0],[-.05,-.046],[.05,-.046],[.11,0],[.26,-.044],[.36,-.287],[.238,-.33],[.211,-.24],[.226,-.713],[-.21,-.73],[-.213,-.245],[-.247,-.332],[-.36,-.289],[-.25,-.039]])
 const pants=cloth([[-.18,0],[.18,0],[.229,-.96],[.059,-.97],[0,-.22],[-.046,-.97],[-.205,-.951]])
 const palette=[0xfffbf6,0xeff2fc,0x27324a,0xb3c7d9,0xffffff,0x35383f,0xf9b8b5,0xfff9ed,0xbfd4e2,0xe8ebe7]
 for(const side of [-1,1])for(let k=0;k<n;k++){
  const v=3.09+side*(k?3.56:4.42),y=k*h+(k?2.51:h-.64)
  if(k){
   rod([-32.74,v,y],[-11.34,v,y],.024,0x969b9d)
   for(let u=-32.62;u< -11;u+=3.53)rod([u,v,y],[u,v+side*.21,y+.76],.019)
  }
  for(let j=0;j<36;j++){
   const u=-32.46+j*.588
   if(!k&&(u> -23||side<0&&u< -28.7)||random()<(k?.2:.14))continue
   const col=palette[Math.floor(random()*palette.length)]
   const isPants=random()<.23,scale=.91+random()*.26
   const angle=(random()-.5)*1.45
   const rot=new T.Quaternion().setFromEuler(new T.Euler((random()-.5)*.16,angle,random()*.1-.05))
   rod([u,v,y+.033],[u,v,y-.127],.012,0x5d645c,false)
   for(const i of [-1,1])rod([u,v,y-.084],[u+i*.226*Math.cos(angle),v-i*.226*Math.sin(angle),y-.209],.011,0x80817a,false)
   put(isPants?pants:shirt,u,v,y-.161,scale,scale,1,isPants&&random()>.4?0x323c51:col,rot)
   if(!isPants&&j%3===0){
    for(const i of [-1,1]){
     const x=i*.299*scale
     box(u+x*Math.cos(angle),v-x*Math.sin(angle),.134*scale,.058,y-.162-.28*scale,.041,col===0x27324a?0xf9f3ec:0x40516a,false,angle)
    }
   }
  }
 }
 // Finger plates and card readers on the two small entrance pedestals.
 for(const v of [gate-1.07,gate+1.07]){
  box(-33.55,v,.9,.27,.13,.71,0xd0d2d2,true)
  box(-33.55,v+(v===gate-1.07?.134:-.134),.298,.023,.44,.133,0x39474e)
 }
}
