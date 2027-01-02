// Validate a live camera inventory, its actual counters and start slots.
// The pages are frozen. Mixed-machine captures have no usable intervals.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {hold} from './idle-city-base.mjs';
import {join} from 'node:path';
const source='chunk/shots/city',read=f=>JSON.parse(readFileSync(f,'utf8'));
const n=x=>x.toLocaleString('en-US');
const cfg=read(process.argv[2]);
const frames=cfg.intervals==='isolated';
assert(frames||cfg.intervals==='shared');
const dirs=[],hits=[],rows=[];
function valid(t,key){
 assert(t.view===key&&t.biome===cfg.biome&&t.kind==='headless only',key);
 assert.deepEqual(t.resolution,[1920,1080]);assert(t.frames===120&&!t.errors&&!t.error);
 for(const x of [t.medianCalls,t.medianTriangles,...(frames?[t.medianMs,t.p95Ms]:[])])assert(Number.isFinite(x)&&x>0);
}
for(const {label,page,slots,doubles,single=[],control,budget={}} of cfg.pages){
 hold();
 const base=join(source,page),live=read(join(base,'starts.json'));
 assert.equal(live.biome,cfg.biome);assert.deepEqual(live.slots,slots);
 for(const [id,i] of Object.entries(slots))assert.equal(live.buttons[i],id);
 const list=doubles.flatMap(id=>id.endsWith('-day')?[id,id.replace(/-day$/,'-night')]:[id,id+'Night']).concat(single);
 assert.equal(new Set(list).size,list.length);
 const actual=readdirSync(base).filter(f=>f.endsWith('.timing.json')).map(f=>f.slice(0,-12));
 assert.deepEqual([...list].sort(),actual.sort());
 assert(Object.keys(budget).every(k=>list.includes(k)));
 for(const key of list){
  const t=read(join(base,key+'.timing.json'));valid(t,key);
  const {medianCalls:c,medianTriangles:g,medianMs:m,p95Ms:p}=t;
  const item={page,key,calls:c,triangles:g};
  if(frames)Object.assign(item,{medianMs:m,p95Ms:p});
  if(Object.hasOwn(budget,key)){
   const old=read(join(source,control,key+'.timing.json'));valid(old,key);
   assert.equal(old.medianCalls,budget[key]);
   item.delta=c-old.medianCalls;item.max=cfg.extra;
   if(item.delta>cfg.extra)hits.push([key,item.delta]);
  }
  dirs.push(item);
  const delta=item.delta==null?'—':(item.delta>0?'+':'')+item.delta;
  rows.push('| '+[label,key,n(c),n(g),delta,...(frames?[n(m),n(p)]:[])].join(' | ')+' |');
 }
}
const cap=cfg.extra;
const lines=['# '+cfg.title,'',cfg.comment,'',
 'All '+dirs.length+' captures are 1920 × 1080 on seed 8. Each uses 120 headless frames. Medians cover the full page, including vehicles. '+(frames?'The intervals are diagnostic. Foreground times are still outstanding.':'Other tests shared the machine. Frame and GPU times are excluded.'),'',
 'The Δ column compares the four arcade views with B25. The entrance camera moved to clear the car. Its change includes the new framing. The other three stayed fixed. The permitted increase is '+cap+' calls per view. '+(hits.length?'Over budget at '+hits.map(([k,d])=>k+' (+'+d+')').join(', ')+'.':'All four are within budget.'),'',
 '| Page | Eye | Calls | Triangles | Δ calls |'+(frames?' Median ms | p95 ms |':''),'|---|---|---:|---:|---:|'+(frames?'---:|---:|':''),...rows,'',
 'Verified starts · '+cfg.pages.map(t=>t.label+' '+Object.entries(t.slots).map(([k,v])=>k+' '+v).join(', ')).join(' · ')+'.',''];
console.log(dirs.length,'eyes',hits.length,'over budget',hits);
for(const t of cfg.pages){
 const ps=dirs.filter(k=>k.page===t.page);
 console.log(t.label,...['calls','triangles'].map(k=>[Math.min(...ps.map(x=>x[k])),Math.max(...ps.map(x=>x[k]))]));
}
if(process.argv.includes('--save')){
 hold();
 writeFileSync(join('research',cfg.out+'.md'),lines.join('\n'));
 writeFileSync(join('research',cfg.out+'.json'),JSON.stringify({pages:cfg.pages,counts:dirs,hits},null,2)+'\n');
}
if(hits.length)process.exitCode=2;
