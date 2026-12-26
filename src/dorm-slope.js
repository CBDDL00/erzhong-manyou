// Road coordinates point east along the high lane. v grows from the
// classroom kerb towards the dormitory. Dimensions are estimates from
// the end of the arcade, the blue grilles and the two video views.
const street=.095, top=2.42, gap=79.5, east=84.18
const brick=0x936051, stone=0xbeb8a9, pale=0xd8d1c3, alloy=0xb7c2c3, dark=0x617074
const pi=Math.PI
const count=7, steps=2*count, rise=(top-street)/steps
const ledge=i=>street+rise*i
const inclines=[[1.98,10.08,street,top],[10.08,12.48,top,top],[12.48,24.04,top,top+.92]]
const inclineLevel=v=>{
 const [a,b,lo,hi]=inclines.find(([a,b])=>v<=b)||inclines[2]
 return lo+(hi-lo)*Math.max(0,Math.min(1,(v-a)/(b-a)))
}
// Standing on the lower street looking at the wall, smaller u is on
// the right. Climb east, turn across one level landing, then return west.
const head=73.35, foot=75.10, depth=.33
const bend=foot+depth*count, endPad=bend+1.65, front=-.79, spine=.84, back=2.55
function easternFloor(u,v){
 if(u>=gap&&u<=east&&v>=1.98&&v<=24.05)return inclineLevel(v)
 if(u>=59.38&&u<gap&&v>=back&&v<=12.48)return top
 if(v<front||v>=back||u<head||u>endPad)return
 if(u>=bend)return ledge(count)
 const step=Math.min(count-1,Math.floor((u-foot)/depth))
 if(v<spine)return u<foot?street:ledge(step+1)
 return u<foot?top:ledge(steps-step)
}
export function dormSlope(draw,f){
 const {P,B,S,stop,zone}=f
 function flat(l,r,b,t,h,color){
  B((l+r)/2,(b+t)/2,r-l,t-b,.016,h-.061,brick)
  B((l+r)/2,(b+t)/2,r-l,t-b,h-.045,.045,color)
 }
 // Extrude a bar along the real inclined segment, including its vertical component.
 function line(a,b,d,h,col,shadow=false){
  const [u,v,y]=a,[x,z,endY]=b,dx=x-u,dz=z-v,dy=endY-y
  const [px,pz]=P((u+x)*.5,(v+z)*.5)
  draw.add(draw.boxG,px,(endY+y)*.5,pz,Math.hypot(dx,dz,dy)+.018,h,d,col,
    f.a+Math.atan2(dz,dx),0,Math.atan2(dy,Math.hypot(dx,dz)),shadow)
 }
 function rail(a,b,levels=[.37,.7,1.035],base=0){
  const [x,z,y]=a,[u,v,t]=b,len=Math.hypot(u-x,v-z)
  const blocks=Math.ceil(len/1.31),h=levels.at(-1)
  for(let j=0;j<=blocks;j++){
   const k=j/blocks
   B(x+(u-x)*k,z+(v-z)*k,.057,.057,y+(t-y)*k+base-.041,h-base+.046,alloy)
  }
  for(const q of levels)line([x,z,y+q],[u,v,t+q],q===h?.08:.043,q===h?.074:.039,q===h?alloy:0xa1afb0)
  S((x+u)*.5,(z+v)*.5,Math.abs(u-x)+.065,Math.abs(v-z)+.065,Math.min(y,t)-.1,Math.max(y,t)+h)
 }
 // Extend the existing brown relief wall, paved crest, planted divider
 // and upper road as a single shelf. No descent at the eastern end.
 // Bridge the taper between the surveyed footway and the straight kerb.
 B(33.87,3.043,51.55,.53,top-.14,.128,0xb6b4a9,false)
 flat(59.636,gap,2.86,5.08,top,0xaaaead)
 // The relief wall runs uninterrupted behind the two flights. Only the
 // top landing breaks the railing. Both flights stand proud of that wall.
 flat(71.45,gap,5.08,12.475,top,0x787e80)
 for(let j=60;j<80;j++)B(j,3.809,.018,1.81,top,.004,0x888c87,false)
 for(const [l,r] of [[8.12,head],[foot,gap]])rail([l,2.692,top],[r,2.692,top],[.43,.76,1.048])
 B((foot+head)/2,2.696,foot-head,.48,top-.055,.055,stone)
 // Close the exposed end of the upper walk above the planted divider.
 rail([8.12,2.692,top],[8.12,5.08,top],[.43,.76,1.048])
 // Keep the crossing to the shop clear. At the bend the kerb follows the planting.
 for(const [a,b] of [[8.12,13],[13,24.75],[27.97,71.35]]){
  const h=t=>street+(top-street)*Math.min(1,(t+3.2)/16.2)
  rail([a,6.89,h(a)],[b,6.89,h(b)],[.41,.739,1.011])
 }
 // Small verge pockets against the dormitory rail, outside the shop
 // and arcade entrances. The crowns lean out over the traffic lane.
 for(const u of [4.62,11.34,20.35,34.15,56.67,62.8,69.92,76.27]){
  const v=12.083,base=street+(top-street)*Math.min(1,(u+3.2)/16.2)
  const [x,z]=P(u,v),h=3.96+.446*Math.sin(u)
  B(u,v,1.43,.676,base-.124,.413,0xaeaa9d)
  B(u,v,1.31,.58,base+.289,.019,0x50483a)
  S(u,v,1.43,.676,base-.14,base+1.7)
  for(const k of [-1,1]){
   const [px,pz]=P(u+k*.412,v)
   draw.add(draw.orbG,px,base+.448,pz,.36,.304,.306,0x54753e,u+k)
   line([u,v,base+h*.52],[u+k*.83,v-.675,base+h-.137],.083,.105,0x685446)
  }
  draw.tube(x,z,.113,base+.29,h-.24,0x644d3e)
  draw.tube(x,z,.116,base+.303,.74,0xd8d9c9)
  for(let k=0;k<8;k++){
   const a=k*2.4+u,r=k?.876:0
   const [px,pz]=P(u+r*Math.cos(a),v-.94+.705*r*Math.sin(a))
   draw.add(draw.ballG,px,base+h+.33*Math.cos(3*a)+(k?0:.713),pz,1.196,.958+.215*Math.sin(a),.918,[0x3c6547,0x2d6046,0x517954,0x456a48][k%4],a)
  }
 }
 // Weathered rubber speed strips at the foot and head of the ascent.
 for(const u of [2.92,53.8]){
  const y=k=>street+(top-street)*Math.min(1,(k+3.2)/16.2)
  for(let j=0;j<13;j++){
   const v=8.46+j*.296,c=j%2?0x343737:0xe1b24e
   line([u-.19,v,y(u-.19)+.019],[u+.19,v,y(u+.19)+.019],.287,.038,c)
   if(!(j%2))for(const s of [-1,1])B(u+.098*s,v,.027,.045,y(u+.098*s)+.038,.006,dark,false)
  }
 }
 // Carry the red brick paving right up to the junction. The wider return
 // at the top of the steps feeds both the walk and the carriageway.
 function pave(l,r,v,w){
  B((l+r)/2,(v+w)/2,r-l,w-v,top,.025,0x985049,false)
  for(let i=l+.1;i<r;i+=.298)B(i,(v+w)/2,.013,w-v,top+.025,.004,0x673d38,false)
  for(let j=v+.33;j<w;j+=.337)B((l+r)/2,j,r-l,.014,top+.025,.004,0x674036,false)
 }
 pave(71.45,gap,6.83,8.275)
 pave(71.48,gap,5.08,6.83)
 B((gap+71.45)/2,8.315,gap-71.45,.12,top,.022,0xc8bca8,false)
 B((gap+71.45)/2,12.255,gap-71.45,.087,top,.022,0xe1e0da,false)
 // Two flights of seven treads flank a thin masonry stringer. The
 // half-height platform has one slab, with no risers between the turns.
 const halfHeight=ledge(count),low=spine-.063,high=spine+.063
 function tread(l,r,v,w,i,sign){
  const y=ledge(i),x=(l+r)*.5,z=(v+w)*.5
  flat(l,r,v,w,y,i%2?0xb2afa4:0xb9b6ac)
  B(x-sign*.113,z,.044,w-v-.066,y,.008,dark,false)
  S(x,z,r-l,w-v,.022,y).riser=true
 }
 for(let j=0;j<count;j++){
  const l=foot+j*depth,r=l+depth
  tread(l,r,front,low,j+1,1)
  tread(l,r,high,back,steps-j,-1)
  B((l+r)/2,spine,depth,.128,.012,ledge(steps-j)+.033,brick)
  B((l+r)/2,spine,depth,.143,ledge(steps-j)+.045,.053,pale)
 }
 S((foot+bend)/2,spine,bend-foot,.12,.01,top+.89)
 flat(bend,endPad,front,back,halfHeight,stone)
 flat(head,foot,low,back,top,stone)
 flat(head-.35,foot,front,low,street,pale)
 // Grouted stone facing ties the landing to the brown retaining wall.
 for(const [u,v,w,d,h] of [[(bend+endPad)/2,front,endPad-bend,.042,halfHeight],[(head+foot)/2,low,foot-head,.042,top]]){
  for(let row=0;row<Math.floor((h-.08)/.28);row++){
   const n=row%2?3:2
   for(let j=0;j<n;j++)B(u+w*((j+.5)/n-.5),v-.007,w/n-.015,d,.067+.28*row,.266,[0x846656,0x957364,0x8d6b5b][(row+j)%3])
  }
 }
 for(let k=1;k<4;k++)B((bend+endPad)/2,front+k*(back-front)/4,endPad-bend,.012,halfHeight,.003,0x918f83,false)
 S(head,(low+back)/2,.075,back-low,0,top+.96)
 S((head+foot)/2,low,foot-head,.07,0,top+.96)
 S(endPad,(front+back)/2,.072,back-front,0,halfHeight+.96)
 S((bend+endPad)/2,front,endPad-bend,.068,.01,halfHeight+.96)
 // Only the outside edges of the level landing have rails.
 rail([foot,front+.024,street+.09],[bend,front+.024,halfHeight+.04])
 rail([bend,front+.024,halfHeight+.04],[endPad,front+.024,halfHeight+.04])
 rail([endPad,front+.024,halfHeight+.04],[endPad,back-.035,halfHeight+.04])
 rail([foot,low,street+.09],[bend,low,halfHeight+.04])
 rail([bend,high,halfHeight+.10],[foot,high,top+.055])
 rail([foot,high,top+.055],[head,high,top+.055])
 rail([head,high,top+.055],[head,2.692,top])
 // Side protection at the junction ends at the level crossing.
 rail([gap,2.692,top],[gap,10.08,top])
 // Run up between the open grilles and the white X-braced end bay.
 // The flat crossfall from v=10.08 to 12.48 joins the shop road exactly.
 for(const [l,r,lo,hi] of inclines){
  const u=(gap+east)/2,w=east-gap
  line([u,l,lo-.066],[u,r,hi-.066],w,.128,0xc7c3b5,true)
  const n=Math.ceil((r-l)/.42)
  for(let k=0;k<n;k++){
   const d=(r-l)/n,v=l+k*d
   B(u,v+d/2,w-.026,d+.008,.012,Math.max(.021,inclineLevel(v)-.089),0x897365)
   if(k%5===2)B(u,v,w-.05,.022,inclineLevel(v)-.007,.008,0x888781,false)
  }
  line([gap+.55,l,lo-.004],[gap+.55,r,hi-.004],.575,.014,0xafa99b)
  rail([east-.143,l,lo],[east-.143,r,hi],[.237,.471,.698,.935,1.079])
  line([east-.143,l,lo+.023],[east-.143,r,hi+.023],.198,.112,dark)
  if(l>=12.48)rail([gap+.11,l,lo],[gap+.11,r,hi],[.364,.706,1.065])
 }
 // Face the side of the retaining wall all the way to the crossing.
 B(gap-.034,6.34,.087,7.45,.01,top-.01,brick)
 S(gap-.034,6.34,.086,7.45,.01,top+.89)
 // Low planted curb along the right-hand edge of the uphill path.
 line([gap+.37,3.4,inclineLevel(3.4)+.122],[gap+.37,8.54,inclineLevel(8.54)+.122],.642,.32,stone)
 S(gap+.37,5.97,.642,5.14,0,top+.17)
 for(let j=0;j<12;j++){
  const v=3.7+j*.416,[x,z]=P(gap+.37,v)
  draw.add(draw.orbG,x,inclineLevel(v)+.343,z,.301,.25+.13*Math.sin(4*j),.293,[0x37563d,0x597246,0x496936][j%3],j)
 }
 // Tall paired grille at the far end of the passage in the video.
 const end=23.8,h=inclineLevel(end),mid=(gap+east)*.5
 B(mid,end,east-gap+.14,.22,h-.08,.087,dark)
 S(mid,end,east-gap+.14,.171,.01,h+2.41)
 for(const u of [gap+.084,mid-.055,mid+.055,east-.084])B(u,end,.089,.124,h,2.373,0x839090)
 for(const s of [-1,1]){
  const u=mid+s*1.151
  for(const y of [.052,1.09,2.295])B(u,end,2.204,.079,h+y,.069,alloy)
  for(let j=-8;j<=8;j++)B(u+j*.124,end,.033,.059,h+.082,2.231,0xa4afaa)
  B(u-1.02*s,end-.078,.066,.056,h+.881,.36,dark)
 }
 B(mid,23.97,east-gap+.06,.28,.038,h-.033,brick)
 for(let j=0;j<6;j++){
  const [x,z]=P(gap+.38+.745*j,25.36+.46*Math.cos(j))
  draw.add(draw.ballG,x,1.957+.25*Math.sin(3*j),z,.888,1.536,1.023,j%2?0x416442:0x4c713d,j)
 }
 zone(90,(u,v)=>{
  const turn=easternFloor(u,v)
  if(turn!==undefined)return turn
  if(u>=-3.2&&u<=71.45&&v>=6.835&&v<=12.452)return street+(top-street)*Math.min(1,(u+3.2)/16.2)
 },(u,v)=>u>=gap?'宿舍楼间坡道':u>=head&&v<back?'高台折返梯':v<8.14?'宿舍高台 · 红砖步道':'宿舍高台 · 车道')
 stop('houde-deck-stairs','树人路 · 高台折返梯','从右边沿墙上楼，到平台后右转、平走，再右转上高台',72.42,0,street,pi/2,{eye:true,tilt:-.089})
 stop('dorm-rise','两栋宿舍之间的坡道','左侧是蓝白公寓，右侧是白色交叉支撑，坡顶有栅门',81.6,1.89,street,0,{eye:true,tilt:-.289})
 stop('dorm-brick','宿舍高台 · 红砖步道','靠教学楼一侧沿红砖步道上坡，直行可到楼间路口',-.6,8.69,street+2.6*(top-street)/16.2,pi/2,{eye:true,tilt:-.162})
 stop('dorm-bend','宿舍高台 · 东端','前方与两栋宿舍之间的过道齐平，折返梯在左侧',63.2,9.58,top,pi/2,{eye:true,tilt:-.064})
}
