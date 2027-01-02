// Small rooms in the harbour and the civic precinct. Tool clearances and
// worktops are local metres. Keep the two aisles past the island available.
import {civicWalk} from './civic-walk.js';
import {lay,MESH} from '../meshes.js';
import {wood,linen,brass,metal,china,ink,bronze,paper,porcelain,rust,blue,green,steel,walnut,honey,mist,shade} from './room-kit.js';
const {sin,cos,PI}=Math;
const ochre=[.72,.356,.074], turquoise=[.052,.237,.234], enamel=[.584,.636,.566];

// The ropes are considerably smaller than architectural mouldings. Six
// sides on the strand, with shared tangent normals around the circumference.
function coil(flat=false){
  const name=flat?'rigCoil':'rigLoop';
  if(MESH[name])return;
  const faces=[];
  const point=(i,j)=>{
    const a=i*PI/10,t=j*PI/3,r=.45+.05*cos(t);
    const p=[r*sin(a),.5+r*cos(a),.5*sin(t)],n=[sin(a)*cos(t),cos(a)*cos(t),sin(t)];
    const axis=([x,y,z])=>[x,.5-z,y-.5];
    return flat?[axis(p),axis(n).map((v,k)=>v+[0,-.5,.5][k])]:[p,n];
  };
  for(let i=0;i<20;i++)for(let j=0;j<6;j++){
    const v=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
    faces.push({P:v.map(a=>a[0]),N:v.map(a=>a[1])});
  }
  lay(name,faces);
}

// A page, cover or light fitting on a sloping support. Both ends of the
// profile stay within a unit box for visibility and collision queries.
function incline(side,thin=false){
  const name=(side<0?'inFolioL':'inFolioR')+(thin?'Ink':'');
  if(MESH[name])return name;
  const thickness=thin?.013:.104,out=[],p=(q,t,k)=>[q*.5,(1+q*side)*(1-thickness)/2+t*thickness,k*.5];
  const quad=(x,y,z,w)=>{
    const [a,b,c]=y.map((v,k)=>v-x[k]),[d,e,f]=w.map((v,k)=>v-x[k]);
    const n=[b*f-c*e,c*d-a*f,a*e-b*d],l=Math.hypot(...n);
    out.push({P:[x,y,z,w],N:Array(4).fill(n.map(v=>v/l))});
  };
  const a=p(-1,0,1),b=p(1,0,1),c=p(1,1,1),d=p(-1,1,1);
  const e=p(-1,0,-1),f=p(1,0,-1),g=p(1,1,-1),h=p(-1,1,-1);
  quad(a,b,c,d);quad(f,e,h,g);quad(b,f,g,c);quad(e,a,d,h);quad(d,c,g,h);quad(e,f,b,a);
  lay(name,out);
  return name;
}

