import {riverLink} from './river-link.js';
import {naru} from './naru.js';
import {naruApproach} from './naru-site.js';
import {flightWorkshop} from './flight-workshop.js';
import {lockHouse} from './lock-house.js';
import {sori} from './sori.js';
import {camelliaWay} from './camellia-way.js';
import {leaf} from './leaf.js';
import {yueFang} from './yue-fang.js';
import {bencao} from './bencao.js';
import {recordFilm,finishFilms} from './job-film.js';
import {verandas} from './verandas.js';
import {millRoom} from './mill-room.js';
import {azulCourt} from './azul-court.js';
import {highStreet} from './town-journey.js';
import {freshway,fitsFreshway} from './freshway.js';
import {valeDetail} from './vale-journey.js';
import {cloudEdge} from './cloud-edge.js';
import {levelEighty} from './level-eighties.js';
import {cloudDetail} from './cloud-journey.js';
import {tideMarket} from './tide-market.js';
import {pondStep} from './pond-step.js';
import {centralPost} from './central-post.js';
import {rescueStation} from './rescue.js';
import {crewYard} from './crew-yard.js';
import {crewCanteen} from './crew-canteen.js';
import {terracesEdge} from './terraces-edge.js';
import {underEdge} from './under-edge.js';
import {folioHome} from './folio-home.js';
import {lindenCafe} from './linden.js';
import {monumentService} from './monument-service.js';
import {meranti} from './meranti.js';
import {fernExchange} from './fern-exchange.js';
import {canopyHome} from './canopy-home.js';
import {pilotHouse} from './pilot-house.js';
import {squareKiosk} from './square-kiosk.js';
import { teaNeighbour } from './tea-neighbour.js';
import { riceShop } from './rice-shop.js';
import { watchHouse } from './watch-house.js';
import { teaHouse } from './tea-house.js';
import { fernHouse } from './fern-house.js';
import { terracesInn } from './terraces-inn.js';
import { underHome } from './under-home.js';
import { terracesCourt } from './terraces-court.js';
import { wallWorkshop } from './wall-workshop.js';
import { monumentHome } from './monument-home.js';
import { underArcade } from './under-arcade.js';
import {almyra} from './marina.js';
import {kipos} from './port-shop.js';
import { coastHome } from './coast-home.js';
import { walkup } from './walkup.js';
import { court } from './residential-court.js';
import { occupiedLane } from './taipei-lane.js';
import {threadStreet,threadDusk} from './thread-street.js';
import {threadWorkroom} from './thread-workroom.js';
import { tradeHalls } from './trade-halls.js';
import { foundations } from './foundations.js';
import { skyloft } from './skyloft.js';
import { inspection } from './inspection.js';
import { museum } from './museum.js';
import { publicHall } from './public-halls.js';
import { assign, infill, register, districtRegister } from './property.js';
import { workplace } from './workplaces.js';
// Enterable businesses and homes in the library. Keep their geometry in the
// same instance table as the buildings, including the real collision index.
import { elevations } from './elevations.js';
import { plan } from './room-plans.js';
import { trees } from './trees.js';
import { reach } from '../reach.js';
import { sites } from './room-sites.js';
import { roomMeshes } from './room-mesh.js';
import { shell } from './room-shell.js';
import { civicTrades } from './civic-trades.js';
import { wallDetails } from './room-walls.js';
import { furnish } from './room-life.js';
import { kit, blue, green, rust, paper, mist, steel } from './room-kit.js';

