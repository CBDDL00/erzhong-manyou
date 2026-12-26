// Open, tree-lined pavement on the public side of the main gate.
// Keep the original walk-in bookmarks when the old shelter is removed.
import * as T from 'three'
import {northEntrance} from './north-entrance'
export function gateApproach(draw){
 const f=draw.room(153.4,47.5,-.423),{B,P}=f
 // Shallow ramps meet the street and the forecourt at grade. Use the
 // same profile for the eye height and the stone paving.
 const profile=[[-27.22,.095],[-24.54,.263],[-7.72,.263],[-4.18,.095],[-2.21,.095]]
 const tread=new T.BoxGeometry()
 for(let i=1;i<profile.length;i++){
  const [l,low]=profile[i-1],[r,high]=profile[i]
  const slope=(high-low)/(r-l),angle=-Math.atan(slope)
  f.zone(31,(u,v,y)=>u>=4.395&&u<=10.765&&v>=l&&v<=r&&y<1.8?low+slope*(v-l):undefined,()=> '北门外 · 林荫步道')
  function paving(u,w,h,b,c){
   const [x,z]=P(u,(l+r)/2)
   draw.add(tread,x,(low+high)/2+b-h/(2*Math.cos(angle)),z,w,h,Math.hypot(r-l,high-low)+.01,c,f.a,angle,0,false)
  }
  paving(7.58,6.37,.217,0,0xc2c0b7)
  paving(4.45,.142,.222,.011,0xdadcd5)
  for(let v=l+.035;v<r-.01;v+=1.26)B(7.61,v,6.26,.021,low+slope*(v-l),.005,0x969790,false)
 }
 // Narrow channel beside the raised edge, ramp to the crossing.
 B(4.186,-15.29,.246,21.64,.071,.012,0x505962,false)
 for(const v of [-25.66,-14.36,-5.81])for(let j=0;j<10;j++)B(4.186,v+j*.052,.226,.027,.083,.004,0xa0a5a1,false)
 for(const v of [-26.52,-21.97,-17.42,-12.87,-8.32,-3.77]){
  const y=v< -24.54?.14:v> -7.72?.095:.263
  B(9.936,v,1.37,1.49,y-.025,.069,0x96958b,false)
  B(9.936,v,1.18,1.31,y+.044,.014,0x594f3f,false)
 }
 northEntrance(draw,f)
 f.stop('rain','北门外 · 林荫步道','从人民东路看进校路，沿左侧树荫走到门岗',2.26,-30.68,.095,.145,{eye:true,tilt:-.057})
 f.stop('rain-walk','沿树荫进校','步道尽头右转，沿红带进入校门',6.91,-27.42,.095,0,{minor:true,eye:true})
 f.finish()
}
