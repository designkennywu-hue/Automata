// T-054 / T-060, private City page pair, seed 8. Source paths only.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {src,ids,dir as wall,digest} from './idle-fleet-base.mjs';
export {src,ids,wall,digest};
export const dir='/tmp/astra-b21/idle-city',prior='/tmp/astra-b20/link/after',
  control=dir+'/control',trial=dir+'/trial',root=src+'/chunk/shots/city/reviewLedger20';
export const angles=['drumCourt-day','dinerLane-day'],run='passageRun-day';
export const json=f=>JSON.parse(readFileSync(f,'utf8')),read=f=>readFileSync(f,'utf8');
export const save=(f,obj)=>writeFileSync(f,JSON.stringify(obj,null,2)+'\n');
export function hold(){
  const m=readdirSync(join(src,'../Plan/collab')).find(f=>/^B.*\.(ready|reviewing)$/.test(f));
  assert(!m,'Hold during '+m);
}
export function replaceOnce(source,key,text){
  assert.equal(source.split(key).length,2,key);
  return source.replace(key,()=>text);
}

// Independently recover the draw count at each first launch from the ordered
// owner rows in the actual reference capture. No motor, prop or rider guesses.
export function ledger(){
  const inv=json(root+'/inventory.json'),study=json(src+'/research/passage-ledger.json'),poses=json(prior+'/views.json');
  assert.equal(study.scene,prior);assert.equal(study.biome,'city');
  assert.deepEqual(study.resolution,[1920,1080]);assert.equal(study.seed,8);
  assert.equal(inv.views[inv.launch],run);
  assert.equal(inv.parkedRows.length,study.index.verifiedRows);
  const groups=new Map();
  for(const [j,[mesh,i,n,x,y,z]] of inv.parkedRows.entries()){
    assert.equal(i,study.index.firstInstance+j);assert.deepEqual([n,x,y,z],[1,0,-900,0]);
    const type=mesh.split('-')[1];
    if(ids.includes(type))groups.set(i,type);
  }
  const results={};
  for(const id of angles){
    assert.deepEqual(inv.poses[id],poses[id]);assert.deepEqual(inv.poses[id],study.views[id].camera);
    const trace=json(root+'/'+id+'.passes.json');
    assert.equal(trace.view,id);assert.deepEqual(trace.last.totals,trace.engine);
    const owners=Object.fromEntries(ids.map(k=>[k,{calls:0,triangles:0}]));
    for(const pass of ['nearShadow','eye']){
      const samples=trace.last.ranges[pass],seen=new Set();
      for(let j=0;j<samples.length;j+=5){
        const [,indices,at,count,base]=samples.slice(j,j+5),kind=groups.get(at);
        if(!kind)continue;
        assert(!seen.has(at)&&count===1&&base===0&&indices>0&&indices%3===0);
        owners[kind].calls++;owners[kind].triangles+=indices/3;seen.add(at);
      }
      assert.equal(seen.size,groups.size);
    }
    let calls=0,triangles=0;
    for(const k of ids){assert(owners[k].calls>0);calls+=owners[k].calls;triangles+=owners[k].triangles}
    const [t,c]=trace.engine;
    assert.deepEqual([calls,triangles],[1360,1742598]);
    results[id]={pose:poses[id],reference:{calls:c,triangles:t},parkedSavings:{calls,triangles},
      beforeLaunchEstimate:{calls:c-calls,triangles:t-triangles},scoutSavingsEstimate:{calls:calls-owners.scout.calls,triangles:triangles-owners.scout.triangles},owners};
  }
  return {scene:prior,first:inv.first,parts:inv.parkedRows.length,owned:groups.size,start:inv.start,launch:inv.launch,results};
}
