// Compare against both previous private releases. Run only after all scans.
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='/tmp/astra-b21/diner',base='/tmp/astra-b20/kit';
const json=f=>JSON.parse(readFileSync(f)),load=(root,f)=>json(root+'/qa/'+f+'.json');
const a=load(base,'after/qa'),b=load(dir,'after/qa'),kit=json(dir+'/kit.json');
for(const k of Object.keys(a))if(!['copies','draws','triangles','lightSlots','lamps'].includes(k))
 assert.deepEqual(b[k],a[k],k);
for(const k of ['after/state','after/slots'])assert.deepEqual(load(dir,k),load(base,k),k);
assert.equal(b.lightSlots-a.lightSlots,4);
assert.equal(b.lamps.length,20);
assert.equal(b.copies-a.copies,99);
assert.equal(b.draws-a.draws,3);
assert.equal(b.triangles-a.triangles,92*12+7*56);
const result=load(dir,'results'),old=load(base,'results');
for(const k of ['template','full','trims'])assert.deepEqual(result[k],old[k],k);
for(const k of ['trips','sweeps','columns','maxEnd','maxReturn'])assert.deepEqual(result.cargo[k],old.cargo[k]);
assert(Object.values(result.inherited).every(Boolean));
assert.equal(result.cargo.trips,32);
for(const rays of load(dir,'after/replay'))assert(!rays.ghosts.length&&!rays.holes.length);
const page=dir+'/after/city.html',src=dir+'/after/capital/src/chunk/';
for(const file of ['finish-look.js','passage-city-install.mjs','passage-city.json'])
 assert(statSync(page).mtimeMs>=statSync(src+file).mtimeMs);
const e=json(src+'passage-city.json');
assert.equal(e.append.filter((x,j)=>j%12===7&&x===8197&&e.append[j+4]>=0).length,0);
assert.equal(kit.finish.length,32);
assert.equal(kit.details.issues.length,0);
const report={trips:result.cargo,lamps:b.lamps,leases:[b.leases,b.currentLeases],band:b.band,compared:[a.draws,b.draws],
 estimates:[kit.old,kit.next],calls:{}};
for(const mood of ['day','night'])for(const k of ['drumLane','drumCourt','dinerCounter','dinerCourt','dinerLane','drumGarden']){
 const name=k+'-'+mood,path=folder=>'chunk/shots/city/'+folder+'/'+name+'.timing.json';
 const control=json(path('timeKit19-before')),last=json(path('timeKit20-after'));
 assert.equal(control.view,name);assert.equal(last.view,name);
 const row=report.calls[name]={base:control.medianCalls,b20:last.medianCalls};
 if(process.argv.includes('--live')){
  const trial=json(path('timeKit21-after'));
  assert.equal(trial.view,name);assert.equal(trial.frames,120);
  assert(!trial.errors&&!trial.error);
  assert.equal(trial.resolution.join('x'),'1920x1080');
  row.current=trial.medianCalls;row.increase=row.current-row.base;
  assert(row.increase<=60,name);
 }
}
writeFileSync(dir+'/checks.json',JSON.stringify(report,null,2)+'\n');
console.log('B21 matched B20 leases, doors, links, camera clearance, scans and trips. Both local line sets clear.',report.leases,result.cargo.trips);
