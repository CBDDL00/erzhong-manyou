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

// Both ends have a short return and a washbasin before the stalls.
// Do not assign a gender to either end without a floor plan.
export function endWashrooms(f,y,wall,d,height,first){
 const {B,slab,M,tag,stop}=f
 const tile=0xebece6,frame=0x52646c,sea=0x457774,cap=0x9caaa8
 for(const t of [-1,1]){
  const door=t*52.19
  const loc=(u,v,w,depth,b,h,col)=>B(t*u,v,w,depth,b+y,h,col)
  const built=(u,v,w,depth,b,h,col)=>slab(t*u,v,w,depth,b+y,h,col)
  built(toiletLine,(wall-d)/2,.166,wall+d,0,height,tile)
  for(const [l,r] of [[toiletLine,51.28],[53.1,54.91]])built((l+r)/2,wall,r-l,.17,0,height,tile)
  built(52.19,wall,1.82,.194,2.36,height-2.36,tile)
  loc(52.19,wall+.113,2.03,.066,2.328,.074,frame)
  tag(door,wall+.134,y+2.623,1.52,.38,0,'卫 生 间','#315764','#ffffff')
  for(let u of [51.27,53.11])loc(u,wall+.053,.077,.189,0,2.36,frame)
  loc(52.19,wall,1.8,.285,0,.026,cap)
  M(t*52.21,(wall-d)/2,5.09,wall+d-.14,y,.014,0xb8c8c7)
  // Waist-high tiled splashback on the window wall and three deep basins.
  built(54.29,-.627,.878,2.974,.013,.786,cap)
  loc(54.28,-.627,.967,3.044,.788,.081,0xf6f6e9)
  loc(54.696,-.626,.067,3,.86,.49,tile)
  for(let j=0;j<3;j++){
   const v=.35-.98*j
   loc(54.21,v,.56,.636,.867,.016,0xa7b7b5)
   loc(54.51,v,.054,.054,.868,.214,frame)
   loc(54.394,v,.269,.056,1.039,.05,frame)
   loc(54.666,v,.027,.841,1.359,.856,0x819fa8)
   loc(54.644,v,.052,.871,1.322,.046,frame)
  }
  // Preserve a clear aisle along the outer wall.
  built(50.637,-3.55,1.97,4.47,.015,1.904,0x919fa6)
  for(let j=0;j<3;j++){
   const v=-2.087-1.439*j
   loc(51.65,v,.086,1.349,.14,1.787,sea)
   loc(51.694,v+.439,.044,.064,.93,.172,0xd4d6cb)
   loc(51.66,v+.708,.114,.073,.01,1.941,frame)
  }
  loc(51.659,-3.55,.098,4.43,1.918,.061,frame)
  f.lamp(t*52.29,-.506,y+height-.046,1.44,.215)
  if(first){
   const key=t<0?'wc-west':'wc-east',side=t<0?'西端':'东端'
   stop(key,'博学楼 · '+side+'卫生间','外廊尽头是卫生间，往楼中间走是楼梯',door,5.41,y,Math.PI,{eye:true,minor:true,tilt:-.024})
  }
 }
}
