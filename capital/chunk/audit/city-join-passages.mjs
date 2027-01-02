// T-065. Verify the joined source against the B21 CPU record. Read the
// actual draw/lease/light arrays after both overlays. No page reads.
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {frame} from './passage-model.mjs';
import {truth} from './truth.mjs';
import {pairs,segment} from './campus-west-mesh.mjs';
import {drive} from './city-join-passage-drive.mjs';
const read=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(read(f));
const trial=process.argv.find(t=>t.startsWith('--trial='))?.slice(8);
const ref='/tmp/astra-b21/diner/qa',out=trial?join(json(trial).folder,'passages'):'/tmp/astra-b22/qa-passages',home='/tmp/astra-b22/joined';
const src=join(import.meta.dirname,'../..'),site=trial?{...json(join(home,'stage.json')),root:json(trial).root}:json(join(home,process.argv.includes('--theatre')?'stage.json':'paths.json')),after=ref+'/after';
const hold=()=>assert(!readdirSync(join(src,'../Plan/collab')).some(k=>/^B\d+\.(ready|reviewing)$/.test(k)));
hold();mkdirSync(out,{recursive:true});
const save=(k,v)=>writeFileSync(out+'/'+k+'.json',JSON.stringify(v,null,2)+'\n');
const baseline=process.argv.includes('--baseline');
if(!baseline&&!existsSync(out+'/candidates.json'))execFileSync(process.execPath,[process.argv[1],...process.argv.slice(2),'--baseline'],{stdio:'inherit'});
process.env.ROOT=baseline?site.source:site.root;process.env.TMPDIR=out;
await import('./passage-dom.mjs');
const file='/src/chunk/passage-city.json',base=json(site.source+file),edits=json(site.root+file);
assert.equal(site.source,'/tmp/astra-b21/diner/after/capital');
const prev=json(after+'/qa.json'),state=json(after+'/state.json'),oldDrive=json(after+'/drives.json');
const survey=json(ref+'/survey.json'),chg=json(ref+'/changes.json'),eyes=json(after+'/views.json');
if(trial&&!baseline)await import('./passage-dom.mjs');
const {load}=trial&&!baseline?await import('./load.mjs'):await import(pathToFileURL(process.env.ROOT+'/chunk/audit/load.mjs'));
const L=await load('city',8),{world:w,W}=L,D=w.data;
function identities(list){
 const lookup=new Map();
 for(const {id} of list)lookup.set(id,null);
 for(const d of w.draws)for(let i=d.first;i<d.first+d.count;i++)if(lookup.has(i))lookup.set(i,d.mesh);
 return list.map(({id,T})=>[JSON.stringify([lookup.get(id),...T.a.toArray(),...T.b.toArray(),...T.c.toArray()]),id]);
}
if(baseline){
 const replay=drive(L,chg,a=>save('candidates',identities(a)),false);
 assert.equal(replay.nearby,oldDrive.nearby);
 process.exit(0);
}
const b=json(ref+'/edits.json'),priorN=b.expected.copies-base.expected.copies;
const fleet=w.draws.filter(d=>d.mesh.startsWith('drone-')),n=fleet.length;
assert.equal(n,priorN);assert.equal(n,694);
assert.equal(w.passageTrial.start,edits.expected.copies+n);assert.equal(w.passageTrial.firstLamp,base.expected.lamps);
assert.equal(edits.expected.pool,base.expected.pool);
assert.deepEqual(w.draws.filter(d=>d.mesh.startsWith('drone')).map(d=>[d.mesh,d.first,d.count]),state.drone);
const bank=w.passageTrial.firstLamp,first=w.passageTrial.start,end=first+edits.append.length/12;
assert.equal(end,w.junction63.first);assert.equal(end-first,chg.names.length);
assert.deepEqual(edits.append,base.append);assert.deepEqual(edits.lamps,base.lamps);
assert.deepEqual(D.subarray(12*first,12*end),new Float32Array(base.append));
const lamps=new Float32Array(base.lamps),lightEnd=12*bank+lamps.length;
assert.deepEqual(w.lights.subarray(12*bank,lightEnd),lamps);
assert(w.courtLights.start>=lightEnd*4&&w.lights.byteLength>=w.courtLights.start+48*w.courtLights.count);
const shift=first-b.expected.copies;
assert.equal(shift,-96);
for(const t of chg.names)t.k+=shift;
assert.deepEqual(chg.paths,json('/tmp/astra-b21/diner/changes.json').paths);
const placed=w.draws.filter(d=>d.first>=first&&d.first<end);
assert.deepEqual(placed,b.newDraws.map(d=>({...d,first:d.first+shift})));
const active=new Map();
for(const d of w.draws){
 assert(d.first>=0&&d.count>=0&&d.first+d.count<=w.copies);
 if(d.first>=first&&d.first<end)assert(d.count&&L.MESH[d.mesh]?.count&&d.first+d.count<=end);
 for(let i=d.first;i<d.first+d.count;i++)active.set(i,d);
}
// Resolve each target from mesh plus all 12 authored values, independently
// of address.json. Compare the installation map only after matching.
const sig=([,m,row])=>m+'|'+row.map(Math.fround).join('|');
const idx=new Map(edits.targets.map(t=>[sig(t),t[0]]));
const moved=Object.fromEntries(base.targets.map(t=>[t[0],idx.get(sig(t))]));
assert.equal(idx.size,460);assert.deepEqual(moved,json(home+'/address.json').ids);
const off=i=>i>=edits.expected.pool?i+n:i;
const remap=i=>{assert(Number.isInteger(moved[i]),'Missing target '+i);return off(moved[i])};
assert.deepEqual(base.remove.map(remap),edits.remove.map(off));
for(const i of base.remove)assert(!active.has(remap(i)),'Retired row still drawn '+i);
assert.deepEqual(base.modify.map(t=>({...t,i:moved[t.i]})),edits.modify);
for(const {i,row} of base.modify){
 const j=remap(i);assert(active.has(j));assert.deepEqual(D.slice(12*j,12*j+12),new Float32Array(row));
}
for(const t of survey.treeMoves){
 const i=remap(t.i>=base.expected.pool?t.i-priorN:t.i),row=D.subarray(12*i,12*i+3);
 assert.equal(active.get(i)?.mesh,t.m);
 assert(Math.hypot(row[0]-t.source[0]+t.p[0]-t.to[0],row[2]-t.source[2]+t.p[1]-t.to[1])<.001);
}
const west=frame(1674),east=frame(1677),report={site:site.root,fleet:n,first,end,bank,lightEnd:lightEnd/12,
 rangeCount:placed.length,targets:idx.size,removed:base.remove.length,modified:base.modify.length,
 planting:survey.treeMoves.length,signs:[],corrections:{},issues:[]};
