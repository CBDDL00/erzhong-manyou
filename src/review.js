import {Raycaster,Vector2,Vector3} from 'three'
import {version} from '../package.json'
import {drop} from './lower-road'

const $=id=>document.getElementById(id)
const schema='zh2-campus-review/v1'
const key='zh2.review.v1'
// The road behind the auditorium and the lab garage are below campus zero.
const lowestGround=-drop
const rounded=n=>Math.round(n*1000)/1000
const vector=({x,y,z})=>({x:rounded(x),y:rounded(y),z:rounded(z)})
const vec=v=>new Vector3(v.x,v.y,v.z)
const posText=({x,y,z})=>'X '+x.toFixed(1)+'   Y '+y.toFixed(1)+'   Z '+z.toFixed(1)+' m'
const seq=n=>'#'+String(n).padStart(2,'0')
const time=()=>new Date().toISOString()
function decode(raw){
 const data=JSON.parse(raw)
 if(data?.format!==schema||!Array.isArray(data.markers)||data.markers.length>5000)throw Error()
 const valid=v=>v&&[v.x,v.y,v.z].every(n=>Number.isFinite(n)&&Math.abs(n)<20000)
 const result=data.markers.map(m=>{
  if(!Number.isSafeInteger(m.id)||m.id<1||m.id>10000000||!valid(m.position)||!valid(m.view?.eye)||!valid(m.view.direction)
    ||!Number.isFinite(m.view.fov)||m.view.fov<20||m.view.fov>95||typeof m.note!=='string'||!m.note.trim()||m.note.length>2000
    ||m.position.x<0||m.position.x>440||m.position.z<0||m.position.z>311||m.position.y<lowestGround-.1||m.position.y>100
    ||vec(m.view.direction).length()<.9||vec(m.view.direction).length()>1.1)throw Error()
  const date=s=>typeof s==='string'&&s.length<40&&Number.isFinite(Date.parse(s))?s:time()
  return {id:m.id,location:String(m.location||'校园').slice(0,40),position:vector(m.position),note:m.note,
   view:{eye:vector(m.view.eye),direction:vector(m.view.direction),fov:m.view.fov,mode:['总览','漫游','飞行'].includes(m.view.mode)?m.view.mode:'总览'},
   created:date(m.created),updated:date(m.updated)}
 })
 if(new Set(result.map(m=>m.id)).size!==result.length)throw Error()
 return result
}

