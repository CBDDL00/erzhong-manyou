// One section for the visible stair, vertical collision, floor openings and
// half-landings. Stair centres follow the outer bays, dimensions are estimated.
const cream=0xe5e5df, stone=0xb4b9b6, nosing=0x6e7974, metal=0x81969b, oak=0x87603e
export function switchbacks(f,centres,w,d,h,n,long,options={}){
 const {half=2.04,front=1.04,turn=-2.98,back=-4.98,N=12}=options,run=front-turn
 const {S,B,M,tag,slab}=f
 const deck=options.deck||(k=>k?h*k+.063:long?.725:.095)
 const label=options.label||(k=>String(k+1))
 const spans=centres.map(c=>({c,l:c-half,r:c+half}))
 function surface(u,v,y){
  if(v<back||v>front)return
  const well=spans.find(b=>u>=b.l&&u<=b.r)
  if(!well)return
  const part=Math.max(0,Math.min(1,(front-v)/run))
  const ratio=v<turn?.5:u<well.c?Math.ceil(part*N)/(N*2):.5+Math.ceil((1-part)*N)/(N*2)
  for(let k=n-2;k>=0;k--){
   const rise=deck(k+1)-deck(k)
   const z=deck(k)+ratio*rise
   if(z<=y+.265)return z
  }
 }
 function plates(k){
  const y=deck(k)
  function tile(l,r,a,b){
   if(r-l<=.01||b-a<=.01)return
   const width=r-l,depth=b-a,u=(l+r)/2,v=(a+b)/2
   B(u,v,width,depth,y-.249,.246,0xd8dcd9)
   M(u,v,width,depth,y-.004,.006,0xe1dcd2)
   S(u,v,width,depth,y-.25,y-.003).deck=true
  }
  tile(-w,w,-d,back);tile(-w,w,front,d)
  let last=-w
  for(const {l,r} of spans){tile(last,l,back,front);last=r}
  tile(last,w,back,front)
 }
 function render(){
  const bottom=deck(0),cap=deck(n-1)+h-.28
  for(const {c,l,r} of spans){
   // White return walls. The side facing the passage is completely open.
   for(const u of [l-.075,r+.075]){
    slab(u,(back+front)/2,.15,front-back+.13,bottom,cap-bottom,cream)
   }
   slab(c,back-.072,2*half,.15,bottom,cap-bottom,cream)
   S(c,(turn+front)/2,.105,run,bottom,deck(n-1)+1.09)
   slab(c+half/2,front-.048,half,.093,bottom,deck(1)-bottom-(options.toeClearance??.26),cream)
   // Stop pedestrians from walking over the void at the top landing.
   S(c-half/2,front,half,.09,deck(n-1),deck(n-1)+1.2)
   M(c-half/2,front,half,.1,deck(n-1)+1.03,.075,oak)
   for(let i=0;i<10;i++)M(l+.1+i*.2,front,.042,.044,deck(n-1),1.04,metal)
   for(let k=0;k<n;k++){
    const y=deck(k),next=deck(k+1)
    const head=next-.315
    B(c,front+.015,half*2+.32,.24,head-.345,.43,cream)
    tag(c,front+.15,head-.17,1.92,.315,0,label(k)+(options.label?'  ·  楼梯':' 层  ·  楼梯'),'#305953','#f8f6e9')
    f.lamp(c,front+.62,head,1.24,.194)
    if(k===n-1)break
    const rise=(next-y)/2,mid=y+rise
    B(c,(back+turn)/2,half*2,turn-back,mid-.216,.215,stone)
    M(c,(back+turn)/2,half*2,turn-back,mid-.003,.007,0xc8c8c1)
    S(c,(back+turn)/2,half*2,turn-back,mid-.21,mid-.004).deck=true
    tag(c,back+.02,mid+1.48,1.29,.55,0,label(k)+' ↱ '+label(k+1),'#30615e','#ffffff')
    f.lamp(c,turn-.92,mid+next-y-.34,1.13,.2)
    for(let side of [-1,1]){
     const u=c+side*half/2,start=side<0?y:mid
     for(let j=0;j<N;j++){
      const v=(turn+front)/2+side*((j+.5)/N-.5)*run,top=start+rise*(j+1)/N
      B(u,v,half-.035,run/N+.008,top-.225,.224,stone)
      M(u,v-side*.126,half-.055,.058,top,.006,nosing)
      M(u,v-side*.085,half-.055,.014,top,.007,0xeae5cd)
      S(u,v,half-.035,run/N,top-.219,top-.004).riser=true
      if(j%2===0)M(c+side*.074,v,.048,.051,top,.945,metal)
     }
     // Sloped handrails on the open edge and wall. A solid toe beam
     // under each run closes the gaps between successive tread blocks.
     const z=(turn+front)/2,len=Math.hypot(run,rise),angle=side*Math.atan2(rise,run)
     M(u,z,len,half-.045,start+rise*.5-.196,.144,cream,Math.PI/2,false,angle)
     for(let x of [c+side*.071,c+side*(half-.09)]){
      M(x,z,len,.075,start+rise*.5+.976,.075,oak,Math.PI/2,false,angle)
      M(x,z,len,.04,start+rise*.5+.52,.04,metal,Math.PI/2,false,angle)
     }
    }
   }
  }
 }
 return {deck,surface,plates,render}
}
