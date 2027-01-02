// State machine fixture only. Never emit synthetic timings to performance files.
import assert from 'node:assert/strict';
import {samplePlants} from './plant-sample.mjs';
async function exercise(fault){
 const size=()=>{};
 const E={frameSample:null,plantLimit:29,omitPlants:false,hasTimestamps:true,errs:[],size,profileFixed:false};
 const pending=samplePlants(E);
 for(let j=0;j<3&&E.frameSample;j++){
  assert.equal(E.omitPlants,j===1);
  for(let i=0;i<180&&E.frameSample;i++){
   const s=E.frameSample;
   if(s.submit(16*i,1,1600-(j===1&&fault!=='unchanged'?674:0),fault==='size'?900:1920,1080,j===1?2:4)&&fault!=='gpu')s.gpu(1);
  }
  await Promise.resolve();
 }
 if(fault)await assert.rejects(pending);
 else{
  const r=await pending;
  assert.equal(r.frames,360);assert.deepEqual(r.blocks.map(b=>b.omit),[false,true,false]);
  assert(r.blocks.every(b=>b.cpu.n===120&&b.gpu.n===119));
  assert.equal(r.conclusion,'Request packing plan review');
 }
 assert.equal(E.omitPlants,false);assert.equal(E.size,size);assert.equal(E.profileFixed,false);assert.equal(E.frameSample,null);
}
for(const t of [null,'size','unchanged','gpu'])await exercise(t);
console.log('Planting fixture verified A/B/A, size and GPU checks, unchanged calls and cleanup.');
