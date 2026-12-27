import {drop,lab,roadZ,retainingFace} from './lower-road'
import {parked} from './east-road'
import {grade} from './terrain'

const stone=0xacb3b2, concrete=0xd3d6ce, iron=0x46565b, stripe=0xeeb748, paint=0xf6f1d7
const pi=Math.PI
// All heights in this file start at the low road. The roof of B1 is
// the existing tiled undercroft. No extra ramp or threshold at the bays.
export function labGarage(draw){
 const {rooms,add,local,poly,frame,boxG}=draw
 const f=rooms.room(lab.x,lab.z,lab.a)
 const {B,S,P,M,slab,lamp,tag,stop,zone}=f
 const top=drop-.235
 zone(28,(u,v,y)=>{
  if(Math.abs(u)>25.57||Math.abs(v)>9.33)return
  if(y<drop-1.25)return .095
  // Give the rim of the upper slab its full width. Inside that rim
  // let teachingWing handle the stair cores and the upper floors.
  if(y<drop+.45&&(Math.abs(u)>25.36||Math.abs(v)>8.91))return drop+.095
 },(u,v,y)=>y<drop?'实验楼 · 地下车库':'实验楼 · 架空层')
 B(0,0,51.14,18.66,top,.19,concrete)
 S(0,0,51.14,18.66,top,drop+.095).deck=true
 slab(0,9.075,50.94,.52,0,top,stone)
 for(const side of [-1,1])slab(side*25.285,0,.53,18.65,0,top,stone)
 B(0,8.78,50.1,.105,.074,.86,0x52636a)
 B(0,8.78,50.1,.105,.94,.16,0xd2a552)
 B(0,0,50.23,18.69,.023,.049,0x798689,false)
 // The road is not quite parallel to the wing. Follow its white edge
 // across the whole frontage, including the two end returns.
 const lip=u=>P(u,-15.18-.0129*u)
 poly([lip(-25.05),lip(25.05),P(26.02,-13.01),P(26.02,-9.33),P(-25.05,-9.33)],.027,.045,0x969b97)
 B(0,-9.64,50.07,.216,.073,.009,0x475259,false)
 for(let i=-25;i<=25;i++){
  M(i,-9.64,.036,.22,.082,.005,0x96a2a3)
  for(let k=0;k<6;k++)M(i+k*.165-.41,-9.64,.043,.17,.083,.005,0x647479)
 }
 for(const v of [-8.24,3.15,7.74])B(0,v,50.2,.462,top-.238,.238,concrete)
 for(let i=-4;i<=4;i++){
  const u=.4+6*i
  for(const v of [-8.24,3.15]){
   slab(u,v,.538,.538,.072,top-.072,concrete)
   B(u,v,.58,.58,.077,.93,iron)
   for(let j=0;j<3;j++)B(u,v,.59,.59,.272+j*.253,.113,stripe)
   B(u,v,.55,.55,1.79,.152,0x307b80)
  }
  B(u,-.48,.34,16.74,top-.165,.165,stone)
  if(i===4)continue
  for(const v of [-5.93,.12,6.36])lamp(u+3,v,top,2.26,.156)
  for(const du of [.32,3,5.68])B(u+du,5.98,.075,5.24,.073,.008,paint,false)
  B(u+3,8.55,5.4,.078,.073,.008,paint,false)
  for(const du of [1.66,4.34]){
   B(u+du,7.84,1.46,.184,.075,.122,iron)
   for(const d of [-.46,.46])B(u+du+d,7.84,.27,.191,.132,.074,stripe)
  }
  M(u+3,-12.18,.023,5.52,.073,.004,0x727d7c)
 }
 for(const [u,color,suv] of [[-21.94,0x516676,true],[-9.94,0xd7e2df,false],[4.74,0x617487,false],[16.74,0xe5e5e1,true]]){
  parked(local(...P(u,5.92),lab.a-pi/2),add,0,0,color,suv)
 }
 for(const u of [-14.6,-2.6,9.4,21.4]){
  B(u,-11.94,.146,1.83,.076,.007,paint,false)
  for(const k of [-1,1])M(u+k*.224,-11.34,.137,.79,.076,.008,paint,.66*k)
 }
 B(0,-9.12,51.1,.389,top-.226,.473,0xe5e4d9)
 B(0,-9.33,51.1,.078,top-.228,.093,iron)
 B(-2.6,-9.427,4.68,.14,top-.286,.57,0x255964)
 tag(-2.6,-9.51,top-.001,4.57,.522,pi,'P   实验楼地下车库','#215361','#fffbe6')
 for(const u of [-17.6,18.4]){
  tag(u,-8.519,1.48,.453,.454,pi,'P','#23629a','#ffffff')
  tag(u,8.711,1.85,1.14,.67,pi,'B1','#306368','#ffffff')
 }
 // Guard the first floor overlooking the road. The west end returns to
 // the blue stair wall, leaving a level connection to the lower landing.
 B(0,-9.125,50.68,.246,drop+.085,.23,concrete)
 for(const y of [.46,.69,.91,1.13])B(0,-9.125,50.68,.062,drop+y,.056,iron)
 for(let k=-13;k<=13;k++)B(k*1.95,-9.125,.069,.071,drop+.3,.858,iron)
 S(0,-9.125,50.68,.18,drop+.073,drop+1.18)
 stop('lab-entry','立身路 · 车库入口','正对实验楼北面，沿地面箭头直接走进地下车库',-2.6,-19.12,.095,0,{eye:true,tilt:-.052})
 stop('lab-garage','实验楼 · 地下车库','沿柱列走到敞口，外面是立身路和侧门',-11.02,-1.67,.095,2.19,{eye:true,tilt:.023})
 f.finish()

 // Continue the auditorium walls down alongside both approach slopes.
 const hall=rooms.room(197,79,-.423)
 hall.slab(19.67,0,.43,33.04,0,drop+.03,stone)
 for(const side of [-1,1]){
  hall.slab(7.79,16.296*side,24.18,.47,0,drop+.036,stone)
  hall.B(7.79,16.555*side,24.18,.09,drop-.24,.28,0x6c8082)
 }
 hall.B(19.923,0,.104,33.18,drop-.24,.28,0x6c8082)
 hall.stop('hall-lane','礼堂后路','从停车棚旁往前走，绕过礼堂接上立身路',21.36,-7.84,.095,.027,{eye:true,tilt:.056})
 // Retaining walls below the path behind building 1. Each coping follows
 // the path's slope, while the foot of the wall stays on the asphalt.
 for(const [l,r] of [[231.22,237.7],[237.7,266],[266,288]]){
  const n=Math.ceil((r-l)/2.24)
  const at=x=>[x,roadZ(x)+3.428]
  const height=x=>drop+grade(x,roadZ(x)+3.84)
  const p=frame(at(l),at(r))
  const y1=height(l),y2=height(r),angle=Math.atan2(y2-y1,p.w)
  retainingFace(draw,p,y1,y2,.49,0x929e9d)
  for(const [base,h,width,tint] of [[.082,.133,.59,0xd1d6cb],[.624,.052,.078,iron],[1.04,.071,.084,iron]]){
   add(boxG,p.x,(y1+y2)/2+base+h/2,p.z,Math.hypot(p.w,y2-y1)+.018,h,width,tint,p.a,0,angle)
  }
  for(let j=0;j<n;j++){
   const u=(j/n-.5)*p.w,y=height(l+(r-l)*j/n)
   p.B(u,0,.083,.08,y+.15,.96,iron)
   p.B(u,-.23,.089,.081,0,y+.091,0x7c8a8b)
   p.S(u+.5*p.w/n,0,p.w/n,.45,0,y+1.34)
  }
 }
}
