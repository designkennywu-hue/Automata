// Compare headless reference and timestamp probe. Recompute all group means
// from source rows, retaining active and amortized costs separately.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const close=(x,y)=>assert(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<1e-6, x+' != '+y);
const mean=a=>a.reduce((v,w)=>v+w,0)/a.length;
// Independent check against each half-open time interval. No assumption
// that a GPU finishes passes in their encoding order.
function verify(row){
 const {intervalsNs:raw,coverage}=row.gpu;
 assert.deepEqual(raw.map(r=>r[0]),row.marks);
 const edges=[...new Set(raw.flatMap(([,a,b])=>[a,b]))].sort((x,y)=>x-y);
 for(const [,a,b] of raw)assert(Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&b>=a);
 const values=coverage.pass;
 let shared=0,idle=0;
 const single={},total={};
 for(const [i,l] of edges.slice(0,-1).entries()){
  const h=edges[i+1],duration=(h-l)/1e6;
  const active=new Set(raw.filter(([,a,b])=>a<=l&&b>=h).map(r=>r[0]));
  if(active.size===0)idle+=duration;
  if(active.size>1)shared+=duration;
  for(const id of active){
    if(active.size===1)single[id]=(single[id]??0)+duration;
    total[id]=(total[id]??0)+duration;
  }
 }
 close(values.shared,shared);close(values.idle,idle);
 close(values.envelope,(edges.at(-1)-edges[0])/1e6);
 for(const k of new Set(row.marks)){
   close(values.exclusive[k],single[k]??0);
   close(values.covered[k],total[k]??0);
 }
 for(const v of Object.values(coverage)){
   close(v.envelope,v.idle+v.union);
   close(v.union,v.shared+Object.values(v.exclusive).reduce((sum,x)=>sum+x,0));
 }
}
export function checkProfiles(root,ref,study,trial=null){
const load=(dir,name)=>JSON.parse(readFileSync(join(root,dir,name)));
const report={};
for(const name of ['fountain','pondfront']){
 const a=load(ref,name+'.timing.json'),b=load(study,name+'.profile.json');
 for(const run of [a,b]){
  assert.equal(run.errors,0);assert.equal(run.view,name);
  assert.equal(run.biome,'monument');assert.equal(run.frames,120);
  assert.deepEqual(run.resolution,[1920,1080]);
 }
 assert.equal(a.error,null);
 for(const window of [b.passes,b.draws]){
  assert.equal(window.frames,120);
  assert.equal(window.rows.length,120);
  assert.deepEqual(window.pose.eye,b.passes.pose.eye);
  assert.deepEqual(window.pose.fwd,b.passes.pose.fwd);
  assert(window.pose.eyeDrift<.001&&window.pose.directionDrift<.001);
  for(const [i,row] of window.rows.entries()){
   assert.equal(row.frame,window.rows[0].frame+i);
   assert.equal(row.width,1920);assert.equal(row.height,1080);
   close(row.calls,Object.values(row.groups).reduce((n,g)=>n+g.calls,0));
   close(row.triangles,Object.values(row.groups).reduce((n,g)=>n+g.triangles,0));
  }
  close(mean(window.rows.map(r=>r.interval)),window.cpuMs.interval.mean);
 }
 const {cpuMs,gpu,groups,submitted,pose}=b.passes;
 const rows=b.passes.rows;
 const cohort=sample=>{
  if(!sample.length)return null;
  const choose=f=>mean(sample.map(f));
  return {frames:sample.length,intervalMs:choose(r=>r.interval),drawLoopMs:choose(r=>r.drawLoop),
    spanMs:gpu?choose(r=>r.gpu.span):null,eyeLoopMs:choose(r=>r.groups.solids.loop),
    nearLoopMs:choose(r=>r.groups.shade1.loop),farLoopMs:choose(r=>r.groups.shade2?.loop??0)};
 };
 const refresh={without:cohort(rows.filter(r=>!r.groups.shade2)),with:cohort(rows.filter(r=>r.groups.shade2))};
 close(mean(b.draws.rows.map(r=>r.api-r.blank)),b.draws.indexedApi.adjustedMs);
 const ratio=(x,y)=>100*(x/y-1);
 const delta={triangles:ratio(submitted.triangles.median,a.medianTriangles),calls:ratio(submitted.calls.median,a.medianCalls),
   interval:ratio(cpuMs.interval.median,a.medianMs)};
 if(!trial)assert(Math.abs(delta.triangles)<1&&Math.abs(delta.calls)<1,'Different scenes');
 else{
  // Only the main pass of a deliberately changed scene may differ.
  const {control,expected,referenceRows}=trial[name];
  assert.deepEqual(pose,control.pose);
  const diff=k=>groups.solids.active[k].median-control.groups.solids.active[k].median;
  assert.equal(diff('calls'),expected.calls);
  assert.equal(submitted.calls.median-control.submitted.calls.median,expected.calls);
  // In these two views the same motion changes both main and near-shadow
  // submissions. Prove the difference is constant before comparing frames.
  const fixed=frames=>{
    assert.equal(frames.length,120);
    const values=new Set(frames.map(r=>r.groups.solids.triangles-r.groups.shade1.triangles));
    assert.equal(values.size,1,'Unmatched moving submissions');
    return [...values][0];
  };
  assert.equal(fixed(rows)-fixed(referenceRows),expected.triangles);
 }
 if(b.timestampQuery){
  assert.equal(gpu.frames,120);
  if(gpu.coverageMeanMs){
   for(const row of rows)verify(row);
   for(const level of ['pass','group']){
    const avg=gpu.coverageMeanMs[level];
    for(const key of ['shared','idle','envelope','union'])
      close(avg[key],mean(rows.map(r=>r.gpu.coverage[level][key])));
    for(const k of ['covered','exclusive'])for(const [name,value] of Object.entries(avg[k]))
      close(value,mean(rows.map(r=>r.gpu.coverage[level][k][name]??0)));
   }
  }
  const overlaps=rows.filter(r=>r.gpu.passSum>r.gpu.span+.001);
  for(const {gpu:g} of rows){
   close(g.span-g.passSum,g.residual);
   close(Object.values(g.passes).reduce((a,b)=>a+b),g.passSum);
  }
  close(mean(rows.map(r=>r.gpu.span)),gpu.ms.span.mean);
  if(gpu.percentOfTimedPasses)close(Object.values(gpu.percentOfTimedPasses).reduce((a,b)=>a+b),100);
  for(const [group,share] of Object.entries(gpu.percentOfTimedPasses??{})){
   const samples=b.passes.rows.map(r=>r.gpu[group]);
   close(mean(samples),gpu.ms[group].mean);
   close(mean(samples)*100/gpu.ms.passSum.mean,share);
  }
  for(const [pass,stats] of Object.entries(gpu.byPass)){
   const samples=b.passes.rows.flatMap(r=>pass in r.gpu.passes?[r.gpu.passes[pass]]:[]);
   assert.equal(samples.length,stats.activeFrames);close(mean(samples),stats.activeMs.mean);
   close(samples.reduce((a,b)=>a+b)/120,stats.amortizedMeanMs);
  }
  // Valid duration arithmetic does not establish exclusive work. In
  // particular, several passes can each enclose most of a tile frame.
  gpu.exceedsSpan=overlaps.length;
  gpu.exclusiveShares=false;
  if(overlaps.length){
   gpu.percentOfTimedPasses=null;
   gpu.note='Overlapping intervals. Do not use per-pass durations as shares or savings.';
  }
 }else assert.equal(gpu,null);
 report[name]={reference:a,pose,deltaPercent:delta,submitted,cpuMs,groups,refresh,indexed:b.draws.indexedApi,gpu};
}
return report;
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const [root='/tmp/astra-b9/passes',ref='reference',study='results']=process.argv.slice(2);
 console.log(JSON.stringify(checkProfiles(root,ref,study),null,2));
}
