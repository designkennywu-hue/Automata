// T-045. Summarize only reconciled submitted ranges, preserving the two
// snapshots separately. From capital run after wall-split.mjs <capture dir>.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const root='/tmp/astra-b15/attribution/live',src='chunk/shots/wall/reviewSplit15',dest='chunk/shots/wall/B16-ledger';
const ids=['neon','gate','exchangeGate'],read=p=>JSON.parse(readFileSync(p)),n=x=>x.toLocaleString('en-US');
const key=(v,t)=>v+'-'+t;
const views={},full=[],roll=[],initial=[];
const passes=['eye','nearShadow','farShadow','bounce','other','screen'];
const candidates=[
 ['Wall skins',['wmskin_']],
 ['Lower city and equipment',['low city','equipment']],
 ['Large structures',['landmarks','wmrig_','wmspan_','wmcable_','wmplant_','back wall','hall']]
];
function add(rows){
 return rows.reduce((q,r)=>({calls:q.calls+(r?.calls??0),triangles:q.triangles+(r?.triangles??0)}),{calls:0,triangles:0});
}
function show(a){return n(a.calls)+' / '+n(a.triangles);}
function point(a){return [a.calls,a.triangles];}
function csv(cells){return cells.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',');}
full.push(csv(['View','Snapshot','Pass','Mesh family','Camera status','Calls','Triangles']));
roll.push(csv(['View','Snapshot','Pass','Calls','Triangles']));
for(const v of ids){
 const q=read(join(src,v+'.passes.json'));
 assert.equal(q.view,v);assert(q.samples>0);
 initial.push([v,q.samples]);
 const row=views[v]={};
 for(const mode of ['last','peak']){
  const r=row[mode]=read(join(root,key(v,mode)+'.json'));
  assert.equal(r.view,v);assert.equal(r.mode,mode);
  assert.deepEqual(point(r.hud).reverse(),q[mode].totals);
  if(mode==='last')assert.deepEqual(q.engine,q.last.totals);
  for(const p of passes){
   const groups=r.groups[p]||{};
   for(const [family,stats] of Object.entries(groups)){
    const pieces=[];
    for(const [status,g] of Object.entries(stats))if(status!=='total'){
     full.push(csv([v,mode,p,family,status,...point(g)]));pieces.push(g);
    }
    assert.deepEqual(add(pieces),stats.total);
   }
   assert.deepEqual(add(Object.values(groups).map(g=>g.total)),r.passes[p]);
   roll.push(csv([v,mode,p,...point(r.passes[p])]));
  }
  assert.deepEqual(add(passes.slice(0,4).map(k=>r.passes[k])),r.hud);
  assert.deepEqual(add(passes.map(k=>r.passes[k])),r.all);
 }
}
mkdirSync(dest,{recursive:true});
for(const v of ids)writeFileSync(join(dest,v+'.passes.json.gz'),gzipSync(readFileSync(join(src,v+'.passes.json'))));
writeFileSync(join(dest,'families.csv'),full.join('\n')+'\n');
writeFileSync(join(dest,'passes.csv'),roll.join('\n')+'\n');
writeFileSync(join(dest,'groups.json'),JSON.stringify(views,null,2)+'\n');
const doc=['# Garrison Wall · T-045 · Submitted geometry','','[Camera pairs](sheet.jpg) compare B13 with the B15 station. No occlusion or detail changes were made for the counter. The station itself has gained finishes since B13.','','**Calls / triangles** at 1920 × 1080. Live Wall 8 on the B15 station page. All three final frames reconcile to the engine. Snapshots include the final frame and the one with most HUD triangles. [All mesh families](families.csv), [all pass totals](passes.csv), [grouped records](groups.json). The compressed trace beside each table is the original counter record.','','| Pass | Neon | Gate | Exchange gate |','|---|---:|---:|---:|'];
for(const [k,name] of [['eye','Camera'],['nearShadow','Near shadow'],['farShadow','Far shadow'],['bounce','Bounce'],['hud','**HUD sum**'],['other','Motion vectors'],['screen','Screen effects'],['all','**All draws**']]){
 doc.push('| '+name+' | '+ids.map(v=>show(views[v].last.passes[k]||views[v].last[k])).join(' | ')+' |');
}
doc.push('','The HUD counts the first four passes. Motion vectors use indexed draws outside that sum. Screen effects use non-indexed triangles. Compute dispatches do not issue triangles. A zero for a cached pass means the renderer did not refresh it on that frame.','','**Index match.** The browser inserts 404 drone meshes between dronestreak and dronegrit. Their index interval is [7,134, 1,972,278), so later static offsets advance by 1,965,144. The split checks each submitted range against its instance record. The three last and three peak frames account for 36,415 draws. No unmatched range remains.','','| Capture | Complete frames | Peak HUD | Peak far shadow | Peak bounce |','|---|---:|---:|---:|---:|');
for(const [v,count] of initial){
 const p=views[v].peak;
 doc.push('| ['+v+']('+v+'.passes.json.gz) | '+count+' | '+[p.hud,p.passes.farShadow,p.passes.bounce].map(show).join(' | ')+' |');
}
doc.push('','## Candidate savings for the camera only','','Each column uses the lower count across the two snapshots for each group. The combined row adds the three disjoint sets. Calls and triangles each take their own minimum, so these sums need not describe one frame. The exact membership can change between frames. These are potential reductions requiring a moving-camera test and a renderer decision. No work has been removed. The separate family ledger gives entirely outside calls their own status.','','| Hidden groups | Neon | Gate | Exchange gate |','|---|---:|---:|---:|');
const sums=ids.map(()=>[]);
for(const [label,keys] of candidates){
 const values=ids.map((v,i)=>{
  const q=['last','peak'].map(mode=>add(keys.map(k=>views[v][mode].groups.eye[k]?.hidden)));
  const floor={calls:Math.min(q[0].calls,q[1].calls),triangles:Math.min(q[0].triangles,q[1].triangles)};
  sums[i].push(floor);return show(floor);
 });
 doc.push('| '+label+' | '+values.join(' | ')+' |');
}
doc.push('| Combined estimate | '+sums.map(x=>show(add(x))).join(' | ')+' |','','Wall skins offer the largest reduction in calls. Start with walls behind opaque cores. The risk is losing a visible reveal or a side face at grazing angles. Low blocks and fixed equipment have more triangles per call. Moving gear must stay. The last group combines landmarks, rigging, spans, cables, plant rooms, back walls and halls. Split long pieces at solid breaks first to keep their silhouettes. Never remove an off-camera caster from a shadow pass on this evidence.','','Each choice needs view-dependent selection in the shared renderer. Seek review before implementation. The mask is evaluated at fixed poses. In the ledger, inView means at least one static depth witness. Uncertain groups, moving ranges and unmodelled materials stay. Outside and hidden refer to the player camera even when a shadow uses the same geometry. Extra light passes and differences in frame rate are separate questions.');
writeFileSync(join(dest,'metrics.md'),doc.join('\n')+'\n');
console.log(doc.slice(6,14).join('\n'),sums.map(x=>show(add(x))));
