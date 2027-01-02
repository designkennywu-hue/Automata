// Offline, from capital. --archive audits B22 only. --fleet or --cargo
// limits B23 input. --save needs all B23 files and updates the study only.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {cpus} from 'node:os';
import {json,read,src} from './idle-city-base.mjs';
import {summarizeRest} from './idle-rest-time.mjs';
import {summarizeFleet} from './fleet-gpu-stats.mjs';
const flag=f=>process.argv.includes('--'+f);
const fixed=x=>Number.isFinite(x)?x.toFixed(2):'n/a';
const rows=data=>data.map(r=>'| '+r.join(' | ')+' |').join('\n');
const archive=()=>{
 const old=json(src+'/research/idle-rest-spacing.json');
 const sample=cpus(),cpu={model:sample[0]?.model,cores:sample.length,reportedMHz:[...new Set(sample.map(v=>v.speed))]};
 console.log('Nominal CPU report only',cpu);
 const summary=[];
 for(const biome of ['city','wall'])for(const method of ['rest','guard'])for(const part of ['standing','flight']){
  const path=src+'/chunk/shots/'+biome+'/idleRest22-'+method+'/'+part;
  const events=json(path+'-frames.json'),r=summarizeRest(events);
  assert.deepEqual(r,json(path+'.json'));
  for(const [k,v] of Object.entries(r.views)){
   const blocks=events.events.filter(b=>b.view===k&&!b.on);
   const count=blocks.reduce((s,b)=>s+b.rows.length,0),ms=blocks.reduce((s,b)=>s+b.duration,0);
   const earlier=old.find(a=>a.biome===biome&&a.method===method&&a.k===k);
   assert(Math.abs(earlier.off.rate-1000*count/ms)<1e-6);
   assert.equal(v.off.n,count);
   summary.push([biome,k,method,v.off.calls,v.off.triangles,fixed(v.off.median),fixed(earlier.off.rate),fixed(earlier.on.rate)]);
  }
 }
 assert.equal(summary.length,12);
 console.log('| World | View | Method | Off calls | Off triangles | Off CPU ms | Off/s | On/s |');
 console.log(rows(summary));
};
if(flag('archive')){archive();process.exit(0)}
const normal=[],breakdown=[],verdict=[];
const eyes={'drumCourt-day':[-232.34931901730022,11.67,5934.053608210436],gate:[0,14,7330],neon:[0,14,7300]};
const methods=[['city','drumCourt-day',false],['wall','gate',false],['wall','neon',false],['wall','neon',true],['wall','gate',true]];
for(const [biome,view,cargo] of methods){
 if(flag('fleet')&&cargo||flag('cargo')&&!cargo)continue;
 const base=src+'/chunk/shots/'+biome+'/'+(cargo?'cargo':'fleet')+'GPU23/'+view+'-gpu';
 const raw=json(base+'-frames.json');
 assert.equal(raw.biome,biome);assert.equal(raw.view,view);assert.equal(raw.cargo,cargo);
 const stats=summarizeFleet(raw);
 assert.deepEqual(stats,json(base+'.json'));
 for(const b of raw.blocks){
   const e=b.flight?b.home:b.rows[0].eye;
   assert(Math.hypot(...e.map((v,i)=>v-eyes[view][i]))<.001,'Wrong launch or eye');
   if(cargo)for(const r of b.rows){
     const [saved,calls]=view==='neon'?[902424,42]:[795240,39];
     assert.equal(r.masked,b.on?saved:0);assert.equal(r.maskedCalls,b.on?calls:0);
   }
 }
 for(const [phase,r] of Object.entries(stats.phases)){
  const name=(cargo?'Cargo ':'Fleet ')+view+' '+phase;
  const pair=(k,f=fixed)=>[r.off,r.on].map(m=>f(m[k])).join(' / ');
  const change=k=>r.changes[k]?fixed(r.changes[k].gain)+' / '+fixed(r.changes[k].spread):'n/a';
  const spread=k=>r.changes[k]?fixed(r.changes[k].spread):'n/a';
  const counts=on=>r.legs.filter(b=>b.on===on).map(b=>b.n);
  const countRange=on=>Math.max(...counts(on))-Math.min(...counts(on));
  normal.push([name,pair('n',String),[countRange(false),countRange(true)].join(' / '),pair('fps'),change('fps'),pair('over16',String),spread('over16'),pair('gpu'),change('gpu'),
    pair('gpu95'),pair('cpuMedian'),pair('calibration'),fixed(r.maxMismatch)]);
  const note=cargo?(r.changes.gpu?(r.changes.gpu.gain>=1?'At least 1 ms':'Below 1 ms'):'No GPU data'):
    !r.comparable?'Flight paths differ by over 1 m':r.warrantsReview?'Gain exceeds spread for '+['fps','gpu'].filter(k=>r.changes[k]?.aboveSpread).join(' and '):'Gain within spread or negative';
  verdict.push('- '+name+' · '+note);
  if(stats.gpu&&cargo)for(const [key,v] of [['off',r.off],['on',r.on]]){
    breakdown.push([view+' '+key,...['total','eye','shadow','screen','indirect','motion','shared','idle'].map(k=>fixed(v.meanGpu[k]))]);
  }
 }
}
const report=['## Recorded results','',
 'Each pair shows off / on unless labelled gain / spread. Counts and late intervals total four blocks per mode. Count range and late spread use single blocks. GPU, CPU and calibration values are milliseconds. Path gives maximum sampled difference from the first flight in metres.',
 '','| Trial | Frames | Count range | Per s | Rate gain / spread | Over 16.7 ms | Late spread | GPU median | GPU gain / spread | GPU p95 | CPU median | Calibration | Path |',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',rows(normal),'',...verdict,''];
if(breakdown.length)report.push('### Cargo GPU split','',
 'Mean exclusive pass coverage in ms. Shared time belongs to overlapping categories. Gaps are intervals between marked work. All cargo calls remain in place.',
 '','| Lens | Total | Eye | Shadow | Screen | Bounce | Motion | Shared | Gaps |','|---|---:|---:|---:|---:|---:|---:|---:|---:|',rows(breakdown),'');
console.log(report.join('\n'));
if(flag('save')){
 assert.equal(normal.length,8);
 const doc=src+'/research/fleet-gpu.md',body=read(doc).split(report[0]);assert.equal(body.length,2);
 writeFileSync(doc,body[0]+report.join('\n'));
}
