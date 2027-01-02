// T-042 · private builds only. From capital run node chunk/audit/wall-stage.mjs --build --images --replay
import {readFileSync,writeFileSync,existsSync,mkdirSync,cpSync,symlinkSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {facades} from './wall-context.mjs';
const src=fileURLToPath(new URL('../../',import.meta.url)),out='/tmp/astra-b15/walls';
const base='/tmp/astra-b14/shops/after',file='capital/src/chunk/campus-mass.json';
const flag=s=>process.argv.includes('--'+s);
const read=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),write=(f,o)=>writeFileSync(f,JSON.stringify(o,null,2)+'\n');
const run=(args,cwd=src,ROOT=src)=>execFileSync(process.execPath,args,{cwd,env:{...process.env,ROOT},stdio:'inherit'});
function copy(folder){
 mkdirSync(folder,{recursive:true});
 for(const f of ['capital/src','capital/chunk','drone/src','capital/package.json'])cpSync(join(base,f),join(folder,f),{recursive:true});
 for(const dir of ['','capital','drone']){
  const dep=join(folder,dir,'node_modules');
  if(!existsSync(dep))symlinkSync(join(src,dir==='drone'?'../drone':'','node_modules'),dep,'dir');
 }
}
const make=flag('build')||flag('verify')||flag('study');
const prior=json(join(base,file)),after=join(out,flag('study')?'study':'after');
const target=join(after,'capital');
if(make){
 const versions=[];
 for(const variant of [0,1,2]){
  const spec=structuredClone(prior);
  let trades;
  if(!flag('study')){
   const {trade}=await import('./square-trade.mjs');
   trades=trade(spec);
  }
  const w=facades(spec,variant),{parts,records,loose,faults,omissions}=w;
  const missing=records.filter(t=>t.parts===0),extra=spec.draws.length-prior.draws.length;
  // Reject intersections first, then prefer fewer missed banks of
  // balconies and windows. Keep whole flights and avoid excess trim.
  const flights=records.filter(t=>t.tags.includes('step')).length;
  const misses=omissions.filter(([,name])=>name==='window'||name==='balcony').length;
  const score=misses+parts/700-2*Math.min(flights,4);
  const valid=!missing.length&&!loose.length&&!faults.length&&extra<=24&&flights>=2;
  console.log('Option',variant,{valid,flights,misses,parts,extra,score});
  versions.push({spec,w,trades,summary:{variant,valid,flights,misses,parts,extra,score}});
 }
 const choices=versions.map(q=>q.summary),best=versions.filter(q=>q.summary.valid).sort((a,b)=>a.summary.score-b.summary.score)[0];
 assert(best,'No valid scheme');
 const {spec,w,trades}=best;
 assert.deepEqual(spec.views,prior.views);
 assert.deepEqual(spec.ground,prior.ground);
 assert.deepEqual(spec.volumes,prior.volumes);
 assert.equal(spec.draws.length*12,spec.data.length);
 for(const id of w.coloursUsed)assert.deepEqual(spec.data.slice(12*id,12*id+8),prior.data.slice(12*id,12*id+8));
 const result={choices,...w,trades};
 console.log('Choice',w.variant,'extra',spec.draws.length-prior.draws.length);
 if(!flag('verify')){
  copy(after);
  writeFileSync(join(after,file),JSON.stringify(spec));
  write(join(after,'audit.json'),result);
 }else{
  assert(read(join(after,file))===JSON.stringify(spec));
  assert.deepEqual(json(join(after,'audit.json')),JSON.parse(JSON.stringify(result)));
 }
}
if(flag('build')){
 run(['chunk/build.mjs','city',after],target,target);
 run([join(src,'chunk/audit/check-study.mjs'),after,'court'],target,target);
}
if(flag('images')){
 for(const [folder,from] of [['before',base],[flag('study')?'study':'after',after]]){
  const dest=join(out,folder,'cpu');
  mkdirSync(dest,{recursive:true});
  run(['chunk/audit/geometry.mjs','city',dest,'size=1280x720','range=800','seed=8','surface10-day','courtTurn-day','kitLong-day','stage07-day','fitDiner-day','arcadeNear-day','arcadeBend-day'],src,join(from,'capital'));
 }
}
if(flag('replay')){
 const controls=join(src,'chunk/audit'),path=join(out,'controls.mjs');
 const text=read(join(controls,'lease-join-check.mjs'))
 .replace("folder=out+'/'+mode","folder='"+after+"'")
 .replace("read(folder+'/../before/checks.json')","read(out+'/before/checks.json')")
 .replaceAll("'./","'"+pathToFileURL(controls+'/').href);
 assert(text.includes("folder='"+after+"'"));
 const dep=join(out,'node_modules');if(!existsSync(dep))symlinkSync(join(src,'node_modules'),dep,'dir');
 writeFileSync(path,text);run([path,'after']);
}
