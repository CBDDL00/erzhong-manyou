// J5 and the red gallery share a bearing. Project the centre of J7 onto
// J5's long axis once, so the tower, passage, terrain and garage agree.
export const bay=(299.29-296.82)*Math.cos(.137)+(146.46-194.015)*Math.sin(.137)
export const throat=2.98,towerHalf=2.96,sideStair=47.32,toiletLine=49.57
export const outsideSteps=[-45.6,-11.67,18.8,44.1]
// Keep the surveyed footprint and split the remaining length on each
// side separately. Each office has the last bay before the open crossing.
const leftOffice=bay-throat-6.1,rightOffice=bay+throat+6.1,edge=45.02
const divide=(l,r)=>Array.from({length:5},(_,i)=>l+(r-l)*i/4)
export const wings=[
 [...divide(-edge,leftOffice),bay-throat],
 [bay+throat,...divide(rightOffice,edge)]
]
export const eastOffice=(wings[1][0]+wings[1][1])/2
export const photoDoor=wings[1][3]-1.74
export const eastDoor=edge-1.74

// Shared outer bay, measured from the partition beside the stair.
// Reflect its fittings without mirroring the text on the sign.
export const washWidth=5.34,washEntry=2.62
export function washroom(f,y,wall,d,height,t,edge,outerReturn=false){
 const {B,slab,M,tag}=f
 const tile=0xebece6,frame=0x52646c,sea=0x457774,cap=0x9caaa8
 const x=u=>t*(edge+u)
 const loc=(u,v,w,depth,b,h,col)=>B(x(u),v,w,depth,b+y,h,col)
 const built=(u,v,w,depth,b,h,col)=>slab(x(u),v,w,depth,b+y,h,col)
 built(0,(wall-d)/2,.166,wall+d,0,height,tile)
 if(outerReturn)built(washWidth,(wall-d)/2,.16,wall+d,0,height,tile)
 for(const [l,r] of [[0,washEntry-.91],[washEntry+.91,washWidth]])built((l+r)/2,wall,r-l,.17,0,height,tile)
 built(washEntry,wall,1.82,.194,2.36,height-2.36,tile)
 loc(washEntry,wall+.113,2.03,.066,2.328,.074,frame)
 tag(x(washEntry),wall+.155,y+2.623,1.52,.38,0,'卫 生 间','#315764','#ffffff')
 for(const u of [washEntry-.92,washEntry+.92])loc(u,wall+.053,.077,.189,0,2.36,frame)
 loc(washEntry,wall,1.8,.285,0,.026,cap)
 M(x(2.64),(wall-d)/2,5.09,wall+d-.14,y,.014,0xb8c8c7)
 // Washbasins and mirrors along the outside wall.
 built(4.72,-.627,.878,2.974,.013,.786,cap)
 loc(4.71,-.627,.967,3.044,.788,.081,0xf6f6e9)
 loc(5.126,-.626,.067,3,.86,.49,tile)
 for(let j=0;j<3;j++){
  const v=.35-.98*j
  loc(4.64,v,.56,.636,.867,.016,0xa7b7b5)
  loc(4.94,v,.054,.054,.868,.214,frame)
  loc(4.824,v,.269,.056,1.039,.05,frame)
  loc(5.096,v,.027,.841,1.359,.856,0x819fa8)
  loc(5.074,v,.052,.871,1.322,.046,frame)
 }
 // Cubicles beside the stair wall, with a clear aisle from the entrance.
 built(1.067,-3.55,1.97,4.47,.015,1.904,0x919fa6)
 for(let j=0;j<3;j++){
  const v=-2.087-1.439*j
  loc(2.08,v,.086,1.349,.14,1.787,sea)
  loc(2.124,v+.439,.044,.064,.93,.172,0xd4d6cb)
  loc(2.09,v+.708,.114,.073,.01,1.941,frame)
 }
 loc(2.089,-3.55,.098,4.43,1.918,.061,frame)
 f.lamp(x(2.72),-.506,y+height-.046,1.44,.215)
 if(outerReturn){
  // Frosted lower panes match the grid of the classroom facade.
  loc(washWidth/2,-d+.134,washWidth,.097,1.006,1.42,0xb8caca)
  loc(washWidth/2,-d+.135,washWidth,.146,2.409,.066,frame)
 }
}

export function endWashrooms(f,y,wall,d,height,first){
 for(const t of [-1,1]){
  washroom(f,y,wall,d,height,t,toiletLine)
  if(first){
   const key=t<0?'wc-west':'wc-east',side=t<0?'西端':'东端'
   f.stop(key,'博学楼 · '+side+'卫生间','外廊尽头是卫生间，往楼中间走是楼梯',t*(toiletLine+washEntry),5.41,y,Math.PI,{eye:true,minor:true,tilt:-.024})
  }
 }
}
