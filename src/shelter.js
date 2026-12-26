// North approach. Proportions follow the three photos of the completed
// shelter in Guanhai (2024-01-30). The poster art is drawn for this model.
import * as T from 'three'
function panel(f,details,u,v,index){
 const canvas=document.createElement('canvas')
 canvas.width=216;canvas.height=600
 const c=canvas.getContext('2d'),sky=c.createLinearGradient(0,0,0,600)
 const color=['#2766ac','#3997cb','#89b04f','#d88432'][index]
 sky.addColorStop(0,['#c5e1f6','#517abf','#3572c1','#bba0cc'][index])
 sky.addColorStop(.68,['#e6f0fd','#efe3d2','#e7c0a3','#ffd597'][index])
 sky.addColorStop(1,'#133c7f')
 c.fillStyle=sky;c.fillRect(0,0,216,600)
 c.fillStyle=color;c.fillRect(24,0,87,139)
 c.fillStyle='#ffffff';c.font='bold 29px "Microsoft YaHei",sans-serif'
 c.fillText(['共建','文明','旅游','风景'][index],38,58)
 c.font='13px sans-serif';c.fillText('ZHUHAI',41,85)
 if(index===0){
  for(let j=0;j<7;j++){
   c.fillStyle='#446da0';c.fillRect(23,180+j*34,11,11);c.fillRect(45,182+j*34,139-j%3*13,6)
  }
 }else{
  c.fillStyle='#ffecb2';c.beginPath();c.arc(140,372,28,0,Math.PI*2);c.fill()
  for(let j=0;j<24;j++){
   const y=431-25*Math.sin(j*.5+index)-32*Math.sin(j*4)
   c.fillStyle=j%3?'#4c6097':'#3c5380';c.fillRect(j*10,y,11,106)
  }
  if(index===2){
   c.fillStyle='#f5ecdb';c.beginPath();c.ellipse(91,434,81,65,0,Math.PI,2*Math.PI);c.fill()
   c.fillStyle='#d5ddec';c.beginPath();c.ellipse(161,432,44,35,0,Math.PI,2*Math.PI);c.fill()
  }
  if(index===3){
   c.fillStyle='#f5edd7';c.fillRect(72,334,37,117);c.fillRect(65,341,51,13)
   c.fillStyle='#ad4a44';c.fillRect(72,381,37,20);c.fillRect(69,316,43,19)
  }
 }
 for(let k=0;k<4;k++){
  c.fillStyle=['#8cbbc9','#476eac','#265296','#14396a'][k]
  c.beginPath();c.moveTo(0,468+k*28);c.quadraticCurveTo(105,396+k*41,216,472+k*30);c.lineTo(216,600);c.lineTo(0,600);c.fill()
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 const p=new T.Mesh(new T.PlaneGeometry(.677,1.99),new T.MeshBasicMaterial({map:texture}))
 const [x,z]=f.P(u,v)
 p.position.set(x,1.51,z);p.rotation.y=-Math.PI/2-f.a
 details.add(p)
}
export function gateShelter(draw){
 const f=draw.room(153.4,47.5,-.423),{B,S,M,slab,P}=f
 const cream=0xe6ce9f,trim=0x344754,steel=0xc5cdcf,start=-24.26,step=4.03
 const mid=start+step*2.5
 // Continue the gate road to its existing approach and open the footpath.
 B(-.28,-14.57,9.31,25.27,.015,.044,0x737d86,false)
 for(let s of [-1,1])B(-.28+s*4.24,-14.57,.091,25.22,.062,.009,0xdbdbce,false)
 B(7.58,-14.72,6.37,24.92,.019,.077,0xbcbab0,false)
 for(let i=0;i<20;i++)B(7.54,-26.59+i*1.26,6.31,.028,.096,.005,0x8d9394,false)
 B(4.46,-14.56,.166,25.27,.033,.084,0xd5d3c6,false)
 B(6.99,mid,4,step*5+.48,3.18,.178,cream)
 B(6.99,mid,4.23,step*5+.77,3.356,.175,trim)
 B(6.99,mid,4.15,step*5+.7,3.534,.063,0x8597a0)
 S(6.99,mid,4,step*5+.58,3.18,3.6)
 for(let j=0;j<=5;j++){
  const v=start+step*j
  for(const u of [5.32,8.67]){
   slab(u,v,.37,.34,.093,3.102,cream)
   B(u,v,.38,.355,.091,.187,0xb5b0a0)
  }
  if(!j)continue
  const z=v-step/2
  f.lamp(7,z,3.18,.51,.5)
  slab(8.56,z,.52,3.72,.09,.419,0xc9caca)
  B(8.56,z,.56,3.71,.503,.062,0xe3dfd6)
  if(j===1||j===3||j===5){
   const x=j===1?5.32:j===3?5.32:8.73
   for(let k=0;k<11;k++)B(x,z+(k-5)*.337,.045,.049,.46,2.73,steel)
   if(j===1){
    for(let k=0;k<43;k++){
     const h=.28+.206*Math.sin(k*.156)+.116*Math.sin(k*.417)
     M(5.27,z+(k-21)*.082,.134,.086,.487,h,0x276db4)
    }
    draw.inscription(...P(5.12,start+.015),f.a+Math.PI/2,2.94,1.02,.263,'共建风雨长廊','#2461a5')
   }
   if(j===3){
    slab(x,z,.32,3.7,.09,.32,cream)
    S(x,z,.147,3.73,.38,3.18)
    for(let k=0;k<4;k++){
     const v=z+(k-1.5)*.87
     B(5.244,v,.062,.728,.48,2.07,0xe4e5e3)
     panel(f,draw.details,5.205,v,k)
    }
   }
   if(j!==3){
    for(let i=0;i<7;i++)B(x,z,.044,3.73,.7+i*.385,.04,steel)
    S(x,z,.108,3.72,.45,3.18)
   }
  }
  if(j===1||j===4){
   slab(5.32,z,.51,3.72,.099,.367,0xc2c5c4)
   B(5.32,z,.563,3.75,.45,.07,0xeae9dd)
  }
 }
 for(let i=0;i<38;i++){
  const [x,z]=P(9.69+.12*Math.sin(i),start+.55*i)
  draw.add(draw.orbG,x,.31,z,.564,.32+.09*Math.cos(i*2),.53,i%2?0x538254:0x709957)
  if(i%3)draw.add(draw.orbG,x-.14,.591,z,.095,.082,.088,0xdf756f)
 }
 f.stop('rain','北门外 · 风雨长廊','从路口沿长廊看向校门，两侧有展板和长凳',1.65,-24.83,.095,.48,{eye:true,tilt:-.023})
 f.stop('rain-walk','风雨长廊内','沿廊下步道往校门方向走',6.91,-25.51,.095,0,{minor:true,eye:true})
 f.finish()
}
