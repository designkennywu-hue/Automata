// Pier four, looking east. The lane runs along +u. Freight turns off it
// into the south shutter, bypassing the produce stand and the sales desk.
import {frame} from './room-sites.js';
import {register} from './property.js';
import {roomEnvelope} from '../room-camera.js';
import {kit} from './room-kit.js';
import {marketHall,quayFront} from './port-hall.js';
import {counter} from './port-counter.js';
import {walkIn} from './port-reserve.js';
import {stall} from './port-stall.js';
import {produce} from './port-produce.js';
import {chilled} from './port-chill.js';
import {portVisibility} from './port-visibility.js';

const views={
  kpdoor:[0,8.09,1.65,0,-7,79],
  kpaisle:[-.04,3.67,1.65,9,6,81],
  kppack:[-1.77,-2.568,1.65,0,19,73],
  kptill:[-1.683,.778,1.65,3,16,73,'Weigh the order'],
  kpgoods:[6.35,-.85,1.65,90,3,76,'Freight shutter'],
  kpcold:[2.035,-2.933,1.65,-77,12,74,'Inside the cold room'],
  kpshop:[-3.954,9.86,1.687,-36,-5,69,'Across from Thalassa'],
  kpside:[6.812,7.295,2.12,52,0,71,'Corner of the quay'],
  kpcanvas:[-1.508,6.182,1.478,-33,1,74,'Under canvas'],
  kpcrates:[-.454,5.764,1.427,57,27,62,'Open stall'],
  kpcitrus:[-.475,1.841,1.67,92,12,59,'Fruit and preserves'],
  kpslate:[-2.055,2.708,1.39,77,27,54,'Price boards'],
  kpdairy:[.579,2.084,1.581,-90,11,62,'The dairy case'],
  kpmilk:[1.764,1.363,1.328,-102,14,57,'Chilled shelves'],
  kpscale:[-2.254,.074,1.512,-6,19,57,'Dial and pan'],
  kpcash:[-1.088,.079,1.388,7,17,59,'Sales ticket'],
  kporder:[-2.161,-3.028,1.386,-8,17,58,'Open order'],
  kpshelves:[-.183,-1.695,1.632,39,8,63,'Behind the counter'],
  kpout:[-1.732,-1.849,1.612,-158,0,71,'Fish hall across the aisle'],
  kpwalk:[2.029,.624,1.65,0,0,71,'Cold room door'],
  kpfans:[2.095,-2.493,1.622,0,-29,59,'Evaporator'],
  kpoil:[-2.104,.192,1.367,108,17,55,'Local oil'],
  kpreserve:[2.032,-2.465,1.515,64,8,74,'Restaurant reserve'],
  kpload:[6.35,4.063,1.612,35,-4,74,'Goods approach'],
  kphose:[6.307,2.116,1.51,90,10,61,'Returns and rinse point'],
  kpback:[4.633,-.854,1.578,111,3,73,'Delivery turn'],
  kpyard:[6.251,-4.693,1.754,142,-3,74,'The sea wall'],
  kproof:[6.752,-7.145,6.868,137,22,71,'Condenser platform'],
  kpplan:[.51,.97,28.45,90,82,65,'Market and fish hall'],
  kppier:[15.25,8.19,3.22,80,6,66,'Pier four approach'],
};
export function kipos(w,batches,start){
  if(w.kipos||!w.almyra)return start;
  const f=frame(-566.77,13.135,6942.43,-Math.PI/2);
  const S={type:'greengrocer',biome:'coast',offset:0,approach:4.86,sill:4.43,H:3.16,frontEdge:4.327,
    wall:[.756,.538,.32],accent:[.063,.178,.09],variant:0,flip:1};
  Object.assign(f,{type:S.type,title:'Kipos · Pier provisions',keys:['kpdoor','kpaisle','kppack'],looks:[],
    layout:'Covered fruit stand, dairy case, packing counter and separate cold store',
    entryPlane:4.43,volume:{center:0,w:7.56,d:8.96,back:-4.48,H:3.36}});
  register(f,'coast',f.title,S);
  Object.assign(f.property,{footprint:{width:7.56,depth:8.96,storeys:1},
    note:'Weigh orders on the quay side. Receive cold goods at the south shutter by the cargo stacks.'});
  const hall=kit(f,271,S),quay=kit(f,272,{...S,frontEdge:-100});
  marketHall(w,hall,f);stall(quay,f);quayFront(quay,f);
  counter(hall,f);walkIn(hall,f);
  const banks=[];
  function casework(build,u,v,turn,id){
    const [x,z]=f.at(u,v),bay=frame(x,f.y,z,f.a+turn);
    bay.mark=(role,a,b,h)=>f.mark(role,...f.local(...bay.at(a,b)),h);
    const K=kit(bay,id,S);
    build(K,bay,0,0);banks.push([K,u,1.14,v,2.351]);
  }
  casework(produce,-3.095,1.932,Math.PI/2,273);
  casework(chilled,3.10,2.083,-Math.PI/2,274);
  hall.point(-1.948,2.64,1.802,3.876,[1,.879,.675],2.239);
  hall.point(2.227,2.197,2.126,3.385,[.807,.94,1],1.787);
  hall.point(-1.826,2.467,-1.574,4.41,[1,.837,.561],2.812);
  hall.point(2.217,2.383,-2.927,3.62,[.836,.972,1],2.125);
  f.lights=new Float32Array(hall.lamps);
  f.route=[[0,8.09],[0,5.21],[0,4.36],[0,3.67],[0,1.78],[0,.778],[-.111,-.821],[-.111,-1.791],[-.214,-2.375],[-.54,-2.568],[-1.77,-2.568]];
  f.customer=[...f.route.slice(0,6),[-1.683,.778]];
  f.freightEntry='kpgoods';
  f.freightRoute=[[6.35,-.85],[4.526,-.85],[3.669,-.85],[2.035,-.85],[2.035,-2.933]];
  const [cx,cz]=f.at(0,.854);
  const clip=roomEnvelope(frame(cx,f.y,cz,f.a),7.88,10.942,3.43),prior=w.cameraRadius;
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  for(const [key,[u,v,h,yaw,pitch,fov,label]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+h,z,yaw:yaw-90,pitch,fov,dist:0,mood:'day',
      indoor:Math.abs(u)<3.635&&Math.abs(v)<4.395&&h<3.16};
    w.walkSpots.push(shot);
    if(label)f.looks.push({key,id:key==='kpcold'?'receiving':key,label});
  }
  delete f.mark;w.places.push([f.title,...f.at(0,8.09),'kpdoor']);
  w.interiors.push(f);w.kipos=true;
  for(const [k,u,y,v,r] of [[hall,0,1.71,0,6.383],[quay,.69,1.78,1.732,10.937],...banks]){
    const [x,z]=f.at(u,v);
    for(const {mesh,near,rows} of k.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+y,z,r,tenant:true,provisionStock:k!==quay});
      batches.push(rows);start+=rows.length;
    }
  }
  portVisibility(w,f);
  return start;
}
