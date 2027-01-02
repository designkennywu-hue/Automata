// Stand-alone fixtures for the open halls. Leave space on both sides of each
// central piece, with a cross aisle between the island and the rear cabinets.
import {wood,metal,linen,brass,stone,china,ink,bronze,paper,rust,steel,walnut,
  honey,mist,lamp,shade,green,blue,porcelain} from './room-kit.js';

function produce(S,K,{stack,board,ledger}){
  const {b,emit,cyl,lit,pendant,counter,screen,bottle,roll}=K;
  const {H,flip:F,accent:A}=S;
  counter(0,.116,1.507,1.976,.704,green,walnut);
  const fruit=[[.65,.041,.024],[.92,.43,.017],[.245,.39,.035],[.32,.047,.072],[.93,.656,.06],[.13,.27,.036]];
  for(let j=0;j<6;j++){
    const x=(j%2-.5)*.751,z=-.54+Math.floor(j/2)*.652;
    b(x,.706,z,.726,.05,.632,honey);
    for(const q of [-1,1]){
      b(x+q*.344,.748,z,.033,.185,.632,walnut);
      for(let t=0;t<2;t++)b(x,.756+.096*t,z+q*.298,.714,.069,.029,honey);
    }
    for(let h=0;h<3;h++)for(let i=0;i<5-h;i++)for(let k=0;k<4-h;k++){
      if(h===2&&roll()>.65)continue;
      const u=x+(i-2+h/2)*.125+.022*roll(),v=z+(k-1.5+h/2)*.131+.019*roll();
      const y=.754+h*.098,d=.114+.018*roll();
      emit('inFruit',u,y,v,d,d*1.04,d,shade(fruit[j],.71+.48*roll()),china);
      if(roll()>.66)cyl(u,y+d*.95,v,.009,.026,green,wood);
    }
    b(x,.784,z+.324,.195,.099,.022,paper,linen);
    b(x,.826,z+.336,.111,.014,.005,ink,linen);
  }
  for(const q of [-1,1]){
    const x=q*3.235;
    counter(x,.134,.925,3.86,1,walnut);
    for(let j=0;j<3;j++){
      const y=1+j*.421;
      b(x,y,.134,.884,.042,3.72,steel,metal);
      for(let i=0;i<13;i++)if(roll()>.13)bottle(x-q*.28,y+.044,-1.56+i*.273);
      lit(x-q*.35,y+.382,.132,.061,.038,3.6,lamp,2.5);
    }
    b(x,2.221,.134,.943,.21,3.74,A);
    for(let z of [-1.651,1.914])b(x,1,z,.911,1.254,.072,steel,metal);
    cyl(q*.609,2.474,.42,.031,H-2.474,bronze,brass);
    for(const z of [-.892,1.295])pendant(q*.824,2.404,z,H,1);
  }
  K.plaque(0,2.449,.42,1.713,20,A);
  stack(-F*2.46,-3.113,2.57,4,'stock');
  counter(F*2.394,-2.98,2.387,.644,.929,A);ledger(F*2.99,.932,-2.966);
  screen(F*1.923,.931,-2.977); board(F*2.424,1.651,-3.321,2.19,.986);
}

