// Compare both orders. Replay mesh selection *before* merging draw spans.
// Run after all four B13 profile windows. Does not touch any trial page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkProfiles} from './park-profile-check.mjs';
import {collect} from './park-tower-stage.mjs';
import {drawRanges,markRanges} from '../../src/draw-ranges.js';
const dir=process.argv[2]||'/tmp/astra-b13/tower';
process.env.ROOT=dir+'/proposal/capital';
const {load}=await import('./load.mjs');
const {submissions}=await import('./park-occlusion.mjs');
const scene=await load('monument',8),{world:w,MESH:M,VERT,INDEX}=scene;
function predict(view){
 const {C}=submissions(scene,view);
 const draws=drawRanges(w,M,VERT,INDEX,true);
 markRanges(draws,...C.eye,C.reach);
 function score(trial){
  let calls=0,triangles=0,last,next;
  const put=(k,i,n)=>{
   if(k!==last||i!==next)calls++;
   triangles+=M[k].count/3*n;
   last=k;next=i+n;
  };
  for(const d of draws){
   if(!/^mtinside[012]$/.test(d.mesh)||!d.count||d.mover||d.live!==undefined||d.r&&!C.visible(d))continue;
   if(trial)collect(w.data,d.first,d.count,...C.eye,C.pixels,(far,i,n)=>put(d.mesh+(far?'Distant':''),i,n));
   else put(d.mesh,d.first,d.count);
  }
  return {calls,triangles};
 }
 const a=score(false),b=score(true);
 return {calls:b.calls-a.calls,triangles:b.triangles-a.triangles};
}
const eyes=['fountain','pondfront'],expected=Object.fromEntries(eyes.map(k=>[k,predict(k)]));
console.error('Expected',expected);
const results={};
for(const order of [1,2]){
 const A=checkProfiles(dir,'ordinary','runA'+order);
 const trial=Object.fromEntries(eyes.map(k=>[k,{control:A[k],expected:expected[k],
  referenceRows:JSON.parse(readFileSync(dir+'/runA'+order+'/'+k+'.profile.json')).passes.rows}]));
 const B=checkProfiles(dir,'ordinary','runB'+order,trial);
 for(const k of eyes){
  const summary=q=>({span:q.gpu.ms.span,frame:q.cpuMs.interval,triangles:q.groups.solids.active.triangles.median,
   calls:q.groups.solids.active.calls.median,shadowFrames:q.refresh.with?.frames,pose:q.pose});
  const first=summary(A[k]),second=summary(B[k]);
  const r=results[k]??={expected:expected[k],pairs:[]};
  assert.deepEqual(first.pose,r.pairs[0]?.control.pose??first.pose);
  r.pairs.push({order:order===1?'AB':'BA',control:first,trial:second,saved:first.span.mean-second.span.mean});
 }
}
for(const row of Object.values(results))row.repeatable=row.pairs.every(p=>p.saved>=1);
console.log(JSON.stringify(results,null,2));
