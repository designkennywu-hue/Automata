// B22. Reuse the completed live measurements. Do not launch a page.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const dir='chunk/shots/city/';
const load=id=>JSON.parse(readFileSync(dir+id+'.json','utf8'));
const fmt=n=>n.toLocaleString('en-US');
const guard=load('idleCity21-trial/idle-city'),inv=load('timeJoined22/inventory');
assert.equal(inv.parkedRecords,742);
assert.equal(inv.launch,122);
assert.equal(guard.pass,true);
for(const kind of guard.start.kinds)assert(inv.groups.includes(kind),kind);
const savings=guard.shots.parked['drumCourt-day'].cached.saved.hud;
assert.deepEqual(savings,guard.shots.parked['dinerLane-day'].cached.saved.hud);
assert.deepEqual(savings,{calls:1360,triangles:1742598});
const poses={
 timeSteps22:['schoolair','schoolLane','schoolBend','schoolGreen'],
 timeJoined22:['junction-day','junctionTurn-day','drumCourt-day','dinerLane-day','schoolair','stage07-day']
};
const launch={timeSteps22:{schoolLane:135},timeJoined22:{junctionStart:6,'passageRun-day':122},reviewLinen22:{leafalley:64}};
for(const [page,slots] of Object.entries(launch)){
  const live=load(page+'/starts');
  assert.equal(live.biome,'city');assert.deepEqual(slots,live.slots);
  for(const [name,i] of Object.entries(slots))assert.equal(live.buttons[i],name);
}
const rows=[],costs=[];
for(const [page,names] of Object.entries(poses)){
 for(const name of names){
   const night=name.endsWith('-day')?name.replace('-day','-night'):name+'Night';
   const shots=[name,night].map(view=>{
     const t=load(page+'/'+view+'.timing');
     assert.equal(t.biome,'city');assert.equal(t.view,view);assert.deepEqual(t.resolution,[1920,1080]);
     assert(t.frames===120&&!t.error&&!t.errors&&t.kind==='headless only',view);
     for(const k of ['medianCalls','medianTriangles','medianMs','p95Ms'])assert(t[k]>0);
     const fixed=t.medianCalls-savings.calls,geometry=t.medianTriangles-savings.triangles;
     assert(fixed>0&&geometry>0);
     const {medianMs,p95Ms,...counts}=t;
     costs.push({page,t:counts,fixed,geometry});
     return {...t,fixed,geometry};
   });
   const pair=field=>shots.map(t=>fmt(t[field])).join(' / ');
   rows.push('| '+[page==='timeSteps22'?'Height study':'Joined',name.replace('-day',''),
    ...['medianCalls','medianTriangles','fixed','geometry'].map(pair)].join(' | ')+' |');
 }
}
const report=page=>{
 const set=costs.filter(t=>t.page===page);
 const peak=[...set].sort((a,b)=>b.fixed-a.fixed)[0],heavy=[...set].sort((a,b)=>b.geometry-a.geometry)[0];
 const count=set.filter(t=>t.fixed<=1500&&t.geometry<=3000000).length;
 return count+' of '+set.length+' views would fit both limits. '+peak.t.view+' would still draw '+fmt(peak.fixed)+' calls, '+fmt(peak.fixed-1500)+' over. '+heavy.t.view+' would be the heaviest at '+fmt(heavy.geometry)+' triangles.';
};
const result=[
 '# City 8 · B22 frame counters','',
 'The two pages use separate builds. All 20 samples exceed both initial limits of 1,500 calls and 3 million triangles. Each cell gives day / night. All counters are medians over 120 frames in a 1920 × 1080 headless browser. No runtime errors recorded. Visible performance remains unmeasured.','',
 'The final two columns estimate what each view would cost before the first launch, using the [paired B21 trial](idle-both.md) on the earlier City page. It saved '+fmt(savings.calls)+' calls and '+fmt(savings.triangles)+' triangles per frame with the near shadow and eye passes. This assumes the same parts and pass mix. The joined page reported 742 parked records, including non-selectable parts. Savings taper to zero as the stock engine retires models. Two pages ran at once, invalidating the frame times. Only the counts are usable.','',
 '**Joined City** · '+report('timeJoined22'),'',
 '**Height study** · '+report('timeSteps22'),'',
 '| Build | Camera | Calls | Triangles | Estimated calls | Estimated triangles |',
 '|---|---|---:|---:|---:|---:|',...rows,'',
 'The B22 browser buttons confirmed schoolLane 135, junctionStart 6, passageRun-day 122 and leafalley 64. These numbers apply only to the corresponding frozen build. [Recorded samples and launch slots](city-costs-b22.json).',''
].join('\n');
if(process.argv.includes('--save')){
 writeFileSync('research/city-costs-b22.json',JSON.stringify({launch,parked:inv.parkedRecords,savings,costs},null,2)+'\n');
 writeFileSync('research/city-costs-b22.md',result);
}
console.log(result);
