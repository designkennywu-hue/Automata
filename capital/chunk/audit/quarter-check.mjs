// Prove the composed City sources against both B26 controls, including
// the geometry behind the moved service boxes and both drives.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {writeFileSync,readFileSync} from 'node:fs';
import {hold,read,json,save,digest,src} from './idle-city-base.mjs';
import {home} from './quarter-stage.mjs';
import {current,inventory as vehicleFiles} from './quarter-fleet.mjs';
import {cameras} from './audit-cameras.mjs';
import {drive} from './linen-entry-drive.mjs';
import './passage-dom.mjs';
hold();
const c=json(current+'/paths.json'),prior=process.argv[2]==='--ward',at=k=>join(c.folder,k);
if(!prior)execFileSync(process.execPath,[process.argv[1],'--ward'],{stdio:'inherit'});
process.env.ROOT=prior?c.source:c.root;
assert.equal(digest(c.ref+'/capital/src/fleet.js'),json(home+'/inputs.json').hall.fleet);
for(const root of [c.sourceFolder,c.folder,join(src,'..')])assert.deepEqual(vehicleFiles(root),c.vehicles);
assert.equal(digest(c.pages+'/city.html'),c.pageHash);
for(const tree of [c.source,c.root,src])
 assert.equal(digest(tree+'/src/fleet.js'),c.fleet);
const L=await(await import('./load.mjs')).load('city',8),w=L.world,D=w.data;
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const meta={jobs:hash(w.interiors.map(t=>[t.property?.id,t.x,t.y,t.z,t.a,t.keys,t.pickup,t.intake,t.cleanup,t.marks])),
 traffic:hash([w.traffic.tables,w.traffic.movers]),leases:hash(w.retail),plots:hash(w.log.plots),
 fittings:hash(w.linenFinish),school:hash(w.schoolLanes),street:hash(w.wardStreet)};
const code=read(src+'/chunk/audit/linen-home-check.mjs');
const outing=new Function('return '+code.slice(code.indexOf('function outing('),code.indexOf('import {fittings}')))();
const trips={};
for(const key of ['drive','visits']){
 hold();
 const t=drive(L,120,key==='drive'?null:outing);
 const path=at('ward-'+key+'.json');
 console.log(prior?'B26 with current fleet':'B27',key,t.ok,t.failure??t.park?.error);
 if(prior)save(path,t);
 const ref=json(path);
 assert(t.ok&&t.residual===0&&t.corrected===0);
 assert(t.park.error<.05&&t.park.heading<5&&t.back.error<.05);
 if(key==='visits')assert.equal(t.visits.length,24);
 for(const k of ['ticks','park','back','track','visits'])assert.equal(hash([t[k]]),hash([ref[k]]),k);
 trips[key]={ticks:t.ticks,metres:t.metres,park:t.park.error,heading:t.park.heading,back:t.back.error,visits:t.visits?.length};
}
if(prior){
 save(at('ward-meta.json'),meta);
 writeFileSync(at('ward.bin'),D);writeFileSync(at('lamps.bin'),w.lights);process.exit();
}
assert.deepEqual(meta,json(at('ward-meta.json')));
const f32=name=>{const b=readFileSync(at(name));return new Float32Array(b.buffer,b.byteOffset,b.length/4)};
const old=f32('ward.bin'),lamps=f32('lamps.bin'),inventory=json(home+'/inputs.json');
const hall=json(c.ref+'/capital/src/chunk/listen.json'),newer=json(c.root+'/src/chunk/listen.json');
const row=(d,i)=>Array.from(d.subarray(i*12,i*12+12)),flt=t=>t.map(Math.fround);
assert.equal(old.length/12,w.listen.first);assert.deepEqual(amps(0,lamps.length),Array.from(lamps));
function amps(i,j){return Array.from(w.lights.subarray(i,j))}
assert.deepEqual(amps(lamps.length),flt(hall.lights));
assert.equal(w.retail.length,1288);
const edited=new Map(newer.edits.map(t=>[t.i,t])),live=new Set(),removed=new Set(hall.cut.map(t=>t.i));
for(const d of w.draws)for(let i=d.first;i<d.first+d.count;i++)live.add(i);
for(const i of removed)assert(!live.has(i),i);
const changes=[];
for(let k=0;k<old.length;k+=12){
 if(!old.subarray(k,k+12).some((v,j)=>D[k+j]!==v))continue;
 const i=k/12,t=edited.get(i),a=t?flt(t.next):row(old,i);
 if(t)assert.deepEqual(t.r,row(old,i));
 if(i>=23030&&i<=23032){
   a[0]-=.10*Math.sin(a[3]);a[2]-=.10*Math.cos(a[3]);
   a[7]=8208;a[11]=-74.25;
 }else assert(t,i);
 assert.deepEqual(row(D,i),flt(a),i);
 changes.push(i);
}
assert.equal(changes.length,inventory.hall.changed.length);
assert.equal(row(D,22273)[7],8265);assert.deepEqual(row(D,22273),row(old,22273));
assert.equal(w.copies,w.listen.first+635);
for(let i=0;i<565;i++){
 const expected=hall.data.slice(12*i,12*i+12);
 if(i===457)expected.splice(8,3,...[176,100,38].map(k=>(k/255)**2.2));
 assert.deepEqual(row(D,w.listen.first+i),flt(expected),i);
}
for(const key of ['patches','volumes','rails','views','lights'])assert.equal(hash(newer[key]),hash(hall[key]),key);
const lenses=cameras(w,'city'),preserved=[];
for(const p of [c.sourceFolder,c.ref]){
 const ref=json(p+'/b26-lenses.json').all;
 for(const [id,v] of Object.entries(ref))assert.deepEqual(lenses[id],v,id);
 preserved.push(Object.keys(ref).length);
}
const school=json(at('walks.json')),orig=json(c.sourceFolder+'/walks.json');
delete school.draws;delete orig.draws;assert.deepEqual(school,orig);
const access=json(current+'/access/candidate.json'),earlier=json(current+'/hall-access/candidate.json');
for(const key of ['trips','jobs','leases','lane','nativeConnections'])assert.deepEqual(access[key],earlier[key],key);
assert.deepEqual(access.issues,[]);assert.deepEqual(access.views.lights.fittings,{count:40,bad:0,examples:[]});
const proof={fleet:c.fleet,meta,preserved,leases:w.retail.length,rows:w.copies,lights:w.lights.length/12,earlier:w.listen.first,
 changed:changes.length,removed:removed.size,arcade:Object.keys(access.trips).length,school:Object.keys(school.doors).length,trips};
save(at('quarter-proof.json'),proof);
console.log(proof);
