// A walk-through breakfast shop beneath the apartments opposite Meranti.
// The host already has a street kiosk, three rear piers, a retractable
// awning and residential balconies. Retain those and the entire upper slab.
import {teahaus} from './teahaus.js';
import {frame} from './room-sites.js';
import {kit,tile,metal,stone,linen,brass,plaster,steel,bronze} from './room-kit.js';
import {register} from './property.js';
import {roomEnvelope} from '../room-camera.js';
import {glazing} from './vale-glass.js';
import {letters} from './channel-letters.js';
import {ivory,bottle,slate} from './fern-materials.js';
import {kopiCounter} from './kopi-counter.js';
import {kopiDining} from './kopi-dining.js';
import {crossing} from './kopi-crossing.js';
import {scullery} from './kopi-scullery.js';
import {coffeeHouse} from './kopi-house.js';

const {abs,sin,cos,PI}=Math;
const H=3.77,cream=[.709,.634,.478],ceramic=tile|128;
export function kopiSite(w,clinic){
  if(w.kopiHouse)return;
  const D=w.data,[x,z]=clinic.at(20.8546,5.2645);
  // Never cut an unrelated building when the street plan changes.
  const found={};
  let f;
  for(let i=0;i<D.length;i+=12){
    if(abs(D[i]-x)>.012||abs(D[i+2]-z)>.012||abs(D[i+1]-clinic.y+.068)>.006||
      abs(D[i+4]-11.3661)>.002||abs(D[i+5]-4.2)>.002||abs(D[i+6]-13.2)>.002||
      cos(D[i+3]-clinic.a+1.6201)<.99999)continue;
    const a=D[i+3],c=cos(a),s=sin(a);
    f=frame(D[i]+.24*c+3*s,clinic.y,D[i+2]+3*c-.24*s,a);
    found.base=i;break;
  }
  if(!f)return;
  for(const d of w.draws){
    if(d.tenant||d.mover||d.mesh!=='box'&&d.mesh!=='fw:KLINIK')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if(abs(D[i]-x)>18||abs(D[i+2]-z)>18||abs(D[i+3]-f.a)>.001)continue;
      const [u,v]=f.local(D[i],D[i+2]),y=D[i+1]-f.y;
      const at=(U,V,Y,W,A,B)=>abs(u-U)<.006&&abs(v-V)<.006&&abs(y-Y)<.006&&
        abs(D[i+4]-W)<.006&&abs(D[i+5]-A)<.006&&abs(D[i+6]-B)<.006;
      if(d.mesh==='fw:KLINIK'){
        if(at(-.705,-11.57,3.392,.63,.63,.14))found.clinic=i;
      }else if(at(-.24,-2.5,1.032,11.416,1.7,7.5))found.left=i;
      else if(at(.227,-1.9,.132,6.251,2.7,11.06))found.lid=i;
      else if(at(-.24,-2.8,4.132,11.366,17.5,12.8))found.upper=i;
      else if(at(-3.081,-9.68,.282,4.783,2.6,.12))found.hatch=i;
      else if(at(2.602,-9.68,.282,4.783,2.6,.12))found.panel=i;
      else if(at(2.602,-10.51,.052,4.793,2.94,.1))found.shutter=i;
      else if(at(-2.476,-10.4,-.068,3.583,.26,1.23))found.plinth=i;
      else if(at(-3.48,-10.58,.912,.46,.33,.29))found.till=i;
      else if(at(-2.611,-10.72,.912,.15,.18,.17))found.parcelA=i;
      else if(at(-2.341,-10.72,.912,.15,.26,.17))found.parcelB=i;
      else if(at(-2.071,-10.72,.912,.15,.34,.17))found.parcelC=i;
      else if(at(2.602,-10.62,.062,4.793,.12,.14))found.rail=i;
    }
  }
  if(Object.keys(found).length===14)return {f,found};
}

