// Yue Fang, a pastry counter and bake room in an existing ground-floor
// shop. Metres from the outer edge of its covered pavement. +v faces out.
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,brass,wood,stone,metal,tile,linen,china,plaster,ink,bronze,honey,walnut,paper,steel,porcelain,shade} from './room-kit.js';
import {roomEnvelope} from '../room-camera.js';
import {glazing} from './vale-glass.js';
import {yueCounter} from './yue-counter.js';
import {yueWorkshop} from './yue-workshop.js';
import {yueFront} from './yue-front.js';
import {yueElevation} from './yue-elevation.js';

const {abs,PI}=Math,cream=[.729,.659,.519],jade=[.168,.326,.274],liner=[.544,.627,.578],cocoa=[.087,.037,.024],
  plum=[.139,.026,.03],door=-1.468,H=3.09,R=3.087;
function survey(w,lane){
  // Match the physical address before opening the solid volume. The floor,
  // sign carrier, rear block and fittings must all belong to this tenancy.
  const unit=w.retail?.find(t=>{
    if(t.use!=='bakery'||t.type!=='food'||abs(t.width-6.175)>.008||abs(t.depth-5.219)>.008)return false;
    const [u,v]=lane.local(t.x,t.z);
    return abs(u+16.584)<.012&&abs(v-10.8)<.012;
  });
  if(!unit)return;
  const [x,z]=lane.at(-18.401,10.8);
  const f=frame(x,lane.y+.05,z,lane.a-PI),D=w.data;
  const found={},parts=[],rolls=[],plates=[];
  for(const batch of w.draws){
    if(batch.tenant||batch.mover||!['box','inBread'].includes(batch.mesh))continue;
    for(let i=12*batch.first;i<12*(batch.first+batch.count);i+=12){
      if(abs(D[i]-x)>6||abs(D[i+2]-z)>16||abs(D[i+3]+PI-f.a)>.001)continue;
      const [u,v]=f.local(D[i],D[i+2]),y=D[i+1]-f.y;
      if(abs(u)>R||v< -14.99||v>1.57)continue;
      const at=(U,V,Y,W,A,B)=>abs(u-U)<.009&&abs(v-V)<.009&&abs(y-Y)<.006&&
        abs(D[i+4]-W)<.008&&abs(D[i+5]-A)<.007&&abs(D[i+6]-B)<.008;
      if(batch.mesh==='inBread'){
        if(u>-.55&&u<2.56&&v< -1.8&&v> -2.74&&y>.51&&y<.93)rolls.push(i);
      }else if(at(0,-10.41,-.05,6.175,3.3,9.181))found.rear=i;
      else if(at(0,-7.5,3.25,6.175,19.2,15))found.tower=i;
      else if(at(0,.06,3.25,4.446,18.6,.2))found.tile=i;
      else if(at(0,.15,2.7,5.875,.55,1.3))found.hood=i;
      else if(at(0,-2.91,-.09,6.175,.09,5.819))found.floor=i;
      else if(at(1.143,.83,2.729,1.91,.477,.067))found.name=i;
      else if(at(0,-5.699,0,5.765,2.55,.22))found.back=i;
      else if(at(0,-5.769,2.6,5.475,.36,.1))found.light=i;
      else if(at(0,-.6,2.6,5.775,.56,.3))found.beam=i;
      else if(at(-2.687,1.51,3.85,.34,14.477,.06))found.strip=i;
      else if(at(-2.687,.85,3.75,.3,14.677,1.25))found.sign=i;
      else if(at(-2.687,.85,y,.36,.7,.75)&&y>4.5&&y<17)plates.push(i);
      else if(abs(u)<2.88&&v<-.821&&v> -5.75&&y>=-.001&&y<3.086)parts.push(i);
    }
  }
  if(Object.keys(found).length!==11||plates.length!==10||parts.length!==38||rolls.length!==21)return;
  return {f,unit,found,parts,rolls,plates};
}
function adapt(w,{f,unit,found:t,parts,rolls,plates}){
  const D=w.data;
  const box=(i,x,y,z,a,h,d,c,m=wood)=>{
    const [X,Z]=f.at(x,z);
    D.set([X,f.y+y,Z,f.a,a,h,d,m,...c,.473],i);
  };
  // Keep the same instance slots and surrounding draw ranges. The old
  // shallow display is now a display room and a nine-metre production bay.
  box(t.rear,0,-.086,-10.416,6.174,.086,9.168,liner,tile|128|16384);
  box(t.back,1.202,0,-5.724,3.37,1.043,.152,jade,tile|16384);
  box(t.name,0,2.753,.832,5.94,.451,.093,cocoa,metal);
  box(t.light,0,2.71,-5.725,5.716,.373,.147,cream,plaster|16384);
  D.set([stone|192,.61,.525,.412,.421],t.tile+7);
  D.set([metal,...cocoa,.864],t.hood+7);
  D.set([stone,...cream,.621],t.beam+7);
  // Rebuild the tall illuminated advertising box as a short two-sided
  // perpendicular sign. The former letter blocks become mounting flanges.
  box(t.sign,-2.687,3.75,.85,.187,3.185,1.25,plum,metal);
  box(t.strip,-2.687,3.761,1.493,.203,3.157,.044,bronze,brass);
  for(let j=0;j<plates.length;j++)box(plates[j],-2.687,3.79+j*.333,.136,.166,.098,.254,steel,metal);
  D.set([tile|16384,.435,.301,.189,.917],t.floor+7);
  for(let j=0;j<parts.length;j++){
    const s=j<19?-1:1;
    box(parts[j],s*2.88,.116,-6.069-(j%19)*.461,.016,1.231,.455,shade(liner,.881+.028*(j%4)),tile|16384);
  }
  // A sample tray sits just inside the high street window. Keep the
  // original round loaves in three rows, each on its own timber riser.
  for(let j=0;j<rolls.length;j++){
    const i=rolls[j],r=Math.floor(j/7),u=1.184+.186*(j%7),v=-1.012-r*.099;
    const d=.085+(D[i+4]-.265)*.151;
    box(i,u,.657+r*.028,v,d*1.57,.069,d,shade([.69,.333,.097],.84+.08*(j%4)),wood|16|16384);
  }
  const [x,z]=f.at(door,-.908);
  // Keep the street directory and room index at one address. The original
  // bay record remains available for the physical lease lookup.
  Object.assign(f.property,{id:unit.id,x,z,frontage:unit.width,footprint:{width:unit.width,depth:15,storeys:7},
    note:'Gift boxes and cake samples at street level. The full bake room is behind the glass partition.'});
  Object.assign(f.property.fixtures[0],{x,z});
  Object.assign(unit,{interior:f.property.id,x,z,y:f.y});
}
function washWall({b,cyl}){
  const coral=[.636,.082,.042],amber=[.745,.402,.09],char=[.065,.054,.049];
  // Start and end of shift occupy different sides of the ticket rail.
  // Each tab sits above a laminated slip with a batch and a tray tally.
  const x=-1.626;
  b(x,.997,-14.735,1.913,.849,.103,jade,metal);
  b(x,1.108,-14.671,1.847,.698,.034,cocoa,metal);
  for(const s of [-1,1]){
    const u=x+s*.45;
    b(u,1.631,-14.636,.867,.141,.041,s===1?jade:coral,metal);
    for(const d of [-1,0,1])b(u+d*.146,1.662,-14.609,.088,.063,.018,paper,linen);
  }
  b(x,1.548,-14.625,1.831,.038,.078,steel,metal);
  for(let i=0;i<7;i++){
    if(i===4)continue;
    const u=x+(i-3)*.242,h=1.132+.014*((i*7)%4);
    b(u,h,-14.609,.217,1.556-h,.031,i%3?paper:[.841,.582,.394],linen);
    b(u,1.489,-14.585,.078,.094,.033,steel,metal);
    b(u,1.402,-14.581,.161,.043,.016,i<4?coral:jade,linen);
    for(let j=0;j<3;j++)b(u-.017,h+.058+.046*j,-14.584,.079+.009*((i+j)%5),.015,.016,char,linen);
    if(i===1||i===5)b(u+.065,h+.057,-14.582,.029,.11,.015,coral,linen);
  }
  // Under-counter tray stack. Shallow enough to clear the low machine
  // as it turns for the sink. The last two slots hold the red return tubs.
  b(x,.076,-14.531,1.995,.082,.519,steel,metal);
  b(x,.851,-14.552,2.051,.069,.555,liner,stone);
  for(const u of [x-.964,x+.034,x+.967]){
    for(const z of [-14.745,-14.302])b(u,0,z,.049,.862,.044,steel,metal);
  }
  for(let j=0;j<6;j++){
    const h=.181+.108*j;
    b(x-.464,h,-14.493,.897,.046,.452,ink,metal);
    b(x-.464,h+.016,-14.256,.914,.021,.028,liner,metal);
    if(j<4||j===5){
      b(x-.464,h+.043,-14.485,.808,.023,.392,steel,metal);
      b(x-.464,h+.065,-14.302,.805,.023,.023,liner,metal);
    }
  }
  for(const j of [0,1]){
    const y=.169+j*.331,u=x+.492;
    b(u,y,-14.516,.805,.303,.469,shade(coral,.686+.221*j),metal);
    b(u,y+.296,-14.517,.824,.033,.491,coral,metal);
    b(u,y+.223,-14.275,.275,.047,.021,char,metal);
    b(u,y+.056,-14.272,.203,.101,.023,paper,linen);
  }
  // A drain and textured standing mat stop short of the through route.
  const z=-13.415;
  b(1.309,.001,z,2.456,.007,.163,ink,metal);
  for(let i=0;i<42;i++)b(.131+i*.0575,.008,z,.033,.006,.159,steel,metal);
  for(const s of [-1,1])b(1.309,.005,z+s*.088,2.456,.009,.015,steel,metal);
  b(1.264,.002,-12.843,2.15,.012,.801,jade,tile);
  for(let j=0;j<12;j++)b(1.264,.014,-13.193+j*.064,2.064,.003,.013,shade(jade,.614),linen);
  for(const u of [.342,2.196])b(u,.015,-12.844,.064,.004,.71,amber,linen);
}
// The tile finish supplies its own joints. The inlaid strip follows the
// public aisle only. A broken line of diamonds echoes the patterned cartons.
// Project the 3 mm trim above the base so it survives grazing views.
function floorBorders({emit}){
  const piece=(u,v,w,d,c,m=stone,a=0,h=.003)=>
    emit('box',u,.00035,v,w,h,d,c,m,a,.516,62);
  const moss=[.137,.193,.15],almond=[.672,.546,.361],sand=[.493,.376,.217];
  const start=-1.08,end=-5.556;
  for(const side of [-1,1]){
    const u=door+side*.763;
    piece(u,(start+end)*.5,.073,start-end,moss);
    piece(u-side*.065,(start+end)*.5,.012,start-end,bronze,brass);
    for(let j=0;j<9;j++){
      const z=-1.33-j*.5;
      piece(u,z,.063,.063,j%2?sand:almond,stone,PI/4,.005);
    }
  }
  for(const z of [start,end]){
    piece(door,z,1.448,.032,moss);
    piece(door,z+(z===start?-.054:.054),1.384,.014,bronze,brass);
  }
  // A darker perimeter follows the wet station around to the drain.
  // The flecked workroom field is continuous across the trolley route.
  const c=[.274,.399,.356];
  for(const side of [-1,1]){
    piece(side*2.746,-10.337,.168,8.87,c);
    piece(side*2.633,-10.337,.023,8.87,jade);
  }
  piece(0,-14.641,5.203,.262,c);
  piece(0,-14.471,5.203,.024,jade);
  for(const u of [.014,2.586])piece(u,-13.976,.055,.952,c);
}
function architecture(w,f,K){
  const {b,cyl,lit}=K,g=glazing(w,f);
  const panel=(x,X,y,h,z,d,c,m)=>b((x+X)/2,y,z,X-x,h,d,c,m);
  // Behind the shop. Tiled workroom, borrowed light over the sink and
  // a screened vent above the cleaning cupboard on the blind side.
  b(0,H,-10.416,6.174,.157,9.168,porcelain,plaster);
  for(const s of [-1,1]){
    b(s*2.987,0,-10.411,.20,H,9.179,liner,plaster);
    b(s*2.863,.002,-10.328,.053,.129,8.906,jade,tile);
    b(s*2.868,1.348,-10.228,.041,.044,8.765,jade,tile);
  }
  b(0,0,-14.909,5.775,1.89,.182,liner,tile);
  b(0,2.74,-14.909,5.775,.35,.182,liner,plaster);
  for(let j=0;j<6;j++){
    const x=(j-2.5)*1.136;
    b(x,1.887,-14.896,.08,.855,.172,jade,metal);
    if(j<5)g.end(x+.032,x+1.104,1.904,2.721,2.721,-14.912,-1);
  }
  for(const y of [1.872,2.704])b(0,y,-14.898,5.743,.055,.207,jade,metal);
  for(const z of [-7.292,-12.278]){
    b(-2.835,2.128,z,.121,.594,1.051,steel,metal);
    for(let j=0;j<8;j++)b(-2.758,2.152+j*.068,z,.045,.036,.937,ink,metal);
  }
  b(-2.667,.116,-10.052,.372,1.639,1.519,jade,metal);
  for(const y of [.071,1.755])b(-2.668,y,-10.052,.397,.045,1.555,steel,metal);
  for(let j=0;j<3;j++){
    const z=-10.545+j*.497;
    b(-2.461,.154,z,.043,1.576,.474,liner,metal);
    b(-2.428,.89,z+.132,.025,.203,.031,steel,metal);
    for(let k=0;k<5;k++)b(-2.435,1.474+k*.033,z,.018,.018,.301,jade,metal);
    b(-2.431,1.25,z,.02,.083,.129,paper,china);
  }
  b(0,-.033,-5.824,5.783,.049,.139,steel,metal);
  b(0,3.067,-5.824,5.772,.029,.132,cream,plaster);
  washWall(K);floorBorders(K);
  // Shared structural frame, customer side and back-of-house side.
  panel(-2.887,-2.409,0,2.716,-5.722,.155,cream,plaster);
  panel(-2.41,-.52,2.357,.353,-5.724,.156,walnut);
  panel(-.526,2.887,2.328,.382,-5.724,.162,cream,plaster);
  panel(2.619,2.887,1.032,1.305,-5.722,.155,cream,plaster);
  for(const x of [-2.404,-.515])b(x,0,-5.721,.096,2.707,.197,cocoa);
  b(door,2.317,-5.722,1.932,.094,.19,honey);
  for(const y of [1.042,2.307])b(1.06,y,-5.712,3.213,.055,.218,walnut);
  for(const x of [-.452,.556,1.578,2.606])b(x,1.097,-5.724,.044,1.21,.119,walnut);
  for(let j=0;j<3;j++)g.end(-.444+1.019*j,.575+1.019*j,1.087,2.32,2.32,-5.72,1);
  // Lighting tracks the division between the shop and workshop.
  for(const x of [-.848,1.609])for(const z of [-7.499,-10.272,-13.456]){
    b(x,3.012,z,.195,.079,1.428,steel,metal);
    lit(x,2.981,z,.158,.032,1.358,[.979,.959,.844],2.288);
  }
  for(const x of [-1.454,.097,1.817])for(const z of [-1.971,-4.43]){
    const h=x<0?2.348:2.102;
    K.pendant(x,h,z,H,1);
  }
  for(let i=0;i<3;i++)b(1.743,.611,-1.012-.099*i,1.432,.046+.028*i,.097,honey);
  yueFront(K,g);
  g.finish(-7.5);
}

