import {hallLobbies} from './hall-foyer'
const pi=Math.PI, linen=0xeee9df,white=0xf8f6ef,steel=0x6d8286,wood=0xb4774a,oak=0xdab073,walnut=0x753b2b,red=0xa32834,deep=0x282534

// Northern entrance opposite the ball courts. The curved balcony, seat
// colour and ribbed lights follow the two available reverse views.
export function auditorium(draw){
 const f=draw.room(197,79,-.423)
 const {B,M,slab,solid,S,tag,plant,lamp,zone,stop,P}=f
 hallLobbies(draw,f)
 slab(19.58,0,.47,32.71,0,14.3)
 for(const t of [-1,1]){
  slab(0,t*16.15,39.51,.38,0,14.3,linen)
  slab(-19.63,t*8.86,.57,14.95,0,14.3)
  B(-20.04,t*1.41,1.38,.13,.09,3.92,steel)
  B(-20.22,t*1.29,.97,.075,.09,3.86,0x587d8a)
  B(-19.69,t*1.29,.08,.12,.09,3.92,steel)
  B(-19.87,t*1.18,.059,.057,.9,1.26,white)
  B(-20.71,t*1.37,.13,.16,.09,3.92,steel)
  M(-1.21,t*15.919,35.9,.08,.14,1.73,0xddc4ac)
  M(-1.21,t*15.865,35.93,.064,1.87,.13,0xb29064)
  M(-1.21,t*15.94,35.96,.075,1.98,11.85,0xfff5e4)
  for(let j=-2;j<=2;j++){
   M(j*6.31,t*15.77,.47,.24,2.08,9.2,0xe9e0d4)
   M(j*6.31,t*15.58,.28,.27,6.44,1.31,0x353940)
   for(let i=0;i<4;i++)M(j*6.31,t*15.417,.21,.057,6.6+i*.27,.04,0x525660)
  }
  M(0,t*15.46,36,.62,11.5,.29,0xf8edcf)
  M(0,t*15.22,36,.14,11.86,.11,0xffdc8d,0,true)
  M(0,t*15.5,36,.88,12.55,.44,white)
  plant(-18.86,t*3.21,.11,1.35)
  for(const u of [-11,6]){
   M(u,t*15.8,2.22,.26,.09,2.87,0x6d4339)
   M(u,t*15.62,.06,.08,.11,2.86,0xb88759)
   M(u,t*15.63,.71,.088,2.98,.24,0x4a9d78,0,true)
  }
 }
 slab(-19.62,0,.6,3.06,3.94,10.36,linen)
 slab(0,0,39.64,32.58,13.84,.41,white)
 M(2.836,0,32.906,22.73,-.115,.217,0xc18061)
 S(2.836,0,32.906,22.73,-.115,.101).deck=true
 M(.064,0,27.07,2.57,.101,.017,0x972735)
 for(const v of [-6.62,6.62])M(-.25,v,26.18,1.63,.1,.012,0xaa3538)
 for(let t=-6;t<=6;t++){
  const v=t*2.28
  M(0,v,38,.43,13.68,.17,0x41434a)
  M(0,v+.23,38,.062,13.63,.077,0xe0d4bf)
  for(let j=-8;j<=8;j++)M(j*2.21,v,.37,.216,13.61,.083,0xfff7d8,0,true)
 }
 // Paired side blocks leave open aisles to the stage. Collide with each
 // bank separately and leave both the cross-aisle and front aisle open.
 function seats(start,rows,base,balcony){
  for(let j=0;j<rows;j++){
   const x=start+j*1.11
   const rowY=base
   if(balcony)M(x-.24,0,1.12,15.95,5.661,.026,0x815640)
   if(!balcony&&j===7)continue
   for(const t of [-1,1])for(const n of [0,1]){
    const middle=n?8.634:3.95,count=n?5:7
    if(balcony&&n&&j===3)continue
    const xx=x-(n?.28:0)
    S(xx,t*middle,.75,.618*count,rowY,rowY+1.05)
    for(let i=0;i<count;i++){
     const z=t*(middle+(i-(count-1)/2)*.618),r=(i+j)%3
     M(xx-.12,z,.144,.558,rowY+.23,.83,[0x942434,0xad2538,0xb02b38][r])
     M(xx-.12,z,.149,.533,rowY+1.021,.059,0xb73741)
     M(xx-.12,z,.124,.479,rowY+1.08,.032,0xc74a4c)
     M(xx-.194,z,.034,.497,rowY+.24,.46,0x78252b)
     M(xx+.127,z,.413,.53,rowY+.406,.139,0xca3641)
     M(xx+.037,z+.282,.49,.062,rowY+.58,.085,0x582a22)
     M(xx+.055,z,.129,.29,rowY,.415,deep)
    }
   }
  }
 }
 seats(-11.58,17,.112,false)
 // White balcony fascia and slim metal handrail.
 for(let i=-14;i<=14;i++){
  const lead=-7.92-.017*i*i
  const rear=Math.abs(i)>8?-15.566:-19.3
  M((lead+rear)/2,i,lead-rear,1.02,5.15,.53,0xf7f5f2)
  S((lead+rear)/2,i,lead-rear,1.02,5.13,5.674).deck=true
  S(lead,i,.19,1.064,5.67,6.86)
  M(lead,i,.24,1.08,5.17,1.43,white,i*.034)
  M(lead,i,.1,1.08,6.83,.075,steel,i*.034)
  M(lead,i,.07,.076,6.52,.33,steel)
  if(!(i%2))for(const x of [-17.8,-14.2,-12.13])lamp(x,i,5.14,.24,.24)
 }
 seats(-14.556,4,5.68,true)
 M(-13.883,0,9.415,2.612,5.687,.012,0x902535)
 for(const t of [-1,1])M(-13.883,1.212*t,9.412,.035,5.699,.003,0xc49259)
 for(let k=-6;k<=6;k++){
  M(-19.23,k*2.34,.15,2.337,5.34,8.41,0xf2eadd)
  M(-19.11,k*2.34,.106,.082,7.26,6.37,0xd2c8b8)
  if(Math.abs(k)===3){
   M(-19.04,k*2.34,.19,1.94,7.02,3.32,walnut)
   M(-18.9,k*2.34,.079,.73,10.42,.22,0x53a773,0,true)
  }
 }
 for(let k=-9;k<=9;k++){
  M(-18.7,k*1.59,.23,.44,11.15,.082,0xffe7c1,0,true)
 }

 const text='团结协作艰苦奋斗继往开来'
 for(let i=0;i<text.length;i++){
  let v=i-5.5+(i<4?-.47:i>=8?.47:0)
  tag(-7.69-.017*v*v,v,5.94,.84,.79,-pi/2+.034*v,text[text.length-1-i],null,'#9c2630')
 }
 // Apron with four broad treads up the centre, a proscenium and curtains.
 const start=10.35
 M(14.88,0,9.04,29.76,.09,.804,walnut)
 M(14.88,0,9.05,29.77,.894,.048,0xb2673a)
 for(let j=0;j<4;j++){
  const u=start-1.6+.4*(j+.5)
  M(u,0,.405,4.3,.095,.19*(j+1),wood)
  M(u-.15,0,.076,4.29,.096+.19*(j+1),.014,oak)
 }
 for(const t of [-1,1]){
  S(start+.09,t*8.54,.19,12.83,0,.91)
  S(14.9,t*14.86,9,.12,0,.92)
  solid(15.37,t*11.79,6.8,5.94,.91,11.66,0x772432)
  for(let j=0;j<33;j++)M(11.9+.14*Math.cos(j*1.52),t*(8.83+j*.184),.281,.19,.944,11.87,[0x92202a,0x721726,0xb22a32,0x9a2330][j%4])
  for(let i=0;i<10;i++)M(11.9,t*8.68,.54,.57,6.9+i*.33,.31,deep)
  M(11.91,t*9.34,.26,.069,1,11.25,0xd19859)
 }
 solid(17.94,0,.49,17.98,.92,11.79,deep)
 M(17.66,0,.083,16.73,1.82,8.99,0x9b2733)
 for(let y of [2.27,10.32])M(17.59,0,.052,15.84,y,.047,0xd5aa63,0,true)
 tag(17.56,0,7.27,12.4,1.71,pi/2,'珠海市第二中学',null,'#fff3d5')
 tag(17.56,0,5,6.36,.84,pi/2,'人 民 东 路 校 区',null,'#e6be87')
 M(11.89,0,.46,22.81,11.21,2.15,0x931f2e)
 for(let v=-8;v<=8;v+=1.6){
  M(10.28,v,.53,.44,10.2,.48,deep)
  M(10.56,v,.048,.31,10.23,.32,0xffedc9,0,true)
 }
 M(10.24,0,.19,20,10.64,.14,0x424545)
 // Piano silhouette, legs, key bed and an angled lid.
 solid(13.45,-6.1,2.27,1.67,.94,1.01,0x242229)
 M(13.31,-6.1,2.34,1.75,1.99,.155,0x131921)
 M(13.31,-6.1,2.19,1.66,2.43,.083,0x242329,0,false,-.35)
 M(12.23,-6.1,.27,1.61,1.75,.059,0xf8f6de)
 for(let j=-10;j<=10;j++)if(j%5!==0)M(12.3,-6.1+j*.073,.129,.037,1.81,.039,deep)
 zone(28,(u,v,y)=>{
  if(Math.abs(v)>15.99||u<-19.54||u>19.55)return
  if(u>=start&&Math.abs(v)<14.87)return .942
  if(u>8.75&&Math.abs(v)<2.16)return .095+(Math.floor((u-8.75)/.4)+1)*.19
  return .112
 },(u,v,y)=>y>.9?'礼堂 · 舞台':'礼堂 · 观众席')
 stop('hall','礼堂 · 观众席','红色座椅、二层楼座与木舞台',-6.45,0,.112,pi/2,{eye:true})
 stop('hall-door','礼堂正门','从立德路走进白色前厅，靠近双开木门进入观众席',-24.2,0,.095,pi/2,{minor:true})
 stop('stage','从舞台看礼堂','转身可看舞台，沿中间台阶走到观众席',11.27,.16,.942,-pi/2,{eye:true})
 f.finish()
}

