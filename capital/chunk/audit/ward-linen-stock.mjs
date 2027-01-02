// T-080. Inventory of the original T-075 records, before any changes.
import {join} from 'node:path';
import {mkdirSync,readdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {linenSource} from './ward-linen-apply.mjs';
import {hold,digest,src} from './idle-city-base.mjs';
const dir='/tmp/astra-b26/linen',union='/tmp/astra-b25/union/capital';
hold();
mkdirSync(dir,{recursive:true});
process.env.ROOT=linenSource;
process.env.LINEN_TEST='bench+rail+sign';
process.env.TMPDIR=dir;
assert.equal(typeof document,'undefined','standalone, no canvas shim');
for(const rel of readdirSync(join(union,'src/chunk')).filter(n=>/^linen-.*\.js$/.test(n)))
 assert.equal(digest(join(union,'src/chunk',rel)),digest(join(linenSource,'src/chunk',rel)),rel);
for(const cap of [linenSource,union])
 assert.equal(digest(join(cap,'src/fleet.js')),digest(join(src,'src/fleet.js')));
const {load}=await import('./load.mjs'),{world:w}=await load('city',8);
hold();
const f=w.linenEntry,h=w.linenFinish;
assert.equal(h.added.length,604);assert.equal(Object.keys(h.changed).length,34);
assert.equal(h.lamps.filter(item=>item.mode==='day').length,34);
assert.equal(h.lamps.filter(item=>typeof item.mode==='number').length,5);
assert.equal(h.aims.length,28);
const row=i=>Array.from(w.data.subarray(i*12,i*12+12));
const data={f,h,around:Array.from({length:70},(_,i)=>[i+5745,row(i+5745)]),
 practicals:w.threadLane.street.practicals,lightCount:w.lights.length/12,home:w.linenHome};
writeFileSync(join(dir,'stock.json'),JSON.stringify(data,null,2));
console.log({start:h.start,lightBase:h.lightBase/12,fixed:34,changed:34,added:604});
