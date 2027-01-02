// Run from capital with the B9 paired study still on disk. Each window
// gets its own Chrome process. Use --check to validate inputs offline.
import {readFileSync,writeFileSync,mkdirSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const cwd=fileURLToPath(new URL('../../',import.meta.url));
const input='/tmp/astra-b9/passes',out='/tmp/astra-b12/passes';
const views=['fountain','pondfront'];
const check=process.argv[2]==='--check';
assert(check?process.argv.length===3:process.argv.length===2);
const run=(file,args,log=false)=>execFileSync(process.execPath,[file,...args],
  {cwd,stdio:log?'inherit':'pipe',encoding:'utf8',timeout:280000});
const steps=['before','probe','after'].map(name=>{
  const measured=name==='probe',pages=join(input,measured?'probe':'study');
  assert(statSync(join(pages,'city.html')).size>0);
  const target=join(out,name);
  const args=['monument',target,'pages='+pages,'seed=8','size=1920x1080','sample=1',
    ...(measured?['profile=park']:[]),...views];
  return {name,target,args,measured};
});
for(const {name,target,args,measured} of steps){
  if(check){console.log('Ready',name,args.join(' '));continue;}
  mkdirSync(target,{recursive:true});
  const start=Date.now();
  run('chunk/look.mjs',args,true);
  for(const view of views){
    const path=join(target,view+(measured?'.profile.json':'.timing.json'));
    assert(statSync(path).mtimeMs>=start-2);
    const row=JSON.parse(readFileSync(path));
    assert(row.view===view&&row.frames===120&&!row.error&&!row.errors);
    if(measured&&row.timestampQuery)assert(row.passes.gpu.coverageMeanMs);
  }
}
if(!check){
  const data={};
  for(const id of ['before','after']){
    const text=run('chunk/audit/park-profile-check.mjs',[out,id,'probe']);
    writeFileSync(join(out,id+'.json'),text);
    data[id]=JSON.parse(text);
  }
  for(const view of views){
    const a=data.before[view],b=data.after[view],c=a.gpu?.coverageMeanMs;
    console.log(view,JSON.stringify({frameMedians:[a.reference.medianMs,a.cpuMs.interval.median,b.reference.medianMs],
      frameP95:[a.reference.p95Ms,a.cpuMs.interval.p95,b.reference.p95Ms],
      span:a.gpu?.ms.span,groupMeanMs:c?.group,passMeanMs:c?.pass}));
  }
}
