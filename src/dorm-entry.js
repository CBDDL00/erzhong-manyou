// The public face of the blue gallery along Houde. The two trees in
// the former turning area are intentionally absent. Coordinates run
// left to right when viewed from Shuren Road.
import {residenceCourt} from './residence-court'
const pi=Math.PI,porcelain=0xedefeb,cap=0xbac3c2,iron=0x34545b,ink=0x203941
export function residenceEntrance(draw,spine){
 const f=draw.rooms.room(spine.x,spine.z,spine.a)
 const {B,S,M,slab,stop,zone,tag,lamp}=f
 const width=spine.w/12,gate=-3.5*width,face=1.52,half=spine.w/2
 const grade=.095,roof=6.65
 // Infill the spaces between the existing piers. The clear openings
 // are visible through from both sides and collision stays on the grille.
 function panel(frame,u,v,w,blind=false){
  const {B,S}=frame
  S(u,v,w,.235,.02,roof)
  if(blind){
   B(u,v,w,.331,.03,roof-.03,porcelain)
   B(u,v+.15,w,.141,.04,.34,0x899594)
   return
  }
  B(u,v,w,.296,.022,.733,porcelain)
  B(u,v,w,.365,.755,.09,cap)
  B(u,v,w,.323,.067,.214,0x869492)
  B(u,v,w,.316,3.52,roof-3.52,0xe6eae9)
  B(u,v,w,.384,3.471,.117,cap)
  B(u,v,w,.386,3.56,.281,porcelain)
  const n=Math.ceil(w/.144)
  for(let j=1;j<n;j++){
   const major=j%6===0
   B(u+w*(j/n-.5),v,major?.068:.032,major?.097:.04,.81,2.675,major?ink:iron,false)
  }
  for(let y of [.84,1.11,2.61,3.17,3.408])B(u,v,w,.095,y,.059,iron,false)
 }
 for(let j=0;j<12;j++){
  const u=width*(j-5.5)
  if(j!==2)panel(f,u,face,width-.364,j===0||j===11)
  // Tie the white piers to the lintel and cap the wall panels.
  B(u,face,width,.44,6.345,.363,porcelain)
  B(u,face,width,.46,6.285,.063,cap,false)
 }
 for(let s of [-1,1]){
  const end=s*half
  panel(f,end+s*.655,face,1.34,true)
  const a=draw.frame(f.P(end+s*1.231,1.52),f.P(end+s*1.231,-3.19))
  panel(a,0,0,a.w)
  B(end+s*1.22,0,.31,3.41,.035,6.61,porcelain)
 }
 // A solid central bay under the existing vertical apartment name.
 const axis=-.09*spine.w
 slab(axis,1.737,4.299,.337,.025,6.89,porcelain)
 B(axis,1.91,4.31,.19,.05,.433,0x869293)
 B(axis,1.938,3.24,.09,1.244,1.62,ink)
 for(let i=-1;i<=1;i++){
  B(axis+i*1.046,1.99,.973,.04,1.321,1.448,0x65808a)
  B(axis+i*1.046,2.022,.967,.047,2.374,.045,cap)
 }
 B(axis,2.033,3.31,.28,1.167,.087,cap)
 // The grilles continue above the service window and along the rear
 // edge of the raised terrace. The end bay has barred windows at both levels.
 for(let i=0;i<4;i++){
  const u=width*(i-5.5)
  for(const [y,h] of i===0?[[.91,2.18],[4.22,1.89]]:[[4.022,2.157]]){
   const w=i===0?2.254:width-.533
   B(u,1.71,w,.089,y,h,ink)
   B(u,1.766,w-.139,.052,y+.084,h-.179,0x4f616b)
   for(let j=0;j<=3;j++)B(u+w*(j/3-.5),1.824,.048,.085,y,h,iron)
   B(u,1.812,w,.083,y+h*.718,.072,ink)
   const count=Math.ceil(w/.134)
   for(let k=1;k<count;k++)B(u+w*(k/count-.5),1.878,.026,.033,y+.037,h-.044,0x84908f,false)
   for(const z of [.09,h*.43,h-.107])B(u,1.89,w,.049,y+z,.038,0x7c8888,false)
   B(u,1.829,w+.122,.278,y-.064,.093,cap,false)
  }
 }
 // Open steel double doors, folded onto the reveals. Leave the full
 // central passage to the courtyard clear on both sides of the arcade.
 const door=width/2-.303
 slab(gate,face,width-.37,.32,3.38,3.29,porcelain)
 B(gate,1.667,width-.362,.259,3.269,.151,ink)
 B(gate,1.896,3.09,.156,3.098,.391,0x22536b)
 tag(gate,1.986,3.291,2.99,.349,0,'宿 舍 入 口',null,'#fffcea')
 residenceCourt(draw,f,gate)
 B(gate,-.108,width+.29,3.54,3.67,.162,0xe7e8de)
 for(let s of [-1,1]){
  const u=gate+s*door
  slab(u,1.557,.158,.31,.067,3.25,iron)
  S(u,.671,.14,1.69,.08,3.22)
  B(u,.679,.101,1.689,.164,.653,iron)
  for(let j=-5;j<=5;j++)B(u,.68+j*.16,.069,.035,.747,2.431,iron)
  for(let h of [.78,1.02,2.69,3.13])B(u,.678,.105,1.713,h,.066,ink)
  M(u-s*.069,.061,.046,.052,1.145,.437,cap)
  B(gate+s*1.951,1.92,.452,.53,.069,3.789,porcelain)
  B(gate+s*1.951,1.956,.499,.571,.039,.327,0x8c999c)
  B(gate+s*1.951,2.202,.164,.051,1.255,.287,ink)
  M(gate+s*1.951,2.231,.097,.016,1.471,.023,0x7fd2bd,0,true)
  lamp(gate,s*.957,3.59,1.419,.164)
 }
 // Level stone apron with darker border and a narrow drain by the kerb.
 B(gate,2.05,4.93,14.91,.023,.063,0xb0b1aa,false)
 for(let s of [-1,1])B(gate+s*2.277,2.05,.146,14.88,.086,.006,0x7c8989,false)
 for(let j=0;j<17;j++)B(gate,-5.236+j*.904,4.405,.017,.086,.005,0x899393,false)
 B(gate,2.724,4.44,.148,.088,.005,0x404f50,false)
 for(let j=-22;j<=22;j++)M(gate+.097*j,2.724,.038,.152,.093,.002,0x9ca5a2)
 zone(28,(u,v,y)=>Math.abs(u)<half+1.35&&v> -1.73&&v<2.48&&y<1.28?grade:undefined,
  (u,v)=>Math.abs(u-gate)<2.7?'厚德楼 · 宿舍入口':'厚德楼 · 一楼门廊')
 stop('houde','厚德楼 · 学生公寓','从树人路看铁栏，左边平台下是宿舍入口',-9.31,17.45,grade,pi+.028,{eye:true,tilt:-.136})
 stop('houde-door','厚德楼 · 入口外','直走穿过两扇打开的铁门，可以到宿舍内院',gate,7.82,grade,pi,{eye:true,tilt:-.114,minor:true})
 stop('houde-in','厚德楼 · 入口内侧','从门廊往外看树人路',gate,-3.71,grade,0,{eye:true,minor:true})
 f.finish()
}
