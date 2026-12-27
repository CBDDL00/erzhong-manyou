// Details measured relative to the gate and the edge of the carriageway.
// Keep all three crossings and the auditorium canopy clear.
const chalk=0xf3f2eb, steel=0x909fa7, pane=0x344858, ink=0x303439,pi=Math.PI
export function gateReturn(draw,outline,H){
 const {frame,steps,add,boxG}=draw
 for(const i of [2,3,4]){
  const f=frame(outline[i],outline[i+1]),{B,S,w}=f
  const bays=i===2?3:2,pitch=w/bays
  B(0,.21,w+.42,.62,H-.15,.73,chalk)
  B(0,.29,w+.53,.99,H+.55,.16,0xe4e4de)
  B(0,.135,w+.075,.47,3.19,1.04,chalk)
  B(0,.217,w+.28,.751,3.12,.15,0xbac0c0)
  B(0,.28,w+.43,.94,4.08,.16,chalk)
  B(0,.06,w,.169,4.19,2.68,pane)
  for(let j=0;j<bays;j++){
   const u=pitch*(j+.5)-w/2
   B(u,.14,pitch-.25,.056,4.26,2.41,(i+j)%2?0x527183:0x4d6575)
   for(let l=-1;l<=1;l++)B(u+l*pitch/4,.19,.064,.088,4.22,2.58,ink)
   B(u,.205,pitch,.066,6.16,.068,ink)
   B(u-pitch/2,.152,.284,.411,3.19,3.74,chalk)
   B(u-pitch/2,.176,.311,.43,0,3.22,chalk)
   if(i===2&&j===2){
    // A landing and short run of steps in the recess beside the grille.
    B(u,.03,2.48,.107,.69,2.47,pane)
    for(const t of [-1,1]){
     B(u+t*1.214,.107,.107,.19,.69,2.45,ink)
     B(u+t*.126,.119,.061,.135,1.28,.61,steel)
     for(const v of [.21,.68,1.18])B(u+t*1.28,v,.055,.051,.93-v*.535,.88,steel)
     const [x,z]=f.P(u+t*1.28,.711)
     for(const y of [1.07,1.37])add(boxG,x,y,z,1.41,.055,.062,steel,f.a+pi/2,0,-.472)
     S(u+t*1.28,.692,.072,1.217,.12,1.49)
    }
    B(u,.089,.095,.087,.69,2.49,ink)
    for(let k=0;k<4;k++){
     const v=1.128-k*.318,h=.095+.158*(k+1),[x,z]=f.P(u,v)
     B(u,v,2.68,.322,0,h,0xb4b2a6)
     B(u,v+.127,2.64,.035,h,.007,0x6c6b65)
     steps.push({x,z,a:f.a,hw:1.337,hd:.164,y:h})
    }
   }else if(i===2){
    B(u,.03,pitch-.28,.09,.17,2.88,0x374044)
    for(let k=-10;k<=10;k++)B(u+k*.137,.17,.04,.11,.17,2.88,0x86908e)
    for(const y of [.19,.94,2.24,3.02])B(u,.187,pitch-.22,.096,y,.068,0x656f71)
   }else{
    B(u,.07,pitch-.195,.151,0,3.14,0xe0e2df)
    B(u,.16,pitch-.6,.17,1.13,1.64,pane)
    for(let k=-1;k<=1;k++)B(u+k*.635,.26,.065,.099,1.14,1.62,ink)
    B(u,.26,pitch-.32,.35,1.04,.15,chalk)
   }
  }
 }
}
export function avenueDetails(draw,m){
 const {local,boxG,add,orbG,roundG,sign,tube,rooms}=draw
 const {P,B,S}=m
 const yellow=0xeabb48
 // Keep the two paths flanking the auditorium clear at their actual
 // crossings, u = -19.70 and 19.18 in this street frame.
 for(const [start,n] of [[-27.16,3],[-17.81,7],[-.57,6],[14.87,1],[21.1,2]]){
  const v=-2.712
  for(let k=0;k<=n;k++){
   const u=start+1.87*k
   B(u,v,.42,.338,.069,.164,yellow)
   B(u,v,.334,.264,.231,.139,ink)
   B(u,v,.276,.207,.368,.324,yellow)
   if(k===n)continue
   for(const y of [.265,.516]){
    B(u+.935,v,1.87,.054,y,.051,ink)
    for(const off of [.462,1.393])B(u+off,v,.401,.059,y-.003,.057,yellow)
   }
  }
  S(start+.935*n,v,n*1.87+.24,.223,.068,.693)
 }
 // The boards face the lane. Diagonal rails project past the edges
 // of the paper cases so daylight passes between them.
 for(const s of [-1,1]){
  const locations=s<0?[-27.25,-23.38,-16.13,6.97,10.84,14.71]:[-16.16,-12.06,-8.01,-3.96,.09,4.14]
  for(const [j,u] of locations.entries()){
   const v=s*6.61, f=local(...P(u,v),m.a+(s<0?0:pi)),red=0x992e2a
   f.B(0,0,2.565,.177,.59,1.67,red)
   f.B(0,.107,2.368,.067,.711,1.41,0xebd7ba)
   f.B(0,.15,2.213,.035,1.86,.186,0xb54c42)
   f.S(0,0,3.63,.187,.052,2.39)
   for(const side of [-1,1]){
    const x=side*1.53
    f.B(x,0,.662,.335,.06,.23,0xc4bbaa)
    for(const t of [-1,1])f.B(x+t*.248,0,.068,.134,.18,2.29,red)
    for(const y of [.31,2.366])f.B(x,0,.55,.112,y,.081,red)
    const [px,pz]=f.P(x,0)
    for(let k=0;k<5;k++)for(const t of [-1,1])add(boxG,px,.542+k*.41,pz,.621,.048,.074,red,f.a,0,t*.72,false)
    for(let i=0;i<4;i++){
     const a=side*(.29+i*.172),p=f.P(a,0)
     add(boxG,p[0],2.38,p[1],.384,.047,.064,red,f.a,0,side*.79,false)
    }
   }
   for(let k=-1;k<=1;k++){
    const x=k*.734
    f.B(x,.159,.657,.037,.771,.99,k===j%3-1?0xccd9cf:0xf9efdf)
    f.B(x,.183,.556,.028,1.406,.295,(k+j)%2?0xb97f71:0x8499a3)
    for(let i=0;i<5;i++)f.B(x,.187,.577-i*.021,.031,.873+.103*i,.029,0x92827e,false)
   }
   for(let i=-4;i<=4;i++){
    const [px,pz]=P(u+i*.415,v+s*.454)
    add(orbG,px,.34,pz,.37,.42+.036*(i%3),.535,i%2?0x5b7c40:0x41663e,i)
   }
  }
 }
 const [x,z]=P(-10.19,5.03),a=m.a+pi/2
 tube(x,z,.048,0,2.98,steel)
 for(const [y,r,tint] of [[2.271,.435,0xb7413b],[2.271,.372,chalk],[3.115,.35,0xb7413b],[3.115,.281,chalk]]){
  const [px,pz]=P(-10.19+(tint===chalk?-.048:0),5.03)
  add(roundG,px,y,pz,r,.061,r,tint,a,pi/2)
 }
 sign([x-.105*Math.cos(m.a),2.27,z-.105*Math.sin(m.a)],.49,.667,a,'5',null,'#242629')
 sign([x-.105*Math.cos(m.a),3.115,z-.105*Math.sin(m.a)],.51,.37,a,'慢',null,'#332824')
 const [px,pz]=P(21.75,-6.11)
 B(21.75,-6.11,1.24,1.24,.062,.166,0xb9b6ac)
 B(21.75,-6.11,.89,.89,.22,1.07,0x8a9391)
 B(21.75,-6.11,1.09,1.09,1.25,.131,0xc3c5bc)
 S(21.75,-6.11,1.02,1.02,.04,2.3)
 for(const t of [-1,1])add(orbG,px,2.046,pz,.262,.863,.231,t>0?0x94978c:0x626d69,m.a,0,t*.474)
 rooms.room(m.x,m.z,m.a).stop('avenue','立德路 · 进校步道','沿黄黑分隔墩走向艺术楼',-26.48,-3.68,.095,1.438,{eye:true,tilt:-.04})
}
