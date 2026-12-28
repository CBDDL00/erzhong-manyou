import {street} from './mingde-steps'
import {finishDetail,foliage,paint,seedRandom} from './mingde-detail'

const pi=Math.PI,steel=0xe5e7ea
const cabinetU=-44.16,cabinetV=10.36,sinkU=-51.21,sinkV=5.33
// Walk south from the west bend in Shuren Road. The cabinet is on the
// Mingde side, the trough on the opposite wall of the staff canteen.
export function canteenLane(draw,f){
 const {B,S,M,stop}=f
 const paving=(l,r,b,t,c,y=0)=>B((l+r)/2,(b+t)/2,r-l,t-b,street+y-.052,.051,c,false)
 // Bring the lane up to its two curbs. Leave the turn to the stone path free.
 paving(-50.51,-45.14,-16,14.97,0x76797b)
 for(const u of [-50.34,-45.32]){
  paving(u-.045,u+.045,-15.9,u> -46?14.94:11.7,0xe6e4d8,.005)
 }
 paving(-45.14,-40.1,-12.16,16.19,0xbfbeb4)
 paving(-53.15,-50.51,-11.5,10.56,0xd2d0c7)
 for(let j=0;j<34;j++){
  const v=-11.37+.64*j
  M(-51.77,v,2.51,.014,street,.004,0x969991)
  if(v< -2.34)M(-42.61,v,5.01,.012,street,.004,0x969991)
 }
 // A narrow path follows the outside of the garden, past the steps.
 for(const [v,d] of [[-9.43,4.82],[14.51,3.47]]){
  B(-43.19,v,3.63,d,street,.186,0xd1cbbc)
  S(-43.19,v,3.62,d,street,street+1.05)
  for(let i=0;i<d*2.7;i++){
   const [x,z]=f.P(-43.18+.95*Math.sin(i*3),v-d/2+.21+i*.36)
   draw.add(draw.ballG,x,street+.48,z,1.08,.68,.58,[0x3c693f,0x668140,0x4c7541][i%3],i,0,0,false)
  }
 }
 for(const [u,v,h] of [[-42.13,-8.69,9.8],[-42.26,14.53,9.38]]){
  const [x,z]=f.P(u,v)
  draw.tube(x,z,.19,street,h,0x776451)
  for(let j=0;j<13;j++){
   const a=2.4*j,r=1.9+.49*Math.cos(j)
   draw.add(draw.ballG,x+r*Math.cos(a),street+h+.84*Math.sin(j*3.7),z+r*Math.sin(a),2.2,1.88,1.66,[0x466940,0x325e3d,0x6a8746][j%3],a)
  }
 }
 const [x,z]=f.P(-41.49,8.64)
 B(-41.49,8.64,1.96,1.9,street,.21,0xb8b5a9)
 B(-41.49,8.64,1.71,1.65,street+.21,.037,0x6e7356)
 draw.tube(x,z,.15,street,6,0x6b5a46)
 for(const i of [-1,0,1])draw.add(draw.ballG,x+.55*i,street+5.68,z+i*.75,1.49,1.8,1.51,0x557545,i)
 S(-41.49,8.64,1.96,1.9,street,street+1.1)
 salesCabinet(f)
 washTrough(f)
 f.zone(58,(u,v,h)=>{
  if(h>street+1.85||u< -52.81||u> -40.12||v< -18.25||v>14.18||v< -11.6&&u> -44.92)return
  return street
 },(u,v)=>{
  if(v>11.58&&u< -46.02)return '学生食堂 · 白墙侧入口'
  if(u>=-48.3&&u< -46&&v>=-1.5&&v<.86)return '食堂路 · 远望餐饮中心'
  if(u> -43.55&&v> -6.85&&v< -4.15)return '女生宿舍 · 门前楼梯'
  if(u> -47.11&&v>7.74&&v<12.74)return '食堂路 · 学生售卖柜'
  if(u< -48.3&&v> -2.96&&v<9.81)return '食堂路 · 洗手槽'
  return '食堂路'
 })
 stop('canteen-lane','食堂路 · 树人路转角','沿路向前，左手是女生宿舍楼梯和售卖柜，右手是洗手槽',-47.62,-15.7,street,-.012,{eye:true,tilt:-.037})
 stop('dining-front','从食堂路看餐饮中心','前方是弧形窗，沿右侧白墙走到洗手槽尽头再右转',-47.68,-.86,street,-.19,{eye:true,tilt:-.145,portraitTilt:-.16})
 stop('student-cabinet','食堂路 · 学生售卖柜','宿舍楼梯往前，绿植上方是学生摆放小物的格子柜',-46.74,8.44,street,pi/2-.53,{eye:true,tilt:.112})
 stop('canteen-sinks','食堂路 · 洗手槽','沿右侧洗手槽往前看，路口是弧形的学生食堂',-48.75,-2.67,street,-.308,{eye:true,tilt:-.064})
}

