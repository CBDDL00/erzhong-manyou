import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {parts,texture} from './room518-mesh'

const sides=[-1,1],paint=0xe8e6df,steel=0xa3afb1,chrome=0xd5dddf,iron=0x616c71,
 frame=0x384146,dark=0x212832,white=0xfffef6,blue=0x4279a5,pi=Math.PI

function floorTiles(ctx,w,h){
 ctx.fillStyle='#eae8e0';ctx.fillRect(0,0,w,h)
 // Grout and soft contact shade underneath the beds and cupboards.
 for(let i=0;i<10;i++){
  ctx.fillStyle='#c8c5bf';ctx.fillRect(0,i*h/10,w,1.4)
  ctx.fillRect(i*w/6,0,1.4,h)
 }
 const glow=ctx.createRadialGradient(w*.46,0,0,w*.46,0,h*.56)
 glow.addColorStop(0,'#fffef8');glow.addColorStop(1,'rgba(235,240,249,0)')
 ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
 for(const s of sides){
  ctx.save()
  if(s<0){ctx.translate(w,0);ctx.scale(-1,1)}
  const shade=ctx.createLinearGradient(0,0,w*.35,0)
  for(const [p,a] of [[0,.62],[.6,.49],[.78,.17],[1,0]])shade.addColorStop(p,'rgba(40,39,38,'+a+')')
  ctx.fillStyle=shade;ctx.fillRect(0,0,w*.35,h*.751)
  ctx.scale(.62,1);ctx.fillRect(0,h*.751,w*.35,h*.249)
  ctx.restore()
 }
}
function brushed(ctx,w,h){
 const g=ctx.createLinearGradient(0,0,w,h*.09)
 for(const [u,c] of [[0,'#99a3a8'],[.25,'#e2e5dd'],[.54,'#a8afb1'],[.76,'#cdd3d1'],[1,'#989fa0']])g.addColorStop(u,c)
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 for(let i=0;i<h;i++){
  ctx.fillStyle='rgba(44,57,69,'+(.035+.03*Math.sin(i*9.71))+')'
  ctx.fillRect(0,i,w,1)
 }
}
function quilt(ctx,w,h){
 const swatches=['#2f5081','#729dc4','#ecebdd','#1a325e','#86b04b','#a5c8d5']
 const blocks=[[2,1,3,5],[0,4,2,0],[3,5,1,2],[1,0,3,4],[5,2,0,3],[3,4,2,1],[0,1,5,2],[2,0,3,1]]
 blocks.forEach((row,j)=>row.forEach((c,i)=>{
  ctx.fillStyle=swatches[c]
  ctx.fillRect(i*w/4,j*h/8,w/4,h/8)
 }))
 for(let i=0;i<4;i++){
  ctx.fillStyle=i%2?'#fbefbe':'#b1c955'
  ctx.fillRect(w*(i+.14)/4,0,2,h);ctx.fillRect(0,h*(i+.08)/4,w,2)
  ctx.fillStyle='#374466';ctx.fillRect(w*(i+.22)/4,0,1,h)
 }
 for(let k=0;k<w;k+=2){
  ctx.fillStyle='rgba(7,19,46,'+(.036+.023*Math.sin(k*.27))+')'
  ctx.fillRect(k,0,1,h)
 }
}
function metalDoor(leaf,width){
 const {box,rod,glass,flush}=parts(leaf)
 const metal=texture(256,256,brushed),m=width/2
 // The inspection window goes through the leaf. The transom belongs to
 // the fixed frame, so it stays above the doorway throughout the swing.
 for(const [y,h] of [[.016,1.25],[1.59,.55]])box(m,0,width-.017,.045,y,h,white,metal)
 for(const s of sides){
  box(m+s*.385,0,.393,.045,1.265,.326,white,metal)
  box(m+s*(m-.018),0,.032,.063,.016,2.124,steel)
  box(m+s*.19,0,.031,.074,1.246,.366,iron)
  box(m+s*.165,0,.018,.081,1.26,.34,chrome)
  box(width-.109,.032*s,.128,.034,.91,.155,iron)
  rod([width-.11,.04*s,1],[width-.11,.093*s,1],.028,chrome)
  rod([width-.11,.093*s,1],[width-.248,.093*s,1],.018,steel)
 }
 for(const y of [1.25,1.592])box(m,0,.406,.078,y,.029,steel)
 glass(m,0,.35,.008,1.27,.31)
 for(const y of [.032,.918,1.223,2.106])box(m,0,width-.025,.061,y,.033,iron)
 for(const y of [.16,1.02,1.91])rod([.003,0,y],[.003,0,y+.112],.022,iron)
 flush()
}
function entry(p,{door}){
 const {box,soft,rod,line,glass}=p
 for(const s of sides){
  box(s*.613,0,.062,.245,0,2.61,iron)
  box(s*.604,0,.045,.253,0,2.61,chrome)
  box(s*.305,0,.014,.034,2.18,.383,steel)
 }
 for(const y of [2.136,2.554])box(0,0,1.235,.244,y,.047,steel)
 glass(0,0,door,.012,2.18,.38)
 box(0,.022,door,.215,.007,.012,steel)
 // Small phone shelf on the left of the entrance, with line, cradle
 // and separate receiver. The cord loops below the shelf.
 box(-1.08,.237,.48,.306,.938,.038,0xd1ad82)
 for(const x of [-1.25,-.91])line([[x,.133,.76],[x,.133,.93],[x,.34,.93],[x,.133,.76]],.012,iron)
 box(-1.32,.12,.03,.03,1.08,2.31,paint)
 box(-1.32,.135,.097,.048,1.061,.096,white)
 soft(-1.07,.24,.256,.193,.98,.053,0x22292a)
 box(-1.045,.194,.11,.045,1.033,.006,0x83a19a)
 for(let i=-1;i<2;i++)for(let j=0;j<4;j++)
  box(-1.045+.031*i,.236+.024*j,.022,.015,1.033,.007,j===3&&!i?0xc95e48:0xbcc1bd)
 soft(-1.161,.24,.054,.22,1.057,.039,dark)
 for(const d of [.154,.326])soft(-1.161,d,.065,.056,1.03,.052,frame)
 line([[-1.32,.16,1.1],[-1.27,.197,.99],[-1.1,.195,.985]],.004,dark)
 const cord=[]
 for(let i=0;i<=48;i++){
  const t=i/48
  cord.push([-1.16+.105*t+.006*Math.cos(i*2),.35+.093*Math.sin(t*pi)+.006*Math.sin(i*2),1.06-.439*Math.sin(t*pi)-.055*t])
 }
 line(cord,.004,dark)
 // Dark cases kept in the corner clear of the leaf.
 for(const [x,w,h] of [[-1.72,.188,.63],[-1.497,.199,.56]]){
  soft(x,.361,w,.378,.045,h,frame)
  for(const i of [-1,0,1])box(x+i*.045,.553,.018,.008,.1,h-.12,dark)
  rod([x,.3,h+.06],[x,.44,h+.06],.016,dark)
  for(const d of [.21,.5])rod([x-.07,d,.044],[x+.07,d,.044],.043,dark)
 }
}
function lockers({box,soft,rod},s){
 const x=1.66*s
 box(x,1.06,.565,.94,0,2.13,0x999f9d)
 box(x,1.06,.606,.966,2.116,.036,paint)
 for(const i of sides)for(const j of [0,1]){
  const d=1.06+i*.232,y=.06+1.023*j
  box(1.365*s,d,.035,.454,y,1.012,0xe2e2d7)
  box(1.343*s,d-i*.169,.017,.051,y+.429,.124,iron)
  box(1.331*s,d-i*.153,.015,.018,y+.432,.122,chrome)
  rod([1.326*s,d-i*.17,y+.62],[1.355*s,d-i*.17,y+.62],.022,steel)
  for(let k=-2;k<=2;k++)for(const t of sides){
   const dd=d+k*.055,yy=y+.501+t*(.18-.05*Math.abs(k))
   rod([1.344*s,dd,yy],[1.352*s,dd,yy],.007,frame)
  }
  for(const b of [.12,.84])box(1.337*s,d+i*.212,.019,.029,y+b,.087,steel)
 }
 soft(x,1.06,.49,.66,2.15,.184,s===1?0x2c5797:0xb7494c)
 soft(x,1.03,.5,.37,2.307,.09,s===1?0x6a839b:0xe5dad0)
}