function archive(f,S,K){
  const {b,cyl,lit,emit,screen}=K,F=S.flip,x=2.186*F;
  const pewter=[.236,.268,.269];
  b(x,.824,1.665,1.153,.054,.749,ink,metal);
  b(x,.875,1.358,.897,.998,.072,pewter,metal);
  b(x,.908,1.402,.78,.782,.016,ink,linen);
  b(x,1.859,1.627,1.101,.083,.621,ink,metal);
  lit(x,1.841,1.575,.496,.019,.322,[.92,.969,1],2.2);
  for(const q of [-1,1]){
    const u=x+q*.499;
    b(u,.866,1.385,.077,1.024,.129,steel,metal);
    b(u,.881,1.457,.026,.963,.014,bronze,brass);
    b(u,.869,1.773,.028,.298,.333,steel,metal);
    const page=incline(q);
    emit(page,x+q*.251,.91,1.755,.513,.283,.543,steel,metal);
    emit(page,x+q*.195,.943,1.755,.391,.214,.487,rust,linen);
    emit(page,x+q*.185,.965,1.755,.366,.201,.452,paper,linen);
    // Two distinct manuscript columns, with an embellished initial and rubric.
    for(let j=0;j<13;j++){
      const l=j===0?.115:j===12?.072:.224+.055*K.roll();
      const a=.065+l/2;
      emit(incline(q,true),x+q*a,.988+.492*.065,1.583+j*.028,l,.498*l,.009,j===0?rust:shade(walnut,1.45),linen);
    }
    b(x+q*.34,1.738,1.692,.186,.135,.175,ink,metal);
    cyl(x+q*.318,1.666,1.716,.12,.078,steel);
    cyl(x+q*.318,1.656,1.716,.084,.015,blue,china);
    b(x+q*.41,1.766,1.788,.023,.031,.015,q>0?rust:green,metal);
    b(u,1.135,1.811,.053,.116,.073,ink,metal);
  }
  b(x,.878,2.007,.913,.046,.082,ink,metal);
  for(let i=0;i<4;i++)cyl(x-.317+i*.086,.924,2.008,.043,.013,i===0?rust:mist);
  screen(x+.873*F,.824,1.442,.493);
  f.mark('bound volume cradle',x,1.746,.993);
  f.mark('digitisation console',x+.873*F,1.44,.824);
  S.plan.inside=[.047,2.829,1.49,-51,8,78];
  f.special={...f.special,cradle:[x-1.064*F,2.628,1.559,-48*F,9,66]};
}
function registry(f,S,K){
  const {b,cyl,emit,lit}=K,x=S.flip*2.48;
  b(x,.116,1.751,2.022,.805,.105,walnut);
  for(let i=-12;i<=12;i++)b(x+i*.078,.143,1.809,.048,.763,.031,i%3?walnut:honey);
  b(x,.128,1.835,2.059,.068,.079,bronze,brass);
  // The clerk and the visitor can both reach a recessed document tray.
  b(x,1.029,1.532,.818,.026,.563,steel,metal);
  b(x,1.055,1.532,.726,.008,.498,ink,metal);
  b(x,1.063,1.667,.319,.012,.227,paper,linen,-.09);
  for(const q of [-1,1]){
    const u=x+q*.519;
    b(u,1.029,1.469,.069,1.174,.084,walnut);
    b(u,1.046,1.513,.018,1.144,.013,bronze,brass);
    for(const y of [1.029,1.213,1.955])b(u,y,1.472,.112,.038,.115,bronze,brass);
    for(let j=0;j<3;j++)b(x+q*(.275+j*.076),1.318,1.476,.014,.688,.025,bronze,brass);
    b(x+q*.766,1.844,1.468,.436,.059,.086,walnut);
    b(x+q*.975,1.029,1.468,.038,.819,.043,bronze,brass);
  }
  b(x,1.29,1.465,1.038,.042,.097,bronze,brass);
  b(x,1.989,1.473,1.187,.214,.131,walnut);
  b(x,2.014,1.541,.789,.154,.017,ink,metal);
  for(let i=0;i<4;i++)lit(x-.237+i*.064,2.074,1.552,.032,.038,.008,[.304,.75,.488],1.6);
  emit('rigLoop',x,1.346,1.469,.508,.595,.042,bronze,brass);
  // Brass seal and ink pad, and a swivel chair behind the screen.
  b(x+.596,1.029,1.771,.26,.033,.181,ink,metal);
  b(x+.596,1.062,1.771,.213,.008,.136,rust,linen);
  cyl(x+.886,1.029,1.775,.137,.033,bronze,brass);
  cyl(x+.886,1.062,1.775,.049,.138,walnut,wood);
  emit('inPillow',x+.886,1.195,1.775,.089,.054,.087,walnut,wood);
  cyl(x,0,.612,.387,.051,ink);cyl(x,.046,.612,.056,.53,steel);
  emit('inSeat',x,.566,.612,.489,.111,.449,green,linen);
  emit('inSeat',x,.631,.411,.486,.491,.096,green,linen);
  f.mark('registry pass-through',x,1.632,1.064);
  f.mark('seal and ink',x+.814,1.773,1.062);
  S.plan.inside=[.205,2.947,1.533,-53,4,78];
  f.special={...f.special,transfer:[x-.615*S.flip,2.61,1.56,-29*S.flip,1,73]};
}
export function civicTrades(f,S,K){
  if(S.biome==='square'||S.biome==='coast'){
    coil();coil(true);
    if(S.biome==='square')civicWalk(f,S,K);
    ({archive,records:registry,reading:library,marine:sailmaker,supply:chandlery})[S.type]?.(f,S,K);
  }
}

