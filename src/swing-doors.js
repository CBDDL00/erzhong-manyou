import * as T from 'three'

// Centre and hinge line in the room frame. Both faces have handles.
// Gate and leaves are one linked collision opening, including on approach
// from the far side. Reset when changing to the aerial view.
export function doubleDoor(draw,f,u,v,angle,width,height,wood=false){
 const [x,z]=f.P(u,v),a=f.a+angle,base=f.base+.101
 const g=draw.local(x,z,a),half=width/2
 const frame=wood?0x523021:0x283d43,metal=wood?0xe0b466:0xb7c4c5
 const pair=[],unit=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({roughness:.55,metalness:wood?.06:.36})
 const collision=g.S(0,0,width,.105,.089,height+.13)
 for(const side of [-1,1]){
  g.B(side*half,0,.133,.235,.071,height+.128,frame)
  const parts=[]
  function put(t,y,w,h,d,col,b=0){
   const matrix=new T.Matrix4().makeScale(w,h,d)
   matrix.setPosition(-side*t,y,b)
   parts.push({matrix,col})
  }
  if(wood){
   put(half/2,height/2,half-.019,height-.028,.099,0x874424)
   for(let j=0;j<10;j++)put((j+.5)*half/10,height/2,.097*half,height-.12,.105,[0x874624,0x8a4928,0x844328][j%3])
   for(const y of [.2,height-.2,.87])put(half/2,y,half-.08,.087,.157,0x643219)
   for(const t of [.104,half-.098])put(t,height/2,.094,height-.149,.153,0x613221)
   for(const y of [.51,1.73]){
    const hh=y<1?.47:1.44
    put(half/2,y,half-.367,hh,.138,0xaf7546)
    put(half/2,y,half-.412,hh-.05,.144,0x773e22)
   }
   put(half/2,.066,half-.07,.089,.121,metal)
  }else{
   for(const t of [.052,half-.053])put(t,height/2,.078,height,.088,frame)
   for(const y of [.08,.55,1.11,height-.11])put(half/2,y,half-.035,.074,.083,frame)
   put(half/2,.31,half-.103,.425,.048,0x465861)
   for(let j=1;j<8;j++)put(half*j/8,height/2,.025,height-.18,.034,frame)
  }
  for(const s of [-1,1]){
   put(half-.16,1.16,.048,.516,.037,metal,.139*s)
   for(const y of [.962,1.36])put(half-.16,y,.044,.057,.109,metal,.091*s)
  }
  const leaf=new T.InstancedMesh(unit,mat,parts.length)
  parts.forEach(({matrix,col},i)=>{leaf.setMatrixAt(i,matrix);leaf.setColorAt(i,new T.Color(col))})
  const pos=g.P(side*half,0)
  leaf.name=(wood?'礼堂木门':'钟楼铁门')+(side===1?'右扇':'左扇')
  leaf.position.set(pos[0],base,pos[1]);leaf.rotation.y=-a
  leaf.castShadow=true;leaf.receiveShadow=true
  pair.push([leaf,side]);draw.details.add(leaf)
 }
 g.B(0,0,width+.21,.25,height+.1,.148,frame)
 let opened=0
 draw.onWalk((p,dt)=>{
  const d=p?Math.hypot(p.x-x,p.z-z):Infinity,near=p&&Math.abs(p.y-base)<1.46&&d<(opened?3.45:2.86)
  opened=d>7?0:near&&d<1.45?1:T.MathUtils.clamp(opened+dt*(near?3.6:-2.7),0,1)
  const swing=opened*opened*(3-2*opened)*Math.PI*.496
  for(const [leaf,side] of pair)leaf.rotation.y=-a+side*swing
  collision.open=opened>.55
 })
}
