// T-065. Resolve every target *before* running either installer. Search
// by shape and all twelve packed attributes. The original runtime guard
// must still match every row after the browser inserts the parked vehicles.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {ready,json,save} from './school-court-base.mjs';
import {source,corner,home} from './city-join-stage.mjs';
ready();
const indexFile='src/chunk/passage-city.json',manifest=json(join(source,indexFile));
process.env.ROOT=corner;
const {load}=await import('./load.mjs');
const {world:w}=await load('city',8),limit=w.junction63.first;
assert.equal(limit,522979);
const rows=w.draws.filter(d=>d.first<limit);
assert.equal(rows.length,8054);
const targets=new Map(),moved=new Map();
function key(m,a){return m+'|'+Array.from(a,Math.fround).join('|')}
for(const [i,m,r] of manifest.targets){
 const signature=key(m,r);
 assert(!targets.has(signature),'Non-unique record '+i);
 targets.set(signature,i);
}
for(const d of rows){
 if(!['box','leaf','pine','turfBlades','strapLeaf','rootBed','pitLip','pitSoil','floret'].includes(d.mesh))continue;
 for(let i=d.first;i<d.first+d.count;i++){
   const o=i*12,x=w.data[o],z=w.data[o+2];
   if(x< -670||x> -172||z<5790||z>6008)continue;
   const id=targets.get(key(d.mesh,w.data.subarray(o,o+12)));
   if(id==null)continue;
   assert(!moved.has(id),'Duplicate address '+id);
   moved.set(id,i);
 }
}
const missing=manifest.targets.filter(([i])=>!moved.has(i));
assert.equal(missing.length,0,'No geometry match '+JSON.stringify(missing.slice(0,3)));
const counts={};
for(const [k,v] of moved)counts[v-k]=(counts[v-k]||0)+1;
assert.equal(moved.size,460);assert.equal(counts[0],22);assert.equal(counts[-14],438);
const off=i=>{assert(moved.has(i));return moved.get(i)};
const diff=limit-manifest.expected.copies;
assert.equal(diff,-96);
manifest.expected.copies=limit;manifest.expected.draws=rows.length;
manifest.targets=manifest.targets.map(([i,m,r])=>[off(i),m,r]);
manifest.remove=manifest.remove.map(off);
for(const t of manifest.modify)t.i=off(t.i);
for(const t of manifest.newDraws)t.first+=diff;
assert.equal(manifest.newDraws[0].first,limit);
console.log('Record offsets verified',counts,'appended range offset',diff);
save(join(home,'passage-joined.json'),manifest);
save(join(home,'address.json'),{counts,diff,limit,draws:rows.length,ids:Object.fromEntries(moved)});