// The press next door already has three cast-stone surrounds, but the
// masonry behind their openings is flat at inspection distance. Leave the
// shader lights visible through the middle of each pair of recessed sashes.
function pressWindows(K){
  const {b,plant}=K;
  const x=6.069,z=-1.154,glass=[.065,.122,.139],paint=[.258,.277,.228];
  for(let j=0;j<3;j++){
    const y=7.106+3.3*j;
    const c=j===1?jade:paint;
    for(const s of [-1,1]){
      b(x+s*.994,y,z,.061,2.165,.097,c,metal);
      b(x,y+(s>0?2.103:.009),z,2.04,.055,.097,c,metal);
      const width=(s===1?.329:.143)+(j===0?.119:0);
      const u=x+s*(.966-width/2);
      b(u,y+.05,z-.013,width,1.704,.044,glass,metal);
      for(let t=0;t<4;t++){
        b(u+width*(t-1.5)*.216,y+.071,z+.022,width*.178,1.678,.026,
          shade(j===1?liner:cream,.776+.185*(t%2)),linen);
      }
      b(x+s*.486,y+1.801,z-.012,.932,.301,.033,j===1?[.498,.361,.185]:glass,metal);
    }
    // Keep the deep reveal dark behind the leading edge of each folded
    // curtain. The top floor has open slats, the middle a linen blind on
    // one side only. Leave the central glass for the building shader.
    for(const s of [-1,1]){
      b(x+s*.934,y+.083,z+.052,.033,1.636,.091,glass,metal);
      b(x+s*.489,y+1.725,z+.061,.923,.037,.131,paint,metal);
    }
    if(j===1){
      b(x-.506,y+1.019,z+.035,.888,.688,.02,[.617,.48,.279],linen);
      b(x-.506,y+.996,z+.058,.894,.021,.037,cocoa);
      b(x-.084,y+.548,z+.053,.012,.478,.014,cream,linen);
      b(x-.084,y+.509,z+.053,.024,.081,.024,walnut);
    }else if(j===2){
      for(let k=0;k<11;k++)b(x+.495,y+1.656-k*.062,z+.049,.893,.024,.064,liner,metal);
    }else{
      b(x+.307,y+.087,z+.089,.474,.061,.103,walnut);
      for(let k=0;k<5;k++)b(x+.156+k*.063,y+.149,z+.066,.054,.18+(k%3)*.046,.108,[jade,cream,plum][k%3],linen);
    }
    b(x,y+.053,z+.021,.059,2.054,.102,steel,metal);
    b(x,y+1.762,z+.013,2.01,.055,.082,c,metal);
    b(x,y-.009,z+.111,2.161,.063,.298,cream,stone);
    if(j!==1){
      for(let t=-7;t<=7;t++)b(x+t*.136,y+.047,z+.159,.016,.481,.016,steel,metal);
      for(const h of [.519,.124])b(x,y+h,z+.157,2.035,.027,.025,ink,metal);
    }
    if(j===0||j===2)for(let n=0;n<2;n++)plant(x+(j===0?-.686:.187)+n*.331,y+.054,z+.052,.441+.073*n,j===2?cocoa:jade);
  }
}
const poses={
  yuefang:[door,4.16,1.65,-14,-5,77],
  yueinside:[door,-1.489,1.553,-25,8,81],
  yuekitchen:[door,-10.248,1.65,-99,6,72],
  yueboth:[-3.61,4.209,2.215,-12,-14,81,'Two neighbours'],
  yuelane:[6.617,4.052,1.513,56,-8,70,'Approach from the bookseller'],
  yuename:[1.214,3.664,1.981,19,-24,59,'Canopy'],
  yuebench:[-.926,.858,1.292,-56,14,69,'Street bench'],
  yuerolls:[1.299,-.263,1.225,-26,29,57,'Sample tray'],
  yuecakes:[-.866,-1.532,1.183,-67,21,43,'Pineapple cake'],
  yuepetal:[-.904,-2.15,1.222,-71,24,52,'Pressed cakes'],
  yuetill:[1.447,-2.892,1.511,16,11,66,'Service counter'],
  yuemoulds:[-1.198,-3.144,1.54,90,2,61,'Carved moulds'],
  yuedisplay:[-1.698,-1.321,1.52,-49,13,76,'Gift selection'],
  yuepass:[-1.474,-4.071,1.593,-24,6,77,'Through the partition'],
  yuemixer:[1.205,-6.531,1.529,-48,23,57,'Planetary mixer'],
  yuemould:[-.771,-8.077,1.502,-72,33,57,'Hand mould'],
  yuemake:[-1.247,-6.428,1.489,-46,14,67,'Moulding table'],
  yueoven:[-.918,-10.215,1.402,-90,7,66,'Deck oven'],
  yueseal:[-.645,-7.547,1.488,-90,40,61,'Press and seal'],
  yuerinse:[-.981,-12.026,1.493,-43,12,63,'Clean trays'],
  yueback:[-1.436,-12.953,1.509,-158,5,78,'From the workroom'],
  yueoutside:[-1.467,-3.21,1.561,-170,2,75,'From the counter'],
  yueblinds:[-1.56,3.44,5.074,-25,1,69,'Woven sun shades'],
  yuegrilles:[3.611,3.92,11.229,46,-2,70,'Laundry and grilles'],
  yuestack:[-1.64,5.16,3.74,-10,-51,72,'Upper homes'],
  yuetea:[1.386,-2.971,1.332,-163,18,67,'Window tea'],
  yueblade:[-5.47,3.272,4.946,-49,-8,58,'Shop emblem'],
  yuewashwall:[-1.349,-11.14,1.547,5,11,63,'Cooling tickets'],
  yueworkfloor:[.171,-10.721,1.693,-14,29,73,'Tray drain'],
  yuerow:[-.214,4.58,11.972,-45,2,79,'Windows above the press'],
  yueupper:[1.731,4.647,7.604,10,-22,84,'Above the shop'],
  yuehigh:[-2.271,4.708,17.682,-28,27,74,'Facing the lane']
};
export function yueFang(w,batches,start){
  const lane=w.interiors.find(q=>q.type==='laundry'&&q.property.id===w.linenCourt);
  if(!lane||!w.interiors.some(q=>q.type==='herbalist'))return start;
  const fit=survey(w,lane);
  if(!fit)return start;
  const {f}=fit;
  const S={biome:'city',type:'pastry',offset:door,wall:cream,accent:plum,variant:0,flip:1,frontEdge:-.902,H};
  Object.assign(f,{type:S.type,title:'Yue Fang · Pastry shop',layout:'Pressed cakes, wrapping counter and a three-deck oven',
    keys:['yuefang','yueinside','yuekitchen'],looks:[],volume:{w:6.175,d:15,back:-15,center:-7.5,H}});
  register(f,'city',f.title,S);adapt(w,fit);
  f.route=[[door,4.16],[door,.523],[door,-1.489],[door,-3.937],[door,-6.462],[door,-8.471],[door,-10.248]];
  f.alternate=[...f.route,[door,-12.947]];
  const [x,z]=f.at(0,-7.04),clip=roomEnvelope(frame(x,f.y,z,f.a),6.32,15.98,H),prior=w.cameraRadius;
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  const K=kit(f,256,S),E=kit(f,257,{...S,H:-1,frontEdge:-Infinity});
  architecture(w,f,K);
  yueCounter(K,f);yueWorkshop(K,f);yueElevation(E,f);
  if(w.retail.some(r=>r.use==='press'&&Math.hypot(...f.local(r.x,r.z).map((v,j)=>v-(j?0:4.477)))<.03&&abs(r.width-9.473)<.012)){
    const N=kit(f,258,{...S,H:-1,frontEdge:-Infinity});
    pressWindows(N);
    submit(N,-1.08,11.46,5.264,6.069);
  }
  f.mark('production door',door,-5.724);f.mark('window tray',1.71,-1.144,.72);
  for(const [u,v,h,r,c,p] of [[-.853,-2.049,2.354,3.918,[1,.755,.491],2.33],[1.341,-4.351,2.417,4.622,[1,.81,.593],2.297],
    [.176,-7.996,2.889,5.642,[1,.932,.808],2.857],[.305,-12.416,2.941,5.107,[1,.964,.882],2.699]])K.point(u,h,v,r,c,p);
  f.lights=new Float32Array(K.lamps);
  for(const [key,[u,v,y,yaw,pitch,fov,label]] of Object.entries(poses)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+y,z,dist:0,yaw:yaw+f.a*180/PI,pitch,fov,mood:'day',indoor:v<-.91};
    w.walkSpots.push(shot);
    if(label)f.looks.push({key,id:key,label});
  }
  delete f.mark;
  w.places.push([f.title,...f.at(door,4.16),'yuefang']);w.interiors.push(f);
  function submit(kit,depth,height,r,u=0){
    const [x,z]=f.at(u,depth);
    for(const {mesh,near,rows} of kit.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,z,y:f.y+height,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  submit(K,-6.87,1.749,9.387);
  submit(E,.652,12.835,10.407);
  return start;
}

