// Dark reveals and bright rounded slab edges, modelled after the
// photographs of Seoul's Jamsil river bus terminal. Original massing.
import {lay,MESH} from '../meshes.js';
import {quad,box,tube} from './under-base.js';
import {letters} from './channel-letters.js';
import {glazing} from './vale-glass.js';
import {wood,metal,stone,brass,bronze,steel,ink,plaster,honey,tile} from './room-kit.js';
const pale=[.758,.742,.663],dark=[.046,.064,.072],oak=[.408,.244,.115],
  pearl=[.614,.593,.531],navy=[.018,.074,.123],deck=[.325,.349,.33],fog=[.446,.472,.463],
  blue=[.027,.207,.279],lime=[.683,.73,.192],warm=[1,.786,.526];
const pair=[-1,1],PI=Math.PI;
function profiles(){
  if(MESH.inNaruBand)return;
  // Rolled aluminium fascia with a recessed dark drain and continuous lip.
  const skin=[],lip=[],wash=[],P=[];
  for(let i=0;i<4;i++){
    const az=i*PI/2,cx=i===0||i===3?12.62:-12.62,cz=i<2?5.66:-5.66;
    for(let j=0;j<=10;j++){
      const a=az+j*PI/20;
      P.push((r,h)=>[cx+r*Math.cos(a),h,cz+r*Math.sin(a)]);
    }
  }
  for(let j=0;j<P.length;j++){
    const a=P[j],b=P[(j+1)%P.length];
    const face=(F,x,y,X,Y,n)=>quad(F,[a(x,y),b(x,y),b(X,Y),a(X,Y)],n);
    const normal=a(1,0).map((k,i)=>k+b(1,0)[i]);
    face(skin,1.003,.036,1.003,.448,normal);
    face(skin,.959,.007,1.003,.036,[0,-1,0]);
    face(lip,1.006,.448,1.006,.496,normal);
    face(lip,1.006,.496,.934,.496,[0,1,0]);
    face(lip,.934,.496,.934,.204,normal.map(k=>-k));
    face(lip,.93,-.039,.938,.015,normal);
    face(wash,.845,-.029,.933,-.029,[0,-1,0]);
    const top=a(.938,.24),far=b(.938,.24);
    quad(lip,[top,far,[0,.24,0],[0,.24,0]],[0,1,0]);
    quad(skin,[a(.962,.009),b(.962,.009),[0,.009,0],[0,.009,0]],[0,-1,0]);
  }
  // Rounded roof lantern above the stair return. Separate solid plinth.
  const duct=[];
  for(let i=0;i<11;i++)box(duct,-1.148,.086*i,-.047,1.148,.086*i+.039,.048);
  for(const [n,F] of Object.entries({Band:skin,Cap:lip,Eave:wash,Vent:duct}))lay('inNaru'+n,F);
  for(const title of ['NARU','FERRY','HOLD','STORES','TEA'])letters(title);
}
function facade(K,E,w,f){
  const {b,emit,lit}=E;
  const previous=w.atrialGlass;delete w.atrialGlass;
  const G=glazing(w,f);
  for(const y of [0,4.3]){
    const H=y?3.6:3.89;
    for(const s of pair){
      // Break the curtain wall at the gate, the two front doors, and
      // the top of the outside stair. Operable leaves sit inside jambs.
      const spans=y?[[ -11.95,11.95 ]]:s>0?
        [[-11.95,-1.58],[1.58,7.69],[10.31,11.95]]:[[-11.95,-7.83],[-5.05,-4.68],[4.04,11.95]];
      for(const [a,c] of spans){
        const n=Math.ceil((c-a)/1.58),v=s*4.916;
        G.end(a,c,y+.134,y+H,y+H,v,s);
        for(let j=0;j<=n;j++)b(a+j*(c-a)/n,y,v,.078,H,.152,dark,metal);
        for(const [h,k] of [[0,.183],[.852,.036],[2.887,.071]])b((a+c)/2,y+h,v,c-a,k,.145,navy,metal);
        b((a+c)/2,y+.178,v,c-a+.018,.049,.202,steel,metal);
      }
      for(const [a,c] of (s<0&&y?[[-4.92,1.432],[3.778,4.92]]:[[-4.92,4.92]])){
        const x=s*11.938,n=Math.ceil((c-a)/1.53);
        G.side(x,a,c,y+.128,y+H,s);
        for(let j=0;j<=n;j++)b(x,y,a+j*(c-a)/n,.156,H,.076,dark,metal);
        for(const [h,k] of [[0,.181],[.85,.037],[2.888,.076]])b(x,y+h,(a+c)/2,.16,k,c-a,navy,metal);
      }
    }
    for(const x of [-11.836,-6.08,6.08,11.836])for(const v of [-4.773,4.773]){
      if(!y&&x===-6.08&&v<0)continue;
      E.cyl(x,y,v,.223,H+.032,dark);
      E.cyl(x,y,v,.275,.268,steel);
      E.cyl(x,y+H-.182,v,.301,.194,steel);
    }
    for(const v of [-3.61,3.777]){
      b(0,y+H-.128,v,23.936,.134,.249,slate,metal);
      for(const x of [-9.85,-5.94,-1.99,1.99,5.94,9.85])
        lit(x,y+H-.164,v,3.734,.042,.127,warm,2.18);
    }
  }
  b(-.32,0,-4.836,8.74,3.927,.217,navy,metal);
  b(-.32,.114,-4.695,8.7,3.611,.082,pearl,plaster);
  for(let i=0;i<=21;i++)b(-4.601+i*.407,.097,-5.002,.066,3.515,.123,steel,metal);
  for(const [x,v,wide] of [[0,4.921,1.58],[9,4.921,1.31],[-6.44,-4.921,1.39]]){
    const s=Math.sign(v);
    for(const t of pair){
      const p=x+t*wide;
      b(p,0,v,.116,2.772,.256,dark,metal);
      b(p-t*.054,.919,v+s*.135,.047,.693,.051,bronze,brass);
      b(p+t*.687,2.627,v+s*.097,1.326,.058,.061,steel,metal);
    }
    b(x,2.696,v,wide*2+.143,.236,.248,navy,metal);
    b(x,2.711,v+s*.131,wide*2,.04,.049,lime,metal);
    G.end(x-wide,x+wide,2.888,3.89,3.89,v,s);
    b(x,.003,v,wide*2,.01,.307,steel,metal);
  }
  G.side(-11.938,1.432,3.778,6.98,7.9,-1);
  b(-11.938,6.929,2.605,.225,.162,2.384,navy,metal);
  G.finish(0);
  if(previous){(w.shopPanes??=[]).push(w.atrialGlass);w.atrialGlass=previous;}
}
const slate=[.171,.208,.219];
function cap(E){
  const {b,emit,lit}=E;
  for(const y of [3.876,7.891]){
    // Recess the first lip just below the stair landing, leaving the
    // inner slab in line with its joists and the canopy over the quay.
    const rim=y<4?3.797:y;
    emit('inNaruBand',0,rim,0,1,1,1,pale,metal,0,.24,890);
    emit('inNaruCap',0,rim,0,1,1,1,dark,metal,0,.11,890);
    emit('inNaruEave',0,rim,0,1,1,1,[.981,.812,.576],7,0,1.6,320);
    b(0,y+.017,0,26.441,.368,12.764,slate,metal);
    // Slatted soffit beyond the glass, also visible from the bank.
    for(const s of pair)for(let j=0;j<9;j++)
      b(0,rim-.062,s*(5.149+j*.157),24.936,.088,.107,oak,wood);
  }
  b(0,4.251,0,23.93,.049,9.835,honey,wood);
  b(0,-.029,0,23.936,.029,9.852,deck,tile);
  for(const v of [-3.5,0,3.5])b(0,.0006,v,23.81,.002,.025,steel,metal);
  for(const x of [-10.441,-7.621,-4.801,-1.981,.839,3.659,6.479,9.299])
    for(const [v,d] of [[-4.17,1.306],[-1.75,3.467],[1.75,3.467],[4.17,1.306]])
      b(x,.0006,v,.028,.002,d,steel,metal);
  for(const [x,y,v,n,m] of [[0,3.033,5.114,'NARU',3.297],[-6.44,3.053,-5.118,'FERRY',3.34]]){
    const s=Math.sign(v);
    b(x,y-.118,v,m+.712,.824,.142,navy,metal);
    emit('vale'+n,x,y,v+s*.074,m,.543,.043,pale,metal,s===1?0:PI,.123,298);
    b(x,y-.059,v+s*.081,m+.386,.035,.022,blue,metal);
  }
  // Read from inside at the departure end and from the approach
  // on the service side. Amber repeats at the locked transfer ramp.
  b(-6.44,2.926,-4.802,2.81,.747,.145,navy,metal);
  emit('valeHOLD',-6.44,3.11,-4.714,1.498,.352,.038,[1,.479,.043],7,0,1.64,94);
  for(const s of pair)lit(-6.44+s*1.092,3.184,-4.718,.177,.177,.04,[1,.234,.026],2.34);
  b(9,2.925,5.097,2.795,.674,.134,blue,metal);
  emit('valeSTORES',9,3.095,5.177,2.044,.323,.031,pale,metal,0,.432,148);
  b(-17.932,2.918,4.663,2.015,.635,.126,navy,metal);
  for(const s of pair)b(-17.932+s*.826,3.538,4.65,.046,4.33,.055,steel,metal);
  emit('valeTEA',-17.932,3.068,4.739,1.184,.338,.036,pale,metal,0,.545,148);
  // Signal lantern and weather intake above the two long roof plates.
  for(const side of pair){
    const x=side*8.23;
    b(x,8.247,-.537,5.978,.263,3.868,navy,metal);
    b(x,8.498,-.537,5.741,1.176,3.626,pearl,metal);
    for(const v of [-2.372,1.298])for(const h of [-1.271,1.271]){
      b(x+h,8.622,v,2.362,.947,.057,ink,metal);
      emit('inNaruVent',x+h,8.671,v+Math.sign(v)*.049,1,1,1,steel,metal,0,.482,201);
    }
    b(x,9.634,-.537,6.164,.139,4.041,pale,metal);
    b(x,9.776,-.537,6.213,.066,4.16,navy,metal);
    E.cyl(x+side*2.311,9.829,-.542,.071,1.635,steel);
    lit(x+side*2.311,11.449,-.542,.145,.157,.145,[1,.115,.022],3.72);
  }
  for(let j=0;j<6;j++){
    const x=-4.471+j*1.789;
    b(x,8.288,2.462,1.532,.26,1.194,ink,metal);
    b(x,8.548,2.462,1.514,.046,1.166,steel,metal);
    b(x,8.594,2.462,1.443,.013,1.095,navy,metal);
    for(let i=-2;i<=2;i++)b(x+i*.242,8.607,2.462,.014,.007,1.087,steel,metal);
  }
}
export function naruShell(K,E,w,f){
  profiles();facade(K,E,w,f);cap(E);
}
