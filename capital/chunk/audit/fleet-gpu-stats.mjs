// T-071 / T-072. Summarize the archived raw signals without measuring
// anything here. Never sum overlapping GPU pass times as total frame time.
import assert from 'node:assert/strict';
const cat={
 shade1:'shadow',shade2:'shadow',bounce:'indirect',gather:'indirect',solids:'eye',glass:'eye',
 velocity:'motion',mistbits:'motion',gaps:'screen',gapsoft:'screen',light:'screen',
 mist:'screen',lens:'screen',temporal:'screen',rush:'screen',down:'screen',up:'screen',film:'screen'
};
const keys=[...new Set(Object.values(cat))],blank=()=>Object.fromEntries(keys.map(k=>[k,0]));
export const percentile=(a,p=.5)=>a.toSorted((x,y)=>x-y)[Math.ceil(a.length*p)-1];
const average=a=>a.reduce((s,v)=>s+v,0)/a.length;
const range=a=>Math.max(...a)-Math.min(...a);
export function gpuTime(marks,ns){
 assert.equal(ns.length,marks.length*2);
 assert.equal(ns[0],0);assert(ns.every(Number.isSafeInteger));
 const events=[];
 for(const [i,k] of marks.entries()){
   const a=ns[2*i],b=ns[2*i+1];
   assert(cat[k]&&b>=a,'Unrecognized or reversed pass '+k);
   events.push([a,cat[k],1],[b,cat[k],-1]);
 }
 events.sort((a,b)=>a[0]-b[0]);
 const active=blank(),alone=blank(),coverage=blank();
 let prev=events[0][0],shared=0,idle=0;
 for(const [t,k,d] of events){
   const span=t-prev,groups=keys.filter(g=>active[g]);
   if(!groups.length)idle+=span;
   else if(groups.length===1)alone[groups[0]]+=span;
   else shared+=span;
   for(const g of groups)coverage[g]+=span;
   active[k]+=d;prev=t;
 }
 const total=prev-events[0][0];
 assert(total>0&&total<1e9&&Object.values(active).every(v=>v===0));
 assert.equal(total,idle+shared+Object.values(alone).reduce((s,v)=>s+v,0));
 const ms=m=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,v/1e6]));
 return {...ms(alone),total:total/1e6,shared:shared/1e6,idle:idle/1e6,coverage:ms(coverage)};
}
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const split=times=>{
 const result={};
 for(const k of [...keys,'total','idle','shared'])result[k]=average(times.map(t=>t[k]));
 result.coverage=Object.fromEntries(keys.map(k=>[k,average(times.map(t=>t.coverage[k]))]));
 return result;
};
const norm=(x,scale)=>Math.round(x*scale)/scale;
const intervals=(r,k)=>r.slice(1).map((row,i)=>norm(row[k]-r[i][k],1e5));
function metrics(blocks,gpu){
 const rows=blocks.flatMap(b=>b.rows),elapsed=blocks.reduce((n,b)=>n+b.duration,0);
 const times=rows.map(r=>r.cost),gaps=blocks.flatMap(b=>intervals(b.rows,'submit')),raf=blocks.flatMap(b=>intervals(b.rows,'raf'));
 const cal=blocks.flatMap(b=>b.calibration);
 const late=g=>g.filter(t=>t>16.7).length;
 return {n:rows.length,elapsed,fps:1000*rows.length/elapsed,intervals:gaps.length,over16:late(gaps),rafOver16:late(raf),
    over25:gaps.filter(t=>t>25).length,overPct:100*late(gaps)/gaps.length,interval95:percentile(gaps,.95),
    cpuMedian:percentile(rows.map(r=>r.cpu)),calibration:percentile(cal),
    calls:percentile(rows.map(r=>r.calls)),triangles:percentile(rows.map(r=>r.triangles)),
    farRefresh:rows.filter(r=>r.refresh).length,
    ...(Number.isFinite(rows[0].masked)?{masked:percentile(rows.map(r=>r.masked))}:{}),
    ...(gpu?{gpu:percentile(times.map(t=>t.total)),gpu95:percentile(times.map(t=>t.total),.95),meanGpu:split(times)}:{})};
}
export function summarizeFleet(raw){
 const {biome,view,cargo,gpu}=raw,order=[false,true,true,false,true,false,false,true];
 assert.equal(raw.version,23);
 assert(['city','wall'].includes(biome)&&['drumCourt-day','gate','neon'].includes(view));
 assert.equal(view==='drumCourt-day',biome==='city');assert.equal(typeof gpu,'boolean');
 assert.equal(raw.blocks.length,cargo?8:16);
 const report={biome,view,cargo,gpu,phases:{}};
 let sequence=0;
 for(const p of raw.patterns){
   assert(p.length<=48&&p[0]==='shade1'&&p.at(-1)==='film');
   for(const k of ['solids','velocity','gaps','gapsoft','mist','light','lens','temporal','down','up'])assert(p.includes(k),k);
   assert(p.every(k=>cat[k]),'Unaccounted GPU pass');
 }
 for(const flight of cargo?[false]:[false,true]){
   const blocks=raw.blocks.slice(flight?8:0,flight?16:8),legs=[];
   let maxMismatch=0;
   for(const [i,b] of blocks.entries()){
     assert.equal(b.on,order[i]);assert.equal(b.flight,flight);
     assert(b.duration>=2190&&b.rows.length>=30&&b.start>0,'Short block');
     assert(b.calibration.length===3&&b.calibration.every(t=>Number.isFinite(t)&&t>0));
     const samples=b.rows;
     if(flight)assert(dist(b.home,blocks[0].home)<.001,'Unmatched launch');
     for(const [j,r] of samples.entries()){
       assert.equal(r.i,sequence++);
       assert([r.cpu,r.submit,r.raf,...r.eye].every(Number.isFinite)&&r.cpu>=0&&r.calls>0&&r.triangles>0);
       assert(r.submit>=b.start&&r.submit<=b.start+b.duration+.001);
       assert(!j||(r.submit>samples[j-1].submit&&r.raf>samples[j-1].raf),'Frame clock moved backward');
       if(!flight)assert(dist(r.eye,blocks[0].rows[0].eye)<.001,'Moved during standing sample');
       else assert(r.xyz.length===3&&r.xyz.every(Number.isFinite));
       if(cargo)assert(Number.isSafeInteger(r.masked)&&(b.on?r.masked>0:r.masked===0));
       const marks=raw.patterns[r.pattern];assert(marks);
       r.refresh=marks.includes('shade2')||marks.includes('bounce');
       if(gpu)r.cost=gpuTime(marks,r.ns);
     }
     if(flight)assert(samples.at(-1).xyz[1]-samples[0].xyz[1]>.5,'Missing climb');
     const leg={on:b.on,...metrics([b],gpu)};
     if(flight){
       const at=(block,t)=>block.rows.reduce((best,r)=>Math.abs(r.submit-block.start-t)<Math.abs(best.submit-block.start-t)?r:best);
       for(const t of [100,500,1000,1500,2100]){
         const q=at(b,t),ref=at(blocks[0],t);
         maxMismatch=Math.max(maxMismatch,dist(q.xyz,ref.xyz),dist(q.eye,ref.eye));
       }
       leg.travel=dist(samples.at(-1).xyz,samples[0].xyz);
     }
     legs.push(leg);
   }
   const off=metrics(blocks.filter(b=>!b.on),gpu),on=metrics(blocks.filter(b=>b.on),gpu);
   const changes={};
   for(const k of ['fps','over16','overPct','interval95','cpuMedian','calibration',...(gpu?['gpu','gpu95']:[])]){
     const val=s=>legs.filter(r=>r.on===s).map(r=>r[k]),a=val(false),b=val(true),sign=k==='fps'?1:-1;
     // Serialize equal costs as +0, including when improvement is a
     // reduction. A numeric -0 would round-trip through JSON as +0.
     const diff=(newValue,oldValue)=>sign===1?newValue-oldValue:oldValue-newValue;
     const pairs=b.map((v,i)=>diff(v,a[i]));
     const gain=diff(on[k],off[k])/(k==='over16'?4:1),spread=Math.max(range(a),range(b),range(pairs));
     changes[k]={gain,spread,offRange:range(a),onRange:range(b),pairs,aboveSpread:gain>spread};
   }
   const comparable=!flight||maxMismatch<=1;
   report.phases[flight?'flight':'standing']={off,on,legs,changes,maxMismatch,comparable,
     warrantsReview:comparable&&(changes.fps.aboveSpread||!!changes.gpu?.aboveSpread)};
 }
 return report;
}
