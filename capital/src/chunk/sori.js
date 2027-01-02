// Sori, photography gallery, reading room and conservation workshop.
// Frame in metres. The public entrance faces the western pond. The back
// of the photographic collection faces away from the daylight.
import {frame} from './room-sites.js';
import {roomEnvelope} from '../room-camera.js';
import {register} from './property.js';
import {kit,stone,metal,wood,linen,brass,ink,bronze,honey,mist,steel,paper,porcelain,shade} from './room-kit.js';
import {shell} from './sori-shell.js';
import {handoff} from './sori-handoff.js';
import {forecourt} from './sori-grounds.js';
import {photographs,services} from './sori-prints.js';
import {plateCamera,showcase} from './sori-cameras.js';
import {readingRoom} from './sori-reading.js';
import {printLab} from './sori-lab.js';
const {PI,cos,sin}=Math;
const blue=[.024,.089,.428],night=[.029,.033,.042],oak=[.439,.251,.116],copper=[.519,.242,.071];
function place(K,x,z,a=0){
  const c=cos(a),s=sin(a);
  const emit=(name,u,y,v,w,h,d,col,m,t=0,seed,range)=>
    K.emit(name,x+u*c+v*s,y,z+v*c-u*s,w,h,d,col,m,a+t,seed,range);
  return {emit,b:(...args)=>emit('box',...args),
    lit:(u,y,v,w,h,d,col,power)=>emit('box',u,y,v,w,h,d,col,7,0,power,84)};
}
function admission(K){
  const {b,emit,lit,cyl,plant}=K;
  // Ticket desk and an oak strip for returning exhibition booklets.
  b(-1.593,.008,2.277,.776,.106,2.153,ink,metal);
  b(-1.593,.114,2.277,.854,.79,2.241,blue,metal);
  b(-1.59,.904,2.277,.965,.079,2.349,porcelain,stone);
  for(let i=0;i<27;i++)b(-1.156,.141,1.212+i*.082,.029,.74,.024,shade(blue,1.42),metal);
  for(const z of [1.222,3.325])b(-1.597,.117,z,.868,.038,.049,bronze,brass);
  b(-1.718,.983,2.19,.244,.034,.412,ink,metal);
  b(-1.736,1.018,2.19,.055,.272,.088,steel,metal);
  b(-1.74,1.134,2.19,.059,.386,.601,ink,metal);
  lit(-1.774,1.166,2.19,.008,.324,.54,[.081,.129,.242],1.73);
  for(let i=0;i<9;i++)b(-1.434,.986+i*.017,3.006+.011*sin(i),.277,.015,.192,i%3?paper:blue,linen,i*.012);
  for(let i=0;i<3;i++)b(-1.435,1.141,2.958+.036*i,.226-.046*i,.006,.023,night,metal);
  b(-1.326,.982,1.497,.214,.141,.149,ink,metal);
  lit(-1.218,1.042,1.497,.005,.023,.092,[.095,.577,.492],1.68);
  K.stool(-2.529,2.21,.55,.411);
  emit('valeSORI',-1.595,.547,3.41,.672,.206,.028,paper,metal);
  // Short benches beside the window, with clearance to turn near the case.
  for(const x of [-7.762,-5.083]){
    for(const s of [-1,1])b(x+s*.823,.008,2.995,.043,.417,.488,ink,metal);
    b(x,.374,2.994,1.763,.041,.461,ink,metal);
    for(let i=-2;i<=2;i++)b(x,.416,2.994+.122*i,2.21,.069,.111,shade(oak,1+.046*i),wood);
  }
  plant(-9.003,.008,3.303,1.764,copper);
  // Moveable flat file for loan returns. Its wide, shallow drawers keep
  // fragile paper flat while the light table and copy stand stay free.
  for(let i=0;i<2;i++){
    const x=4.767+i*1.852;
    b(x,.008,-.173,1.712,.128,.873,ink,metal);
    b(x,.135,-.173,1.839,.821,1.001,mist,metal);
    b(x,.956,-.171,1.838,.041,1.047,oak);
    for(let j=0;j<8;j++){
      const h=.15+j*.099;
      b(x,h,-.687,1.781,.089,.031,shade(mist,.818+.044*((i+j)%3)),metal);
      for(const s of [-1,1])b(x+.576*s,h+.04,-.728,.211,.017,.062,steel,metal);
      b(x,h+.026,-.708,.116,.042,.009,paper,linen);
    }
    for(let j=0;j<4+i;j++){
      b(x-.217+.025*j,1.001+j*.068,-.211,.752,.057,.518,j===3?blue:ink,linen,.012*j);
      b(x-.217+.025*j,1.019+j*.068,-.477,.236,.021,.006,paper,linen);
    }
  }
  // Park-side drop rack and its archival transport boxes.
  for(const x of [7.95,9.292])for(const z of [-.941,.137])b(x,.008,z,.042,2.222,.042,steel,metal);
  for(let j=0;j<4;j++){
    const y=.139+j*.639;
    b(8.612,y,-.398,1.351,.043,1.106,steel,metal);
    if(j===3)continue;
    for(let k=0;k<(j===1?1:2);k++){
      const x=8.297+k*.628;
      b(x,y+.047,-.392,.585,.393,.856,j===1?blue:oak,linen);
      b(x,y+.433,-.392,.594,.064,.863,shade(j===1?blue:oak,1.2),linen);
      b(x,y+.236,-.834,.296,.109,.007,paper,linen);
      for(let i=0;i<13;i++)b(x-.091+.014*i,y+.251,-.84,i%3?.005:.011,.073,.002,ink,metal);
    }
  }
}
const views={
  sori:[.94,7.121,1.65,0,-6,84],
  sorihall:[.94,2.023,1.65,59,5,82],
  soriprint:[-3.167,-2.511,1.65,0,1,69],
  soridelivery:[10.413,-2.64,1.65,90,2,74,'Archive entrance'],
  soricopy:[5.013,-2.966,1.65,0,7,65,'Receiving bench'],
  sorifront:[.84,17.912,3.193,-1,-2,76,'Beyond the pond walk'],
  sorialley:[13.696,12.723,1.864,51,-7,74,'From the crossing'],
  soriwest:[-14.711,13.847,2.429,-47,-6,71,'Across the ramp'],
  soriplan:[-1.613,1.319,48.645,0,89,62,'Above the plot'],
  soriroof:[21.799,26.914,17.533,38,24,68,'From the bridge'],
  sorisign:[2.021,11.628,1.753,13,-24,59,'Gallery lettering'],
  soriramp:[-8.946,6.434,1.093,-85,-6,74,'Low end of the ramp'],
  soristep:[3.16,10.513,1.045,17,-6,72,'Pond stair'],
  soriloan:[14.415,-3.781,1.225,103,-9,75,'Bindery handoff'],
  soritill:[.014,2.938,1.398,62,15,68,'Admission'],
  soribench:[-4.041,1.911,1.287,129,3,75,'Toward the pond'],
  soripublic:[-8.898,1.928,1.671,-86,3,81,'The long room'],
  sorisilver:[-8.448,-2.804,1.664,-24,0,78,'The arch'],
  soriclient:[-2.917,-3.764,1.614,0,0,79,'Two neighbours'],
  sorisky:[-7.042,-2.43,1.61,90,0,56,'River views'],
  soritrack:[-.36,-3.94,1.693,132,-23,92,'Gallery lighting'],
  soricase:[-7.133,1.501,1.461,0,4,68,'Camera case'],
  sorifold:[-8.287,.586,1.312,-27,11,42,'Folding camera'],
  soritwin:[-6.706,.34,1.36,30,8,39,'Twin lens'],
  sorirange:[-5.977,.393,1.335,28,13,39,'Rangefinder'],
  soritripod:[-3.524,2.015,1.241,0,6,49,'Plate camera'],
  sorilens:[-2.546,.07,1.567,77,8,49,'Lens board'],
  soribellows:[-4.993,-.703,1.583,-96,6,46,'Bellows'],
  sorilog:[8.683,-2.136,1.647,46,11,83,'The print room'],
  sorifile:[6.16,-2.286,1.471,-165,15,73,'Flat files'],
  sorislides:[6.341,-3.937,1.47,1,38,62,'Film viewer'],
  soriscan:[7.302,-3.873,1.521,-4,17,61,'Scan monitor'],
  soririg:[5.311,-4.047,1.392,31,31,58,'Copy lens'],
  soricrate:[8.486,-2.156,1.515,-174,5,66,'Loan boxes'],
  sorilibrary:[2.584,2.219,1.521,-88,9,77,'Photo library'],
  soridesk:[3.731,2.012,1.422,-117,17,69,'The window study'],
  soribook:[4.451,3.003,1.316,-173,52,58,'Open monograph'],
  sorishelf:[6.212,2.581,1.255,3,7,63,'Catalogue shelves'],
  sorireturn:[8.217,2.111,1.538,87,7,73,'From the reading room'],
  soririver:[6.778,2.2,1.5,-91,0,56,'River triptych'],
  sorititle:[8.256,2.121,1.625,0,-6,61,'Korean catalogue'],
  soridrop:[13.261,-4.586,1.173,55,25,61,'Loan locker'],
  soripark:[13.052,6.996,1.317,43,-1,79,'Reading garden'],
  sorikey:[12.321,-6.218,1.003,97,28,47,'Receipt panel'],
  soritote:[12.771,-5.88,.447,66,32,57,'Transport case'],
  soricart:[12.235,-4.092,.697,49,28,57,'Folded truck'],
  soricontext:[32.492,17.811,14.958,43,19,77,'Pond district']
};
export function sori(w,batches,start){
  if(w.sori)return start;
  const f=frame(-75.18,10.86,6766.28,-PI/2);
  const S={biome:'monument',type:'photography',offset:.94,variant:1,flip:1,accent:blue,H:4.82,frontEdge:4};
  Object.assign(f,{type:S.type,title:'Sori · Photography gallery',keys:['sori','sorihall','soriprint'],looks:[],
    layout:'Gallery, public reading room and separate print conservation lab',
    volume:{center:-.742,w:19.21,d:9.735,H:4.81,back:-5.612}});
  register(f,'monument',f.title,S);
  Object.assign(f.property,{footprint:{width:19.2,depth:9.73,storeys:1},
    note:'Return loans from the bindery to the side door. The exhibition and photo library face the pond.'});
  const K=kit(f,374,S),E=kit(f,375,{...S,frontEdge:-100});
  shell(w,f,K,E);forecourt(E);handoff(E);photographs(K,f);services(K);
  plateCamera(place(K,-3.612,-.231,.452));showcase(place(K,-7.133,-.44));
  printLab(place(K,6.435,-4.856));readingRoom(K);admission(K);
  f.mark('plate camera',-3.612,-.231,1.45);
  f.mark('camera cabinet',-7.133,-.44,1.162);
  f.mark('reading desk',4.51,3.484,.757);
  f.mark('copy stand',5.008,-4.812,.889);
  f.mark('loan intake',8.612,-.984,1.011);
  f.mark('transport locker',11.4,-6.064,.49);
  f.mark('staff door',9.514,-2.64);
  for(const [u,y,v,r,c,p] of [[-6.531,3.219,-2.01,6.134,[1,.917,.815],3.751],
    [-1.143,3.41,.345,6.83,[.986,.941,.875],3.541],[6.246,2.834,-2.568,4.844,[.876,.917,1],2.72],[6.248,2.732,2.079,4.033,[1,.885,.748],2.76]])K.point(u,y,v,r,c,p);
  f.lights=new Float32Array(K.lamps);
  f.route=[[.94,7.121],[.94,3.922],[.94,2.023],[.94,-2.511],[-3.167,-2.511]];
  f.books=[...f.route.slice(0,3),[5.115,2.023],[8.217,2.111]];
  f.freightEntry='soridelivery';
  f.freightRoute=[[10.413,-2.64],[9.15,-2.64],[7.251,-2.64],[5.013,-2.966]];
  for(const [key,[u,v,h,yaw,pitch,fov,label]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:yaw-90,pitch,fov,mood:'day',
      indoor:Math.abs(u)<9.52&&v<4.08&&v> -5.55};
    w.walkSpots.push(shot);
    if(label)f.looks.push({key,id:key==='soricopy'?'receiving':key,label});
  }
  const prior=w.cameraRadius,clip=roomEnvelope(f,19.4,11.25,5.89);
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  delete f.mark;w.places.push([f.title,...f.at(.94,6.3),'sori']);
  w.interiors.push(f);w.sori=true;
  for(const k of [K,E]){
    for(const {mesh,near,rows} of k.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+2.364,z:f.z,r:k===K?11.91:15.22,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  return start;
}

