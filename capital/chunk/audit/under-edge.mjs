// From capital/ run node chunk/audit/under-edge.mjs.
// Physical visits only. An empty return space does not simulate a repair.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';

const scene=await load('under',8);
const {world:w,W,MESH,cameraCollision}=scene,move=cameraCollision(W);
const shop=w.interiors.find(s=>s.type==='kitchenware');
const arcade=w.interiors.find(s=>s.keys.includes('cranes'));
const kitchen=w.interiors.find(s=>s.type==='noodles');
assert(shop&&arcade&&kitchen,'Missing market address');
for(const role of ['pot return','service entrance','order till','steamer stand','tableware rack',
  'handle press','test basin','boxed sets','parts bins']){
  assert(shop.property.fixtures.some(m=>m.role===role),role+' is missing');
}
const handover=kitchen.property.fixtures.find(m=>m.role==='cookware return');
assert(handover,'Cookware return missing on rear lane');
const local=p=>shop.local(...p);
const depart=f=>f.route.slice().reverse().map(p=>local(f.at(...p)));
const distance=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]));
function test(label,route,base){
  const {offset,turnHeight}=roundTrip(scene,shop,route,base);
  assert(Math.abs(turnHeight-shop.y)<.06,label+' rear floor mismatch');
  const points=route.map(p=>{
    const [x,z]=shop.at(...p);
    return [x,W.floor(x,z,shop.y+.15)+1.65,z];
  });
  let prev=points[0],length=0,max=0;
  for(const [i,target] of points.slice(1).concat(points.slice(0,-1).reverse()).entries()){
    const origin=prev,run=distance(origin,target),steps=Math.ceil(run/.06);
    if(i<points.length-1)length+=run;
    for(let k=1;k<=steps;k++){
      const desired=origin.map((v,j)=>v+(target[j]-v)*k/steps);
      prev=move(prev,desired);max=Math.max(max,distance(prev,desired));
    }
  }
  assert(max<.06,label+' eye correction '+max+' m');
  console.log(label,length.toFixed(2)+' m one way, return offset '+offset.toFixed(3)+' m, eye '+max.toFixed(3)+' m');
}
const corner=local([33.86,5445.62]);
const street=[[28.34,5431.1],[33.246,5431.1],[33.246,5433.401],[33.643,5435.45]].map(local);
const publicDoor=[corner,local([22.6,5445.62]),...shop.route];
const bench=[local([28.08,5445.62]),local([28.08,5448.51]),...shop.alternate.slice(2)];
test('Shop front to stock',shop.route,shop.y);
test('Shop front to press',shop.alternate,shop.y);
test('Arcade to stock',[...depart(arcade),...publicDoor],arcade.y);
test('Arcade to press',[...depart(arcade),corner,...bench],arcade.y);
test('Kitchen to stock',[...depart(kitchen),...street,...publicDoor],kitchen.y);
test('Return bench to press',[local([handover.x,5442.75]),...bench],34);
for(const key of [...shop.keys,...shop.looks.map(v=>v.key)]){
  const {x,y,z}=w.shotsExtra[key],p=[x,y,z];
  assert(distance(move(p,p),p)<.025,key+' eye blocked');
}
const end=shop.at(...shop.route.at(-1)),stock=w.shotsExtra.cookware;
assert(distance(end,[stock.x,stock.z])<.01,'Stock view moved away from the arrival spot');
const draws=w.draws.filter(d=>d.tenant&&(
  d.x===shop.x&&d.z===shop.z||d.x===kitchen.x&&d.z===kitchen.z+3.6));
console.log(draws.length,'batches,',draws.reduce((n,d)=>n+d.count,0),'instances,',
  draws.reduce((n,d)=>n+d.count*MESH[d.mesh].count/3,0),'triangles');