// Latitude sections partition a single surface into sea and land. No
// coincident decals, and no texture allocation or per-country draw calls.
function cartography(){
  if(MESH.inAtlasSea)return;
  const earth=[],ocean=[],meridians=[];
  const at=(u,v,r=.5)=>[r*cos(v)*sin(u),.5+r*sin(v),r*cos(v)*cos(u)];
  const panel=(out,a,b,c,d)=>{
    const P=[a,b,c,d];
    out.push({P,N:P.map(([x,y,z])=>[x*2,(y-.5)*2,z*2])});
  };
  // High and low water at different latitudes on the fictional planet.
  for(let j=-12;j<12;j++)for(let i=0;i<48;i++){
    const u=i*PI/24,v=j*PI/24,h=PI/24;
    const ridge=sin(3*u+2*v)+.68*cos(6*v-1.5*sin(4*u))+.39*sin(7*u-8*v)+.33*cos(13*v+9*u);
    panel(ridge>.55||j===-12?earth:ocean,at(u,v),at(u+h,v),at(u+h,v+h),at(u,v+h));
    if(i%6===0)panel(meridians,at(u,v,.503),at(u+.014,v,.503),at(u+.014,v+h,.503),at(u,v+h,.503));
    if(j%4===0&&j!==-12)panel(meridians,at(u,v,.504),at(u+h,v,.504),at(u+h,v+.011,.504),at(u,v+.011,.504));
  }
  lay('inAtlasSea',ocean);lay('inAtlasLand',earth);lay('inAtlasGrid',meridians);
}
function library(f,S,K){
  const {emit,cyl,b}=K;
  cartography();
  for(const [m,c,t] of [['inAtlasSea',[.033,.124,.147],china],['inAtlasLand',[.647,.412,.144],linen],['inAtlasGrid',paper,brass]])
    emit(m,0,1.343,0,.634,.634,.634,c,t);
  for(const [y,d,h,c] of [[1.123,.421,.043,bronze],[1.161,.306,.036,walnut],[1.194,.092,.154,bronze],[1.963,.041,.127,bronze],[2.075,.068,.041,bronze]])cyl(0,y,0,d,h,c,c===bronze?brass:wood);
  emit('rigLoop',0,1.242,0,.839,.839,.048,bronze,brass,-.258);
  emit('inHoop',0,1.636,0,.934,.039,.934,bronze,brass);
  for(const q of [-1,1]){
    cyl(q*.414,1.115,0,.026,.529,bronze,brass);
    cyl(q*.414,1.157,0,.057,.042,walnut,wood);
  }
  // A reshelving trolley against the west reading ledge.
  const x=-3.441*S.flip;
  for(let j=0;j<3;j++){
    b(x,.124+j*.365,2.359,1.016,.037,.514,walnut);
    b(x,.139+j*.365,2.145,1.016,.124,.039,honey);
    if(j<2)K.books(x-.416,.161+j*.365,2.303,8);
  }
  for(const q of [-1,1])for(const k of [-1,1]){
    const u=x+q*.472,v=2.359+.208*k;
    emit('disc',u,.001,v,.114,.114,.048,ink,metal);
    cyl(u,.056,v,.036,.977,bronze,brass);
    if(k>0)b(u,1.018,2.359,.043,.04,.454,walnut);
  }
  K.books(x-.383,.891,2.348,6);K.mug(x+.294,.891,2.386,green);
  f.mark('open reference book',.752,.752,.889);
  f.mark('celestial atlas',0,0,1.634);f.mark('book returns trolley',x,2.36,.893);
  S.plan.rear=[2.38,-1.866,1.562,108,3,78];
  f.special={...f.special,orrery:[-.868,1.941,1.727,-22,6,58]};
}

