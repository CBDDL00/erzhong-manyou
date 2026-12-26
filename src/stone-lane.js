import * as T from 'three'

// The walk follows the outside of the curved student dining hall. Coordinates
// are in the site frame. The wall uses the two original perimeter segments.
export const stoneWay=[[237.65,244.4],[234.18,245.71],[233.47,248.68],[233.33,251.84],
 [231.62,257.12],[230.64,262.99],[230.68,269.74],[231.97,275.38],[234.43,281.43],
 [236.78,285.02],[240.17,287.21],[244.56,287.4],[250.18,286.84],[256.6,285.05]]
const pi=Math.PI,treeSite=[229.42,252.47],halfWidth=1.51
const blocks=[0x787776,0x817e75,0x797b75,0x8f897d,0x979286,0x7c807c,0x8c8982,0x9e9b91,0x8a8c88]
const paving=[0xb2ada0,0xb8b5aa,0xa09e96,0xbfbcb0,0xacaea8,0xb4b1a8]
const mix=(p,q,t)=>p.map((x,k)=>x+(q[k]-x)*t)
const seg=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1])
const corner1=[230.62,292.49]
export const wallStart=mix([213.49,227.74],corner1,.228)
export const wallEnd=mix(corner1,[268.86,291.06],.746)

export function clearStoneWalk(x,z,margin=0){
 if(z<239||z>292||x<219||x>262)return false
 if(Math.hypot(x-treeSite[0],z-treeSite[1])<3.9+margin)return true
 for(let i=1;i<stoneWay.length;i++){
  const [a,b]=stoneWay[i-1],dx=stoneWay[i][0]-a,dz=stoneWay[i][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  if(Math.hypot(x-a-t*dx,z-b-t*dz)<halfWidth+.48+margin)return true
 }
 return false
}

// One masonry mesh. Each front face has a slightly different setback,
// chipped corners and a dark bevel. Courses break joints independently.
function masonry(draw,random){
 const tint=new T.Color(),verts=[],colors=[],uv=[]
 function face(points,shade,factor=1){
  tint.setHex(shade).multiplyScalar(factor)
  for(let k=2;k<points.length;k++)for(const [x,y,z] of [points[0],points[k-1],points[k]]){
   verts.push(x,y,z);colors.push(tint.r,tint.g,tint.b)
   uv.push((x+.4*y)*.84,(z+.89*y)*.84)
  }
 }
 function panel(P,outline,level,thickness,color){
  const c=outline.reduce((a,p)=>[a[0]+p[0]/outline.length,a[1]+p[1]/outline.length],[0,0])
  const base=outline.map(([x,y])=>P(x,y,level))
  const top=outline.map(([x,y])=>P(x*.96+c[0]*.04,y*.916+c[1]*.084,level+thickness))
  face(top,color)
  for(let i=0;i<outline.length;i++){
   const j=(i+1)%outline.length
   face([base[i],base[j],top[j],top[i]],color,.76+.18*random())
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  // A neutral grain texture, generated offline with a fixed seed.
  const n=256,grain=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){
   const k=203+Math.floor(48*random())-(random()<.08?58:0)
   grain.set([k,k,k,255],i*4)
  }
  const map=new T.DataTexture(grain,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.94,side:T.DoubleSide})
  const mesh=new T.Mesh(g,mat)
  mesh.castShadow=mesh.receiveShadow=true
  draw.details.add(mesh)
 }
 return {panel,face,finish}
}

