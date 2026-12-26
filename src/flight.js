import {Vector3,MathUtils} from 'three'
import {grade} from './terrain'

export function freeCamera(camera,player){
 const {keys,stick}=player,p=camera.position,clamp=MathUtils.clamp
 const hud=document.getElementById('height'),dir=new Vector3()
 let yaw=0,pitch=0,changed=true
 function orient(){
  changed=true
  pitch=clamp(pitch,-1.5707,1.5707)
  camera.rotation.set(pitch,yaw,0,'YXZ')
 }
 function align(){
  camera.getWorldDirection(dir)
  yaw=Math.atan2(-dir.x,-dir.z);pitch=Math.asin(clamp(dir.y,-1,1));orient()
 }
 function aim(target,eye){
  p.copy(eye);camera.lookAt(target);align()
 }
 function reset(){aim(new Vector3(195,3,137),new Vector3(145,82,26))}
 function rotate(dx,dy){
  yaw-=dx*.0044;pitch-=dy*.0044;orient()
 }
 function constrain(){
  changed=true
  p.x=clamp(p.x,-95,520);p.z=clamp(p.z,-100,405)
  p.y=clamp(p.y,grade(p.x,p.z)+.48,320)
 }
 function zoom(delta){
  camera.getWorldDirection(dir)
  p.addScaledVector(dir,clamp(-delta*.0016,-.55,.55)*clamp(p.y,6,150))
  constrain()
 }
 function update(dt){
  const held=(...k)=>Number(k.some(code=>keys.has(code)))
  let f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+stick.y
  let r=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+stick.x
  let v=held('KeyE','Space')-held('KeyQ')
  if(f||r||v){
   let speed=clamp(7+p.y*.29,7,41)*(held('ShiftLeft','ShiftRight')?3:1)
   const d=speed*dt/Math.max(1,Math.hypot(f,r,v))
   p.x+=d*(Math.cos(yaw)*r-Math.sin(yaw)*f)
   p.z-=d*(Math.sin(yaw)*r+Math.cos(yaw)*f)
   p.y+=v*d;constrain()
  }
  const label='飞行高度  '+(p.y-grade(p.x,p.z)).toFixed(1)+' m'
  if(hud.textContent!==label)hud.textContent=label
  const moving=changed
  changed=false
  return moving
 }
 for(let [id,code] of [['ascend','KeyE'],['descend','KeyQ']]){
  let button=document.getElementById(id)
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys.add(code)}
  button.onlostpointercapture=()=>keys.delete(code)
 }
 return {reset,aim,align,update,rotate,zoom,p,get turn(){return Math.PI+yaw}}
}
