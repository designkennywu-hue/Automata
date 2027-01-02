// B28, private frame and block builds with exactly the same vehicle code.
import assert from 'node:assert/strict';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {json,hold,save,digest,src} from './idle-city-base.mjs';
import {archive} from './keeper-control.mjs';
import {stationBuild} from './keeper-fleet.mjs';
import {inventory} from './quarter-fleet.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import './passage-dom.mjs';
const base='/tmp/astra-b28/blocks',control=base+'/paired-fleet',c=json(base+'/built.json');
const stage=join(src,'chunk/shots/wall/B28'),before=join(control,'capital');
const phase=process.argv[2];
hold();
if(phase==='layout'){
 const {load}=await import('./load.mjs'),L=await load('wall',8);
 const w=L.world,report={slot:Object.keys(w.shots).indexOf('exchangeStart'),instances:w.copies,draws:w.draws.length,lights:w.lights.length/12};
 for(const scan of ['overlap','repeat','streets']){
  const {audit}=await import('./'+scan+'.mjs');
  const r=await audit(L,{biome:'wall',seed:8,all:true,limit:30000});
  report[scan]=r.counts;
 }
 console.log(JSON.stringify(report));
}else{
 const live=inventory(join(src,'..'));
 if(!existsSync(control))stationBuild(control);
 assert.deepEqual(inventory(c.folder),live);
 assert.deepEqual(inventory(control),live);
 const pages=control+'/pages';
 if(!existsSync(pages))mkdirSync(pages);
 await guarded(['chunk/build.mjs','city',pages],{cwd:before});
 const report={before:{},after:{}};
 for(const [key,root] of [['before',before],['after',c.root]]){
  hold();
  const data=report[key],env={...process.env,ROOT:root,GOMAXPROCS:'2'};
  data.page=digest(root+'/../pages/city.html');
  const run=args=>execFileSync(process.execPath,['--import','./chunk/audit/passage-dom.mjs',...args],{cwd:src,env,encoding:'utf8',maxBuffer:12e6});
  data.layout=JSON.parse(run([process.argv[1],'layout']));
  console.log(key,data.layout);
  env.SOLID_POINTS=JSON.stringify([[154.6,5315.7],[157.7,5311.7],[149,5311.7],[88.65,5306.44],[91.24,5306.46]]);
  env.SOLID_RADIUS='13';
  if(key==='after')env.SOLID_REPLAY_POST=String(report.before.solid.post);
  let log;
  try{log=run(['chunk/audit/solid.mjs','wall','3000','10','8'])}catch(e){
   if(!e.stdout?.includes('proof '))throw e;
   log=e.stdout;
  }
  writeFileSync(base+'/'+key+'.log',log);
  data.solid=JSON.parse(log.split('\n').find(l=>l.startsWith('proof ')).slice(6));
  console.log(key,data.solid);
 }
 save(stage+'/checks.json',report);
 assert.equal(report.after.page,c.hash);
 for(const field of ['H','G','through','sunk','lost'])assert(report.after.solid[field]<=report.before.solid[field],field);
 for(const k of ['overlap','repeat','streets'])assert.deepEqual(report.after.layout[k],report.before.layout[k]);
}