// name, marque, colour, lining, form of construction, hour
const programs = {
  office:['Meridian offices',23,[.091,.178,.193],mist,'salon','dawn'],
  quick:['Express kitchen',24,[.623,.141,.046],paper,'arcade','night'],
  grocery:['Freshway supermarket',25,[.117,.266,.136],mist,'salon','day'],
  police:['District police',26,[.037,.116,.189],paper,'station','day'],
  building:['Construction yard',28,[.737,.337,.086],steel,'hangar','day'],
  mall:['Market arcade',30,[.133,.19,.166],paper,'gallery','day'],
  party:['House party cleanup',14,[.281,.127,.104],[.586,.484,.37],'home','day'],
  market:['Night market',0,rust,[.63,.54,.41],'arcade','night'],
  bakery:['Willow bakery',1,[.31,.105,.06],paper,'timber','dawn'],
  lounge:['Cloud Nine lounge',2,blue,mist,'salon','dawn'],
  archive:['Civic archive',3,[.265,.037,.026],mist,'civic','dawn'],
  wine:['Vintner’s cellar',4,[.19,.036,.042],[.52,.385,.248],'vault','dawn'],
  garden:['Fern house',5,[.044,.185,.135],paper,'garden','day'],
  ops:['Flight operations',6,[.125,.154,.113],steel,'hangar','day'],
  bank:['Exchange hall',7,[.034,.113,.112],[.49,.465,.409],'civic','day'],
  marine:['Sail loft',8,[.028,.257,.275],[.75,.618,.425],'harbor','day'],
  noodles:['Night noodle bar',9,[.49,.049,.073],[.18,.145,.138],'arcade','night'],
  book:['Paper & Ink',10,green,[.68,.59,.49],'timber','day'],
  repair:['Repair shop',11,blue,mist,'hangar','day'],
  radio:['Radio room',12,[.103,.107,.142],[.38,.26,.174],'salon','night'],
  cafe:['Coffee house',13,[.235,.118,.07],paper,'salon','dawn'],
  home:['Garden apartment',14,[.18,.225,.146],[.64,.56,.43],'home','day'],
  pottery:['Ceramics studio',15,[.43,.179,.083],[.59,.493,.415],'vault','day'],
  supply:['Marine supply',16,[.14,.212,.293],[.598,.548,.435],'timber','day'],
  records:['Records office',17,[.122,.112,.087],mist,'civic','day'],
  parcel:['Parcel depot',18,[.10,.143,.163],steel,'hangar','day'],
  reading:['Reading room',19,[.137,.074,.037],[.51,.476,.404],'civic','day']
};
const districts = {
  city:['market','book','radio','home','repair'],
  town:['bakery','pottery','book','home','cafe'],
  suburb:['home','cafe','pottery','repair','book'],
  towers:['lounge','parcel','garden','radio','bank'],
  square:['archive','records','reading'], oldtown:['wine','pottery'],
  future:['garden','lounge','book','home','radio'], wall:['ops'],
  monument:['bank'], coast:['marine','supply'], under:['noodles']
};

