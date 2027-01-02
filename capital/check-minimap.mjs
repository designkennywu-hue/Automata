import assert from 'node:assert/strict';
import {buildSquare} from './src/square.js';
import {mapIndex} from './src/minimap.js';

const {plan}=buildSquare();
const map=mapIndex(plan);
const at=(x,y,z)=>map.locate({x,y,z});
const below=at(526,-317,5251), upper=at(526,-309,5251);
assert.equal(below.name,'Underpass');
assert.equal(upper.name,'Highway');
assert(Math.abs(below.above-upper.deck.h)<.05);
assert.equal(at(-3457,-310,1810).layer.id,'cave');
assert.equal(at(-3457,100,1810).layer.id,'surface');
assert.equal(at(-430,-20,6500).name,'Underpass');
assert.equal(at(-430,2,6500).name,'Bridge');
assert.equal(at(0,3,4320).name,'Red Road');
assert(at(0,-290,4320).underCanal);
assert(!at(0,3,4320).underCanal);
let checked=0;
for(const route of [...plan.map.lines,...plan.outer.caveLines]){
  if(!route.heights||route.rail)continue;
  for(let i=1;i<route.p.length;i+=11){
    const [x,z]=route.p[i], h=route.heights[i];
    const q=at(x,h+1,z);
    if(q.underground!==plan.outer.caveLines.includes(route))continue;
    assert(q.deck && q.deck.h>=h-.01,'Missing deck at '+[x,h,z]);
    checked++;
  }
}
console.log('Passed layer, underpass, bridge and canal checks and',checked,'deck samples');