function adapt(w,f,t){
  const D=w.data;
  function replace(i,u,y,v,width,height,depth,c,m){
    const [x,z]=f.at(u,v);
    D.set([x,f.y+y,z,f.a,width,height,depth,m,...c,.572],i);
  }
  replace(t.base,-.24,-.119,-3,11.366,.094,13.2,slate,stone);
  replace(t.left,-5.821,0,-3,.202,H,13.2,cream,plaster|16384);
  replace(t.lid,-.24,H,-3,11.366,.362,13.2,ivory,plaster|16384);
  replace(t.hatch,-3.08,1.891,-9.469,4.779,.558,.076,bottle,metal);
  replace(t.panel,1.214,0,-9.5,1.998,H,.2,ivory,plaster|16384);
  replace(t.shutter,2.59,2.415,-10.529,4.701,.664,.177,steel,metal);
  replace(t.plinth,-2.48,-.068,-10.478,3.569,.26,.717,slate,stone);
  replace(t.till,-3.544,.912,-10.58,.384,.249,.289,slate,metal);
  for(const [j,key] of ['parcelA','parcelB','parcelC'].entries())
    replace(t[key],-2.696+.34*j,.912,-10.709,.223,.224+.046*j,.161,[.546,.338,.168],linen|16384);
  replace(t.rail,2.592,2.334,-10.545,4.684,.081,.212,bottle,metal);
  // Redirect the old clinic sign to the real clinic at the other end of
  // the passage, above the Meranti loading hood. Its face looks down -Z.
  const clinic=w.interiors.find(t=>t.type==='clinic');
  const [x,z]=clinic.at(6.179,-4.217);
  D.set([x,clinic.y+3.013,z,clinic.a-PI/2,.389,.389,.076,23,.689,.974,.909,.917],t.clinic);
}

function walls(w,K,E,f){
  const {b}=K,G=glazing(w,f);
  // Different finishes at the doors and in the service zone. Floor joints
  // miss the walls by a millimetre and share a recessed subfloor.
  for(const [a,c,m,col] of [[-9.599,-3.531,ceramic,[.328,.386,.343]],[-3.529,3.599,ceramic,[.527,.425,.281]]])
    b(-.24,-.026,(a+c)/2,11.36,.026,c-a,col,m);
  b(5.341,0,-4.194,.202,H,10.81,cream,plaster);
  // The high side window lights the ends of the booths and the aisle.
  // Split the opaque length around the clerestory.
  b(5.341,0,2.4,.202,1.68,2.398,ivory,ceramic);
  b(5.341,2.88,2.4,.202,.891,2.398,cream,plaster);
  G.side(5.347,1.204,3.601,1.68,2.88,1);
  for(const z of [1.234,2.381,3.546])b(5.331,1.68,z,.13,1.2,.081,bottle,metal);
  for(const y of [1.636,2.834])b(5.335,y,2.414,.287,.09,2.409,steel,metal);
  for(const [l,r] of [[-5.923,-1.141],[1.141,5.443]]){
    const x=(l+r)/2,d=r-l;
    b(x,0,3.496,d,.49,.208,bottle,ceramic);
    b(x,.468,3.5,d+.009,.063,.31,cream,stone);
    b(x,2.78,3.501,d,.991,.197,cream,plaster);
    G.end(l,r,.49,2.794,2.794,3.509,1);
    for(let j=0;j<=4;j++)b(l+d*j/4,.492,3.506,j===0||j===4?.115:.052,2.301,.13,bottle,metal);
    for(const y of [2.308,2.732])b(x,y,3.501,d,.068,.158,bottle,metal);
  }
  b(0,2.751,3.5,2.281,1.021,.201,ivory,plaster);
  b(0,2.712,3.5,2.323,.144,.26,bottle,metal);
  // Original rear customer window, with a working doorway in the next
  // bay to the right. The old shutter is now parked over the opening.
  b(-2.853,0,-9.503,6.135,.928,.193,cream,ceramic);
  b(-2.853,2.435,-9.503,6.135,1.343,.193,cream,plaster);
  for(const [a,c] of [[-5.923,-5.466],[-.694,.217],[3.974,5.441]])
    b((a+c)/2,0,-9.504,c-a,H,.191,ivory,plaster);
  b(3.095,2.46,-9.5,1.761,1.312,.199,ivory,plaster);
  for(const x of [2.223,3.968])b(x,0,-9.488,.099,2.47,.237,bottle,metal);
  b(3.095,2.376,-9.469,1.822,.092,.249,bottle,metal);
  b(-3.084,.908,-9.527,4.896,.078,.512,steel,metal);
  // Glaze the end bays only. The central opening connects the inside
  // preparation bench to an uninterrupted street service ledge.
  G.end(-5.429,-3.081,.982,1.919,1.919,-9.611,-1);
  G.end(-1.592,-.734,.982,1.919,1.919,-9.611,-1);
  b(-1.592,.98,-9.626,.074,.928,.129,bronze,brass);
  f.mark('collection window',-2.324,-10.846,.912);
  for(const u of [-5.459,-3.081,-.709])b(u,.977,-9.627,.073,1.456,.13,bronze,brass);
  for(const y of [1.972,2.231])b(-3.083,y,-9.621,4.724,.121,.17,bottle,metal);
  G.end(-5.245,-3.348,.993,1.616,1.616,-4.056,1);
  G.side(-5.245,-4.81,-4.056,.993,1.616,-1);
  G.side(-3.348,-4.81,-4.056,.993,1.616,1);
  G.finish(-3);
  const clinic=w.interiors.find(s=>s.type==='clinic');
  const [u,v]=f.local(...clinic.at(6.089,-4.217)),yaw=clinic.a-f.a-PI/2;
  E.b(u,2.922,v,2.343,.576,.143,bottle,metal,yaw);
  letters('KOPI');
  E.emit('valeKOPI',-.67,3.312,-11.538,3.225,.661,.088,ivory,metal,PI,.594,166);
}

