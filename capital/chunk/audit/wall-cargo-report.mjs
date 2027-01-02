// T-072. Check the live archive against the exact offline mask. No new
// samples, no file edits. Run: node chunk/audit/wall-cargo-report.mjs DIR
import assert from 'node:assert/strict';
import {root} from './wall-cargo-stage.mjs';
import {json,hold} from './idle-city-base.mjs';
import {summarizeFleet} from './fleet-gpu-stats.mjs';
import {join} from 'node:path';
hold();
const checks=json(root+'/checks.json'),dir=process.argv[2];
assert(dir,'Supply profile=cargoGPU output directory or --self-test');
assert.equal(checks.page,json(root+'/stage.json').page);
function check(view,on,row){
  const expected=checks.views[view];
  assert.deepEqual(row.eye,expected.eye,'Unexpected standing eye');
  assert.equal(row.masked,on?expected.saved:0,'Unexpected cargo mask');
  assert.equal(row.maskedCalls,on?expected.changed:0,'Unexpected masked calls');
}
if(dir==='--self-test'){
  for(const [view,d] of Object.entries(checks.views)){
    const full={eye:d.eye,masked:d.saved,maskedCalls:d.changed};
    check(view,true,full);
    check(view,false,{...full,masked:0,maskedCalls:0});
    assert.throws(()=>check(view,false,full),/Unexpected cargo mask/);
    assert.throws(()=>check(view,true,{...full,masked:d.saved-1}),/Unexpected cargo mask/);
    assert.throws(()=>check(view,true,{...full,maskedCalls:1}),/Unexpected masked calls/);
    assert.throws(()=>check(view,true,{...full,eye:[0,14,7200]}),/Unexpected standing eye/);
  }
  console.log('Pass. Both exact masks accepted, eight wrong records refused.');
}else{
  const results={};
  for(const view of ['neon','gate']){
    const base=join(dir,view+'-gpu'),raw=json(base+'-frames.json');
    assert(raw.cargo===true&&raw.view===view&&raw.biome==='wall');
    const report=summarizeFleet(raw);
    assert.deepEqual(report,json(base+'.json'));
    for(const block of raw.blocks)for(const row of block.rows)check(view,block.on,row);
    const {off,on,changes}=report.phases.standing;
    for(const [label,m] of Object.entries({off,on})){
      const {n,fps,over16,intervals,gpu,gpu95,masked,meanGpu,farRefresh,calls}=m;
      console.log(view,label,JSON.stringify({n,fps,over16,intervals,gpu,gpu95,masked,meanGpu,farRefresh,calls}));
    }
    console.log(view,'Changes',JSON.stringify({fps:changes.fps,gpu:changes.gpu}));
    results[view]=changes.gpu?.gain??null;
  }
  const gains=Object.values(results);
  console.log(gains.includes(null)?'Missing GPU timestamps. Threshold unresolved.':
    gains.every(n=>n<1)?'Under 1 ms at both lenses. Stop.':
    'At least one gain reaches 1 ms. Review spread before any model trial.');
}
