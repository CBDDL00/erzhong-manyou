export function landscapeControls(button,toast,stop){
 const root=document.documentElement
 const wide=matchMedia('(orientation: landscape)')
 const orientation=screen.orientation
 const full=()=>document.fullscreenElement===root
 const manual=()=>toast(wide.matches?'已横屏，当前浏览器无法全屏':'请开启手机自动旋转，然后横放手机')
 let locked=false
 function release(){
  if(locked)orientation.unlock()
  locked=false
 }
 function sync(){
  if(!full())release()
  const active=full()
  button.setAttribute('aria-pressed',String(active))
  button.setAttribute('aria-label',active?'退出全屏':'横屏游玩')
  button.querySelector('span').textContent=active?'退出':wide.matches?'全屏':'横屏'
 }
 button.onclick=async()=>{
  if(full()){
   release()
   try{await document.exitFullscreen()}catch{toast('请用浏览器的返回键退出全屏')}
   return
  }
  if(!document.fullscreenEnabled||!root.requestFullscreen)return manual()
  try{await root.requestFullscreen({navigationUI:'hide'})}catch{return manual()}
  if(!full())return
  try{
   await orientation.lock('landscape')
   locked=true
   if(!full())release()
  }catch{
   if(full()&&!wide.matches)manual()
  }
 }
 document.addEventListener('fullscreenchange',sync)
 wide.addEventListener('change',()=>{stop();sync()})
 sync()
}
