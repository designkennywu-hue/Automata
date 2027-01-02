// Back of house. A trolley parks beside the lift core, tight to the staff
// door and away from the landing and centre aisle. Its width is derived
// from the strip left by the measured shop and the supporting piers.
import {metal,brass,wood,stone,linen,ink,mist,paper,steel,bronze,green,honey,walnut,blue,rust,lamp} from './room-kit.js';

export function receiving(f,S,K,V,gap,face,pitch,lobby){
  const {b,lit,emit}=K,{back,levels}=V;
  const metro=S.biome==='towers',market=S.biome==='suburb';
  const x=-(gap+(face-gap)*.5),z=back+.932;
  const tint=market?green:metro?blue:walnut;
  if(!V.alder){
    b(x,.029,back+.337,1.858,2.936,.201,ink,metal);
    b(x,.082,back+.454,1.692,2.641,.069,tint,metal);
    for(const q of [-1,1]){
      b(x+.391*q,.142,back+.505,.749,.439,.042,steel,metal);
      b(x+.391*q,1.455,back+.516,.271,.562,.034,ink,metal);
      b(x+.391*q,1.489,back+.543,.209,.48,.014,mist,metal);
      b(x+.131*q,.909,back+.556,.042,.344,.077,bronze,brass);
    }
    b(x,.061,back+.504,.025,2.631,.046,ink,metal);
    b(x,2.698,back+.552,1.883,.101,.307,tint,metal);
    lit(x,2.674,back+.636,1.461,.031,.062,lamp,2.463);
    K.plaque(x,2.246,back+.542,1.378,18,blue);
  }
  // The open side of the cage faces the stock handler. Slots, folding
  // handles and rubber wheels stay separate from the crates they carry.
  const u=x+(V.alder?.726:.469),v=z+.246,frame=metro?bronze:steel;
  b(u,.151,v,.781,.072,1.067,frame,metal);
  for(const q of [-1,1]){
    for(const r of [-1,1]){
      const X=u+.328*q,Z=v+.438*r;
      b(X,.059,Z,.044,.114,.064,steel,metal);
      emit('disc',X,.013,Z,.122,.122,.059,ink,metal,Math.PI/2);
      b(X,.219,Z,.033,1.16,.036,frame,metal);
    }
    for(const h of [.492,.916,1.351])b(u+.327*q,h,v,.04,.039,.899,frame,metal);
  }
  for(const h of [.291,.866,1.35])b(u,h,v-.438,.691,.046,.033,frame,metal);
  for(let j=0;j<(market?3:2);j++){
    const h=.223+j*.311;
    const c=market?(j%2?green:rust):metro?ink:honey;
    b(u,h,v,.591,.277,.813,c,market||metro?metal:wood);
    b(u,h+.261,v,.608,.048,.826,metro?steel:c,metal);
    b(u,h+.086,v+.411,.177,.103,.016,paper,linen);
    if(market)for(let n=-2;n<=2;n++)b(u+.108*n,h+.152,v+.418,.066,.063,.027,ink,metal);
    else for(let k=-1;k<=1;k+=2)b(u+.193*k,h,v,.032,.314,.836,metro?bronze:mist,metal);
  }
  for(let q of [-1,1])b(u+q*.446,.001,v,.029,.006,1.272,honey,metal);
  f.mark('receiving trolley',u,v+.365,.871);
  if(!V.alder)f.mark('dispatch doors',x-.424,back+.579,1.111);
  // A floor call light, fluted elevator piers and a destination board.
  if(!V.alder)for(let j=0;j<levels;j++){
    const y=j*pitch;
    if(j===levels-1){
      for(const q of [-1,1])b(q*1.851,y+2.863,lobby+.167,2.158,.499,.142,tint,metal);
    }else{
      b(0,y+2.863,lobby+.167,5.86,.499,.142,tint,metal);
      K.plaque(0,y+2.943,lobby+.273,1.293,30,tint);
    }
    for(const q of [-1,1]){
      for(let i=0;i<4;i++)b(q*(1.138+.321*i),y+3.051,lobby+.271,.145,.082,.034,i===j?lamp:bronze,i===j?7:brass,0,i===j?1.291:.376,148);
      if(metro){
        b(q*2.653,y+.073,lobby+.139,.315,2.843,.174,[.243,.276,.268],stone|128);
        for(let k=0;k<3;k++)b(q*(2.551+k*.097),y+.112,lobby+.239,.037,2.744,.063,bronze,brass);
      }
    }
  }
  const board=gap+.954;
  b(board,.068,back+.463,1.526,2.507,.127,ink,metal);
  for(let j=0;j<4;j++){
    const title=[18,15,13,10];
    K.plaque(board,.523+j*.43,back+.563,1.252,title[j],j===0?tint:blue);
  }
  lit(board,2.408,back+.568,1.303,.029,.052,lamp,2.176);
  f.mark('mall directory',board,back+.584,1.324);
  // Move to the public side of the cart, clear of the delivery leaf.
  f.freightRoute=[...f.route.slice(0,3),[0,back+4.1],[u,back+4.1],[u,v+1.255]];
  f.special.receiving=[x-.083,back+3.521,1.439,-9,8,70];
  if(market&&V.d>25){
    // Short sections of seat leave space for bags, strollers and trolleys.
    const X=gap-1.369;
    for(const [q,k] of [[-1,1],[1,-1]]){
      const U=q*X,z0=-8.343+k*1.648;
      b(U,.067,z0,1.06,.291,.809,walnut);
      for(let i=-4;i<=4;i++)b(U+i*.115,.363,z0,.101,.061,.814,honey);
      b(U,.433,z0-k*.377,1.061,.317,.059,green,metal);
      f.mark('nursery bench',U,z0,.423);
    }
  }
}
