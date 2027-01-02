// A branch on the east ministry walk. West-facing, with two independent
// arrivals. Coordinates and dimensions in metres at the finished floor.
import {kit} from './room-kit.js';
import {frame} from './room-sites.js';
import {roomEnvelope} from '../room-camera.js';
import {register} from './property.js';
import {postHall,postCourt} from './post-hall.js';
import {postCounter} from './post-counter.js';
import {postSort} from './post-sort.js';

import {ministryWalk} from './ministry-walk.js';
import {shelter} from './post-shelter.js';
import {ministryEntry} from './ministry-entry.js';

const views={
  door:[0,7.96,1.65,0,-7,76],room:[-1.95,4.65,1.64,0,-4,62],
  kit:[-3.14,-3.154,1.667,0,5,63],
  square:[-17.84,30.94,3.6,-32,0,57,'Across Ministry Walk'],
  street:[-10.9,18.48,1.639,-38,-9,63,'Walk to the portico'],
  roof:[11.89,19.52,16.82,30,32,58,'Copper roof lantern'],
  face:[-.2,21.42,1.588,0,-8,59,'Central Post'],
  clock:[-3.39,16.102,2.124,-28,-18,46,'Postal crest'],
  frame:[-7.532,8.638,1.6,-79,-9,72,'Stone arcade'],
  aisle:[0,6.14,1.582,8,-6,80,'Arrival hall'],
  tiles:[-6.92,5.883,2.437,-52,13,68,'Inlaid floor'],
  sky:[.379,4.85,1.68,12,-45,77,'Lantern trusses'],
  teller:[2.95,1.47,1.55,52,5,54,'Numbered windows'],
  scales:[-2.08,.379,1.42,19,11,43,'Postal balance'],
  boxes:[-6.379,2.57,1.581,90,4,69,'Private boxes'],
  desk:[-3.614,3.618,1.539,127,14,66,'Writing slope'],
  staff:[-7.421,-3.446,1.593,-92,4,68,'Behind the counter'],
  belt:[6.75,-4.225,1.589,11,14,56,'Dispatch parcel'],
  stamp:[-2.26,-4.587,1.506,-8,14,53,'Sorting stamps'],
  bags:[.965,-3.296,1.475,0,11,63,'Outbound bags'],
  receive:[5.886,-3.272,1.653,0,18,64,'Dispatch terminal'],
  cart:[6.991,-.028,1.531,69,13,61,'Collection cart'],
  goods:[7.8,11.461,1.65,0,-2,68,'Parcels entrance'],
  line:[7.34,4.721,1.603,9,3,67,'Freight aisle'],
  exit:[1.54,.782,1.76,-162,-7,71,'Back to the avenue'],
  time:[-3.671,2.741,2.44,-28,-24,45,'Hall clock'],
  parcel:[6.262,-.206,1.63,-90,0,63,'Dispatch board'],
  bay:[-7.82,1.96,1.14,-33,7,48,'Lower counter'],
  way:[-29.244,13.87,1.56,-76,-6,62,'Ministry pavement'],
  cross:[-50.5,48.648,2.22,-33,4,76,'Museum crossing'],
  stop:[-32.49,10.62,1.62,51,0,57,'Waiting shelter'],
  path:[-24,10.34,1.568,0,-4,56,'Civic pavement'],
  civic:[-24,-22.83,1.55,0,-5,63,'Registry entrance'],
  notice:[-28.965,-27.44,1.53,0,0,57,'Public notices']
};

