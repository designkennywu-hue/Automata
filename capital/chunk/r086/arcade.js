import {glow} from './geometry.js'
export function arcade(g,arch){
 const {box:B,bar,R,pick,rand}=g
 const brass=0xb57136,copper=0x874421,cream=0xe0cca5,steel=0x3c4c56,black=0x121a22
 for(let s of [-1,1]){
  const {prism:P,at}=arch.frame(s<0?-8:13,17,s*Math.PI/2)
  for(let i=-2;i<4;i++){
   let u=i*2.42
   for(let k=0;k<8;k++){
    let y=3.41+k*3.08,H=2.77,d=R(.24,1.09)
    if(y>18)d-=.41
    let mat=pick(s<0?[brass,copper,brass,steel]:[steel,steel,black,copper])
    P(u,y,-d+.3,2.38,H,.67,mat)
    P(u,y+.22,-d-.06,2.17,2.12,.09,pick([0x131a25,0x345361,0x426274,0x172e3c]))
    for(let j=-3;j<=3;j++)P(u+j*.36,y+.18,-d-.126,.047,2.25,.082,j%3===0?mat:black)
    for(let Y of [.12,.26,1.72,2.31,2.4])P(u,y+Y,-d-.16,2.42,.068,.18,Y===2.31?brass:steel)
    P(u,y+2.62,-d-.18,2.37,.16,.64,mat)
    P(u,y+2.54,-d-.47,2.27,.078,.076,rand()<.35?glow(0xffc079):cream)
    for(let j=0;j<7;j++){
     P(u-1.04+j*.34,y+.06,-d-.3,.29,.09,.16,j===2?cream:steel)
     if(rand()<.23)P(u-.9+j*.32,y+1.92,-d-.118,.19,.18,.015,glow(pick([0xec8946,0xffb75b,0xffdfa9])))
    }
   }
   if(i%2===0)for(let j=0;j<4;j++){
    let X=u-1+j*.15,depth=1.3+.12*Math.cos(j)
    P(X,1,-depth,.111,27+j*.24,.14,[copper,black,brass,steel][j])
    for(let Y=2;Y<27;Y+=1.25)P(X,Y,-depth,.162,.06,.19,cream)
   }
  }
  // Bundled utility runs and cantilever braces under the balcony returns.
  for(let y of [4.4,6.8,11.3,16.8,23.1]){
   for(let j=0;j<5;j++)P(1.7,y+j*.083,-1.47,13.6,.059,.085,pick([black,brass,cream,copper]))
   for(let i=-4;i<=8;i++)bar(at(i,y-.49,-.84),at(i,y,-1.48),.061,steel)
  }
 }
}
