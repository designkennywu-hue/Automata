// Separate append-only regression fixture. The B12 campus mockup does
// not contain the detailed B7 rooms. Keep its original colliders, add
// every changed instance, and require all campus visits to be identical.
// This deliberately tests obstruction only. Never build this overlay.
import {readFileSync,writeFileSync,existsSync,cpSync,symlinkSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const campus=process.env.LEASE_CAMPUS??'/tmp/astra-b12/campus';
const source=campus+'/after',shops='/tmp/astra-b13/shops',folder=shops+'/campus-check',root=folder+'/capital';
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const q=read(shops+'/after/capital/src/chunk/trial.json'),edit=read(shops+'/changes.json');
const from=read(campus+'/checks.json'),file=root+'/src/chunk/campus-mass.json';
mkdirSync(root,{recursive:true});
for(const f of ['src','package.json','chunk'])cpSync(source+'/capital/'+f,root+'/'+f,{recursive:true});
for(const f of ['node_modules','capital/node_modules','drone'])if(!existsSync(folder+'/'+f))
  symlinkSync(source+'/'+f,folder+'/'+f,'dir');
const spec=read(file),initial=spec.draws.length,slopes={};
for(const [i,d] of q.draws.entries())if(i>=edit.base||edit.modified.includes(i)){
  const first=spec.draws.length;
  spec.draws.push({...d,first});spec.data.push(...q.data.slice(12*i,12*i+12));
  if(q.rails[d.mesh])slopes[d.mesh]=q.rails[d.mesh];
}
assert.equal(spec.draws.length-initial,edit.added+edit.modified.length);
assert.equal(Object.keys(slopes).length,2);
writeFileSync(file,JSON.stringify(spec));
const code=root+'/src/chunk/interiors.js',s=readFileSync(code,'utf8'),hook='function campusMass(w){';
assert.equal(s.split(hook).length,2);
writeFileSync(code,s.replace(hook,hook+'\nfor(const [k,faces] of Object.entries('+JSON.stringify(slopes)+'))campusLay(k,faces);'));
process.env.ROOT=root;
const {load}=await import('./load.mjs'),{roundTrip}=await import('./civic-routes.mjs');
const L=await load('city',8),id=(x,z)=>[x,z],frame={local:id,at:id,y:10};
const trips={},changed=[];
for(const [name,path] of Object.entries(from.paths)){
  const {metres,...before}=from.trips[name];
  assert(!before.failure,name+' missing original trip');
  let after;
  try{after=roundTrip(L,frame,path,L.W.floor(...path[0],10.4))}catch(e){after={failure:e.message}}
  trips[name]=after;
  if(JSON.stringify(before)!==JSON.stringify(after))changed.push({name,before,after});
}
const report={added:spec.draws.length-initial,trips,changed};
writeFileSync(folder+'/checks.json',JSON.stringify(report,null,2));
console.log('Campus controls',Object.keys(trips).length,'changes',changed.length,'fixtures',report.added);
assert.deepEqual(changed,[]);