export function walkingPace(world,cam) {
  if(!world?.interiors||cam.dist)return null;
  let distance=Infinity;
  for(const site of world.interiors) {
    const d=Math.hypot(cam.x-site.x,cam.z-site.z,2*(cam.y-site.y-1.65));
    distance=Math.min(distance,d);
    if(site.volume){
      const [u,v]=site.local(cam.x,cam.z);
      if(Math.abs(u)<site.volume.w*.5+2&&v>site.volume.back-2&&v<6&&cam.y>site.y-1&&cam.y<site.y+site.volume.H)distance=0;
    }
  }
  // Preserve free-flight speed above a neighbourhood. Near a shop or the
  // church nave, ease down before the camera can jump across furniture.
  for(const p of world.walkSpots){
    const dx=cam.x-p.x,dz=cam.z-p.z,dy=cam.y-p.y;
    if(Math.abs(dy)>6||Math.abs(dx)>22||Math.abs(dz)>22)continue;
    const d=Math.hypot(dx,4*dy,dz);
    if(d<22)distance=Math.min(distance,8+Math.max(0,d-8)*2.42);
  }
  if(world.streetPace)distance=Math.min(distance,11);
  if(distance>42)return null;
  // Human speed at the threshold. Accelerate progressively on the way out.
  return 2.35 + .22*Math.max(0,distance-10)**2;
}
function views(f,k,style) {
  const name=n=>k?n+(k+1):n;
  const shot=(u,v,y,yaw,pitch,fov)=> {
    const [x,z]=f.at(u,v);
    return {x,y:f.y+y,z,dist:0,yaw:f.a*180/Math.PI+yaw,pitch,fov,mood:style.mood,indoor:true};
  };
  // The camera bookmarks mirror with the fixtures and the walking route.
  const {flip, type, partition, offset, variant}=style;
  const toward=['radio','ops','pottery','records','marine'].includes(type)?-flip:flip;
  const rear=['bakery','noodles','ops','radio','cafe','pottery','lounge','bank','reading','records'].includes(type)?-flip:flip;
  const angle=type==='radio'?37:type==='home'?27:type==='marine'?33:18+variant*4;
  const dist=type==='home'?2.66:2.92;
  const walk=offset*.8;
  const preset=([u,v,y,a,p,l])=>shot(u*flip,v,y,a*flip,p,l);
  for(const route of [f.route,f.alternate])if(route){
    route[0][0]=walk; route[1][0]=offset;
  }
  return {
    [name('entrance')]:shot(walk,7.96,1.65,Math.atan(walk/6.9)*180/Math.PI,style.H>4?-8:-3,68),
    [name('inside')]:style.plan.inside?preset(style.plan.inside):shot(.16*toward,dist,1.57,angle*toward,6+variant,71),
    [name('backroom')]:style.plan.rear?preset(style.plan.rear):shot(.196*rear,partition-.636,1.49,65*rear,type==='home'?16:8,74)
  };
}
export function inhabit(world,name,land) {
  if(world.interiors || !Object.hasOwn(districts,name))return world;
  const jobSeed=new URLSearchParams(globalThis.location?.search||'').get('jobSeed');
  // Coastal asset inspection seeds are intentionally an empty display yard.
  if(name==='coast'&&Object.keys(world.shots||{}).some(key=>key.startsWith('m-')))return world;
  // Town has separate triangulated streets above excavated terrain. Survey
  // those surfaces before cutting the shops. The engine then indexes the
  // finished solids once, just as it does in the flat districts.
  const terrain=name==='town'&&land?reach(world,null,land):null;
  const lots=assign(sites(world,name,terrain,infill[name]?23:5),name,districts[name]);
  const batches=[], extras=world.shotsExtra??={};
  if(!lots.length)return world;
  trees(world,name,lots,terrain);
  roomMeshes();
  world.walkSpots=world.shopEyes?.slice()??[];
  for(const key of ['nave','choir','churchporch','porch','workshop','cafe']){
    if(extras[key])world.walkSpots.push(extras[key]);
  }
  world.interiors=[];
  // The sheltered material reads the last four lamps. Preserve the
  // approved kitchen and party allocation even when another tenant
  // needs more slots, or Thread Lane appends a bank of street lights.
  let jobFloats=0;
  let floats=world.data.length;
  for(const [k,f] of lots.entries()){
    const type=f.type;
    if(!type)continue;
    const [baseTitle,id,accent,wall,form,mood]=programs[type];
    const title=type==='office'?(name==='towers'?'Meridian Financial':'Meridian Architects'):baseTitle;
    const seed=(Math.imul(Math.round(f.x*19),73471)^Math.imul(Math.round(f.z*13),127))>>>0;
    const style={biome:name,type,title,id,accent,wall,form,mood,flip:seed&8?-1:1,variant:seed%4};
    if(/^[123]$/.test(jobSeed)&&((name==='city'&&(type==='quick'||type==='party'))||
      (name==='towers'&&type==='office')))style.jobSeed=Number(jobSeed);
    if(type==='quick')style.accent={city:[.49,.054,.028],town:[.079,.181,.111],suburb:[.41,.076,.055],towers:[.035,.119,.141]}[name]||accent;
    plan(f,style);
    const K=kit(f,k,style);
    if(style.jobSeed)K.films=[];
    if(type==='mall'||type==='office'){
      style.offset=0;
      register(f,name,title,style);
    }
    if(fitsFreshway(f,style)){
      style.H=3.36;style.offset=.3975;
      register(f,name,title,style);
      freshway(world,f,style,K);
    }else if(!publicHall(world,f,style,K)){
      shell(world,f,style,K);
      register(f,name,title,style);
      if(type==='garden'&&name==='future')fernHouse(f,style,K);
      else {
        if(!workplace(f,style,K))furnish(f,style,K);
        civicTrades(f,style,K);
        wallDetails(style,K);
        skyloft(world,f,style,K);
        court(world,f,style,K);
        if(name==="future"&&type==="home")canopyHome(world,f,style,K);
      }
    }else f.property.note=f.propertyNote;
    if(K.films)recordFilm(world,K,f);
    if(name==='city'&&style.jobSeed){
      f.jobLamps=true;
      jobFloats=Math.max(jobFloats,K.lamps.length);
    }
    for(const {mesh,near,rows,bounds} of K.groups.values()){
      world.draws.push({mesh,near,first:floats/12,count:rows.length/12,x:f.x,y:f.y+1.8,z:f.z,r:f.volume?Math.hypot(f.volume.d,f.volume.w*.5,f.volume.H):f.extra?12:9,...bounds,tenant:true});
      batches.push(rows); floats+=rows.length;
    }
    const shots=views(f,k,style);
    Object.assign(extras,shots);
    const keys=Object.keys(shots);
    if(f.desk)f.special={...f.special,desk:f.desk};
    f.looks=[];
    if(f.extra){
      f.special={...f.special,annex:[.194*style.flip,-3.872,1.562,13*style.flip,7,76]};
    }
    for(const [id,[u,v,y,yaw,pitch,fov]] of Object.entries(f.special||{})){
      const key=id+(extras[id]?k+1:''),[x,z]=f.at(u,v);
      extras[key]={x,y:f.y+y,z,dist:0,yaw:f.a*180/Math.PI+yaw,pitch,fov,mood,indoor:true};
      f.looks.push({id,key});
      world.walkSpots.push(extras[key]);
    }
    delete f.mark;
    world.interiors.push({...f,title:f.property.housing?.[0]||title,keys,lights:new Float32Array(K.lamps)});
    const [ex,ez]=f.at(0,5.8);
    const places=world.places??=world.plan?.named?.slice()||[];
    places.unshift([f.property.housing?.[0]||title,ex,ez,keys[0]]);
  }
  if(name==="city"){
    floats=tradeHalls(world,batches,floats);
    floats=occupiedLane(world,batches,floats);
    floats=walkup(world,batches,floats);
    floats=teaHouse(world,batches,floats);
    floats=riceShop(world,batches,floats);
    floats=teaNeighbour(world,batches,floats);
    floats=pilotHouse(world,batches,floats);
    floats=bencao(world,batches,floats);
    floats=yueFang(world,batches,floats);
    floats=leaf(world,batches,floats);
    floats=camelliaWay(world,batches,floats);
  }
  if(name==='oldtown'){
    floats=terracesCourt(world,batches,floats);
    floats=terracesInn(world,batches,floats);
    floats=terracesEdge(world,batches,floats);
    floats=azulCourt(world,batches,floats);
    floats=millRoom(world,batches,floats);
    floats=verandas(world,batches,floats);
  }
  if(name==='monument')floats=monumentHome(world,batches,floats);
  if(name==='monument')floats=monumentService(world,batches,floats);
  if(name==='monument')floats=pondStep(world,batches,floats);
  if(name==='monument'){floats=sori(world,batches,floats);naruApproach(world);floats=naru(world,batches,floats);floats=riverLink(world,batches,floats);}
  if(name==='coast'){
    floats=coastHome(world,batches,floats);
    floats=tideMarket(world,batches,floats);
    floats=almyra(world,batches,floats);
    floats=kipos(world,batches,floats);
  }
  if(name==='under'){
    floats=underArcade(world,batches,floats);
    floats=underHome(world,batches,floats);
    floats=underEdge(world,batches,floats);
    floats=lockHouse(world,batches,floats);
  }
  if(name==='wall'){
    floats=wallWorkshop(world,batches,floats);
    floats=watchHouse(world,batches,floats);
    floats=crewCanteen(world,batches,floats);
    floats=crewYard(world,batches,floats);
    floats=rescueStation(world,batches,floats);
  }
  if(name==='square'){
    floats=squareKiosk(world,batches,floats);
    floats=lindenCafe(world,batches,floats);
    floats=folioHome(world,batches,floats);
    floats=centralPost(world,batches,floats);
    floats=flightWorkshop(world,batches,floats);
  }
  if(name==='future'){
    floats=fernExchange(world,batches,floats);
    floats=meranti(world,batches,floats);
  }
  if(name==='town')floats=highStreet(world,terrain,batches,floats);
  if(name==='suburb')floats=valeDetail(world,batches,floats);
  if(name==='towers'){
    floats=cloudDetail(world,batches,floats);
    floats=cloudEdge(world,batches,floats);
    floats=levelEighty(world,batches,floats);
  }
  const data=new Float32Array(floats);
  data.set(world.data);
  let start=world.data.length;
  for(const list of batches){ data.set(list,start);start+=list.length; }
  world.data=data; world.copies=floats/12;
  if(name==='suburb')foundations(world);
  elevations(world,name);
  if(name==='square')museum(world);
  for(const key of ['marketsteps','arcade','terrace'])if(extras[key])world.walkSpots.push(extras[key]);
  districtRegister(world,name);
  inspection(world);
  if(name==='city')threadStreet(world);
  if(name==='city')threadWorkroom(world);
  if(name==='city')threadDusk(world);
  // Only the closest interior needs its local lights. Keep the previous
  // per-biome lamp updater and its existing buffer offsets intact.
  const offset=world.lights.byteLength, update=world.lamps;
  if(world.jobFilms)finishFilms(world);
  const slots=Math.max(...world.interiors.map(f=>f.lights.length));
  const lights=new Float32Array(offset/4+slots);
  lights.set(world.lights);
  const dark=new Float32Array(slots);
  for(let i=0;i<slots;i+=12)dark.set([0,-900,0,1,0,0,0,1,0,-1,0,-2],i);
  lights.set(dark,offset/4); world.lights=lights;
  const zones=world.interiors.concat(world.lampZones||[]);
  let current=null;
  world.lamps=(eye,write)=>{
    const dusk=world.threadLane?.street?.dusk;
    // An in-place dusk fade addresses the bank in the current upload.
    // A room switch below then writes the complete new bank, once.
    if(current?.jobLamps&&dusk&&slots>jobFloats)
      update?.(eye,(at,data)=>write(at===dusk.base?at-jobFloats*4:at,data));
    else update?.(eye,write);
    let active=null, distance=82;
    for(const room of zones){
      const d=room.volume?Math.hypot(...room.local(eye[0],eye[2]).map((v,k)=>k?v-room.volume.center:v),room.y+2-eye[1]):
        Math.hypot(room.x-eye[0],room.y-eye[1],room.z-eye[2]);
      if(d<distance){distance=d;active=room;}
    }
    if(active===current)return;
    current=active;
    const next=dark.slice(); if(active)next.set(active.lights);
    if(active?.jobLamps&&slots>jobFloats){
      const local=next.slice(0,jobFloats);
      next.copyWithin(0,jobFloats);
      next.set(local,slots-jobFloats);
    }
    write(offset,next);
  };
  return world;
}
