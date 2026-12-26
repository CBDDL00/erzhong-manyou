// The long wing's street elevation, from the low angle in the open-day
// photo. All of these details sit on the same wall as the half-landings.
export function schoolClock(draw,origin,frame,bay,face,half,base,deck,n){
 const {add,boxG,sign,inscription}=draw,pi=Math.PI
 const {B,P,a}=origin,front=face
 const ink=0x1e2b32,glazing=0x3c535d,border=0x848f90
 const panel=(u,y,w,h,c,depth=.06,out=.024)=>B(bay+u,front+out,w,depth,y,h,c,false)
 const label=(u,y,w,h,txt,col,d=.128)=>{
  const [x,z]=P(bay+u,front+d)
  sign([x,y,z],w,h,a,txt,null,col)
 }
 // Matching dark frames return around the east corner. Recessed transoms,
 // side lights and low guards are part of the closed stair window.
 for(let k=1;k<=n;k++){
  const y=deck(k)+.67
  for(let side of [false,true]){
   const pane=(x,b,w,h,c,d=.055,off=.022)=>{
    if(side)B(bay+half+off,face-1.43+x,d,w,y+b,h,c,false)
    else panel(1.575+x,y+b,w,h,c,d,off)
   }
   const w=side?1.74:1.018
   pane(0,0,w,2.816,ink)
   pane(0,.073,w-.107,2.65,glazing,.033,.062)
   pane(0,.101,w-.122,.852,0x475e66,.033,.067)
   pane(0,2.103,w-.127,.591,0x60767b,.032,.068)
   for(const h of [.917,2.038])pane(0,h,w,.062,ink,.057,.09)
   pane(w*.09,.946,.055,1.113,ink,.051,.084)
   pane(w*.301,.985,w*.345,.968,0x263942,.034,.081)
   for(let j=1;j<9;j++)pane((j/9-.5)*w,.086,.016,.75,0x293d44,.021,.099)
   pane(0,.831,w-.085,.044,border,.023,.105)
   pane(0,-.043,w+.092,.052,0xced0cc,.171,.05)
  }
 }
 // Narrow vents alternate with the turns of the stairs.
 const slit=(x,y,w,h)=>{
  panel(x,y,w,h,ink)
  panel(x+.011,y+.017,w-.037,h-.041,0x435258,.032,.06)
 }
 for(const y of [4.74,10.55,16.49]){
  slit(-1.382,y,1.23,.177);slit(.139,y-.532,.144,1.184)
 }
 for(const y of [2.15,8.56,14.53]){
  slit(-1.95,y-.76,.136,1.32);slit(-.748,y,1.132,.169)
 }
 label(-.705,13.32,2.51,.764,'博 学 楼','#493f2b',.087)
 label(-.735,13.358,2.51,.764,'博 学 楼','#f3d894',.109)
 const dial=base-1.96,axis=-.462
 function needle(angle,len,w,r,offset,col,d=.064){
  const [x,z]=P(bay+axis+Math.sin(angle)*r,face+offset)
  add(boxG,x,dial+Math.cos(angle)*r,z,w,len,d,col,a,0,-angle,false)
 }
 for(let i=0;i<12;i++){
  const theta=i*pi/6
  needle(theta,.297,.096,1.11,.055,ink)
  needle(theta,.219,.038,1.11,.091,0xddd9c5,.017)
 }
 needle(1.106,1.278,.067,.471,.132,0x1f282d)
 needle(1.593,.833,.112,.34,.207,0x222c34)
 panel(axis,dial-.085,.167,.171,ink,.074,.251)
 // Thin red cloth, gold edging and the legible phrases from the photograph.
 for(const t of [-1,1]){
  const u=t*2.563,y=3.985,H=base+.718-y
  panel(u,y,.691,H,0x9b2633,.082,.115)
  for(let j=-5;j<=5;j++)panel(u+j*.059,y+.018,.057,H-.017,[0xac283b,0xb52b3b,0xad2436,0xba3041][(j+6)%4],.021,.16+.006*Math.sin(j*1.15))
  for(const s of [-1,1])panel(u+s*.32,y+.016,.015,H-.036,0xe9a550,.019,.177)
  for(const h of [y,y+H])panel(u,h,.803,.034,0x757b7c,.055,.189)
  const [x,z]=P(bay+u,face+.201)
  const text=t<0?'勇夺魁首步蟾宫':'鹰隼试翼　誓折丹桂登金榜'
  const top=y+H*.46+text.length*.477
  inscription(x,z,a,top,top-text.length*.954,.534,text,'#ffdb74')
 }
 // The individual inscriptions cannot be resolved. Only reproduce their
 // metal frames, engraved strokes and small coloured seals.
 const center=-.61
 panel(center,1.421,3.28,2.16,0x575958,.121,.105)
 panel(center,1.486,3.16,2.03,0x888887,.06,.193)
 for(let i=0;i<5;i++){
  const cols=i===4?9:7
  for(let j=0;j<cols;j++){
   const x=center+(j-(cols-1)/2)*.432,y=i===4?.877:2.956-i*.468
   panel(x,y,.404,.416,0x525656,.057,.236)
   panel(x,y+.014,.38,.379,[0x929693,0xb4afa4,0x989995,0xb6b5aa][(i*6+j)%4],.033,.278)
   panel(x+.115,y+.055,.039,.044,0x9e4335,.016,.303)
   for(let l=0;l<3;l++)frame.M(-x,-face-.306,.208-.038*l,.011,y+.155+l*.058,.01,0x52534f)
  }
 }
 // The two small pennants are on short outward-leaning brackets.
 for(const t of [-1,1]){
  const x=center+.91*t
  frame.M(-center-.419*t,-face-.241,.036,.035,3.678,1.43,border,0,false,t*.623)
  for(let j=0;j<8;j++)panel(x+t*(j-3.5)*.104,4.23+j*.017,.107,.675,0xb32836,.044,.257+.043*Math.sin(j))
  label(x,4.614,.64,.185,'高 三','#ffda7a',.334)
 }
 frame.stop('clock','树人路 · 博学楼正面','金色楼名、转角窗和奖牌墙都在同一座楼梯间上',-10.42,-28.94,2.42,.62,{eye:true,tilt:-.373})
}
