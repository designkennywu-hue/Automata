// Compare actual packed transforms, in both allocation modes. A CPU-only
// mask placeholder emulates browser allocations without rendering.
import {fittings} from './linen-finish-clear.mjs';
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync,cpSync,symlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir='/tmp/astra-b24/linen-finish-launch',base='/tmp/astra-b23/linen-home',cap=dir+'/capital',source=fileURLToPath(new URL('../../',import.meta.url));
const read=file=>readFileSync(file,'utf8'),json=f=>JSON.parse(read(f)),hash=v=>createHash('sha256').update(v).digest('hex'),digest=f=>hash(readFileSync(f));
const hold=()=>assert(!readdirSync(source+'../Plan/collab').some(s=>/^B\d+\.(ready|reviewing)$/.test(s)),'Pause during live timings');
const save=(name,data)=>writeFileSync(dir+'/'+name+'.json',JSON.stringify(data,null,2)+'\n');
const raw='c5d649dc9c31b56f0fb90df8f077de560a12b8ba777e6ce775822e516b876e25';
hold();assert.equal(digest(base+'/pages/city.html'),raw);mkdirSync(dir,{recursive:true});
process.env.LINEN_TEST='bench+rail+sign';process.env.TMPDIR=dir;
const {abs,sin,cos,atan2,PI,tan,hypot,min,max}=Math,rad=PI/180,round=v=>+v.toFixed(5);

process.env.ROOT=cap;
const dom=typeof document!=='undefined';
const {load}=await import('./load.mjs'),L=await load('city',8);
hold();
const {world:w,W}=L,h=w.linenFinish,prior=w.linenHome,shots=w.shotsExtra;
assert.equal(h.start,prior.start+prior.added.length);
assert.equal(w.copies,h.start+h.added.length);
assert.equal(h.added.length,604);
const packed=i=>Array.from(w.data.subarray(i*12,i*12+12));
const byId=Object.keys(h.changed).map(Number).sort((a,b)=>a-b);
const calc=hash(JSON.stringify({
 changed:byId.map(i=>[i-h.start,h.changed[i],packed(i)]),
 added:h.added.map(({id,name,mesh})=>[name,mesh,id-h.start,packed(id)]),
 lamps:h.lamps,aims:h.aims,
 shots:['lnStreet',...h.shots].map(name=>[name,shots[name]])}));
const clear=fittings(L);
assert.equal(clear.hits.length,0);assert.equal(clear.missing.length,0);
const eye=L.cameraCollision(W);
for(const k of ['lnStreet',...h.shots]){
 const p=shots[k],q=[p.x,p.y,p.z];assert.deepEqual(eye(q,q),q);
}
const record={dom,digest:calc,start:h.start,copies:w.copies,changed:byId.length,added:h.added.length,clear};
if(dom)assert.equal(calc,json(dir+'/preview.json').digest,'The two packing modes differ');
const key='preview'+(dom?'-dom':'');
if(existsSync(dir+'/pages/city.html'))assert.deepEqual(record,json(dir+'/'+key+'.json'));
else save(key,record);
console.log(record);
