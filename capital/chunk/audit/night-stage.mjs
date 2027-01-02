// T-042 · private builds only. From capital run node chunk/audit/night-stage.mjs --build --images --replay
import {readFileSync,writeFileSync,existsSync,mkdirSync,cpSync,symlinkSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {lights,updateWindows} from './night-windows.mjs';
import {trade} from './night-trade.mjs';
const src=fileURLToPath(new URL('../../',import.meta.url)),out='/tmp/astra-b16/windows';
const base='/tmp/astra-b15/walls/after',file='capital/src/chunk/campus-mass.json';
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
const make=flag('build')||flag('verify');
const prior=json(join(base,file)),after=join(out,'after');
const target=join(after,'capital');
if(make){
 const spec=structuredClone(prior);
 const trades=trade(spec);
 const windows=lights(spec,prior);
 console.log(windows.summary,windows.split.length);
 assert.deepEqual(spec.views,prior.views);
 assert.deepEqual(spec.ground,prior.ground);
 assert.deepEqual(spec.volumes,prior.volumes);
 assert.equal(spec.draws.length*12,spec.data.length);
 const result={windows,trades};
 const revisions={
  'main.js':[
   ["const b = $('#hour');","if(E)world.lightWindows?.(E,m); const b = $('#hour');"],
   ['E = await createEngine(canvas, world, S);','E = await createEngine(canvas, world, S); world.lightWindows?.(E,mood);']
  ],
  'chunk/interiors.js':[
   ['w.shotsExtra=campus.views;', 'w.shotsExtra=campus.views;\n  ('+updateWindows.toString()+')(w,campus.roomHours);']
  ]
 };
 if(!flag('verify')){
  copy(after);
  writeFileSync(join(after,file),JSON.stringify(spec));
  write(join(after,'audit.json'),result);
 }else{
  assert(read(join(after,file))===JSON.stringify(spec));
  assert.deepEqual(json(join(after,'audit.json')),JSON.parse(JSON.stringify(result)));
 }
 for(const [name,pairs] of Object.entries(revisions)){
  let text=read(join(base,'capital/src',name));
  for(const [a,b] of pairs){
   assert.equal(text.split(a).length,2);
   text=text.replace(a,()=>b);
  }
  const dest=join(target,'src',name);
  if(flag('verify'))assert(read(dest)===text);
  else writeFileSync(dest,text);
 }
}
if(flag('build')){
 run(['chunk/build.mjs','city',after],target,target);
 for(const mode of ['lightOff','fixtureOff']){
  const dir='/tmp/astra-b16/trade/'+mode,root=join(dir,'capital');
  run(['chunk/build.mjs','city',dir],root,root);
  run([join(src,'chunk/audit/check-study.mjs'),dir,'court'],root,root);
 }
 run([join(src,'chunk/audit/check-study.mjs'),after,'court'],target,target);
}
if(flag('images')){
 for(const [folder,from] of [['before',base],['after',after]]){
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