export function diningLane(draw){
 const {frame,local,add,rooms,level,orbG,ballG,tube,sign}=draw
 let seed=13242
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const pick=list=>list[Math.floor(random()*list.length)]
 const mesh=masonry(draw,random),base=level(...treeSite)
 function retaining(p,q){
  const f=frame(p,q),l=-f.w/2,r=-l
  const h=5.38
  f.B(0,0,f.w+.18,.568,-.05,h+.053,0x4b4e4a)
  f.S(0,0,f.w+.19,.69,0,h+.18)
  const at=(u,y,d)=>{
   const [x,z]=f.P(u,-d)
   return [x,base+y,z]
  }
  let b=.035,row=0
  while(b<h-.01){
   const t=Math.min(h,b+(row%3===1?.473:.37)+.083*random())
   let u=l
   while(u<r-.01){
    const len=(u===l&&row%2)?.41:.64+.56*random()
    const v=r-u-len<.39?r:u+len,k=.009+.009*random()
    const chamfer=()=>.015+.055*random()
    mesh.panel(at,[[u+k,b+chamfer()],[u+chamfer(),b+k],[v-chamfer(),b+k],[v-k,b+chamfer()],
      [v-k,t-chamfer()],[v-chamfer(),t-k],[u+chamfer(),t-k],[u+k,t-chamfer()]],.281,.03+.039*random(),pick(blocks))
    u=v
   }
   b=t;row++
  }
  for(let x=l;x<r;x+=1.52){
   const d=Math.min(1.52,r-x)
   f.B(x+d/2,0,d-.013,.839,h,.215,0xb4b1a3)
   f.B(x+d/2,-.35,d-.015,.274,.018,.201,0x65685e)
  }
  f.B(0,-.017,f.w+.04,.766,h-.108,.134,0x97968b)
  // Planting softens the coping at irregular intervals.
  for(let u=l+.41;u<r-.32;u+=.69+random()){
   if(random()<.49)continue
   const d=.26+1.04*random()
   for(let j=0;j<4;j++){
    const [x,z]=f.P(u+random()*.68,-.425)
    add(orbG,x,h+.13-j*d/3,z,.32-.041*j,.28,.165,pick([0x466237,0x456336,0x537346]),j*1.6)
   }
  }
 }
 retaining(wallStart,corner1);retaining(corner1,wallEnd)
 // Shared mitered edge points avoid seams at the bends of the path.
 const dirs=stoneWay.slice(1).map((q,i)=>{
  const p=stoneWay[i],d=seg(p,q);return [(p[1]-q[1])/d,(q[0]-p[0])/d]
 })
 const side=stoneWay.map((p,i)=>{
  const a=dirs[i-1]||dirs[0],b=dirs[i]||dirs.at(-1),k=1+a[0]*b[0]+a[1]*b[1]
  return [(a[0]+b[0])/k,(a[1]+b[1])/k]
 })
 function pos(i,d){return stoneWay[i].map((v,j)=>v+side[i][j]*d)}
 for(let i=1;i<stoneWay.length;i++){
  const p=stoneWay[i-1],q=stoneWay[i],n=Math.max(1,Math.round(seg(p,q)/.54))
  const at=(t,d,h)=>{
   const [x,z]=mix(pos(i-1,d),pos(i,d),t)
   return [x,base+h,z]
  }
  const span=halfWidth+.112
  draw.poly([pos(i-1,-span),pos(i,-span),pos(i,span),pos(i-1,span)],.038,.04,0x64665f)
  for(let j=0;j<n;j++){
   let v=-halfWidth
   while(v<halfWidth-.01){
    const len=v===-halfWidth&&j%2?.41:.65+.36*random()
    const w=halfWidth-v-len<.34?halfWidth:v+len
    const a=(j+.012)/n,b=(j+.988)/n
    mesh.panel(at,[[a,v+.006],[a,w-.006],[b,w-.006],[b,v+.006]],.078,.014+.004*random(),pick(paving))
    v=w
   }
   for(const t of [-1,1]){
    const a=(j+.01)/n,b=(j+.99)/n,l=t*(halfWidth+.012),r=t*(span-.004)
    mesh.face([at(a,l,.093),at(a,r,.093),at(b,r,.093),at(b,l,.093)],0x84867e)
   }
  }
 }
 mesh.finish()
 const [x,z]=treeSite
 // Tree court and a low stone seat around the flower bed.
 const bed=local(x,z,0)
 tube(x,z,2.16,.018,.056,0xb5b3a5,true)
 tube(x,z,1.95,.04,.392,0x6f7469,true)
 tube(x,z,1.974,.069,.099,0x97978a,true)
 tube(x,z,1.963,.446,.066,0x8d897b,true)
 tube(x,z,1.686,.502,.019,0x594739,true)
 for(let j=0;j<32;j++){
  const a=j*pi/16,co=Math.cos(a),si=Math.sin(a)
  const f=local(x+1.84*co,z+1.84*si,a)
  f.B(0,0,.371,.357,.453,.107,0xd2cebb)
  f.B(.098,0,.069,.347,.18,.24,blocks[j%blocks.length])
  for(let k=0;k<3;k++){
   const b=a+k*.072,r=1.217+.34*random(),dx=x+r*Math.cos(b),dz=z+r*Math.sin(b)
   add(ballG,dx,.645,dz,.242,.177+random()*.15,.192,pick([0x3e6345,0x6e943e,0x617e39,0x4e7740]),b)
   if(random()>.33){
    const tone=pick([0xe3898d,0xefb16c,0xffeec4,0xcd5f72])
    for(let m=0;m<3;m++)add(orbG,dx+.06*Math.cos(m*2.1),.857+random()*.071,dz+.06*Math.sin(m*2.1),.059,.048,.062,tone)
   }
  }
 }
 draw.obstacle(Array.from({length:32},(_,j)=>bed.P(2.02*Math.cos(j*pi/16),2.02*Math.sin(j*pi/16))),.018,.832)
 const stem=new T.CylinderGeometry(.65,1,1,12)
 function branch(a,b,r,col){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u)
  const mid=u.clone().lerp(v,.5)
  const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),'YXZ')
  add(stem,mid.x,mid.y,mid.z,r,d.length(),r,col,-rot.y,rot.x,rot.z)
 }
 branch([x,.441,z],[x-.21,5.4,z+.06],.529,0x64503a)
 for(let j=0;j<10;j++){
  const a=j*2.4,c=Math.cos(a),s=Math.sin(a)
  const root=[x-.14,2.92+(j%5)*.38,z]
  const fork=[x+c*1.84,5.25+.95*random(),z+s*1.84]
  branch([x,.99,z],[x+c*1.17,.54,z+s*1.17],.223,0x574633)
  branch(root,fork,.209,0x614836)
  for(let k of [-1,1]){
   const end=[x+3.6*c-s*k,6.26+2.4*random(),z+3.6*s+c*k]
   branch(fork,end,.126,0x6d523a)
   const [u,h,v]=end
   add(ballG,u,h,v,2.18,1.51+.91*random(),2.13,pick([0x306045,0x3d7152,0x4a7c44,0x386e43]),a)
   for(let m=0;m<4;m++)add(orbG,u+1.41*Math.cos(m*1.6),h-.66+random(),v+1.36*Math.sin(m*1.6),1.09,.926,1.14,pick([0x447347,0x3a6a45,0x36634c,0x508052]),m)
  }
 }
 add(ballG,x,8.45,z,3.76,2.29,3.8,0x497c4d)
 // The sign faces the approach. Its post sits in the right edging, not
 // in the walking line. Keep the user's spelling and case on both faces.
 const board=local(231.91,249.64,.088)
 board.B(0,0,.099,.113,.06,1.86,0x54412f)
 board.B(0,0,.166,.176,.065,.172,0x6f756d)
 board.B(0,0,1.789,.122,1.332,.506,0x925c3b)
 board.S(0,0,1.79,.14,.08,1.84)
 for(const k of [-1,1]){
  board.B(0,k*.066,1.732,.034,1.365,.44,0x204944)
  for(const y of [1.393,1.775])board.B(0,k*.086,1.68,.009,y,.012,0xcebd8b)
  for(const u of [-.832,.832])board.B(u,k*.086,.012,.01,1.394,.39,0xcebd8b)
  const [u,v]=board.P(0,k*.097)
  sign([u,1.592,v],1.552,.338,k<0?pi+.088:.088,'smoking club',null,'#fff2cf')
 }
 const f=rooms.room(232,264)
 f.stop('smoking-club','食堂旁 · 石路入口','右手边是花坛大树和路牌，沿石路向里走到高石墙',2.24,-18.33,.095,-.242,{eye:true,tilt:.057})
 f.stop('stone-wall','食堂背后 · 高石墙','沿弧形食堂后方的小路绕回校道',-1.22,-2.16,.095,-.308,{eye:true,tilt:.051})
 f.zone(34,(u,v,h)=>h<1.94&&clearStoneWalk(u+232,v+264,-.51) ? .095 : undefined,()=> '学生食堂 · 石头路')
 f.finish()
}
