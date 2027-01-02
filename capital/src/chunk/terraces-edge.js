// Doce at the head of the tram steps. Original 6.51 x 5.36 m conversion of
// the two west bays, using the existing high arched wall behind the bake room.
// Lisbon kiosk roof and ironwork   https://madaboutlisbon.com/kiosks.html
// Customer view into production   https://manteigaria.com/as-nossas-fabricas/chiado/
// Dark moulds and hand dispenser   https://onthegrid.city/lisbon/bairro-alto/manteigaria
// Warm marble and tile finishes   https://retaildesignblog.net/2016/04/17/fabrica-da-nata-patisserie-by-shopworks-portugal-lisbon-portugal/
// Dimensions, ironwork pattern, name and plum colour are design choices.
import {lay,MESH} from '../meshes.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,stone,wood,metal,brass,linen,china,tile,glow,blue,steel,ink,walnut,
  honey,bronze,paper,mist,porcelain,shade} from './room-kit.js';
const {sin,cos,PI,hypot}=Math;
const plum=[.302,.031,.037],wine=[.166,.017,.027],rose=[.441,.105,.068],
  gilt=[.661,.407,.119],lime=[.755,.695,.56],celadon=[.225,.397,.339],
  quartz=[.72,.678,.579],dark=[.041,.038,.035],slate=[.127,.135,.137],
  sky=[.109,.235,.31],flax=[.598,.414,.213],entry=-.725;