export function reviews({canvas,camera,targets,map,toast,stop,redraw,goTo,render,modeName}){
 const layer=$('pinLayer'),editor=$('editor'),book=$('notebook'),text=$('opinion')
 const ray=new Raycaster(),projected=new Vector3()
 let items=[],pins=[],visible=true,armed=false,hot=0,next=1,draft=null,returnList=false,stored=true
 function serialize(){
  return JSON.stringify({format:schema,campus:'珠海市第二中学 · 人民东路校区',model:'V'+version,base:'V3.9',
   coordinates:'模型坐标，米。X 向东，Y 为高度，Z 向南。position 是所点表面，view.eye 是相机位置，view.direction 为视线方向。location 为附近地名。',exportedAt:time(),markers:items},null,2)
 }
 try{
  const raw=localStorage.getItem(key)
  if(raw)items=decode(raw)
 }catch{stored=false;toast('本地记录不可用，请导出文件备份')}
 function refresh(save=true){
  if(save){
   try{localStorage.setItem(key,serialize());stored=true}catch{stored=false}
  }
  next=items.reduce((n,m)=>Math.max(n,m.id+1),next)
  $('count').textContent=items.length
  $('saved').textContent=stored?'已存于本浏览器 · 共 '+items.length+' 条':'当前仅临时保存，请立即导出'
  $('export').disabled=!items.length
  layer.hidden=!visible
  $('hidePins').textContent=visible?'隐藏编号':'显示编号'
  layer.replaceChildren()
  pins=items.map(item=>{
   const el=document.createElement('button'),span=document.createElement('span')
   el.className='pin';el.classList.toggle('hot',item.id===hot)
   el.title=seq(item.id)+' '+item.location+' · '+item.note
   el.setAttribute('aria-label',el.title)
   el.onclick=()=>edit(item,false);span.textContent=item.id;el.append(span);layer.append(el)
   return {el,p:vec(item.position)}
  })
  redraw()
 }
 function project(){
  if(!visible||armed)return
  for(const {el,p} of pins){
   projected.copy(p).project(camera)
   const {x,y,z}=projected
   el.hidden=z>1||z< -1||Math.abs(x)>1||Math.abs(y)>1
   if(!el.hidden){
    const left=Math.round((x+1)*innerWidth/2),top=Math.round((1-y)*innerHeight/2)
    el.style.transform='translate('+(left-15)+'px,'+(top-36)+'px) rotate(-45deg)'
   }
  }
 }
 function arm(on){
  stop();armed=on;document.body.classList.toggle('picking',on)
  $('mark').setAttribute('aria-pressed',String(on))
  $('mark').querySelector('span').textContent=on?'选点中':'标记'
  $('pickNotice').hidden=!on;$('toast').hidden=true
  redraw()
 }
 function cancelPick(){
  arm(false)
  if(draft)openEditor()
 }
 function toggle(){
  if(armed){cancelPick();return}
  draft=null;returnList=false;arm(true)
 }
 $('mark').onclick=toggle;$('stopPick').onclick=cancelPick
 function preview(x,y){
  const target=$('preview'),ctx=target.getContext('2d')
  target.hidden=false
  render()
  const w=Math.min(canvas.width,canvas.height*target.width/target.height,canvas.width/innerWidth*610)
  const h=w*target.height/target.width
  const px=x*canvas.width,py=y*canvas.height
  const sx=Math.max(0,Math.min(canvas.width-w,px-w/2)),sy=Math.max(0,Math.min(canvas.height-h,py-h/2))
  ctx.drawImage(canvas,sx,sy,w,h,0,0,target.width,target.height)
  ctx.beginPath();ctx.arc((px-sx)*target.width/w,(py-sy)*target.height/h,12,0,Math.PI*2)
  ctx.fillStyle='#cf4225';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.stroke()
 }
 function pick(e){
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  camera.updateMatrixWorld()
  ray.setFromCamera(new Vector2(x*2-1,1-y*2),camera)
  ray.near=camera.near;ray.far=camera.far
  // Exclude the background, lights and character, including invisible sky geometry.
  const hit=ray.intersectObjects(targets.filter(t=>t.visible),true).find(h=>h.object.visible&&h.point.y>=lowestGround-.05&&projected.copy(h.point).project(camera).z>=-1)
  if(!hit){toast('没有点到校园，请点建筑或地面');return}
  const position=vector(hit.point)
  draft={id:draft?.id??next,location:map.area(position.x,position.z,position.y),position,note:draft?.note??'',
    view:{eye:vector(camera.position),direction:vector(camera.getWorldDirection(new Vector3())),fov:camera.fov,mode:modeName()},
    created:draft?.created||time(),updated:time()}
  arm(false);preview(x,y);openEditor()
 }
 // Only a short tap selects a surface. Dragging still controls the camera.
 let pointer=null
 canvas.addEventListener('pointerdown',e=>{
  pointer=armed&&e.button===0&&e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
 })
 canvas.addEventListener('pointermove',e=>{
  if(pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>6)pointer=null
 })
 canvas.addEventListener('pointercancel',()=>pointer=null)
 canvas.addEventListener('pointerup',e=>{
  if(armed&&pointer?.id===e.pointerId&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<=6)pick(e)
  pointer=null
 })
 function edit(item,fromBook){
  stop();returnList=fromBook;draft={...item};$('preview').hidden=true
  if(book.open)book.close()
  openEditor()
 }
 function openEditor(){
  const exists=items.some(m=>m.id===draft.id)
  $('editTitle').textContent=(exists?'编辑标记 ':'添加标记 ')+seq(draft.id)
  $('near').textContent=draft.location;$('xyz').textContent=posText(draft.position)
  $('delete').hidden=!exists;text.value=draft.note;text.oninput()
  editor.showModal();text.focus()
 }
 text.oninput=()=>{$('length').textContent=text.value.length+' / 2000';$('save').disabled=!text.value.trim()}
 function closeEditor(){
  editor.close();draft=null
  if(returnList)openBook()
 }
 $('dismiss').onclick=$('cancelNote').onclick=closeEditor
 editor.oncancel=e=>{e.preventDefault();closeEditor()}
 $('relocate').onclick=()=>{draft.note=text.value;editor.close();arm(true)}
 $('noteForm').onsubmit=e=>{
  e.preventDefault()
  if(!draft||!text.value.trim())return
  draft.note=text.value.trim();draft.updated=time()
  const index=items.findIndex(m=>m.id===draft.id)
  items=items.slice()
  if(index<0)items.push(draft);else items[index]=draft
  visible=true;hot=draft.id;refresh();closeEditor()
  toast(stored?seq(hot)+' 已保存 · 共 '+items.length+' 条':'浏览器未能保存，请立即导出清单')
 }
 $('delete').onclick=()=>{
  if(!confirm('确定删除标记 '+seq(draft.id)+' 和这条意见吗？'))return
  items=items.filter(m=>m.id!==draft.id);refresh();closeEditor()
  toast(stored?'已删除标记':'本地保存失败，请导出备份')
 }
 function list(){
  const el=$('entries');el.replaceChildren()
  if(!items.length)el.innerHTML='<div class="blank">还没有标记<br>点击「标记」，再点需要修改的地方。</div>'
  for(const m of items.slice().reverse()){
   const row=document.createElement('article')
   row.innerHTML='<div class="row"><strong></strong><span></span></div><p></p><div class="row"><button class="minor">编辑</button><button>回到现场</button></div>'
   row.querySelector('strong').textContent=seq(m.id)+'　'+m.location
   row.querySelector('span').textContent=posText(m.position)
   row.querySelector('p').textContent=m.note
   const [modify,visit]=row.querySelectorAll('button')
   modify.onclick=()=>edit(m,true)
   visit.onclick=()=>{book.close();visible=true;hot=m.id;goTo(m);refresh(false);toast(seq(m.id)+' '+m.note.slice(0,65))}
   el.append(row)
  }
 }
 function openBook(){
  stop();list();$('feedback').textContent='全部意见和三维位置会导出为一个 JSON 文件。'
  book.showModal()
 }
 $('notes').onclick=()=>{if(armed){cancelPick();if(editor.open)return}openBook()}
 $('closeBook').onclick=()=>book.close()
 $('hidePins').onclick=()=>{visible=!visible;refresh(false)}
 $('export').onclick=()=>{
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([serialize()],{type:'application/json;charset=utf-8'}))
  a.download='珠海二中-校对标记-'+items.length+'条-'+time().replace(/[-:]/g,'').slice(0,15)+'.json'
  a.href=url;document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
  $('feedback').textContent='已请求下载 '+items.length+' 条标记。请妥善保管导出的 JSON 文件。'
 }
 $('loadNotes').onclick=()=>$('jsonFile').click()
 $('jsonFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   if(file.size>25000000)throw Error()
   const incoming=decode(await file.text())
   const signature=m=>JSON.stringify([m.created,m.position,m.note])
   const known=new Set(items.map(signature)),merged=items.slice()
   let id=next
   for(const item of incoming){
    const k=signature(item)
    if(known.has(k))continue
    if(merged.some(m=>m.id===item.id))item.id=id++
    id=Math.max(id,item.id+1);merged.push(item);known.add(k)
   }
   if(merged.length>5000)throw Error()
   const added=merged.length-items.length
   items=merged;visible=true;refresh();list()
   $('feedback').textContent='新增 '+added+' 条，跳过 '+(incoming.length-added)+' 条重复标记。'
  }catch{$('feedback').textContent='无法导入，请选择校对版导出的 JSON 文件。现有记录已保留。'}
 }
 refresh(false)
 return {project,toggle,cancelPick,get armed(){return armed},get markers(){return visible?items:null}}
}
