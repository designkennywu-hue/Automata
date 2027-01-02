// Ceiling paddles, hand-set dial and rolled canvas. Low-rise coffee shops
// under housing at Toa Payoh and North Bridge Road informed the fittings.
// https://mothership.sg/2025/12/toa-payoh-777-coffeeshop/index.html
// https://sethlui.com/heap-seng-leong-singapore/
import {MESH,lay} from '../meshes.js';
import {quad} from './under-base.js';
import {tile,wood,plaster,metal,brass,linen,steel,bronze,ink,walnut,paper,glow} from './room-kit.js';
import {ivory,jade,bottle,claret,celadon,light,slate} from './fern-materials.js';

const {cos,sin,PI}=Math,enamel=tile|128;

function shapes(){
  if(MESH.inKopiPaddles)return;
  const fan=[],clock=[],ticks=[],hands=[],hem=[];
  for(let j=0;j<3;j++){
    const a=2*PI*j/3;
    const P=(u,v,h)=>[u*cos(a)+v*sin(a),.49+h+.34*v,-u*sin(a)+v*cos(a)];
    // A narrow bracket flares into a pitched, rounded aluminium paddle.
    const profile=[[.048,.016],[.137,.02],[.173,.069],[.39,.068],[.474,.049],[.492,.031],[.498,.008]];
    for(let k=1;k<profile.length;k++){
      const [u,v]=profile[k-1],[U,V]=profile[k];
      for(const q of [-1,1]){
        const h=.005*q;
        quad(fan,[P(u,-v,h),P(u,v,h),P(U,V,h),P(U,-V,h)],[0,q,0]);
        quad(fan,[P(u,q*v,-.005),P(U,q*V,-.005),P(U,q*V,.005),P(u,q*v,.005)],[q*sin(a),0,q*cos(a)]);
      }
    }
  }
  lay('inKopiPaddles',fan);
  for(let j=0;j<60;j++){
    const a=PI*j/30;
    const P=(k,r,d)=>[d,.5+r*cos(k),r*sin(k)];
    const c=a+PI/30;
    quad(clock,[P(a,.5,0),P(c,.5,0),P(c,.5,.49),P(a,.5,.49)],[0,cos(a),sin(a)]);
    quad(clock,[P(a,.5,.49),P(c,.5,.49),P(c,.002,.49),P(a,.002,.49)],[1,0,0]);
    const mark=(F,k,r,R,w)=>{
      const p=(s,t)=>[0,.5+cos(k)*s-sin(k)*t,sin(k)*s+cos(k)*t];
      quad(F,[p(r,-w),p(R,-w),p(R,w),p(r,w)],[1,0,0]);
    };
    mark(ticks,a,j%5?.41:.34,.456,j%5?.004:.014);
    if(j===0){
      mark(hands,-1.942,-.064,.27,.022);
      mark(hands,.747,.015,.38,.011);
    }
  }
  lay('inKopiClock',clock);lay('inKopiTicks',ticks);lay('inKopiHands',hands);
  for(let j=0;j<10;j++){
    const p=(i,t)=>[i/10-.5,t?1:.72-.69*sin(PI*i/10),0];
    for(const q of [-1,1])quad(hem,[p(j,0),p(j+1,0),p(j+1,1),p(j,1)],[0,0,q]);
  }
  lay('inKopiFrill',hem);
}

function shades({b,emit}){
  // Split the two drop blinds at the entrance so both are outside the
  // delivery line. The west side is furled higher than the east side.
  for(const s of [-1,1]){
    const x=2.387*s,y=s>0?2.143:2.395,v=4.877;
    b(x,2.754,v,2.317,.133,.144,bottle,metal);
    for(let i=-6;i<=6;i++){
      const u=x+i*.17,c=i%2?paper:jade;
      b(u,y,v,.17,2.766-y,.018,c,linen);
      emit('inKopiFrill',u,y-.133,v+.011,.17,.144,.026,c,linen,0,.437,148);
    }
    b(x,y+.021,v,2.244,.029,.039,bronze,brass);
    for(const q of [-1,1]){
      b(x+q*1.125,y+.023,v,.019,2.741-y,.027,walnut,wood);
      b(x+q*1.121,2.666,v-.084,.044,.129,.234,steel,metal);
    }
  }
}

