// B24. B23's pass timer and high-resolution frame sampler on a separate
// diagnostic build only. Keep the exact requested, stationary camera.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {sampleFleet} from './fleet-gpu-sample.mjs';
import {gpuTime,percentile} from './fleet-gpu-stats.mjs';
import {ids,save,replaceOnce} from './idle-city-base.mjs';
import {gpuPeaks} from './idle-all-stage.mjs';
export const timer=replaceOnce(replaceOnce(sampleFleet.toString(),
 'cargo?[false]:[false,true]','[false]'),'await wait(2200)','await wait(4600)');
const range=a=>Math.max(...a)-Math.min(...a);
function stats(blocks,gpu){
 const all=blocks.flatMap(b=>b.rows),ms=blocks.reduce((s,b)=>s+b.duration,0),gaps=[];
 for(const b of blocks)for(let j=1;j<b.rows.length;j++)gaps.push(+(b.rows[j].submit-b.rows[j-1].submit).toFixed(5));
 const duration=all.map(r=>r.gpuTime);
 return {n:all.length,ms,rate:1000*all.length/ms,late:gaps.filter(v=>v>16.7).length,over25:gaps.filter(v=>v>25).length,
   interval:percentile(gaps),p95:percentile(gaps,.95),calibration:percentile(blocks.flatMap(b=>b.calibration)),
   calls:percentile(all.map(r=>r.calls)),triangles:percentile(all.map(r=>r.triangles)),
   ...(gpu?{gpu:percentile(duration),gpu95:percentile(duration,.95)}:{})};
}
export function summarize(raw){
 const {biome,view,blocks,gpu,patterns}=raw;
 assert.equal(raw.version,23);assert.equal(gpuPeaks[biome],view);assert.equal(raw.cargo,false);
 assert.equal(typeof gpu,'boolean');assert.equal(blocks.length,8);
 assert.deepEqual(blocks.map(b=>b.on),[false,true,true,false,true,false,false,true]);
 let sequence=0;
 const first=blocks[0].rows[0].eye;
 for(const b of blocks){
   assert.equal(b.flight,false);assert(b.duration>=4580&&b.rows.length>=30);
   assert(b.calibration.length===3&&b.calibration.every(v=>v>0));
   for(const [i,r] of b.rows.entries()){
     assert.equal(r.i,sequence++);assert(r.calls>0&&r.triangles>0);
     assert(r.submit>=b.start&&r.submit<=b.start+b.duration+.001);
     assert(!i||r.submit>b.rows[i-1].submit&&r.raf>b.rows[i-1].raf);
     assert(Math.hypot(...r.eye.map((v,j)=>v-first[j]))<.001,'Camera moved');
     const labels=patterns[r.pattern];
     assert(labels.length<=48&&labels[0]==='shade1'&&labels.at(-1)==='film');
     for(const k of ['solids','velocity','gaps','gapsoft','mist','light','lens','temporal','down','up'])assert(labels.includes(k),k);
     if(gpu)r.gpuTime=gpuTime(labels,r.ns).total;
   }
 }
 const legs=blocks.map(b=>({on:b.on,...stats([b],gpu)}));
 const off=stats(blocks.filter(b=>!b.on),gpu),on=stats(blocks.filter(b=>b.on),gpu);
 const delta={};
 for(const k of ['rate','late','interval','p95','calibration',...(gpu?['gpu','gpu95']:[])]){
   const a=legs.filter(v=>!v.on).map(v=>v[k]),b=legs.filter(v=>v.on).map(v=>v[k]);
   const diff=(x,y)=>k==='rate'?y-x:x-y,pairs=a.map((x,i)=>diff(x,b[i]));
   const gain=diff(off[k],on[k])/(k==='late'?4:1),spread=Math.max(range(a),range(b),range(pairs));
   delta[k]={gain,spread,pairs,aboveSpread:gain>spread};
 }
 return {biome,view,eye:first,gpu,off,on,legs,delta};
}
export async function liveGPU({ev,out,biome,meta}){
 const view=gpuPeaks[biome],options={biome,view,cargo:false,kinds:ids};
 const raw=await ev('('+timer+')('+JSON.stringify(options)+')');
 save(join(out,'idle-gpu-frames.json'),raw??null);
 assert(raw?.blocks,String(raw).slice(0,650));
 const result=summarize(raw);
 assert.equal(result.biome,biome);assert.equal(result.view,view);
 assert(Math.hypot(...result.eye.map((x,i)=>x-meta.eye[i]))<.001);
 save(join(out,'idle-gpu.json'),result);
 console.log(biome,view,meta.hour,JSON.stringify(result.off),'to',JSON.stringify(result.on),'GPU gain/spread',result.delta.gpu);
}
