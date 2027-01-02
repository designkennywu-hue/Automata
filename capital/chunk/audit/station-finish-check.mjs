// Run after station-finish-stage.mjs --stage. B14 is read-only.
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b15/station', read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const paths=json(join(dir,'paths.json'));
const control=join(dir,'control');
const check=p=>json(join(p==='before'?control:paths[p].base,'check.json'));
const state=process.argv[2];
if(state==='--floor'){
  process.env.ROOT=paths.after.root;
  const {load}=await import(join(src,'chunk/audit/load.mjs'));
  const {truth}=await import(join(src,'chunk/audit/truth.mjs'));
  const {roundTrip}=await import(join(src,'chunk/audit/civic-routes.mjs'));
  const L=await load('wall',8),r=truth(L),survey=json(join(paths.after.root,'src/chunk/exchange.json'));
  const side={at:(u,v)=>[u,v+6360],local:(x,z)=>[x,z-6360],y:10.175};
  const tiles=survey.groups.gx07Floor.boxes.concat(survey.groups.paving.boxes.filter(q=>q.x===121&&q.X===160));
  let worstDraw=0,worstSupport=0;
  for(const q of tiles){
    const [x,z]=side.at((q.x+q.X)/2,(q.v+q.V)/2),h=q.h+10;
    const hit=r.ray([x,h+.012,z],[0,-1,0],.05);
    assert(hit,'Missing floor at '+[x,z]);
    worstDraw=Math.max(worstDraw,Math.abs(hit.p[1]-h));
    worstSupport=Math.max(worstSupport,Math.abs(L.W.floor(x,z,h+.03,.04)-h));
  }
  assert(Math.max(worstDraw,worstSupport)<.001,JSON.stringify({worstDraw,worstSupport}));
  const trips={};
  for(const [tag,path] of Object.entries({
    bay1:[[125,-1112.49],[145,-1112.49]],bay2:[[125,-1117.72],[145,-1117.72]],
    rack:[[129,-1094],[129,-1087.5],[137,-1087.5]],
    guide:[[142,-1112.3],[142,-1098.2]],
    grate:[[132.44,-1124],[132.44,-1088.6]]
  }))trips[tag]=roundTrip(L,side,path);
  const result={pieces:tiles.length,worstDraw,worstSupport,trips};
  writeFileSync(join(paths.after.base,'floor.json'),JSON.stringify(result,null,2)+'\n');
  console.log(result);
  process.exit(0);
}
if(state==='--cost'){
  const results={};
  for(const k of ['before','after']){
    const child=execFileSync(process.execPath,[fileURLToPath(import.meta.url),k],{env:{...process.env,ROOT:paths[k].root},encoding:'utf8'});
    results[k]=JSON.parse(child.trim().split('\n').at(-1));
    console.log(k,results[k].bufferBytes,'bytes');
    console.table(results[k].topViews.map(({view,triangles,calls})=>({view,triangles,calls})));
  }
  for(const a of results.before.topViews){
    const b=results.after.topViews.find(q=>q.view===a.view);
    assert.equal(b.calls,a.calls,'Added calls '+a.view);
    assert.equal(b.triangles-a.triangles,12*json(join(dir,'fit.json')).quality.boxes);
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
  assert([undefined,'--load','--saved'].includes(state),'Use --floor, --cost, --load, --saved or no switch');
  const loaded=state==='--load';
  if(state!=='--saved'){
    const code=read(join(src,'chunk/audit',loaded?'station-load.mjs':'station-check.mjs'));
    assert.equal(code.split('/tmp/astra-b12/station').length,2);
    // Replay both generated worlds under the same installed controllers.
    // B14 .base stays untouched, including its historical controller log.
    for(const [folder,entry] of [[control,paths.before],[dir,paths.after]]){
      if(folder===control){
        mkdirSync(folder,{recursive:true});
        writeFileSync(join(folder,'paths.json'),JSON.stringify({after:{...entry,base:folder}}));
      }
      const out=join(folder,loaded?'loaded.mjs':'replay.mjs');
      writeFileSync(out,code.replace('/tmp/astra-b12/station',folder).replaceAll("import('./station-","import('"+src+"/chunk/audit/station-"));
      execFileSync(process.execPath,[out,'after'],{env:{...process.env,CAP:src},stdio:'inherit'});
    }
  }
  if(loaded){
    const result=json(join(paths.after.base,'load.json'));
    assert.deepEqual(result.errors,[]);
    assert.deepEqual(result,json(join(control,'load.json')));
    console.log('Bridge, slow control and two loaded climbs passed');
    process.exit(0);
  }
  if(state==='--saved'){
    const fit=json(join(dir,'fit.json'));
    assert.deepEqual(fit.unattached,[]);
    assert.deepEqual(fit.penetrations,[]);
    const spec=read(join(paths.after.root,'src/chunk/exchange.json'));
    assert(read(join(dir,'survey.json'))===spec,'Stage survey changed');
    const floor=json(join(paths.after.base,'floor.json'));
    assert.equal(floor.pieces,1579);
    assert(Math.max(floor.worstDraw,floor.worstSupport)<.001);
    assert.deepEqual(Object.keys(floor.trips),['bay1','bay2','rack','guide','grate']);
    assert(Object.values(floor.trips).every(t=>t.offset<.31&&t.rise<.009001));
    console.log('Floor pieces checked',floor.pieces,'maximum return offset',Math.max(...Object.values(floor.trips).map(t=>t.offset)));
    const profile=json(join(dir,'cost.json'));
    for(const q of profile.before.topViews){
      const t=profile.after.topViews.find(r=>r.view===q.view);
      assert.equal(t.calls,q.calls);
      assert.equal(t.triangles-q.triangles,12*fit.quality.boxes);
    }
    const lights=json(join(paths.after.base,'light','rays.json'));
    assert.equal(lights.length,fit.quality.lights);
    assert(lights.every(r=>r.drift<.032&&r.direct[0]>.025));
    const diags=json(join(paths.after.base,'light','diffuse.json'));
    assert.equal(Object.keys(diags).length,4);
    for(const l of lights)assert(Object.values(diags).some(v=>v.covered[l.id]>0));
    console.log('Saved all four static cost pairs and all ten direct targets');
    const load=json(join(paths.after.base,'load.json'));
    assert.deepEqual(load.errors,[]);
    assert.deepEqual(load,json(join(control,'load.json')));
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
  assert.equal(b.draws,a.draws);
  assert.deepEqual(b.contacts.hard,[]);
  assert.deepEqual(b.contacts.joins,a.contacts.joins);
  assert(!b.errors.length);
  console.log('All B14 controls retained. Sight before',a.sight,'after',b.sight);
}
