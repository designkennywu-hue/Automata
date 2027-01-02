import {src,json} from './idle-city-base.mjs';
import {readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
for(const b of ['wall','city']){
 const base=src+'/chunk/shots/'+b+'/B42';
 const paths=['survey','second',...b==='city'?['kerb']:[]];
 const inputs=['commands','extra',...b==='city'?['kerb']:[]].map(f=>readFileSync('/tmp/astra-b42/'+f,'utf8').trim().split('\n').find(l=>l.startsWith('node chunk/look.mjs '+b+' ')));
 const table=[],dataset=[];
 for(const [i,dir] of paths.entries()){
  const names=inputs[i].split(' ').filter(x=>x.includes(',')).map(x=>x.split(',')[0]);
  const files=readdirSync(base+'/'+dir).filter(f=>f.endsWith('.jpg')).sort();
  assert.deepEqual(files,names.map(x=>x+'.jpg').sort());
  for(const name of names){
   const key=dir+'/'+name,f=key+'.passes.json',r=json(base+'/'+f);
   assert.deepEqual(r.inner,[1920,1080]);assert.equal(r.adaptive,false);
   assert.equal(r.biome,b);assert.deepEqual(r.errors,[]);assert.equal(r.view,name);
   assert(Number.isInteger(r.samples)&&r.samples>0);
   dataset.push({key,...r});
   const cols=['eye','nearShadow','farShadow','bounce'].map(k=>r.last[k].join(' / '));
   table.push('| ['+key+']('+key+'.jpg) | ['+cols[0]+']('+f+') | '+cols.slice(1).join(' | ')+' | '+r.copies+' / '+r.ranges+' |');
  }
 }
 const worst=i=>dataset.reduce((x,y)=>x.last.eye[i]>y.last.eye[i]?x:y);
 const meta=json('/tmp/astra-b42/'+b+'/catalog.json');
 const lines=['# K-02 · Fixed 1080p camera survey','',
  'Seed 8, unchanged B41 page. '+dataset.length+' captures at 1920 × 1080 internally, adaptive off, '+Math.min(...dataset.map(r=>r.samples))+'–'+Math.max(...dataset.map(r=>r.samples))+' counter samples per pose, no logged errors. Values below are triangles / draw calls in the last recorded frame. A zero shadow or bounce pass did no work on that frame. Open the main counts for peak pass records. No timing or memory inference.','',
  'Largest main triangle count in this set at '+worst(0).key+' ('+worst(0).last.eye[0].toLocaleString('en-US')+'). Most calls at '+worst(1).key+' ('+worst(1).last.eye[1].toLocaleString('en-US')+'). Includes diagnostic views with obstructions.','',
  'Offline world before live vehicle setup has '+meta.instances+' instances, '+meta.ranges+' ranges and '+meta.lights+' lamp records. No geometry, material, loading or engine change. Timing, memory, render-target activity, movement and remaining detail capacity are unverified.','',
  '| View | Main | Near shadow | Wide shadow | Bounce | Live instances / ranges |','|---|---:|---:|---:|---:|---:|',...table,'',
  '## Capture commands','', 'From capital, with the original seed and page. After a restore, substitute the pages directory printed by stage-freeze.mjs.','', '```sh',...inputs,'```',''];
 writeFileSync(base+'/counts.md',lines.join('\n'));
 console.log(b,lines[4],dataset.map(({key,last})=>key+' '+last.eye.join('/')).join(' '));
}
