// B24. Read-only by default. --offline checks the private CPU records.
// --pairs / --pilot / --gpu check subsets. --save requires all captures.
import assert from 'node:assert/strict';
import {readFileSync,statSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {ids,read,json,src,hold,digest} from './idle-city-base.mjs';
import {root,candidate,before,seeds,peaks,gpuPeaks} from './idle-all-stage.mjs';
import {launch} from './idle-all-pilot.mjs';
import {summarize} from './idle-all-gpu.mjs';
import {patchEngine,originalEngine} from './idle-all-init.mjs';
const flag=s=>process.argv.includes('--'+s);
const body=['pairs','gpu','pilot'].filter(flag);
const required=k=>body.length===0||body.includes(k);
const folder=k=>join(src,'chunk/shots',k,'idleAll24');
const fixed=(x,n=2)=>Number.isFinite(x)?x.toFixed(n):'n/a';
const record=f=>json(join(root,f+'.json'));
const pair=(v,get)=>[get(v.off),get(v.on)].join(' / ');
const stage=record('stage'),inventory=record('survey'),tests=record('controllers');
hold();
assert.equal(digest(before),originalEngine);assert.equal(digest(candidate),stage.builds.plain.engine);
assert.equal(read(candidate),patchEngine(read(before)));
assert.equal(inventory.fallback,23);assert.equal(tests.fallback,23);
for(const [b,v] of Object.entries(peaks)){
 const w=inventory.biomes[b];
 assert.equal(w.peak,v);assert.equal(w.seed,seeds[b]);
 assert.equal(w.owned,632);assert.equal(w.other,62);
 assert.equal(w.pose.dist,0);assert.equal(w.groups.length,12);
}
function inspectPilot(t,live){
 const count=live?680:632;
 assert(t.pass&&t.start.models===count&&t.stop.allRetired===12);
 assert.equal(t.launch,launch[t.biome]);assert.deepEqual(t.stop.errors,[]);
 assert.equal(t.parked.eligibleRows,count);assert(t.flight.altitudeGain>.25);
 const n=t.flight.eligibleRows;
 assert(n>0&&n<count);if(live)assert.equal(n,641);
 const impact=t.impact.damage;
 assert(impact.parts.length&&impact.scraps.length&&impact.gone.length);
 const streams=['near','eye','motion'];
 for(const k of streams)assert(impact.draws[k].triangles>0&&t.repair.fresh.body[k].triangles>0);
 for(const k of ids){
   const r=t.vehicles[k];assert(r.accepted.near&&r.accepted.eye);
   assert(streams.every(p=>r.fresh.body[p].triangles>0));
   if(k==='rover'||k==='dash')assert.equal(r.loose.length,5);
 }
 for(const key of ['parked','flight','retired']){
   const r=t[key],rows=key==='parked'?count:key==='flight'?n:0;
   assert.equal(r.eligibleRows,rows);
   for(const frame of [r.fresh,r.cached]){
     for(const pass of ['near','eye','bounce','far','motion']){
       const target=frame.without[pass].calls>0?rows:0;
       assert.equal(frame.saved[pass].calls,target);
       if(live)assert.equal(frame.saved[pass].triangles,target===680?871299:target===641?859631:0);
       for(const field of ['calls','triangles'])assert.equal(frame.without[pass][field]-frame.with[pass][field],frame.saved[pass][field]);
     }
     if(!rows)assert.deepEqual(frame.without,frame.with);
   }
 }
}
for(const k of Object.keys(launch))inspectPilot(tests.biomes[k],false);
for(const k of ['city','wall']){
 const run=record(k+'-'+launch[k]+'-drive');
 assert(run.result.ok&&run.result.runs.length===12&&run.result.runs.every(t=>t.ok&&t.low===0));
 assert.equal(run.slot,k==='city'?101:13);
}
if(flag('offline')){
 console.log('11/11 inventories, 23 corruptions, 36 controller launches with Scout damage and repair per scene, 24/24 sustained drives in the CPU rehearsal.');
 process.exit(0);
}
function checkJpg(file,expected){
 const buf=readFileSync(file);assert(buf.length>5000&&buf.readUInt16BE(0)===0xffd8,file);
 let i=2;
 while(i<buf.length-10){
   assert.equal(buf[i],255);const code=buf[i+1];
   if([0xc0,0xc1,0xc2].includes(code)){
     assert.deepEqual([buf.readUInt16BE(i+7),buf.readUInt16BE(i+5)],expected,file);
     return;
   }
   assert(code!==0xda&&code!==0xd9);const n=buf.readUInt16BE(i+2);assert(n>=2);i+=n+2;
 }
 throw Error('Missing JPEG frame '+file);
}
const report=['## Recorded results',''];
if(required('pairs')){
 report.push('### Daylight pairs','',
  'Each pair gives off / on at 1920 × 1080. Frame intervals and sparse GPU samples are milliseconds. Counts are medians over 120 submissions. The last column measures the instance and lamp buffers in MiB, equal in both copies. These buffers are only part of the graphics allocation.',
  '','| Biome | View | Median | p95 | Sampled GPU p95 | Calls | Triangles | Buffers |','|---|---|---:|---:|---:|---:|---:|---:|');
 for(const [k,view] of Object.entries(peaks)){
   const dir=folder(k),p=json(join(dir,'idle-pair.json')),pose=inventory.biomes[k].pose;
   assert(p.pass&&p.view===view&&p.biome===k);
   assert.deepEqual({...p.off.meta,on:true},p.on.meta);
   for(const [key,on] of [['off',false],['on',true]]){
     const {meta,state,image,timings:t}=p[key];
     assert(meta.count===680&&meta.other===62&&meta.on===on&&!meta.timed&&meta.seed===seeds[k]);
     assert.equal(image,view+'-day-'+key+'.jpg');checkJpg(join(dir,image),[1920,1080]);
     assert.equal(meta.hour,'day');assert.equal(state.hour,'day');assert.deepEqual(state.errs,[]);
     assert.deepEqual(t.resolution,[1920,1080]);assert.equal(t.frames,120);assert(!t.error&&!t.errors&&t.medianMs>0);
     const yaw=pose.yaw*Math.PI/180,pitch=pose.pitch*Math.PI/180;
     const fwd=[-Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
     assert(Math.hypot(...[pose.x,pose.y,pose.z].map((v,j)=>v-state.eye[j]))<.001,k+' eye');
     assert(Math.hypot(...fwd.map((v,j)=>v-state.fwd[j]))<1e-5&&Math.abs(state.fov-pose.fov*Math.PI/180)<1e-5,k+' lens');
   }
   assert.equal(p.callsSaved,p.off.timings.medianCalls-p.on.timings.medianCalls);
   assert.equal(p.trianglesSaved,p.off.timings.medianTriangles-p.on.timings.medianTriangles);
   const sample=name=>pair(p,r=>fixed(r.timings[name])),link=key=>'[day '+key+'](../chunk/shots/'+k+'/B25-parked/'+p[key].image+')';
   const stats=[k,view+' '+link('off')+' '+link('on'),sample('medianMs'),sample('p95Ms'),sample('gpuP95Ms'),
     pair(p,r=>r.timings.medianCalls),pair(p,r=>r.timings.medianTriangles),fixed((p.on.meta.dataBytes+p.on.meta.lightsBytes)/1048576)];
   report.push('| '+stats.join(' | ')+' |');
   if(Math.abs(p.callsSaved-1360)>8||Math.abs(p.trianglesSaved-1742598)>75000)
     console.warn('Inspect drift in independent medians',k,p.callsSaved,p.trianglesSaved);
 }
 report.push('');
}
if(required('pilot')){
 report.push('### Launch and damage','');
 for(const [k,start] of Object.entries(launch)){
   const dir=folder(k),p=json(join(dir,'pilot.json')),m=json(join(dir,'pilot-start.json'));
   assert(p.biome===k&&m.view===start&&m.slot===p.slot&&m.on&&!m.timed);
   inspectPilot(p,true);
   for(const n of [...ids,'impact','repair'])checkJpg(join(dir,'pilot-'+n+'.jpg'),[1920,1080]);
   report.push('- '+k+' · '+start+' at slot '+p.slot+' · 12/12 pilots visible to both depth queries. Hit detached '+p.impact.damage.parts.length+' model rows. Repair and exit passed. The paired draw streams match after all 12.');
 }
 report.push('','The separate play commands check sustained motion, motor sound and footsteps. Their console verdicts must be read separately.','');
}
if(required('gpu')){
 report.push('### Balanced GPU comparison','',
   'Each pair gives off / on. Native lighting is retained for the three timing views. Rate and GPU spread use the widest range across each set of four blocks and the four adjacent paired gains.',
   '','| View | Frames | Submitted/s | Rate gain / spread | Over 16.7 ms | GPU median ms | GPU gain / spread ms | GPU p95 ms |',
   '|---|---:|---:|---:|---:|---:|---:|---:|');
 for(const [k,v] of Object.entries(gpuPeaks)){
   const dir=folder(k),t=summarize(json(join(dir,'idle-gpu-frames.json'))),m=json(join(dir,'gpu-start.json'));
   assert.deepEqual(t,json(join(dir,'idle-gpu.json')));
   assert(t.view===v&&t.biome===k&&m.timed&&m.view===v&&m.on);
   assert(Math.hypot(...t.eye.map((x,j)=>x-m.eye[j]))<.001);
   const gains=name=>t.delta[name]?fixed(t.delta[name].gain)+' / '+fixed(t.delta[name].spread):'n/a';
   report.push('| '+[k+' '+v+' '+m.hour,pair(t,r=>r.n),pair(t,r=>fixed(r.rate)),gains('rate'),pair(t,r=>r.late),pair(t,r=>fixed(r.gpu)),gains('gpu'),pair(t,r=>fixed(r.gpu95))].join(' | ')+' |');
 }
}
console.log(report.join('\n'));
if(flag('save')){
 assert(!body.length,'Only save a complete set');
 const path=src+'/research/idle-all.md',parts=read(path).split(report[0]);
 assert.equal(parts.length,2);writeFileSync(path,parts[0]+report.join('\n')+'\n');
}
