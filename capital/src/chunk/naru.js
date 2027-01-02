// Naru, a floating commuter stop and an upstairs tea house on the
// Monument river. Use the bank tangent for the raft and both approaches.
import {naruFrame} from './naru-site.js';
import {kit} from './room-kit.js';
import {register} from './property.js';
import {roomEnvelope} from '../room-camera.js';
import {naruShell} from './naru-shell.js';
import {bridgeTrack,pier,mooring} from './naru-pier.js';
import {naruStair} from './naru-stair.js';
import {naruDesk} from './naru-desk.js';
import {naruStores,teaLift} from './naru-stores.js';
import {naruWait} from './naru-wait.js';
import {naruLounge} from './naru-lounge.js';

const views={
  door:[0,6.21,1.65,0,-4,69],
  hall:[0,2.885,1.65,0,-2,74],
  read:[-6.44,-3.822,1.65,0,7,69],
  front:[-1.001,34.641,4.179,-2,-4,55,'From the bank'],
  water:[-26.331,-28.451,13.04,-132,15,65,'Floating terminal'],
  top:[22.011,43.446,26.55,25,31,60,'Two approaches'],
  walk:[-15.711,24.197,3.117,-48,2,65,'Passenger gangway'],
  truss:[-7.032,14.1785,2.372,-48,3,79,'Across the truss'],
  lip:[-3.622,6.641,1.563,-63,-14,74,'Under the eaves'],
  board:[-.296,2.87,1.563,0,-1,56,'Ticket office'],
  low:[-1.38,.08,1.34,18,17,48,'Low window'],
  map:[-.296,-.694,1.71,0,-8,58,'River diagram'],
  lane:[4.791,-3.183,1.655,91,2,69,'Staff aisle'],
  seats:[-9.672,-4.206,1.334,176,10,56,'Waiting seats'],
  bag:[-8.883,.686,1.491,160,10,58,'Window bench'],
  gate:[-6.44,.413,1.56,0,12,68,'Boarding gate'],
  scan:[-6.46,-.818,1.49,-51,18,53,'Card reader'],
  steps:[-17.932,6.854,1.65,0,-13,61,'Café stair'],
  turn:[-15.356,-3.706,3.80,173,-11,69,'Return landing'],
  tea:[-10.775,2.56,5.891,-66,8,65,'Tea room'],
  pot:[-7.59,1.473,5.717,21,25,58,'Tea service'],
  ledge:[-6.49,-1.595,5.84,0,12,68,'Window ledge'],
  view:[0,-2.794,5.95,87,9,74,'River window'],
  order:[7.16,3.285,5.804,0,8,68,'Tea counter'],
  tray:[5.344,2.064,5.794,11,23,54,'Pickup tray'],
  stock:[8.458,3.557,5.809,-37,17,67,'Tea storage'],
  sink:[9.857,-2.377,5.769,-96,27,62,'Wash station'],
  goods:[9,6.21,1.65,-4,-6,73,'Service door'],
  receive:[8.971,-2.431,1.65,-8,13,57,'Stores'],
  quay:[23.064,24.819,3.074,49,6,72,'Service approach'],
  float:[13.894,-2.746,1.546,-30,4,56,'Guide pile'],
  buoy:[2.816,6.387,1.36,-145,7,49,'Rescue ring'],
  pier:[-2.364,-6.297,1.654,107,8,62,'Berthing rail']
};
export function naru(w,batches,start){
  const f=naruFrame(),S={biome:'monument',type:'ferry',offset:0,frontEdge:4.962,H:7.9,variant:1,accent:[.03,.12,.168]};
  f.route=[[0,6.21],[0,4.64],[0,1.112],[-6.44,1.112],[-6.44,-3.822]];
  f.alternate=[...f.route.slice(0,3),[4.524,1.112],[4.524,-3.134],[.122,-3.134]];
  f.freightRoute=[[9,6.21],[9,4.715],[9,1.12],[8.971,-2.431]];
  Object.assign(f,{type:'ferry',title:'Naru · River terminal',keys:['nrdoor','nrhall','nrread'],looks:[],
    layout:'Ticket windows, passenger gate, service landing and tea room',
    volume:{center:0,w:24,d:10,H:7.9,back:-5},entryPlane:4.921,freightEntry:'nrgoods'});
  register(f,'monument',f.title,S);
  f.property.fixtures.length=0;
  const [x,z]=f.at(0,4.921);
  Object.assign(f.property,{x,z,id:'monument-river-naru',district:'South bank',goodsAccess:f.at(9,4.921),
    footprint:{width:24,depth:10,storeys:2},note:'Passengers use the west bridge. Deliveries use the east door. Take the return stair at the west end to the tea room.'});
  f.mark('threshold',0,4.921);f.mark('freight door',9,4.921);
  const prior=w.cameraRadius,clip=roomEnvelope(f,41.87,18.288,8.247);
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  const K=kit(f,677,S),E=kit(f,678,{...S,frontEdge:-Infinity}),R=kit(f,679,{...S,frontEdge:-Infinity});
  naruShell(K,E,w,f);pier(R);mooring(E);f.mark('raised transfer ramp',-6.44,-7.73);naruStair(E,f);
  naruDesk(K,f);naruWait(K,f);naruStores(K,f);teaLift(K,f);naruLounge(K,f);
  delete f.mark;
  const glow=(k,u,y,v,r,c,p)=>k.point(u,y,v,r,c,p);
  const warm=[1,.808,.624],sky=[.748,.907,1];
  glow(K,-1.267,3.319,.085,7.3,warm,10.9);
  glow(K,-8.819,3.413,-.727,6.57,warm,9.12);
  glow(K,8.634,3.533,-1.411,7.11,sky,9.61);
  glow(K,1.181,3.442,4.065,8.117,warm,5.88);
  f.lights=new Float32Array(K.lamps);
  for(const [u,v,p] of [[-7.24,.35,12.12],[-1.252,1.765,8.13],[6.011,1,10.712],[10.251,-2.21,8.29]])
    glow(E,u,7.318,v,7.15,warm,p);
  (w.lampZones??=[]).push({x:f.x,y:f.y+4.3,z:f.z,lights:new Float32Array(E.lamps)});
  const ids={steps:'entryhall',view:'windowdesk',receive:'receiving'};
  for(const [id,[u,v,h,a,pitch,fov,label]] of Object.entries(views)){
    const key='nr'+id,[x,z]=f.at(u,v);
    const pose=w.shotsExtra[key]={x,y:f.y+h,z,yaw:a+f.a*180/Math.PI,pitch,fov,dist:0,mood:'day',
      indoor:Math.abs(u)<11.938&&Math.abs(v)<4.916&&h<7.9};
    w.walkSpots.push(pose);
    if(label)f.looks.push({key,id:ids[id]??key,label});
  }
  for(const [id,label] of [['nrpath','Park path'],['nrbank','West landing']])f.looks.push({key:id,id,label});
  const path=q=>q.map(([x,z,h=0])=>[...f.at(x,z),f.y+h]);
  f.west=bridgeTrack(false);f.east=bridgeTrack(true);
  w.highStreet.push(['Naru landing to boarding gate','nrbank','nrread',path([...f.west,...f.route.slice(1)])],
    ['East landing to terminal stores','nrquay','nrreceive',path([...f.east,...f.freightRoute.slice(1)])],
    ['West bridge to tea room','nrbank','nrview',path([...f.west.slice(0,-1),[0,6.854,0],...f.upperRoute.map(([u,v,h=4.3])=>[u,v,h])])]);
  for(const [k,u,v,y,r] of [[K,0,0,3.95,14.44],[E,-.92,-5.568,4.401,24.996],[R,2,8.117,1.502,31.23]]){
    const [x,z]=f.at(u,v);
    for(const {mesh,near,rows} of k.groups.values()){
      const range=near===62?32:near===148?82:near;
      w.draws.push({mesh,near:range,first:start/12,count:rows.length/12,x,y:f.y+y,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  w.interiors.push(f);w.naru=f;w.places.push([f.title,x,z,'nrdoor']);
  return start;
}
