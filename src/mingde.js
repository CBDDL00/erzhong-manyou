import {courtHeight,westGallery} from './mingde-court'
import {canteenLane} from './canteen-lane'
// The shop and open arcade share the elevation of the upper lane.
// No sleeping rooms or opaque balcony fronts occupy the ground arcade.
const tile=0xe8ebe4,blue=0x32658b,edge=0x87a09d
export function dormPodium(draw,x,z,a,h,levels){
 const f=draw.room(x,z,a),{P,B,S,slab,M,zone,tag,lamp,stop}=f
 function base(l,r,b,t,top=0){
  B((l+r)/2,(b+t)/2,r-l,t-b,-2.44,2.434+top,0xbdbdb1)
  M((l+r)/2,(b+t)/2,r-l,t-b,top-.01,.015,top?0xa4584b:0xd6d6cd)
  S((l+r)/2,(b+t)/2,r-l,t-b,-2.43,top-.008).deck=true
 }
 base(-40.12,40,-11.58,-.38)
 base(-40.12,-32.55,-.38,6.56)
 base(-32.55,-11.45,-.38,6.56,-.24)
 base(-11.45,40,-.38,.12)
 base(-11.45,-3.38,.12,6.56)
 base(-40.12,-3.38,6.56,16.23)
 westGallery(draw,f,h,levels)
 canteenLane(draw,f)
 zone(43,(u,v,y)=>{
  if(y>2.84||u< -40.16||v< -11.61||v>16.25||u>(v>.12?-3.375:40.03))return
  return courtHeight(u,v)
 },(u,v)=>u>1.9&&u<17.9&&v> -7.17?'校内超市':v>-.7&&v<6.9&&u< -11?'明德楼 · 女生宿舍内院':'明德楼 · 架空层')
 function guard(p,q){
  const f=draw.frame(P(...p),P(...q))
  f.B(0,0,f.w,.19,0,.21,tile)
  f.B(0,0,f.w,.084,1.06,.079,edge)
  f.S(0,0,f.w,.12,0,1.14)
  const count=Math.ceil(f.w/.235)
  for(let i=0;i<=count;i++)f.B((i/count-.5)*f.w,0,.036,.041,.195,.884,edge,false)
 }
 const outline=[[-26.13,-11.5],[-39.99,-11.5],[-39.99,16.14],[-3.51,16.14],[-3.51,.01],[39.9,.01],[39.9,-11.5],[15.19,-11.5]]
 for(let i=1;i<outline.length;i++){
  if(i===2){
   guard(outline[1],[-39.99,-.7])
   guard([-39.99,6.88],outline[2])
  }else guard(outline[i-1],outline[i])
 }
 // Flush fillet between road frame and the surveyed building orientation.
 B(-5.45,-11.536,41.4,.174,-.052,.045,0xc5c8bb)
 zone(28,(u,v)=>v>=-11.66&&v<=-11.53&&u>=-26.3&&u<=15.4?0:undefined,()=> '明德楼 · 前廊')
 for(const [l,r,b,t,n] of [[-39.5,39.5,-10.3,-.7,12],[-39.5,-4.5,6.88,15.42,6],[-11.12,-4.52,-.7,6.88,1]]){
  const mid=(b+t)/2
  B((l+r)/2,mid,r-l,t-b,h-.22,.236,tile)
  M((l+r)/2,mid,r-l,t-b,h-.247,.033,0xf2f2eb)
  for(const v of [b+.3,t-.3])B((l+r)/2,v,r-l,.46,h-.57,.41,tile)
  for(let i=0;i<=n;i++){
   const u=l+.37+(r-l-.74)*i/n-(n===12&&i===4?.64:0)
   for(const v of [b+.47,t-.47]){
    slab(u,v,.604,.61,0,h-.41,tile)
    B(u,v,.633,.643,0,.211,0x656f75)
    B(u,v,.619,.64,.89,.092,blue)
    B(u,v,.836,.844,h-.642,.268,0xd6ddd9)
   }
   B(u,mid,.345,t-b,h-.51,.293,tile)
   if(i<n)lamp(u+(r-l)/n*.5,mid,h-.25,1.78,.22)
  }
 }
 for(const u of [-31,-17.4,-9,24,34.8]){
  f.solid(u,-2.32,3.27,.58,.398,.122,0x9c6947)
  for(let k of [-1,1])M(u+k*1.22,-2.32,.18,.51,0,.42,0x627273)
 }
 f.plant(-20.4,-2.13,.01,1.14)
 f.plant(20.44,-2.13,.01,1.17)
 // Recessed glazing leaves a continuous public way in front of the shop.
 const center=9.87,b=-7.09
 slab(center,-.87,15.96,.16,0,h-.23,tile)
 for(let s of [-1,1]){
  slab(center+s*7.97,-3.98,.17,6.31,0,h-.23,tile)
  const u=center+s*4.69
  slab(u,b,6.55,.131,0,.31,0x3c7068)
  S(u,b,6.54,.067,.29,2.5)
  for(let j=-2;j<=2;j++)B(u+j*1.577,b,.063,.107,.28,2.22,0x53676d)
  B(u,b,6.51,.1,2.24,.085,0x45575f)
  for(let y of [.91,1.025])B(u,b-.029,6.51,.088,y,.051,0x579388)
  B(center+s*1.385,b,.12,.16,0,2.53,0x475c62)
  B(center+s*1.38,b+.52,.104,1.13,0,.116,0x46606a)
  B(center+s*1.38,b+1.05,.104,.084,0,2.45,0x465962)
  B(center+s*1.32,b+.81,.04,.069,.81,.66,0xc4d3d2)
 }
 B(center,b,16.13,.282,2.46,.58,0x166d63)
 B(center,b-.148,16.13,.043,2.441,.055,0xedbb55)
 tag(center,b-.157,2.736,3.77,.475,Math.PI,'校 内 超 市',null,'#fffcdf')
 for(let j=0;j<4;j++){
  const u=center+2.39+j*1.27
  f.solid(u,-1.39,1.234,.752,0,2.19,0x354c5b)
  M(u,-1.788,1.15,.076,.18,1.81,0x93b7bd)
  M(u,-1.79,1.17,.083,2,.116,0xfcf5e5,0,true)
  for(let k=0;k<5;k++){
   M(u,-1.847,1.14,.032,.297+k*.319,.038,0xd0dcda)
   for(let i=0;i<6;i++)M(u-.425+i*.17,-1.855,.125,.04,.34+k*.319,.239,[0x35738b,0x86a44b,0xe49443,0xd5e6de,0x588698][k])
  }
  M(u,-1.88,.037,.06,.21,1.75,0x445b66)
 }
 tag(center+4.3,-1.824,2.38,2,.293,Math.PI,'冷 藏 饮 品','#305c79','#ffffff')
 const colors=[0x8baf63,0xf3d76f,0x518fb0,0xea8953,0xa84d53,0xf1e8ca,0x4b7f6c]
 for(let [j,u] of [-5.82,-3.52,-1.74,1.85,4.14].entries()){
  const c=center+u
  S(c,-4.17,.808,2.47,0,1.535)
  M(c,-4.17,.132,2.41,0,1.54,0x738b87)
  for(let k=0;k<5;k++){
   M(c,-4.17,.811,2.46,.09+k*.348,.044,0xf5ecdd)
   if(k===4)continue
   for(let s of [-1,1])for(let i=0;i<10;i++){
    const y=.14+k*.348,v=-5.223+i*.233,height=.193+.041*((i+j+k)%3)
    M(c+s*.211,v,.249,.202,y,height,colors[(j+k+Math.floor(i/2))%7])
    M(c+s*.34,v,.019,.134,y+.087,.034,0xf8ead3)
   }
  }
  for(let t of [-1,1])M(c,-4.17+t*1.217,.83,.082,.026,1.53,0xd6dfd8)
  lamp(c,-4.1,h-.269,1.3,.22)
 }
 tag(5.88,-.996,2.28,2.21,.344,Math.PI,'日用 · 文具','#286357','#fffdf4')
 f.solid(16.18,-5.59,2.41,.871,.006,.94,0x357568)
 M(16.18,-5.59,2.48,.89,.927,.087,0xf4e5ce)
 M(15.71,-5.61,.12,.11,.998,.348,0x313c42)
 M(15.71,-5.668,.497,.086,1.211,.341,0x1d373d)
 tag(16.54,b-.111,1.91,1.42,.337,Math.PI,'收 银 台','#e1bc7b','#304f4b')
 stop('market','明德楼 · 校内超市','门前是架空层，沿中间货架走到底可看冷柜',center,-6.164,0,.11,{eye:true,tilt:.086})
 stop('market-door','校内超市门外','从高台走过柱廊进超市',center,-11.06,0,0,{eye:true,minor:true})
 stop('under-dorm','明德楼 · 一层架空层','沿柱廊向前走，右手边是超市和内院',-16.91,-8.268,0,Math.PI/2,{eye:true})
 stop('dorm-court','架空层后方 · 内院','从内院穿过柱廊到树人路高台',-21.61,3.14,courtHeight(-21.61,3.14),Math.PI,{eye:true})
 f.finish()
}
