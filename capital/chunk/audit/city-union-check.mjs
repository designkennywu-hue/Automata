// B24. Reload all sources in separate processes to avoid static global mesh state.
// Compare the actual post-build data, including older lease and dispatch details.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
import {file,manifest} from './city-union-survey.mjs';
import {ready,json,save,read,repo} from './school-court-base.mjs';
import {drive} from './linen-entry-drive.mjs';
import {cameras} from './audit-cameras.mjs';
const {folder,root,fixtures}=json(file),{delta}=json(manifest);
const hash=d=>createHash('sha256').update(JSON.stringify(d)).digest('hex');
const role=process.argv[2],ref=role?fixtures[role]+'/capital':root;
ready();
if(!role)for(const k of Object.keys(fixtures)){
 ready();execFileSync(process.execPath,[process.argv[1],k],{stdio:'inherit'});
}
process.env.ROOT=ref;
await import('./passage-dom.mjs');
const {load}=await import('./load.mjs'),L=await load('city',8),w=L.world,all=cameras(w,'city');
const path=k=>folder+'/'+k;
const row=(d,i,n=1)=>d.subarray(12*i,12*(i+n));
const info={leases:hash(w.retail),plots:hash(w.log.plots),traffic:hash([w.traffic.movers,w.traffic.tables]),
 jobs:hash(w.interiors.map(f=>[f.property?.id,f.x,f.y,f.z,f.a,f.keys,f.pickup,f.intake,f.cleanup,f.marks])),
 lamps:w.lights.length/12,rows:w.copies,draws:w.draws.length,all};
if(role){
 save(path(role+'-source.json'),info);
 for(const [name,v] of [['data',w.data],['lights',w.lights]])writeFileSync(path(role+'-'+name+'.bin'),v);
 process.exit(0);
}
const refData=(k,field='data')=>{
 const b=readFileSync(path(k+'-'+field+'.bin'));
 return new Float32Array(b.buffer,b.byteOffset,b.length/4);
};
const sources=Object.fromEntries(Object.keys(fixtures).map(k=>[k,json(path(k+'-source.json'))]));
const before=sources.joined,summary={rows:info.rows,draws:info.draws,lights:info.lamps,leases:w.retail.length};
for(const k of ['leases','jobs','plots','traffic'])assert.equal(info[k],before[k],k);
assert.equal(summary.leases,1288);
const D=w.data,base=refData('joined'),A=refData('lanes'),H=refData('linen');
const first=w.linenTrial.start,road=w.schoolLanes.first;
assert.deepEqual([first,road,w.copies],[before.rows,before.rows+1831,before.rows+2595]);
const extra=({install:t},prior,start)=>{
 const a=row(prior,t.from,t.rows),b=row(D,start,t.rows);
 assert.equal(a.length,t.rows*12);
 const bad=[];for(let j=0;j<a.length;j++)if(a[j]!==b[j])bad.push([j/12|0,j%12,a[j],b[j]]);
 console.log('Added pieces',start,t.rows,'differences',bad.length,bad.slice(0,3));assert(!bad.length);
};
extra(delta.linen,H,first);extra(delta.lanes,A,road);
const changed=new Set(),bad=[];
for(let i=0;i<first;i++)if(row(base,i).some((x,j)=>x!==D[i*12+j]))changed.add(i);
for(const [id,layer] of Object.entries(delta)){
 for(const t of layer.delta){
   const key=layer.off[t.i]??t.i;
   if(!row(D,key).every((v,j)=>v===t.after[j]))bad.push([id,t.i,key]);
   changed.delete(key);
 }
}
const fail=[];
for(const i of changed)if(!row(D,i).every((v,j)=>v===A[12*i+j]))fail.push(i);
console.log('Changed records',bad.length,bad.slice(0,6),'other heights',changed.size,fail.length,fail.slice(0,6));
assert(!bad.length&&!fail.length);
const rise=json('/tmp/astra-b22/steps/rise-w2otlY/steps-check.json').placements;
const heightIds=new Set(rise.records.flatMap(t=>[t.cap,...t.roof]));
for(const i of heightIds)assert.deepEqual(row(D,i),row(A,i));
summary.extraHeights=changed.size;
const counts={};
for(const [name,s] of Object.entries(sources)){
 const want=Object.keys(s.all).filter(k=>name==='joined'||(name==='lanes'?/^school/:/^ln/).test(k));
 const unmatched=want.filter(k=>hash(s.all[k])!==hash(all[k]));
 console.log(name,want.length,'moved',unmatched.length,unmatched.slice(0,4));
 for(const k of unmatched)assert.deepEqual(all[k],s.all[k],k);
 counts[name]=want.length;
}
summary.poses=counts;
assert.deepEqual(row(w.lights,0,84),refData('joined','lights'));
assert.deepEqual(row(w.lights,84,23),row(refData('linen','lights'),13,23));
assert.equal(w.linenDusk.first,107);assert.equal(w.schoolLanes.off,128*48);
const code=read(repo+'/chunk/audit/linen-home-check.mjs');
const outing=new Function('return '+code.slice(code.indexOf('function outing('),code.indexOf('import {fittings}')))();
for(const key of ['drive','visits']){
 ready();
 const trial=drive(L,120,key==='drive'?null:outing),control=json(fixtures.linen+'/'+key+'.json');
 console.log(key,trial.ok,trial.ticks,trial.corrected,trial.park?.error,trial.park?.heading,trial.back?.error);
 assert(trial.ok&&trial.residual===0&&trial.corrected===0);
 for(const k of ['ticks','park','back','track','visits'])assert.equal(hash([trial[k]]),hash([control[k]]),k);
 summary[key]={ticks:trial.ticks,metres:trial.metres,park:trial.park.error,heading:trial.park.heading,back:trial.back.error,visits:trial.visits?.length};
}
const layout=json(path('layout.json')),prior=json(fixtures.linen+'/after-repeat.json');
assert(!layout.streets.added.length&&layout.repeat.added.every(k=>prior.pairs.includes(k)));
const cups=layout.overlap.added.map(({t})=>[t.mesh,t.at,t.other.mesh,t.other.at,t.metres]);
assert.equal(cups.length,2);
assert.deepEqual(cups,json(fixtures.linen+'/layout.json').overlap.added.map(({t})=>[t.mesh,t.at,t.other.mesh,t.other.at,t.metres]));
const diff={};
for(const f of readdirSync(path('before')).filter(f=>f.endsWith('.png'))){
 const load=k=>inflateSync(readFileSync(path(k+'/'+f)).subarray(41,-16));
 const a=load('before'),b=load('cpu');assert.equal(a.length,b.length);
 const pixels=a.length%3841===0?1280:960;
 const skip=pixels*3+1;let n=0,total=0;
 assert.equal(a.length%skip,0);
 for(let i=0;i<a.length;i+=skip){
   assert(a[i]===0&&b[i]===0);
   for(let j=i+1;j<i+skip;j+=3){
     if(a[j]!==b[j]||a[j+1]!==b[j+1]||a[j+2]!==b[j+2])n++;
     total++;
   }
 }
 diff[f]=[n,total];assert(n<total*.01);
}
summary.diff=diff;
console.log('Verified union',summary);
save(path('proof.json'),summary);
