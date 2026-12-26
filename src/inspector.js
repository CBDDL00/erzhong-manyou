import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {modelBuffer} from './model'
import regular from '../assets/ElegantInspector.glb'
import umbrella from '../assets/ElegantInspector-Umbrella.glb'

// The two static GLBs share the same body and ankle pivots.
export function inspectors(root,original,uniform){
 const sources={inspector:regular,umbrella},pending={},variants={}
 async function load(name){
  const bytes=await modelBuffer(sources[name])
  const {scene}=await new GLTFLoader().parseAsync(bytes,'')
  const group=new T.Group()
  const bounds=new T.Box3().setFromObject(scene,true)
  const hat=new T.Box3().setFromObject(scene.getObjectByName('Fedora_Crown_and_Ribbon'),true)
  group.scale.setScalar(1.34/(hat.max.y-bounds.min.y))
  scene.position.y=-bounds.min.y
  group.add(scene);group.visible=false;root.add(group)
  const feet=['Foot_L','Foot_R'].map(id=>{
   const foot=scene.getObjectByName(id)
   return {foot,base:foot.position.clone()}
  })
  variants[name]={group,feet}
 }
 let current=uniform.current,phase=0
 async function dress(style){
  if(sources[style]&&!variants[style]){
   pending[style]??=load(style).finally(()=>delete pending[style])
   await pending[style]
  }
  current=style
  for(const [name,{group}] of Object.entries(variants))group.visible=style===name
  original.visible=!variants[style]
  if(original.visible)uniform.dress(style)
  phase=0;pose(0,0,false)
 }
 function pose(dt,v,air){
  const selected=variants[current]
  if(!selected)return
  const {group,feet}=selected
  const moving=air?0:Math.min(1,v/1.4)
  phase+=dt*moving*(v>6?20:13)
  const swing=Math.sin(phase)*moving
  group.rotation.z=.055*swing
  group.rotation.x=air?.09:.035*moving
  group.position.y=.026*Math.abs(swing)
  for(const [i,{foot,base}] of feet.entries()){
   const sign=i?1:-1
   const lift=air?1:Math.max(0,sign*Math.cos(phase))*moving
   foot.position.copy(base)
   foot.position.y+=lift*.105
   foot.position.z+=sign*(air?.085:swing*.16)
   foot.rotation.x=air?sign*.3:-lift*.24
  }
 }
 return {dress,pose,get current(){return current}}
}
