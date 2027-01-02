// Survey the same building archetype across map seeds. Absence is allowed
// where a safe plot is unavailable. A placed example must be accessible.
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';
import assert from 'node:assert/strict';
const seeds=process.argv.slice(2).map(Number);
if(!seeds.length)seeds.push(8,7,21,44);
const reference=new Set([8,7,21,44]);
let fitted=0,failed=0,visits=0;
for(const seed of seeds){
  const scene=await load('city',seed),{world:w,W}=scene;
  const f=w.interiors.find(r=>r.type==='laundry');
  if(!f){
    console.log(seed,'No eligible parcel');
    if(reference.has(seed))failed++;
    continue;
  }
  fitted++;
  const move=scene.cameraCollision(W);
  const check=(name,test)=>{try{test();}catch(e){failed++;console.error(seed,f.lot/12,name,e.message)}};
  for(const key of [...f.keys,...f.looks.map(o=>o.key),...f.apartmentTours.map(o=>o.key)]){
    check(key,()=>{
      const {x,y,z}=w.shotsExtra[key],at=[x,y,z],dist=Math.hypot(...move(at,at).map((v,i)=>v-at[i]));
      assert(dist<.025,'Correction '+dist.toFixed(3));
    });
  }
  function body(name,route,height){
    check(name,()=>{
      const {turnHeight}=roundTrip(scene,f,route);
      assert(Math.abs(turnHeight-f.y-height)<.24,'wrong landing');
      visits++;
    });
  }
  body('Wash aisle',f.route,0);
  const receipt=f.property.fixtures.find(m=>m.role==='garment collection');
  const [x]=f.local(receipt.x,receipt.z);
  body('Claim and return',[[x,6.415],[x,4.68],[-4.083,4.68]],0);
  body('Rear delivery',[[0,-12.266],[0,-9.761],[0,-6.45],[3.45,-6.45]],0);
  for(const tour of f.apartmentTours){
    const end=tour.route.at(-1);
    body(tour.title,[...tour.route,[end[0],-8.52]],end[2]);
  }
  console.log(seed,f.lot/12,'width',Number((f.plotHalf*2).toFixed(3)),'home distance',Math.round(f.metres));
}
console.log({maps:seeds.length,fitted,visits,failed});
process.exitCode=failed?1:0;
