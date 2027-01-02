// Private T-090 light study. Keep all B28 files frozen and use the approved eye.
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {snapshot} from './junction-block-base.mjs';
import {inventory} from './quarter-fleet.mjs';
import {json,read,save,digest,src,hold,replaceOnce} from './idle-city-base.mjs';
import {printStall} from './viaduct-stall.mjs';
import {terms} from './viaduct-camera.mjs';
import {guarded} from './ward-ledger-stage.mjs';
const study='/tmp/astra-b29/island',base='/tmp/astra-b28/linen';
const fit=json(src+'/research/viaduct-fit.json').kiosk;
const ref=json(src+'/chunk/shots/city/B28/stage.json');
const sentinel=Float32Array.from({length:12},(_,i)=>i+1);
const w={copies:1,data:sentinel,lights:sentinel,listen:true,draws:[],solids:[]};
printStall(w,fit);
assert.deepEqual(w.data.slice(0,12),sentinel);assert.deepEqual(w.lights.slice(0,12),sentinel);
assert.equal(w.draws.length,1);assert.equal(w.solids.length,20);
assert.equal(w.data.length,w.copies*12);assert.equal(w.lights.length,7*12);
assert(w.lights.every(Number.isFinite)&&w.data.every(Number.isFinite));
const {x,y,z,r}=w.draws[0];
assert(Math.hypot(x-fit.center[0],z-fit.center[1])<.001);
for(const [,X,Y,Z,a,W,H,D] of w.solids){
 for(const u of [-W/2,W/2])for(const v of [-D/2,D/2])for(const h of [0,H]){
  const dx=X-x+Math.cos(a)*u+Math.sin(a)*v,dz=Z-z-Math.sin(a)*u+Math.cos(a)*v;
  assert(Math.hypot(dx,Y+h-y,dz)<r);
  assert(Math.abs(Math.cos(a)*dx-Math.sin(a)*dz)<1.351);
  assert(Math.abs(Math.sin(a)*dx+Math.cos(a)*dz)<3.211);
 }
}
assert.throws(()=>printStall(w,fit),/joined City/);
console.log('One range, 20 collision and visual boxes, 160 corners inside survey and bounds, six lights.');
if(process.argv.includes('--self-test'))process.exit(0);
hold();
const source=base+'/capital',file='src/chunk/interiors.js',input=read(join(source,file));
assert.equal(digest(base+'/pages/city.html'),ref.pageHash);
assert.deepEqual(inventory(base),inventory(join(src,'..')));
const call='installArcade(world,listenData,stageLay);recoat(world);';
const code=printStall.toString()+'\n'+replaceOnce(input,call,call+'printStall(world,'+JSON.stringify({corners:fit.corners})+');');
mkdirSync(study,{recursive:true});
const dir=mkdtempSync(study+'/trial-'),root=snapshot(dir,source),pages=dir+'/pages';
writeFileSync(join(root,file),code);
mkdirSync(pages);
assert.deepEqual(inventory(dir),inventory(base));
await guarded(['chunk/build.mjs','city',pages],{cwd:root});
const stage={dir,root,pages,source,pageHash:digest(pages+'/city.html'),control:ref.pageHash,relative:file,
 input:digest(join(source,file)),output:digest(join(root,file)),terms,parts:w.printStall};
assert.notEqual(stage.pageHash,stage.control);
save(dir+'/stage.json',stage);save(study+'/latest.json',stage);
console.log('Private island build',pages);
