// Run after station-architecture-stage.mjs --stage. B12 is read-only.
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b13/station', read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const paths=json(join(dir,'paths.json')),check=p=>json(join(paths[p].base,'check.json'));
const state=process.argv[2];
if(state==='--cost'){
  const results={};
  for(const k of ['before','after']){
    const child=execFileSync(process.execPath,[fileURLToPath(import.meta.url),k],{env:{...process.env,ROOT:paths[k].root},encoding:'utf8'});
    results[k]=JSON.parse(child.trim().split('\n').at(-1));
    console.log(k,results[k].bufferBytes,'bytes');
    console.table(results[k].topViews.map(({view,triangles,calls})=>({view,triangles,calls})));
  }
  writeFileSync(join(dir,'cost.json'),JSON.stringify(results,null,2)+'\n');
}else if(['before','after'].includes(state)){
  const {load}=await import(join(src,'chunk/audit/load.mjs'));
  const {profile}=await import(join(src,'chunk/audit/view-cost.mjs'));
  const scene=await load('wall',8),{world:w}=scene,shots={};
  for(const k of ['exchangePlatform','exchangeGround','exchangeRoof','exchangeLink'])shots[k]=w.shots[k];
  console.log(JSON.stringify(profile({...scene,world:{...w,shots,shotsExtra:{}}},'wall')));
}else{
  // Rerun the exact B12 test, with output base redirected and imports
  // resolved from the original checker. Never overwrite the reference.
  assert([undefined,'--load','--saved'].includes(state),'Use --cost, --load, --saved or no switch');
  const loaded=state==='--load';
  if(state!=='--saved'){
    const code=read(join(src,'chunk/audit',loaded?'station-load.mjs':'station-check.mjs'));
    const out=join(dir,loaded?'loaded.mjs':'replay.mjs');
    assert.equal(code.split('/tmp/astra-b12/station').length,2);
    writeFileSync(out,code.replace('/tmp/astra-b12/station',dir).replaceAll("import('./station-","import('"+src+"/chunk/audit/station-"));
    execFileSync(process.execPath,[out,'after'],{env:{...process.env,CAP:src},stdio:'inherit'});
  }
  if(loaded){
    const result=json(join(paths.after.base,'load.json'));
    assert.deepEqual(result.errors,[]);
    console.log('Bridge, slow control and two loaded climbs passed');
    process.exit(0);
  }
  if(state==='--saved'){
    const fit=json(join(dir,'fit.json'));
    assert.deepEqual(fit.unattached,[]);
    assert.deepEqual(fit.penetrations,[]);
    const spec=read(join(paths.after.root,'src/chunk/exchange.json'));
    assert(read(join(dir,'survey.json'))===spec,'Stage survey changed');
    const load=json(join(paths.after.base,'load.json'));
    assert.deepEqual(load.errors,[]);
    console.log('Saved bridge and climb results',load.bridge.maxDiff,load.up.finished,load.down.finished);
  }
  const a=check('before'),b=check('after');
  for(const key of ['home','eyes','movers','landmarks','trips','sight','eyeShift','clearance'])assert.deepEqual(b[key],a[key],key);
  for(const key of ['vehicles','fromStation']){
    assert.deepEqual(Object.keys(b[key]),Object.keys(a[key]),key);
    for(const [drone,r] of Object.entries(a[key])){
      const t=b[key][drone];
      assert.deepEqual(t.end,r.end,drone+' end');
      assert(Math.abs(t.distance-r.distance)<.00001&&Math.abs(t.peakSpeed-r.peakSpeed)<.00001,drone+' path');
    }
  }
  for(const key of Object.keys(a.stats))if(key!=='instances')assert.deepEqual(b.stats[key],a.stats[key],key);
  assert(!b.errors.length);
  console.log('All B12 controls retained. Sight before',a.sight,'after',b.sight);
}