const views={
  door:[0,7.72,1.65,0,-8,81,'Coffee house entrance'],
  room:[1.02,2.79,1.44,31,4,75,'Breakfast room'],
  till:[.14,-1.804,1.446,19,-2,86,'Takeaway counter'],
  cross:[.015,10.48,.704,0,3,73,'Raised crossing'],
  clinic:[.151,5.766,1.679,172,1,73,'Back to the clinic'],
  alley:[5.228,7.123,1.636,58,2,72,'Lane corner'],
  road:[-5.033,7.657,.793,-88,4,72,'Road ramps'],
  walk:[2.633,9.968,1.438,22,1,70,'Across the crossing'],
  canopy:[-1.854,6.311,1.678,-24,-13,74,'Striped blind'],
  eaves:[2.979,5.412,1.419,47,-12,67,'Under the awning'],
  tile:[-.156,3.681,.743,179,34,62,'Shop threshold'],
  aerial:[-1.37,9.814,24.414,4,63,71,'Two streets'],
  street:[-7.673,-17.858,2.245,-143,-2,78,'Street elevation'],
  hatch:[-2.401,-13.281,1.533,167,1,65,'Street collection'],
  orders:[-2.391,-11.866,1.314,178,12,51,'Packed orders'],
  goods:[3.096,-13.624,1.65,180,0,72,'Delivery entrance'],
  shutter:[3.094,-10.172,1.593,167,9,78,'Behind the shutter'],
  wash:[2.98,-7.007,1.566,42,15,76,'Wash bench'],
  tray:[2.597,-5.713,1.308,-84,6,72,'Tray return'],
  staff:[.454,-6.864,1.541,85,7,69,'Work aisle'],
  prep:[-3.431,-6.108,1.616,12,13,67,'Preparation table'],
  rack:[-1.89,-7.249,1.234,-21,10,60,'Cup shelves'],
  fans:[.01,-2.691,1.523,182,-14,85,'Overhead fans'],
  window:[-1.426,-1.043,1.446,-158,4,87,'Street tables'],
  booths:[1.424,.38,1.51,-96,14,69,'Wall booths'],
  seating:[-.3,1.15,1.38,102,11,69,'Round tables'],
  toast:[-2.042,1.83,1.204,84,29,44,'Breakfast tray'],
  paper:[-3.11,-.561,1.221,99,23,55,'Morning paper'],
  service:[-1.401,2.772,1.309,49,12,58,'Through the dining room'],
  drinks:[-1.42,-2.247,1.326,2,-2,63,'Kopi station'],
  case:[-4.013,-2.485,1.246,8,1,63,'Toast showcase'],
  queue:[3.093,-2.652,1.431,71,4,78,'At the return'],
  pour:[-1.648,-3.235,1.515,5,16,53,'Coffee pots'],
  kaya:[.346,-3.326,1.495,-5,28,49,'Kaya order'],
  cabinet:[-4.226,-3.162,1.389,0,12,53,'Display case'],
  sign:[-1.94,-.899,1.52,0,-7,64,'Coffee bar'],
  basin:[.025,-7.791,1.411,3,22,69,'Sink and sprayer'],
  receive:[3.099,-6.362,1.652,84,9,74,'Stock delivery']
};

