import * as T from 'three'
import {gallerySpiral,courtyardSpiral} from './gallery-spiral'
import {floors} from './links'
const level=k=>floors[k-1]
// The red roof spans the two courtyards. Coordinates are in the J7 frame.
// Each opening is aligned to a wing's actual corridor, not its centre line.
export const redDoors=[
 {side:-1,v:-18.096,name:'博学楼 1 号'},
 {side:1,v:-26.702,name:'实验楼'},
 {side:1,v:14.951,name:'博学楼 3 号'},
 {side:-1,v:18.396,name:'博学楼 2 号'},
 {side:1,v:18.64,name:'庭院旋梯',stair:true}
]
const start=-34.45,end=41.55
const cream=0xf0f0e9,steel=0x638598,maroon=0x883c3e
export function redGallery(draw,{x,z,a},H){
 const f=draw.room(x,z,a),{B,M,S,slab,tag,lamp,zone,stop}=f
 gallerySpiral(draw,f)
 courtyardSpiral(draw,f)
 const stone=[0xa8a8a0,0xadaea9,0xaaa9a4,0xb1b1aa,0xa7a9a6]
 // The 00:43 passage has open parapets, a recessed stretch for the red
 // boards, grey pavers and transverse white ribs. Keep all junctions clear.
 const boardStart=-10.46,boardEnd=3.31
 function redNotices(y){
  const cv=document.createElement('canvas')
  cv.width=1280;cv.height=352
  const g=cv.getContext('2d')
  g.fillStyle='#a12531';g.fillRect(0,0,1280,352)
  g.strokeStyle='#d68f70';g.lineWidth=4;g.strokeRect(6,6,1268,340)
  g.fillStyle='#fae5c6';g.font='bold 29px "Microsoft YaHei", sans-serif'
  g.textAlign='center';g.fillText('珠海市第二中学     ·     光 荣 榜',640,36)
  // Abstract printed rows. No student names, portraits or marks are copied.
  for(let j=0;j<12;j++){
   const col=14+105*j
   g.fillStyle='#f2ccc2';g.fillRect(col,54,97,277)
   g.fillStyle='#cd8e85';g.fillRect(col+3,59,91,11)
   g.fillStyle='#a7635c'
   for(let i=0;i<22;i++)for(let k=0;k<4;k++){
    const w=8+(k*17+j*7+i*3)%11
    g.fillRect(col+6+22*k,78+11.37*i,w,2.36)
   }
  }
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const paint=new T.MeshBasicMaterial({map})
  for(const t of [-1,1]){
   const mid=(boardStart+boardEnd)/2,len=boardEnd-boardStart
   slab(t*2.805,mid,.291,len,y+.73,2.944,cream)
   B(t*2.629,mid,.072,len,y,.147,0x484e50)
   B(t*2.606,mid,.043,len,y+.146,.023,0x868989)
   for(let j=0;j<17;j++)M(t*2.586,boardStart+j*.852,.011,.014,y+.021,.135,0xb8b6ab)
   for(const [v,w] of t>0?[[-7.88,4.13],[-.77,5.32]]:[[-6.465,6.65],[1.213,3.21]]){
    B(t*2.625,v,.102,w+.15,y+1.127,1.513,0x3d2b27)
    B(t*2.567,v,.033,w+.065,y+1.17,1.426,0x833c2f)
    const p=f.P(t*2.539,v),panel=new T.Mesh(new T.PlaneGeometry(w,1.375),paint)
    panel.rotation.y=-f.a-t*Math.PI/2
    panel.position.set(p[0],f.base+y+1.883,p[1])
    draw.details.add(panel)
   }
  }
  for(let j=0;j<7;j++)B(0,boardStart+.11+2.275*j,5.783,.226,y+3.205,.462,0xecece5)
  for(let j=0;j<4;j++){
   const p=f.P(0,boardStart-1.02+4.55*j)
   draw.tube(...p,.165,y+3.572,.083,0xccd3cb,true)
   draw.tube(...p,.146,y+3.553,.03,0xf9f6e6,true)
   M(0,boardStart-1.02+4.55*j,.195,.192,y+3.549,.019,0xfff7e4,0,true)
  }
 }
 // Raised walkways only. The two road crossings below stay at grade.
 zone(44,(u,v,y)=>{
  if(v<start||v>end||y<level(1)-.265)return
  if(Math.abs(u)>2.98&&!(Math.abs(u)<3.7&&redDoors.some(q=>q.side*u>0&&Math.abs(q.v-v)<1.24)))return
  for(let k=4;k>=1;k--)if(y+.263>=level(k))return level(k)
 },(u,v,y)=>'中央连廊 · '+(floors.indexOf(y)+2)+' 层'+(v>24?' · 通往临街教学楼':''))
 function plate(x,z,w,d,y){
  B(x,z,w,d,y-.267,.253,0xd0d6d5)
  B(x,z,w,d,y-.014,.014,0xe2dfd7)
  S(x,z,w,d,y-.267,y).deck=true
 }
 function returnWall(t,l,r,y){
  if(r-l<=.01)return
  const m=(l+r)/2,w=r-l
  slab(t*2.82,m,.256,w,y,.82,cream)
  B(t*2.82,m,.31,w,y+.813,.07,0xb5bfc2)
  B(t*2.82,m,.078,w,y+1.052,.084,steel)
  S(t*2.82,m,.131,w,y+.81,y+1.14)
  for(let v=l+.07;v<r;v+=1.59)M(t*2.82,v,.052,.06,y+.87,.204,steel)
  M(t*2.58,m,.093,w,y+.002,.006,0x9ea7a6)
 }
 for(let k=1;k<=4;k++){
  const y=level(k)
  plate(0,(start+end)/2,5.96,end-start,y)
  if(k===1)redNotices(y)
  const rows=70,pitch=(end-start)/rows
  for(let i=0;i<rows;i++){
   const v=start+(i+.5)*pitch
   for(let j=-2;j<=2;j++)B(j*1.079,v,1.067,pitch-.012,y,.008,stone[(i*3+j*j+j*4+10)%5],false)
  }
  for(let v of [-30.45,-23.9,-11.41,-4.82,2.1,9.48,22.46,29.24,35.72,39.9]){
   if(k!==1||v< -12||v>4.1)lamp(0,v,y+3.59,1.66,.19)
  }
  for(let t of [-1,1]){
   let last=start
   for(const {side,v,name,stair} of redDoors){
    if(side!==t)continue
    returnWall(t,last,v-1.25,y)
    last=v+1.25
    if(!stair)plate(t*3.295,v,.81,2.45,y-.007)
    for(const s of [-1,1])slab(t*3.136,v+1.245*s,.553,.097,y,2.87,cream)
    B(t*2.854,v,.25,2.57,y+2.82,.821,cream)
    tag(t*2.711,v,y+3.073,2.19,.4,t*Math.PI/2,name,'#30645d','#ffffff')
    M(t*2.676,v,.115,2.42,y+.004,.007,maroon)
   }
   returnWall(t,last,end,y)
   B(t*2.82,(start+end)/2,.342,end-start,y-.43,.27,cream)
  }
  // The full span meets the aisle between the offices. No transverse
  // partition or doorframe here. The tower is on this exact centreline.
  B(0,end-.077,5.92,.167,y+3.42,.23,cream)
  B(0,-34.46,5.91,.138,y+2.78,.85,cream)
  tag(0,-34.384,y+3.073,2.74,.45,0,(k+1)+' 层  ·  中央连廊','#345961','#ffffff')
  for(const [v,txt] of [[-22.4,'←  实验楼      1 号楼  →'],[10.52,'←  3 号楼      2 号楼  →'],[25.28,'↑   4 号楼   ·   临街外廊']]){
   B(0,v,3.14,.094,y+2.722,.533,maroon)
   for(const s of [-1,1])B(s*1.19,v,.034,.039,y+3.25,k===4?H-y-3.24:.41,steel)
   tag(0,v-.052,y+2.987,3.1,.506,Math.PI,txt,'#883c3e','#ffffff')
   tag(0,v+.052,y+2.987,3.1,.506,0,v<0?'←  1 号楼      实验楼  →':v<20?'←  2 号楼      3 号楼  →':'↑   中央连廊','#883c3e','#ffffff')
  }
 }
 for(let t of [-1,1]){
  for(const v of [-33.94,-24.9,-21.49,-15.45,-9.1,-1.6,5.96,12.36,20.84,25.5,31.58,36.83,40.98]){
   // Raise a post over the roadway at the two crossings.
   const b=(v> -10&&v<3||v>25&&v<33)?level(1)-.26:0
   slab(t*2.798,v,.379,.387,b,H-b,cream)
  }
  B(t*2.816,(end+start)/2,.36,end-start,H-.48,.49,cream)
 }
 S(0,(end+start)/2,5.93,end-start,H-.18,H+.36)
 stop('red','红顶连廊 · 二楼','两侧通往三栋教学楼和实验楼，直走到临街长楼',.37,-27.46,level(1),0,{eye:true,tilt:.02})
 stop('red-boards','红顶连廊 · 红榜','沿灰色地砖直行，两侧仍可转入教学楼',0,-13.28,level(1),0,{eye:true,tilt:.015})
 stop('red-south','连廊南端 · 接临街教学楼','沿平廊直走，从两间办公室之间走到大钟下的楼梯',0,19.34,level(1),0,{eye:true,tilt:-.041})
 stop('red-west','连廊 · 进 2 号楼','穿过连廊西侧开口，进入二楼外廊',.51,18.396,level(1),-Math.PI/2,{eye:true,tilt:.031})
 f.finish()
}
