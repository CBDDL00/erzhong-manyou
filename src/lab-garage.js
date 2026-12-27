import {drop,lab} from './lower-road'
import {parked} from './east-road'
import {inLabStair,labStair} from './laboratory'

const stone=0xacb3b2, concrete=0xd3d6ce, iron=0x46565b, stripe=0xeeb748, paint=0xf6f1d7
const pi=Math.PI
// The landing and the passage behind the east stair are fully walled
// off from the garage. The only way in is down the flight from 1F.
const storeWest=18.4,storeBack=labStair.back-.156,landing=3.15
function storage(f,top){
 const {S,slab,B,M,solid,glass,door,lamp,tag,stop}=f
 const x=21.76,v=-9.156,w=1.39,base=1.51,height=.72
 const right=25.03,doorX=19.255,doorW=1.31
 slab(storeWest,(v+landing)/2,.22,landing-v,0,top,concrete)
 slab((storeWest+right)/2,landing,right-storeWest+.14,.23,0,top,concrete)
 tag(labStair.x-.97,landing-.126,1.636,1.38,.329,pi,'杂物间  →','#395959','#fcfbec')
 // Leave an actual aperture in the wall. The lintel, sill, inset glass
 // and metal frame are separate so the window reads from both sides.
 for(const [l,r] of [[storeWest-.114,x-w/2],[x+w/2,right]])slab((l+r)/2,v,r-l,.284,0,top,concrete)
 slab(x,v,w,.284,0,base,concrete)
 slab(x,v,w,.284,base+height,top-base-height,concrete)
 S(x,v,w,.173,base,base+height)
 glass(x,v-.016,w,base,height)
 for(const t of [-1,1]){
  B(x+t*w/2,v,.065,.178,base,height,iron)
  B(x,v,w+.078,.194,base+height*(t+1)/2-.029,.058,iron)
 }
 B(x,v,w,.101,base+.434,.033,iron)
 B(x,v,.049,.097,base,height,iron)
 B(x,v-.08,w+.232,.58,base-.091,.089,0xe0dfd7)
 B((storeWest+right)/2,v-.158,right-storeWest,.04,.075,.361,0x768387)
 // The existing stair wall closes the far side of the storeroom.
 const leftEdge=labStair.x-labStair.half,rightEdge=labStair.x+labStair.half
 slab((rightEdge+right)/2,labStair.front,right-rightEdge,.15,0,top,concrete)
 for(const [l,r] of [[storeWest,doorX-doorW/2],[doorX+doorW/2,leftEdge],[rightEdge,right]]){
  slab((l+r)/2,storeBack,r-l,.167,0,top,concrete)
 }
 slab(doorX,storeBack,doorW,.167,2.12,top-2.12,concrete)
 door(doorX,storeBack,.095,doorW,2.025)
 tag(doorX,storeBack+.117,2.37,1.04,.272,0,'杂 物 间','#395959','#fcfbec')
 lamp(19.243,-3.05,top,1.04,.165)
 lamp(22.45,-7.44,top,1.242,.177)
 // Separate the quiet basement floor from the painted parking surface.
 const mid=(storeWest+right)/2,span=right-storeWest
 M(mid,(v+landing)/2,span,landing-v,.073,.02,0xbcbdb4)
 M(storeWest+.127,-7.59,.045,2.93,.093,.146,0x7c898a)
 M(right-.032,-7.59,.045,2.93,.093,.146,0x7c898a)
 M(mid,v+.158,span-.19,.042,.093,.146,0x7c898a)
 const jamb=doorX+doorW/2
 M((jamb+right)/2,storeBack-.083,right-jamb,.047,.093,.146,0x7c898a)
 // One carton and a spare stool tucked into the corner. No storage racks.
 const u=24.35,z=-6.63
 solid(u,z,.72,.573,.094,.461,0xaf865d)
 M(u,z,.094,.58,.097,.464,0xd5bb8d)
 M(u-.14,z-.291,.154,.012,.31,.123,0xebe6d4)
 for(const t of [-1,1])for(const s of [-1,1])M(23.53+t*.161,z+s*.16,.043,.043,.094,.426,iron)
 solid(23.53,z,.415,.41,.52,.061,0x638686)
 stop('lab-store','实验楼 · 地下杂物间','小窗朝向立身路，只能从实验楼东端楼梯进出',19.37,-7.681,.095,pi/2+.102,{eye:true,tilt:.101})
 stop('lab-window','立身路 · 杂物间小窗','黄檐楼梯间下方是杂物间，旁边仍可进入车库',20.12,-17.95,.095,.046,{eye:true,tilt:-.235})
}

// All heights in this file start at the low road. The first floor of the
// lab supplies the ceiling slab and its opening above the B1 flight.
export function labGarage(draw){
 const {rooms,add,local,poly}=draw
 const f=rooms.room(lab.x,lab.z,lab.a)
 const {B,P,M,slab,lamp,tag,stop,zone}=f
 const top=drop+.095-.249
 zone(28,(u,v,y)=>{
  if(Math.abs(u)>25.57||Math.abs(v)>9.33||inLabStair(u,v))return
  if(y<drop-1.25)return .095
 },(u,v)=>{
  if(u<=storeWest||v>=landing)return '实验楼 · 地下车库'
  return v<storeBack?'实验楼 · 地下杂物间':'实验楼 · 地下室楼梯间'
 })
 storage(f,top)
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
   if(u>=storeWest)continue
   slab(u,v,.538,.538,.072,top-.072,concrete)
   B(u,v,.58,.58,.077,.93,iron)
   for(let j=0;j<3;j++)B(u,v,.59,.59,.272+j*.253,.113,stripe)
   B(u,v,.55,.55,1.79,.152,0x307b80)
  }
  B(u,-.48,.34,16.74,top-.165,.165,stone)
  if(i===4)continue
  for(const v of [-5.93,.12,6.36])if(u<storeWest||v>1)lamp(u+3,v,top,2.26,.156)
  if(u>=storeWest)continue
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
 for(const u of [-14.6,-2.6,9.4]){
  B(u,-11.94,.146,1.83,.076,.007,paint,false)
  for(const k of [-1,1])M(u+k*.224,-11.34,.137,.79,.076,.008,paint,.66*k)
 }
 B(0,-9.12,51.1,.389,top-.226,.473,0xe5e4d9)
 B(0,-9.33,51.1,.078,top-.228,.093,iron)
 B(-2.6,-9.427,4.68,.14,top-.286,.57,0x255964)
 tag(-2.6,-9.51,top-.001,4.57,.522,pi,'P   实验楼地下车库','#215361','#fffbe6')
 for(const u of [-17.6,18.4]){
  tag(u===storeWest?u-6:u,-8.519,1.48,.453,.454,pi,'P','#23629a','#ffffff')
  tag(u,8.711,1.85,1.14,.67,pi,'B1','#306368','#ffffff')
 }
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
 hall.stop('hall-lane','礼堂后路','从停车棚旁往前走，绕过礼堂接上立身路',22.08,-8,.095,0,{eye:true,tilt:.056})
}