function fans({b,lit,cyl,emit}){
  for(const v of [-5.738,-1.873,2.864]){
    b(-.24,3.372,v,10.966,.406,.262,ivory,plaster);
    b(-.24,3.347,v,10.967,.032,.28,celadon,metal);
  }
  for(const x of [-3.184,3.371]){
    const v=x>0?.193:.977;
    cyl(x,3.685,v,.232,.09,bottle);
    cyl(x,2.855,v,.039,.844,ink);
    cyl(x,2.796,v,.224,.117,ivory);
    cyl(x,2.746,v,.295,.08,bottle);
    emit('inKopiPaddles',x,1.862,v,1.721,1.721,1.721,ivory,metal,x*.41,.718,142);
    cyl(x,2.605,v,.235,.124,ivory);
    cyl(x,2.593,v,.177,.034,bronze,brass);
    cyl(x,2.547,v,.072,.052,bottle);
  }
  for(const [x,v] of [[-4.882,1.028],[-4.882,-1.347],[.063,1.753],[.063,-1.057],[4.707,-1.287],[4.707,1.883]]){
    cyl(x,3.7,v,.138,.073,bottle);
    cyl(x,2.799,v,.02,.912,ink);
    cyl(x,2.723,v,.094,.098,bronze,brass);
    emit('inShade',x,2.603,v,.336,.128,.336,jade,metal);
    emit('inFruit',x,2.414,v,.223,.234,.223,light,glow,0,1.6,133);
  }
  for(const x of [-3.561,.087,3.511]){
    for(const s of [-1,1])cyl(x+s*.543,3.089,-7.218,.021,.684,steel);
    b(x,3.019,-7.218,1.445,.091,.25,steel,metal);
    for(const s of [-1,1])lit(x,2.986,-7.218+s*.057,1.339,.039,.063,[1,.961,.841],1.62);
  }
}

export function coffeeHouse(K,E){
  shapes();shades(E);fans(K);collection(E);
  const {b,print,emit}=K;
  // White glazed dado with a projecting bullnose. Continue past the
  // kitchen, where it protects the sides of the wash bench.
  for(const side of [-1,1]){
    const x=side<0?-5.72:5.24;
    b(x-side*.009,.052,-3.012,.028,1.286,12.804,ivory,enamel);
    b(x-side*.015,.004,-3.011,.061,.112,12.801,bottle,enamel);
    b(x-side*.016,1.324,-3.013,.045,.074,12.802,jade,enamel);
    b(x-side*.014,1.393,-3.012,.063,.027,12.803,bottle,metal);
    b(x-side*.019,3.019,-3.014,.087,.074,12.81,celadon,plaster);
    // Edge of the two seating bays, with lozenges in the border.
    for(const d of [1.487,1.642])b(side*d,-.014,.706,.039,.018,5.38,bottle,enamel);
    for(let i=0;i<17;i++)b(side*1.567,-.01,-1.806+i*.311,.069,.015,.069,i%3?jade:claret,enamel,PI/4);
  }
  // A tall clock and framed screen prints above the marble tables.
  const clock=(id,x,w,d,c)=>emit('inKopi'+id,x,2.188-w*.5,1.915,d,w,w,c,metal,0,.638,96);
  clock('Clock',-5.723,.754,.246,walnut);
  clock('Clock',-5.61,.682,.063,bronze);
  clock('Clock',-5.584,.637,.029,paper);
  clock('Ticks',-5.566,.629,.019,ink);
  clock('Hands',-5.559,.626,.018,ink);
  clock('Clock',-5.558,.054,.055,claret);
  print(-5.687,1.697,.316,1.41,.976,claret,PI/2,1);
  print(-5.687,1.697,-1.282,1.222,.976,celadon,PI/2,2);
  b(5.196,1.698,.324,.092,.977,1.219,walnut,wood);
  b(5.143,1.742,.324,.033,.886,1.121,bottle,metal);
  for(const [j,name] of ['Steam','Bread'].entries()){
    emit('inNanyang'+name,5.118,2.282,.055+j*.532,.348,.261,.014,light,linen,-PI/2);
    for(let k=0;k<4;k++){
      b(5.119,1.833+k*.106,.013+j*.532,.014,.028,.23+(k%3)*.041,paper,linen);
      b(5.118,1.833+k*.106,.238+j*.532,.017,.033,.066,light,linen);
    }
  }
  print(5.206,1.746,-1.043,1.201,.939,claret,-PI/2,0);
  // Exhaust louvres high above the return and the pots, clear of the hood.
  for(const x of [-4.231,-1.495,1.178]){
    b(x,2.715,-9.36,1.768,.56,.121,slate,metal);
    for(let i=0;i<6;i++)b(x,2.757+i*.084,-9.291,1.706,.039,.078,celadon,metal);
    b(x,2.737,-9.236,.041,.516,.056,steel,metal);
  }
  // A flush stainless transition across the delivery shutter.
  E.b(3.096,-.034,-9.62,1.646,.036,.112,steel,metal);
  for(const x of [2.31,3.881]){
    E.b(x,.091,-9.632,.095,.84,.074,steel,metal);
    for(let j=0;j<3;j++)E.b(x,.212+.232*j,-9.676,.084,.097,.026,light,metal);
  }
  for(let j=0;j<7;j++)E.b(2.59,2.461+j*.091,-10.618,4.666,.033,.031,slate,metal);
}

