import * as T from 'three'

// The trees, low steps and the veranda are in the frame of the long wing.
// The order of the bays and the particular positions of the tables are estimates.
const pi=Math.PI
const seats=[[25.36,11.9,4],[37.14,11.86,3],[49.04,10.12,4]]
const foot=.095, start=32.18, landing=2, width=1.94, entry=start-landing/2
const light=0xd4d4c9, slate=0x727f80, stainless=0xbac6c8
const rod=new T.CylinderGeometry(1,1,1,12)
const joint=new T.SphereGeometry(1,12,8)
export function openingInHedge(roadU){
 const u=roadU-21.80
 return Math.abs(u-entry)<1.53||seats.some(([x])=>Math.abs(u-x)<2.09)
}

// The same granite tables and drums also stand on the north lawn.
export function graniteSets(draw,f,groups){
 const {P}=f
 // Turned granite with a splayed foot, short neck and bullnosed rim.
 const stone=(points,n)=>new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),n)
 const drum=stone([[0,0],[.192,0],[.204,.014],[.204,.055],[.186,.075],
  [.148,.093],[.127,.183],[.132,.24],[.155,.32],[.172,.344],[.172,.366],
  [.207,.367],[.234,.382],[.239,.432],[.229,.449],[.208,.455],[0,.455]],32)
 const base=stone([[0,0],[.308,0],[.326,.018],[.326,.064],[.29,.086],
  [.268,.1],[.205,.137],[.163,.244],[.165,.465],[.195,.542],[.239,.594],
  [.33,.627],[.355,.66],[.355,.675],[0,.675]],40)
 const disk=stone([[0,.672],[.546,.672],[.588,.696],[.597,.71],[.597,.764],[.578,.781],[0,.781]],56)
 const band=new T.TorusGeometry(.595,.004,5,56)
 const mark=new T.TorusGeometry(.237,.003,5,32)
 function sculpt(g,u,v,b,c){
  const [x,z]=P(u,v)
  draw.add(g,x,foot+b,z,1,1,1,c,f.a,g===band||g===mark?pi/2:0)
 }
 function collision(u,v,r,h){
  draw.obstacle(Array.from({length:14},(_,i)=>P(u+r*Math.cos(i*pi/7),v+r*Math.sin(i*pi/7))),.012,foot+h)
 }
 for(const [u,v,n] of groups){
  const pale=0xc1c1b5, grey=0xa9aaa1
  draw.tube(...P(u,v),.387,.005,.089,0x777971,true)
  sculpt(base,u,v,0,grey);sculpt(disk,u,v,0,0xcecdc0)
  sculpt(band,u,v,.724,slate)
  collision(u,v,.592,.782)
  for(let i=0;i<n;i++){
   const a=n===3?-i*pi/2:pi/4+i*pi/2
   const x=u+1.047*Math.cos(a),z=v+1.047*Math.sin(a)
   draw.tube(...P(x,z),.246,.005,.089,0x838379,true)
   sculpt(drum,x,z,0,pale);sculpt(mark,x,z,.402,slate)
   collision(x,z,.232,.455)
  }
 }
}
function stoneSets(draw,f){
 const {P,B}=f
 graniteSets(draw,f,seats)
 for(const [u,v] of seats){
  // A small flush court between each pair of trees. The path on the road
  // side remains continuous, including the open side of the middle table.
  draw.tube(...P(u,v),1.712,.017,.058,0x898f89,true)
  draw.tube(...P(u,v),1.616,.056,.034,0xc3c0b0,true)
  B(u,(v+14.15)/2,1.64,14.15-v,.027,.051,0xb7b4a9,false)
  for(const d of [-1,1])B(u+d*.824,(v+14.05)/2,.054,14.05-v,.032,.05,0x838c8b,false)
  f.zone(56,(x,z,h)=>h<1.72&&Math.hypot(x-u,z-v)<2.63&&z>=9.8?foot:undefined,()=> '树人路 · 树下石桌')
 }
}

function accessSign(draw,f,u,v){
 const [x,z]=f.P(u,v)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#1d6490';ctx.fillRect(0,0,256,256)
 ctx.strokeStyle=ctx.fillStyle='#fff';ctx.lineWidth=6;ctx.strokeRect(6,6,244,244)
 ctx.lineCap=ctx.lineJoin='round'
 ctx.beginPath();ctx.arc(94,48,19,0,2*pi);ctx.fill()
 ctx.lineWidth=15;ctx.beginPath();ctx.arc(104,159,55,.41,4.22);ctx.stroke()
 ctx.beginPath();ctx.moveTo(97,84);ctx.lineTo(105,137);ctx.lineTo(165,137)
 ctx.lineTo(193,196);ctx.lineTo(217,185);ctx.moveTo(101,103);ctx.lineTo(149,103);ctx.stroke()
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const plaque=new T.Mesh(new T.PlaneGeometry(.364,.364),new T.MeshBasicMaterial({map}))
 plaque.position.set(x,f.base+1.394,z);plaque.rotation.y=-f.a
 draw.details.add(plaque)
 f.B(u,v-.033,.387,.056,1.199,.388,0xd4d7d2)
 draw.tube(...f.P(u,v-.034),.028,.023,1.21,slate)
 f.S(u,v,.37,.095,0,1.58)
}

