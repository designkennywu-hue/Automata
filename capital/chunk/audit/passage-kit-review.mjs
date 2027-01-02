// Cross-check T-059 against accepted T-052 and the common pre-cut world.
import {readFileSync,statSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(readFileSync(p));
const dir='/tmp/astra-b20/',kit=read(dir+'kit/kit.json');
const walks=['dinerCourt','dinerCounter','dinerLane','drumLane','drumGarden','drumCourt'];
const grab=path=>{
 const p=dir+path+'/';
 const r=read(p+'results.json'),q=read(p+'after/qa.json');
 const local=r.extraLocal.after;
 assert.deepEqual(q.issues,[]);
 assert.equal(q.lamps.length,16);
 assert(q.links.length===4&&q.links.every(t=>!t.hits.length));
 assert.equal(r.cargo.trips,32);
 assert.equal(q.leases,117);assert.equal(q.currentLeases,1288);
 assert(Object.values(r.inherited).every(Boolean));
 for(const id of [1674,1677])assert.equal(q.band[id].blocked,0);
 const {hash,...samples}=local;
 return {r,q,samples,slots:read(p+'after/slots.json'),state:read(p+'after/state.json')};
};
const a=grab('qa'),b=grab('kit/qa');
for(const field of ['slots','state','samples'])assert.deepEqual(a[field],b[field],field);
for(const field of ['template','full','trims'])assert.deepEqual(a.r[field],b.r[field],field);
for(const field of ['band','lights','currentLeases','leases','infrastructure','droneRanges','lightSlots'])
 assert.deepEqual(a.q[field],b.q[field],field);
for(const field of ['trips','sweeps','columns','maxEnd','maxReturn'])assert.deepEqual(a.r.cargo[field],b.r.cargo[field]);
for(const field of ['before','after'])for(const [i,c] of a.r.extraLocal.matchedRays[field].entries()){
 const d=b.r.extraLocal.matchedRays[field][i];
 assert.deepEqual(c.holes,d.holes);assert.deepEqual(c.ghosts,d.ghosts);
}
const added=Object.fromEntries(['draws','copies','triangles'].map(k=>[k,b.q[k]-a.q[k]]));
assert.equal(added.draws,kit.groups.length);assert.equal(added.copies,kit.added);
assert.equal(added.triangles,12*kit.added);
const after=dir+'kit/after';
for(const file of ['src/chunk/passage-city.json','src/chunk/finish-look.js'])
 assert(statSync(after+'/city.html').mtimeMs>=statSync(after+'/capital/'+file).mtimeMs);
const pairs={};
for(const key of walks)for(const mood of ['day','night']){
 const name=key+'-'+mood,load=trial=>read(new URL('../shots/city/'+trial+'/'+name+'.timing.json',import.meta.url));
 const base=load('timeKit19-before');
 assert(!base.error&&!base.errors&&base.frames===120&&base.view===name);
 pairs[name]={base};
 if(process.argv.includes('--live')){
   const now=load('timeKit20-after');
   assert(!now.error&&!now.errors&&now.frames===120&&now.view===name);
   const delta=now.medianCalls-base.medianCalls;
   assert(delta<=60,name+' +'+delta);
   Object.assign(pairs[name],{now,delta});
 }
}
const result={added,turns:b.r.cargo,band:b.q.band,leases:b.q.currentLeases,tracked:b.q.leases,lamps:b.q.lamps.length,
 global:b.r.full,local:b.r.extraLocal.after,unchanged:b.r.inherited,groups:kit.groups,reference:pairs};
writeFileSync(dir+'kit/'+(process.argv.includes('--live')?'live':'checks')+'.json',JSON.stringify(result,null,2)+'\n');
console.log('Verified opening, inventory, collision scans, 32 cargo runs, 12 reference poses',added);
