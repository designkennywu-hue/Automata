// T-067. Append the source of a single initializer to the two frozen
// T-054 controls in /tmp. No controller edits or built page content reads.
import {cpSync,existsSync,mkdirSync,statSync,symlinkSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {src,ids,hold,read,save,digest,json,replaceOnce,dir as city,wall} from './idle-city-base.mjs';
import {startParked} from './idle-rest-init.mjs';

const root='/tmp/astra-b22/idle',verify=process.argv.includes('--verify');
hold();
if(!verify){
  mkdirSync(root,{recursive:true});
  if(!existsSync(root+'/node_modules'))symlinkSync(src+'/node_modules',root+'/node_modules','dir');
}
const checks={};
for(const [biome,origin] of Object.entries({city,wall})){
  hold();
  const control=origin+'/control',target=root+'/'+biome,pages=target+'/pages';
  const engine='/capital/src/engine.js',source=read(control+engine);
  const hash=json(origin+'/staged.json');
  assert.equal(digest(control+engine),(hash.variants||hash).control.engine);
  assert.equal(digest(origin+'/trial'+engine),(hash.variants||hash).trial.engine);
  assert(!/__idleFleet|__skinTrial|__farRails/.test(source));
  const where='const draws = drawRanges(world, MESH, VERT, meshIndices);';
  const patch="import {PARTS as parkedParts} from './models.js';\n"+startParked.toString()+'\n'+
    replaceOnce(source,where,where+'\n  if(new URLSearchParams(location.search).get("idleRest")!=="off") startParked(world, draws, parkedParts, '+JSON.stringify(ids)+');');
  if(!verify){
    assert(!existsSync(target),'Keep the existing copy. Use --verify.');
    mkdirSync(pages,{recursive:true});
    for(const f of ['capital','drone'])cpSync(control+'/'+f,target+'/'+f,{recursive:true,verbatimSymlinks:true});
    writeFileSync(target+engine,patch);
    hold();
    execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:target+'/capital',stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
  }
  assert.equal(read(target+engine),patch);
  const same={};
  for(const f of ['capital/src/main.js','capital/src/fleet.js','capital/src/models.js','capital/src/drone.js',
    'capital/src/drop.js','capital/src/chunk/dress.js','capital/src/draw-ranges.js','capital/src/shaders.js',
    'capital/chunk/drones.mjs','capital/chunk/build.mjs','capital/chunk/ui.js','drone/src/damage.js',
    ...(biome==='city'?['capital/src/chunk/passage-city.json']:['capital/src/chunk/wall-biome.js'])]){
    const t='/'+f;same[f]=digest(control+t);
    for(const site of [origin+'/trial',target])assert.equal(digest(site+t),same[f],site+t);
  }
  const bytes=statSync(pages+'/city.html').size;assert(bytes>1000000);
  checks[biome]={control,pages,bytes,before:digest(control+engine),after:digest(target+engine),same};
  console.log(biome,pages,bytes);
}
if(verify)assert.deepEqual(checks,json(root+'/stage.json'));
else save(root+'/stage.json',checks);