const {min,max,abs,hypot}=Math;
for(const t of prev.signs){
 const i=moved[t.i]??t.i,at=i*12,[u,v]=west.local(D[at],D[at+2]);
 assert(active.has(i)&&D[at+7]===71&&D[at+11]===t.slot&&hypot(u-t.u,v-t.v)<.001);
 report.signs.push({i,slot:t.slot,u,v});
}
const shop=json(src+'/research/campus-register.json').leases;
assert.equal(shop.length,117);assert.equal(w.retail.length,1288);
const all=w.retail.map(t=>[t.id,t.x,t.y,t.z,t.use]);
assert.deepEqual(all,state.allLeases,'Retail records changed');
for(const t of shop){
 const match=w.retail.filter(r=>r.id===t.lease);
 assert(match.length===1&&match[0].use===t.use&&hypot(match[0].x-t.point[0],match[0].z-t.point[1])<.001,t.lease);
}
report.leases=w.retail.length;report.tracked=shop.length;
const move=L.cameraCollision(W);
for(const [k,t] of Object.entries(eyes)){
 assert.deepEqual(w.shotsExtra[k],t);
 const p=[t.x,t.y,t.z];report.corrections[k]=hypot(...move(p,p).map((v,i)=>v-p[i]));
}
assert.deepEqual(report.corrections,prev.corrections);
save('placements',report);console.log('Matched leases, placements, lights and views',report.leases,report.tracked,first,end);
hold();
const trips=drive(L,chg,list=>{
 const left=new Map(),added=[];
 for(const [k,i] of json(out+'/candidates.json')){
   if(!left.has(k))left.set(k,[]);
   left.get(k).push(i);
 }
 for(const [k,i] of identities(list)){
   if(left.get(k)?.length)left.get(k).pop();else added.push([JSON.parse(k),i]);
 }
 const removed=Array.from(left,([k,ids])=>ids.map(i=>[JSON.parse(k),i])).flat();
 save('candidate-delta',{added,removed});
 report.candidateDelta={added:added.length,removed:removed.length,oldRows:[...new Set(removed.map(([t,id])=>t[0]+' '+id))]};
 assert.equal(added.length,0,'Unexpected new path triangles');
 assert(removed.every(([t,id])=>t[0]==='bankGrass'&&id===426678),'Unexpected missing path triangles');
});save('drives',trips);
assert.deepEqual(trips.issues,[]);assert.equal(Object.keys(trips.drives).length,32);
const runs=Object.values(trips.drives),sum=k=>runs.reduce((s,r)=>s+r[k],0);
for(const [k,r] of Object.entries(trips.drives)){
 const prior=oldDrive.drives[k];
 for(const f of ['loaded','ticks','halts','columns','sweeps','far','back'])assert.deepEqual(r[f],prior[f],k+' '+f);
 assert(r.far<.048&&r.back<.048&&r.halts.every(h=>h.error<.048));
}
report.cargo={runs:runs.length,loaded:runs.filter(r=>r.loaded).length,ticks:sum('ticks'),sweeps:sum('sweeps'),
 columns:sum('columns'),maxEnd:max(...runs.map(r=>r.far)),maxReturn:max(...runs.map(r=>r.back)),nearby:trips.nearby};
