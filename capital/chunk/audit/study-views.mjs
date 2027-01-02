// Small comparable subset of the static eye pass. Use with ROOT pointing
// at the frozen source of each build. Study eyes must be named, no fallback.
import {load} from './load.mjs';
import {profile} from './view-cost.mjs';
import assert from 'node:assert/strict';
const [name,...keys]=process.argv.slice(2);
assert(keys.length);
const world=await load(name,8),shots={},costs=[];
for(const k of keys){
  const cam=world.world.shotsExtra[k];
  assert(cam,'Missing view '+k);
  shots[k]=cam;
}
const {bufferBytes}=profile(world,name,{breakdown({view,triangles,calls}){
  if(keys.includes(view))costs.push({view,triangles,calls});
}});
assert.equal(costs.length,keys.length);
console.log(JSON.stringify({shots,costs,bufferBytes},null,2));