function bunks(p,plan,s,fabric){
 const {box,soft,rod,line,oval}=p
 const {beds,length,edge,ladder,first,tread,steps,rise}=plan
 const x=s*1.47,rail=s*edge,ivory=0xdddcd1,top=rise*steps
 for(const [index,d] of beds.entries()){
  const end=index?1:-1
  for(const t of sides){
   const z=d+t*(length/2-.024)
   for(const a of [rail,1.929*s]){
    box(a,z,.046,.046,.012,1.819,ivory)
    box(a,z,.057,.059,.009,.058,iron)
    box(a,z,.06,.056,1.815,.046,0xb9bab0)
   }
   // Slender mosquito-net hoops and low end rails.
   line([[rail,z,1.85],[rail,z,2.717],[s*1.019,z,2.766],[s*1.07,z,2.785],[s*1.86,z,2.785],[1.93*s,z,2.728],[1.93*s,z,1.85]],.012,steel)
   rod([rail,z,.646],[1.93*s,z,.646],.018,ivory)
   if(t===end)rod([rail,z,1.81],[1.93*s,z,1.81],.019,ivory)
  }
  // Shoe shelves and twin powder-blue drawers under the lower bunk.
  box(x,d,.84,1.82,.045,.289,0x606e74)
  for(const t of sides){
   box(1.039*s,d+t*.637,.049,.556,.056,.27,blue)
   box(1.012*s,d+t*.449,.023,.053,.147,.094,chrome)
  }
  for(const b of [.045,.171]){
   box(1.149*s,d,.32,.698,b,.015,steel)
   for(const t of [-.21,-.09,.091,.21]){
    soft(1.123*s,d+t,.266,.099,b+.02,.034,paint)
    soft(1.123*s,d+t,.25,.093,b+.047,.059,t>0?0x354762:dark)
   }
  }
  for(const [j,y] of [.459,top].entries()){
   box(x,d,.91,length-.03,y-.167,.095,0xbabcb6)
   box(rail,d,.059,length-.04,y-.174,.102,ivory)
   for(const b of [.096,.155])box(.968*s,d,.01,length-.049,y-b,.013,white)
   soft(x,d,.898,1.81,y-.075,.054,0xb1c7d5)
   soft(x,d,.897,1.81,y-.03,.045,white,fabric)
   const tint=s<0&&index&&!j?0xf0c1b9:j?0xc0d9ee:0xf0edde
   soft(x,d+end*.674,.65,.349,y+.009,.098,tint,null,s*.053)
   for(let k=0;k<2;k++){
    const folded=!!((j+index+(s>0?1:0))%2)
    soft(x+.021*k,d-end*.411,.779-k*.028,.475-k*.023,y+.012+.07*k,.074,folded?white:k?0x577499:paint,folded?fabric:null,s*.047*k)
   }
  }
  // Rounded guard on the aisle edge, with its gap next to the steps.
  const near=d-end*.408,far=d+end*.85
  line([[rail,near,top-.08],[rail,near,1.937],[rail,near+end*.016,1.982],[rail,near+end*.056,2.002],
   [rail,far-end*.056,2.002],[rail,far-end*.014,1.982],[rail,far,1.938],[rail,far,top-.08]],.016,ivory)
  for(let j=1;j<=4;j++){
   const z=near+(far-near)*j/5
   rod([rail,z,top-.085],[rail,z,2],.0115,ivory)
  }
 }
 // One shared steel stair per side, with broad chequered treads.
 for(const t of sides){
  const d=ladder+t*.288
  rod([first*s,d,.12],[1.55*s,d,top-.057],.024,ivory)
  line([[.72*s,d,0],[.72*s,d,.68],[s,d,1.24],[1.33*s,d,1.923],[1.51*s,d,1.923]],.018,ivory)
 }
 for(let i=0;i<steps;i++){
  const x=(first+tread*(i+.5))*s,y=(i+1)*rise
  box(x,ladder,.19,.582,y-.035,.034,0xc6c9c2)
  for(let k=-2;k<3;k++)box(x+k*.029,ladder,.007,.546,y-.001,.004,steel)
  for(const t of sides)oval(x-.084*s,ladder+t*.274,.021,.017,y-.026,.017,iron)
 }
}

