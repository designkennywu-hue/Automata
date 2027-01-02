// From capital after the two isolated look.mjs profile=skin captures.
// Reconcile the two live recordings before labelling any results.
import {readFileSync,writeFileSync,mkdirSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {paths} from './skin-sweep.mjs';
const before='chunk/shots/wall/timeSkin18-before',after='chunk/shots/wall/timeSkin18-after',out='chunk/shots/wall/reviewSkin18';
const json=(folder,key)=>JSON.parse(readFileSync(join(folder,key+'.json')));
const round=x=>Number(x.toFixed(4));
const p=(a,n=.5)=>a.slice().sort((x,y)=>x-y)[Math.ceil(n*a.length)-1];
const fixed=['gate','exchangeGate','neon'];
const groups=[['fixed',fixed]];
const results={};
for(const key of fixed){
 const [a,b]=[before,after].map(dir=>json(dir,key+'.timing'));
 const frames=json(after,key+'.decision');
 assert.equal(frames.length,120);
 for(const v of [a,b]){
  assert.equal(v.frames,120);assert(!v.errors&&!v.error);assert.equal(v.view,key);
  assert.deepEqual(v.resolution,[1920,1080]);
 }
 const ms=frames.map(r=>r.ms);
 assert(frames.every(r=>r.mode==='all'&&r.enabled&&Number.isFinite(r.ms)));
 results[key]={saved:a.medianCalls-b.medianCalls,triangles:a.medianTriangles-b.medianTriangles,
   skipped:p(frames.map(r=>r.skipped)),ms:round(p(ms)),p95:round(p(ms,.95))};
}
for(const route of paths()){
 const key=route[0].label;
 for(const dir of [before,after]){
  const data=json(dir,key+'.sweep');assert.deepEqual(data.route,route);assert.equal(data.rows.length,route.length);
  assert(data.rows.every(([s,c,t],i)=>s===route[i].s&&c>0&&t>0));
 }
 const names=route.filter(q=>q.s%10===0).map(q=>key+'-'+String(q.s).padStart(3,'0'));
 for(let i=0;i<names.length;i+=6)groups.push([key+Math.floor(i/6),names.slice(i,i+6)]);
}
for(const [name,keys] of groups){
 const target=join(out,name);mkdirSync(target,{recursive:true});
 for(const dir of [before,after])for(const key of keys)assert(statSync(join(dir,key+'.jpg')).size>6000);
 execFileSync(process.execPath,['chunk/audit/sheet.mjs',before,after,target,...keys]);
 console.log(target+'/sheet.jpg');
}
console.log(results);
const proofs=json(after,'proof');
assert.deepEqual(proofs.map(q=>q.key),['gate','bridge','neonFixed','gateFixed','exchangeGateFixed']);
let replayed=0;
for(const {key,proof} of proofs){
 assert.equal(proof.frames,key==='gate'?601:key==='bridge'?801:16);
 assert.deepEqual(proof.visible,[]);assert.deepEqual(proof.empty,[]);
 assert(proof.total>0);replayed+=proof.total;
}
writeFileSync(join(out,'checks.json'),JSON.stringify({results,proofs,replayed},null,2)+'\n');
console.log(replayed,'replayed draws. No depth hits in the measured poses.');
assert(results.neon.saved>=1000&&results.gate.saved>=1000,'Keep open, measured reduction below 1,000 calls');