export function kopi(w,site,batches,start){
  if(!site)return start;
  const {f,found}=site;
  Object.assign(f,{type:'kopitiam',title:'Kopi House',layout:'Coffee counter, breakfast room and wash kitchen',
    volume:{w:11.366,d:13.2,center:-3,back:-9.6,H},keys:['kopidoor','kopiroom','kopitill'],looks:[],
    route:[[0,7.72],[0,3.468],[0,1.74],[0,-2.338]],
    alternate:[[0,7.72],[0,3.468],[0,-2.482],[3.096,-2.482],[3.096,-6.362],[-2.201,-6.362]],
    freightEntry:'kopigoods',freightRoute:[[3.096,-13.624],[3.096,-10.52],[3.096,-9.389],[3.096,-6.362]]});
  const S={type:f.type,variant:1,biome:'future',offset:0,H,frontEdge:3.59,wall:cream,accent:bottle};
  register(f,'future',f.title,S);
  Object.assign(f.property,{note:'Breakfast on the garden walk. Deliver to the shutter on the other street.',
    footprint:{width:11.366,depth:13.2,storeys:1},rearAccess:f.at(3.096,-9.514)});
  const [cx,cz]=f.at(-.24,-3),clip=roomEnvelope(frame(cx,f.y,cz,f.a),11.366,13.2,H),prior=w.cameraRadius;
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  const K=kit(f,505,S),E=kit(f,506,{...S,frontEdge:-9.601});
  adapt(w,f,found);walls(w,K,E,f);crossing(E);
  kopiCounter(K,f);kopiDining(K,f);scullery(K,f);coffeeHouse(K,E,f);
  f.mark('stock entry',3.096,-9.51);
  delete f.mark;
  for(const [u,v,r,p] of [[-3.313,.864,5.643,5.739],[3.306,1.477,5.162,4.503],[-1.634,-3.189,5.794,3.732],[.06,-7.408,6.198,4.387]])
    K.point(u,3.161,v,r,v< -5?[1,.921,.819]:[1,.801,.565],p);
  f.lights=new Float32Array(K.lamps);
  // From the street only the rear three lamps are in view. Reuse the
  // first slot for the light over the orders in the serving recess.
  const hatchLights=f.lights.slice(),[hx,hz]=f.at(-2.476,-11.283);
  hatchLights.set([hx,f.y+2.287,hz,3.52,3.76,2.64,1.44,.48,0,-1,0,-.35]);
  const [lx,lz]=f.at(-.24,-16.66);
  (w.lampZones??=[]).push({x:lx,y:f.y+2,z:lz,lights:hatchLights});
  for(const [suffix,[u,v,h,yaw,pitch,fov,label]] of Object.entries(views)){
    const key='kopi'+suffix,[x,z]=f.at(u,v);
    const p=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:yaw+f.a*180/PI,pitch,fov,mood:'day',
      indoor:v<3.6&&v>-9.6&&h<H&&u>-5.9&&u<5.42};
    w.walkSpots.push(p);
    if(!f.keys.includes(key))f.looks.push({key,id:suffix==='receive'?'receiving':key,label});
  }
  for(const [part,r] of [[K,9.411],[E,17.032]]){
    for(const {mesh,near,rows} of part.groups.values()){
      w.draws.push({mesh,first:start/12,count:rows.length/12,near,x:cx,y:f.y+1.937,z:cz,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  w.kopiHouse=true;w.interiors.push(f);w.places.push([f.title,...f.at(0,3.7),f.keys[0]]);
  return teahaus(w,f,batches,start,hatchLights);
}
