// Exterior refinements from the two supplied aerial recordings. Metres use
// the existing site frame, not an orthophoto. b.footprint stays untouched.
import {diningOutline} from './dining-arc'
import {shoulder} from './east-road'
import {fanBanner} from './fan-banner'
import {residenceEntrance} from './dorm-entry'
const pi=Math.PI, ivory=0xf3f4f2, blue=0x406ea9, win=0x344956, slate=0x535864, edge=0xcbd2d5
export function aerialParts(draw){
 const {box,tube,post,add,boxG,ballG,orbG,poly,roof,line,frame,edges,local,obstacle,sign,along}=draw
 // Repeated open roof screens are at different heights on Mingde and Houde.
 function shade(B,u,v,w,d,H,rise=1.6){
  let n=Math.ceil(w/3.4),m=Math.ceil(w/.56)
  for(let k=0;k<=n;k++)B(u+w*(k/n-.5),v,.24,.29,H,rise,ivory)
  for(let s of [-1,1]) B(u,v+s*d*.45,w,.16,H+rise,.19,ivory)
  for(let k=0;k<m;k++)B(u+w*((k+.5)/m-.5),v,.14,d,H+rise+.13,.15,edge,false)
 }
 function westName(P,u,v,y,w,a,str){
  const [x,z]=P(u,v)
  sign([x,y,z],w,w*.34,a+pi/2,str,null,'#2c3943')
 }
 function tower(origin,pts,H,n,a){
  const {B,P,S}=origin
  // 02 01:30–01:44. Above a low entrance block the west facade has a
  // grey return, six columns of framed windows and two narrow stair bays.
  let foot=6.8,w=20.8,d=40,front=-10.9
  const pitch=(H-foot)/(n-2)
  draw.rooms.bowen(origin,pts,foot,pitch,H)
  // Keep the canopy and the upper fabric outside the furnished cutaway.
  B(-16.95,2,3.42,8.61,4.14,.28,0xefeada)
  for(let v of [-2.14,6.14])B(-16.99,v,3.51,.18,4.19,.39,0x893e3c)
  B(-18.716,2,.197,8.73,4.08,.52,0x914542)
  for(let i=0;i<5;i++)B(-18.82,2,.016,8.7,4.14+i*.096,.013,0x6d3332,false)
  for(let j=-11;j<=11;j++)B(-18.821,2+j*.382,.015,.01,4.081,.514,0x763837,false)
  // Keep both returns against the podium wall, clear of the drive rising
  // beside the classroom block and its turn toward Shuren Road.
  // End before the wash trough, its taps and the wall-mounted noticeboard.
  const ends=[7.62,12.37]
  for(let v of ends){
   B(shoulder-.52,v,.5,.5,0,8.15,ivory);S(shoulder-.52,v,.51,.51,0,8.15)
   for(let y of [3.92,7.78])B(shoulder-.11,v,1.49,.49,y,.41,ivory)
  }
  for(let y of [3.92,7.78])B(shoulder-.52,(ends[0]+ends[1])/2,.48,ends[1]-ends[0]+.44,y,.42,ivory)

  for(let s of [-1,1]){
   let x=front+(s===1?w:0)
   B(x,-15,.25,10,foot,H-foot,0x8897a7)
   B(x,13.96,1.02,5.1,foot,H-foot+.63,ivory)
   B(x,18.39,1.39,2.97,foot,H-foot+1,0xe2e7ea)
   const sill=s<0?foot+pitch*3:foot
   B(x,3.47,.37,16.55,sill,H-sill,0xdad5c7)
   for(let k=0;k<n-2;k++){
    let y=foot+pitch*k
    B(x,-14.89,.3,10.21,y,.064,0x6f7c8d,false)
    for(let t of [-18.42,-15.75,-13.08,-10.41])B(x+s*.136,t,.055,.067,y,pitch,0x738597,false)
    B(x+s*.51,16.32,.084,4.44,y+.13,.075,0xb6c1cc,false)
    for(let v of [13,19])B(x+s*.64,v,.19,.93,y+.52,pitch-.99,win)
    for(let j=-3;j<=2;j++){
     let v=.98+j*2.81
     if(s<0&&k<3&&j<0)continue
     if(s<0&&k===2&&j<=1)continue // 518: actual bay window and solid shower return
     B(x+s*.24,v,.18,2.24,y+.72,1.89,ivory)
     B(x+s*.34,v,.069,1.98,y+.87,1.57,(j+k)%3?win:0x546e7d,false)
     B(x+s*.39,v,.068,.07,y+.85,1.62,edge,false)
     B(x+s*.42,v,.069,2.02,y+1.99,.07,edge,false)
     B(x+s*.52,v,.94,2.76,y+2.65,.18,ivory)
     if(j%2)B(x+s*.93,v,.14,.14,y,pitch,ivory)
     for(let off of [-.83,.83])B(x+s*.443,v+off,.112,.085,y+.81,1.76,edge,false)
     B(x+s*.69,v,.43,2.22,y+.67,.089,0xd2d6d5,false)
     B(x+s*.477,v,.081,2.07,y+1.24,.048,ivory,false)
    }
   }
  }
  for(let s of [-1,1])for(let k=0;k<n-2;k++){
   for(let j=-2;j<=2;j++){
    const u=j*3.37-.2,y=foot+.9+k*pitch
    B(u,s*20.06,1.72,.17,y-.047,1.78,0x93a4ae,false)
    B(u,s*20.16,1.56,.063,y,1.65,(k+j)%3?win:0x587283,false)
    B(u,s*20.21,.053,.076,y,1.66,0xbbc8ca,false)
    B(u,s*20.21,1.61,.074,y+1.17,.068,0xc3cdcd,false)
    B(u,s*20.16,1.84,.35,y-.083,.084,ivory)
   }
  }
  westName(P,front-.82,16.19,10.8,3.46,a,'博闻楼')
  B(-.5,0,20.8,40,H,.21,slate)
  for(let s of [-1,1]){
   B(-.5,s*19.89,20.8,.29,H,.92,ivory)
   B(-.5+s*10.24,0,.3,40,H,.91,ivory)
  }
  // Long and short banks have separate frames. Their visible tilt
  // does not establish the use of the equipment.
  const rack=(u,v,length,y)=>{
   add(boxG,...xyz(P(u,v),y+1.26),length,.14,2.55,0x8ea4ba,a,.392)
   for(let t of [-1,1])B(u,v+t*1.17,length,.105,y,t<0?1.73:.78,0xd2d9df)
   for(let j=0;j<=8;j++)add(boxG,...xyz(P(u+length*(j/8-.5),v),y+1.349),.059,.059,2.56,ivory,a,.392,0,false)
   for(let s of [-1,1])B(u+s*length/2,v,.103,2.58,y,.49,0x9ba6ae)
  }
  for(let j=0;j<8;j++)rack(-3.85,-17.25+j*2.93,11.34,H+.21)
  B(-.62,11.42,18.87,10.83,H+.22,.21,0x78818e)
  B(-6.16,13.61,7.26,8.37,H+.43,2.02,0xdbe0e1)
  B(-6.16,13.61,7.47,8.43,H+2.45,.192,slate)
  for(let j=0;j<3;j++)rack(4.02,10.12+j*3.08,8.01,H+.43)
  for(let i=0;i<3;i++){
   const pos=P(5.36,-5.64+i*4.34)
   tube(...pos,1.5,H+.21,3.06,0xbac3cb)
   for(let y of [.42,1.67,3.19])tube(...pos,1.55,H+y,.12,ivory)
   tube(...pos,1.29,H+3.31,.058,0x939fac)
   tube(...pos,.361,H+3.37,.137,edge)
   B(5.69,-5.64+i*4.34,5.15,.11,H+1.05,.111,edge)
   B(7.52,-5.64+i*4.34,.121,.121,H+.24,1.64,edge)
  }
  B(8.12,0,.15,33.35,H+1.06,.14,0xe1e4e3)
  for(let v of [-9.64,6.37]){
   B(5.77,v,6.21,.13,H+.24,1.56,0x8a939b)
   B(5.77,v,6.31,.19,H+1.81,.17,edge)
  }
  for(let j=-7;j<=7;j++){
   B(-10.7,j*2.72,.22,.15,H+.72,.96,edge)
   B(9.62,j*2.72,.22,.15,H+.72,.96,edge)
  }
  for(let u of [-10.7,9.62])B(u,0,.12,39.4,H+1.62,.107,ivory)
  shade(B,-.5,-18.98,18.21,1.76,H,1.82)
 }
 const xyz=([x,z],y)=>[x,y,z]
 function stairEnd({P,B},u,v,w,d,base,h,a){
  // Raised triangular cheek on the far end and a recessed grey cap.
  const rise=1.77,angle=Math.atan2(rise,d)
  B(u,v,w,d,base,h,ivory)
  B(u,v,w+.07,d+.12,base+h,.14,slate)
  for(let s of [-1,1]){
   B(u+s*(w/2-.08),v,.18,d+.12,base+h-.03,.31,ivory)
   B(u,v+s*(d*.5-.07),w+.11,.17,base+h-.03,.32,edge)
  }
  const [xx,zz]=P(u+w*.5-.095,v)
  for(let i=0;i<22;i++){
   B(u+w*.5-.095,v+d*((i+.5)/22-.5),.25,d/22+.012,base+h,.28+rise*(i+.5)/22,ivory)
  }
  add(boxG,xx,base+h+.28+rise/2,zz,.295,.172,Math.hypot(d,rise)+.11,ivory,a,-angle)
  for(let j=-1;j<=1;j++)B(u-w*.5-.034,v+.29*j,.088,.06,base+.18,h-.09,0xb4c2ca,false)
  B(u-w*.5-.08,v-d*.32,.16,1.02,base+.23,h*.69,win)
 }
 function residences({B,S,P,x,z},id,H,n,a){
  const isM=id==='S2',left=id==='S3',right=id==='S5',dh=H/n
  // Keep an actual recess behind the balcony, including the side returns.
  function wing(u,v,w,d,skipEnd=false){
   const foot=isM?dh:0
   B(u,v,w,d-2.3,foot,H-foot,0xe4e8e7);S(u,v,w,d,foot,H+.3)
   B(u,v,w,d,H,.24,slate)
   for(let s of [-1,1]){
    const face=v+s*(d/2-1.11),rim=v+s*d/2
    const inward=isM&&(v<0?s>0:s<0)
    B(u+s*(w/2-.305),v,.61,d,foot,H+.72-foot,ivory)
    B(u,rim,w,.26,H,.64,ivory)
    const num=Math.round(w/3.34),pitch=w/num
    for(let k=isM?1:0;k<n;k++){
     const y=k*dh, rail=right&&s<0?blue:ivory
     B(u,face,w-.69,.13,y+.17,dh-.43,win)
     B(u,rim-s*.54,w,1.28,y,.225,ivory)
     if(isM&&(s<0||inward)){
      // On the long wing the courtyard stops at the east return.
      const span=s<0?w:35,mid=u-(w-span)/2
      if(w>span)B(u+span/2,rim,w-span,.21,y+.2,.82,rail)
      B(mid,rim,span,.21,y+.2,.169,rail)
      for(let i=0;i<5;i++)B(mid,rim+s*.07,span,.068,y+.367+i*.164,.048,0xb9c1bd,false)
      if(!inward)B(mid,rim-.08,span,.085,y+2.51,.052,0x4e5050,false)
     }else B(u,rim,w,.21,y+.2,s<0?.6:.82,rail)
     B(u,rim,w,.095,y+1.18,.08,0x94acb7,false)
     for(let j=0;j<num;j++){
      const t=u+pitch*((j+.5)-num/2)
      B(t-.37,face+s*.105,pitch*.42,.09,y+.9,1.28,(j+k)%3?0x8095a2:0x526d79,false)
      B(t+.76,face+s*.116,.76,.156,y+.21,2.17,0xadb5ba,false)
      B(t+.75,rim,.077,.11,y+.72,.46,edge,false)
      if(inward&&t> -33.5&&t< -10.4)continue
      if(s<0){
       if(isM){
        for(let i=0;i<3;i++){
         const col=[0xd9dde5,0xf8f3ee,0x364467,0xadb7c3,0x334363,0xf2eff1][(i*3+j*5+k)%6]
         if((j+i+k)%4===0||k===0)continue
         const h=(i+k+j)%2?.86:1.06
         B(t-.77+i*.54,rim+.143,.396,.072,y+2.51-h,h,col,false)
         B(t-.77+i*.54,rim+.143,.536,.075,y+2.24,.22,col,false)
        }
        continue
       }
       B(t-.75,rim-s*.12,.93,.51,y+.29,.79,0xd0d9d8,false)
       B(t-.75,rim+s*.15,.79,.05,y+.62,.34,0x64787e,false)
      }
     }
    }
    for(let j=0;j<=num;j++) B(u+(j-num/2)*pitch,rim-s*.43,.32,1.46,foot,H+.27-foot,ivory)
    shade(B,u,rim-s*.79,w,1.92,H,s<0?.64:1.85)
    if(skipEnd&&s===1)continue
    for(let k=isM?1:0;k<n;k++)for(let t of [-1,1]){
     const x=u+s*(w/2+.014),z=v+t*1.74,y=k*dh+.9
     B(x,z,.086,1.18,y,1.39,win,false)
     B(x+s*.065,z,.053,1.21,y+1.03,.064,0xabbcbe,false)
     B(x+s*.065,z,.054,.056,y,1.39,0xaec0c5,false)
     B(x+s*.073,z,.261,1.37,y-.057,.072,ivory)
    }
   }
   for(let t of [-1.04,.52,1.11])B(u,v+t,w-.9,.09,H+.35,.097,edge,false)
   for(let j=-w/2+1.3;j<w/2;j+=3.79)B(u+j,v,.086,3.21,H+.26,.13,0xa8b4ba,false)
  }
  if(isM){
   draw.rooms.mingde(x,z,a,dh,n)
   wing(0,-5.5,79,9.6)
   wing(-22,11.15,35,8.54,true)
   // The west return is an open gallery over the entrance, built in mingde.
   {
    const u=-7.82,b=dh
    B(u,3.1,6.6,7.92,b,H-b,ivory);S(u,3.1,6.6,7.92,b,H+.28)
    B(u,3.1,6.6,8.02,H,.25,slate)
    for(let k=0;k<n;k++)if(k*dh>=b)for(let s of [-1,1]){
     B(u+s*3.32,3.1,.115,7.61,k*dh+.86,1.91,0x677a88)
     for(let i=-2;i<=2;i++)B(u+s*3.4,3.1+i*1.42,.16,.12,k*dh+.86,1.91,edge,false)
    }
   }
   B(-6.65,-5.72,4.36,10.33,dh,H+2.65-dh,ivory);B(-6.65,-5.72,4.4,10.41,H+2.64,.21,slate)
   B(-6.65,-10.98,3.37,.23,dh,H+.88-dh,blue)
   for(let k=1;k<n;k++)for(let s of [-1,1])
    add(boxG,...xyz(P(-6.65,-11.13),k*dh+dh/2+.49),.228,4.42,.22,ivory,a,0,s*.726)
   stairEnd({P,B},37.01,-5.41,4.92,8.41,H+.15,2.36,a)
   // X bracing on the east stair bay as seen from the canteen lane.
   B(37,-11.08,4.54,1.49,dh,H+.41-dh,ivory)
   for(let k=1;k<n;k++){
    B(37,-11.873,3.67,.157,k*dh,dh,0x374958)
    B(37,-12.029,3.71,.228,k*dh,.488,blue)
    for(const s of [-1,1])add(boxG,...xyz(P(37,-12.082),dh*k+dh*.5+.235),4.283,.252,.149,ivory,a,0,s*.692)
   }
   B(37,-12.03,3.71,.25,H-.291,.435,blue)
   for(let u of [-39.37,-3.76,38.61])for(let s of [-1,1]){
    const v=-5.5+s*3.19
    B(u,v,.3,.25,H+.12,1.92,ivory)
    B(u-1.69,v,3.67,.24,H+1.98,.22,ivory)
   }
   for(let s of [-1,1]){
    B(-22.12,3.25+3.83*s,22.19,.148,H+.2,.27,edge)
    for(let k=1;k<n;k++)for(let j=-4;j<=4;j++)B(-22+2.4*j,3.26+3.91*s,.104,.18,k*dh+.72,2.03,0xb0bdc6,false)
   }
   westName(P,-39.64,-5.1,16.51,3.98,a,'明德楼')
  }else{
   const w=right?44.6:left?25.9:27.1,d=right?10.8:left?9.6:11
   wing(0,0,w,d)
   for(let s of [-1,1]){
    const u=s*(w/2-1.67)
    B(u,0,3.34,d+.23,0,H+.24,ivory)
    if(s>0)stairEnd({P,B},u-.47,.17,4.34,d-.86,H+.2,right?3.59:3.04,a)
    else if(right)stairEnd({P,B},u,0,3.41,d-.46,H+.22,1.45,a)
    else B(u,0,3.46,d+.26,H+.24,.27,slate)
    for(let k=0;k<n;k++){
     B(s*(w/2+.09),0,.21,1.47,.9+k*dh,1.47,0x52667a)
     B(s*(w/2+.22),0,.05,1.49,1.89+k*dh,.066,0xb0c4c6,false)
     B(s*(w/2+.22),0,.057,.064,.9+k*dh,1.47,0xbac5c6,false)
     B(s*(w/2+.19),0,.255,1.58,.83+k*dh,.078,ivory)
    }
   }
   westName(P,-w/2-.27,2.78,H-4.3,2.99,a,'厚德楼')
  }
 }
 // The blue bands over the existing elevated walkway match the three
 // perpendicular wings at 01:20–01:30. Keep headroom above the playable deck.
 function dormLinks(){
  const p=[359.42,209.79],q=[353.39,255.72]
  const spine=frame(p,q)
  for(const [l,r] of [[p,q],[p,[364.01,210.33]],[[356.99,228.68],[362.06,229.5]],[q,[359.38,256.55]]]){
   const f=frame(l,r),w=f.w+2.72
   for(let k=0;k<=5;k++){
    const y=7.22+k*3.16
    f.B(0,0,w,3.16,y-.26,.26,0xc4ced5)
    for(let s of [-1,1]){
     f.B(0,s*1.52,w,.22,y-.26,k===5?.66:1.07,blue)
     f.B(0,s*1.52,w,.1,y+(k===5?.39:1.01),.075,edge,false)
     if(k<5){
      f.B(0,s*1.63,w,.087,y+.74,.102,0x668fc7,false)
      for(let t=0;t<w;t+=1.62)f.B(t-w/2,s*1.52,.058,.061,y+.73,.36,edge,false)
     }
    }
   }
   // Keep the structural piers. Infill the road side below the blue links.
   const n=Math.ceil(f.w/4.2)
   for(let s of [-1,1]){
    f.B(0,s*1.52,w,.31,6.65,.32,ivory)
    for(let j=0;j<=n;j++){
     const u=(j/n-.5)*f.w,v=1.52*s
     f.B(u,v,.228,.22,6.91,16.39,blue)
     f.B(u,v,.408,.408,0,6.83,ivory)
     f.B(u,v,.437,.437,0,.34,0x939994)
     f.B(u,v,.56,.56,6.49,.21,0xd6dcda)
     f.S(u,v,.41,.41,0,6.96)
    }
   }
   f.S(0,0,w,3.16,6.65,23.5)
  }
  for(let t of [0,.41,1]){
   const u=(t-.5)*spine.w
   spine.B(u,0,4.35,3.76,6.91,16.69,ivory)
   if(t===.41){
    fanBanner(draw,spine,u)
    const [x,z]=spine.P(u-1.43,1.927)
    draw.inscription(x,z,spine.a,21.82,17.83,.801,'厚德楼','#a18454')
    draw.inscription(x,z,spine.a,15.19,10.78,.895,'学生公寓','#806341')
    draw.inscription(x,z,spine.a,10.66,8.78,.59,'︵男生︶','#806341')
   }
   for(let j=0;j<5;j++){
    spine.B(u,1.88,1.79,.24,7.8+j*3.16,1.63,win)
    spine.B(u,2.03,1.86,.116,8.82+j*3.16,.082,0xc1ced4,false)
    spine.B(u,2.03,.08,.11,7.8+j*3.16,1.65,0x849bac,false)
   }
   spine.B(u,0,4.58,3.94,23.6,.22,ivory)
   spine.B(u,0,4.21,3.61,23.82,.07,slate)
  }
  residenceEntrance(draw,spine)
  // Slim railings along the blue side facing the painted end wall.
  for(let k=0;k<5;k++){
   const y=7.22+k*3.16
   for(let j=1;j<=4;j++)spine.B(0,1.692,spine.w,.036,y+.78+j*.143,.039,0xc5cbca)
   for(let j=0;j<29;j++)spine.B((j/28-.5)*spine.w,1.698,.045,.043,y+.775,.607,0xb2bdbc)
   for(let j=1;j<=4;j++)spine.B(-spine.w/2,2.06,1.94,.067,y+.69+j*.143,.054,0x9eabaa)
  }
  for(let k=0;k<5;k++)for(let t of [-1,1]){
   const [x,z]=spine.P(5.83,1.64)
   add(boxG,x,8.79+3.16*k,z,4.74,.233,.179,ivory,spine.a,0,t*.694)
  }
 }
 function curved(id,pts,H,n){
  const lib=id==='S8',cafe=id==='S6'
  if(!lib&&!cafe){
   poly(pts,0,H,0xf0ede1);roof(pts,H,0xae625a);obstacle(pts,0,H+.42)
   // The red terrace turns inwards at the back of the library.
   edges(pts,(p,q,i)=>{
    const f=frame(p,q)
    f.B(0,0,f.w+.04,.26,H+.58,.123,0xd6dadb)
    f.B(0,-.25,f.w+.07,.091,H+.23,.111,0x717b86,false)
    if(i<4)for(let j=.4;j<f.w;j+=2.51)f.B(j-f.w/2,0,.134,.32,H+.54,.37,ivory)
   })
   for(let i=0;i<16;i++){
    const z=230.43+.73*i
    line([239.93-(z-230)*.126,z],[255.58-(z-230)*.147,z+2.16],.036,H+.191,.014,0xbc8172,false)
   }
   for(let i=1;i<=13;i++)line([239.68+i*1.112,230.54+i*.164],[238.74+i*1.112,241.65+i*.163],.029,H+.194,.011,0xc8897e,false)
   const end=frame(pts[1],pts[2])
   for(let u of [-6.56,5.88]){
    end.B(u,-.86,2,1.59,H+.16,1.88,0xf2f3f0)
    end.B(u,-.86,2.14,1.72,H+2.04,.147,slate)
   }
   // Short dark roof returns where the red terrace meets the curved offices.
   const cap=(outline,y,h)=>{
    poly(outline,y,h,0xced3d3)
    poly(outline,y+h,.094,0x515762)
    edges(outline,(p,q)=>line(p,q,.139,y+h,.32,ivory))
   }
   cap([[237.76,238.99],[241.32,239.43],[241.39,242.19],[243.17,242.5],[242.94,244.19],[237.26,243.36]],H-.27,1.41)
   cap([[253,229.06],[256.93,229.23],[254.67,245.43],[251.14,244.9],[251.73,240.84],[253.09,240.71]],H-.44,1.68)
   // The covered link ends beside the S6 stairwell. Keep the side entry clear.
   const link=[[239.74,241.5],[242.34,241.88],[242.34,249.07],[244.86,250.07],[241.17,252.03],[238.6,251.43]]
   poly(link,H-.56,.49,0x636873)
   edges(link,(p,q,j)=>{
    if(j===0||j===1||j===5)line(p,q,.213,H-.13,.68,0xe3e5e0)
   })
   // The space below this connector remains open to pedestrians.
   obstacle(link,H-.56,H+.55)
   for(let j=0;j<5;j++){
    end.B(j*1.81-3.44,-.84,1.24,1.33,H+.2,.56,0xbabec5)
    end.B(j*1.81-3.44,-.84,1.31,1.4,H+.76,.079,0xdadfdf)
   }
   edges(pts,(p,q,i)=>{
    const f=frame(p,q)
    if(i>3)return
    for(let k=0;k<n;k++){
     f.B(0,0,f.w-.46,.23,1+k*4,2.4,win)
     for(let j=0;j<f.w;j+=1.74)f.B(j-f.w/2,0,.21,.44,1+k*4,2.44,ivory)
    }
   });return
  }
  if(cafe)pts=diningOutline(pts)
  draw.rooms.curve(id,pts,H,n);roof(pts,H,lib?0x464d5a:0x515660)
  // Cut strips against the actual curved roof. Small tone changes
  // reflect visible surface wear without inventing extra storeys.
  const tilt=cafe?-.44:.294
  const heights=pts.map(([x,z])=>z-tilt*x),lo=Math.min(...heights),hi=Math.max(...heights)
  function clip(inPts,offset,side){
   const result=[]
   edges(inPts,(p,q)=>{
    const a=(p[1]-tilt*p[0]-offset)*side,b=(q[1]-tilt*q[0]-offset)*side
    if(a>=0)result.push(p)
    if(a*b<0)result.push(along(p,q,a/(a-b)))
   })
   return result
  }
  const tones=cafe?[0x636365,0x696866,0x5d5f63,0x494f59,0x515461,0x565960,0x4c525e,0x404650]:[0x424c56,0x484f58,0x454e5a,0x434c54,0x444c58,0x49515d,0x424c55,0x454e58]
  for(let j=0;j<8;j++){
   const a=lo+(hi-lo)*j/8,b=lo+(hi-lo)*(j+1)/8
   const strip=clip(clip(pts,a+.027,1),b-.026,-1)
   if(strip.length>2)poly(strip,H+.19,.025,tones[j])
   if(j>0){
    const joint=clip(clip(pts,a-.022,1),a+.022,-1)
    if(joint.length>2)poly(joint,H+.19,.034,0x7d8388)
   }
  }
  if(cafe){
   // The signs face the path beside Mingde, just around the curve from the door.
   const fascia=frame(pts[21],pts[23])
   fascia.B(-.5,.55,6.65,.806,3.72,1.54,ivory)
   fascia.B(-.5,.39,6.76,1.32,3.59,.14,ivory)
   sign(xyz(fascia.P(-.5,.972),4.88),5.1,.754,fascia.a,'餐 饮 中 心',null,'#be914c')
   for(const side of [-1,1]){
    sign(xyz(fascia.P(-.5+side*1.635,.972),4.11),3.19,.672,fascia.a,side<0?'第一食堂':'第二食堂','#ffdb48','#b63221')
   }
   const p=[235.9,266.03],q=[255.21,259.35]
   line(p,q,.37,H+.215,.069,0x303945)
   line([239.74,255.98],[251.17,279.88],.082,H+.221,.041,0x86888c,false)
   // Maintain the rounded north nose. A faceted eave and stepped
   // pale plant enclosure break the ellipse on the far side.
   const cap=[[235.87,267.98],[236.19,274.54],[239.72,281.49],[242.01,283.87],[249.56,284.88],[254.01,280.59],[256.61,273.77],[256.59,267.47],[254.36,269.04],[251.09,279.63],[246.98,281.62],[242.82,280.31],[238.04,271.22]]
   poly(cap,H-.42,.56,0xe3e7e6);poly(cap,H+.14,.147,0x555d66)
   edges(cap,(p,q,i)=>{if(i<7)line(p,q,.24,H+.17,.65,0xe2e6e4)})
   const aux=[[249.7,282.04],[253.46,277.04],[254.84,273.13],[256.21,274.27],[255.39,279.56],[252.54,283.94]]
   poly(aux,H-.03,1.03,0xd6d9d7);roof(aux,H+1,0x737a82)
   for(let j=0;j<4;j++){
    const s=frame(pts[20+j],pts[21+j])
    s.B(0,-.53,s.w+.069,1.19,H+.22,.57+.086*j,0x96a2ab)
    s.B(0,-.53,s.w+.12,1.27,H+.794+.086*j,.116,edge)
   }
   for(let j=0;j<8;j++){
    line([237.72+.41*j,257.65-.91*j],[251.93-.27*j,259.31-j],.053,H+.231,.022,0x737881,false)
   }
  }
  edges(pts,(p,q,i)=>{
   const f=frame(p,q),nn=Math.ceil(f.w/1.48)
   if(lib){
    for(let j=0;j<nn;j++){
     let u=(j+.5)*f.w/nn-f.w*.5
     for(let k=0;k<10;k++){
      if(k<2&&[0,18,19].includes(i))continue
      let c=[0x213642,0x1c303e,0x203643,0x263e4d,0x334854][(Math.floor((i*nn+j)*.7)+k%3)%5]
      f.B(u,0,f.w/nn-.032,.17,k*H/10+.03,H/10-.056,c,false)
     }
     if(![0,18,19].includes(i))f.B(u-f.w/(2*nn),0,.044,.194,0,H,0x46545d,false)
    }
    f.B(0,0,f.w+.12,.38,H+.31,.318,0xc2d0d8)
    if([4,13].includes(i)){
     f.B(0,0,f.w+.14,1.16,0,H+.23,0x3369b1)
     for(let s of [-1,1])f.B(f.w*.4*s,.59,.17,.22,.03,H+.31,0x29558b)
     f.B(0,.64,.26,.21,0,H+.27,0x4987bf)
    }
    else if([5,6,12].includes(i))f.B(0,0,f.w,.56,0,H+.34,ivory)
   }else{
    for(let k=0;k<n;k++){
     let y=k*H/n
     if(k===0&&i===20||i>=23||i===0)continue
     const solid=i>=9&&i<=14&&k===0, dark=k===n-1
     if(solid)f.B(0,0,f.w+.034,.236,y+1.14,2.41,0xd7dedb)
     const streetSide=i>=18
     if(!solid)for(let j=0;j<nn;j++)f.B((j/nn-.5)*f.w,0,.115,.32,y+(dark?.71:1.08),dark?2.96:2.56,streetSide?0x263338:edge,false)
     if(streetSide){
      for(const height of [1.16,2.94,3.49])f.B(0,.123,f.w+.064,.066,y+height,.069,0x28363c,false)
      if(k===1||dark)f.B(0,.25,f.w+.19,.71,y+.43,.24,ivory)
      if(k>0&&i>=20&&i<=23){
       for(const dy of [1.26,1.39,1.95])f.B(0,.207,f.w+.094,.046,y+dy,.042,0x28363c,false)
       for(let j=0;j<nn;j++)f.B((j/nn-.5)*f.w,.207,.042,.048,y+1.16,.81,0x28363c,false)
      }
     }
     f.B(0,0,f.w+.145,dark?1.24:.68,y+3.62,dark?.27:.42,ivory)
     if(dark&&!streetSide)f.B(0,.38,f.w+.18,.66,y+.44,.24,0x667481)
    }
    f.B(0,0,f.w+.21,.84,H-.17,.28,slate)
    if(i<23&&i!==0)f.B(0,.41,f.w+.26,.27,H-3.91,.24,i>=19&&i<=23?ivory:0x24313e)
    f.B(0,.38,f.w+.26,.34,H-.71,.17,0xb3b8bc)
    if(i>=7&&i<=16)f.B(0,.38,f.w+.16,.33,1.24,1.04,0x40648a,false)
    if(i%4===0&&i!==20&&i>0&&i<23)f.B(0,0,.51,.76,0,H,ivory)
   }
  })
  if(lib){
   const f=frame(pts[18],pts[1])
   f.B(0,0,10.23,.65,2.93,.86,win)
   draw.canopy(f,11.89,4.62,2.19,3.91)
   for(let i=-4;i<=4;i++){
    if(Math.abs(i)<2)continue
    f.B(i*1.13,.396,.097,.12,.08,3.69,ivory)
    f.B(i*1.13+.54,.33,.94,.055,.18,2.65,i%2?0x58788a:0x7296a6)
   }
   for(let s of [-1,1]){
    for(let v of [1.02,2.71])post(...f.P(5.61*s,v),.151,0,3.89,0xa8b6bf)
    add(boxG,...xyz(f.P(s*5.61,3.35),3.31),.093,.105,1.57,0xb9cbd1,f.a,-.58)
    f.B(s*5.87,2.18,.134,4.67,3.71,.29,0x4f6677)
    f.B(s*5.58,2.18,.19,4.67,3.57,.17,edge)
    f.B(s*3.29,.469,2.29,.19,.18,2.89,0x5d839a)
    for(let u of [1.6,2.24,3.88])f.B(s*u,.571,.063,.052,.21,2.85,edge,false)

   }
   for(let k=-6;k<=6;k++)f.B(.904*k,2.19,.071,4.59,3.77,.144,0x7795a1,false)
   for(let v of [1.4,3.04,4.46])f.B(0,v,11.91,.137,3.73,.18,0x506e7f)
   f.B(0,4.5,11.98,.149,3.91,.08,0xabbac4)
   sign(xyz(f.P(0,.38),3.2),3.73,.72,f.a,'图 书 馆',null,'#f0ebe1')
  }
 }

 // A different section for each teaching wing. Pull the long walls back
 // from the footprint so the south corridors cast real shadows.
 function classrooms(origin,id,pts,H,n,a,h){
  const {P,B}=origin
  const long=id==='J5',lab=id==='J6',east=lab||id==='J4'
  const hw=long?55.12:lab?25.36:25,hd=long?5.95:lab?8.91:id==='J3'?7.14:6.56
  const lip=1.7,base=h
  const outline=[P(-hw,-hd),P(-hw,hd),P(hw,hd),P(hw,-hd)]
  draw.rooms.school(origin,id,hw,hd,h,n,a)
  // Regular grey tile grid, dark parapets and the ventilated roof of the lab.
  const baseColor=long?0x656b6e:lab?0xa6adb1:0xbfcdd0
  roof(outline,H,baseColor)
  for(let s of [-1,1])B(0,s*hd,hw*2,.41,H+.65,.09,0x8a939d)
  if(lab){
   const center=1.97,r=hd-2.21,run=2*r/14
   const rise=t=>1.67*(1-(t/r)**2)
   for(let i=0;i<14;i++){
    const t=-r+run*(i+.5),y=H+.45+rise(t),z=center+t,rot=Math.atan((rise(t-run/2)-rise(t+run/2))/run)
    add(boxG,...xyz(P(-.69,z),y),hw*2-1.63,.13,run/Math.cos(rot)+.012,0xdde1e3,a,rot)
    for(let s of [-1,1])B(-.69+s*(hw-1),z,.22,run+.029,H+.19,y-H-.23,ivory)
    if(i%2===0)B(-.69,z,hw*2-1.67,.053,y+.067,.025,0xc2cbd2,false)
   }
   B(0,-hd+1.91,2*hw-.35,3.47,H+.19,.072,0xa4665b)
   for(let u=-22;u<=22;u+=3.67){
    for(let i=0;i<14;i++){
     const t=-r+run*(i+.5)
     const rot=Math.atan((rise(t-run/2)-rise(t+run/2))/run)
     add(boxG,...xyz(P(u,center+t),H+.527+rise(t)),.046,.033,run/Math.cos(rot)+.018,0xb7bfc3,a,rot,0,false)
    }
    B(u,-hd+1.91,.073,3.32,H+.26,.024,0xc28f84,false)
   }
   shade(B,0,-hd+.82,hw*2-5,1.62,H,1.09)
  }else if(long){
   for(let j=-2;j<=2;j++){
    const u=20*j
    for(let s of [-1,1]){
     B(u,2.68*s,17.28,4.77,H+.195,.057,[0x757c67,0x898e66,0x73775d,0x697561,0x798464][j+2])
     for(let i=0;i<11;i++){
      const t=u+(i-5)*1.525
      B(t,s*(1.01+.58*Math.sin(i+j*2)),1.44,1.02,H+.252,.013,i%2?0x646b5c:0x787e65,false)
     }
    }
   }
   for(let u of [-50.5,50.5])shade(B,u,0,7.46,9.03,H,1.02)
   for(let u of [-29.96,-9.88,10.06,30.18]){
    B(u,0,.42,11.48,H+.24,.133,0x535962)
    B(u-.37,0,.066,11.39,H+.27,.093,edge,false)
   }
   for(let v of [-4.71,.05,4.71])B(0,v,2*hw-.24,.062,H+.27,.071,edge,false)
   for(let i=-10;i<11;i++)B(i*4.76,0,.058,11.09,H+.27,.038,0x929896,false)
  }else{
   for(let v=-5;v<=5;v++)B(0,v,2*hw-.18,.041,H+.193,.012,0x88949a,false)
   for(let j=-24;j<=24;j++)B(j,0,.038,hd*2-.21,H+.195,.016,0x95a1a6,false)
   if(id==='J4'){
    for(let j=-10;j<=8;j++)for(let k=-2;k<=2;k++){
     let [x,z]=P(j*2.11,k*2.1)
     tube(x,z,.24+(k%2?.028:0),H+.2,.23,0xd5dddc,false,false)
     tube(x,z,.235,H+.432,.042,0xb6c2c4,false,false)
    }
    shade(B,0,-hd+.46,45,1.24,H,.91)
   }
  }
  const u=(east?1:-1)*(hw-2.55)
  B(u,0,5.07,hd*2+.18,H+.51,.15,slate)
  for(let v of [-1,1])B(u+v*1.83,-hd+2.4,.77,.93,H+.66,.21,edge)
 }
 // East annex, seen behind the laboratory at 01:44 in flight 2.
 function annex(pts,H,n){
  const [a,b,c,d,e,f,g]=pts,north=frame(a,b)
  const inset=along(a,b,.48),outer=along(g,f,.5)
  const recess=along(e,f,.14),mid=along(inset,recess,.42)
  poly(pts,0,H,0xe6e6de);obstacle(pts,0,H+.86)
  poly(pts,H,.21,0xb4aca1)
  // Follow the measured inside corner and the two widths of the L.
  for(const part of [[a,inset,mid,recess,f,outer,g],[inset,b,c,d,e,recess,mid]]){
   poly(part,H+.21,.035,part[0]===a?0xcdc1b3:0xd4c5b7)
  }
  const seam=(p,q)=>line(p,q,.061,H+.245,.019,0x968f88,false)
  for(let i=1;i<5;i++)seam(along(a,inset,i/5),along(g,recess,i/5))
  for(let i=1;i<5;i++)seam(along(inset,b,i/5),along(e,c,i/5))
  for(let j=1;j<3;j++)seam(along(a,g,j/3),along(inset,recess,j/3))
  for(let j=1;j<=4;j++)seam(along(inset,e,j/5),along(b,c,j/5))
  edges(pts,(p,q,i)=>{
   const wall=frame(p,q),w=wall.w
   wall.B(0,0,w+.27,.34,H,.88,ivory)
   wall.B(0,0,w+.32,.43,H+.86,.086,edge)
   wall.B(0,0,w+.25,.68,H-.57,.56,0xd1d9dd)
   if(w<5)return
   const count=Math.max(2,Math.round(w/3.19)),pitch=w/count
   for(let j=0;j<count;j++){
    const u=(j+.5-count/2)*pitch
    if(i===0&&(j===6||j>count-3)||i===1&&j<=1){
     wall.B(u,.17,pitch+.03,.41,0,H+.34,ivory)
     continue
    }
    const full=i===0&&j>=7&&j<count-2
    if(full)wall.B(u,0,pitch-.17,.145,.36,H-1.01,0x2e4150)
    for(let k=0;k<n;k++){
     const y=k*H/n
     wall.B(u,.043,pitch-.66,.17,y+.79,2.12,full?0x4e6d7d:win)
     for(const s of [-1,1])wall.B(u+s*.49,.163,.068,.09,y+.8,2.08,edge,false)
     wall.B(u,.161,pitch-.62,.09,y+2.49,.076,edge,false)
     wall.B(u,.19,pitch-.58,.39,y+.71,.116,ivory)
     if(full)wall.B(u,.15,pitch+.04,.46,y,.46,ivory)
    }
    wall.B(u-pitch/2,.16,full?.31:.143,.56,0,H-.42,ivory)
   }
  })
  // Lower dark well inset on the south-west return.
  const u=north.w*.5-3.51
  north.B(u,-2.17,6.55,4,H+.246,.051,0x818a93)
  for(let s of [-1,1])north.B(u+s*3.27,-2.17,.22,4.31,H+.24,.65,ivory)
  north.B(u,-4.22,6.7,.24,H+.24,.65,ivory)
 }
 function crossHall({P,B,S},H){
  // The external helix is built with the gallery floor plates.
  for(let i=-39;i<=40;i++)B(0,i,5.59,.037,H+.195,.017,0xd3978a,false)
  for(let j=-2;j<=2;j++)B(j,0,.034,82.4,H+.196,.018,0xd8a69c,false)
  for(let v of [-38,38])B(0,v,5.55,6.31,H+.24,.19,slate)
 }
 return {tower,residences,dormLinks,curved,classrooms,crossHall,annex}
}
