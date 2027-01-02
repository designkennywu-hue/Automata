// Paired native scanners. The same scanners and input settings are used
// on both snapshots. Keep a matched control even for known global failures.
import {existsSync,openSync,closeSync,readFileSync,writeFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import {src,out,keys,flag,before,after} from './passage-city-stage.mjs';
const marker=(n,s)=>existsSync(join(src,'../Plan/collab/B'+n+'.'+s));
const hold=()=>[17,18,19,20,21].some(n=>(marker(n,'ready')||marker(n,'reviewing')));
const read=p=>readFileSync(p,'utf8');
function proof(p){const row=read(p).split('\n').find(t=>t.startsWith('proof '));return row&&JSON.parse(row.slice(6));}
for(const label of ['overlap','repeat','solid','local']){
 if(process.argv.some(t=>['--overlap','--repeat','--solid','--local'].includes(t))&&!flag(label))continue;
 const kind=label==='local'?'solid':label;
 for(const folder of [before,after]){
   const log=folder+'/scan-'+label+(kind==='solid'?'.log':'.json');
   if(!flag('fresh')&&existsSync(log)&&existsSync(log+'.status')&&(!flag('redo')||folder===before))continue;
   while(hold())await wait(1000);
   const env={...process.env,ROOT:folder+'/capital',TMPDIR:out};
   if(label==='local')Object.assign(env,{SOLID_VIEWS:keys.join(','),SOLID_RADIUS:'46'});
   if(kind==='solid'&&folder===after){
     const baseline=proof(before+'/scan-'+label+'.log');
     if(!baseline)throw Error('Missing proof for '+label);
     env.SOLID_REPLAY_POST=String(baseline.post);
   }
   const args=kind==='solid'?['3000','10','8']:kind==='overlap'?['8','--all']:['8','--limit=30000'];
   console.log('Run',folder,label,args);
   const fd=openSync(log,'w');
   const child=spawn(process.execPath,['chunk/audit/'+kind+'.mjs','city',...args],{cwd:src,env,stdio:['ignore',fd,fd]});
   let stopped=false;
   const timer=setInterval(()=>{
    if(hold()&&!stopped){child.kill('SIGSTOP');stopped=true;console.log('Paused',label);}
    if(!hold()&&stopped){child.kill('SIGCONT');stopped=false;console.log('Resumed',label);}
   },500);
   const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve)});
   clearInterval(timer);closeSync(fd);
   if(kind==='solid'?!proof(log):code!==0)throw Error('Incomplete scan at '+log);
   writeFileSync(log+'.status',code+'\n');console.log('Finished',label,'exit',code);
 }
}