// Keep the original surveyed polygon on the upper floors. The first floor
// follows the same perimeter except at the open entrance below the canopy.
export function curvedRooms(draw,id,pts,H,n){
 const lib=id==='S8',height=H/n,face=lib?draw.frame(pts[18],pts[1]):draw.frame(pts[20],pts[21])
 const f=draw.room(face.x,face.z,face.a),{P,B,M,slab,S,solid,tag,zone,stop,door,plant,lamp}=f
 const skip=lib?[18,19,0]:[20]
 draw.poly(pts,height-.25,H-height+.25,lib?0x182933:0xe3e4df)
 draw.obstacle(pts,height-.25,H+.62)
 draw.poly(pts,.036,.069,0xdcd5c7)
 draw.edges(pts,(p,q,i)=>{
  if(skip.includes(i))return
  const g=draw.frame(p,q)
  g.B(0,0,g.w+.038,.138,.061,height-.28,lib?0x385665:linen)
  g.S(0,0,g.w+.038,.177,.05,height-.23)
  g.B(0,-.102,g.w+.06,.127,.093,.36,wood)
  if(lib)g.B(0,-.115,.091,.17,.14,height-.33,oak)
 })
 const half=lib?1.67:1.33
 for(const t of [-1,1]){
  const len=face.w/2-half
  slab((len/2+half)*t,0,len+.035,.205,0,height-.25,lib?0x3a5c6b:linen)
  for(let j=0;j<len;j+=.83)B((half+j)*t,.158,.087,.13,.1,2.89,steel)
  plant(t*(half+.87),-1.14,.106,1.13)
 }
 slab(0,0,half*2,.226,2.94,height-3.12,0x375966)
 door(0,0,.102,2*half,2.83)
 zone(34,(u,v)=>v<.02&&draw.inside(...P(u,v),pts)?.105:undefined,()=>lib?'图书馆 · 阅览区':'食堂 · 一层')
 if(lib){
  for(let i=-2;i<=2;i++){
   M(i*4.2,-6.73,4.16,8.16,3.455,.037,0xc4c2b6)
   M(i*4.2,-6.73,.13,8.18,3.394,.06,0x8a6a54)
  }
  // Book stacks sit on either side of a clear axis from the forecourt.
  for(let t of [-1,1])for(let i=0;i<3;i++){
   const u=t*(4.35+i*3.05),v=-5.71,width=.72,length=i===2?4.06:5.17
   M(u,v,width+.2,length+.09,.106,.013,0x736558)
   solid(u,v,width,length,.105,1.94,0xb1895d)
   M(u,v,width+.12,length+.14,2.03,.096,oak)
   for(let j=0;j<5;j++){
    const y=.17+j*.37
    M(u,v,width+.094,length+.016,y,.059,0xd6ae7b)
    for(let k=1;k<length/.113-1;k++){
     const h=.213+.081*Math.abs(Math.sin(k*77+i+j))
     const col=[0x446978,0xb86f5c,0xc1a276,0x5c8374,0xc7d4cc,0x46565e,0xb89370,0xb65a41][(k+Math.floor(k/3)*i+j*5)%8]
     const z=v-length/2+k*.113
     M(u,z,.771,.101,y+.052,h,col)
     if(k%2===0)M(u,z,.79,.073,y+.129,.032,0xf8ebca)
    }
   }
  }
  for(const [u,v] of [[-5.7,-9.75],[.55,-10.5],[6.12,-10.77],[12.73,-7.43]]){
   M(u,v,3.57,1.11,.106,.009,0x605342)
   solid(u,v,3.53,1.03,.1,.69,wood)
   M(u,v,3.64,1.17,.79,.077,oak)
   M(u,v,.085,1.18,.87,.4,0x71928b)
   for(const s of [-1,1])for(let j=-1;j<=1;j++){
    const x=u+j*1.03,z=v+s*.9
    chair(f,x,z,s,0x507973)
    M(x,z-s*.59,.345,.28,.87,.04,0xeee6d2,.09)
   }
   lamp(u,v,3.42,2.53,.3)
  }
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)lamp(i*4.21,-3.23-3*j,3.42,2.05,.24)
  tag(0,-12.13,2.04,3.82,.72,0,'静 心 阅 读','#355b54','#faf5df')
  M(0,-12.18,3.99,.08,1.58,.91,wood)
  stop('library','图书馆','从雨棚下进门，穿过书架到阅览桌',0,-2.48,.105,pi,{eye:true})
 }else{
  tag(0,.164,3.38,3.99,.61,0,'学生食堂','#305b54','#f7f1df')
  B(0,.109,4.1,.13,3.01,.741,0x243f48)
  B(0,1.04,5.04,2.14,3.83,.153,0xced8d6)
  const names=['面　点','汤　粉','套餐一','套餐二','汤　饭']
  for(let i=0;i<5;i++){
   const u=-12+i*3.71
   solid(u,-14.9,3.68,3.3,.102,3.76,0xdddad1)
   M(u,-13.19,3.44,.18,1,1.54,0x394543)
   M(u,-13,3.66,.48,.95,.1,0xb9c5bc)
   M(u,-13.08,3.35,.088,1.92,.063,steel)
   tag(u,-13.09,2.94,3.37,.69,0,names[i],i<2?'#216356':'#a74131','#fff5dc')
   for(let j=-2;j<=2;j++){
    M(u+j*.58,-12.85,.51,.31,1.055,.069,steel)
    M(u+j*.58,-12.85,.458,.289,1.123,.049,[0xbf7538,0x678143,0xe5c16b][(j+2+i)%3])
   }
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   const u=-11.41+i*3.85,z=-9.98+j*2.87
   if(i===3||i===0&&j>0||i===1&&j===2)continue
   M(u,z,2.6,1.97,.1,.011,0x796e63)
   S(u,z,2.28,1.98,.102,.89)
   M(u,z,2.37,.795,.83,.066,0xe6d7b5)
   for(const t of [-1,1]){
    M(u+t*.84,z,.08,.096,.1,.76,steel)
    M(u+t*.84,z,.08,1.78,.11,.064,steel)
    for(let k=-1;k<=1;k++){
     M(u+k*.746,z+t*.78,.46,.406,.49,.106,j%2?0x7b9c85:0xb86749)
     M(u+k*.746,z+t*.78,.082,.072,.124,.39,steel)
    }
   }
  }
  for(let i=-3;i<=2;i++)for(let j=0;j<3;j++)lamp(i*3.34,-5.4-3.21*j,3.89,1.64)
  for(let i=-2;i<=2;i++){
   M(i*3.91,-8.56,.062,.06,3.28,.58,steel)
   for(let k=0;k<3;k++)M(i*3.91+.43*Math.cos(k*2.094),-8.56+.43*Math.sin(k*2.094),.93,.134,3.25,.07,steel,2.094*k)
  }
  stop('dining','食堂一层','沿中间过道走到取餐窗',0,-2.36,.105,pi,{eye:true})
 }
 stop((lib?'library':'dining')+'-door',lib?'图书馆门外':'食堂门外','沿入口直走即可进入',0,lib?5.69:3.27,.095,pi,{minor:true})
 f.finish()
}
function chair(f,u,v,t,color){
 f.M(u,v,.48,.45,.505,.068,color)
 f.M(u,v+.195*t,.48,.07,.526,.46,color)
 for(const i of [-1,1])f.M(u+.19*i,v,.044,.34,.11,.4,steel)
 f.S(u,v,.46,.47,.11,.91)
}