function rotunda(S,K,{stack,ledger,deskLamp}){
  const {b,emit,cyl,lit,books}=K;
  for(const [y,r,h,c,m] of [[0,1.106,.152,walnut,wood],[.146,.868,.556,honey,wood],
    [.668,1.341,.087,walnut,wood],[.744,1.389,.035,bronze,brass],[.775,1.372,.059,walnut,wood],
    [.83,1.294,.012,green,linen],[.84,.411,.244,walnut,wood],[1.072,.456,.055,bronze,brass]]){
    cyl(0,y,0,r*2,h,c,m);
  }
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16, x=Math.sin(a),z=Math.cos(a);
    b(x*.89,.136,z*.89,.088,.552,.087,walnut,wood,a);
    if(i%4===0){
      deskLamp(x*.68,.843,z*.68);
      if(i%8)ledger(x*1.064,.842,z*1.064);
      else K.stool(x*1.673,z*1.673,.462,.464);
    }
  }
  for(const r of [1.452,1.53,2.844])emit('inHoop',0,.007,0,2*r,.006,2*r,bronze,brass);
  for(let i=-1;i<=1;i++){
    const x=i*2.323;
    stack(x,-3.103,2.292,7,'books');
    emit('inArch',x,3.01,-2.792,2.37,1.031,.228,walnut,wood);
    lit(x,3.304,-2.732,1.827,.044,.064,lamp,2.29);
    for(const q of [-1,1])b(x+q*1.116,0,-2.804,.092,3.027,.181,walnut);
  }
  for(const q of [-1,1]){
    b(3.494*q,0,0,.575,.74,3.174,walnut);
    b(3.487*q,.74,0,.665,.061,3.341,honey);
    for(let j=-1;j<=1;j++)books(3.478*q-.171,.802,j*.742,4);
  }
}

function control(S,K,{board}){
  const {b,cyl,lit,counter,roll,stool}=K;
  counter(0,.086,2.122,1.777,.893,ink,steel);
  b(0,.893,.086,2.067,.024,1.748,blue,metal);
  for(let j=-4;j<=4;j++){
    b(j*.22,.918,.086,.006,.003,1.739,mist,linen);
    b(0,.918,.086+j*.19,2.059,.003,.006,mist,linen);
  }
  for(let j=-1;j<=1;j++){
    b(.02,.921,.062+j*.22,1.923,.027,.164,steel,metal,.203);
    for(let i=-6;i<=6;i++)lit(i*.121,.949,.058+j*.22-i*.025,.068,.006,.009,lamp,2);
  }
  for(const q of [-1,1]){
    for(let j=0;j<8;j++){
      const x=(j-3.5)*.186,z=.085+q*(.661+roll()*.074),h=.085+roll()*.21;
      b(x,.922,z,.132,h,.158,mist,stone);
      if(j%3===0)lit(x,.924+h,z,.035,.019,.036,rust,4);
    }
    const x=q*3.423;
    counter(x,.11,.831,3.693,.832,steel,ink);
    for(let j=-1;j<=1;j++){
      const z=.056+j*1.12;
      b(x,.83,z,.166,.847,1.068,ink,metal);
      lit(x-q*.091,.913,z,.033,.664,.974,blue,1.74);
      for(let i=0;i<8;i++)lit(x-q*.111,.962+i*.072,z-.098,.015,.018,roll()*.584+.07,i===4?rust:mist,1.88);
      for(let i=0;i<10;i++)b(x-q*.273,.84,z+(i-4.5)*.077,.132,.047,.056,i%4?steel:rust,metal);
      stool(x-q*.721,z,.492,.46);
    }
  }
  board(0,1.097,-3.304,3.321,1.857);
  for(const q of [-1,1]){
    board(q*2.664,1.146,-3.298,1.683,1.284);
    for(let j=0;j<3;j++){
      cyl(q*(2.072+j*.476),0,-3.052,.374,.907,steel);
      cyl(q*(2.072+j*.476),.903,-3.052,.36,.073,rust);
    }
  }
}

