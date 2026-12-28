// Counter faces the open bay. The back of the kiosk fits under the high
// end of the flight, with its service opening facing the one-storey door.
export function teaShop(draw){
 const pi=Math.PI,shop=draw.room(246.78,251.02,-pi/2)
 const {B,M,tag,P}=shop
 const pine=0x175448,deep=0x153f38,cream=0xffedc1,oak=0xbc804e,brass=0xe5b675
 // Keep the sloping underside of the steps visible above the valance.
 draw.local(245.31,250.94).S(0,0,3.24,2.58,0,1.28)
 B(0,-1.17,2.22,.13,.1,2.66,deep)
 B(0,-.56,2.2,1.24,.1,.93,pine)
 for(const s of [-1,1]){
  B(s*1.05,-.58,.13,1.21,.11,2.12,pine)
  B(s*1.05,.05,.13,.15,.11,2.15,oak)
 }
 for(let j=0;j<20;j++)M((j-9.5)*.107,.08,.076,.065,.19,.82,0xd89d61)
 B(0,.05,2.27,.19,.106,.102,deep)
 B(0,.015,2.37,.48,1.02,.087,cream)
 B(0,.254,2.37,.032,1.022,.049,brass)
 B(0,0,2.37,.2,1.939,.437,deep)
 tag(-.12,.113,2.16,1.99,.401,0,'手 作 奶 茶','#164b40','#ffefbc')
 for(let i=0;i<12;i++){
  const u=(i-5.5)*.195
  M(u,.143,.195,.33,1.914,.075,i%2?0x427b68:cream)
  M(u,.293,.195,.05,1.847,.119,i%2?0x427b68:cream)
 }
 M(0,.108,2.17,.064,1.903,.024,0xffefa8,0,true)
 for(const [u,text] of [[-.55,'点 单'],[.55,'取 餐']]){
  M(u,.112,.562,.041,.475,.273,pine)
  tag(u,.138,.612,.54,.25,0,text,'#255847','#fff5cf')
 }
 M(0,-.855,2,.46,1,.09,0xdddcd6)
 for(let j=-1;j<=1;j++){
  const u=j*.609
  tag(u,-1.092,1.742,.603,.248,0,['珍珠奶茶','柠檬红茶','茉莉奶绿'][j+1],'#fff0ce','#234839')
  draw.tube(...P(u,-.839),.153,1.094,.387,j?0xa5b0aa:0xe0cfac)
  draw.tube(...P(u,-.839),.17,1.481,.045,deep)
  M(u,-.681,.062,.094,1.178,.078,deep)
  const c=.54+.215*j
  draw.tube(...P(c,.032),.081,1.107,.221,[0xd69a63,0xe5bc65,0xb0c487][j+1])
  draw.tube(...P(c,.032),.083,1.108,.034,0x55372e)
  draw.tube(...P(c,.032),.091,1.32,.026,0xfff7e6)
  M(c,.032,.015,.016,1.344,.129,deep,0,false,j*.15)
 }
 M(-.56,.052,.387,.241,1.11,.052,deep)
 M(-.56,.046,.327,.085,1.161,.242,0x2a373e)
 M(-.56,.094,.287,.019,1.197,.171,0xb4dbb8,0,true)
 shop.zone(5,(u,v,y)=>u> -1.74&&u<.38&&v>0&&v<3.51&&y<1.61?.105:undefined,()=>'学生食堂 · 梯下奶茶店')
 shop.stop('milk-tea','弧梯下的奶茶店','小门出来就是奶茶窗口，身后是上楼的梯口',-.61,3.39,.105,pi-.18,{eye:true,tilt:-.082})
 shop.finish()
}
