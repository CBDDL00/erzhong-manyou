import * as T from 'three'

// Garments use the profile of the supplied GLB, including its curved arms and
// asymmetric belly. No changes to the animation clips or the skeleton.
const navy='#102440',white='#fcfdff',trim='#f7f9ff'
function fabric(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 draw(c,w,h)
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping
 return new T.MeshStandardMaterial({map,roughness:.84,side:T.DoubleSide})
}
function circle(c,x,y,r,fill){
 c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function shirt(c,w,h){
 c.fillStyle=white;c.fillRect(0,0,w,h)
 // Placket, piping, coloured ring snaps and embroidered circular patch.
 c.translate(w/2,0);c.scale(1,h/512)
 c.fillStyle='#e5ebf2';c.fillRect(-14,0,28,168)
 c.fillStyle=navy;c.fillRect(-16,0,3,169)
 for(let y of [99,149]){
  circle(c,0,y,9,navy);circle(c,0,y,6.6,'#fefefe')
  for(let i of [-1,1])circle(c,2*i,y,1.35,'#7d8b99')
 }
 c.save();c.translate(104,153);c.transform(1.26,-.053,-.118,1,0,0)
 circle(c,0,0,44,'#e2e8ee');circle(c,0,0,42,navy)
 circle(c,0,0,29,'white');circle(c,0,0,27,'#144d8a')
 c.lineCap='round'
 for(let [col,y] of [['#57b686',12],['#ffca45',-3]]){
  c.strokeStyle=col;c.lineWidth=6;c.beginPath();c.moveTo(-20,y-7)
  c.bezierCurveTo(-10,y-13,7,y-8,18,y+7);c.stroke()
 }
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='white'
 c.font='bold 9px "Microsoft YaHei",sans-serif'
 Array.from('珠海市第二中学').forEach((ch,i)=>{
  c.save();c.rotate((i-3)*.382);c.fillText(ch,0,-35);c.restore()
 })
 for(let i=-3;i<=3;i++){c.save();c.rotate(.31*i);circle(c,0,35,i===0?2.3:1.47,'white');c.restore()}
 c.restore()
 c.fillStyle='#c6d1df';c.fillRect(-w/2,499,w,2)
}
export function uniform(model){
 const clothes=[]
 let current
 const get=name=>model.getObjectByName(name)
 const textile=fabric(1536,512,shirt)
 const collar=fabric(256,128,(c,w,h)=>{
  c.fillStyle=navy;c.fillRect(0,0,w,h);c.fillStyle=trim
  for(let j of [92,109])c.fillRect(0,j,w,7)
 })
 const leg=fabric(512,512,(c,w,h)=>{
  c.fillStyle=navy;c.fillRect(0,0,w,h);c.fillStyle=trim
  for(let x of [232,265])c.fillRect(x,0,15,h)
  c.fillStyle='#344761';c.fillRect(0,h-19,w,3)
 })
 const sleeve=fabric(128,512,(c,w,h)=>{
  c.fillStyle=white;c.fillRect(0,0,w,h);c.fillStyle=navy;c.fillRect(0,414,w,81)
 })
 const seat=new T.MeshStandardMaterial({color:navy,roughness:.85,side:T.DoubleSide})
 // A duplicated seam keeps the printed details continuous. Leg cuffs use
 // the source bind transform and per-vertex weights, including at the knee.
 function shell(src,n,lo,hi,mat,kind,style='both'){
  const attr=src.geometry.attributes,pos=attr.position
  const xyz=[],uv=[],bones=[],weights=[],ix=[],stride=n+1
  const side=src.name.endsWith('L')?1:-1
  for(let r=lo;r<=hi;r++){
   let cx=0,cy=0,cz=0,rx=0
   for(let i=r*n;i<(r+1)*n;i++){rx=Math.max(rx,Math.abs(pos.getX(i)));cx+=pos.getX(i)/n;cy+=pos.getY(i)/n;cz+=pos.getZ(i)/n}
   for(let j=0;j<=n;j++){
    let k=r*n+(j+n/2)%n,u=j/n,v=(r-lo)/(hi-lo)
    let x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k)
    const grow=s=>{x=cx+(x-cx)*s;y=cy+(y-cy)*s;z=cz+(z-cz)*s}
    if(kind==='jacket'||kind==='collar'){
     // The source concentrates vertices at the belly colour boundary.
     // Redistribute each cloth ring by arc angle to avoid folded UVs.
     const t=2*Math.PI*(u-.5),d=pos.getZ(r*n),b=pos.getZ(r*n+n/2)
     let rz=(d-b)/2,center=(b+d)*.5
     const flare=1-T.MathUtils.smoothstep(cy,.31,.461)
     const hem=.003*flare*Math.cos(t*10)
     if(cy<.45){
      rx=Math.max(rx,.235-.004*flare);rz=Math.max(rz,.232-.004*flare)
      center=T.MathUtils.lerp(center,.031,flare)
     }
     let extra=.014+hem
     if(kind==='collar'){
      v=T.MathUtils.clamp((cy-.676)/.068,0,1)
      const front=Math.min(1,Math.abs(u-.5)*5.15)
      const tip=Math.max(0,1-Math.abs(front-.47)*2.17)
      const drop=(.006+.046*tip-.004*front)*(1-v)
      y+=.005-drop; extra+=.008+.004*(1-v)+drop*.53
     }else{
      v=(cy-.302)/.428;y-=.011*flare
     }
     x=(rx+extra)*Math.sin(t);z=center+(rz+extra)*Math.cos(t)
    }else if(kind==='seat'){
     grow(1.046)
    }else if(kind==='sleeve'){
     grow(1.09+.15*(1-v))
    }else{
     u=u-.25*side
     grow(1.111+.19*(1-v))
    }
    xyz.push(x,y,z);uv.push(u,v)
    if(src.isSkinnedMesh)for(let i=0;i<4;i++){
     bones.push(attr.skinIndex.getComponent(k,i));weights.push(attr.skinWeight.getComponent(k,i))
    }
    if(j<n&&r<hi){
     const a=(r-lo)*stride+j
     ix.push(a,a+1,a+stride,a+stride,a+1,a+stride+1)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);g.computeVertexNormals()
  const m=src.isSkinnedMesh?new T.SkinnedMesh(g,mat):new T.Mesh(g,mat)
  if(src.isSkinnedMesh){
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
   g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
   m.bind(src.skeleton,src.bindMatrix)
  }
  m.name='ZH2_'+kind+'_'+src.name+'_'+style
  m.frustumCulled=false;src.add(m);clothes.push([m,style])
 }
 const body=get('Silhouette')
 shell(body,160,0,26,seat,'seat')
 shell(body,160,25,103,textile,'jacket')
 shell(body,160,90,104,collar,'collar')
 for(let side of ['L','R']){
  shell(get('Arm'+side),44,23,56,sleeve,'sleeve')
  for(let [style,at] of [['long',25],['short',40]])shell(get('Leg'+side),52,at,68,leg,'leg',style)
 }
 function dress(style){
  current=style
  for(let [obj,key] of clothes)obj.visible=style!=='original'&&(key==='both'||key===style)
 }
 dress('long')
 return {dress,get current(){return current}}
}
