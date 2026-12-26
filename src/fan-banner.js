import * as T from 'three'

// Individual fan print attached to the sill of the men's residence.
export function fanBanner(draw,spine,u){
 const f=draw.rooms.room(spine.x,spine.z,spine.a)
 const cv=document.createElement('canvas')
 cv.width=768;cv.height=1024
 const g=cv.getContext('2d')
 function shape(col,pts){
  g.fillStyle=col;g.beginPath()
  for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
  g.closePath();g.fill('evenodd')
 }
 function text(s,y,size,col='#fff',type='Arial'){
  g.font='900 '+size+'px '+type+', "Microsoft YaHei", sans-serif'
  g.textAlign='center';g.fillStyle=col;g.fillText(s,384,y)
 }
 const gold='#ffda83',black='#090e1a'
 const sky=g.createLinearGradient(0,0,700,1024)
 sky.addColorStop(0,'#091221');sky.addColorStop(.53,'#16397a');sky.addColorStop(1,'#040b19')
 g.fillStyle=sky;g.fillRect(0,0,768,1024)
 for(let i=-1;i<7;i++){
  const t=i*226
  shape('#317bd5',[0,t,182,t-153,0,t+63])
  shape('#469fe0',[768,t,550,t+274,768,t+82])
 }
 g.strokeStyle=gold;g.lineWidth=6;g.strokeRect(20,20,728,984)
 text('英 雄 联 盟  全 球 总 决 赛',99,49)
 text('2021',281,202,gold,'Impact')
 // Monochrome EDG badge. Letter outlines keep their shape on any OS.
 for(const [r,h,c] of [[302,192,'#e3ebf2'],[291,180,black],[276,167,'#fff'],[270,161,black]]){
  g.beginPath();g.ellipse(384,501,r,h,0,0,Math.PI*2);g.fillStyle=c;g.fill()
 }
 text('E D W A R D',396,39)
 shape('#fff',[54,411,714,411,666,586,12,586])
 shape(black,[64,421,699,421,658,576,28,576])
 g.save();g.translate(103,437);g.transform(1,0,-.24,1,0,0)
 const ink='#fafafa'
 shape(ink,[0,0,170,0,154,32,46,32,46,45,150,45,134,76,46,76,46,91,164,91,148,123,0,123])
 shape(ink,[183,0,315,0,350,33,350,90,316,123,183,123,183,0,230,32,230,91,293,91,304,81,304,42,293,32,230,32,183,0])
 shape(ink,[395,0,541,0,522,32,420,32,411,42,411,82,420,91,485,91,485,75,446,75,462,47,532,47,532,123,394,123,364,93,364,30])
 g.restore()
 text('G A M I N G',634,39)
 text('EDG  vs  DK',767,65)
 text('EDG 加油！',902,109,gold)
 text('W O R L D S    /    F I N A L',966,31)
 const tex=new T.CanvasTexture(cv)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const geo=new T.PlaneGeometry(1.66,2.21,30,12),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),v=.5-p.getY(i)/2.21
  p.setZ(i,.04*(v+.11)*Math.sin(13*x)+.065*Math.sin(v*Math.PI))
  p.setY(i,p.getY(i)-.027*v*Math.cos(5*x))
 }
 geo.computeVertexNormals()
 const cloth=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 const top=14.05,[x,z]=f.P(u,2.253)
 cloth.rotation.y=-f.a;cloth.position.set(x,f.base+top-1.105,z)
 cloth.name='EDG 2021';draw.details.add(cloth)
 f.B(u,2.067,2.02,.41,top,.121,0xdfdfdb)
 f.B(u,2.264,1.81,.044,top-.035,.045,0x344954)
 for(const t of [-1,1])f.B(u+t*.724,2.259,.083,.09,top-.082,.223,0x85969b)
 f.stop('edg','厚德楼 · 2021 应援窗台','抬头看男生宿舍窗台上的 EDG 总决赛海报',u+1.59,10.2,4.74-f.base,Math.PI+.198,{eye:true,tilt:-Math.atan2(f.base+top-7.5,8.12)})
}
