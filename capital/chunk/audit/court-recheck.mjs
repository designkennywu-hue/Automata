// Run from capital after court-payload --build and court-journey packed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const load=p=>JSON.parse(readFileSync(p,'utf8'));
const root='/tmp/astra-b13/court/';
const base=load('chunk/shots/city/B10-street/before.json'),old=load('chunk/shots/city/B10-street/after.json');
const now=load(root+'journey.json'),data=load(root+'measurement.json');
for(const s of [base,old]){
  for(const k of ['eyes','clearance','roof','journeys'])assert.deepEqual(now[k],s[k],k);
  assert.deepEqual(now.costs.map(c=>c.view),s.costs.map(c=>c.view));
}
assert.equal(now.clearance,2058);assert.equal(now.roof,289);
assert.equal(Object.keys(now.journeys).length,11);assert.equal(Object.keys(now.eyes).length,64);
assert.equal(data.lamps.length,2);
const views=now.costs.map(({view,triangles,calls},i)=>{
  const prior=old.costs[i],bare=base.costs[i];
  return {view,triangles,calls,extra:calls-bare.calls,was:prior.calls-bare.calls,triangleDelta:triangles-prior.triangles};
});
const main=views.filter(v=>['courtTurn-day','courtTurn-night','surface10-day','surface10-night'].includes(v.view));
assert.equal(main.length,4);
for(const v of main)assert(v.extra<=20&&v.extra<v.was,JSON.stringify(v));
assert(data.pages.after<data.pages.before);
const report={eyes:Object.keys(now.eyes).length,paths:Object.keys(now.journeys).length,main,
  bufferChange:now.stats.bufferBytes-old.stats.bufferBytes,
  pageChange:data.pages.after-data.pages.before,largestIncrease:Math.max(...views.map(v=>v.extra)),views};
console.log(JSON.stringify(report,null,2));
