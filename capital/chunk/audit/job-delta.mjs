// Compare every reported overlap across room states, even after instance
// renumbering. From capital run node chunk/audit/job-delta.mjs city|towers.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {load} from './load.mjs';
import {audit} from './overlap.mjs';
const [,script,biome,key]=process.argv;
assert(['city','towers'].includes(biome));
if(key!==undefined){
  const L=await load(biome,8,+key?{jobSeed:+key}:{});
  const result=await audit(L,{all:true});
  const rows=[];
  function describe({kind,mesh,at}){return [kind,mesh,...at]}
  for(const [category,items] of Object.entries(result.samples)){
    assert.equal(result.counts[category],items.length);
    for(const item of items){
      const objects=[describe(item)];
      if(item.other)objects.push(describe(item.other));
      rows.push(JSON.stringify([category,item.metres,...objects.sort()]));
    }
  }
  console.log(JSON.stringify(rows.sort()));
}else{
  const run=k=>JSON.parse(execFileSync(process.execPath,[script,biome,k+''],{encoding:'utf8',maxBuffer:4e6,
    env:{...process.env,BIOME_JOB_SEED:undefined}}));
  const control=run(0);
  function diff(left,right){
    const counts=new Map(),extra=[];
    for(const r of right)counts.set(r,(counts.get(r)||0)+1);
    for(const r of left){
      if(counts.get(r))counts.set(r,counts.get(r)-1);
      else extra.push(JSON.parse(r));
    }
    return extra;
  }
  const jobs=[1,2,3].map(jobSeed=>{
    const current=run(jobSeed);
    return {jobSeed,records:current.length,added:diff(current,control),resolved:diff(control,current)};
  });
  console.log(JSON.stringify({biome,mapSeed:8,control:control.length,jobs},null,2));
  if(jobs.some(j=>j.added.length))process.exitCode=1;
}
