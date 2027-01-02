// From capital/ after the B12 private study. Nothing in the B12 build is written.
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync,cpSync,copyFileSync,symlinkSync,mkdtempSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {architecture,checkFit} from './station-architecture.mjs';
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b13/station', read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),save=(p,x)=>writeFileSync(p,JSON.stringify(x)+'\n');
const has=k=>process.argv.includes('--'+k);
const before=json('/tmp/astra-b12/station/paths.json').after;
const path=join(dir,'paths.json'),baseSpec=json(join(before.root,'src/chunk/exchange.json'));
const {bridge}=json(join(src,'research/wall-exchange.json'));
assert(baseSpec.after);
const spec=architecture(baseSpec,bridge);
mkdirSync(dir,{recursive:true});
save(join(dir,'survey.json'),spec);
const fit=checkFit(spec,baseSpec,bridge);
save(join(dir,'fit.json'),fit);
console.log('Additions',fit.counts,'unattached',fit.unattached.length,'collisions',fit.penetrations.length);
if(fit.unattached.length||fit.penetrations.length){console.log(fit.unattached.slice(0,2),fit.penetrations.slice(0,5));process.exit(1)}
if(has('self-test')){
  const fake=structuredClone(spec),tags=fake.groups.gx07Platform.boxes;
  const i=tags.push({...tags[0]})-1;
  const j=tags.push({x:160,X:161,v:-1107,V:-1105,y:100,h:101,mat:'iron'})-1;
  const bad=checkFit(fake,baseSpec,bridge);
  assert(bad.unattached.some(([key,k])=>key==='gx07Platform'&&k===j));
  assert(bad.penetrations.some(([,a,b])=>[a,b].some(([key,k])=>key==='gx07Platform'&&k===i)));
  console.log('Negative controls caught both a repeated plate and an unsupported box');
}
if(!['stage','pages','pictures'].some(has))process.exit(0);
function stage(){
  const snapshot=before.root,base=mkdtempSync(join(dir,'after-')),root=join(base,'capital'),pages=join(base,'pages');
  for(const p of [pages,join(root,'chunk')])mkdirSync(p,{recursive:true});
  for(const d of ['src','chunk/library'])cpSync(join(snapshot,d),join(root,d),{recursive:true});
  for(const f of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(snapshot,f),join(root,f));
  for(const p of [base,root])symlinkSync(join(snapshot,'node_modules'),join(p,'node_modules'),'dir');
  symlinkSync(join(snapshot,'../drone'),join(base,'drone'),'dir');
  return {root,pages,base,snapshot};
}
const after=has('stage')?stage():json(path).after,{root,pages,base}=after;
assert(root.startsWith(dir+'/after-')&&after.snapshot===before.root&&existsSync(join(root,'src/chunk/exchange.json')));
const target=join(root,'src/chunk'),overlay=read(join(before.root,'src/chunk/exchange.js'));
if(!has('stage')){
  const saved=json(join(target,'exchange.json'));
  assert.deepEqual(saved,JSON.parse(JSON.stringify(spec)),'B13 changed. Use --stage to create a new copy');
}
const old='d,material,...spec.palette[tone],.26';
assert.equal(overlay.split(old).length,2);
// Map the study tones to native Garrison materials. Keep all existing
// study transforms, calls, removals, light, RNG, paths and activity.
if(has('stage'))writeFileSync(join(target,'exchange.js'),overlay.replace(old,
  'd,spec.finishes[tone]??material,...spec.palette[tone],spec.finishes[tone] == null ? .26 : ((data.length/12*997)%8179)/8179'));
if(has('stage'))save(join(target,'exchange.json'),spec);
if(has('stage'))save(path,{before,after});
console.log('Approved B12',before.base,'\nB13',base);
if(has('pictures')){
  const names=(process.env.STATION_EYES||'exchangePlatform,exchangeGround,exchangeRoof,exchangeLink').split(',');
  const size=process.env.STATION_SIZE||'960x540';
  execFileSync(process.execPath,['chunk/audit/geometry.mjs','wall',join(base,'views'),'size='+size,'range=2200','seed=8',...names],{cwd:src,env:{...process.env,ROOT:root},stdio:'inherit'});
}
if(has('pages'))execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit'});