function salesCabinet(f){
 const {B,S,M,tag}=f,u=cabinetU,v=cabinetV,y=street
 B(u+.18,v,.54,3.54,y+.419,1.956,0x9a9d9e)
 B(u+.12,v,.914,3.81,y+2.46,.103,0xe2e5e3)
 B(u+.06,v,.99,3.91,y+2.551,.043,0x98a0a1)
 B(u-.09,v,.894,3.8,y,.176,0xd3cdad)
 S(u-.09,v,.91,3.81,y,y+2.61)
 for(const s of [-1,1]){
  M(u+.338,v+1.699*s,.087,.081,y+.1,2.4,0x6a7376)
  M(u-.018,v+s*1.764,.632,.035,y+.401,1.997,steel)
 }
 tag(u-.344,v-1.726,y+1.42,.093,.111,pi/2,'29','#126aa0','#f4f9ff')
 finishDetail(f,'学生自售 · 不锈钢格子柜',u,v,y,24,kit=>{
  const {box,panel,rod}=kit,leaf=foliage(kit),rnd=seedRandom(29)
  const metallic=paint(768,448,(ctx,w,h)=>{
   for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    const x=i*w/7,b=j*h/4
    const g=ctx.createLinearGradient(x,b,x+20,b+h/4)
    for(const [t,col] of [[0,'#4c5053'],[.48,'#898685'],[.84,'#afaaa4'],[1,'#777675']])g.addColorStop(t,col)
    ctx.fillStyle=g;ctx.fillRect(x,b,w/7+1,h/4+1)
    for(let k=0;k<50;k++){
     ctx.fillStyle=k%2?'#fffdf60b':'#15151b09';ctx.fillRect(x,b+rnd()*110,110,rnd()*2)
    }
   }
  })
  panel(metallic,u-.094,v,1.39,3.5,1.96,-pi/2)
  for(let i=0;i<=7;i++)box(u-.21,v-1.75+i*.5,.252,.015,.412,1.974,steel,true)
  for(let i=0;i<=4;i++)box(u-.21,v,.258,3.53,.405+i*.49,.021,0xf7f7f8,true)
  const colors=[0xe8a194,0x86c7cd,0xffdaa6,0xf5dad2,0x98acd5,0xf9f2e5,0x92c293,0xe2b9d6]
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
   const z=v-1.5+i*.5,b=.427+j*.49,kind=(i*3+j*5)%8
   if(j===3&&i!==4||kind===4||i===2&&j===2)continue
   if(kind<=1){
    // Shallow trays with pastel pins and folded packets.
    box(u-.22,z,.186,.386,b,.049,colors[(i+j)%8])
    for(let a=0;a<9;a++){
     const x=u-.17-rnd()*.095,q=z+(.5-rnd())*.286,h=b+.076+rnd()*.05
     rod([x,q,h],[x-.037,q,h+.018],.037,colors[a%8],false)
    }
   }else if(kind%2){
    for(let k=0;k<5;k++){
     const c=colors[(k+i+j)%8]
     box(u-.21,z-.071+.006*k,.204,.211,b+.021*k,.017,0xfffaed,false,.17*rnd())
     box(u-.213,z-.071+.006*k,.21,.216,b+.021*k+.016,.006,c,false,.092*rnd())
    }
   }else{
    for(let k=0;k<4;k++){
     const h=.145+rnd()*.18
     box(u-.21,z-.159+k*.047,.168,.044,b,h,colors[(2*k+i)%8])
     box(u-.297,z-.159+k*.047,.009,.041,b+h-.067,.038,0xfff9ed)
    }
   }
  }
  // Original paper notices, with no personal contacts from the reference.
  for(const [i,j,title,price,col] of [[1,4,'手绘明信片','5 元 / 张','#6e68a4'],[0,2,'贴纸小铺','2 元','#43809a'],[4,3,'手作徽章','3 元','#ab5452'],[5,2,'便签','1 元','#6a8660'],[2,1,'旧书','5 元','#b28152']]){
   const map=paint(144,184,(ctx,w,h)=>{
    ctx.fillStyle='#fffdf4';ctx.fillRect(0,0,w,h)
    ctx.fillStyle=col;ctx.fillRect(5,6,w-10,34)
    ctx.font='bold 21px Microsoft YaHei';ctx.textAlign='center';ctx.fillStyle='#ffffff';ctx.fillText(title,72,31)
   if(title==='手作徽章'||title==='贴纸小铺'){
    for(let k=0;k<5;k++){
     ctx.fillStyle=k%2?col:'#f6cc7d'
     const x=28+k*20,b=82+Math.sin(k*2.4)*16
     ctx.beginPath();ctx.arc(x,b,15,0,pi*2);ctx.fill()
     ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-4,b-4,4,0,pi*2);ctx.fill()
    }
   }else if(title==='手绘明信片'){
    ctx.fillStyle='#b4dceb';ctx.fillRect(12,47,120,68)
    ctx.fillStyle='#ffde7c';ctx.beginPath();ctx.arc(94,69,15,0,pi*2);ctx.fill()
    ctx.fillStyle='#719c70';ctx.beginPath();ctx.moveTo(12,104)
    ctx.lineTo(49,66);ctx.lineTo(91,101);ctx.lineTo(132,81);ctx.lineTo(132,115);ctx.lineTo(12,115);ctx.fill()
   }else{
    for(let k=0;k<3;k++){
     ctx.fillStyle=[col,'#f9cb85','#86b0c6'][k]
     ctx.fillRect(26+7*(k%2),93-k*19,83,17)
     ctx.fillStyle='#fff';ctx.fillRect(34+7*(k%2),96-k*19,76,11)
    }
   }
    ctx.fillStyle=col;ctx.font='bold 25px Microsoft YaHei';ctx.fillText(price,72,148)
    ctx.fillRect(18,165,w-36,3)
   })
   const x=u-.349,q=v-1.49+i*.5,b=.42+.49*j
   panel(map,x,q,b-.138,.239,.304,-pi/2)
   box(x-.005,q,.012,.106,b-.012,.033,0xd9cbb4)
  }
  box(u-.127,v,.67,3.64,.174,.01,0x494031)
  for(let j=0;j<25;j++)for(let k=0;k<6;k++){
   leaf(u-.302,v-1.75+j*.145,.182,k*1.05,.11+rnd()*.083,.24+rnd()*.182,.14+rnd()*.095,[0x347348,0x6b9b38,0x459653,0x87a84f][j*k%4],rnd()-.54)
  }
 })
}

