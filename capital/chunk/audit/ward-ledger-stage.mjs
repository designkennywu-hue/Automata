// T-082. Reproduce the union page with only the approved T-081 change.
// From capital: node chunk/audit/ward-ledger-stage.mjs
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {cpSync,mkdirSync,existsSync,readdirSync,readFileSync,writeFileSync,statSync,symlinkSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {digest,hold,read,json,save,src} from './idle-city-base.mjs';
import {patchEngine} from './idle-all-init.mjs';
export const dir='/tmp/astra-b26/ledger', base='/tmp/astra-b25/union', pages=join(dir,'pages');
export const views=['schoolair','lnKitchen-day'];
const delta='capital/src/engine.js',meta=join(dir,'stage.json');
export const page=join(pages,'city.html');
function verifySources(){
  hold();
  const original=read(join(base,delta)),candidate=read(join(dir,delta)),shared=read(join(src,'src/engine.js'));
  const code=patchEngine(original);
  const added=code.split('\n').filter(line=>!original.split('\n').includes(line));
  assert.equal(candidate,code);
  const head=code.slice(code.indexOf('import { PARTS as parkedParts }'),code.indexOf('const SM = 3072'));
  const gate=added.find(line=>line.includes('idleRest'));
  assert(head.length>400&&gate&&shared.includes(head)&&shared.includes(gate));
  assert.equal(code.replace(head,'').replace(gate+'\n',''),original);
  const diff=[];let unchanged=0;
  for(const sub of ['capital/src','capital/chunk','drone/src']){
    const list=root=>readdirSync(join(root,sub),{recursive:true}).sort();
    const original=list(base);assert.deepEqual(list(dir),original);
    for(const file of original){
      hold();
      const path=join(sub,file),f=join(base,path);
      if(!statSync(f).isFile())continue;
      if(digest(f)!==digest(join(dir,path)))diff.push(path);
      else unchanged++;
    }
  }
  assert.deepEqual(diff,[delta]);
  return {source:base,dir,pages,original:digest(join(base,delta)),trial:digest(join(dir,delta)),diff,unchanged};
}
export async function guarded(argv,opts={}){
  hold();
  const child=spawn(process.execPath,argv,{stdio:'inherit',detached:true,env:{...process.env,GOMAXPROCS:'2'},...opts});
  // Suspend the whole process group, including esbuild, during review.
  let stopped=false;
  const timer=setInterval(()=>{
    let busy=false;
    try{hold()}catch{busy=true}
    if(busy!==stopped){
      try{process.kill(-child.pid,busy?'SIGSTOP':'SIGCONT')}catch{}
      stopped=busy;
    }
  },100);
  try{await new Promise((resolve,reject)=>{
    child.on('error',reject);
    child.on('exit',(n,s)=>n===0?resolve():reject(Error('Worker stopped '+(n??s))));
  });}finally{clearInterval(timer)}
}
export function validate(){
  hold();const state=json(meta);assert.deepEqual(verifySources(),state.audit);
  assert.equal(statSync(page).size,state.bytes);
  assert.deepEqual(state.poses,json(join(dir,'lenses.json')));
  console.log('PASS one source delta',state.audit.diff,'unchanged',state.audit.unchanged,state.bytes,'bytes');
  return state;
}
async function stage(){
  hold();
  assert(!existsSync(dir),'Do not overwrite the staged pair. Use --verify.');
  mkdirSync(pages,{recursive:true});
  for(const name of ['capital','drone']){
    hold();cpSync(join(base,name),join(dir,name),{recursive:true,verbatimSymlinks:true,filter:()=>{hold();return true}});
  }
  symlinkSync(join(src,'node_modules'),join(dir,'node_modules'),'dir');
  writeFileSync(join(dir,delta),patchEngine(read(join(base,delta))));
  const audit=verifySources(),all=json(join(base,'b25-lenses.json')).all;
  const poses=Object.fromEntries(views.map(k=>[k,all[k]]));
  for(const p of Object.values(poses))assert.equal(p.mood,'day');
  save(join(dir,'lenses.json'),poses);
  await guarded(['chunk/build.mjs','city',pages],{cwd:join(dir,'capital')});
  hold();const bytes=statSync(page).size;assert(bytes>1e6);
  save(meta,{audit,poses,bytes});
  console.log(page,poses);validate();
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv.includes('--verify'))validate();
  else await stage();
}
