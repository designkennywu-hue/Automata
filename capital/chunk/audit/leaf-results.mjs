import assert from 'node:assert/strict';
import {existsSync,writeFileSync} from 'node:fs';
import {json,save,src,hold} from './idle-city-base.mjs';
const dir=src+'/chunk/shots/city/B35',sets=json(dir+'/startup.json').pairs;
const root='/tmp/astra-b35/leaves';
const result={},lines=['# Matched foliage pictures at 1920 × 1080','','Each entry uses the last settled primary camera sample. The raw files keep the shadow and bounce counts separate. Moving traffic can change the number of submitted triangles.','','| Camera | Original triangles | Trial triangles | Original calls | Trial calls |','|---|---:|---:|---:|---:|'];
let n=0;
for(const mood of ['day','night']){
 const proofs=[];
 for(const [biome,q] of Object.entries(sets)){
  const name=q.view+'-'+mood,make=t=>biome+'-'+t+'/'+name;
  const keys=['control','trial'].map(make);
  if(keys.some(k=>!existsSync(dir+'/'+k+'.jpg')))continue;
  const pair=keys.map(k=>{
   const file=k+'.passes.json',r=json(dir+'/'+file);
   assert.equal(r.biome,biome);assert.equal(r.view,name);
   assert.deepEqual(r.errors,[]);assert.deepEqual(r.inner,[1920,1080]);assert.equal(r.adaptive,false);
   for(const pass of ['nearShadow','farShadow','bounce','eye'])assert.equal(r.last[pass].length,2);
   return {file,passes:r.last,copies:r.copies,ranges:r.ranges};
  });
  const [a,b]=pair.map(p=>p.passes.eye);
  result[name]={pair,triangles:b[0]-a[0],calls:b[1]-a[1]};
  lines.push('| '+name+' | ['+a[0]+']('+keys[0]+'.passes.json) | ['+b[0]+']('+keys[1]+'.passes.json) | '+a[1]+' | '+b[1]+' |');
  if(a[1]!==b[1]||pair[0].copies!==pair[1].copies)console.log('Investigate',name,a,b,pair.map(r=>r.copies));
  proofs.push(...keys.map(k=>dir+'/'+k+'.jpg'));
  n++;
 }
 if(!process.argv.includes('--partial'))writeFileSync(root+'/'+mood+'.list',proofs.join('\n')+'\n');
}
console.log(n,'settled pairs',Object.values(result).filter(r=>r.calls===0).length,'same calls');
if(!process.argv.includes('--partial')){
 hold();
 assert.equal(n,22);
 save(dir+'/matched.json',result);
 writeFileSync(dir+'/counts.md',lines.join('\n')+'\n');
}
