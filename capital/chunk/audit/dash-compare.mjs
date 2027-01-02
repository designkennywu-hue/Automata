// T-091. Assert exact replay inputs, record every move, retain failed scans.
// Run from capital after the art reviewer has released its browser.
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hold,src,json,save,digest} from './idle-city-base.mjs';
const dir='/tmp/astra-b29/scans';
const station=json('/tmp/astra-b28/blocks/built.json');
const original=json('/tmp/astra-b26/hall/end-uQLu9y/proof-near.json');
const cases=[
 ['arcade','city','/tmp/astra-b28/linen/capital',{SOLID_POINTS:'[[-635,5994],[-640,5910],[-638,5935],[-646,5954],[-647,5978],[-631,5977]]',SOLID_RADIUS:'19',SOLID_REPLAY_POST:String(original.before.post)}],
 ['city','city','/tmp/astra-b28/linen/capital'],
 ['town','town',src],
 ['wall','wall',station.root],
 ['station','wall',station.root,{SOLID_POINTS:'[[154.6,5315.7],[157.7,5311.7],[149,5311.7],[88.65,5306.44],[91.24,5306.46]]',SOLID_RADIUS:'13',SOLID_REPLAY_POST:String(json(src+'/chunk/shots/wall/B28/checks.json').before.solid.post)}],
 ['monument','monument',src]
];
hold();mkdirSync(dir,{recursive:true});
const report={scanner:digest(src+'/chunk/audit/solid.mjs'),cases:{}};
for(const [id,biome,root,extra={}] of cases){
 const pair=report.cases[id]={biome,root,extra};
 for(const mode of ['legacy','discs']){
  hold();
  const env={...process.env,ROOT:root,GOMAXPROCS:'2',SOLID_DASH_STARTS:mode};
  for(const k of ['SOLID_REPLAY_POST','SOLID_RADIUS','SOLID_VIEWS','SOLID_POINTS','BIOME_JOB_SEED'])delete env[k];
  Object.assign(env,extra);
  const run=spawnSync(process.execPath,['--import','./chunk/audit/passage-dom.mjs','chunk/audit/solid.mjs',biome,'3000','10','8'],
   {env,cwd:src,encoding:'utf8',maxBuffer:12e6,timeout:480000});
  if(run.error)throw run.error;
  writeFileSync(dir+'/'+id+'-'+mode+'.log',run.stdout+run.stderr);
  const lines=run.stdout.split('\n'),rec=lines.find(v=>v.startsWith('proof '));
  assert(rec,run.stderr.slice(-750));
  const result=JSON.parse(rec.slice(6)),changes=lines.filter(v=>v.startsWith('start ')).map(v=>JSON.parse(v.slice(6)));
  assert.equal(changes.length,result.moved+result.skipped);
  for(const item of changes)if(item.action==='move'){
   assert(item.from&&item.to&&item.support&&item.supportTo,JSON.stringify(item));
   if(mode==='discs'&&item.kind==='dash')assert(item.metres<=3);
  }
  if(result.skipped)assert.notEqual(run.status,0);
  pair[mode]={status:run.status,result,changes,through:lines.find(v=>v.startsWith('   through:'))};
  console.log(id,mode,run.status,'holes',result.H,'ghosts',result.G,'through',result.through,'moved',result.moved,'skipped',result.skipped);
 }
 const a=pair.legacy.result,b=pair.discs.result;
 for(const k of ['n','H','G','hash','startsHash','s','post','ran','steps','sunk','lost'])assert.equal(a[k],b[k],k);
 for(const k of ['rover','car','prowl'])assert.deepEqual(a.E[k],b.E[k],k);
 save(dir+'/results.json',report);
}
