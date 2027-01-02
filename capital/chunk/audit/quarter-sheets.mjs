// Pair each day with its night at the same weather and lens. One proof per set.
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync,copyFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {src,json} from './idle-city-base.mjs';
import {capture} from './quarter-capture.mjs';
const wet=process.argv.includes('--rain'),id=wet?'rain':'dry';
const {jobs}=json(src+'/research/quarter-eyes/captures.json');
const out=src+'/chunk/shots/city/B28/survey',tmp='/tmp/astra-b28/survey';
for(const set of process.argv[2]??'ABCDE'){
 assert('ABCDE'.includes(set));
 const selected=jobs.filter(j=>j.set===set&&j.wet===wet);
 assert(selected.length>0&&selected.length%2===0);
 const list=[];
 for(const day of selected.filter(j=>j.mood==='day')){
  const night=selected.find(j=>j.id===day.id&&j.mood==='night');
  assert.deepEqual(day.pose,night.pose);
  for(const shot of [day,night]){
   capture('city/B28/survey/'+set,shot.name);
   list.push(shot.path);
  }
 }
 assert.equal(list.length,selected.length);
 const root=tmp+'/'+set+'-'+id;mkdirSync(root,{recursive:true});
 writeFileSync(root+'/list.txt',list.join('\n')+'\n');
 execFileSync('swift',['-module-cache-path','/tmp/astra-b28/modcache','tools/proofs.swift',root+'/list.txt',root,'4','6','398','242'],{cwd:src,stdio:'inherit'});
 copyFileSync(root+'/proof-1.jpg',out+'/'+set+'-'+id+'.jpg');
}
