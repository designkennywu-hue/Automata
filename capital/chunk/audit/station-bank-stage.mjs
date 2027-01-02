// T-044. A private clone from the exact B15 page sources. No live actions.
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync,cpSync,copyFileSync,symlinkSync,mkdtempSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {bank,check} from './station-bank.mjs';
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b16/station', read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),save=(p,x)=>writeFileSync(p,JSON.stringify(x)+'\n');
const has=k=>process.argv.includes('--'+k);
const reference='/tmp/astra-b15/station/after-SepjMF';
const before={root:join(reference,'capital'),base:reference,pages:join(reference,'pages')};
const path=join(dir,'paths.json'),old=json(join(before.root,'src/chunk/exchange.json'));
const spec=bank(old),quality=check(old,spec);
const {checkFit}=await import(join(src,'chunk/audit/station-architecture.mjs'));
const {bridge}=json(join(src,'research/wall-exchange.json'));
// checkFit rebuilds the bridge from the original B12 base. Retain
// B15's lane interval in its unchanged floor partition.
const baseline=json(join('/tmp/astra-b12/station/after-9ZtX4f/capital','src/chunk/exchange.json'));
const lane=spec.groups.paving.boxes.find(q=>q.x===121&&q.X===160);
Object.assign(baseline.groups.paving.boxes.find(q=>q.x===121&&q.X===160),lane);
const fit=checkFit(spec,baseline,bridge);
assert.deepEqual(fit.penetrations,[]);assert.deepEqual(fit.unattached,[]);
mkdirSync(dir,{recursive:true});
save(join(dir,'survey.json'),spec);save(join(dir,'fit.json'),{...fit,quality});
console.log('Checked',quality);
if(has('self-test')){
  const altered=structuredClone(spec),a=altered.groups.gx07Finish.boxes;
  a.push({...a.at(-1)});assert(checkFit(altered,baseline,bridge).penetrations.length);
  a.at(-1).y+=120;a.at(-1).h+=120;
  assert(checkFit(altered,baseline,bridge).unattached.length);
  a.pop();
  altered.groups['Gauge repair'].boxes[7].mat='blue';
  assert.throws(()=>check(old,altered));
  altered.groups['Gauge repair'].boxes[7].mat='fx_jacket';
  altered.workLights[0].o[0]-=4;
  assert.throws(()=>check(old,altered));
  console.log('Duplicate, floating, surviving mint and changed lamp controls pass');
}
const day='exchangePlatform',q=spec.views[day];
const night=[day+'-night',q.x,q.y,q.z,q.dist,q.yaw,q.pitch,q.fov,'night'].join(',');
const eyes=read(join(reference,'../eyes.txt')).trim().split(/\s+/);
assert(eyes.includes(day)&&eyes.includes(night));
writeFileSync(join(dir,'eyes.txt'),day+' '+night+'\n');
if(!['stage','pages','pictures'].some(has))process.exit(0);
function stage(){
  const snapshot=before.root,base=mkdtempSync(join(dir,'after-')),root=join(base,'capital'),pages=join(base,'pages');
  for(const p of [pages,join(root,'chunk')])mkdirSync(p,{recursive:true});
  for(const d of ['src','chunk/library'])cpSync(join(snapshot,d),join(root,d),{recursive:true});
  for(const f of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(snapshot,f),join(root,f));
  for(const p of [base,root])symlinkSync(join(snapshot,'node_modules'),join(p,'node_modules'),'dir');
  symlinkSync(join(snapshot,'../drone'),join(base,'drone'),'dir');
  save(join(root,'src/chunk/exchange.json'),spec);
  return {root,pages,base,snapshot};
}
const after=has('stage')?stage():json(path).after,{root,pages,base}=after;
assert(root.startsWith(dir+'/after-')&&after.snapshot===before.root);
assert.deepEqual(json(join(root,'src/chunk/exchange.json')),JSON.parse(JSON.stringify(spec)),'Use --stage to create a new copy');
assert.equal(read(join(root,'src/chunk/exchange.js')),read(join(before.root,'src/chunk/exchange.js')));
if(has('stage'))save(path,{before,after});
console.log('B15',before.base,'\nB16',base);
if(has('pictures'))execFileSync(process.execPath,['chunk/audit/geometry.mjs','wall',join(base,'views'),'size=960x540','range=2200','seed=8',
  'exchangePlatform'],{cwd:src,env:{...process.env,ROOT:root},stdio:'inherit'});
if(has('pages'))execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit'});
