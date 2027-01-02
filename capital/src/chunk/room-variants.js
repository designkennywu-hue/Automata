// Vary the working space as well as the contents of the shelves.
import {wood,metal,linen,brass,stone,china,ink,bronze,paper,rust,steel,walnut,
  honey,mist,lamp,shade,green,blue,porcelain} from './room-kit.js';

export function secondary(f,S,K,{stack,box,board,deskLamp,ledger,record}){
  const {b,emit,cyl,lit,counter,bench,screen,plant,roll,stool}=K;
  const {type:t,flip:F,H,accent:A}=S;
  const length=f.extra-1.274,center=-3.667-length/2;
  for(const q of [-1,1]){
    const x=q*2.724;
    b(x,.797,center,.165,.077,length,walnut);
    if(t==='radio'){
      for(let i=0,n=Math.ceil(length/.117);i<n;i++){
        const d=.044+.146*roll();
        b(q*(2.826-d/2),.936,center+length*((i+.5)/n-.5),d,1.84,.093,i%3?ink:walnut,wood);
      }
      lit(q*2.647,2.795,center,.036,.033,length,[.87,.29,.176],3.27);
    }else if(t==='home'||t==='book'||t==='lounge'){
      for(let j=0;j<3;j++){
        const z=center+length*(j-1)*.328;
        b(x,1.169,z,.103,.948,length*.279,walnut);
        b(q*2.661,1.205,z,.032,.858,length*.247,paper,linen);
        b(q*2.637,1.305,z,.024,.647,length*.213,j===1?green:blue,linen);
        for(let i=-2;i<=2;i++)b(q*2.621,1.301,z+i*length*.039,.016,.129+.286*roll(),length*.041,honey,linen);
      }
    }else if(t==='garden'){
      for(let j=-1;j<=1;j++)plant(2.473*q,.835,center+length*j*.326,.453,A);
    }else{
      for(const y of [1.077,1.661,2.253]){
        b(q*2.563,y,center,.498,.061,length,steel,metal);
        const n=Math.floor(length/.438);
        for(let j=0;j<n;j++)if(roll()>.19)box(q*2.578,y+.063,center+length*((j+.5)/n-.5),.402,.371,.237+.19*roll(),honey);
      }
    }
  }
  if(t==='book'||t==='home'||t==='lounge'){
    b(0,.003,center,3.717,.019,length,shade(A,.58),linen);
    for(const q of [-1,1]){
      b(0,.023,center+q*(length/2-.12),3.516,.004,.045,paper,linen);
      b(q*1.758,.023,center,.03,.004,length-.218,paper,linen);
    }
    if(t==='book'){
      bench(-1.61*F,center,.985,-1,green);
      cyl(-2.298*F,0,center-.213,.274,.074,bronze,brass);
      cyl(-2.298*F,.064,center-.213,.029,1.466,bronze,brass);
      emit('inShade',-2.298*F,1.426,center-.213,.521,.262,.521,paper,linen);
      lit(-2.298*F,1.424,center-.213,.201,.022,.191,lamp,2.62);
    }
  }
}

export function espresso(S,K,{board,stack}){
  const {flip:F,partition:v,H,accent:A}=S;
  const {b,cyl,emit,mug,counter,bench,table,pendant,plant,lit}=K;
  const x=2.473*F;
  counter(x,.587,2.521,.968,.95,A,honey);
  b(x,.951,.47,1.207,.123,.519,steel,metal);
  b(x,1.038,.282,1.18,.419,.186,ink,metal);
  b(x,1.369,.454,1.231,.174,.544,steel,metal);
  for(const q of [-1,1]){
    const a=x+q*.292;
    mug(a,1.074,.578);
    cyl(a,1.289,.574,.151,.093,bronze,brass);
    b(a+q*.126,1.318,.619,.239,.044,.041,ink,metal);
    for(let j=-1;j<=1;j++)lit(a+j*.084,1.448,.731,.034,.036,.012,j?lamp:rust,1.86);
    pendant(a+q*.465,2.217,.853,H,0);
  }
  for(let j=0;j<6;j++)mug(x+(j-2.5)*.172,1.547,.471);
  for(let i=0;i<2;i++){
    const z=.341+i*1.799;
    bench(-2.536*F,z,2.027,-1,A);
    table(-2.536*F,z+.707,.696,.864);
    pendant(-2.536*F,2.259,z+.707,H,0);
  }
  plant(-3.628*F,0,1.413,.913);
  board(-2.42*F,1.31,v+.141,2.24,.999);
  stack(-2.479*F,-3.114,2.456,4,'bread');
  counter(x,-2.881,2.437,.74,.923,steel);
  for(let j=-2;j<=2;j++)emit('inJar',x+j*.43,.925,-2.829,.281,.41,.281,j%2?paper:green,china);
}

