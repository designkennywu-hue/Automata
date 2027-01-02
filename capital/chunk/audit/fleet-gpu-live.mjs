import {join} from 'node:path';
import assert from 'node:assert/strict';
import {ids,save} from './idle-city-base.mjs';
import {root} from './fleet-gpu-stage.mjs';
import {sampleFleet} from './fleet-gpu-sample.mjs';
import {summarizeFleet} from './fleet-gpu-stats.mjs';

export async function fleetGPU({ev,out,biome,pages,views,cargo}){
  assert(['city','wall'].includes(biome)&&typeof cargo==='boolean');
  if(cargo){
    assert.equal(biome,'wall');assert.equal(pages,'/tmp/astra-b23/wall-cargo/pages');assert.deepEqual(views,['neon','gate']);
  }else{
    assert.equal(pages,root+'/'+biome+'/pages');assert.equal(views.length,1);
    assert((biome==='city'?['drumCourt-day']:['neon','gate']).includes(views[0]));
  }
  for(const view of views){
    const opts={biome,view,cargo,kinds:ids};
    const data=await ev('('+sampleFleet.toString()+')('+JSON.stringify(opts)+')');
    const f=join(out,view+'-gpu');
    save(f+'-frames.json',data??null);
    assert(data?.blocks,String(data).slice(0,700));
    assert.equal(data.biome,biome);assert.equal(data.view,view);assert.equal(data.cargo,cargo);
    const report=summarizeFleet(data);
    save(f+'.json',report);
    for(const [phase,v] of Object.entries(report.phases)){
      console.log(view,phase,'FPS / over 16.7 ms / GPU ms',...[v.off,v.on].map(m=>[m.fps,m.over16,m.gpu]),
        'FPS spread',v.changes.fps.spread,'GPU spread',v.changes.gpu?.spread,'mismatch m',v.maxMismatch);
    }
  }
}
