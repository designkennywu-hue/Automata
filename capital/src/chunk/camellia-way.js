// Only retrofit the surveyed block, leaving all other generated leases
// and all unsurveyed lanes intact. +v faces the rice and tea merchants.
import {kit,metal,stone,brass,shade} from './room-kit.js';
import {frame} from './room-sites.js';
import {scooter} from './tea-neighbour.js';
import {alleyWall} from './camellia-alley.js';
import {publicWay,sill,ceramic,marking,cement} from './camellia-road.js';

const {abs,PI}=Math;
function survey(w,f){
  const D=w.data,bikes=[],hosts=[];
  const anchors=[
    [-11.16747,-23.68416,8.61913,21,15,73],
    [-1.20296,-20.16655,10.92337,3.3,7.56210,0],
    [9.70642,-23.60675,10.29019,8.7,14,9]
  ];
  const parking=[[17.6963,.7],[15.1463,.7],[13.726,6.5],[14.576,6.5]];
  for(const batch of w.draws){
    if(batch.tenant||batch.mesh!=='box'||batch.mover)continue;
    for(let i=batch.first*12;i<(batch.first+batch.count)*12;i+=12){
      if(abs(D[i]-f.x)>24||abs(D[i+2]-f.z)>28)continue;
      const [u,v]=f.local(D[i],D[i+2]),a=D[i+3]-f.a,y=D[i+1]-f.y;
      if(abs(a-.020243)<.00008&&abs(y+.05)<.0015){
        const k=anchors.findIndex(([x,z,W,H,B,m])=>
          abs(u-x)<.0015&&abs(v-z)<.0015&&abs(D[i+4]-W)<.0015&&
          abs(D[i+5]-H)<.0015&&abs(D[i+6]-B)<.0015&&D[i+7]===m);
        if(k>=0)hosts[k]=true;
      }else if(abs(y+.1)<.002&&abs(D[i+4]-.5)<.001&&abs(D[i+5]-1.05)<.001&&abs(D[i+6]-1.7)<.001){
        const k=parking.findIndex(([x,z])=>abs(u-x)<.005&&abs(v-z)<.005&&abs(a+(z<1?PI:0))<.001);
        if(k>=0)bikes[k]=i;
      }
    }
  }
  return {bikes:bikes.filter(Number.isFinite).length===4?bikes:null,back:hosts.filter(Boolean).length===3};
}
function aprons(K){
  const {b,roll}=K;
  // Clay tile belongs to the bakery. At Leaf a narrow inlaid border
  // separates the green ceramic vestibule from the exposed aggregate.
  for(let j=0;j<3;j++)for(let i=0;i<36;i++){
    const x=(i-17.5)*.245,v=-.118-.231*j;
    const rim=j===0||i%12===0||i===35;
    b(x,.001,v,.24,.008,.226,shade(rim?[.074,.169,.149]:[.492,.465,.376],.87+roll()*.203),ceramic);
    if(j===0&&i%3===1)b(x,.009,v,.058,.003,.058,[.714,.512,.278],brass,PI/4);
  }
  b(0,-.015,-.016,8.861,.021,.031,[.231,.22,.175],stone);
  sill(K);
  b(6.814,-.071,.468,1.92,.075,.116,[.465,.425,.369],cement);
  for(let k=0;k<3;k++)b(6.814,.004,.467+(k-1)*.028,1.847,.002,.009,[.108,.123,.103],metal);
  for(const [x,v,w,d] of [[5.436,.352,.827,.133],[8.272,.374,.868,.091]]){
    b(x,-.069,v,w,.043,d,[.293,.282,.241],cement);
  }
}
function parking(D,rows,f,batches,w,start){
  // The survey finds four old parking blocks flanking the garage.
  // Each keeps its frame slot. Park the front tyres on the dark strip.
  const paint=[.64,.61,.531];
  for(let j=0;j<2;j++){
    const sign=j?-1:1,p=frame(f.x,f.y-.018,f.z,f.a+j*PI),K=kit(p,286+j,{frontEdge:-Infinity,H:-1});
    for(let i=0;i<2;i++){
      const u=(j?[13.876,14.726]:[17.814,14.887])[i]*sign,v=j?-5.868:1.429;
      scooter(D,rows[2*j+i],p,K,u,v,[[4,3],[0,2]][j][i]);
      for(const s of [-1,1]){
        K.b(u+s*.378,-.05,v,.039,.006,1.846,paint,marking);
        K.b(u+s*.279,-.05,v+.947,.228,.006,.045,paint,marking);
      }
    }
    const [x,z]=f.at(j?14.301:16.365,j?5.87:1.43);
    start=submit(w,batches,start,K,x,f.y+.51,z,j?1.72:2.48);
  }
  return start;
}
function submit(w,batches,start,kit,x,y,z,r){
  for(const {mesh,near,rows} of kit.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y,z,r,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}
const views={
  row:[8.281,4.46,2.21,55,2,91,'Lane from number 26'],
  base:[-8.12,4.99,2.17,-52,14,87,'From the bakery'],
  tea:[-11.1,1.978,1.381,-104,16,75,'Facing the rice merchant'],
  door:[2.53,4.16,1.65,17,13,78,'From the road'],
  front:[2.53,-1.86,1.54,154,13,77,'From under the canopy'],
  cross:[-.536,6.398,1.764,-7,21,76,'Cross the lane'],
  lid:[-.226,2.342,1.145,39,41,55,'Foundry stamp'],
  twin:[3.829,2.81,1.491,-25,38,59,'Telecom lids'],
  grate:[.774,1.27,.866,16,32,59,'Grate and tiles'],
  seam:[-.603,3.341,.947,67,28,61,'Paving joints'],
  pole:[-1.822,2.867,1.398,39,28,69,'Utility pole'],
  sill:[3.68,1.567,.697,42,19,66,'Shop sill'],
  numeral:[8.652,3.844,2.121,88,32,72,'Street paint'],
  sky:[.7,3.948,8.98,62,67,80,'Street section'],
  mouth:[12.356,3.58,1.92,91,9,79,'Approach from the junction'],
  bays:[12.996,3.444,1.368,-141,11,77,'Courier parking'],
  garage:[13.859,3.725,1.779,-44,11,78,'The garage end'],
  gate:[-1.67,-15.713,1.579,-99,-1,84,'Receiving alley'],
  pipes:[3.61,-15.55,1.5,84,1,74,'Service pipes'],
  hatch:[-4.9,-15.53,1.5,-83,-4,75,'Inspection doors'],
  vent:[-2.62,-15.34,1.503,71,0,74,'High grille'],
  service:[-8.55,-15.63,1.49,-92,17,83,'Service passage'],
  paving:[-.927,-15.69,.742,-114,32,72,'Service paving'],
  drain:[1.308,-15.982,.82,-149,29,68,'Receiving channel'],
  landing:[7.849,1.998,1.175,29,22,70,'Residential landing'],
  courier:[10.44,3.616,.734,90,3,73,'Ground drone'],
  section:[-5.686,3.87,7.688,-65,58,79,'Parking apron'],
  dial:[-1.22,-15.511,1.48,-13,-1,86,'Pressure gauges']
};
export function camelliaWay(w,batches,start){
  const f=w.interiors.find(q=>q.type==='printshop');
  if(!f||!w.breakfastShop||!w.interiors.some(r=>r.type==='herbalist'))return start;
  const {bikes,back}=survey(w,f);
  if(!bikes||!back)return start;
  const options={frontEdge:-Infinity,H:-1},K=kit(f,284,options),A=kit(f,285,options);
  publicWay(K);aprons(K);alleyWall(A);
  const [x,z]=f.at(-2.84,3.19),[X,Z]=f.at(-1.713,-16.35);
  start=submit(w,batches,start,K,x,f.y,z,17.433);
  start=submit(w,batches,start,A,X,f.y+1.61,Z,9.688);
  start=parking(w.data,bikes,f,batches,w,start);
  for(const [suffix,[u,v,y,yaw,pitch,fov,label]] of Object.entries(views)){
    const key='camway'+suffix,[x,z]=f.at(u,v);
    const view=w.shotsExtra[key]={x,y:f.y+y,z,dist:0,yaw:yaw+f.a*180/PI,pitch,fov,mood:'day',indoor:v<-.79&&v>-14.9};
    w.walkSpots.push(view);
    f.looks.push({key,id:key,label});
  }
  return start;
}
