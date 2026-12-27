import {northGrade} from './lower-road'
import * as T from 'three'

// The neighbourhood provides a visual horizon in flight/walk only. Nothing
// here enters the survey, pickable campus, obstacle list or locator map.
export function surroundings(parent){
 const geo=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,1),rock=new T.IcosahedronGeometry(1,0)
 const bins=new Map(), tmp=new T.Object3D(),tint=new T.Color()
 let seed=4828
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const choose=arr=>arr[Math.floor(rand()*arr.length)]
 const add=(g,x,y,z,w,h,d,c,a=0,r=0)=>{
  tmp.position.set(x,y+(x>165&&z<152?northGrade(x,z):0),z);tmp.scale.set(w,h,d);tmp.rotation.set(0,-a,r,'YXZ');tmp.updateMatrix()
  const key=g.id+'_'+Math.floor(x/120)+'_'+Math.floor(z/120)
  if(!bins.has(key))bins.set(key,{g,it:[]})
  bins.get(key).it.push([tmp.matrix.clone(),c])
 }
 const b=(x,z,w,d,y,h,col,a)=>add(geo,x,y+h*.5,z,w,h,d,col,a)
 function local(x,z,a){
  let co=Math.cos(a),si=Math.sin(a)
  return (u,v,w,d,y,h,c)=>b(x+u*co-v*si,z+u*si+v*co,w,d,y,h,c,a)
 }
 const tree=(x,z,h)=>{
  b(x,z,.39,.39,-.56,h*.8,0x605649)
  add(sphere,x,h*.74,z,h*.44,h*.41,h*.412,choose([0x3c674f,0x436d54,0x537653,0x3b6151,0x578461]),rand()*6)
  add(rock,x+.89,h*.97,z,h*.35,h*.31,h*.335,choose([0x437357,0x4c7952,0x517e49]),rand()*5)
 }
 // Southern ridge behind the dorms. Fade towards the low ground at
 // both ends and avoid steep faces cutting through the edge of the site.
 const hill=(x,z)=>{
  const bump=(u,v,w,d)=>Math.exp(-(((x-u)/w)**2+((z-v)/d)**2))
  const foot=281+6*Math.cos((x-258)*.023)
  const ramp=Math.min(1,Math.max(0,(z-foot)/49))
  return -.78+ramp*(68*bump(358,354,78,64)+61*bump(214,418,98,101)+44*bump(470,398,92,82))*(1+.069*Math.sin(x*.13+z*.097)+.037*Math.cos(x*.25))
 }
 const land=new T.PlaneGeometry(497,275,149,86)
 land.rotateX(-Math.PI/2);land.translate(303,0,419)
 const pos=land.attributes.position
 const colors=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=hill(x,z)
  pos.setY(i,y+Math.min(1,Math.max(0,y/9))*(rand()-.4)*3.8)
  colors.push(...new T.Color(choose([0x366349,0x4a7450,0x365844,0x2d5a3c,0x49794b])).toArray())
 }
 land.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 land.computeVertexNormals()
 parent.add(new T.Mesh(land,new T.MeshLambertMaterial({vertexColors:true,flatShading:true})))
 for(let i=0;i<3700;i++){
  const x=98+rand()*406,z=292+rand()*187,y=hill(x,z)
  const r=(z<335?1.48:2.66)+rand()*3.34
  if(y<.96)continue
  const exposed=z<373&&Math.cos(x*.108+z*.035)>.963&&y>18
  add(rock,x,y+.41,z,r*(exposed?1.39:1.18),r*(.86+rand()*.45),r*.99,exposed?choose([0x728278,0x596f60]):choose([0x3b6b54,0x427759,0x3c6651,0x32604d,0x4a794f,0x35694a]),rand()*6)
 }
 // The open steel structure on the ridge, seen between the two dorms
 // from the dining lane. Its silhouette and scale are estimated from the photo.
 {
  const x=338.55,z=354,y=hill(x,z),steel=0x75818a
  function girder(p,q,w,col=steel){
   const [i,j,k]=p,[u,v,h]=q
   const a=Math.atan2(v-j,u-i),pitch=Math.atan2(h-k,Math.hypot(v-j,u-i))
   add(geo,x+(i+u)/2,y+(k+h)/2,z+(j+v)/2,Math.hypot(u-i,v-j,h-k)+.05,w,w,col,a,pitch)
  }
  const ring=(h,r)=>[[-r,-r,h],[r,-r,h],[r,r,h],[-r,r,h]]
  for(const [h1,w1,h2,w2] of [[-5,7.8,7,5.6],[7,5.6,15,4.42],[15,4.42,22,3.39],[22,3.39,28,2.47],[28,2.47,34,1.12],[34,1.12,39,.81]]){
   const bottom=ring(h1,w1),top=ring(h2,w2)
   for(let i=0;i<4;i++){
    const j=(i+1)%4
    girder(bottom[i],top[i],.27)
    girder(top[i],top[j],.209)
    girder(bottom[i],top[j],.166)
    girder(bottom[j],top[i],.166)
   }
  }
  for(const [h,r] of [[7,6.7],[28,3.26],[39,1.86]])b(x,z,2*r,2*r,y+h,.44,0x646e75,.02)
  for(let i=0;i<4;i++)b(x,z,.72-i*.138,.72-i*.138,y+39.1+i*3.53,3.55,steel)
 }
 // Desaturated city blocks are estimates only. Keep the road and planting
 // between the roofs and the campus, especially along the track perimeter.
 function block(x,z,w,d,n,a){
  w*=.81+rand()*.22;d*=.84+rand()*.22
  let B=local(x,z,a+rand()*.084-.04),H=n*3.03,col=choose([0xcbd0d1,0xe4dfd6,0xd1d8d9,0xd5d0c4,0xbfcbd0])
  B(0,0,w,d,-.63,H,col)
  B(0,0,w+.27,d+.33,H-.63,.33,0xe8e6e1)
  B(0,0,w-.64,d-.61,H-.3,.13,choose([0x8b969b,0x9b9086,0x727f87,0xa7a59c]))
  if(rand()<.68)B((rand()-.5)*w*.57,-d*.24,w*.25,d*.28,H-.24,1.39,col)
  if(rand()<.36)for(let i=-1;i<=1;i++)B(w*.11+i*1.82,d*.19,1.56,3.26,H-.21,.37,0x526578)
  for(let s of [-1,1]){
   for(let k=0;k<n;k++){
    B(0,s*d/2,w*.87,.126,.52+k*3.03,1.32,0x70808b)
    B(s*w/2,0,.146,d*.59,.66+k*3.03,1.21,0x7a8990)
   }
   for(let t=-.39;t<.46;t+=.172)B(t*w,s*d/2,.76,.37,0,H-.51,col)
   B(s*w/2,0,.35,d*.18,0,H-.61,col)
  }
 }
 const road=0x848d92
 b(203,2,444,14,-.57,.16,road,-.071)
 // Align the exterior road return with the surveyed north approach.
 const turn=local(143,25.1,-.423)
 turn(0,0,9.31,48,-.54,.245,0x707780)
 for(let s of [-1,1]){
  turn(s*4.26,0,.126,44.95,-.292,.022,0xc9ccc2)
  turn(s*5.7,0,2.11,44.95,-.38,.16,0xb1b8b5)
 }
 for(let i=-3;i<4;i++)turn(0,5.36*i,.164,2.76,-.29,.023,0xf1d289)
 for(let j=-5;j<=5;j++)turn(.748*j,-11,.41,3.02,-.27,.024,0xdcdeda)
 b(366,91,10.8,47,-.568,.176,road,.144)
 b(381,95,66,10,-.572,.113,road,.133)
 b(454,28,86,12,-.569,.164,road,.016)
 b(175,213,81,8.5,-.55,.24,road,.013)
 b(214,238,6.21,61,-.56,.22,road,-.245)
 b(281,278,87,5.58,-.578,.096,road,.06)
 b(51,37,83,7.3,-.577,.145,road,-.39)
 for(let j=0;j<37;j++){
  let x=16+j*10.52
  if(Math.abs(x-135)<9)continue
  b(x,2-(x-203)*.071,4.93,.19,-.397,.014,0xcaceb8,-.071)
  if(j%5!==0)tree(x,10.9-(x-203)*.071,6+rand()*5.71)
 }
 for(let i=0;i<17;i++)tree(15+6.89*i,47.8-1.914*i,8+rand()*4.15)
 for(let i=0;i<15;i++)tree(247+i*7.01,37.5+i*.576,6+rand()*5.11)
 for(let i=0;i<7;i++)tree(165+9.4*i,20.89,8+rand()*3.34)
 for(let i=0;i<9;i++)tree(116+6.13*i,277+rand()*3,9+rand()*6.28)
 b(9.2,142,11,240,-.57,.16,road,.019)
 b(417,130,9.28,217,-.57,.16,road,-.091)
 for(let j=0;j<11;j++){
  block(-7.6,41+19.22*j,14,15,4+Math.floor(rand()*4),.018)
  block(-32,31+21.7*j,19.2,17.9,5+Math.floor(rand()*6),.045)
   if(j<7)block(443,53+21.04*j,19.9,17.2,4+Math.floor(rand()*3),-.103)
 }
 for(let j=0;j<19;j++){
  block(-23+25.75*j,-27+.086*j,21.62,16,4+Math.floor(rand()*6),-.03)
  block(-35+26.75*j,-67,20,17,9+Math.floor(rand()*8),-.03)
 }
 // The low residential skyline seen beyond the south curve. Its broken
 // parapets, balconies and stair landings sit outside the playable site.
 function homes(x,z,a,n,col,stair){
  const B=local(x,z,a),height=n*3.04
  B(0,0,16.84,11.24,-.63,height+.63,col)
  B(0,0,17.13,11.53,height,.17,0xd9d9d0)
  B(0,0,16.45,10.84,height+.17,.12,0x898c83)
  B(-4.96,2.06,4.26,4.11,height+.23,1.35,col)
  B(-4.96,2.06,4.51,4.35,height+1.54,.161,0xecece2)
  B(5.7,-2.01,2,1,height+.25,1.02,0x949fa0)
  for(let j=-2;j<=2;j++){
   const u=j*3.26
   if(j%2)B(u+1.53,-5.87,.34,1.07,.04,height+.49,0xd9dcd6)
   for(let k=0;k<n;k++){
    const base=k*3.04
    B(u,-5.666,2.22,.17,base+.73,1.68,0x525f66)
    for(let s of [-1,1])B(u+s*.375,-5.79,.061,.088,base+.72,1.71,0xb0b7b0)
    B(u,-5.79,2.31,.12,base+1.98,.072,0xd6d7ca)
    B(u,-5.78,2.41,.34,base+.63,.124,0xe6e6d8)
    if(j===0||j===2){
     B(u,-6.01,2.96,1.13,base,.145,0xe4e5dc)
     B(u,-6.49,2.97,.129,base+.069,.77,k%3===1?0xc0c6bd:0xd0d0c2)
     B(u,-6.52,2.98,.117,base+.95,.071,0x586a63)
     if((n+k+j)%3)B(u,-6.02,2.87,1.12,base+2.63,.095,0x62857d)
    }else if((k+j)%3){
     B(u+.89,-5.97,.86,.59,base+.28,.56,0xc7cbc8)
     B(u+.96,-6.28,.49,.034,base+.367,.39,0x858b87)
    }
   }
  }
  if(!stair)return
  B(-7,-6.32,.323,2.63,0,height+.44,0xe8e9dd)
  B(-2.61,-6.32,.311,2.63,0,height+.44,0xe8e9dd)
  for(let k=0;k<n;k++){
   const y=k*3.04
   B(-4.86,-5.93,3.96,.142,y+.05,2.98,0x747872)
   B(-4.8,-6.92,4.61,2.15,y,.235,0xf2f1e9)
   B(-6.33,-7.94,1.45,.21,y+1.52,.76,0xe4e6dc)
   B(-3.27,-7.94,1.45,.21,y,.76,0xe4e6dc)
   const u=-4.81,v=-7.94
   add(geo,x+u*Math.cos(a)-v*Math.sin(a),y+1.126,z+u*Math.sin(a)+v*Math.cos(a),2.91,.71,.215,0xebebe4,a,-.646)
  }
 }
 block(32,263,14,12,4,-.08)
 homes(52.2,255.8,.119,5,0xdedfd7,true)
 homes(70.4,258.1,.119,5,0xc7d1cb,false)
 homes(88.8,257.36,-.156,5,0xd5d9d2,false)
 homes(108.32,253.8,-.21,4,0xc4b3a0,false)
 homes(128.84,232.58,-.88,4,0xd8dbd0,false)
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  if(!i&&j<2)continue
  block(125+17*i,228+j*18,14,13,2+Math.floor(rand()*3),j*.067)
 }
 // The rear of Houde meets the forest. Vary the scale of the old roofs
 // far beyond the gaps between wings, not the footprint of the dormitories.
 block(281,295,13,10,3,.04);block(297,300,12,11,2,.108)
 for(const [x,z,w,d,h,a] of [[422,198,13,9,3,.27],[424,213,16,12,5,.07],[418,228,11,9,3,-.31],[430,234,11,11,6,.198],[422,247,14,11,4,.193],[435,254,12,14,3,.179]]){
  block(x,z,w,d,h,a)
  let B=local(x,z,a)
  for(let k=-1;k<=1;k++){
   B(k*2.24,1,1.48,2.07,h*3.03-.26,.64,0x92999a)
   B(k*2.24,1,1.56,2.16,h*3.03+.38,.09,0xd4d8d6)
  }
 }
 for(let j=0;j<97;j++){
  const x=315+rand()*116,z=266+Math.min(14,(x-315)*.19)+rand()*18
  tree(x,z,7+rand()*11)
 }
 for(let j=0;j<54;j++)tree(408+rand()*8.5,202+rand()*67,6+rand()*6)
 // A few outcrops break the broadleaf canopy beyond the last dormitory.
 for(let j=0;j<283;j++){
  const x=306+rand()*127,z=285+rand()*58
  if(Math.hypot((x-382)/1.7,z-315)<8.8)continue
  const y=hill(x,z)+1.7+rand()*4.16,r=2.9+rand()*3.9
  add(sphere,x,y,z,r,r*.95,r*1.08,choose([0x305e42,0x27513d,0x436b4a,0x385f3f,0x355a4a]),rand()*6)
 }
 for(let j=0;j<6;j++){
  const x=375+3*j,z=314+2.7*Math.sin(j)
  add(rock,x,hill(x,z)+3.2,z,3.72,4.73,9.45,choose([0x707974,0x868981,0x69726c]),-.43,.33)
 }
 for(let i=0;i<5;i++)block(233+i*29,26,22,14,4+Math.floor(rand()*3),.077)
 for(let i=0;i<4;i++)block(349+i*17,56,13,18,3+Math.floor(rand()*4),.1)
 block(179,43,18,14,4,.15);block(201,35,13,12,3,-.38)
 for(let i=0;i<27;i++)tree(18.76,48+i*6.78,8+rand()*6)
 for(let i=0;i<16;i++)tree(28+i*5.45,240+9.4*Math.sin(i/15*Math.PI),9+rand()*4)
 for(let i=0;i<14;i++)tree(127+5.21*i,216+rand()*2,8+rand()*3.6)
 for(let i=0;i<22;i++)tree(275+6.47*i,281+rand()*2.2,9+rand()*3.9)
 for(let i=0;i<21;i++)tree(241+i*5.61,85+i*.69+rand()*1.68,8.14+rand()*5.61)
 for(let i=0;i<17;i++)tree(399+i*.84,112+6.21*i,8.09+rand()*4.37)
 // The secondary play surface north of Lishen Road in 02 00:01. It
 // lies outside the imported boundary. There is no new gate here.
 let B=local(293.6,64.27,.124)
 B(0,0,78.6,39.52,-.56,.21,0x99555a)
 B(0,0,70.7,31.07,-.35,.029,0x488575)
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   B(0,s*(16.02+j*.96),77.29,.073,-.307,.018,0xdcbcb1)
   B(s*(35.59+j*.93),0,.083,31.24,-.307,.018,0xdcbcb1)
  }
  B(0,s*14.65,68.19,.132,-.311,.014,0xe0e4d8)
  B(s*34.08,0,.133,29.3,-.311,.014,0xe0e4d8)
  for(let t of [-1,1])B(s*27.26,t*11.72,4.16,5.03,-.31,.02,0x94444a)
  for(let t of [-1,1])B(s*(27.26+t*6.65),0,.121,29.26,-.31,.024,0xe2e1dd)
 }
 // End and centre circles on the neighbour's play surface.
 for(let u of [-27.26,0,27.26]){
  const r=u===0?2.86:1.37
  for(let i=0;i<24;i++){
   const t=i*Math.PI/12,a=.124
   let sx=u+r*Math.cos(t),sz=r*Math.sin(t)
   b(293.6+Math.cos(a)*sx-Math.sin(a)*sz,64.27+Math.sin(a)*sx+Math.cos(a)*sz,.118,r*.274,-.296,.023,0xe1e6e1,a+t)
  }
  B(u,0,u===0?.114:13.3,u===0?29.3:.114,-.298,.024,0xe2e5e0)
 }
 b(239,59,16.51,18.91,-.61,13.59,0xd1d2d0,.113)
 b(239,59,16.21,18.58,12.98,.37,0x93989c,.113)
 let facade=local(239,59,.113)
 for(let j=0;j<4;j++)for(let k=-2;k<=2;k++)facade(-8.24,k*3.06,.21,2.13,1.23+j*3.1,1.29,0x556679)
 let panel=local(239,59,.113)
 for(let i=0;i<3;i++)for(let j=0;j<5;j++)panel(i*4.92-4.92,j*3.36-6.72,4.42,3.05,13.45,.16,0x3f5974)
 // A narrow neighbourhood lane and the trees outside the inset campus fence.
 b(213.8,210.5,4.1,31,-.57,.12,0x505a61,-.09)
 for(const [x,z,h] of [[204,194,10],[209,195,12],[214,195,9],[204,199,12.5],
  [209,202,11],[205,206,10],[210,209,12.4],[216,201,8.5],[208,216,11],
  [216,211,9],[212,221,10.6],[201,211,8.3]])tree(x,z,h)
 // Western skyline framed by 518. Only the apparent heights and bearings
 // relative to the observatory are known. Keep these outside the survey.
 block(-95,101,21,18,23,.14)
 block(-81,120,17,21,17,.14)
 {
  const house=local(-72,76,.14),roof=0x465464,wall=0xcac6b9
  house(0,0,16,27,-.6,72,wall)
  house(0,0,16.4,26.8,71.4,3.1,roof)
  house(2,0,14,8.5,0,77.2,wall)
  for(let i=0;i<5;i++)house(2,0,14-i*1.4,9-i,77.2+i,1.02,roof)
  for(let i=0;i<24;i++)for(let j=-3;j<=3;j++)
   house(Math.abs(j)<=1?9:8,j*3.85,.24,1.86,2+3*i,1.68,0x586777)
  const tower=local(-68,18,.14),edge=0x536778
  tower(0,0,13,12,-.6,79,0x638194)
  for(const s of [-1,1])tower(0,s*5.76,13.4,.85,0,81.5,edge)
  tower(0,0,13.4,12.4,80.23,1.27,edge)
  for(const h of [24,49,74,78])tower(0,0,13.17,11.8,h,.71,edge)
 }
 const material=new T.MeshLambertMaterial({flatShading:true})
 for(const {g,it} of bins.values()){
  let mesh=new T.InstancedMesh(g,material,it.length)
  it.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,tint.setHex(c))})
  parent.add(mesh)
 }
}