// The existing street counter becomes the outer half of the serving
// pass. Orders slide on the ledge between the two windows.
function collection({b,lit,emit,cyl}){
  b(-2.33,.889,-9.993,1.41,.051,.718,steel,metal);
  for(const x of [-3.033,-1.643]){
    b(x,.872,-9.968,.044,.161,.734,bottle,metal);
    b(x,.141,-9.985,.056,.76,.065,steel,metal);
    b(x,-.029,-9.985,.086,.197,.092,slate,metal);
  }
  for(let i=0;i<3;i++){
    const x=-2.696+.34*i,t=1.136+.046*i;
    for(const d of [-1,1]){
      b(x,t-.017,-10.709+d*.082,.227,.029,.013,[.439,.227,.073],linen);
      for(const j of [-1,1])b(x+j*.053,t+.005,-10.709+d*.066,.012,.091,.011,walnut,linen);
      b(x,t+.089,-10.709+d*.066,.112,.013,.012,walnut,linen);
    }
    b(x,t-.177,-10.795,.135,.121,.015,i===1?claret:bottle,linen);
    emit('inNanyangSteam',x,t-.161,-10.807,.104,.088,.003,ivory,linen,PI);
    b(x+.047*i-.044,t-.055,-10.809,.052,.065,.007,paper,linen);
    for(let j=0;j<=i;j++)b(x+.047*i-.044,t-.041+j*.009,-10.814,.032,.004,.003,ink,linen);
  }
  b(-3.544,.962,-10.733,.324,.173,.025,ink,metal);
  b(-3.544,.989,-10.748,.28,.127,.019,bottle,metal);
  emit('valeKOPI',-3.543,1.021,-10.765,.222,.061,.012,ivory,metal,PI);
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)
    b(-3.609+.045*j,.913,-10.827+.021*k,.037,.011,.016,j===3?claret:steel,metal);
  for(let i=0;i<2;i++){
    const x=-1.703+.218*i;
    emit('inCup',x,.912,-10.71,.106,.148,.106,ivory,enamel);
    cyl(x,1.056,-10.71,.117,.022,bottle);
    cyl(x,1.074,-10.71,.098,.011,ink);
    cyl(x,.964,-10.71,.108,.054,claret,linen);
  }
  b(-2.476,.247,-10.855,3.509,.522,.042,jade,enamel);
  for(let j=-12;j<=12;j++)b(-2.476+j*.137,.263,-10.889,.091,.486,.041,bottle,wood);
  for(const y of [.215,.768])b(-2.476,y,-10.884,3.541,.047,.054,bronze,brass);
  for(const x of [-3.4078,-2.4763,-1.5446]){
    emit('inShade',x,2.388,-10.87,.455,.214,.455,claret,metal);
    cyl(x,2.591,-10.87,.106,.057,bronze,brass);
  }
  // A keyed shutter control and a hooded marker above the loading bay.
  for(const x of [.185,4.705]){
    b(x,-.061,-10.572,.138,2.563,.173,steel,metal);
    b(x,-.052,-10.666,.071,2.417,.032,ink,metal);
  }
  b(.456,1.387,-10.503,.037,1.143,.031,steel,metal);
  b(.381,1.006,-10.679,.319,.417,.12,slate,metal);
  b(.376,1.033,-10.746,.266,.357,.047,steel,metal);
  for(let i=0;i<3;i++)b(.379,1.063+i*.118,-10.777,.094,.068,.029,[claret,ink,celadon][i],metal);
  b(.325,1.37,-10.583,.309,.038,.198,steel,metal);
  b(3.096,2.829,-10.731,1.404,.093,.328,bottle,metal);
  lit(3.096,2.797,-10.798,1.229,.046,.111,light,2);
}