// Lay a seam and a pair of selvedges directly along the folded repair panel.
// Its tail wraps down over the edge, stopping short of the plinth.
function canvas(){
  if(MESH.inSailPanel)return;
  const panels=[],stripes=[];
  const at=(u,t,d)=>{
    const over=Math.max(0,t-.63)/.37, a=Math.min(1,over*4.4)*PI/2;
    const wrinkle=Math.cos(u*14+.2+t*2)*.017+Math.sin(u*21-t*3)*.011;
    const rise=.055*Math.exp(-(((u-.72)*13)**2))+.024+wrinkle*.6;
    const r=rise+d+.097;
    return [u-.5,.897+r*cos(a)-.835*Math.max(0,over-.225)/.775,-.498+Math.min(.63,t)*1.297+.72*r*sin(a)];
  };
  const band=(out,l,r,a,z,d)=>{
    const P=[at(l,a,d),at(l,z,d),at(r,z,d),at(r,a,d)];
    const x=P[1].map((v,k)=>v-P[0][k]),y=P[3].map((v,k)=>v-P[0][k]);
    const n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l0=Math.hypot(...n);
    out.push({P,N:Array(4).fill(n.map(v=>v/l0))},{P:P.slice().reverse(),N:Array(4).fill(n.map(v=>-v/l0))});
  };
  const turns=[0,.13,.26,.39,.52,.63,.65,.67,.69,.71,.728,.816,.91,1];
  for(let i=1;i<turns.length;i++){
    const a=turns[i-1],z=turns[i];
    for(let j=0;j<24;j++)band(panels,j/24,(j+1)/24,a,z,0);
    for(const u of [.04,.307,.328,.907])band(stripes,u,u+(u===.907?.06:.012),a,z,.006);
  }
  lay('inSailPanel',panels);lay('inSailHem',stripes);
}
function sailmaker(f,S,K){
  canvas();
  const {emit,b,cyl,lit}=K;
  emit('inSailPanel',-.121,.416,.902,1.018,.507,1.027,[.024,.135,.246],linen);
  emit('inSailHem',-.121,.416,.902,1.018,.507,1.027,paper,linen);
  // Long-arm bed, needle bar, presser foot and front-facing tension discs.
  b(.099,.911,.377,.927,.031,.319,steel,metal);
  b(.43,.934,.373,.201,.331,.267,enamel,metal);
  emit('inSeat',.098,1.218,.376,.935,.164,.257,enamel,metal);
  b(-.313,1.106,.373,.15,.197,.22,enamel,metal);
  b(.064,1.261,.509,.509,.071,.017,turquoise,metal);
  b(.112,1.299,.519,.323,.009,.005,paper,metal);
  cyl(-.317,.969,.431,.027,.142,steel);
  cyl(-.317,.943,.431,.007,.033,ink);
  b(-.317,.942,.449,.047,.013,.093,steel,metal);
  lit(-.321,1.096,.408,.085,.012,.076,[1,.814,.517],1.96);
  for(let j=0;j<3;j++){
    const u=-.33+j*.071;
    emit('disc',u,1.255,.513,.055,.055,.033,bronze,brass);
    emit('disc',u,1.266,.537,.033,.033,.021,ink,metal);
  }
  for(const [x,d,c] of [[.589,.273,ink],[.625,.218,steel],[.649,.079,bronze]])
    emit('disc',x,1.26-d/2,.372,d,d,.048,c,metal,Math.PI/2);
  for(let j=0;j<2;j++){
    const u=.29-.146*j;
    cyl(u,1.379,.369,.022,.199,steel);
    cyl(u,1.381,.369,.103,.149,j?paper:ochre,linen);
    for(const y of [1.38,1.523])cyl(u,y,.369,.122,.009,ink);
  }
  cyl(.389,.909,-.137,.018,.872,ink);
  b(.246,1.765,-.136,.337,.018,.021,steel,metal);
  b(.117,1.764,.123,.018,.02,.533,steel,metal);
  // Spool pegboard and a rail of individual needles and shears.
  b(0,1.102,-3.296,1.098,.926,.082,walnut);
  for(let k=0;k<4;k++)for(let j=0;j<5;j++){
    const x=(j-2)*.209,h=1.173+k*.216;
    emit('disc',x,h,-3.176,.117,.117,.194,[rust,ink,paper,ochre,turquoise][(j+k*2)%5],linen);
    emit('disc',x,h+.032,-3.056,.055,.055,.048,honey,wood);
  }
  b(0,1.031,-3.185,1.216,.072,.393,honey);
  f.mark('sail repair bed',-.317,.431,.941);
  f.mark('thread rack',0,-3.072,1.425);
  S.plan.inside=[.229,2.724,1.607,6,10,76];
  f.special={...f.special,sewing:[-.961,1.874,1.523,-34,12,58]};
}
function chandlery(f,S,K){
  const {b,cyl,emit}=K,x=S.flip*2.48;
  const dark=[.071,.098,.113];
  b(x-.307,.931,.17,1.551,.051,.578,dark,metal);
  for(let j=0;j<2;j++){
    const u=x-.773+.493*j,v=.169;
    for(const [y,d,h,c] of [[.98,.443,.061,steel],[1.038,.394,.018,ink],[1.049,.286,.179,steel],[1.228,.367,.057,porcelain],[1.275,.277,.035,steel],[1.309,.071,.033,bronze]])
      cyl(u,y,v,d,h,c,metal);
    for(let i=0;i<18;i++){
      const a=i*PI/9;
      b(u+.216*sin(a),.992,v+.216*cos(a),.04,.035,.04,steel,metal,a);
      if(i%3===0)cyl(u+.119*sin(a),1.311,v+.119*cos(a),.019,.009,ink,metal);
    }
    for(let i=0;i<4;i++)emit('rigCoil',u,1.053+i*.041,v,.325,.041,.325,i===3?ochre:paper,linen);
  }
  // The outgoing tail leads towards a set of press jaws and the outfeed.
  b(x-.066,1.179,.31,.659,.035,.032,ochre,linen);
  for(const q of [-1,1]){
    b(x+.29,.969,.309+q*.095,.135,.289,.132,steel,metal);
    b(x+.29,1.156,.309+q*.064,.153,.089,.091,ink,metal);
  }
  b(x+.641,1.018,.31,.749,.055,.068,steel,metal);
  b(x+.978,.933,.313,.119,.231,.146,steel,metal);
  b(x+.992,1.146,.306,.164,.044,.189,rust,metal);
  for(let j=0;j<3;j++){
    const u=x+.563+j*.207;
    emit('rigCoil',u,.938,-.067,.201,.029,.201,bronze,brass);
    b(u,.956,-.057,.046,.172,.042,ink,metal);
    cyl(u,1.123,-.057,.087,.061,[rust,blue,honey][j]);
  }
  // Rear stowage divided into bins for ferrules and slings.
  b(x,1.768,-2.765,2.486,.122,.126,walnut);
  for(let j=0;j<6;j++){
    const u=x+(j-2.5)*.379;
    b(u,1.603,-2.676,.035,.219,.171,bronze,brass);
    emit('rigLoop',u,.687+.118*(j%3),-2.595,.282,1.09-.118*(j%3),.091,[ochre,blue,rust][j%3],linen);
    b(u,1.313,-2.535,.306,.128,.035,paper,linen);
  }
  // Safety gear hangs by its collar. Leave a visible centre opening
  // and two separate buckles across each flotation vest.
  b(x,1.108,-.997,2.383,1.256,.083,blue);
  for(const h of [1.121,1.887,2.265])b(x,h,-.921,2.464,.068,.088,honey);
  for(let j=0;j<7;j++){
    const u=x-.981+.324*j;
    b(u,2.124,-.871,.036,.104,.205,bronze,brass);
    emit('rigLoop',u,1.436,-.772,.252,.764,.051,j%3===0?paper:j%3===1?ochre:turquoise,linen);
    b(u,1.78,-.731,.272,.095,.043,shade(paper,.85),linen);
  }
  for(let j=0;j<3;j++){
    const z=.552+.772*j,u=S.flip*3.77,c=[rust,ochre,turquoise][j];
    b(u,2.131,z,.493,.049,.626,honey);
    b(u,1.329,z,.071,.734,.548,c,linen);
    for(const q of [-1,1]){
      emit('inSeat',u-S.flip*.11,1.291,z+q*.157,.179,.677,.275,c,linen);
      emit('inSeat',u-S.flip*.086,1.86,z+q*.185,.183,.216,.138,c,linen);
      b(u-S.flip*.206,1.778,z+q*.149,.021,.056,.23,paper,linen);
    }
    for(const h of [1.401,1.615]){
      b(u-S.flip*.216,h,z,.032,.053,.626,ink,linen);
      b(u-S.flip*.237,h-.013,z,.038,.079,.081,steel,metal);
    }
  }
  f.mark('flotation vests',3.548*S.flip,1.324,1.638);
  f.mark('twin rope drums',x-.535,.178,1.28);f.mark('rigging press',x+.29,.309,1.156);
  f.mark('sling rack',x,-2.535,1.321);
  S.plan.inside=[-.14,2.923,1.463,-43,5,75];
  S.plan.rear=[.029,-1.758,1.448,-62,8,72];
  f.special={...f.special,rigging:[x-.569,1.688,1.645,-18,16,63]};
}