export function volleyballHall(draw){
 const f=draw.room(176.34,186.78,.003)
 const {M,B,slab,S,zone,stop,lamp,tag}=f
 for(const t of [-1,1]){
  slab(0,t*15.52,43.82,.37,.012,13.44)
  slab(-21.81,t*8.4,.41,14.37,.01,13.45)
  M(0,15.258*t,43.4,.23,.13,2.7,0x547f88)
  M(0,15.27*t,43.4,.13,2.86,10.51,linen)
  for(let j=-6;j<=6;j++){
   M(j*3.28,15.03*t,.33,.531,.13,13.31,0xb3bcbb)
   M(j*3.28+1.54,15.1*t,2.54,.26,6.16,5.11,0xa2c2cd)
   for(let k=0;k<3;k++)M(j*3.28+1.54,14.94*t,2.65,.095,7.41+k*1.3,.067,white)
  }
 }
 slab(21.83,0,.32,31.44,0,13.5)
 slab(-21.81,0,.37,2.64,2.98,10.48)
 B(-22.14,0,.22,4.31,3.08,.76,0x285766)
 tag(-22.27,0,3.46,3.97,.71,pi/2,'排 球 馆',null,'#fffbed')
 slab(0,0,43.89,31.35,13.24,.27)
 M(0,0,43.27,30.74,.067,.047,0x368b89)
 for(let i=-3;i<=3;i++){
  const x=i*6.66
  M(x,0,.19,30.54,12,.23,steel)
  M(x,0,.21,30.54,13,.19,steel)
  for(let j=-9;j<=9;j++){
   M(x,j*1.58,1.89,.14,12.57,.092,steel,pi/2,false,(j%2?.55:-.55))
   if(j%3===0)lamp(x,j*1.58,11.97,1.62,.32)
  }
 }
 for(const u of [-10,10]){
  M(u,0,9.09,18.07,.114,.011,0xd8915d)
  for(let t of [-1,1]){
   M(u+t*4.5,0,.063,18.05,.125,.009,white)
   for(const v of [3,9])M(u,t*v,9.05,.063,.125,.009,white)
   M(u+t*5.2,0,.21,.21,.13,2.67,0x226e90)
   S(u+t*5.2,0,.21,.21,.13,2.81)
  }
  M(u,0,9.08,.059,.125,.009,white)
  S(u,0,10.45,.12,1.25,2.54)
  for(let j=0;j<10;j++)M(u,0,10.4,.015,1.46+j*.106,.014,0x3a4650)
  for(let j=-48;j<=48;j++)M(u+j*.106,0,.012,.014,1.46,.99,0x384351)
  M(u,0,10.43,.039,2.414,.078,white)
 }
 zone(28,(u,v)=>Math.abs(u)<21.76&&Math.abs(v)<15.44?.126:undefined,()=>'排球馆 · 场内')
 stop('volley','排球馆','从西侧进入双场地，中央通道可通行',-18.51,-10.8,.126,.69,{eye:true})
 stop('volley-door','排球馆西侧','从体育馆旁的路进入',-24.26,0,.095,pi/2,{minor:true})
 f.finish()
}
