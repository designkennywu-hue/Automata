// Almyra, pier four. A compact cookhouse with two independently reachable
// doors. The table aisle fronts the catch window. +u north, +v east.
// Harbour level is 100 mm below the floor, as at the adjoining fishmonger.
import {frame} from './room-sites.js';
import {register} from './property.js';
import {roomEnvelope} from '../room-camera.js';
import {glazing} from './vale-glass.js';
import {kit,wood,metal,stone,tile,plaster,china,linen,brass,ink,bronze,walnut,shade,honey,paper,porcelain,steel} from './room-kit.js';
import {awning} from './marina-awning.js';
import {quayTable} from './marina-table.js';
import {quayGalley} from './marina-galley.js';
import {pierService,harbourTiles} from './marina-front.js';
import {quayPaving,workApron} from './marina-paving.js';
import {quayBoat} from './marina-boat.js';
import {quayEdge} from './marina-edge.js';
const {PI,abs}=Math;
const chalk=[.835,.773,.619],clay=[.542,.168,.069],cyan=[.052,.233,.248],bottleGreen=[.043,.116,.093],
  lapis=[.024,.093,.196],sun=[.862,.48,.071],lime=[.685,.731,.625],ash=[.511,.483,.401];
const door=-.487,receive=5.059;
function cookhouse(w,f,K){
  const {b,cyl,lit}=K,g=glazing(w,f);
  const panel=(x,X,z,y,h,c=chalk,m=plaster)=>b((x+X)/2,y,z,X-x,h,.183,c,m);
  const wall=(x,z,Z,y,h,c=chalk,m=plaster)=>b(x,y,(Z+z)/2,.16,h,Z-z,c,m);
  // The sea window sits above the deep sink. Its small top vents have a
  // common transom. No glass crosses the delivery door or serving hatch.
  for(const s of [-1,1]){
    const v=s*3.639,x=s===1?4.08:3.42,X=s===1?6.04:5.68,y=s===1?0:1.31,h=s===1?2.514:2.52;
    panel(2.318,x,v,0,3.084);panel(X,7.703,v,0,3.084);
    panel(x,X,v,h,3.084-h);
    if(y){
      panel(x,X,v,0,y);
      g.end(x,X,y,h,h,v,s);
      b((x+X)/2,y-.079,v-.036,X-x+.234,.084,.326,ash,stone);
      for(const u of [x+.566,x+1.129,x+1.694])b(u,y,v,.038,h-y,.118,cyan);
      for(const H of [y,2.223])b((x+X)/2,H,v,X-x,.063,.117,cyan);
    }else{
      for(const u of [3.036,6.862]){
        for(let j=0;j<8;j++)b(u-.501+j*.144,.129,v+.153,.14,2.281,.064,shade(lapis,.89+.059*(j%4)));
        for(const a of [.28,1.89])b(u,a,v+.2,1.193,.096,.046,cyan);
        b(u,.131,v+.211,.049,2.271,.066,bronze,brass);
      }
      b(receive,2.71,v+.273,2.563,.106,.775,lapis);
      for(const u of [4.206,5.912])b(u,2.591,v+.248,.075,.134,.578,honey);
      lit(receive,2.63,v+.435,1.388,.035,.111,[1,.789,.519],2.98);
    }
    for(const u of [x,X])b(u,y,v,.073,h-y,.248,cyan);
    b((x+X)/2,h-.031,v,X-x+.086,.075,.233,cyan);
  }
  wall(7.623,-3.55,3.55,0,3.084);
  // North elevation. Limewash is renewed above a blue plinth, with two
  // louvred outlets facing the market and a separate roof exhaust.
  b(7.716,.03,0,.046,.427,7.277,lapis,tile);
  for(const z of [1.922,-1.759]){
    b(7.731,1.906,z,.048,.632,1.249,ink,metal);
    for(let j=0;j<7;j++)b(7.763,1.939+j*.086,z,.093,.038,1.191,cyan,metal);
  }
  wall(2.38,-3.55,-2.98,0,3.084);
  wall(2.38,-2.98,-.63,0,1.04,cyan,tile);
  wall(2.38,-2.98,-.63,2.33,.754);
  wall(2.38,-.63,.436,0,3.084);
  wall(2.38,.436,2.356,2.467,.617);
  wall(2.38,2.356,3.55,0,3.084);
  for(const z of [-2.98,-.63,.436,2.356]){
    const y=z<0?1.031:0;
    b(2.364,y,z,.202,(z<0?2.354:2.502)-y,.086,lapis);
  }
  for(const [z,y,d] of [[-1.805,2.309,2.461],[1.396,2.429,2.023]])
    b(2.359,y,z,.218,.076,d,lapis);
  b(2.156,.989,-1.8,.341,.066,2.441,honey);
  for(const z of [-2.741,-.889])b(2.212,.796,z,.191,.21,.046,walnut);
  // Ceiling panels run over the production line only.
  b(5.019,3.08,0,5.564,.197,7.613,lime,plaster);
  for(const z of [-3.724,3.724])b(5.02,3.223,z,5.559,.274,.166,chalk,plaster);
  for(const x of [2.318,7.707])b(x,3.237,0,.148,.258,7.282,chalk,plaster);
  for(const x of [2.278,7.752])b(x,3.464,0,.129,.085,7.619,ash,stone);
  for(const z of [-3.768,3.768])b(5.013,3.485,z,5.605,.085,.164,ash,stone);
  b(6.972,3.277,-1.066,.903,.923,1.634,steel,metal);
  for(const x of [6.483,7.461])for(let j=0;j<5;j++)
    b(x,3.569+j*.114,-1.066,.083,.053,1.596,shade(steel,1.5),metal);
  b(6.974,4.129,-1.066,1.174,.132,1.891,lapis,metal);
  for(const z of [1.741,-1.663]){
    b(4.971,2.98,z,.426,.121,2.091,steel,metal);
    lit(4.971,2.958,z,.374,.032,2.038,[1,.953,.841],2.353);
  }
  g.finish(0);
}
// The staff aisle begins north of the parked cart. The full-depth clear
// path runs beside the two service rows, across to the hatch and to sea.
function deck(K,f){
  const {b,plant,cyl,bottle,mug}=K;
  b(.827,-.154,0,13.81,.154,7.506,ash,tile|64);
  // Form the rise in three broad, shallow nosings at each door.
  for(const [x,a] of [[door,2.231],[receive,2.287]])for(let j=0;j<3;j++)
    b(x,-.119,3.862+j*.221,a,.099-j*.029,.22,shade(ash,1+.086*j),stone);
  b(4.986,.0005,0,5.331,.005,7.087,lime,tile|128);
  for(const s of [-1,1]){
    b(-1.965,.001,3.303*s,8.21,.007,.129,cyan,stone);
    b(-1.964,.001,3.199*s,8.21,.006,.025,bronze,brass);
  }
  // A low parapet leaves the windward horizon visible from a seated eye.
  b(-1.926,0,-3.603,8.247,.452,.211,chalk,plaster);
  b(-1.906,.449,-3.606,8.254,.061,.277,ash,stone);
  for(let i=0;i<13;i++)b(-5.839+i*.656,.495,-3.599,.041,.497,.043,cyan,metal);
  for(const h of [.621,.916])b(-1.905,h,-3.598,8.22,.027,.034,cyan,metal);
  b(-1.904,.981,-3.597,8.253,.058,.075,honey);
  // Staged dining, two settings near the quay and three by the sea.
  const tables=[[-4.326,-2.236,0],[-1.783,-2.311,1],[.744,-2.165,3],[-4.557,2.237,2],[1.068,2.628,0],[-2.428,.674,4]];
  for(const [i,[x,z,id]] of tables.entries()){
    quayTable(K,x,z,id,i===1?-.036:i===3?.048:i===4?PI:0);
    f.mark(['fish supper','meze plates','clean setting','cleared table','street table','single setting'][i],x,z,.746);
  }
  // Service credenza at the closed end. Bottles in the upper openings,
  // stacked cups, plates and folded towels ready to carry out.
  b(-5.897,0,.09,.233,1.259,2.721,chalk,plaster);
  b(-5.562,.068,.09,.524,.846,2.687,cyan);
  b(-5.552,.898,.09,.623,.074,2.751,honey);
  for(const z of [-.963,-.438,.087,.612,1.137]){
    b(-5.292,.162,z,.039,.642,.494,shade(cyan,1.22));
    b(-5.261,.664,z,.033,.034,.128,bronze,brass);
  }
  for(let j=0;j<6;j++)bottle(-5.628,.973,-1.044+.147*j,[bottleGreen,lapis,clay][j%3],.91+.038*j);
  for(let j=0;j<4;j++){
    mug(-5.385,.974,-.992+.188*j,j%2?porcelain:cyan);
    b(-5.553,.976+.044*j,1.112,.381,.039,.446,j%2?lapis:chalk,linen);
  }
  for(let j=0;j<3;j++)for(let k=0;k<6-j;k++)
    cyl(-5.474,.974+k*.026,-.037+j*.325,.273,.023,porcelain,china);
  for(const [x,z,h] of [[-5.742,-3.094,.821],[-5.834,3.052,1.302],[-2.638,3.139,.959],[1.994,-3.138,.673]]){
    plant(x,.001,z,h,clay);
  }
  f.mark('linen and dishes',-5.574,.106,.979);
}
const views={
  almyra:[door,6.37,1.65,0,-6,82],
  almyhall:[door,1.426,1.65,43,8,83],
  almygrill:[5.169,-2.146,1.65,-128,19,74],
  almygoods:[receive,6.37,1.65,0,3,73,'Market door'],
  almycold:[5.072,1.026,1.65,-101,21,64,'Chilled delivery'],
  almyparty:[-4.312,-.745,1.65,0,22,69,'At the end table'],
  almysail:[-5.161,1.019,1.422,-67,3,81,'Beneath the sails'],
  almyhatch:[-.337,-.744,1.598,-69,1,75,'The serving hatch'],
  almymeze:[-1.812,-1.391,1.426,0,35,67,'Plates to share'],
  almycatch:[-4.182,-1.342,1.276,9,29,63,'Fish and lemon'],
  almyseat:[-.083,-.347,1.421,33,9,66,'The water from a table'],
  almylinen:[-3.741,-.243,1.504,100,14,76,'Service cabinet'],
  almycloth:[.486,-.154,1.384,109,-24,89,'Canvas and braces'],
  almycart:[-6.917,5.885,1.57,-48,-5,72,'The cart on the pier'],
  almyfront:[-1.041,8.698,2.059,-13,-5,81,'From the net loft'],
  almyarrival:[9.323,6.79,1.48,48,-4,76,'From the market'],
  almyprep:[5.11,2.837,1.61,-18,12,72,'Delivery entrance'],
  almycoal:[5.72,-.936,1.366,-94,21,61,'Whole bream'],
  almydish:[4.392,-1.669,1.484,89,15,59,'At the pass'],
  almywash:[4.201,-1.267,1.47,25,16,66,'Rinse and drain'],
  almyservice:[5.013,-2.42,1.619,-155,7,80,'Tray return'],
  almywindow:[5.077,1.196,1.534,95,2,70,'Through the galley'],
  almyberth:[-11.595,-14.17,-1.91,-154,-8,62,'Across the basin'],
  almyladder:[-8.045,-10.57,-1.42,-170,-3,57,'Iron ladder'],
  almymoor:[-18.365,-13.01,-1.8,-243,-3,65,'At the mooring'],
  almyrail:[-12.745,-4.22,1.46,-80,10,68,'Along the quay'],
  almydeck:[-27.71,-1.513,1.615,-94,1,71,'From the skiff'],
  almyquay:[-19.011,-26.06,12.72,-144,19,63,'Harbour edge'],
  almypans:[5.932,-2.356,1.578,-73,14,65,'Lemon and oil'],
  almyline:[3.93,.49,1.66,-78,7,78,'The cooking line'],
  almygingham:[-2.656,1.732,1.346,-4,28,71,'Waiting for one'],
  almyboat:[3.695,-13.47,-1.352,-216,-3,60,'Fishing launch'],
  almynets:[3.452,-6.879,1.374,72,53,51,'Landing the nets'],
  almyboom:[-.526,-13.94,-.676,-180,0,66,'From the water'],
  almypaving:[-12.806,8.486,1.502,-71,9,82,'Apron and side lane'],
  almymenu:[-1.595,4.909,1.344,16,9,52,'The catch board'],
  almytubs:[6.312,5.732,1.271,-21,25,64,'Delivery tubs'],
  almystern:[-6.445,-11.64,1.64,-122,18,61,'From the stern'],
  almypass:[.393,-.796,1.488,-70,5,73,'Kitchen window'],
  almypier:[-8.694,-1.855,2.219,-103,11,70,'South gable'],
  almyplan:[-2.37,.31,36.62,-90,89.75,62,'Pier four'],
  almylane:[-40.31,6.37,1.73,-87,0,59,'Pier approach']
};
export function almyra(w,batches,start){
  if(w.almyra||!w.tideMarket)return start;
  const f=frame(-581.23,13.16,6955.055,PI/2),S={type:'taverna',biome:'coast',
    offset:door,H:3.08,frontEdge:3.511,wall:chalk,accent:cyan,variant:1,flip:1};
  Object.assign(f,{type:S.type,title:'Almyra · Harbour taverna',keys:['almyra','almyhall','almygrill'],looks:[],
    layout:'Dining terrace, fish grill and separate market receiving door',volume:{center:0,w:15.46,d:7.524,back:-3.762,H:4.316}});
  register(f,'coast',f.title,S);
  Object.assign(f.property,{footprint:{width:13.811,depth:7.506,storeys:1},
    note:'Two pier entrances. Collect plates under the awning or take fresh catch directly to the galley.'});
  f.mark('fish delivery',receive,3.545);
  const K=kit(f,267,S),E=kit(f,268,{...S,frontEdge:-100}),shore=kit(f,269,{...S,frontEdge:-100});
  cookhouse(w,f,K);deck(K,f);harbourTiles(E);awning(E);pierService(E,f);quayGalley(K,f);quayEdge(shore,f);workApron(shore);quayBoat(shore,f);
  const paving=kit(f,270,{...S,frontEdge:-100});quayPaving(paving);
  K.point(5.06,2.86,.033,4.707,[1,.942,.819],3.04);
  K.point(6.54,1.23,-1.076,2.56,[1,.411,.117],1.29);
  K.point(-3.863,2.325,-1.632,4.328,[1,.716,.461],2.39);
  K.point(.479,2.394,1.212,4.675,[1,.767,.541],2.56);
  f.lights=new Float32Array(K.lamps);
  f.route=[[door,6.37],[door,4.519],[door,3.323],[door,1.426],[1.441,1.426],[3.346,1.426],[5.169,1.426],[5.169,-1.01],[5.169,-2.146]];
  f.freightEntry='almygoods';
  f.freightRoute=[[receive,6.37],[receive,4.521],[receive,3.317],[5.072,1.026]];
  f.dining=[...f.route.slice(0,4),[door,-.745],[-1.806,-.745],[-4.312,-.745]];
  const [x,z]=f.at(.827,0),clip=roomEnvelope(frame(x,f.y,z,f.a),14.223,7.86,4.33),prior=w.cameraRadius;
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  for(const [key,[u,v,h,yaw,pitch,fov,label]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+h,z,yaw:90+yaw,pitch,fov,dist:0,mood:'day',
      indoor:u>2.38&&u<7.705&&abs(v)<3.62};
    w.walkSpots.push(shot);
    if(label)f.looks.push({key,id:key==='almycold'?'receiving':key,label});
  }
  delete f.mark;w.places.push([f.title,...f.at(door,6.37),'almyra']);
  w.interiors.push(f);w.almyra=true;
  for(const [k,u,y,v,r] of [[K,.827,1.842,0,8.774],[E,-1.82,1.929,0,6.446],[shore,-8.72,-1.1,-.09,27.35],[paving,.39,0,3.5,17.9]]){
    const [x,z]=f.at(u,v);
    for(const {mesh,near,rows} of k.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+y,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  return start;
}