export function dispatch(S,K,{stack,box,crates,board}){
  const {b,cyl,lit,counter,screen,roll}=K;
  const {flip:F,partition:v,H,accent:A}=S;
  const x=-2.413*F;
  // Roller bed with staggered loads, scanner arch and dispatch lockers.
  for(const q of [-1,1]){
    b(x+q*.473,.728,1.116,.074,.177,3.653,steel,metal);
    for(const z of [-.403,1.081,2.728])b(x+q*.461,0,z,.084,.789,.094,ink,metal);
    b(x+q*.543,.728,.531,.092,1.3,.197,honey,metal);
  }
  for(let j=0;j<29;j++){
    const z=-.57+j*.121;
    b(x,.79,z,.881,.079,.093,mist,metal);
  }
  b(x,2.015,.531,1.173,.156,.197,honey,metal);
  lit(x,1.991,.531,.916,.037,.057,rust,2.8);
  for(const z of [-.17,1.188,2.249])box(x,.872,z,.57+.145*roll(),.644,.322+roll()*.251,honey);
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const u=2.561*F+(i-1.5)*.566,y=.089+j*.471;
    b(u,y,v+.414,.554,.458,.591,j%2?A:steel,metal);
    b(u+.182,y+.209,v+.721,.098,.053,.041,ink,metal);
  }
  counter(2.537*F,2.224,2.428,.724,.924,walnut);
  screen(2.667*F,.927,2.223);
  stack(-2.521*F,-3.082,2.379,4,'stock');crates(2.484*F,-2.471);
  board(2.513*F,1.436,-3.27,2.178,1.11);
  lit(x,H-.169,1.084,.121,.044,3.124,paper,3.6);
}

export function radioBooth(S,K,{pilot,record,turntable,board,stack}){
  const {biome,flip:F,partition:v,H}=S;
  const {b,lit,bench,cyl,table,stool,screen,counter}=K;
  const x=(biome==='future'?-2.593:2.54)*F;
  if(biome==='future'){
    bench(-x,.046,2.21,-1,blue);
    table(-x,1.217,.59,.871);
    for(let j=-2;j<=2;j++)record(-x+j*.449,1.402+.218*(j%2),v+.216,.394);
    for(let j=-1;j<=1;j++){
      const u=x+j*.786;
      counter(u,.788+j*j*.398,.772,.742,.839,steel);
      screen(u,.839,.759+j*j*.398,.636);
      for(let i=-3;i<=3;i++)b(u+i*.09,.847,1.069+j*j*.398,.041,.024,.137,ink,metal);
    }
    stool(x,1.726,.501);
  }else{
    for(let j=-1;j<=1;j++){
      const z=1.22+j*1.167;
      counter(x,z,.991,1.038,.889,walnut);
      turntable(x,z,.892);
      stool(x-F*.931,z,.51);
    }
    for(let j=0;j<2;j++){
      const u=-x+(j-.5)*1.195;
      b(u,0,.292,1.08,2.247,.794,ink,metal);
      for(const h of [.196,1.227])record(u,h,.723,.837);
    }
    board(-x,1.302,-3.227,2.23,1.187);
  }
  pilot(x,-2.771);stack(-x,-3.105,2.364,4,'files');
  for(const q of [-1,1])lit(q*2.244,H-.224,1.074,2.519,.04,.127,[.423,.731,1],2.273);
}