function face(F,a,b,c,d){
  const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=d.map((p,i)=>p-a[i]);
  const N=[y*w-z*v,z*u-x*w,x*v-y*u],r=hypot(...N);
  if(r>1e-8)F.push({P:[a,b,c,d],N:Array(4).fill(N.map(k=>k/r))});
}
// Seamed metal shell. The rear upstand sits against the building, with
// no suspended low ceiling across its two retained arched windows.
function roofParts(){
  const skin=[],ribs=[],rim=[[1,0],[.919,.043],[.866,.12],[.808,.26],[.72,.51],
    [.614,.781],[.53,.922],[.445,.99],[.375,1]];
  const corner=(i,j,k=0)=>{
    const [t,h]=rim[j];
    return [(i===0||i===3?-.5:.5)*(t+k),h+k,(i>1?-.5:.5)*(t+k)];
  };
  const u=(p,q,t)=>p.map((v,i)=>v+t*(q[i]-v));
  for(let s=0;s<4;s++){
    const n=(s+1)&3,div=s%2?5:7;
    for(let j=0;j<rim.length-1;j++){
      const a=corner(s,j),b=corner(n,j),c=corner(n,j+1),d=corner(s,j+1);
      face(skin,a,b,c,d);face(skin,d,c,b,a);
      for(let k=0;k<div;k++){
        const at=(y,t)=>u(corner(s,j+y,.008),corner(n,j+y,.008),t/div);
        face(ribs,at(0,k),at(0,k+.057),at(1,k+.057),at(1,k));
      }
    }
  }
  const cap=[0,1,2,3].map(s=>corner(s,rim.length-1));
  face(skin,...cap);face(skin,...cap.reverse());
  lay('inDoceSeam',ribs);lay('inDoceRoof',skin);
}
function shape(name,profile,n=12,frill=0){
  const faces=[];
  const p=(j,k)=>{
    const [r,y]=profile[j],a=2*PI*k/n;
    return [r*sin(a),y+(frill&&j===2?frill*cos(k*PI):0),r*cos(a)];
  };
  for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++)
    face(faces,p(j-1,i),p(j-1,i+1),p(j,i+1),p(j,i));
  lay(name,faces);
}
function prototypes(){
  if(MESH.inDoceRoof)return;
  roofParts();
  shape('inTart',[[.33,0],[.476,.62],[.5,.945],[.417,.86],[.356,.51]],14,.049);
  shape('inCustard',[[.43,.63],[.402,.863],[.19,.92],[.001,.91]],10);
  shape('inBrowned',[[.5,.01],[.31,.84],[.001,1]],6);
  shape('inFunnel',[[.045,0],[.068,.174],[.49,.917],[.5,1],[.46,.99],[.045,.193]],20);
  shape('inBell',[[.5,0],[.5,.06],[.338,.218],[.296,.718],[.224,.883],[.079,.95],[.062,1]],18);
}
function awning(K){
  const {emit,b,cyl}=K;
  // Front edge extends 420 mm beyond the mullions, clear of the lamp.
  b(0,3.012,-.39,7.121,.111,5.682,wine,metal);
  b(0,3.115,-.39,7.245,.065,5.739,gilt,brass);
  emit('inDoceRoof',0,3.176,-.39,7.223,1.177,5.713,plum,metal);
  emit('inDoceSeam',0,3.176,-.39,7.223,1.177,5.713,gilt,brass,0,.431,156);
  b(0,4.353,-.39,2.784,.058,2.192,wine,metal);
  for(const x of [-1.229,1.229]){
    cyl(x,4.411,-.39,.091,.279,gilt,brass);
    emit('inFruit',x,4.606,-.39,.156,.182,.156,gilt,brass);
  }
  // The baking flue rises independently behind the crest.
  cyl(1.651,3.112,-2.57,.279,1.867,steel);
  cyl(1.651,4.813,-2.57,.365,.052,dark);
  emit('inShade',1.651,4.97,-2.57,.48,.162,.48,dark,metal);
}
function window(K,x,w,z,side=0,sill=.706){
  const {b,emit}=K,a=side*PI*.5,c=cos(a),s=sin(a);
  const piece=(u,y,v,d,h,t,col,m=wood)=>b(x+c*u+s*v,y,z+c*v-s*u,d,h,t,col,m,a);
  if(sill){
    piece(0,0,0,w,sill-.085,.152,wine);
    piece(0,.006,.022,w,.136,.194,slate,stone);
    piece(0,sill-.085,.018,w,.085,.288,quartz,stone);
    const n=Math.ceil(w/.74);
    for(let i=0;i<n;i++){
      const t=w*((i+.5)/n-.5);
      piece(t,.193,.084,w/n-.074,sill-.331,.027,plum);
      piece(t,.229,.105,w/n-.142,sill-.399,.025,rose);
    }
  }
  piece(0,2.381,0,w,.099,.157,plum);
  piece(0,2.48,0,w,.532,.159,side?plum:wine);
  piece(0,2.503,.091,w,.023,.026,gilt,brass);
  piece(0,2.944,.091,w,.022,.026,gilt,brass);
  if(sill&&sill<.8){
    const n=Math.max(1,Math.round(w/.8));
    for(let i=1;i<n;i++)piece((i/n-.5)*w,sill,0,.049,1.765,.077,plum);
    piece(0,2.01,0,w,.047,.091,plum);
    for(let i=0;i<n;i++){
      const t=(i+.5-n*.5)*w/n;
      emit('inArch',x+c*t,2.041,z-s*t,w/n,.331,.061,gilt,brass,a);
      piece(t,2.071,0,.019,.274,.042,gilt,brass);
      piece(t,2.17,0,.087,.088,.05,sky,china);
    }
  }
}
function front(f,K){
  const {b,cyl,emit,plaque,lit}=K;
  b(0,-.176,-.641,6.51,.176,5.343,lime,tile);
  emit('inRamp',entry,-.069,2.423,1.959,.07,.796,quartz,stone);
  b(entry,.004,1.538,1.638,.01,.517,blue,linen);
  for(const v of [1.314,1.759])b(entry,.014,v,1.581,.003,.023,flax,linen);
  // The service shutter faces the inn's west kitchen. It opens over a
  // counter, never across the lane, with access to the alley on both sides.
  const xs=[-3.169,-1.764,.314,3.169];
  for(const x of xs){
    b(x,0,1.946,.169,3.012,.168,plum);
    b(x,.022,1.958,.207,.309,.239,slate,stone);
    b(x,.329,1.942,.215,.048,.225,gilt,brass);
    b(x,.38,2.038,.068,1.831,.062,rose);
    for(const [y,w] of [[2.288,.191],[2.359,.236],[2.966,.266]])
      b(x,y,1.959,w,.049,.242,gilt,brass);
  }
  for(let j=1;j<xs.length;j++)window(K,(xs[j-1]+xs[j])*.5,xs[j]-xs[j-1]-.169,1.946,0,j===2?0:.706);
  plaque(entry,2.486,2.113,1.994,14,plum);
  for(const s of [-1,1]){
    b(entry+s*.942,.001,1.899,.054,2.379,.145,gilt,brass);
    b(entry+s*.947,1.021,1.991,.035,.359,.083,bronze,brass);
    b(s*3.169,0,-3.184,.17,3.012,.184,wine);
    const post=s<0?-.685:-.474;
    b(s*3.169,0,post,.169,3.012,.149,plum);
    window(K,s*3.169,1.787-post,.968+post/2,s,.706);
    if(s<0){
      b(-3.169,0,-1.928,.169,3.012,2.336,lime,tile);
    }else{
      window(K,3.193,2.543,-1.822,1,.881);
      b(3.171,.88,-1.822,.781,.067,2.543,quartz,stone);
      for(let j=0;j<6;j++)b(3.275,2.489+j*.05,-1.925,.061,.043,2.33,slate,metal);
      b(3.307,2.449,-1.925,.083,.038,2.331,bronze,brass);
      lit(3.381,2.46,-1.925,.051,.029,1.849,[1,.75,.492],2.491);
      f.mark('inn handover',3.461,-1.824,.951);
    }
  }
  // Existing arches serve as borrowed light from the building behind.
  b(0,0,-3.228,6.188,.803,.171,lime,tile);
  b(0,.8,-3.191,6.249,.065,.256,quartz,stone);
  // A brass bell hangs from the end mullion rather than the sign itself.
  b(.327,2.428,2.237,.062,.061,.509,bronze,brass);
  cyl(.327,2.28,2.43,.019,.168,bronze,brass);
  emit('inBell',.327,2.104,2.43,.193,.191,.193,gilt,brass);
  cyl(.327,2.074,2.43,.036,.077,bronze,brass);
  awning(K);
}
function visits(w,f){
  f.route=[[entry,3.93],[entry,2.274],[entry,.965],[entry,-.564],[entry,-2.157]];
  const views={
    doce:[entry,3.93,1.65,0,-3,83],
    pastel:[-.754,1.411,1.528,-59,12,79],
    fornada:[entry,-2.157,1.65,122,16,79],
    dociaria:[3.653,5.68,1.678,38,-4,81],
    nata:[1.453,1.23,1.694,-7,27,64],
    ovens:[-.689,-.481,1.413,-49,8,77],
    pastrybench:[-.462,-.854,1.493,104,19,73],
    pantrylane:[4.545,3.78,1.661,6,-3,81]
  };
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw,pitch,fov,mood:'dawn',
      indoor:Math.abs(u)<3.17&&v<2};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({key,id:key});
  }
}
export function terracesEdge(w,batches,start){
  if(w.doce||!w.interiors.some(f=>f.type==='inn'))return start;
  const f=frame(-80.755,19.099,6613.48,0),S={type:'bakery',biome:'oldtown',flip:1,
    variant:0,offset:entry,H:3.014,frontEdge:1.975,accent:plum,wall:lime};
  Object.assign(f,{type:S.type,title:'Doce · Terrace bakery',keys:['doce','pastel','fornada'],looks:[],
    layout:'Tart counter, bake room and side collection hatch',
    volume:{w:6.51,d:5.343,H:4.71,center:-.64,back:-3.31}});
  register(f,'oldtown',f.title,S);
  f.property.z=f.z+2.481;
  f.property.fixtures[0].z=f.z+2.03;
  f.property.note='Custard tarts baked in view of the counter · boxed trays across the lane to the inn';
  f.property.work='Receive flour, clear the tins and take warm pastries to the breakfast room.';
  const K=kit(f,84,S),outer=kit(f,85,{...S,frontEdge:-100});
  prototypes();front(f,K);shop(f,K);decks(f,K);bench(f,K);lane(outer);
  for(const [x,z,p,c] of [[1.7,.817,2.94,[1,.713,.398]],[-2.352,1.29,2.75,[1,.799,.578]],
    [-2.195,-1.584,2.5,[1,.891,.734]],[1.551,-1.371,2.94,[1,.769,.555]]])K.point(x,2.577,z,4.865,c,p);
  f.lights=new Float32Array(K.lamps);
  visits(w,f);delete f.mark;
  w.places.push([f.title,...f.at(entry,3.93),f.keys[0]]);
  w.interiors.push(f);w.doce=true;
  for(const kit of [K,outer])for(const {mesh,near,rows} of kit.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+2.44,z:f.z,r:7.9,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}

// A tray is either at the filling bench (raw custard in spun steel cups)
// or at the counter. Leave a few gaps in the baked trays, and rotate the
// irregular browned patches so the same scorch never repeats down a row.
function tarts(K,x,y,z,n,m,baked,left=n*m){
  const {b,emit,roll}=K;
  const w=n*.111+.039,d=m*.111+.039,pan=baked?steel:ink;
  b(x,y,z,w,.016,d,pan,metal);
  for(const s of [-1,1]){
    b(x,y+.016,z+s*(d-.009)*.5,w,.024,.009,pan,metal);
    b(x+s*(w-.009)*.5,y+.016,z,.009,.022,d-.021,pan,metal);
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    if(j*n+i>=left)continue;
    const u=x+(i+.5-n*.5)*.111+(roll()-.5)*.009,v=z+(j+.5-m*.5)*.111+(roll()-.5)*.009;
    const a=roll()*2*PI,r=.096+roll()*.004,h=.036+roll()*.007;
    const item=(mesh,w,height,col,m)=>emit(mesh,u,y+.016,v,w,height,w,col,m,a,roll(),39);
    item('inTart',r,h,baked?shade([.628,.231,.033],.843+.323*roll()):dark,baked?linen:metal);
    if(!baked&&j===m-1&&i>1)continue;
    item('inCustard',r,h,baked?[.911,.5,.076]:[.924,.699,.286],china);
    if(!baked)continue;
    for(let l=0;l<3;l++){
      const t=a+2.2*l,q=.012+.012*roll();
      emit('inBrowned',u+sin(t)*q,y+.016+h*.91,v+cos(t)*q,
        .007+roll()*.013,.0017,.005+.011*roll(),l===0?walnut:[.159,.042,.009],linen,t,roll(),19);
    }
  }
}
function carton(K,x,y,z,c=plum){
  const {b}=K;
  b(x,y,z,.338,.104,.24,lime,linen);
  b(x,y+.089,z,.344,.027,.245,paper,linen);
  b(x,y+.116,z,.077,.004,.245,c,linen);
  b(x,y+.005,z+.125,.077,.112,.006,c,linen);
  b(x,y+.032,z+.13,.036,.05,.006,gilt,linen);
}
function shop(f,K){
  const {b,cyl,emit,lit,pendant,stool,mug}=K;
  // Full service on one side, freestanding customer ledge opposite.
  // The 1.05 m server aisle behind the display continues into the bake room.
  const a=.304,z=.098;
  b(1.627,0,z,2.52,.144,.637,slate,metal);
  b(1.627,.141,z,2.646,.783,.721,plum,wood);
  for(let i=0;i<5;i++){
    const u=a+.267+i*.529;
    b(u,.231,.468,.48,.554,.026,wine);
    b(u,.266,.487,.43,.481,.015,rose);
    emit('inArch',u,.576,.504,.317,.145,.011,gilt,brass);
  }
  b(1.627,.832,z,2.683,.033,.779,gilt,brass);
  b(1.627,.913,z,2.717,.091,.8,quartz,stone);
  // A raised rim and thin green edges keep the tart display legible
  // without a second transparent pass over the street-facing case.
  for(const x of [.453,2.112])for(const v of [-.193,.394]){
    b(x,1.004,v,.016,.396,.016,celadon,china);
    b(x,1.004,v,.038,.028,.038,bronze,brass);
  }
  for(const v of [-.193,.394])b(1.281,1.397,v,1.703,.018,.015,celadon,china);
  for(const x of [.453,2.112])b(x,1.398,.1,.014,.014,.583,celadon,china);
  lit(1.284,1.38,-.181,1.648,.016,.034,[1,.79,.459],1.938);
  tarts(K,.873,1.004,.099,6,4,true,18);
  tarts(K,1.687,1.004,.099,6,4,true,22);
  for(const u of [.871,1.68]){
    b(u,1.004,.414,.18,.077,.013,walnut,wood);
    b(u,1.013,.424,.157,.061,.009,paper,linen);
    for(let i=0;i<4;i++)b(u-.048+i*.032,1.029,.431,.014,.032,.004,plum,linen);
  }
  // Counter balance, receipt spool, till display and two wrapped orders.
  b(2.537,1.004,.16,.445,.119,.36,steel,metal);
  b(2.537,1.121,.16,.428,.017,.346,mist,metal);
  b(2.537,1.037,.349,.252,.058,.02,ink,metal);
  for(let i=0;i<4;i++)lit(2.532+i*.021,1.051,.361,.012,.031,.006,[.157,.94,.612],1.932);
  carton(K,2.514,1.14,.184);
  b(2.765,1.004,-.14,.179,.137,.176,ink,metal);
  b(2.766,1.139,-.131,.098,.075,.008,paper,linen);
  f.mark('tart display',1.28,.466,1.021);
  f.mark('order scale',2.537,.331,1.144);
  // Filled takeaway shelf below the return.
  b(1.664,.68,1.707,2.632,.082,.344,honey,wood);
  for(const [u,n] of [[.783,3],[1.145,1],[1.524,1]])
    for(let j=0;j<n;j++)carton(K,u,.763+.12*j,1.681);
  for(const u of [2.362,2.573,2.793]){
    cyl(u,.762,1.667,.148,.254,sky,china);
    cyl(u,1.012,1.667,.16,.033,gilt,brass);
    b(u,.856,1.588,.095,.079,.019,paper,linen);
  }
  b(-2.453,.85,1.697,1.237,.088,.48,quartz,stone);
  for(const u of [-2.886,-1.997])b(u,.395,1.776,.046,.454,.173,bronze,brass);
  stool(-2.399,1.085,.625,.406);
  emit('inDish',-2.245,.94,1.655,.174,.026,.166,porcelain,china);
  mug(-2.239,.953,1.661,sky);
  b(-2.693,.941,1.699,.235,.008,.154,flax,linen,.091);
  b(-2.673,.949,1.697,.237,.005,.17,paper,linen,-.08);
  for(let i=0;i<4;i++)b(-2.691,.954,1.673+.022*i,.156,.002,.006,slate,linen);
  cyl(-2.913,.938,1.649,.091,.135,bronze,brass);
  emit('inShade',-2.913,1.067,1.649,.091,.033,.09,steel,metal);
  for(const u of [-2.432,.952,2.202])pendant(u,2.323,.566,3.011,1);
  // Decorative enamel fascia and recess in the front case.
  for(const [x,w] of [[-2.469,1.195],[1.725,2.431]]){
    for(let j=-1;j<=1;j++){
      const u=x+j*(w*.289);
      b(u,2.694,2.044,w*.211,.03,.036,gilt,brass);
      emit('inArch',u,2.736,2.05,w*.179,.097,.042,flax,brass);
      b(u,2.629,2.061,.054,.075,.029,celadon,china);
    }
  }
}
function decks(f,K){
  const {b,cyl,emit,lit}=K,x=1.165,z=-2.414;
  // Freestanding thermal screen between the hot decks and the old arch.
  // Folded edges hold it off the glazing. A boxed transition picks up
  // the flue towards the eastern side of the roof.
  b(x,.869,-3.076,2.12,2.128,.048,steel,metal);
  for(const s of [-1,1]){
    b(x+s*1.036,.869,-3.024,.052,2.136,.096,slate,metal);
    b(x+s*1.037,.868,-2.977,.042,2.127,.014,mist,metal);
  }
  b(x,2.839,-3.025,2.085,.088,.094,mist,metal);
  b(x+.429,2.635,z-.113,.503,.377,.488,steel,metal);
  for(const y of [2.59,2.902])b(x+.111,y,z-.034,1.2,.044,.847,slate,metal);
  // Three separately controlled decks, each wide enough for a pair of
  // trays. Chamber, door surround and light strip sit at different depths.
  for(const s of [-1,1])for(const q of [-1,1])b(x+s*.714,0,z+q*.468,.075,.433,.076,steel,metal);
  b(x,.143,z,1.474,.044,.98,steel,metal);
  for(let j=0;j<4;j++)b(.993,.192+j*.034,z,.935,.026,.732,j%2?slate:ink,metal);
  b(x,.399,z,1.798,1.685,1.235,steel,metal);
  b(x,2.073,z,1.934,.174,1.349,mist,metal);
  b(x,2.242,z,1.824,.235,1.278,slate,metal);
  b(x,2.466,z,.855,.546,.746,steel,metal);
  for(let i=0;i<3;i++){
    const y=.444+.538*i;
    b(x-.124,y,-1.766,1.479,.498,.087,mist,metal);
    b(x-.124,y+.077,-1.713,1.379,.274,.025,ink,metal);
    b(x-.124,y+.103,-1.695,1.22,.197,.023,i===0?dark:[.214,.068,.024],metal);
    for(let j=0;j<5;j++)emit('inBread',.584+.238*j,y+.118,-1.663,.174,.072,.033,
      i?[.636,.213,.024]:walnut,linen,0,.431,36);
    if(i)lit(x-.124,y+.093,-1.677,1.289,.021,.012,[1,.246,.057],2.48);
    for(const q of [-1,1]){
      b(x-.124+q*.612,y+.385,-1.619,.042,.069,.196,slate,metal);
      b(x-.124+q*.679,y+.031,-1.683,.121,.041,.081,ink,metal);
    }
    b(x-.124,y+.39,-1.518,1.29,.053,.038,dark,metal);
    b(1.927,y,-1.795,.195,.487,.076,slate,metal);
    for(const s of [-1,1]){
      lit(1.926+s*.044,y+.352,-1.751,.056,.054,.016,s===1?[.924,.191,.033]:[.111,.882,.436],1.72);
      b(1.925,y+.217+s*.077,-1.739,.069,.072,.06,ink,metal);
      b(1.93,y+.233+s*.077,-1.704,.011,.031,.014,porcelain,china);
    }
  }
  for(let j=0;j<21;j++)b(.423+j*.073,2.119,-1.734,.028,.086,.023,slate,metal);
  f.mark('deck oven',x,-1.521,1.283);
  // Hand-off on the far half of the opening so the inn's service view
  // retains the line of sight across the alley.
  for(let j=0;j<2;j++)carton(K,3.093,.948+.12*j,-2.706);
  carton(K,3.089,.948,-2.384,sky);
  b(3.057,.948,-1.679,.258,.009,.272,sky,linen);
  b(3.057,.957,-1.679,.233,.009,.246,paper,linen);
}

function bench(f,K){
  const {b,emit,cyl,lit,mug}=K;
  const x=-2.585;
  // Chilled drawers, folded cloth, stone top and shallow inset wash bowl.
  b(x,.081,-1.267,.816,.748,3.094,mist,metal);
  b(x,.829,-1.267,.889,.076,3.191,quartz,stone);
  for(const z of [-1.892,-1.249,-.607,.034]){
    b(x+.416,.134,z,.039,.639,.61,steel,metal);
    b(x+.439,.161,z,.012,.575,.54,celadon,metal);
    b(x+.469,.635,z,.036,.039,.314,bronze,brass);
  }
  for(const y of [.169,.405])b(-2.064,y,-1.254,.037,.014,.374,steel,metal);
  for(let j=0;j<3;j++)b(-2.045,.443+.043*j,-1.247,.14,.035,.308,j===1?blue:lime,linen);
  // Small mixer with pivoting motor, metal bowl and breaker switch.
  b(-2.644,.905,-2.547,.571,.048,.477,dark,metal);
  b(-2.839,.946,-2.548,.18,.646,.352,plum,metal);
  emit('inSeat',x,1.502,-2.548,.713,.243,.318,rose,metal);
  emit('inCup',-2.482,.953,-2.555,.383,.291,.383,steel,metal);
  cyl(-2.46,1.2,-2.551,.049,.342,steel,metal);
  for(let i=0;i<5;i++){
    const a=i*1.257;
    cyl(-2.46+.05*sin(a),1.154,-2.551+.05*cos(a),.009,.169,steel);
  }
  cyl(-2.46,1.31,-2.55,.144,.071,dark,metal);
  b(-2.722,1.377,-2.363,.088,.049,.026,bronze,brass);
  f.mark('pastry mixer',-2.385,-2.53,1.117);
  // The funnel empties into the nearest row of tins. The fork supports
  // its heavy top ring, with a thumb gate and pull rod up the outside.
  tarts(K,-2.514,.905,-1.833,5,4,false);
  const u=-2.439,z=-1.634;
  cyl(u-.206,.905,z,.022,.565,steel);
  b(u-.156,1.398,z,.121,.021,.032,steel,metal);
  emit('inFunnel',u,1.123,z,.263,.326,.263,gilt,brass);
  cyl(u,1.41,z,.207,.006,[.856,.576,.217],china);
  b(u+.171,1.334,z,.039,.102,.041,bronze,brass);
  b(u+.12,1.429,z,.142,.017,.037,dark,wood);
  cyl(u+.053,1.142,z,.008,.283,steel);
  cyl(u,1.071,z,.018,.081,gilt,brass);
  f.mark('custard dispenser',u,z,1.116);
  // A sheet being rolled, sections of the dough log, cutter and scraper.
  b(x,.906,-.989,.785,.03,.829,honey,wood);
  b(x-.078,.936,-1.08,.479,.013,.469,paper,linen,.067);
  for(let i=0;i<4;i++)
    cyl(-2.336,.936,-1.168+.115*i,.081,.049,paper,linen);
  b(-2.648,.937,-.707,.282,.027,.079,walnut,wood,.092);
  b(-2.651,.938,-.765,.211,.051,.093,mist,metal,.092);
  for(const [dy,w,d,col] of [[0,.609,.583,steel],[.016,.533,.513,slate],[.021,.439,.412,ink]])
    b(x,.905+dy,-.148,w,.016,d,col,metal);
  cyl(x-.341,.904,-.135,.035,.364,steel);
  b(x-.243,1.235,-.135,.222,.035,.039,steel,metal);
  cyl(x-.135,1.142,-.135,.026,.123,steel);
  mug(-2.852,.906,.237,blue);
  f.mark('tin sink',x,-.148,.943);
  // Spaced tile inset in the wall and lifted ingredient ledge. A narrow
  // suspended rack with its own light stops short of the window latch.
  for(let i=0;i<10;i++){
    b(-3.077,1.098,-2.95+i*.229,.022,.217,.218,i%2?celadon:sky,china);
    b(-3.061,1.167,-2.95+i*.229,.016,.079,.081,lime,china);
  }
  b(-2.921,1.812,-1.912,.327,.049,2.178,walnut,wood);
  lit(-2.786,1.792,-1.9,.04,.028,1.958,[1,.803,.528],2.03);
  for(const z of [-2.817,-1.144])b(-2.953,1.719,z,.235,.095,.043,bronze,brass);
  for(let j=0;j<6;j++){
    const z=-2.729+j*.283,h=[.358,.314,.36,.358,.298,.309][j];
    cyl(-2.924,1.862,z,.213,h,j<2?sky:porcelain,china);
    cyl(-2.924,1.863+h,z,.217,.03,j<2?gilt:walnut,wood);
    b(-2.814,1.968,z,.012,.093,.129,j<2?lime:blue,linen);
  }
  b(-2.49,2.886,-1.699,.314,.125,2.481,quartz,metal);
  lit(-2.487,2.866,-1.691,.258,.035,2.37,[1,.914,.74],2.158);
  // Cooling rack in the centre rear bay, where both lines can reach it.
  const rack=-1.766;
  for(const q of [-1,1]){
    b(rack+.342*q,.1,-2.778,.035,1.733,.496,steel,metal);
    for(let i=0;i<2;i++)cyl(rack+.342*q,0,-2.953+i*.354,.109,.12,ink);
    b(rack,.118,-2.779+q*.218,.674,.049,.042,slate,metal);
  }
  for(let j=0;j<10;j++){
    const y=.267+j*.16;
    if(j===1||j===7||j===8)continue;
    b(rack,y,-2.751,.661,.03,.489,slate,metal);
    b(rack,y+.027,-2.517,.651,.019,.017,steel,metal);
    if(j===3||j===5)tarts(K,rack,y+.031,-2.747,4,3,true,j===5?11:8);
  }
  f.mark('cooling rack',rack,-2.495,1.166);
}
function lane(K){
  const {b,lit,cyl,emit}=K;
  // Alley between bakery and inn. A continuous drainage slot is flush
  // with the court and finishes before it reaches the two opposite sills.
  const y=-.069;
  b(4.019,y,.014,.108,.007,4.368,slate,metal);
  for(const x of [3.954,4.084])b(x,y,.014,.023,.01,4.401,steel,metal);
  for(let j=0;j<24;j++)b(4.019,y+.006,-2.057+j*.181,.092,.004,.019,steel,metal);
  for(const x of [3.689,5.388])for(let j=0;j<11;j++)
    b(x,y-.014,-1.738+.421*j,.266,.022,.406,j%2?flax:quartz,stone);
  // The inn's lime return terminates at u5.75 and v-1.774. Do not extend
  // the hard skirting or the rain leader across its existing kitchen door.
  b(5.699,-.05,.316,.099,.358,3.325,slate,stone);
  b(5.681,.305,.316,.141,.049,3.324,quartz,stone);
  cyl(5.612,.011,1.967,.102,6.502,steel);
  cyl(5.612,y,1.967,.139,.529,slate);
  for(const h of [.43,1.909,3.643,5.978]){
    cyl(5.612,h,1.967,.133,.048,bronze,brass);
    b(5.675,h,1.967,.116,.056,.051,steel,metal);
  }
  b(5.664,6.482,1.967,.249,.186,.256,slate,metal);
  // Blue enamel service number 2 and a lamp under the rain course.
  b(5.718,1.564,-.921,.054,.285,.292,blue,china);
  for(let j=0;j<3;j++)b(5.683,1.624+.082*j,-.921,.018,.019,.119,porcelain,china);
  for(const s of [-1,1])b(5.684,1.71+s*.04,-.921+s*.048,.018,.07,.023,porcelain,china);
  b(5.593,2.549,-.824,.361,.051,.039,dark,metal);
  cyl(5.453,2.423,-.824,.029,.155,dark);
  emit('inLantern',5.453,2.332,-.824,.251,.156,.251,slate,metal);
  emit('cyl',5.453,2.142,-.824,.151,.203,.151,[1,.686,.337],glow,0,2.978);
  cyl(5.453,2.125,-.824,.2,.035,bronze,brass);
  // Folded insulated delivery panniers hung at the inn side of the lane.
  b(5.685,1.226,.489,.118,.124,1.521,walnut,wood);
  for(let j=0;j<3;j++){
    const v=.018+.473*j,h=j===0?.802:.603;
    b(5.577,1.24,v,.174,.039,.041,bronze,brass);
    for(const s of [-1,1])b(5.572,1.036,v+s*.059,.04,.211,.017,flax,linen);
    b(5.568,1.232,v,.035,.02,.137,flax,linen);
    b(5.591,1.071-h,v,.161,h,.385,j===2?celadon:blue,linen);
    b(5.505,.949,v,.032,.128,.396,slate,linen);
    b(5.484,.751,v,.019,.105,.218,porcelain,linen);
  }
  // A shallow framed dispatch board with a covered waiting shelf.
  b(5.712,1.496,.479,.053,.644,1.253,walnut,wood);
  b(5.681,1.548,.479,.018,.54,1.152,blue,wood);
  for(let i=0;i<4;i++){
    const z=.079+.26*i;
    b(5.664,1.654+(i%2)*.061,z,.015,.263,.19,i===3?flax:paper,linen);
    for(let j=0;j<3;j++)b(5.655,1.743+j*.043+(i%2)*.062,z,.005,.011,.122,sky,linen);
  }
  b(5.557,2.139,.482,.39,.052,1.391,slate,metal);
  lit(5.426,2.116,.481,.026,.024,1.238,[1,.776,.423],2.373);
}
