// T-086. Replay both frozen pairs with the stock scanner verbatim. Change
// just the resolver for the placement function in a private scratch folder.
import assert from 'node:assert/strict';
import {copyFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {hold,src,json,save,read,digest} from './idle-city-base.mjs';
const output='/tmp/astra-b27/dash',root='/tmp/astra-b26/hall/end-uQLu9y';
const site={before:'/tmp/astra-b24/listen/market-hlaii4/capital',after:root+'/capital'};
const folder=join(output,'trial'),audit=join(src,'chunk/audit');
const file=key=>JSON.stringify(pathToFileURL(join(audit,key+'.mjs')).href);
const proof=t=>JSON.parse(t.split('\n').find(k=>k.startsWith('proof ')).slice(6));
hold();
mkdirSync(folder,{recursive:true});
for(const k of ['load','truth'])writeFileSync(join(folder,k+'.mjs'),'export * from '+file(k)+';\n');
// Reuse the upstream self-test in the trial module with the place symbol
// bound to our adapter. Keep the control untouched, including all fixtures.
const startBody=read(join(audit,'solid-starts.mjs'));
const fixture=startBody.slice(startBody.indexOf('export async function selfTest()'));
assert(fixture.startsWith('export')&&fixture.includes("import('../../../drone/src/'"));
writeFileSync(join(folder,'solid-starts.mjs'),[
 "import assert from 'node:assert/strict';",
 'import {truth} from '+file('truth')+';',
 'import {supported,crossing} from '+file('solid-starts')+';',
 'import {place} from '+file('listen-dash-starts')+';',
 'export {place,supported,crossing};',
 fixture.replace('../../../drone/src/',new URL('../../../drone/src/',import.meta.url).href)
].join('\n'));
const normal=join(audit,'solid.mjs'),trial=join(folder,'solid.mjs');
copyFileSync(normal,trial);
assert.equal(digest(normal),digest(trial));
const result={scanner:digest(normal),roots:site,findings:[]};
const guard=(pass,...items)=>{if(!pass)result.findings.push(items)};
function run(path,args,env){
 hold();
 const r=spawnSync(process.execPath,['--import','./chunk/audit/passage-dom.mjs',path,...args],{
   cwd:src,env:{...env,SOLID_DASH_STARTS:'legacy'},encoding:'utf8',maxBuffer:16e6});
 if(r.status&&!r.stdout.includes('proof '))throw Error(r.stdout+' '+r.stderr);
 return r.stdout;
}
for(const [key,path] of [['control',normal],['trial',trial]]){
 const msg=run(path,['--self-test'],{...process.env,TMPDIR:output,ROOT:site.after});
 assert(msg.includes('PASS placement:'));result[key+'Fixture']=msg.trim();
 console.log(key,msg.trim());
}
for(const area of ['near','broad']){
 const old=json(join(root,'proof-'+area+'.json'));
 const reports=result[area]={};
 for(const side of ['before','after']){
  const env={...process.env,TMPDIR:output,ROOT:site[side]};
  for(const flag of ['SOLID_REPLAY_POST','SOLID_POINTS','SOLID_RADIUS','SOLID_VIEWS','BIOME_JOB_SEED'])delete env[flag];
  const saved=read(join(root,side+'-'+area+'.log'));assert.deepEqual(proof(saved),old[side]);
  if(area==='near'){
   const {spots,spread}=JSON.parse(saved.split('\n')[0].slice('Local drops '.length));
   env.SOLID_POINTS=JSON.stringify(spots);env.SOLID_RADIUS=String(spread);
  }
  if(side==='after')env.SOLID_REPLAY_POST=String(old.before.post);
  const pair=reports[side]={};
  for(const [name,path] of [['original',normal],['trial',trial]]){
   const text=run(path,['city','3000','10','8'],env);
   writeFileSync(join(output,side+'-'+area+'-'+name+'.log'),text);
   const r=pair[name]=proof(text);
   if(name==='original')assert.deepEqual(r,old[side]);
   else{
    for(const k of ['n','H','G','hash','startsHash','s','post','sunk','lost','ran','steps'])assert.equal(r[k],old[side][k],k);
    for(const kind of ['rover','prowl','car'])assert.deepEqual(r.E[kind],old[side].E[kind]);
    guard(!r.skipped&&!r.through&&r.E.dash.runs===12,side,area,r);
    pair.moves=text.split('\n').filter(s=>s.startsWith('start ')).map(s=>JSON.parse(s.slice(6)));
   }
   console.log(area,side,name,'crossings',r.through,'changed',r.moved,'skipped',r.skipped,'Dash still',r.E.dash.still);
  }
 }
 save(join(output,'scans.json'),result);
}
assert(result.findings.length===0,'See scans.json');
