// Crown Hill upper tenancy. One origin at the green entrance sill and
// one directly above it, sharing the original building's local axes.
import {frame} from './room-sites.js';
import {kit,green,metal,brass,bronze,ink,lamp,paper} from './room-kit.js';
import {roomEnvelope} from '../room-camera.js';
import {register} from './property.js';
import {house} from './crown-house.js';
import {stairHall,flightX,foot,top,height as U} from './crown-stair.js';
import {landing} from './crown-landing.js';
import {crownVisibility} from './crown-visibility.js';
import {consoleDesk} from './crown-console.js';
import {sittingRoom} from './crown-sitting.js';
import {wetRooms} from './crown-wet.js';
import {bedroom} from './crown-bed.js';

function visits(w,f){
  const shots=[
    ['ccdoor',2.25,.391,1.65,0,3,73,'Green door'],
    ['cchall',2.344,-1.267,1.626,-58,1,76,'Hall'],
    ['ccpost',2.527,-3.554,1.65,90,20,70,'Letter shelves'],
    ['ccshop',-.317,9.412,1.19,0,-9,66,'The two addresses'],
    ['ccstreet',5.383,6.118,1.107,33,-6,67,'Workshop Lane'],
    ['ccstep',2.25,3.293,1.036,0,-1,72,'Private stair entrance'],
    ['ccbell',2.844,1.046,1.324,-24,6,49,'Doorbell'],
    ['ccbox',2.413,-3.255,1.115,86,7,50,'Parcel shelf'],
    ['ccentry',2.25,.391,1.65,-39,3,74,'Stair hall','entryhall'],
    ['ccrise',4.37,-.735,1.589,0,-20,72,'Timber stair'],
    ['ccrail',4.32,-4.551,3.159,175,27,75,'Rail and runner'],
    ['ccreturn',4.352,-7.846,U+1.51,180,29,74,'Top newel'],
    ['cclanding',4.513,-7.914,U+1.557,103,6,76,'Two front doors'],
    ['ccone',.84,-5.633,U+1.548,84,7,75,'Flat 1'],
    ['ccroom',-.81,-4.483,U+1.447,124,8,82,'Window room'],
    ['ccsitting',-.781,-2.33,U+1.365,73,10,69,'Sitting room'],
    ['ccbook',-2.207,-2.426,U+1.231,58,27,54,'Reading table'],
    ['ccrecords',-3.942,-3.886,U+1.478,-100,15,63,'Record cabinet'],
    ['ccprint',-2.24,-3.324,U+1.53,90,1,49,'River print'],
    ['cclamp',-2.682,-4.661,U+1.374,132,13,58,'Lamp and cushions'],
    ['ccdesk',-.84,-1.964,U+1.65,127,26,73,'Operator desk','windowdesk'],
    ['ccview',-1.615,-1.351,U+1.295,196,8,72,'Seated view'],
    ['ccpanel',-2.442,-1.634,U+1.228,198,16,65,'Flight panel'],
    ['ccpower',-2.857,-1.692,U+.755,-128,22,62,'Charging shelf'],
    ['ccsash',-3.083,-1.746,U+1.298,144,11,68,'Window ledge'],
    ['cckitchen',-3.41,-3.17,U+1.39,15,4,66,'Kitchen wall'],
    ['ccsink',-3.12,-4.47,U+1.29,23,6,66,'Sink and hob'],
    ['ccbath',-1.86,-6.98,U+1.35,-21,11,74,'Bathroom'],
    ['ccshower',-1.89,-7.61,U+1.31,-33,15,76,'Shower rail'],
    ['ccbed',-3.124,-6.744,U+1.33,61,12,75,'Bedroom'],
    ['ccduvet',-3.523,-8.626,U+1.38,146,14,67,'Beside the sash'],
    ['ccback',-3.605,-7.35,U+1.568,9,6,67,'Rear window'],
    ['ccoutside',-1.16,7.6,U+1.362,-6,10,78,'Above the workshop'],
    ['ccrow',-8.122,9.15,U+2.03,-30,14,62,'Hillside row']
  ];
  for(const [key,u,v,y,a,pitch,fov,label,id=key] of shots){
    const [x,z]=f.at(u,v),shot=w.shotsExtra[key]={x,z,y:y+f.y,yaw:a+f.a*180/Math.PI,pitch,fov,indoor:v<.4,mood:'day',dist:0};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({key,id,label});
  }
  f.route=[[2.25,.391],[2.25,-1.185],[2.527,-2.489],[2.527,-3.554]];
  f.upperFloor=U;
  f.upperRoute=[[2.25,.391,0],[2.51,-1.201,0],[flightX,-1.105,0],[flightX,foot,0],
    [flightX,top,U],[flightX,-7.793,U],[.951,-7.793,U],[.715,-5.786,U],[-.776,-5.571,U],
    [-.849,-2.56,U],[-.84,-1.964,U]];
}
function passage(K){
  const {b,cyl}=K;
  for(const [x,z] of [[-1.32,-6.376],[-1.333,-8.028],[.881,-5.777]]){
    cyl(x,2.851,z,.33,.089,bronze,brass);
    K.emit('cyl',x,2.795,z,.288,.059,.288,lamp,7,0,2.38);
  }
  landing(K);
  for(let j=0;j<3;j++){
    // Keep the switches on the return beside the sliding leaf.
    const v=-6.422-j*.177;
    b(.001,1.182,v,.041,.137,.128,paper,metal);
    b(-.027,1.211,v,.021,.076,.039,ink,metal);
  }
}
export function crownFlat(w,batches,start,porch,junction,approach){
  const host=w.cycleBay,{facade:F}=host;
  const f=frame(F.x,F.y+.028,F.z,F.a),up=frame(f.x,f.y+U,f.z,f.a);
  const S={type:'home',biome:'town',flip:1,variant:1,offset:2.25,frontEdge:-.014,H:6.31,accent:green};
  Object.assign(f,{type:'home',title:'Crown Hill · Flat 1',layout:'One bedroom above the cycle works',
    keys:['ccdoor','cchall','ccpost'],looks:[],volume:{center:-4.389,w:11.82,H:6.42,back:-9.31}});
  register(f,'town',f.title,S);
  Object.assign(f.property,{housing:['Crown Hill · Flat 1','Rent'],district:'Workshop Lane',note:'One bedroom · shared stair · private console',
    work:'The second sash overlooks Paper & Ink. Collect spare cells beside the door below.'});
  f.property.fixtures.length=0;
  f.mark('threshold',2.25,.01);
  up.mark=(role,x,v,y=0)=>f.mark(role,x,v,y+U);
  const K=kit(f,148,S),A=kit(f,149,{...S,H:-1,frontEdge:-99});
  const T=kit(up,150,S),B=kit(up,151,{...S,H:-1,frontEdge:-99});
  stairHall(K,A,w,f,host);house(w,up,T,B,host);
  passage(T);sittingRoom(T,up);consoleDesk(T,up);wetRooms(T,up);bedroom(T,up);
  visits(w,f);
  delete f.mark;delete up.mark;
  w.crownFlat=f;
  // The two rooms share the same building centre. The stair, kitchen and
  // workshop each need the correct light bank on either side of the floor.
  f.lights=new Float32Array(K.lamps);
  f.upstairs=new Float32Array(T.lamps);
  const zones=w.lampZones??=[];
  const zone=(u,v,h,lights)=>{
    const [x,z]=f.at(u,v);
    zones.push({x,y:f.y+h,z,lights});
  };
  // On the ground floor the two room volumes overlap in plan. Bisect
  // paired light anchors at the party wall and repeat up the stair.
  for(const v of [-1.12,-4.39,-7.685]){
    zone(-3.712,v,1.387,w.cycleWorks.lights);
    zone(.008,v,1.387,w.cycleWorks.lights);
    zone(2.113,v,1.387,f.lights);
    zone(4.37,v,2.174,f.lights);
    zone(3.62,v,U+1.44,f.lights);
    zone(-4.207,v,U+1.44,f.upstairs);
    zone(-1.576,v,U+1.44,f.upstairs);
    zone(1.768,v,U+1.44,f.lights);
  }
  const [x,z]=f.at(0,-3.124),origin=frame(x,f.y,z,f.a);
  const prev=w.cameraRadius,clip=roomEnvelope(origin,11.972,12.766,6.31);
  w.cameraRadius=p=>Math.min(clip(p),prev?.(p)??.72);
  w.interiors.push(f);w.places.push([f.title,...f.at(2.25,2.751),'ccdoor']);
  for(const kit of [K,A,T,B])for(const {mesh,near,rows} of kit.groups.values()){
    w.draws.push({mesh,near,x,y:f.y+3.1,z,r:10.053,count:rows.length/12,first:start/12,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  // Approach the private entrance on the uphill side of the workshop apron.
  const local=([u,v,y=0])=>[...f.at(u,v),f.y+y];
  const rise=F.y-w.ground(...F.at(2.25,.447))-.165;
  const path=[junction,porch(f.at(2.25,5.39339)),porch(f.at(2.25,2.376)),
    ...Array.from({length:5},(_,i)=>local([2.25,.667+(4-i)*.299,-(4-i)*(rise+.081)/5]))];
  f.approach=path;
  w.highStreet.push(['Wheel bench to the parcel shelf','cycleback','ccpost',[
    ...approach.slice(1).reverse(),...path,...f.route.map(local)]],
    ['Paper & Ink to the window desk','backroom3','ccdesk',[
      ...w.highStreet.find(t=>t[2]==='cycleback')[3].slice(0,-approach.length),...path,...f.upperRoute.map(local)]]);
  crownVisibility(w,f);
  return start;
}
