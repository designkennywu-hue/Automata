// T-067. Read only review captures. With --save replace the evidence section
// of the proposal after validating both methods, all lenses and all timers.
import assert from 'node:assert/strict';
import {existsSync,writeFileSync} from 'node:fs';
import {ids,src,json,read,hold} from './idle-city-base.mjs';
import {names} from './idle-rest-live.mjs';
import {summarizeRest} from './idle-rest-time.mjs';

const pair=(a,b)=>[a,b].map(n=>n.toLocaleString('en-US')).join(' → ');
const file=src+'/research/idle-rest.md',heading='## Recorded results';
const costs=[],cpu=[],save=process.argv.includes('--save');
if(save)hold();
const archive={city:src+'/chunk/shots/city/idleCity21-trial/idle-city.json',
 wall:'/tmp/astra-b20/idle/trial/live/idle-fleet.json'};
for(const biome of ['city','wall'])for(const method of ['rest','guard']){
 const path=src+'/chunk/shots/'+biome+'/idleRest22-'+method+'/';
 const available=existsSync(path+'idle-rest.json');
 let capture=available?json(path+'idle-rest.json'):null;
 if(!available&&method==='guard')capture=json(archive[biome]);
 if(capture){
   assert(capture.pass&&capture.start.models===680&&capture.stop.allRetired===12);
   if(available){assert.equal(capture.biome,biome);assert.equal(capture.method,method)}
   assert.deepEqual(capture.start.kinds,ids);assert.deepEqual(capture.stop.errors,[]);
   for(const id of ids){
     const row=capture.vehicles[id];assert(row.accepted.eye&&row.accepted.near);
     for(const p of ['eye','near','motion'])assert(row.cached.body[p].triangles>0);
     if(['rover','dash'].includes(id))assert.equal(row.loose.length,5);
   }
   const damaged=capture.impact.damage;
   assert(damaged.scraps.length&&damaged.parts.length&&damaged.gone.length&&capture.repair);
   const shots=!available&&biome==='wall'?{scout:capture.shots}:capture.shots;
   for(const name of names(biome))for(const phase of ['parked','scout','retired']){
     if(!shots[phase]){assert(!available&&biome==='wall');continue}
     const r=shots[phase][name],n=phase==='parked'?680:phase==='scout'?641:0;
     assert.equal(r.eligibleRows,n);assert.deepEqual(r.inner,[1920,1080]);
     if(phase==='scout')assert(r.altitudeGain>.25);
     for(const frame of [r.fresh,r.cached]){
       for(const pass of ['eye','near','far','bounce','motion']){
         const expected=frame.without[pass].calls>0?n:0;
         const triangles=expected===680?871299:expected===641?859631:0;
         assert.deepEqual(frame.saved[pass],{calls:expected,triangles});
         for(const k of ['calls','triangles'])assert.equal(frame.without[pass][k]-frame.with[pass][k],frame.saved[pass][k]);
       }
     }
     const sum=(a,k)=>a.eye[k]+a.near[k];
     const vals=key=>pair(sum(r.cached.without,key),sum(r.cached.with,key));
     costs.push([method+(available?'':' B21'),name,phase,vals('calls'),vals('triangles')]);
   }
 }
 for(const leg of ['standing','flight']){
   if(!existsSync(path+leg+'-frames.json'))continue;
   const data=json(path+leg+'-frames.json');
   assert.equal(data.biome,biome);assert.equal(data.method,method);assert.equal(data.moving,leg==='flight');
   const stats=summarizeRest(data);
   assert.deepEqual(stats,json(path+leg+'.json'));
   for(const [k,v] of Object.entries(stats.views)){
     const ms=n=>n.toFixed(2),timed=p=>ms(v.off[p])+' → '+ms(v.on[p]);
     cpu.push([method,k==='flight'?biome+' flight':k,pair(v.off.n,v.on.n),timed('median'),timed('p95'),ms(v.gain),ms(v.spread)]);
   }
 }
}
const table=rows=>rows.map(r=>'| '+r.join(' | ')+' |').join('\n');
const report=[
 heading,'','Matched eye and near shadow passes, off → on. Scout is airborne. Retired means the pilot has exited after all twelve launches. Each pair holds camera, state and time fixed. Separate trials can have different traffic.',
 '','| Method | Camera | Phase | Calls | Triangles |','|---|---|---|---:|---:|',table(costs),'',
 'Headless main-thread milliseconds, off → on. Gain is the pooled median reduction. Spread is the largest range of off medians, on medians or paired reductions. Treat gains within that span as inconclusive.',
 '','| Method | Lens | Frames | Median | p95 | Gain | Spread |','|---|---|---:|---:|---:|---:|---:|',table(cpu),''
].join('\n');
console.log(report);
if(save){
 assert.equal(costs.length,24,'Both methods, both places, all three phases required');
 assert.equal(cpu.length,12,'Standing and flight runs required');
 const doc=read(file);assert.equal(doc.split(heading).length,2);
 writeFileSync(file,doc.split(heading)[0]+report);
}
