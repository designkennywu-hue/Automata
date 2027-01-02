// T-055. Reuse the B17 checks unchanged apart from their destination
// folder. Pair static source tests at seed 8 while live timing is idle.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {mkdirSync,writeFileSync,copyFileSync} from 'node:fs';
import {out,repo,control,ready,read,json,save} from './lantern-kit-base.mjs';
const paths=json(join(out,'paths.json')),{version,after,before}=paths;
const cmd=process.argv[2]||'all',go=k=>cmd===k||cmd==='all';
const run=(args,ROOT,extra={})=>{
 ready();
 return execFileSync(process.execPath,args,{encoding:'utf8',cwd:repo,maxBuffer:64*1024*1024,
   env:{...process.env,ROOT,CAP:repo,...extra}});
};
if(go('routes')||go('check')){
 const qa=join(version,'qa');mkdirSync(qa,{recursive:true});
 save(join(qa,'paths.json'),after);
 copyFileSync(join(control,'../survey.json'),join(qa,'survey.json'));
 const from=join(repo,'chunk/audit');
 const original=read(join(from,'junction-block-base.mjs'));
 const s=original.replace("work='/tmp/astra-b17/junction'","work="+JSON.stringify(qa));
 assert.notEqual(s,original);
 writeFileSync(join(qa,'junction-block-base.mjs'),s);
 for(const name of ['routes','drive','bays','check']){
   const file='junction-block-'+name+'.mjs';
   copyFileSync(join(from,file),join(qa,file));

 }
 for(const name of ['routes','check'])if(go(name)){
   const text=run([join(qa,'junction-block-'+name+'.mjs')],after.root);
   writeFileSync(join(qa,name+'.log'),text);
   console.log(name,text.trim().split('\n').at(-1));
 }
}
if(go('access')||go('profile')){
 for(const trial of [before,after]){
   if(cmd==='access'&&trial===before)continue;
   const text=run([join(import.meta.dirname,'lantern-kit-access.mjs'),trial===before?'before':'after',cmd],trial.root);
   console.log(text);
 }
}
const tests=['solid','focus','shop','overlap','repeat'];
const focus={
 focus:{SOLID_VIEWS:'junction,junctionTurn,vergePlot,bakeryCourt,costumeGate,meadowCross,streetAir',SOLID_RADIUS:'25'},
 shop:{SOLID_VIEWS:'lanternLanding,cycleRepair,paperArcade',SOLID_RADIUS:'19'}
};
for(const name of tests)if(go(name))for(const trial of [before,after]){
 const dir=trial.folder,solid=name==='solid'||name in focus;
 const args=['chunk/audit/'+(solid?'solid':name)+'.mjs','city',...solid?['3000','10','8']:['8']];
 const text=run(args,trial.root,focus[name]);
 let result;
 if(solid){
   writeFileSync(join(dir,name+'.log'),text);
   result=JSON.parse(text.match(/^proof (.+)$/m)[1]);assert(result.n===3000&&result.ran===10);
   console.log(trial.folder,name,result.H,result.G,result.through,result.sunk,result.lost);
 }else{
   result=JSON.parse(text);console.log(trial.folder,name,result.counts);
 }
 save(join(dir,name+'.json'),result);
}
if(go('compare')){
 const report={};
 for(const name of tests){
   const [a,b]=[before,after].map(t=>json(join(t.folder,name+'.json')));
   report[name]={before:a.counts??a,after:b.counts??b};
   for(const key of name==='solid'||name in focus?['H','G','through','sunk','lost']:Object.keys(a.counts))assert((b.counts??b)[key]<=(a.counts??a)[key],name+' '+key);
 }
 const [a,b]=[before,after].map(t=>json(join(t.folder,'profile.json')));
 assert.deepEqual(a.eyes,b.eyes);assert.deepEqual(a.movers,b.movers);assert.deepEqual(a.shots,b.shots);
 report.profile={};
 for(const k of Object.keys(a.costs)){
   const old=a.costs[k],now=b.costs[k],calls=now.calls-old.calls;
   report.profile[k]={old,now,calls,triangles:now.triangles-old.triangles};
   if(k.startsWith('junction'))assert(calls<=60);
 }
 save(join(version,'comparison.json'),report);
 console.log(report.profile);
}
