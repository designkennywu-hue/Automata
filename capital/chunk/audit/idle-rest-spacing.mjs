// A CPU improvement and a change in time between queue submissions are
// distinct questions. Use the same validated frame records as T-067.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {summarizeRest} from './idle-rest-time.mjs';
import {hold} from './idle-city-base.mjs';
const json=f=>JSON.parse(readFileSync(f,'utf8'));
const q95=a=>a.toSorted((a,b)=>a-b)[Math.ceil(a.length*.95)-1];
const rate=events=>1000*events.reduce((s,b)=>s+b.rows.length,0)/events.reduce((s,b)=>s+b.duration,0);
const fmt=v=>v.toFixed(2);
const positive=v=>(v>0?'+':'')+fmt(v);
function metrics(group){
  const gaps=group.flatMap(b=>b.rows.slice(1).map((v,i)=>v[0]-b.rows[i][0]));
  assert(gaps.every(d=>d>0));
  return {rate:rate(group),p95:q95(gaps),long:gaps.filter(d=>d>25).length,n:gaps.length};
}
function paired(events){
  const gains=[];
  for(let i=0;i<events.length;i+=2){
    const a=events[i],b=events[i+1];
    assert(a.on===false&&b.on===true&&a.view===b.view);
    gains.push(rate([b])-rate([a]));
  }
  const off=metrics(events.filter(t=>!t.on)),on=metrics(events.filter(t=>t.on));
  return {off,on,gains};
}
if(process.argv.includes('--self-test')){
 const mock=(on,step)=>({view:'test',on,duration:1000,rows:Array.from({length:1000/step},(_,j)=>[j*step])});
 const a=mock(false,40),b=mock(true,20);
 const p=paired([a,b,a,b]);
 assert.deepEqual(p.gains,[25,25]);assert.equal(p.off.p95,40);assert.equal(p.on.p95,20);
 assert.equal(p.off.long,48);assert.equal(p.on.long,0);
 assert.throws(()=>paired([b,a]));assert.throws(()=>paired([a,{...b,view:'other'}]));
 assert.throws(()=>paired([a,{...b,rows:[[10],[8]]}]));
 console.log('Timing gaps, interval boundaries and three defective sequences verified.');
 process.exit(0);
}
hold();
const lines=[],records=[];
for(const biome of ['city','wall'])for(const method of ['rest','guard'])for(const leg of ['standing','flight']){
 const path='chunk/shots/'+biome+'/idleRest22-'+method+'/'+leg;
 const data=json(path+'-frames.json'),stats=summarizeRest(data);
 assert.deepEqual(stats,json(path+'.json'));
 assert.equal(data.method,method);assert.equal(data.biome,biome);assert.equal(data.moving,leg==='flight');
 for(const [k,r] of Object.entries(stats.views)){
   const events=data.events.filter(b=>b.view===k);
   assert.equal(events.length,leg==='flight'?8:6);
   const {off,on,gains}=paired(events);
   const rows=r.legs.map(({on,n,duration,travel})=>({on,n,duration,travel}));
   const string=key=>[off,on].map(v=>fmt(v[key])).join(' / ');
   lines.push('| '+[method,biome,k,string('rate'),string('p95'),off.long+' / '+on.long,
     gains.map(positive).join(', ')].join(' | ')+' |');
   records.push({biome,method,k,rows,off,on,gains});
 }
}
assert.equal(records.length,12);
const report=['# Intervals between submissions · B22','',
 'Use alongside the [main-thread trial](idle-rest.md). Each pair gives off / on. Rates divide real submission counts by measured block durations. Intervals measure successive queue submission timestamps inside each block. The clock never crosses a switch. Counts over 25 ms are the number of unusually long intervals, across 24 s per static case and about 33 s per flight case.','',
 '| Method | World | View | Submissions/s | p95 interval ms | Over 25 ms | Difference in each adjacent pair per second |',
 '|---|---|---|---:|---:|---:|---|',...lines,'',
 'All off intervals came first within their pair. Moving tests repeat the same keys but can follow different paths. These counts include scheduling, renderer waits and browser pacing. They cannot establish GPU work or displayed frame rate. A repeated flight difference warrants an order-balanced run at matched poses before any shared decision. [Sample lengths, travel and summaries](idle-rest-spacing.json).',''
].join('\n');
console.log(report);
if(process.argv.includes('--save')){
 writeFileSync('research/idle-rest-spacing.md',report);
 writeFileSync('research/idle-rest-spacing.json',JSON.stringify(records,null,2)+'\n');
}