function ceiling({box,rod,line},height){
 const pipe=0x962d33
 // Rise above the split unit instead of running the pipe into its casing.
 line([[.21,.11,2.916],[.21,5.44,2.916],[.21,5.51,2.986],[.21,5.51,height]],.024,pipe)
 for(const d of [.69,2.32,4.81]){
  rod([.21,d,2.915],[.21,d,height],.014,pipe)
  rod([.21,d-.033,2.916],[.21,d+.033,2.916],.032,iron)
 }
 box(0,1.54,3.92,.24,2.99,height-2.99,paint)
 for(const d of [1.23,5.65]){
  box(0,d,1.32,.17,3.316,.087,steel)
  for(const t of sides)rod([-.618,d+t*.046,3.307],[.618,d+t*.046,3.307],.026,white)
 }
 const x=-.247,d=3.7
 rod([x,d,3.16],[x,d,height],.041,paint)
 rod([x,d,3.047],[x,d,3.182],.095,steel)
 for(let j=0;j<3;j++){
  const a=j*2*pi/3
  box(x+.18*Math.cos(a),d+.18*Math.sin(a),.26,.109,3.029,.024,steel,null,a)
 }
 for(const r of [.09,.17,.24,.3,.34]){
  const pts=Array.from({length:25},(_,i)=>[x+r*Math.cos(i*pi/12),d+r*Math.sin(i*pi/12),2.951+.18*r])
  line(pts,.005,paint)
 }
 for(let i=0;i<10;i++)rod([x,d,2.95],[x+.34*Math.cos(i*pi/5),d+.34*Math.sin(i*pi/5),3.014],.005,paint)
}
function airConditioner({box,soft,rod,line},d){
 // Indoor split unit mounted on the plaster above the curtain rail.
 const front=d-.366
 box(0,d-.107,1.12,.054,2.84,.331,0xb1b6b4)
 soft(0,d-.222,1.24,.266,2.822,.384,0xe5e9e8)
 soft(0,d-.315,1.211,.102,2.935,.255,0xfafbf8)
 box(0,front+.006,1.093,.039,2.851,.08,0x39474e)
 for(let i=-6;i<=6;i++)box(i*.082,front-.016,.008,.016,2.856,.064,0x72838a)
 for(const h of [2.869,2.899])box(0,front-.023,1.07,.049,h,.009,0xb2bfc2)
 soft(0,front-.023,1.103,.077,2.829,.028,paint)
 for(let i=-7;i<=7;i++)box(i*.075,d-.226,.061,.122,3.204,.005,0xaab4b8)
 box(.465,front-.002,.112,.007,2.966,.026,0x809397)
 box(.499,front-.007,.016,.005,2.974,.009,0x82f2ae)
 line([[-.596,d-.16,2.919],[-.72,d-.16,2.919],[-.772,d-.16,2.959],[-.772,d-.068,2.959]],.027,paint)
 rod([-.772,d-.079,2.959],[-.772,d-.088,2.959],.052,steel)
}
function partition({box,rod,glass},d){
 const graphite=0x384248
 for(const x of [-.927,0,.927])box(x,d,.039,.146,2.16,.455,graphite)
 for(const y of [.01,2.165,2.574])box(0,d,1.91,.15,y,.042,graphite)
 glass(0,d,1.87,.008,2.208,.365)
 for(const t of sides){
  // Overlapping tracks, left panel parked on the right.
  const z=d+t*.032,x=.468+t*.011
  for(const s of sides)box(x+s*.443,z,.045,.054,.03,2.145,graphite)
  for(const h of [.042,2.112])box(x,z,.934,.054,h,.06,graphite)
  glass(x,z,.858,.008,.1,2.01)
  rod([x-.394,z+t*.046,.91],[x-.394,z+t*.046,1.116],.013,steel)
  box(1.45+t*.479,d,.049,.141,1.13,1.1,graphite)
 }
 for(const h of [1.12,2.19])box(1.455,d,1.013,.184,h,.052,graphite)
 box(1.455,d,.028,.119,1.153,1.07,graphite)
 glass(1.45,d,.98,.012,1.14,1.065)
 box(-1.182,d-.091,.096,.024,1.21,.096,paint)
 rod([-1.949,d-.137,2.716],[1.949,d-.137,2.716],.015,chrome)
 for(const s of sides){
  const n=s<0?7:18
  for(let i=0;i<n;i++){
   const x=s*((s<0?1.568:.972)+i*.052),l=i%2?.032:.073
   box(x,d-.141,.056,l,.049+.024*Math.sin(i*1.72),2.65,[0x366099,0x6295bc,0x2b5184,0x4779ae][i%4])
   if(i%2===0)rod([x,d-.14,2.665],[x,d-.14,2.737],.014,steel)
  }
 }
}