export function centralPost(w,batches,start){
  const f=frame(490.4,.23,252,-Math.PI/2);
  const S={type:'post',variant:1,biome:'square',offset:0,H:5.85,frontEdge:7.04,
    wall:[.69,.594,.462],accent:[.056,.126,.106]};
  const route=[[0,7.96],[0,6.42],[0,2.641],[-2.09,1.212],[-5.692,1.212],
    [-8.354,1.212],[-8.354,-3.474],[-3.14,-3.154]];
  const freightRoute=[[7.8,11.461],[7.8,7.23],[7.8,4.59],[7.24,1.35],[7.24,-2.281],[5.886,-3.272]];
  Object.assign(f,{type:'post',title:'Central Post',layout:'Public hall, private boxes and parcel dispatch',
    volume:{w:19.2,d:14,center:0,back:-7,H:5.85},route,freightRoute,
    keys:['pstdoor','pstroom','pstkit'],looks:[],freightEntry:'pstgoods',
    alternate:[...route.slice(0,3),[2.788,2.641],[2.788,1.731],[6.88,1.731],...freightRoute.slice(-2)]});
  register(f,'square',f.title,S);
  f.property.fixtures.length=0;
  const [x,z]=f.at(0,7.234);
  Object.assign(f.property,{x,z,id:'square-post-east',district:'Ministry Walk',
    note:'Bring the museum dispatch to the parcel belt. Collect registered letters at the numbered windows.',
    footprint:{width:19.2,depth:14,storeys:1},goodsAccess:f.at(7.8,7.23)});
  f.mark('threshold',0,7.235);f.mark('freight door',7.8,7.235);
  f.mark('private boxes',-9.143,2.885,1.263);
  const prior=w.cameraRadius,clip=roomEnvelope(f,19.2,14,7.615);
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  const K=kit(f,622,S),E=kit(f,623,{...S,frontEdge:-Infinity}),P=kit(f,624,{...S,frontEdge:-Infinity});
  postHall(w,K,E,f);postCourt(E,P,f);postCounter(K,f);postSort(K,f);
  const A=kit(f,625,{...S,frontEdge:-Infinity}),B=kit(f,626,{...S,frontEdge:-Infinity});
  ministryWalk(A);shelter(A,f);
  // Street landmarks belong to the public frontage, outside postal work.
  const landmarks=w.ministryWalk=[];
  const mark=(role,u,v,h)=>{
    const [x,z]=f.at(u,v);
    landmarks.push({role,x,z,y:f.y+h});
  };
  mark('waiting shelter',-38,8.85,0);
  ministryEntry(B,{mark});
  delete f.mark;
  for(const [u,v,h,r,c,p] of [
    [-4.64,3.38,4.09,10.41,[1,.851,.656],21.04],[3.272,3.378,4.112,10.453,[1,.901,.771],20.151],
    [-3.564,-3.333,3.817,9.521,[1,.866,.69],19.73],[5.859,-3.26,3.99,9.17,[1,.933,.792],19.24]
  ])K.point(u,h,v,r,c,p);
  f.lights=new Float32Array(K.lamps);
  for(const [suffix,[u,v,h,a,pitch,fov,label]] of Object.entries(views)){
    const key='pst'+suffix,[x,z]=f.at(u,v);
    const pose=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:a-90,pitch,fov,mood:'day',
      indoor:Math.abs(v)<7&&Math.abs(u)<9.6&&h<5.85};
    w.walkSpots.push(pose);
    if(label)f.looks.push({key,id:suffix==='receive'?'receiving':key,label});
  }
  const path=q=>q.map(([x,z,h=0])=>[...f.at(x,z),f.y+h]);
  const across=[[443,202,.051],[447.83,202,.051],[448.86,202,.12],[449.841,202,.12],
    [450.813,202,.026],[460.8,202,.026],[471.071,202,.026],[472.2,202,.12],[473.1,202,.13],
    [478.454,202,.13],[478.454,214,.13],[478.454,232,.13]];
  (w.highStreet??=[]).push(['Museum to Central Post','exhibition','pstroom',
    [[433.02,201.767,.077],...across,...path([[0,11.946,-.1],[0,10.98,-.1],[0,8,0],[0,6.33],[-1.95,4.65]])]]);
  w.highStreet.push(['Conservation studio to dispatch','conservation','pstreceive',[
    [402.87,200.88,.077],[403.12,202,.077],[407.12,202,.077],[407.24,194.179,.077],
    [423.12,194.58,.077],[427.12,202,.077],...across,...path([[3.86,11.946,-.1],[7.8,11.946,-.1],
      [7.8,10.89,-.1],[7.8,8],...freightRoute.slice(1)])]]);
  for(const [part,u,v,r] of [[K,0,0,13.24],[E,0,1.82,16.695],[P,-44,23,24.7],[A,-21,2,44.3],[B,-24,-28,14.64]]){
    const [x,z]=f.at(u,v);
    for(const {mesh,near,rows} of part.groups.values()){
      const range=near===62?42:near===148&&part===K?95:near;
      w.draws.push({mesh,near:range,first:start/12,count:rows.length/12,x,y:f.y+2.81,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  w.interiors.push(f);w.centralPost=f;w.places.push([f.title,x,z,'pstdoor']);
  return start;
}
