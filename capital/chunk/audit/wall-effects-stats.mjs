// T-078. Per-pass coverage and completion intervals. A pass beginning before
// a dependency ends does not own all of the intervening GPU time.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {gpuTime,percentile,summarizeFleet} from './fleet-gpu-stats.mjs';
import {hold,src,json,save} from './idle-city-base.mjs';
export const root='/tmp/astra-b24/wall-effects',views=['neon','gate'],effects=['lighting','occlusion'];
const labels={gaps:'occlusion',gapsoft:'occlusion',mist:'fog',light:'lighting',temporal:'temporal',
  lens:'lens',down:'bloom',up:'bloom',film:'film'},names=[...new Set(Object.values(labels))];
const blank=()=>Object.fromEntries(names.map(k=>[k,0]));
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,range=a=>Math.max(...a)-Math.min(...a);

// Partition the original B23 screen-only union using the first pass to
// finish among those active. A timestamp tie divides the interval evenly.
export function split(marks,ns){
  const base=gpuTime(marks,ns),coverage=blank(),alone=blank(),endStep=blank();
  assert(!marks.includes('rush'),'Standing trials only');
  const passes=marks.map((k,i)=>({k:labels[k],a:ns[i*2],b:ns[i*2+1]}));
  for(const key of names)assert(passes.some(p=>p.k===key),key);
  const stamps=[...new Set(ns)].sort((a,b)=>a-b);
  for(let i=1;i<stamps.length;i++){
    const a=stamps[i-1],b=stamps[i],dt=(b-a)*1e-6;
    const active=passes.filter(p=>p.a<=a&&p.b>=b);
    const keys=new Set(active.map(p=>p.k));
    for(const k of keys)if(k)coverage[k]+=dt;
    if(!keys.size||keys.has(undefined))continue;
    const next=Math.min(...active.map(p=>p.b)),owners=new Set(active.filter(p=>p.b===next).map(p=>p.k));
    for(const k of owners)endStep[k]+=dt/owners.size;
    if(keys.size===1)alone[active[0].k]+=dt;
  }
  const sum=o=>Object.values(o).reduce((a,b)=>a+b);
  assert(Math.abs(sum(endStep)-base.screen)<1e-8);
  return {screen:base.screen,overlap:base.screen-sum(alone),coverage,alone,endStep};
}
function archive(view){
  const f=src+'/chunk/shots/wall/cargoGPU23/'+view+'-gpu';
  const r=json(f+'-frames.json'),report=summarizeFleet(r);
  assert.equal(r.view,view);assert(r.gpu&&r.cargo);
  assert.deepEqual(report,json(f+'.json'));
  const selected=r.blocks.filter(b=>!b.on);
  const blocks=selected.map(b=>b.rows.map(row=>split(r.patterns[row.pattern],row.ns)));
  const dist=fn=>({mean:avg(blocks.flat().map(fn)),spread:range(blocks.map(rows=>avg(rows.map(fn))))});
  const stats={};
  for(const k of names)stats[k]=Object.fromEntries(['endStep','coverage','alone'].map(p=>[p,dist(t=>t[p][k])]));
  const order=names.toSorted((x,y)=>stats[y].endStep.mean-stats[x].endStep.mean);
  assert.deepEqual(order.slice(0,2),effects);
  const screen=dist(t=>t.screen);
  assert(Math.abs(screen.mean-report.phases.standing.off.meanGpu.screen)<1e-8);
  return {view,eye:selected[0].rows[0].eye,frames:blocks.map(b=>b.length),order,
    screen,overlap:dist(t=>t.overlap),stats};
}
export function baseline(){return Object.fromEntries(views.map(v=>[v,archive(v)]))}
export const eyes={neon:[0,14,7300],gate:[0,14,7330]};
function describe(blocks){
  const rows=blocks.flatMap(b=>b.rows),s=blocks.reduce((n,b)=>n+b.duration,0);
  const late=blocks.flatMap(b=>b.rows.slice(1).map((r,i)=>+(r.submit-b.rows[i].submit).toFixed(5)));
  const gpu=rows.map(r=>r.cost.total);
  return {frames:rows.length,fps:1000*rows.length/s,over16:late.filter(t=>t>16.7).length,intervals:late.length,
    over25:late.filter(t=>t>25).length,interval95:percentile(late,.95),cpu:percentile(rows.map(r=>r.cpu)),
    calibration:percentile(blocks.flatMap(b=>b.calibration)),calls:percentile(rows.map(r=>r.calls)),
    triangles:percentile(rows.map(r=>r.triangles)),gpu:percentile(gpu),gpu95:percentile(gpu,.95),
    refresh:rows.filter(r=>r.refresh).length,screen:avg(rows.map(r=>r.cost.screen)),
    effectStep:avg(rows.map(r=>r.effectStep))};
}
export function summarize(raw){
  const {version,view,biome,effect,gpu,patterns,blocks}=raw;
  assert.equal(version,24);assert.equal(biome,'wall');assert(views.includes(view)&&effects.includes(effect)&&gpu===true);
  assert.deepEqual(blocks.map(b=>b.on),[false,true,true,false,true,false,false,true]);
  let id=0;
  for(const b of blocks){
    assert.equal(b.flight,false);assert(b.duration>=2190&&b.rows.length>=30);
    assert(b.calibration.length===3&&b.calibration.every(v=>Number.isFinite(v)&&v>0));
    for(const [i,r] of b.rows.entries()){
      assert.equal(r.i,id++);assert.equal(r.mode,b.on?effect:'off');
      assert(r.calls>0&&r.triangles>0&&r.cpu>=0&&Number.isFinite(r.cpu));
      assert.deepEqual(r.eye,eyes[view]);
      assert(r.submit>=b.start&&r.submit<=b.start+b.duration+.001);
      assert(!i||r.submit>b.rows[i-1].submit&&r.raf>b.rows[i-1].raf);
      const marks=patterns[r.pattern];
      assert(marks.length<=48&&marks[0]==='shade1'&&marks.at(-1)==='film');
      for(const k of ['solids','velocity',...Object.keys(labels)])assert(marks.includes(k),k);
      r.cost=gpuTime(marks,r.ns);r.refresh=marks.includes('shade2')||marks.includes('bounce');
      r.effectStep=split(marks,r.ns).endStep[effect];
    }
  }
  const legs=blocks.map(b=>({on:b.on,...describe([b])}));
  const off=describe(blocks.filter(b=>!b.on)),on=describe(blocks.filter(b=>b.on)),delta={};
  for(const k of ['fps','over16','interval95','cpu','calibration','gpu','gpu95','screen','effectStep']){
    const a=legs.filter(l=>!l.on).map(l=>l[k]),b=legs.filter(l=>l.on).map(l=>l[k]);
    const diff=(x,y)=>k==='fps'?y-x:x-y,pairs=a.map((x,j)=>diff(x,b[j]));
    const gain=diff(off[k],on[k])/(k==='over16'?4:1),spread=Math.max(range(a),range(b),range(pairs));
    delta[k]={gain,pairs,spread,aboveSpread:gain>spread};
  }
  return {view,biome,effect,off,on,legs,delta,aboveOneMs:delta.gpu.gain>=1&&delta.gpu.aboveSpread};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  hold();
  const runs=baseline();
  if(process.argv.includes('--save'))save(root+'/baseline.json',runs);
  for(const [view,v] of Object.entries(runs)){
    assert.deepEqual(v.eye,eyes[view]);
    console.log(view,v.frames,v.screen,'within-screen overlap',v.overlap);
    for(const k of v.order)console.log(k,...['endStep','coverage','alone'].map(m=>{
      const d=v.stats[k][m];return d.mean.toFixed(4)+' ('+d.spread.toFixed(4)+')';
    }));
  }
}