function loft(S,K,{stack}){
  const {b,emit,cyl,lit,counter,pick,roll}=K;
  const {flip:F,accent:A,H}=S;
  counter(0,.167,1.459,2.112,.886,walnut,honey);
  b(0,.888,.172,1.215,.022,1.904,paper,linen);
  for(let j=0;j<26;j++)b(.536,.911,-.708+.068*j,j%5?.071:.134,.004,.01,ink,linen);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.261;
    cyl(x,.909,-.534,.205,.216,j%2?rust:blue,linen);
    for(const y of [.909,1.123])cyl(x,y,-.534,.242,.026,honey,wood);
  }

  // A sail hangs from the batten on its luff. Separate seams follow the
  // curvature of the cloth, so the folds read in silhouette from both aisles.
  b(-2.859*F,H-.408,.07,.097,.095,3.966,honey);
  emit('inSail',-2.859*F,.739,.07,3.814,H-1.154,.555,paper,linen,F*Math.PI/2);
  for(const z of [-1.744,1.871])cyl(-2.859*F,H-.332,z,.038,.332,steel);
  for(let j=0;j<12;j++){
    const x=(3.102+.41*(j%2))*F,z=-1.036+.564*Math.floor(j/2),h=.964+roll()*1.147;
    cyl(x,0,z,.386,h,pick([A,paper,mist,blue]),linen);
    cyl(x,h,z,.107,.057,honey,wood);
    cyl(x,h-.176,z,.395,.041,rust,linen);
  }
  stack(2.388*F,-3.125,2.417,4,'stock');
  for(let i=-2;i<=2;i++){
    const x=-2.044*F+i*.659,y=1.531+.158*Math.sin(i*3.24);
    b(x,y+.138,-3.218,.064,.071,.32,bronze,brass);
    for(let j=0;j<4;j++)emit('rigLoop',x,y-.712,-3.121+j*.039,.547,.935,.044,i%2?honey:paper,linen);
  }
  b(-2.044*F,1.948,-3.258,3.459,.092,.268,walnut);
  lit(0,H-.166,.035,.157,.035,2.983,lamp,3.72);
}

function exchange(S,K,{filing,deskLamp,ledger,record,board}){
  const {b,cyl,emit,lit,counter,bench,screen,plant}=K;
  const {flip:F,H,accent:A,biome}=S;
  const city=biome==='towers';
  // One teller bank and a waiting lounge at the exchange. The tower branch
  // has two smaller counters with a self-service kiosk near the street.
  for(const q of city?[-1,1]:[-1]){
    const x=q*F*2.42,z=city?.148:1.025;
    counter(x,z,2.55,.767,1.039,A,porcelain);
    for(let j=-1;j<=1;j++){
      const u=x+j*1.206;
      emit('inColumn',u,1.04,z,.146,1.382,.146,bronze,brass);
      if(j===1)continue;
      emit('inArch',u+.603,2.015,z,1.249,.431,.141,bronze,brass);
      for(let k=1;k<=10;k++){
        const dx=.11*k;
        cyl(u+dx,1.244,z,.024,.793+.339*Math.sin(dx*Math.PI/1.21),bronze,brass);
      }
      b(u+.603,1.214,z,1.197,.032,.057,bronze,brass);
      b(u+.603,1.043,z+.217,.527,.02,.259,ink,metal);
      lit(u+.603,2.263,z+.124,.232,.043,.057,lamp,2.27);
    }
    b(x,2.421,z,2.705,.15,.437,A);
    for(let q of [-1,1])cyl(x+q*1.165,2.569,z,.049,H-2.569,bronze,brass);
    K.plaque(x,1.551,S.partition+.13,1.976,27,A);
    for(const q of [-1,1]){cyl(x+q*.874,0,z+1.036,.217,.044,ink);cyl(x+q*.874,.043,z+1.036,.045,.895,bronze,brass);}
  }
  if(city){
    counter(F*2.87,2.394,1.09,.58,1.12,ink);
    screen(F*2.87,1.123,2.394);
    plant(-2.91*F,0,2.42,1.29);
  }else{
    for(const z of [.143,1.741])bench(2.418*F,z,2.247,-1,A);
    board(2.472*F,1.312,S.partition+.172,2.226,1.183);
    for(const q of [-1,1])K.pendant(2.438*F,2.562,1.017+q*.67,H,2);
  }
  filing(-F*2.398,-3.074,5,7);
  counter(2.472*F,-2.845,2.292,.876,.866,walnut);
  ledger(2.456*F,.869,-2.662);deskLamp(2.957*F,.868,-2.892);
  record(2.472*F,1.454,-3.279,1.184);
}
export function hall(S,K,tools){
  const run={market:produce,reading:rotunda,ops:control,marine:loft,bank:exchange}[S.type];
  if(!run)return false;
  run(S,K,tools);return true;
}
