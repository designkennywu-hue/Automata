// Verify marker isolation and every old instance on identical simulated canvases.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import './passage-dom.mjs';
const old='/tmp/astra-b19/passages',root='/tmp/astra-b20/link',fresh=root+'/after';
async function snapshot(dir){
 process.env.ROOT=dir+'/capital';
 const {load}=await import(pathToFileURL(dir+'/capital/chunk/audit/load.mjs'));
 return (await load('city',8)).world;
}
const read=p=>JSON.parse(readFileSync(p));
const a=await snapshot(old),b=await snapshot(fresh),result=read(root+'/entry.json');
const expected=read(fresh+'/capital/src/chunk/passage-city.json').expected;
const offset=b.passageTrial.start-expected.copies;
assert.equal(a.copies+26,b.copies);assert.equal(a.draws.length+1,b.draws.length);
assert.deepEqual(a.retail,b.retail);
assert.deepEqual(a.lights,b.lights.slice(0,a.lights.length));
assert.equal(b.lights.length,a.lights.length+12);
assert.deepEqual(a.shotsExtra,b.shotsExtra);
const soil=[],slabs=[];
for(let i=0;i<b.copies;i++){
 const k=i*12,code=b.data[k+11],selected=b.data[k+7]===8197&&[-52.25,-52.75].includes(code);
 if(selected){
   assert(i>=b.passageTrial.start&&i<a.copies);
   (code===-52.25?slabs:soil).push(i-offset);
 }
 if(i<a.copies)for(let j=0;j<12;j++)
   if(a.data[k+j]!==b.data[k+j])assert(j===11&&selected,'Unscheduled change at '+i);
}
assert.equal(soil.length,9);assert.equal(slabs.length,38);
const trace=read(root+'/trace.json').seen.revision;
assert(trace.samples.some(([h,line])=>line.some(([x,n,z])=>n==='box 7'&&z>5968&&z<5972)));
const s=read('/tmp/astra-b20/qa/after/slots.json');
assert.equal(s.map['passageRun-day'],120);
const summary={offset,slabs,soil,extraDraws:1,extraParts:26,extraLights:1,buttons:s.buttons.length,passageStart:120};
console.log('Retained all original poses and leases',slabs.length,soil.length,offset);
writeFileSync(root+'/isolated.json',JSON.stringify(summary,null,2)+'\n');
