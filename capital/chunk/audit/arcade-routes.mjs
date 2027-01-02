// From capital/, run node chunk/audit/arcade-routes.mjs.
// Fixed market itinerary. The umbrella to the east of the noodle stand
// requires a slight dogleg before taking a loaded trolley up the side lane.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';

const scene=await load('under',8);
const {world:w,W,MESH,cameraCollision}=scene,move=cameraCollision(W);
const kitchen=w.interiors.find(f=>f.type==='noodles');
const arcade=w.interiors.find(f=>f.keys.includes('cranes'));
assert(kitchen&&arcade,'Both Under City addresses must be present');
assert.equal(arcade.property.use,'Workshop');
for(const role of ['parts counter','claw cabinet','capsule refill','service entry','refill totes',
  'parcel store','component stock','gantry test','electrical test','cabinet electronics']){
  assert(arcade.property.fixtures.some(m=>m.role===role),role+' is missing');
}
const local=([x,z])=>arcade.local(x,z);
const street=[[28.34,5431.1],[33.246,5431.1],[33.246,5433.401],[33.643,5435.45],[33.86,5445.62]].map(local);
const distance=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]));
const positions=route=>route.map(([u,v])=>{
  const [x,z]=arcade.at(u,v);
  return [x,W.floor(x,z,arcade.y+.15)+1.65,z];
});
function test(label,start,route,base){
  const path=[...start,...street,...route],points=positions(path);
  const {offset,turnHeight}=roundTrip(scene,arcade,path,base);
  assert(Math.abs(turnHeight-arcade.y)<.06,'Workshop floor mismatch');
  let prev=points[0],max=0,length=0;
  for(const [i,target] of points.slice(1).concat(points.slice(0,-1).reverse()).entries()){
    const origin=prev,run=distance(origin,target),steps=Math.ceil(run/.061);
    if(i<points.length-1)length+=run;
    for(let k=1;k<=steps;k++){
      const desired=origin.map((v,j)=>v+(target[j]-v)*k/steps);
      prev=move(prev,desired);
      max=Math.max(max,distance(prev,desired));
    }
  }
  assert(max<.06,label+' camera moved '+max+' m');
  console.log(label,length.toFixed(2)+' m one way, return offset '+offset.toFixed(3)+' m, camera '+max.toFixed(3)+' m');
}
for(const role of ['charge','locker']){
  const pad=w.infrastructure.find(p=>p.role===role&&kitchen.property.services.includes(p.id));
  assert(pad,role+' pad missing');
  test(role,[[pad.x,pad.z],[28.34,pad.z]].map(local),role==='locker'?arcade.alternate:arcade.route,pad.y);
}
test('kitchen to workshop',kitchen.route.slice().reverse().map(pt=>local(kitchen.at(...pt))),arcade.alternate,kitchen.y);
for(const key of [...arcade.keys,...arcade.looks.map(v=>v.key)]){
  const {x,y,z}=w.shotsExtra[key],p=[x,y,z];
  assert(distance(move(p,p),p)<.025,key+' is blocked');
}
const draws=w.draws.filter(d=>d.tenant&&d.x===arcade.x&&d.z===arcade.z);
console.log(draws.length,'room batches,',draws.reduce((n,d)=>n+d.count,0),'instances,',
  draws.reduce((n,d)=>n+d.count*MESH[d.mesh].count/3,0),'triangles');
