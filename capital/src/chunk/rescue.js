// Rescue 4 on the rear deck of Garrison Wall. See chunk/audit/rescue.md.
import {roomEnvelope} from '../room-camera.js';
import {frame} from './room-sites.js';
import {kit} from './room-kit.js';
import {register} from './property.js';
import {rescueHall,landing} from './rescue-hall.js';
import {rescueWear} from './rescue-wear.js';
import {rescueLift} from './rescue-lift.js';
import {recoveryCradle} from './rescue-cradle.js';
import {readyRoom} from './rescue-ready.js';
const views={
  door:[5.25,7.72,1.65,0,-6,77],room:[5.34,2.86,1.58,39,9,63],
  kit:[5.25,-3.7,1.65,-122,5,65],
  apron:[-8.534,12.021,1.636,-25,-8,74,'Apron arrival'],
  roof:[11.724,14.242,12.183,34,31,62,'Two rooflines'],
  clock:[-4.612,8.766,3.729,0,-17,62,'Rescue 04'],
  west:[15.998,9.358,1.644,62,-7,72,'Provisions crossing'],
  plate:[-5.22,15.51,1.71,0,7,76,'Watch crossing'],
  goods:[-2.851,7.72,1.65,0,-2,77,'Receiving door'],
  rig:[-6.63,4.62,1.47,0,1,58,'Courier dolly'],
  wing:[-4.08,2.99,2.38,35,12,58,'Open airframe'],
  loom:[-6.38,1.96,1.41,9,3,54,'Wiring loom'],
  trolley:[-8.16,1.87,1.515,15,28,52,'Motor carrier'],
  tow:[-5.44,1.78,.843,38,14,66,'Towing eye'],
  upper:[-4.27,1.56,3.85,45,31,66,'Missing rotor'],
  lift:[-6.58,.943,2.791,2,14,41,'Chain hook'],
  rail:[-3.356,-4.907,2.509,142,-19,81,'Travelling bridge'],
  bay:[-2.751,2.326,1.64,29,-6,80,'Recovery shed'],
  aft:[-3.58,-5.98,1.482,152,0,68,'Axle line'],
  bench:[-5.662,-5.562,1.62,0,5,74,'Testing bench'],
  card:[-5.492,-6.763,1.473,13,23,50,'Open enclosure'],
  receive:[-2.851,-5.46,1.65,0,6,65,'Receiving terminal'],
  hatch:[-2.631,-3.763,1.73,-90,-1,64,'Return passage'],
  through:[4.797,-3.663,1.578,90,-1,65,'To the lift'],
  shell:[3.304,2.104,1.452,83,2,63,'Neck seals'],
  helm:[4.65,-.637,.88,71,18,60,'Bench helmet'],
  rack:[4.71,.31,1.41,90,4,65,'Rescue suits'],
  drying:[5.225,-1.342,1.64,-107,6,63,'Drying island'],
  radio:[7.22,2.267,1.66,-90,5,60,'Radio check'],
  benchseat:[5.404,-4.562,1.517,3,12,75,'Rear window'],
  return:[5.175,-2.252,1.644,179,3,67,'Back to the apron']
};
export function rescueStation(w,batches,start){
  if(!w.crewYard||w.rescueStation)return start;
  const f=frame(402,330.18,6305.8,Math.PI);
  const S={type:'rescue',variant:1,biome:'wall',offset:5.25,H:6.52,frontEdge:3.58,
    wall:[.593,.648,.631],accent:[.723,.091,.036]};
  const route=[[5.25,7.72],[5.25,3.46],[5.25,1.51],[5.25,-1.663],[5.25,-3.7]];
  Object.assign(f,{type:S.type,title:'Rescue 4 · Recovery hall',layout:'Drying room, crane bay and inspection bench',
    keys:['rscdoor','rscroom','rsckit'],looks:[],volume:{w:19.6,d:12,center:-2.4,back:-8.4,H:S.H},route,
    alternate:[...route,[1.58,-3.7],[-2.851,-3.7],[-3.628,-5.46],[-5.662,-5.562]],
    freightEntry:'rscgoods',freightRoute:[[-2.851,7.72],[-2.851,3.46],[-2.851,.75],[-2.851,-3.7],[-2.851,-5.46]]});
  register(f,'wall',f.title,S);
  Object.assign(f.property,{note:'Leave wet gear by the drying island. Bring recovered couriers to the orange lift.',
    footprint:{width:19.6,depth:12,storeys:1},goodsAccess:f.at(-2.851,3.46)});
  f.mark('recovery door',-2.851,3.46);f.mark('return passage',1.58,-3.7);
  const [cx,cz]=f.at(0,-2.4),prior=w.cameraRadius;
  const clip=roomEnvelope(frame(cx,f.y,cz,f.a),19.6,12,S.H);
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  const K=kit(f,514,S),E=kit(f,515,{...S,frontEdge:-Infinity});
  rescueHall(w,K,E,f);landing(E,f);rescueLift(K,f);recoveryCradle(K,f);readyRoom(K,f);rescueWear(K,E,f);
  delete f.mark;
  // Put the front work light between the nose and the open door. The
  // amber inspection spot and the locker aisle share the current bank.
  K.point(-5.86,3.61,1.588,8.264,[1,.921,.827],16.48);
  K.point(-4.093,3.514,-5.164,8.421,[1,.931,.827],12.85);
  K.point(4.614,2.851,.584,6.786,[1,.892,.732],10.87);
  K.point(6.155,2.894,-3.986,7.185,[1,.928,.776],9.96);
  f.lights=new Float32Array(K.lamps);
  // The elevated watch flat currently wins nearest-room selection on
  // the crossing. Move the handover outside both thresholds.
  for(const u of [-5.22,5.25]){
    const [x,z]=f.at(u,6.813);
    (w.lampZones??=[]).push({x,z,y:f.y+1.659,lights:f.lights});
  }
  for(const [suffix,[u,v,h,yaw,pitch,fov,label]] of Object.entries(views)){
    const key='rsc'+suffix,[x,z]=f.at(u,v);
    const p=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:180+yaw,pitch,fov,mood:'day',
      indoor:v<3.6&&v>-8.4&&Math.abs(u)<9.8&&h<(u>1.58?3.46:S.H)};
    w.walkSpots.push(p);
    if(label)f.looks.push({key,id:suffix==='receive'?'receiving':key,label});
  }
  for(const [part,[x,z],r] of [[K,[cx,cz],12.742],[E,f.at(4.844,.121),22.149]]){
    for(const {mesh,near,rows} of part.groups.values()){
      const limit=near===62?34:near===148&&part===K?88:near;
      w.draws.push({mesh,first:start/12,count:rows.length/12,near:limit,x,y:f.y+3.047,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  w.rescueStation=true;w.interiors.push(f);w.places.push([f.title,...f.at(5.25,3.7),f.keys[0]]);
  return start;
}
