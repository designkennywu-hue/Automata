// T-097. Match fixed views and attach separate pass counts. No timing from pictures.
import {src,json} from './idle-city-base.mjs';
import {writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const dir=src+'/chunk/shots/city/B33',tmp='/tmp/astra-b33/leaves';
const keys=json(dir+'/boot.json').terms.map(s=>s.split(',')[0]);
const pics=[],links=[],metrics=[];
const pair=a=>a.join(' / ');
const table=(a,key)=>a.map(o=>pair(o.last[key])).join(' → ');
for(const [id,key] of [...keys.map(k=>['',k]),['rain-',keys[0]]]){
 const data=['control','new'].map(tag=>{
  const stem=id+tag+'/'+key,pass=stem+'.passes.json',s=json(dir+'/'+pass);
  assert.deepEqual(s.inner,[1920,1080]);assert.equal(s.adaptive,false);assert.deepEqual(s.errors,[]);
  assert.equal(s.view,key);assert.equal(s.biome,'city');
  assert.deepEqual(s.engine,s.last.totals);
  pics.push(dir+'/'+stem+'.jpg');
  links.push('['+tag+']('+pass+')');
  return s;
 });
 metrics.push('| '+id+key+' | '+['eye','nearShadow','farShadow','bounce'].map(k=>table(data,k)).join(' | ')+' | '+links.splice(0).join(' · ')+' |');
}
const live=existsSync(dir+'/move-new/approach.json');
if(!live){
 for(const i of [575,525,500,475,450,425,400,350,325,275,250,225]){
  const h=['steps-control','steps-new'].map(k=>json(dir+'/'+k+'/m'+i+'.passes.json'));
  for(const a of h){
   assert.equal(a.view,'m'+i);assert.deepEqual(a.inner,[1920,1080]);assert.deepEqual(a.errors,[]);assert.equal(a.adaptive,false);
  }
  metrics.push('| '+i/10+' m | '+['eye','nearShadow','farShadow','bounce'].map(k=>table(h,k)).join(' | ')+' | [control](steps-control/m'+i+'.passes.json) · [trial](steps-new/m'+i+'.passes.json) |');
 }
}
const approach=live?['move-control','move-new'].map(k=>json(dir+'/'+k+'/approach.json')):[];
if(live){
const hashes=json(dir+'/boot.json');
assert.deepEqual(approach.map(x=>x.hash),[hashes.control,hashes.hash]);
assert.deepEqual(approach[0].shots.map(x=>x.pose),approach[1].shots.map(x=>x.pose));
}
const different=!live?[]:approach[0].frames.filter((q,i)=>{const r=approach[1].frames[i];assert.equal(q.s,r.s);return q.draws!==r.draws||q.triangles!==r.triangles});
const save=(p,text)=>writeFileSync(p,text+'\n');
save(dir+'/passes.md',['# City · Paper and Ink · fixed 1080p','Each entry gives triangles / calls before → after. Links include peaks and the verified size. A zero means the pass did not refresh on the selected frame.','| Camera | Eye | Near shadow | Wide shadow | Bounce | Raw |','|---|---|---|---|---|---|',...metrics,'',!live?'The extra twelve pairs are settled stills. Continuous motion remains open.':different.length+' of 161 moving poses differ in submission totals. [Control](move-control/approach.json) · [Trial](move-new/approach.json).'].join('\n'));
function sheet(name,items,w,h){
 const list=tmp+'/'+name+'.txt',out=tmp+'/'+name;
 save(list,items.join('\n'));
 execFileSync('swift',['-module-cache-path','/tmp/astra-b28/modcache',src+'/tools/proofs.swift',list,out,'2',String(items.length/2),w,h]);
 execFileSync('cp',[out+'/proof-1.jpg',dir+'/'+name+'.jpg']);
}
sheet('sheet',pics,755,450);
if(live)sheet('flight',approach[0].shots.flatMap(s=>['move-control','move-new'].map(k=>dir+'/'+k+'/'+s.file)),460,282);
console.log('Matched dry and rain views, route and separate passes.',live?different.length:'unverified','route differences');
