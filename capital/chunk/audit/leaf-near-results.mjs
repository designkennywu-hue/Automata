import {json,save,src} from './idle-city-base.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir=src+'/chunk/shots/city/B37/',t=json(dir+'trees.json');
const rows=['# T-100 · Fixed 1080p comparisons','','Values show triangles / calls, first for the control then the trial. Near, wide and bounce values are independent passes.','',
 '| View | Main | Near | Wide | Bounce |','|---|---|---|---|---|'];
const results=[];
for(const [key,q] of Object.entries(t))for(const term of q.terms){
 const name=term.split(',')[0];
 const [a,b]=['control','trial'].map(label=>{
  const file=key+'-'+label+'/'+name+'.passes.json',r=json(dir+file);
  assert.equal(r.view,name);assert.equal(r.biome,key==='rain'?'city':key);
  assert.equal(r.adaptive,false);assert.deepEqual(r.inner,[1920,1080]);assert.deepEqual(r.errors,[]);
  return {file,counts:r.last,copies:r.copies,ranges:r.ranges};
 });
 const delta=b.counts.eye[1]-a.counts.eye[1];
 assert.equal(b.copies,a.copies);
 rows.push('| '+key+' '+name+' | '+['eye','nearShadow','farShadow','bounce'].map(k=>[a,b].map(v=>v.counts[k].join(' / ')).join(' → ')).join(' | ')+' |');
 results.push({key,name,a,b,delta});
}
assert.equal(results.length,12);
console.log(results.length,results.filter(r=>r.delta!==0).map(r=>[r.key,r.name,r.delta]));
save(dir+'matched.json',results);
writeFileSync(dir+'counts.md',rows.join('\n')+'\n');
