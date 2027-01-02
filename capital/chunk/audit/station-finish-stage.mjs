// Private B15 roomless Garrison trial. B14 and its source tree are read-only.
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync,cpSync,copyFileSync,symlinkSync,mkdtempSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {finish,check,loader,eyes} from './station-finish.mjs';
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b15/station', read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),save=(p,x)=>writeFileSync(p,JSON.stringify(x)+'\n');
const has=k=>process.argv.includes('--'+k);
const reference='/tmp/astra-b14/station/after-goiyO6';
const before={root:join(reference,'capital'),base:reference,pages:join(reference,'pages')};
const path=join(dir,'paths.json'),old=json(join(before.root,'src/chunk/exchange.json'));
const spec=finish(old),quality=check(old,spec);
const baseline=json(join('/tmp/astra-b12/station/after-9ZtX4f/capital','src/chunk/exchange.json'));
const {checkFit}=await import(join(src,'chunk/audit/station-architecture.mjs'));
const {bridge}=json(join(src,'research/wall-exchange.json'));
// Compare every old group to the B12 model with the same continuous
// traffic strip. check() proves the B14 court partition is unchanged.
const lane=spec.groups.paving.boxes.find(q=>q.x===121&&q.X===160);
Object.assign(baseline.groups.paving.boxes.find(q=>q.x===121&&q.X===160),lane);
const night=eyes.map(k=>{
  const {x,y,z,dist,yaw,pitch,fov}=spec.views[k];
  return [k+'-night',x,y,z,dist,yaw,pitch,fov,'night'].join(',');
});
const fit=checkFit(spec,baseline,bridge);
assert.deepEqual(fit.penetrations,[]);assert.deepEqual(fit.unattached,[]);
mkdirSync(dir,{recursive:true});
save(join(dir,'survey.json'),spec);save(join(dir,'fit.json'),{...fit,quality});
console.log('Checked',quality);
if(has('self-test')){
  const altered=structuredClone(spec),a=altered.groups.gx07Finish.boxes;
  a.push({...a[0]});assert(checkFit(altered,baseline,bridge).penetrations.length);
  a.at(-1).y+=120;a.at(-1).h+=120;
  assert(checkFit(altered,baseline,bridge).unattached.length);
  altered.workLights[0].o[0]-=4;
  assert.throws(()=>check(old,altered),/Light separated/);
  console.log('Negative controls pass');
}
writeFileSync(join(dir,'eyes.txt'),[...eyes,...night].join(' ')+'\n');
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
  const file=join(root,'src/chunk/exchange.js');
  writeFileSync(file,loader(read(file)));
  return {root,pages,base,snapshot};
}
const after=has('stage')?stage():json(path).after,{root,pages,base}=after;
assert(root.startsWith(dir+'/after-')&&after.snapshot===before.root);
assert.deepEqual(json(join(root,'src/chunk/exchange.json')),JSON.parse(JSON.stringify(spec)),'Use --stage to create a new copy');
assert.equal(read(join(root,'src/chunk/exchange.js')),loader(read(join(before.root,'src/chunk/exchange.js'))));
if(has('stage'))save(path,{before,after});
console.log('B14',before.base,'\nB15',base);
if(has('pictures'))execFileSync(process.execPath,['chunk/audit/geometry.mjs','wall',join(base,'views'),'size=960x540','range=2200','seed=8',
  'exchangePlatform','exchangeGround','exchangeRoof','exchangeLink'],{cwd:src,env:{...process.env,ROOT:root},stdio:'inherit'});
if(has('pages'))execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit'});