function tilePattern(ctx,w,h){
 for(let i=0;i<24;i++)for(let j=0;j<36;j++){
  const a=Math.cos(i*12.71+j*3.48)*4+Math.sin(i*11.2+j*6.28)*3
  ctx.fillStyle='rgb('+(230+a)+','+(224+a)+','+(210+a)+')'
  ctx.fillRect(i*w/24,j*h/36,w/24+1,h/36+1)
 }
 ctx.fillStyle='rgba(105,91,82,.32)'
 for(let i=0;i<4;i++)ctx.fillRect(i*w/4,0,1,h)
 for(let i=0;i<9;i++)ctx.fillRect(0,i*h/9,w,1)
}
function basin(p,root){
 const {box,soft,rod,line}=p
 const stone=0x242831
 box(1.64,7.38,.624,1.8,.61,.128,stone)
 box(1.915,7.38,.049,1.803,.734,.087,stone)
 for(const d of [6.701,8.05])box(1.711,d,.457,.097,.007,.616,0xcecabb)
 for(const d of [7.015,7.729]){
  // Rectangular vessel sinks with open rims, inset drains and chrome taps.
  soft(1.608,d,.469,.622,.737,.057,0xcdd4d6)
  for(const s of sides){
   soft(1.608+s*.229,d,.047,.623,.74,.182,0xedf1f1)
   soft(1.608,d+s*.295,.432,.038,.74,.182,0xe0e5e5)
  }
  rod([1.708,d,.793],[1.708,d,.799],.038,steel)
  rod([1.708,d,.797],[1.708,d,.801],.025,dark)
  rod([1.837,d,.915],[1.837,d,1.043],.024,iron)
  rod([1.837,d,1.014],[1.837,d,1.046],.037,chrome)
  line([[1.837,d,.986],[1.729,d,.986],[1.715,d,.971],[1.715,d,.951]],.016,steel)
 }
 soft(1.64,7.373,.089,.072,.741,.172,0xe8a7bf)
 rod([1.64,7.373,.91],[1.64,7.373,.97],.015,paint)
 rod([1.64,7.373,.969],[1.58,7.373,.969],.012,0xd276a2)
 for(const [d,col] of [[6.584,0x72a8d1],[8.173,0xa896c5]]){
  rod([1.69,d,.741],[1.69,d,.862],.05,col)
  rod([1.69,d,.803],[1.66,d+.029,1.002],.007,white)
  box(1.663,d+.027,.024,.016,.98,.037,blue)
 }
 box(1.912,7.38,.038,1.762,1.075,1.162,steel)
 // Mirror only this furnished room, never draw the entire campus twice.
 const mirror=new Reflector(new T.PlaneGeometry(1.728,1.127),{textureWidth:512,textureHeight:320,color:0xb3bdc0,multisample:0})
 mirror.name='518 洗手台镜面'
 mirror.getRenderTarget().texture.type=T.UnsignedByteType
 mirror.rotation.y=-pi/2
 mirror.position.set(1.888,1.656,-7.38)
 const reflect=mirror.onBeforeRender,eye=new T.Vector3()
 mirror.onBeforeRender=function(renderer,scene,camera){
  if(eye.setFromMatrixPosition(this.matrixWorld).distanceToSquared(camera.position)<14)
   reflect.call(this,renderer,root,camera)
 }
 root.add(mirror)
}
function stalls(p,plan,tile,height){
 const {box,soft,oval,rod,line}=p
 const {divider,end,stall}=plan,center=(divider+end)/2
 box(-2.406,center,.024,end-divider,0,height,white,tile)
 box(-1.73,end-.071,1.379,.022,0,height,white,tile)
 // Divider stops well below the ceiling. Fold both leaves back against
 // their respective walls, keeping the two shower entrances distinct.
 box(-1.735,center,1.407,.109,.01,2.352,white,tile)
 box(-1.73,center,1.391,.125,2.362,.037,steel)
 box(stall,center,.12,end-divider,2.18,height-2.18,white)
 for(const s of sides){
  const d=center+s*(end-divider)/4
  for(const t of sides)box(stall,d+.509*t,.094,.077,.022,2.17,chrome)
  box(stall,d,.107,1.023,2.124,.061,steel)
  box(stall,d,.1,1.014,.019,.021,steel)
  const hinge=d+s*.442
  box(-1.511,hinge,.929,.037,.051,2.059,steel)
  box(-1.511,hinge,.846,.045,.22,1.817,0xbacfd2)
  rod([-1.892,hinge,.973],[-1.892,hinge-.086*s,.973],.026,iron)
  // Squat pan, grooved footrests, lip and flush pipe.
  soft(-1.797,d,.842,.508,.015,.061,white)
  oval(-1.807,d,.682,.263,.065,.03,0xa9b6ba)
  oval(-1.807,d,.601,.193,.075,.025,0x718388)
  oval(-2.004,d,.136,.14,.095,.009,frame)
  for(const t of sides)for(let i=0;i<11;i++)
   box(-2.059+i*.052,d+t*.188,.016,.078,.075,.009,0xd5d9d6)
  soft(-1.445,d,.104,.317,.066,.111,white)
  line([[-2.176,d,.069],[-2.318,d,.069],[-2.318,d,.877]],.025,chrome)
  box(-2.331,d,.128,.26,.764,.206,white)
  // Independent mixing valve, upright and shower head in each cubicle.
  const a=d-s*.242
  line([[-2.348,a,1.018],[-2.348,a,2.059],[-2.319,a,2.128],[-2.251,a,2.159],[-2.067,a,2.159],[-2.067,a,2.1]],.014,steel)
  rod([-2.067,a,2.071],[-2.067,a,2.113],.108,chrome)
  rod([-2.067,a,2.064],[-2.067,a,2.072],.097,iron)
  for(let k=0;k<12;k++){
   const x=-2.067+.074*Math.cos(k*pi/6),z=a+.074*Math.sin(k*pi/6)
   rod([x,z,2.059],[x,z,2.067],.006,white)
  }
  rod([-2.336,a-.115,1.031],[-2.336,a+.115,1.031],.032,steel)
  for(const t of sides)rod([-2.33,a+t*.089,1.031],[-2.282,a+t*.089,1.031],.021,t>0?blue:0xcc675d)
 }
}
function laundry(p){
 const {rod,box,line,soft}=p
 for(const d of [6.894,7.926]){
  rod([-.962,d,2.626],[1.852,d,2.626],.021,steel)
  for(const x of [-.846,1.75])rod([x,d,2.63],[x,d,3.412],.014,chrome)
  for(const x of [-.595,.779,1.237]){
   const c=x>1?blue:iron
   line([[x+.041,d,2.613],[x+.034,d,2.661],[x,d,2.663],[x-.021,d,2.638],[x,d,2.489],[x-.232,d,2.364],[x+.232,d,2.364],[x,d,2.489]],.007,c)
   if((x<0&&d<7)||x>1)continue
   const color=x<0?0x343957:d<7?white:0xbad6e4
   soft(x,d,.427,.079,1.83,.605,color)
   box(x,d,.432,.086,1.844,.016,c)
   for(const s of sides)soft(x+s*.238,d,.105,.084,2.221,.173,color)
  }
 }
 for(const y of [.722,.891]){
  rod([-.898,8.326,y],[1.287,8.326,y],.016,steel)
  for(const x of [-.899,1.286])rod([x,8.323,y],[x,8.466,y],.019,chrome)
 }
 for(const [x,c] of [[-.413,0xe4b8ba],[.154,0x7cb4bf]]){
  soft(x,8.29,.366,.053,.47,.443,c)
  for(const y of [.512,.536])box(x,8.258,.36,.009,y,.011,paint)
 }
 for(const [x,col,b] of [[.93,0xcd4847,.46],[.46,0xddc59e,.316]]){
  rod([x,8.257,.017],[x,8.257,b],.158,col)
  for(let j=0;j<(x>.5?3:1);j++)
   rod([x,8.257,b-.067*j],[x,8.257,b-.067*j+.029],.18,col)
  rod([x,8.257,b+.028],[x,8.257,b+.03],.144,x>.5?0x712a2b:iron)
 }
}

