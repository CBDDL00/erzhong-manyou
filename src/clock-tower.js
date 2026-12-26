import {switchbacks} from './stairwells'
import {doubleDoor} from './swing-doors'
import {studyCorner} from './night-desk'

const plaster=0xf0e2c1,white=0xebeae2,ink=0x29445a
const heights=[.095,6.317,11.56,16.81,22.47]
const centre=123.62,front=113.31
export function clockTower(draw){
 const f=draw.room(0,0),{B,slab,S,M,lamp,stop,tag}=f
 const g=draw.room(centre,front)
 const stair=switchbacks(g,[0],0,0,4.02,5,false,{front:0,toeClearance:.54,turn:-3.89,back:-5.423,N:18,
  deck:k=>heights[k]??26.21,label:k=>['1F','2F','3F','转台','钟室'][k]})
 stair.render();g.finish()
 // Tall clock faces outside, two separate openings into the courts.
 for(const [x,z,w,d] of [[120.792,111.67,.248,8.32],[123.61,107.629,5.85,.247],[126.401,111.67,.249,8.32]])slab(x,z,w,d,0,26.2,plaster)
 const landing=(k,l,r)=>{
  const y=heights[k]
  B((l+r)*.5,114.544,r-l,2.47,y-.249,.244,k===4?0xa67b58:0xcfc6ae)
  if(k)S((l+r)/2,114.544,r-l,2.47,y-.249,y-.005).deck=true
  if(k!==4)lamp(123.62,114.53,heights[k+1]-.31,1.46,.27)
  for(const x of [121.091,126.09]){
   M(x,114.45,.092,2.39,y,.23,ink)
   M(x,114.45,.097,2.39,y+1.16,.093,ink)
  }
 }
 for(let k=0;k<heights.length;k++){
  const y=heights[k],next=heights[k+1]??26.22
  landing(k,120.85,126.34)
  if(k>2){
   slab(123.61,115.733,5.846,.21,y,next-y,plaster)
   if(k===4){
    B(124.835,115.598,1.78,.13,y+.79,1.924,ink)
    for(const s of [-1,1])M(124.835+s*.402,115.523,.741,.04,y+.88,1.725,0x4c7690)
    lamp(124.64,114.66,26.08,.87,.18)
   }
   continue
  }
  const h=k===0?2.62:2.84,m=k===0?123.63:124.09
  for(const [a,b] of [[120.68,m-1.14],[m+1.14,126.54]])slab((a+b)/2,115.74,b-a,.21,y,next-y,white)
  slab(123.61,115.74,5.855,.21,y+h,next-y-h,white)
  tag(m,115.856,y+h+.36,2.27,.417,0,k===0?'钟 楼  ·  楼 梯':k===1?'2F  ·  钟楼梯间':'3F  ·  钟楼梯间','#234b5b','#fffbdb')
  tag(m,115.627,y+h+.36,2.27,.419,Math.PI,k===0?'一层  ·  架空球场':k===1?'二层  ·  乒乓球区':'三层  ·  球场','#234b5b','#fffbdb')
 }
 doubleDoor(draw,f,123.63,115.82,0,2.23,2.552)
 g.zone(10,(u,v,y)=>{
  if(Math.abs(u)>2.96||v< -5.74||v>2.58)return
  if(v<0){
   const step=stair.surface(u,v,y)
   if(step!=null)return step
  }
  return heights.findLast(h=>y+.26>=h)
 },(u,v,y)=>y>=22.46?'钟楼 · 顶层':'钟楼 · 楼梯间')
 stop('tower-door','操场钟楼 · 铁门','从架空球场靠近铁门，进门后走左边一段楼梯，平台折返',123.63,120.25,.095,Math.PI,{eye:true,tilt:-.084})
 stop('tower-up','钟楼 · 上楼','半层平台右转折返，二、三层可转入体育馆',122.6,114.75,.095,Math.PI,{eye:true,tilt:-.113})
 stop('tower-desk','钟楼 · 顶层书桌','转身沿平台边的梯口下楼，能回到体育馆',124.214,115.237,22.47,-1.988,{eye:true,tilt:.457})
 studyCorner(draw,f,heights[4])
 f.finish()
}