export function gardenAccess(draw,f,edge,high,eastStep){
 const {P,B,S,zone,stop}=f
 const end=eastStep-1.56, top=end-2.04, low=start-landing
 const mid=edge+width/2, outer=edge+width
 const run=top-start, rise=high-foot
 const level=u=>foot+rise*Math.min(1,Math.max(0,(u-start)/run))
 // One continuous profile for the sloped paving, the two level turns
 // and the height followed by the player. No steps under the ramp.
 function prism(profile,v,depth,color){
  const shape=new T.Shape(profile.map(p=>new T.Vector2(...p)))
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
  const [x,z]=P(0,v)
  draw.add(g,x,0,z,1,1,1,color,f.a)
 }
 const path=[low,start,top,end].map(u=>[u,level(u)])
 prism([[low,0],[end,0],...path.slice().reverse()],edge,width,0xb0b4ac)
 const strip=(l,r,v,d,b,h,c)=>prism([[l,level(l)+b],[r,level(r)+b],[r,level(r)+b+h],[l,level(l)+b+h]],v,d,c)
 for(const [l,r,n] of [[low,start,3],[start,top,12],[top,end,3]]){
  for(let j=0;j<n;j++){
   const a=l+(r-l)*j/n,b=l+(r-l)*(j+1)/n
   strip(a+.006,b-.006,edge+.014,width-.028,-.004,.01,j%2?0xc6c7bf:0xc2c4be)
  }
 }
 B(entry,(outer+14.12)/2,2,14.12-outer,.03,.061,0xb9bdb8,false)
 for(let side of [-1,1])B(entry+side*.972,(outer+14.12)/2,.052,14.12-outer,.06,.037,slate,false)
 for(let i=1;i<=6;i++)B(entry,outer+i*.626,1.892,.012,.091,.004,0x8a8f8a,false)
 for(const u of [start-.28,top+.28]){
  B(u,mid,.363,width-.27,level(u)+.006,.009,0xd4aa5e,false)
  for(let j=-1;j<=1;j++)for(let k=-8;k<=8;k++)draw.tube(...P(u+j*.098,mid+k*.091),.018,level(u)+.015,.008,0xffda81,false,false)
 }
 function handrail(l,r,v){
  strip(l,r,v-.063,.126,0,.102,light)
  const n=Math.ceil((r-l)/1.21),dy=level(r)-level(l)
  for(let j=0;j<=n;j++){
   const u=l+(r-l)*j/n,h=level(u)
   if(j===0&&(l===start&&v<mid||l===top&&v>mid))continue
   draw.tube(...P(u,v),.024,h+.092,.918,stainless)
   draw.tube(...P(u,v),.056,h+.102,.034,slate)
  }
  const [x,z]=P((l+r)/2,v),angle=Math.atan2(dy,r-l)
  for(const b of [.711,1.012]){
   const radius=b>.9?.034:.026
   draw.add(rod,x,(level(l)+level(r))/2+b,z,radius,Math.hypot(r-l,dy),radius,stainless,f.a,0,angle-pi/2)
   for(const u of [l,r]){
    const [xx,zz]=P(u,v)
    draw.add(joint,xx,level(u)+b,zz,radius,radius,radius,stainless)
   }
  }
  S((l+r)/2,v,r-l,.105,.01,Math.max(level(l),level(r))+1.03)
 }
 const a=edge+.078,b=outer-.078
 handrail(low+.075,start,a);handrail(start,top,a)
 handrail(start,top,b);handrail(top,end-.075,b)
 for(const u of [low+.075,end-.075]){
  const h=level(u),[x,z]=P(u,mid)
  B(u,mid,.127,b-a,h,.102,light)
  S(u,mid,.106,b-a,.012,h+1.04)
  for(const t of [.711,1.012]){
   const r=t>.9?.034:.026
   draw.add(rod,x,h+t,z,r,b-a,r,stainless,f.a+pi/2,0,-pi/2)
  }
  for(const v of [a,mid,b])draw.tube(...P(u,v),.024,h+.1,.91,stainless)
 }
 accessSign(draw,f,low+.075,b+.015)
 zone(58,(u,v,y)=>{
  if(y>2.1)return
  if(u>=low&&u<=end&&v>=edge&&v<=outer)return level(u)
  if(Math.abs(u-entry)<1&&v>outer&&v<14.16)return foot
 },()=> '树人路 · 无障碍坡道')
 stoneSets(draw,f)
 stop('ramp','无障碍坡道','沿扶手直走到平台，左转进教学楼二楼外廊',entry,mid,foot,pi/2,{eye:true,tilt:.065})
 stop('ramp-door','树人路 · 坡道入口','从树人路走进花坛缺口，在蓝色标志旁右转',entry,14.97,foot,pi,{eye:true,tilt:.123,minor:true})
 stop('stone','树荫下的石桌椅','沿树人路分布，靠近坡道的一组向人行道留出空位',39.61,13.76,foot,-2.249,{eye:true,tilt:.266})
 return top
}
