// T-080. Treat the approved district, school and apartment as three
// independent inputs. Work from source and record the surviving contracts.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {hold,read,json,digest,save,src} from './idle-city-base.mjs';
import {file,home} from './ward-stage.mjs';
import {cameras} from './audit-cameras.mjs';
import {drive} from './linen-entry-drive.mjs';
import './passage-dom.mjs';
hold();
const config=json(file),{root,folder,streets,linenSource,before,fleet}=config;
const roots={base:before+'/capital',school:streets+'/capital',home:linenSource};
const mode=process.argv[2];
const hash=d=>createHash('sha256').update(JSON.stringify(d)).digest('hex');
const out=t=>join(folder,t);
if(!mode)for(const k of Object.keys(roots)){
 hold();execFileSync(process.execPath,[process.argv[1],k],{stdio:'inherit'});
}
process.env.ROOT=mode?roots[mode]:root;
assert.equal(digest(process.env.ROOT+'/src/fleet.js'),fleet);
assert.equal(fleet,digest(src+'/src/fleet.js'));
const {load}=await import('./load.mjs'),L=await load('city',8);
const {world:w}=L,D=w.data,shots=cameras(w,'city'),row=(i,n=1,d=D)=>d.slice(i*12,(i+n)*12);
const h=w.linenFinish,b=w.schoolLanes;
const facts={leases:hash(w.retail),plots:hash(w.log.plots),traffic:hash([w.traffic.movers,w.traffic.tables]),
 jobs:hash(w.interiors.map(f=>[f.property?.id,f.x,f.y,f.z,f.a,f.keys,f.pickup,f.intake,f.cleanup,f.marks])),
 shots,rows:w.copies,draws:w.draws.length,lights:w.lights.length/12,
 school:b&&{roof:hash(b.roofs),sources:hash(b.lamp),off:b.off,first:b.first},
 flat:h&&{start:h.start,count:h.added.length,fixtures:hash(h.lamps.map(l=>l.data)),lightBase:h.lightBase}};
if(mode){
 save(out(mode+'.json'),facts);
 if(mode==='base')writeFileSync(out('prior.bin'),D);
 if(mode==='home')writeFileSync(out('apartment.bin'),w.lights);
 if(mode==='school')save(out('street-parts.json'),b.parts.map(p=>[p.label,p.r]));
 process.exit(0);
}
const raw=name=>{const a=readFileSync(out(name));return new Float32Array(a.buffer,a.byteOffset,a.length/4)};
const A=json(out('base.json')),B=json(out('school.json')),C=json(out('home.json'));
assert.equal(w.retail.length,1288);
for(const k of ['leases','plots','traffic','jobs'])assert.equal(facts[k],A[k],k);
const retained=[];
for(const [key,t,filter] of [['base',A,/.*/],['school',B,/^school/],['home',C,/^ln/]]){
 let n=0;
 for(const [name,pose] of Object.entries(t.shots))if(filter.test(name)){
    assert.deepEqual(shots[name],pose,name);n++;
 }
 retained.push([key,n]);
}
console.log('Retained poses',retained);
const schoolParts=json(out('street-parts.json')),changes=[],added=[];
const initial=w.wardStreet.initial;
const originals=b.parts.slice(0,initial).map(t=>[t.label,t.r]);
const difference=(a,b)=>{const counts=new Map(),delta=[];for(const t of b){const k=JSON.stringify(t);counts.set(k,(counts.get(k)??0)+1)}
 for(const t of a){const k=JSON.stringify(t),n=counts.get(k);if(n)counts.set(k,n-1);else delta.push(t)}return delta};
const missing=difference(schoolParts,originals),combined=difference(originals,schoolParts);
assert.equal(missing.length,3);assert.equal(combined.length,1);
for(const [name,v] of [...missing,...combined]){
 assert.equal(name,'ground collector pavers');
 assert(Math.abs(v[0]-172.1)<1&&Math.abs(v[2]-7661.5)<1.2);
}
assert.equal(b.parts.length-initial,318);
for(const part of b.parts)assert.deepEqual(Array.from(row(part.id)),part.r.map(Math.fround));
assert.equal(facts.school.sources,B.school.sources);assert.equal(facts.school.roof,B.school.roof);
assert.equal(facts.flat.fixtures,C.flat.fixtures);
assert.equal(h.start,A.school.first);
assert.equal(h.start+h.added.length,b.first);
assert.equal(facts.school.off,48*(w.linenDusk.first+21));
assert.equal(w.linenDusk.first,141);
const previous=raw('prior.bin');
const belongs=new Set([...Object.keys(h.changed),...Object.keys(b.changed),...Object.keys(w.lived.changes)].map(Number));
for(let i=0;i<h.start;i++){
 let diff=false;
 for(let j=12*i;j<12*i+12;j++)if(previous[j]!==D[j]){diff=true;break}
 if(!diff)continue;
 const c=Array.from(row(i)),a=Array.from(row(i,1,previous));
 if(!belongs.has(i))added.push(i);
 changes.push(i);
 if(i===22273)assert.deepEqual(c.slice(0,7),a.slice(0,7));
}
console.log('Earlier rows',changes.length,'unmapped',added.length,added.slice(0,6));
assert(!added.length);
const fixed=raw('apartment.bin');
assert.deepEqual(row(h.lightBase/12,34,w.lights),row(C.flat.lightBase/12,34,fixed));
const proof={retained,rows:w.copies,draws:w.draws.length,leases:w.retail.length,lamps:w.lights.length/12,fleet,earlier:changes.length,
 school:{first:b.first,kept:initial,missing,combined,more:b.parts.length-initial,lamps:b.lamp.length},
 apartment:{first:h.start,added:h.added.length,dusk:w.linenDusk,fixtures:h.lamps.length},trips:{}};
const code=read(src+'/chunk/audit/linen-home-check.mjs');
const outing=new Function('return '+code.slice(code.indexOf('function outing('),code.indexOf('import {fittings}')))();
for(const key of ['drive','visits']){
 hold();
 const t=drive(L,120,key==='drive'?null:outing),ref=json(join(linenSource,'..',key+'.json'));
 assert(t.ok&&t.residual===0&&t.corrected===0);
 for(const k of ['ticks','park','back','track','visits'])assert.equal(hash([t[k]]),hash([ref[k]]),k);
 proof.trips[key]={ticks:t.ticks,metres:t.metres,park:t.park.error,heading:t.park.heading,back:t.back.error,visits:t.visits?.length};
}
save(out('ward-proof.json'),proof);
console.log('Join',proof.rows,proof.lamps,proof.trips);
