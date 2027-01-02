// Run the same scans against both halves of a private paired stage.
// Reports remain separate when an inherited condition survives.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {ready,json,read,save,repo} from './school-court-base.mjs';
import {testFile} from './city-join-theatre.mjs';
import {file as steps} from './school-steps-stage.mjs';
const flags=process.argv.slice(2);
const t=json(testFile),p=json(steps);
const home=flags.includes('--home');
const mode=['union','fronts','finish','listen','lived','hall','ward','quarter'].find(k=>flags.includes('--'+k));
const option=mode||(home?'linen':flags.includes('--lanes')?'lanes':flags.includes('--school')?'school':flags.includes('--linen')?'linen':'theatre');
const finish='/tmp/astra-b24/linen-finish-launch';
const trial=mode==='quarter'?json('/tmp/astra-b27/current/paths.json'):mode==='ward'?json('/tmp/astra-b26/ward/paths.json'):mode==='hall'?json('/tmp/astra-b26/hall/paths.json'):mode==='lived'?json('/tmp/astra-b25/lived/paths.json'):mode==='listen'?json('/tmp/astra-b24/listen/paths.json'):mode==='finish'?{folder:finish,root:finish+'/capital',source:'/tmp/astra-b23/linen-home/capital'}:
 mode==='union'?json((await import('./city-union-survey.mjs')).file):mode==='fronts'?json('/tmp/astra-b24/fronts/paths.json'):null;
const linen=home?'/tmp/astra-b23/linen-home':'/tmp/astra-b22/linen-rooms';
const {folder,root}=trial??(option==='lanes'?json((await import('./school-lanes-stage.mjs')).file):option==='school'?p:option==='linen'?{folder:linen,root:join(linen,'capital')}:t);
const control=trial?trial.source:home?'/tmp/astra-b22/linen-rooms/capital':option==='lanes'?p.root:option==='school'?p.source:option==='linen'?'/tmp/astra-b21/linen/capital':t.base.root;
const selected=flags.includes('--after')?['after']:['before','after'];
const location=k=>k==='after'?root:control;
const prep=option==='theatre'||mode==='union'||mode==='listen'||mode==='hall'||mode==='ward'||mode==='quarter'?['--import','./chunk/audit/passage-dom.mjs']:[];
function run(args,which,extra={}){
 ready();
 return execFileSync(process.execPath,[...prep,...args],{cwd:repo,maxBuffer:36e6,
   env:{...process.env,ROOT:location(which),...extra},encoding:'utf8'});
}
if(flags.includes('--world')){
 ready();const {load}=await import('./load.mjs'),L=await load('city',8);
 if(mode==='listen'||mode==='hall'||mode==='quarter')Object.assign(L.world.shotsExtra,json(join(folder,'fit.json')).views);
 if(option==='theatre')Object.assign(L.world.shotsExtra,json(join(t.root,'src/chunk/theatre.json')).views);
 for(const scan of ['overlap','repeat','streets']){
   ready();
   const {audit}=await import('./'+scan+'.mjs'),seen=new Set();
   const onPair=(type,a,b)=>seen.add([type,a.signature,...[a.id,b.id].sort()].join('|'));
   const result=await audit(L,{biome:'city',seed:8,all:true,limit:30000,onPair});
   if(scan==='repeat')result.pairs=[...seen];
   save(join(folder,flags[0]+'-'+scan+'.json'),result);
 }
 process.exit(0);
}
if(flags.includes('--layout')){
 if(!flags.includes('--reuse'))for(const k of selected)run([process.argv[1],k,'--world',home?'--home':'--'+option],k);
 const digest={};
 for(const scan of ['overlap','repeat','streets']){
  const [a,b]=['before','after'].map(k=>json(join(folder,k+'-'+scan+'.json')));
  const r=digest[scan]={before:a.counts,after:b.counts,added:[]};
  if(scan==='repeat'){
   const first=new Set(a.pairs);r.added=b.pairs.filter(x=>!first.has(x));
  }else for(const [key,rows] of Object.entries(b.samples)){
   const old=new Set(a.samples[key].map(t=>JSON.stringify(t)));
   for(const t of rows)if(!old.has(JSON.stringify(t)))r.added.push({key,t});
  }
  console.log(scan,JSON.stringify(a.counts),JSON.stringify(b.counts),r.added.length);
 }
 save(join(folder,'layout.json'),digest);
 if(Object.values(digest).some(r=>r.added.length))process.exitCode=1;
}
if(flags.includes('--solid')){
 const test=flags.includes('--local')?'near':'broad';
 const report={};
 for(const k of ['before','after']){
  const log=join(folder,k+'-'+test+'.log');
  if(!flags.includes('--reuse')&&selected.includes(k)){
   const extra={};
   if(k==='after')extra.SOLID_REPLAY_POST=String(report.before.post);
   if(test==='near'&&mode==='ward'){
     // The old page lacks the new bedrooms. Sample the same seven
     // locations on both sides of the comparison, including the bathroom.
     const {all}=json(join(folder,'b26-lenses.json'));
     const eyes=['schoolLane','schoolGreen','schoolBend','lnStair-day','lnFront-day','lnBath-day','lnMain-day'];
     extra.SOLID_POINTS=JSON.stringify(eyes.map(k=>[all[k].x,all[k].z]));
     extra.SOLID_RADIUS='32';
   }else if(test==='near'&&(mode==='listen'||mode==='hall'||mode==='quarter')){
    extra.SOLID_POINTS=JSON.stringify([...(mode==='hall'||mode==='quarter'?[[-635,5994]]:[]),[-640,5910],[-638,5935],[-646,5954],[-647,5978],[-631,5977]]);
    extra.SOLID_RADIUS='19';
   }else if(test==='near'){
    extra.SOLID_VIEWS=mode==='union'?'schoolRoad,shop-cornerProduce4-in,shop-freshway15-in,entrance6,annex9':
      mode==='finish'?'lnSeat-day,lnKitchen-day,lnEntry-day,lnStair-day':option==='lanes'||mode==='fronts'||mode==='lived'?'schoolLane,schoolBend,schoolGreen':option==='school'?'schoolRoad,schoolYard,courtStart':
      option==='linen'?'lnSeat-day,lnStand-day,lnRear-day':'junction,junctionTurn,schoolRoad,dinerLane-day,drumCourt-day';
    extra.SOLID_RADIUS=option==='linen'||mode==='finish'?'28':'55';
   }
   let text;
   try{text=run(['chunk/audit/solid.mjs','city','3000','10','8'],k,extra)}
   catch(e){if(e.status!==1||!e.stdout?.includes('proof '))throw e;text=e.stdout}
   writeFileSync(log,text);
  }
  const info=read(log).split('\n').find(t=>t.startsWith('proof '));
  assert(info,log);
  const f=report[k]=JSON.parse(info.slice(6));
  assert(f.n===3000&&f.ran===10&&f.steps===9600&&Object.values(f.E).every(t=>t.runs===12));
  console.log(k,test,read(log).split('\n').find(t=>/^(pass|FAIL) city/.test(t)));
 }
 save(join(folder,'proof-'+test+'.json'),report);
 for(const k of ['H','G','lost','through','sunk'])if(report.after[k]>report.before[k]){
   console.warn('Inspect',k,report.before[k],report.after[k]);process.exitCode=1;
 }
}