// Looking out: a shallow glazed return at the left corner, a tiled reveal
// at the right and side-hung lights opening away from the deep sill.
const graphite=0x242b32,mid=.46,left=-1.005,right=1.925
const low=1.111,bar=2.202,top=2.62,sideLength=.514
export function windowFrame518(box,end){
 const front=end+.478
 box(mid,end+.095,3,.14,.83,.21,white)
 box(mid,end+.18,3.014,.736,1.04,.06,0xe2dccc)
 box(mid,end-.185,3.01,.016,1.052,.036,0xc5bdb3)
 box(mid,end+.19,3.008,.714,top-.015,.068,white)
 for(const h of [low+.023,bar,top-.031]){
  box(mid,front,2.981,.063,h-.024,.048,graphite)
  box(left,front-sideLength/2,.055,sideLength,h-.024,.048,graphite)
 }
 box(left,end-.028,.053,.049,low,top-low,graphite)
 for(const x of [left,-.277,1.197,right])
  box(x,front,.051,.067,low,top-low,graphite)
}
function balconyWindow({box,rod,glass},end,tile){
 const front=end+.478
 // A continuous stone cap and plaster soffit cover the facade finish.
 box(mid,end+.18,3.016,.738,1.099,.012,0xe2dccc)
 box(mid,end+.19,3.01,.716,top-.022,.009,white)
 box(right+.017,end+.217,.059,.609,low,top-low,white,tile)
 for(const [b,h] of [[low+.047,bar-low-.071],[bar+.024,top-bar-.079]]){
  glass(left,front-sideLength/2,.01,sideLength-.034,b,h,0,.115)
  glass(mid,front,1.43,.008,b,h,0,.085)
 }
 for(const side of sides){
  const edge=side<0?left:right
  glass(edge-side*.364,front,.68,.008,bar+.024,top-bar-.079,0,.12)
  // The stays carry the sash slightly clear of the jamb. All profiles,
  // hardware and glass use the same pivot in the horizontal plane.
  const a=-side*(side>0?.974:.79),w=.662,b=low+.052,h=bar-b-.033
  const pivot=edge-side*.099
  const point=(t,y,offset=0)=>[pivot-side*t*Math.cos(a)-offset*Math.sin(a),
   front+.062-side*t*Math.sin(a)+offset*Math.cos(a),y]
  for(const t of [.021,w-.021]){
   const [x,d]=point(t,b)
   box(x,d,.042,.049,b,h,graphite,null,a)
  }
  const [x,d]=point(w/2,b)
  for(const y of [b,b+h-.044])box(x,d,w,.05,y,.044,graphite,null,a)
  glass(x,d,w-.078,.009,b+.04,h-.08,a,.21).name=side>0?'518 右外开窗':'518 左外开窗'
  for(const y of [b-.006,b+h+.006]){
   rod([edge-side*.067,front,y],point(.014,y),.009,iron)
   rod([edge-side*.4,front,y],point(.25,y),.009,steel)
   rod([edge-side*.127,front,y],point(.143,y),.008,iron)
  }
  const lock=w-.025
  rod(point(lock,1.65),point(lock,1.65,-.069),.016,graphite)
  rod(point(lock,1.65,-.069),point(lock,1.544,-.069),.012,graphite)
 }
}
function sillItems({soft,rod,box,line},end){
 const y=1.111
 for(const [x,c,cap,h] of [[.84,0xc84854,0xe7939b,.211],[.99,0xf4eee0,0x4dac66,.29],[1.15,0xd5ae68,dark,.257]]){
  soft(x,end+.052,.121,.112,y,h,c)
  rod([x,end+.052,y+h],[x,end+.052,y+h+.041],.035,cap)
 }
 line([[.84,end+.052,y+.25],[.84,end+.052,y+.289],[.789,end+.052,y+.289]],.009,0xe28087)
 soft(1.301,end+.027,.145,.082,y,.245,0x255890,null,-.17)
 box(1.3,end+.027,.144,.02,y+.243,.019,blue,null,-.17)
 rod([1.52,end+.049,y],[1.52,end+.049,y+.108],.047,white)
 rod([1.52,end+.049,y+.108],[1.52,end+.049,y+.161],.045,iron)
 // Wash bowl and clips on the opposite end of the sill.
 rod([-.487,end+.113,y],[-.487,end+.113,y+.091],.172,0xc34d3d)
 rod([-.487,end+.113,y+.091],[-.487,end+.113,y+.105],.185,0xd95b4a)
 rod([-.487,end+.113,y+.105],[-.487,end+.113,y+.108],.163,0x9e372b)
 for(const t of sides)box(-.836+t*.026,end+.079,.017,.083,y,.018,t>0?0xe59994:paint,null,.26*t)
}
function balcony(p,root,plan,height){
 const {box,rod}=p
 const {divider,end,half}=plan
 const tile=texture(384,576,tilePattern)
 box(-.23,7.4,4.34,end-divider,.007,.01,0xf0ebdf,tile)
 for(const [x,d,w,l] of [[half-.011,7.4,.021,end-divider],[-1.683,divider+.081,1.467,.025]]){
  box(x,d,w,l,0,2.23,white,tile)
  box(x,d,w,l,2.23,height-2.23,white)
 }
 box(1.456,divider+.081,1.011,.025,0,1.113,white,tile)
 box(.46,end,3,.154,0,1.041,white,tile)
 box(.46,end,3,.157,2.62,height-2.62,white)
 balconyWindow(p,end,tile)
 sillItems(p,end)
 rod([1.739,8.385,.018],[1.739,8.385,height],.072,paint)
 for(const y of [.27,1.51,2.73])rod([1.739,8.385,y],[1.739,8.385,y+.061],.078,steel)
 stalls(p,plan,tile,height)
 basin(p,root)
 laundry(p)
}
export function furnish518(root,leaf,plan,height){
 const p=parts(root),{box}=p
 const {half,divider,door}=plan
 const fabric=texture(256,512,quilt)
 box(0,divider/2,half*2,divider,.002,.006,white,texture(512,768,floorTiles))
 box(-.23,4.32,4.365,8.54,height-.018,.015,paint)
 for(const s of sides){
  box(s*(half-.005),3.21,.012,6.22,0,height,paint)
  box(s*(half-.016),3.21,.023,6.22,0,.082,steel)
  box(s*1.287,.108,1.34,.013,0,height,paint)
  lockers(p,s)
  bunks(p,plan,s,fabric)
 }
 box(0,.108,1.25,.011,2.59,height-2.59,paint)
 box(-1.45,divider-.075,1.02,.012,.006,height,white)
 box(-.944,divider,.021,.142,0,2.62,white)
 box(0,divider,1.894,.161,2.62,height-2.62,white)
 box(1.45,divider,1.02,.161,2.23,height-2.23,white)
 box(1.45,divider-.075,1.02,.012,.006,1.124,paint)
 metalDoor(leaf,door)
 entry(p,plan)
 ceiling(p,height)
 airConditioner(p,divider)
 partition(p,divider)
 balcony(p,root,plan,height)
 p.flush()
}
