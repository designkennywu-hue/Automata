// Read the staged results without invoking the generator or writing to its trial.
import assert from 'node:assert/strict';
import {readFileSync,statSync,writeFileSync} from 'node:fs';
const json=p=>JSON.parse(readFileSync(p));
const last=process.env.LANTERN_REPAIR==='2',revised=last||process.env.LANTERN_REPAIR==='1';
const roots=json(last?'/tmp/astra-b20/lantern/paths.json':'/tmp/astra-b19/'+(revised?'relight':'lantern')+'/paths.json');
const extra=roots.extra??{draws:0,triangles:0};
if(revised)assert.deepEqual(extra,{draws:1,triangles:46});
const a=k=>json(roots.before.folder+'/'+k+'.json'),b=k=>json(roots.after.folder+'/'+k+'.json');
const summary=json(roots.version+'/comparison.json');
const left=a('profile'),right=b('profile'),checks=b('checks'),trips=b('routes');
assert.equal(left.prefix.end,522979);assert.deepEqual(left.prefix,right.prefix);
assert.deepEqual(right.modified,[0,3,4,23,27,28]);
for(const n of ['before','after']){
 const r=roots[n],build=statSync(r.pages+'/city.html');
 assert(build.mtimeMs>=statSync(r.root+'/src/chunk/junction63.json').mtimeMs);
 assert(build.size>20_000_000);
}
assert.equal(left.ui.indices.junctionStart,5);assert.deepEqual(left.ui,right.ui);
assert.equal(right.ui.buttons,159);
assert.deepEqual(checks.errors,[]);assert.deepEqual(trips.errors,[]);
const all={...trips.routes,...trips.more};
assert.equal(Object.keys(all).length,52);
const added=b('visits').trials;
assert.equal(Object.keys(added).length,6);
const gap=Math.max(...[...Object.values(all),...Object.values(added)].map(r=>r.offset));
assert(gap<.32);
assert.equal(Object.keys(checks.motion).length,12);
assert(Object.values(checks.motion).every(x=>x.ok));
for(const k of ['loose','clash'])assert.deepEqual(b('joins')[k],[]);
for(const k of ['overlap','repeat'])assert.deepEqual(summary[k].before,summary[k].after);
for(const k of ['solid','focus','shop']){
 const after=b(k),before=a(k);
 for(const field of ['H','G','sunk','lost','through'])assert(after[field]<=before[field]);
 assert.equal(after.n,3000);
}
let rays=0;
for(const [k,r] of Object.entries(left.rays)){
 assert.deepEqual(r.tally,right.rays[k].tally);assert.equal(r.count,169);
 rays+=r.count;
}
assert.equal(rays,1014);
const old=a('model').views,next=b('model').views;
for(const key of ['junction','junctionTurn','lanternLanding','cycleRepair','paperArcade'])for(const hour of ['day','night']){
 const k=key+'-'+hour;
 assert.deepEqual(old[k],next[k]);assert.equal(next[k].mood,hour);
 if(key.startsWith('junction')){
   assert.equal(right.costs[k].calls-left.costs[k].calls,4+extra.draws);
   assert.equal(right.costs[k].triangles-left.costs[k].triangles,34420+extra.triangles);
 }
}
console.log('Verified',roots.version,'10 poses, 58 routes, 12 launches,',rays,'target rays. Maximum stop offset',gap);
const recap={prefix:right.prefix,modified:right.modified,ui:right.ui,added,prior:all,launch:checks.motion,
  holdRays:right.rays,scans:summary};
writeFileSync(revised?roots.version+'/junction-check.json':'/tmp/astra-b19/junction-check.json',JSON.stringify(recap,null,2)+'\n');
