// White linen, small bedside lamps and a view past the bed towards the street.
// https://www.clamaretreats.com/restelo-oasis-by-clama-retreats
// https://www.theblueground.com/furnished-apartments-lisbon-pt/s/restelo
// The balcony seat and the floating, upholstered headboard are designed
// for the particular depth of this narrow house. Dimensions in metres.
import {MESH,lay} from '../meshes.js';
import {skin,tube,quad} from './under-base.js';
import {textiles} from './crown-bed.js';
import {artwork} from './room-art.js';
import {linen,wood,walnut,bronze,honey,paper,stone,ink,shade,china,brass,metal,glow} from './room-kit.js';
const {sin,cos,PI}=Math;
const indigo=[.028,.078,.134],blue=[.069,.197,.277],almond=[.825,.76,.675],
  clay=[.524,.145,.083],sand=[.67,.449,.262],gold=[.746,.393,.098],rose=[.622,.262,.193];
const rows=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));

function forms(){
  textiles();
  if(MESH.inResteloLace)return;
  // Curtain gathered at the rail, pinched above the midpoint by a tie,
  // flaring at the hem. Face normals on both sides for the balcony view.
  const lace=[],braid=[];
  const pt=(u,t)=>{
    const s=Math.exp(-((t-.429)**2) / .006);
    return [(u-.5)*(.94-.164*t-.418*s)+.064*sin(PI*t),
      t+.003*(1-t)*sin(29*u),(.81-.29*s)*sin(31.416*u+.95*t+.223*sin(14*t+3*u))+.077*sin(7*u)];
  };
  const drape=rows(16,i=>rows(32,j=>pt(j/31,i/15)));
  skin(lace,drape,drape.map(r=>[0,r[0][1],-3]),false);
  for(const {P,N} of lace.slice())lace.push({P:[...P].reverse(),N:[...N].reverse().map(n=>n.map(v=>-v))});
  for(const t of [.024,.432,.942]){
    const path=rows(32,i=>pt(i/31,t).map((v,k)=>k===2?v-.053:v));
    for(let i=0;i<31;i++){
      const p=path[i],q=path[i+1],add=([x,y,z])=>[x,y+(t===.432?.017:.005),z];
      quad(braid,[p,q,add(q),add(p)],[0,0,-1]);
    }
  }
  lay('inResteloLace',lace);lay('inResteloThread',braid);
  // Recessed ribbed stoneware shade like an inverted flower.
  const porcelain=[],rim=[],centres=[];
  const profile=[[.024,.328],[.077,.31],[.116,.263],[.159,.192],
    [.217,.102],[.269,.058],[.295,.032],[.297,.004],[.276,0],[.272,.017],
    [.213,.073],[.147,.17],[.105,.245],[.071,.297],[.016,.309]];
  const bands=profile.map(([r,y])=>{
    centres.push([0,y,0]);
    return rows(48,i=>{
      const t=i*PI/24,d=r*(1+.049*cos(16*t));
      return [d*sin(t),y,d*cos(t)];
    });
  });
  skin(porcelain,bands,centres);
  tube(rim,[...bands[7],bands[7][0]],.005,5,true);
  lay('inResteloBloom',porcelain);lay('inResteloEdge',rim);
  // Upholstered scapular panel, fitted into the freestanding double bed.
  const cushion=[],cord=[];
  const arch=(u,t)=>{
    const x=.77*u,z=.032+.035*sin(t*PI)*(1-u*u)+.012*cos(PI*6*u);
    return [x,t*(.591-.155*u*u),z];
  };
  const panel=rows(9,j=>rows(37,i=>arch(i/18-1,j/8)));
  skin(cushion,panel,panel.map(r=>[0,r[18][1],-2]),false);
  for(let j=0;j<36;j++){
    const p=panel[8][j],q=panel[8][j+1];
    quad(cushion,[p,q,[q[0],q[1],-.048],[p[0],p[1],-.048]],[0,1,0]);
  }
  for(const i of [0,36])for(let j=0;j<8;j++){
    const p=panel[j][i],q=panel[j+1][i];
    quad(cushion,[p,q,[q[0],q[1],-.048],[p[0],p[1],-.048]],[i?1:-1,0,0]);
  }
  tube(cord,panel[8],.008,6);
  lay('inResteloScallop',cushion);lay('inResteloSeam',cord);
}
export function bedroom(K,f,L,D){
  forms();
  const {b,emit,cyl,roll}=K,A=-L/2+.20,B=-1.54,C=(A+B)/2,x=A+1.139,z=-.5*D-.41;
  const rear=-D+.2,bal=-.253*L;
  const c=roll()<.37?blue:indigo;
  const pad=(u,y,v,w,h,d,colour,a=0)=>emit('inSeat',u,y,v,w,h,d,colour,linen,a);
  const art=(u,y,v,w,h,a,type,slot)=>artwork(emit,{wood,linen,brass,china,stone,variant:2,type},
    {wood,linen,brass,china,stone},u,y,v,w,h,clay,a,slot,roll());
  const book=(u,y,v,a,col)=>{
    b(u,y,v,.158,.027,.213,col,linen,a);
    b(u,y+.004,v,.159,.018,.207,paper,linen,a);
    b(u,y+.027,v,.055,.003,.039,bronze,brass,a);
  };
  // Freestanding headboard. The reverse is finished like a low chest, so
  // the chair facing the balcony never backs onto an unfinished bed base.
  const head=z+1.064;
  b(x,.028,head,1.589,.944,.104,walnut);
  b(x,.927,head,1.604,.055,.143,honey);
  for(const q of [-1,1]){
    emit('inResteloScallop',x,.543,head+q*.048,1,1,1,c,linen,q<0?PI:0);
    emit('inResteloSeam',x,.543,head+q*.048,1,1,1,sand,linen,q<0?PI:0);
    for(const s of [-1,1])cyl(x+.641*q,.003,z+s*.846,.071,.192,walnut,wood);
  }
  b(x,.156,z,1.465,.167,2.047,walnut);
  b(x,.248,z,1.478,.019,2.059,honey);
  pad(x,.303,z,1.42,.211,2.016,almond);
  for(const [mesh,col] of [['Quilt',almond],['Fold',paper],['Braid',sand],['Throw',clay],['Bands',gold]])
    emit('inCrown'+mesh,x,.249,z-.222,1.05,1,1.053,col,linen);
  function pillow(u,y,v,w,h,d,col,t){
    emit('inCrownCushion',u,y,v,w,h,d,col,linen,t);
    emit('inCrownWelt',u,y,v,w,h,d,shade(col,.69),linen,t);
  }
  for(const q of [-1,1]){
    pillow(x+q*.339,.503,z+.723,.61,.211,.48,almond,.032*q);
    pillow(x+q*.313,.642,z+.72,.572,.22,.422,almond,-.068*q);
  }
  pillow(x-.186,.649,z+.494,.44,.231,.254,c,.122);
  pillow(x+.18,.667,z+.497,.344,.219,.224,rose,-.062);
  f.mark('double bed',x,z,.568);
  // Slim floating bedside locker and articulated reading light.
  const tx=A+.173,tz=head-.316;
  b(tx,.254,tz,.324,.261,.415,honey);
  b(tx,.514,tz,.338,.036,.434,walnut);
  b(tx,.275,tz-.213,.275,.205,.02,shade(honey,.77));
  b(tx,.408,tz-.235,.081,.021,.035,bronze,brass);
  b(tx,.294,tz+.225,.084,.152,.104,walnut);
  b(tx,.105,head,.275,.874,.099,walnut);
  book(tx,.55,tz-.045,.07,c);
  cyl(tx,.55,tz+.134,.097,.029,bronze,brass);
  cyl(tx,.575,tz+.134,.018,.343,bronze,brass);
  emit('inShade',tx,.799,tz+.096,.225,.151,.225,clay,metal);
  emit('cyl',tx,.795,tz+.096,.21,.011,.21,[1,.639,.29],glow,0,1.9);
  f.mark('bedside table',tx,tz,.55);
  // Lighting and hand-finished panel opposite the bed.
  cyl(C,2.832,z,.16,.048,bronze,brass);
  cyl(C,2.481,z,.012,.358,ink);
  cyl(C,2.485,z,.071,.09,bronze,brass);
  emit('inResteloBloom',C,2.195,z,1,1,1,almond,china);
  emit('inResteloEdge',C,2.195,z,1,1,1,bronze,brass);
  emit('cyl',C,2.21,z,.442,.038,.442,[1,.765,.495],glow,0,1.9);
  art(B-.043,1.13,-1.412,1.241,.904,-PI/2,'lounge',0);
  // Full-length waves in front of the French doors. Narrower at the
  // partition so that the central leaf can still be used at minimum L.
  for(const [u,w] of [[bal-.746,.488],[Math.min(B-.132,bal+.738),.241]]){
    emit('inResteloLace',u,.032,-.296,w,2.58,.084,c,linen);
    emit('inResteloThread',u,.032,-.296,w,2.58,.084,sand,linen);
  }
  const left=bal-1.05,right=Math.min(bal+.92,B-.018);
  b((left+right)/2,2.586,-.295,right-left,.041,.042,bronze,brass);
  // Woven runner and linen shade keep the reading corner separate
  // from the clear space behind the French door.
  const span=Math.min(1.66,bal-A-.255),lv=-.189*D;
  b(A+.119+span/2,.001,-1.833,span,.009,1.864,sand,linen);
  for(const q of [-1,1]){
    for(const k of [0,.083])b(A+.119+span/2,.01,-1.833+q*(.841-k),span-.052,.004,.043,k?clay:blue,linen);
    for(let j=0;j<7;j++)b(A+.263+j*(span-.286)/6,.01,-1.833+q*.653,.089,.003,.089,j%2?clay:blue,linen,PI/4);
  }
  b(A+.039,1.866,lv,.054,.582,1.401,sand,linen);
  for(let i=0;i<5;i++)b(A+.08,1.865+i*.052,lv,.056,.041,1.394,i%2?almond:sand,linen);
  b(A+.046,2.426,lv,.103,.067,1.484,honey);
  cyl(A+.279,.014,-2.091,.298,.033,walnut,wood);
  cyl(A+.279,.047,-2.091,.029,1.379,bronze,brass);
  emit('inShade',A+.279,1.26,-2.091,.364,.287,.364,blue,linen);
  emit('cyl',A+.279,1.251,-2.091,.323,.012,.323,[1,.627,.294],7,0,2.12);
  // A low upholstered reading perch facing the end glazing.
  const ax=A+.611,av=-1.414;
  for(const q of [-1,1])for(const s of [-1,1])cyl(ax+q*.245,.002,av+s*.249,.054,.268,walnut,wood);
  pad(ax,.198,av,.719,.19,.69,clay);
  pad(ax,.328,av+.063,.688,.112,.62,rose);
  pad(ax,.326,av-.258,.717,.48,.183,clay);
  for(const q of [-1,1])pad(ax+q*.298,.353,av,.127,.233,.582,clay);
  pillow(ax-.027,.426,av-.091,.38,.21,.212,almond,.276);
  const sx=A+.335,sv=-.709;
  cyl(sx,.002,sv,.242,.043,walnut,wood);
  cyl(sx,.038,sv,.054,.371,bronze,brass);
  cyl(sx,.402,sv,.353,.04,honey,wood);
  K.mug(sx,.442,sv,almond);
  f.mark('balcony chair',ax,av,.427);
  // Wardrobe floor to pelmet, raised-panel doors and inset brass handles.
  const wx=B-.302,wz=rear+.832;
  b(wx,.002,wz,.543,.113,1.55,walnut);
  b(wx,.109,wz,.586,2.362,1.609,c);
  b(wx,.11,wz-.792,.592,2.35,.048,walnut);
  b(wx,2.462,wz,.599,.072,1.641,honey);
  for(let j=0;j<4;j++){
    const v=wz+(j-1.5)*.398,s=j%2?-1:1;
    for(const [y,h] of [[.126,1.836],[1.978,.45]]){
      b(wx-.309,y,v,.038,h,.389,blue);
      b(wx-.332,y+.034,v,.016,h-.068,.314,c);
      b(wx-.362,y+(y<1?.861:.095),v+s*.124,.049,y<1?.201:.066,.029,bronze,brass);
    }
  }
  f.mark('wardrobe',wx-.341,wz,1.048);
  // Dressing table on the return, a shallow silvered oval, perfume and comb.
  const dx=A+.26,dz=rear+.838;
  for(const q of [-1,1])for(const s of [-1,1])b(dx+q*.191,.004,dz+s*.557,.041,.725,.041,walnut);
  b(dx,.606,dz,.438,.12,1.171,honey);
  b(dx,.724,dz,.492,.049,1.244,sand,stone);
  for(const q of [-1,1]){
    b(dx+.231,.614,dz+.286*q,.031,.096,.55,walnut);
    b(dx+.254,.648,dz+.286*q,.034,.026,.094,bronze,brass);
  }
  emit('disc',A+.03,.923,dz,.747,.992,.052,bronze,brass,PI/2);
  emit('disc',A+.064,.953,dz,.684,.933,.023,[.263,.346,.362],metal,PI/2);
  emit('inDish',dx,.773,dz-.342,.246,.038,.246,almond,china);
  for(const [q,h,col] of [[-.043,.099,rose],[.048,.137,c]]){
    cyl(dx+q,.784,dz-.33,.072,h,col,china);
    cyl(dx+q,.784+h,dz-.33,.043,.044,bronze,brass);
  }
  b(dx,.773,dz+.04,.035,.016,.175,walnut);
  for(let j=0;j<11;j++)b(dx+.038,.776,dz-.034+j*.01,.044,.009,.005,honey);
  emit('inJar',dx,.773,dz+.361,.183,.273,.183,blue,china);
  const stool=dx+.609;
  cyl(stool,.001,dz,.378,.044,walnut,wood);
  cyl(stool,.041,dz,.119,.306,walnut,wood);
  emit('inStool',stool,.34,dz,.431,.115,.431,clay,linen);
  f.mark('dressing table',dx,dz,.773);
}