console.log('Cargo',report.cargo);
// Use exactly the B21 floor, door, fixture, link and sight probes. The
// newly appended school's lamp bank begins after the passage's 20 rows.
hold();
const verifier=read(join(import.meta.dirname,'passage-city-check.mjs'));
const section=(a,b)=>{
 const lo=verifier.indexOf(a),hi=verifier.indexOf(b,lo+1);assert(lo>0&&hi>lo);
 return verifier.slice(lo,hi);
};
const tests=[
 section('const columns=truth(L)','report.lamps=[];'),
 'report.lamps=[];',
 section('for(const t of chg.fixtures)','// Moving between'),
 section('report.links=[];', 'report.issues=issues;'),
 'return issues;'
].join('\n');
const env={truth,L,report,corrections:report.corrections,west,east,W,w,min,max,hypot,abs,chg,json,old:'/tmp/astra-b16/passages/after',pairs,segment,eyes,frame,D};
report.issues=new Function(...Object.keys(env),tests)(...Object.values(env));
save('qa',report);assert.deepEqual(report.issues,[]);
for(const k of ['band','links','lamps'])assert.deepEqual(report[k],prev[k],k);
for(const r of prev.rays)for(const t of r.results)t.target+=shift;
assert.deepEqual(report.rays,prev.rays,'Sight lines changed');
const lights=w.lights.slice(),writes=[];
const visit=(eye,windows)=>{
 w.air({windows,sky:windows>.5?.55:1.75},{},eye,.2);
 w.lamps(eye,(offset,data)=>{
   assert(offset%4===0&&offset+data.byteLength<=lights.byteLength);
   assert(offset>=lightEnd*4||offset+data.byteLength<=bank*48,'Lamp write in passage bank');
   writes.push([offset,data.byteLength]);lights.set(data,offset/4);
 });
 assert.deepEqual(lights.slice(12*bank,lightEnd),lamps);
};
for(const t of [...Object.values(eyes),...w.interiors.slice(0,14),...Object.values(eyes)])visit([t.x,t.y,t.z],t.mood==='night'?1:.06);
for(const k of ['schoolRoadNight','schoolair','junction','junctionTurn','drumLane-night','dinerCounter-day']){
 const t=w.shotsExtra[k];assert(t,k);visit([t.x,t.y,t.z],/night/i.test(k)?1:.06);
}
assert(writes.some(([o])=>o===w.courtLights.start)&&writes.some(([o])=>o<48*bank));
report.writes=writes;
report.summary={floor:Object.values(report.band).reduce((n,r)=>n+r.slots,0),doors:report.band[1674].doors,
 linkChecks:report.links.reduce((n,r)=>n+r.n,0),fixtures:report.lamps.length,lightsWritten:writes.length,
 sightGroups:report.rays.length,clear:report.rays.flatMap(r=>r.results).filter(t=>t.clear).length};
save('qa',report);
console.log('Joined passage QA passed',report.summary,report.candidateDelta);
