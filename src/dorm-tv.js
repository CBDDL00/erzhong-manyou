import * as T from 'three'
import {parts,texture} from './room518-mesh'

// A CRT on an AV shelf, facing out over the fifth-floor landing. Use the
// same local coordinates for the glass, the collision box and proximity.
let screen
export function installTV(f,front,mid,y){
 const u=front+.54,v=mid+1.36
 const [x,z]=f.P(u,v)
 const floor=f.base+y
 screen={x,z,y:floor,c:Math.cos(f.a),s:Math.sin(f.a)}
 f.S(u-.21,v,.49,.88,y+1.08,y+1.76)
 f.detail(u,v,y+1.46,16,()=>{
  const tv=new T.Group()
  tv.name='五楼走廊小电视'
  tv.position.set(x,floor,z)
  tv.rotation.y=Math.PI/2-f.a
  furnish(tv)
  return tv
 })
}

export function nearTV(p){
 if(!p||!screen||Math.abs(p.y-screen.y)>1.1)return false
 const x=p.x-screen.x,z=p.z-screen.z
 return x*screen.c+z*screen.s>=0&&x*x+z*z<=4
}

function furnish(tv){
 const {box,soft,rod,line,flush}=parts(tv)
 const metal=0x42635f,cream=0xe7deca,ink=0x252f36,rim=0x9fa8a0
 // Braced wall shelf, power socket and the loose loop of cable.
 for(const x of [-.3,.3]){
  box(x,.416,.042,.035,.9,.28,metal)
  rod([x,.414,.918],[x,.063,1.156],.013,metal)
  box(x,.2,.049,.45,1.125,.035,metal)
  soft(x,.202,.078,.212,1.204,.032,ink)
 }
 box(0,.202,.88,.474,1.16,.045,0xcd9f6c)
 box(0,-.037,.885,.009,1.166,.031,0xe6c18c)
 box(.32,.419,.104,.027,.785,.112,cream)
 soft(.32,.392,.061,.044,.81,.046,ink)
 line([[.32,.37,.83],[.32,.35,.77],[.284,.334,.712],[.218,.336,.692],[.17,.35,.731],[.14,.38,.93],[.14,.385,1.16]],.007,ink)
 // Warm plastic housing, recessed glass, tuner knobs and speaker grille.
 soft(0,.231,.69,.356,1.247,.446,0x9c998f)
 soft(0,.094,.764,.16,1.232,.502,cream)
 soft(-.066,.022,.588,.052,1.258,.449,ink)
 soft(-.066,.002,.544,.023,1.282,.401,0x32444a)
 for(const h of [1.641,1.535]){
  rod([.293,.016,h],[.293,-.014,h],.045,rim)
  rod([.293,-.014,h],[.293,-.03,h],.037,ink)
  rod([.28,-.032,h-.018],[.306,-.032,h+.018],.005,cream)
 }
 for(let i=0;i<10;i++)box(.293,.011,.088,.008,1.314+i*.014,.006,0x4e554e)
 box(.293,.012,.056,.013,1.256,.023,ink)
 box(.343,.01,.011,.012,1.261,.011,0x6df7ab)
 for(let i=0;i<16;i++)box(-.246+i*.033,.104,.012,.104,1.733,.003,0x757871)
 flush()

 // Static test card. No video element, poster or network texture is needed.
 const map=texture(512,368,(ctx,w,h)=>{
  ctx.fillStyle='#142a33';ctx.fillRect(0,0,w,h)
  const bars=['#e1e6d4','#f2d367','#56c5cc','#55b584','#b16b9a','#cb6357','#4c69a5']
  bars.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(i*w/7,0,w/7+1,264)})
  ctx.fillStyle='#112832';ctx.fillRect(0,0,w,48)
  ctx.font='bold 28px monospace';ctx.fillStyle='#dff5da';ctx.fillText('CH 05',22,34)
  ctx.font='bold 36px monospace';ctx.fillText('ZH2  /  AV',27,332)
  ctx.fillStyle='#97e3b4';ctx.beginPath();ctx.arc(458,315,9,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='rgba(12,26,36,.19)'
  for(let i=0;i<h;i+=4)ctx.fillRect(0,i,w,1.5)
 })
 const face=new T.Mesh(new T.PlaneGeometry(.514,.369),new T.MeshBasicMaterial({map}))
 face.position.set(-.066,1.483,.011)
 tv.add(face)
}

// A native modal suspends the existing walk loop, including doors and the
// player camera. The only media request starts within a key or tap gesture.
export function tvPlayer(available,stop,redraw){
 const prompt=document.getElementById('tvPrompt'),dialog=document.getElementById('tvPlayer')
 const clip=dialog.querySelector('video'),retry=document.getElementById('tvRetry')
 const ready=()=>available()&&!document.querySelector('dialog[open]')
 function update(){
  const visible=ready()
  if(prompt.hidden===visible)prompt.hidden=!visible
 }
 function failed(){
  if(dialog.open&&clip.hasAttribute('src'))retry.hidden=false
 }
 function play(){
  retry.hidden=true
  clip.src='assets/wassup.mp4'
  clip.play().catch(e=>{if(e.name!=='AbortError')failed()})
 }
 function open(){
  if(!ready())return false
  stop()
  prompt.hidden=true
  dialog.showModal()
  play()
  return true
 }
 function close(){
  if(!dialog.open)return
  clip.pause()
  clip.removeAttribute('src')
  clip.load()
  dialog.close()
  stop()
  update()
  redraw()
 }
 prompt.onclick=open
 document.getElementById('tvClose').onclick=close
 retry.onclick=play
 clip.onended=close
 clip.onerror=failed
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onclick=e=>{if(e.target===dialog)close()}
 return {open,close,update}
}
