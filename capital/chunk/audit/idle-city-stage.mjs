// From capital: node chunk/audit/idle-city-stage.mjs [--verify]
// Clone T-052 sources only. Reuse the audited T-054 branch only if the
// unguarded engine is exactly the source from which that branch was made.
import assert from 'node:assert/strict';
import {existsSync,copyFileSync,cpSync,writeFileSync,mkdirSync,statSync,symlinkSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {src,dir,prior,control,trial,wall,hold,read,save,digest,json,ledger,replaceOnce} from './idle-city-base.mjs';
import {controls} from './idle-fleet-test.mjs';

hold();
const report=ledger(),verify=process.argv.includes('--verify');
const engine='/capital/src/engine.js',ranges='/capital/src/idle-fleet-ranges.mjs';
const previous=json(wall+'/staged.json');
assert.equal(digest(prior+engine),previous.control.engine);
assert.equal(digest(wall+'/trial'+engine),previous.trial.engine);
assert.equal(digest(wall+'/trial'+ranges),digest(import.meta.dirname+'/idle-fleet-ranges.mjs'));
const source=read(wall+'/trial'+engine);
const patched=replaceOnce(source,'if(globalThis.__BIOME__==="wall")try{',
  'if(globalThis.__BIOME__==="city"&&world.passageTrial)try{');
const manifest={ledger:report,adversarial:controls(),source:{},variants:{}};
if(!verify){
  mkdirSync(dir,{recursive:true});
  if(!existsSync(dir+'/node_modules'))symlinkSync(src+'/node_modules',dir+'/node_modules','dir');
}
for(const role of ['control','trial']){
  hold();
  const base=role==='control'?control:trial;
  if(!verify){
    assert(!existsSync(base),'Existing snapshot '+base+' — use --verify');
    mkdirSync(base+'/pages',{recursive:true});
    for(const k of ['capital','drone'])cpSync(prior+'/'+k,base+'/'+k,{recursive:true,verbatimSymlinks:true});
    symlinkSync(src+'/node_modules',base+'/node_modules','dir');
    if(role==='trial'){
      copyFileSync(import.meta.dirname+'/idle-fleet-ranges.mjs',base+ranges);
      writeFileSync(base+engine,patched);
    }
  }
  for(const f of ['capital/src/main.js','capital/src/fleet.js','capital/src/drone.js','capital/src/drop.js',
    'capital/src/models.js','capital/src/chunk/dress.js','capital/src/chunk/passage-city.json','capital/src/chunk/finish-look.js',
    'capital/src/chunk/passage-city-install.mjs','capital/src/chunk/passage-rebase.mjs','capital/src/draw-ranges.js',
    'capital/chunk/ui.js','capital/chunk/drones.mjs','capital/chunk/build.mjs','drone/src/damage.js']){
    manifest.source[f]=digest(prior+'/'+f);assert.equal(digest(base+'/'+f),manifest.source[f],f);
  }
  if(role==='control')assert.equal(digest(prior+engine),digest(base+engine));
  else{
    assert.equal(read(base+engine),patched);
    assert.equal(digest(base+ranges),digest(import.meta.dirname+'/idle-fleet-ranges.mjs'));
  }
  const pages=base+'/pages',page=pages+'/city.html';
  if(!verify){
    hold();
    execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:base+'/capital',stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
  }
  assert(statSync(page).size>1000000);
  manifest.variants[role]={pages,bytes:statSync(page).size,engine:digest(base+engine)};
}
if(verify)assert.deepEqual(manifest,json(dir+'/staged.json'));
else save(dir+'/staged.json',manifest);
console.log(JSON.stringify({parts:report.parts,owned:report.owned,views:Object.fromEntries(Object.entries(report.results).map(([k,r])=>[k,[r.parkedSavings,r.scoutSavingsEstimate]])),variants:manifest.variants}));
