import {doubleDoor} from './swing-doors'

// The north bridge meets the glass bay. The foyer behind it is inferred
// from the existing columns and leaves the south end open to the arcade.
export function boyaEntrance(draw,wing,deck){
 const north=wing.at(-1),corner=wing.at(-3),rear=wing.at(-4)
 const end=[161.1,rear[1]+(corner[1]-rear[1])*(161.1-rear[0])/(corner[0]-rear[0])]
 const core=[...wing.slice(0,-3),end,[161.1,127.32],north]
 draw.poly(core,0,deck,0xe9ebe6)
 draw.obstacle(core,.007,deck)
 const f=draw.room(167.65,129.72,Math.PI/2)
 const {B,M,slab,lamp,tag,stop}=f
 const tile=0xeeefeb,frame=0x29363c,pane=0x526773
 // In the local frame u runs along the facade and v points indoors.
 slab(-2.37,3.18,.21,6.81,0,deck,tile)
 slab(3.99,.2,4.28,.52,0,14.32,tile)
 slab(-2.32,0,1.05,.45,0,14.32,tile)
 B(0,0,3.83,.47,3.31,11.05,tile)
 B(.09,2.99,5.02,6.93,3.39,.31,tile)
 for(let k=0;k<4;k++){
  const y=3.48+k*2.68
  for(let j=-2;j<=2;j++){
   B(j*.804,-.38,.81,.33,y,2.68,frame)
   B(j*.804,-.56,.73,.054,y+.073,2.532,(k+j)%3?0x9caeb4:0x819798)
   B(j*.804,-.604,.776,.056,y+1.84,.063,frame)
  }
  for(let u of [3.03,4.66])B(u,-.081,.93,.079,1.69+3.37*k,.47,0x37434a)
 }
 for(let j=0;j<2;j++){
  B(2.82+j*.85,-.103,.68,.037,.53,.88,0xf3ead6)
  B(2.82+j*.85,-.126,.68,.023,1.26,.12,j?0x40749a:0xba5140)
  for(let k=0;k<4;k++)B(2.82+j*.85,-.13,.48,.025,.83+k*.087,.023,0x7a8381)
 }
 B(0,-.31,4.15,.79,3.33,.16,frame)
 B(0,-.32,4.16,.78,14.18,.17,tile)
 // Fixed sidelights and a transom surround the two moving leaves.
 for(const t of [-1,1]){
  slab(1.51*t,0,.84,.15,.06,2.74,frame)
  B(1.51*t,-.083,.7,.04,.23,2.47,pane)
  B(1.51*t,-.12,.72,.06,1.08,.098,0x487899)
  B(1.51*t,-.126,.47,.018,1.55,.62,0xe5e8e6)
 }
 doubleDoor(draw,f,0,0,0,2.24,2.58,'glass')
 B(0,0,3.88,.21,2.79,.54,frame)
 for(let j=-2;j<=2;j++)B(j*.756,-.124,.699,.048,2.85,.41,pane)
 tag(0,-.167,3.06,1.86,.48,Math.PI,'博 雅 楼',null,'#fff5cd')
 B(0,0,3.87,.58,.08,.017,0x9b9487)
 B(0,-1.93,4.92,3.54,.034,.057,0xd5c8ab)
 for(let i=-2;i<=2;i++)B(i*.94,-1.94,.014,3.52,.091,.003,0xaaa695)
 B(1.83,3.29,8.22,6.52,.066,.026,0xd5cdbb)
 for(let i=0;i<8;i++)M(i-1.68,3.29,.015,6.49,.092,.002,0xa79f8d)
 for(let j=1;j<7;j++)M(1.83,j,8.17,.013,.092,.002,0xa79f8d)
 B(1.83,3.29,8.25,6.53,3.39,.27,tile)
 for(const u of [-.55,2.07,4.71])lamp(u,3.16,3.39,1.83)
 B(1.71,6.48,7.97,.12,.08,.24,0x727b79)
 B(.09,6.43,3.56,.14,1.07,1.24,0x385965)
 tag(.09,6.32,1.67,3.21,.56,Math.PI,'博雅楼   1F',null,'#fffbeb')
 tag(.09,6.32,1.29,2.1,.37,Math.PI,'←  架空层',null,'#d8e4dd')
 f.zone(9,(u,v,y)=>u> -2.24&&u<5.94&&v>0&&v<6.54&&y<2.9?.095:undefined,()=>'博雅楼 · 一层门厅')
 stop('boya-door','博雅楼 · 望月池入口','从北桥走近玻璃门，进门后左转通往架空层',0,-3.34,.162,0,{eye:true,tilt:.025})
 f.finish()
}