function washTrough(f){
 const {B,S,M,tag}=f,u=sinkU,v=sinkV,y=street,len=7.54
 // The tiled building opposite the steps runs at a slight angle to this lane.
 B(-52.69,.09,.158,20.13,y,1.027,0xf0efea)
 for(const t of [-10.1,-5.07,-.27,4.6,9.6])B(-52.66,t,.365,.44,y,7.92,0xeeeeec)
 B(-52.49,2.2,1.02,15.39,y+3.233,.158,0xe9e9e3)
 B(-52.36,-2.04,.18,2.2,y+.768,1.47,0x4e615e)
 tag(-52.258,-2.04,y+1.926,2.01,.312,-pi/2,'健 康 宣 传 栏','#317771','#f8faf3')
 for(let j=0;j<3;j++){
  const z=-2.04+(j-1)*.664
  M(-52.253,z,.038,.633,y+.84,.892,0xfaf3e3)
  for(let k=0;k<6;k++)M(-52.23,z,.019,.482-.04*(k%3),y+1.58-.099*k,.025,k?0x819898:0xbb5942)
 }
 // Drained planting strip. The sapling and the handbasin stand behind its lip.
 B(u-.33,v-.69,2.042,len+1.96,y,.072,0x575c49)
 for(const z of [v-5.39,v+4.02])B(u-.305,z,2.09,.128,y,.173,0xd3cfc0)
 B(u+.698,v-.69,.112,len+1.96,y,.18,0xddd6c3)
 S(u-.329,v-.69,2.143,len+1.96,y,y+1.27)
 B(u,v,.597,len,y+.677,.117,0xa2a9ad)
 // Trough, rolled edges, taps and return plumbing, all in a single row.
 finishDetail(f,'食堂路 · 连排洗手槽',u,v,y,36,kit=>{
  const {box,rod}=kit,leaf=foliage(kit),rnd=seedRandom(61)
  box(u,v,.662,len,.734,.034,0x888e92,true)
  for(const s of [-1,1]){
   box(u+.319*s,v,.027,len,.66,.221,0xf9fbff,true)
   box(u+.319*s,v,.055,len+.04,.872,.028,0xfcfeff,true)
   box(u,v+s*len/2,.658,.027,.678,.216,steel,true)
  }
  rod([u-.29,v-len/2,.928],[u-.29,v+len/2,.928],.039)
  for(let j=0;j<12;j++){
   const z=v+(j-5.5)*.624
   rod([u-.292,z,.926],[u-.292,z,1.105],.019)
   for(let k=0;k<9;k++){
    const pt=i=>[u-.163-.129*Math.cos(pi*i/9),z,1.105+.152*Math.sin(pi*i/9)]
    rod(pt(k),pt(k+1),.015)
   }
   rod([u-.034,z,1.11],[u-.034,z,1.068],.021)
   rod([u-.29,z,.942],[u-.29,z,1.012],.034)
   box(u-.202,z,.162,.029,.972,.026,0x99abba,true)
   box(u-.14,z,.044,.03,.992,.011,0x4784aa)
   rod([u+.044,z,.764],[u+.044,z,.771],.046,0x354147,false)
   if(j%3===0){
    rod([u+.044,z,.676],[u+.044,z,.131],.042,0xb7b2a4,false)
   }
  }
  for(let j=0;j<7;j++){
   const q=v+(j-3)*1.22
   for(const s of [-1,1])box(u+s*.268,q,.05,.056,.066,.612,steel,true)
   box(u,q,.574,.06,.312,.039,steel,true)
   box(u+.312,q,.043,.044,.659,.222,steel,true)
  }
  rod([u+.044,v-3.63,.149],[u+.044,v+3.69,.149],.058,0x989d98,false)
  // Ringed trunk and arching palm fronds in front of the window band.
  const stem=(t)=>[u-.42-.42*t,v-4.56-.59*t,.05+t*7.82]
  for(let i=0;i<35;i++)rod(stem(i/35),stem((i+1)/35),.198-i*.0013,[0x75573f,0x674934,0x705340][i%3],false)
  const [x,z,h]=stem(1)
  for(let j=0;j<19;j++){
   const a=j*2.399,l=2.56+.69*rnd(),lift=(j%6)*.58-.9
   const pt=t=>[x+Math.sin(a)*t*l,z+Math.cos(a)*t*l,h+t*lift+2.8*t*(1-t)]
   for(let i=0;i<13;i++){
    rod(pt(i/13),pt((i+1)/13),.036,0x536139,false)
    const p=pt((i+.28)/13)
    for(const s of [-1,1])leaf(...p,a+s*.94,.205,.25,.94*(1.19-i*.05),[0x275a3c,0x427349,0x516931][i%3],.74)
   }
  }
  for(let i=0;i<180;i++)leaf(u-.58+rnd()*.96,v-5.19+rnd()*9.09,.09,i*1.54,.13,.22+rnd()*.33,.28,i%2?0x699252:0x417333)
 })
}
