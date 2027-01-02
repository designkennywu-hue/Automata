// node chunk/audit/idle-fleet-stage.mjs after untouched survey & --trial.
// Apply guarded substitutions only in the copied Wall control. Never run
// play, change a controller, or write to a published City page here.
import {writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {prior,dir,control,trial,ids,read,save,copy,digest,hold} from './idle-fleet-base.mjs';
hold();
for(const file of ['survey','guarded']){
  const evidence=JSON.parse(read(join(dir,file+'.json')));
  assert.deepEqual(ids,evidence.names);
  assert.equal(evidence.stages.find(s=>s.tag==='damage').skips.length,file==='survey'?0:11);
}
copy(trial);
const file=trial+'/capital/src/engine.js',ranges='idle-fleet-ranges.mjs';
copyFileSync(join(import.meta.dirname,ranges),join(trial,'capital/src',ranges));
let code=read(file);
assert(!code.includes('skinTrial')&&!code.includes('__idleFleet'));
function patch(key,text){
  assert.equal(code.split(key).length,2,key);
  code=code.replace(key,()=>text);
}
const draws='const draws = drawRanges(world, MESH, VERT, meshIndices);';
patch(draws,draws+'\n'+[
  '  let idle = null;',
  '  if(globalThis.__BIOME__==="wall")try{',
  '    idle=parkedFleet(world,draws,fleetModels,MESH,'+JSON.stringify(ids)+');',
  '    idle.enabled=new URLSearchParams(location.search).get("idleFleet")!=="off";',
  '    globalThis.__idleFleet=idle;',
  '  }catch(e){idle=null;globalThis.__idleFleet={invalid:String(e),enabled:false}}'
].join('\n'));
const draw='function draw(cam, time) { const fx = out.fx;';
patch(draw,draw+'\n    if(idle){ const c=globalThis.__cap; idle.begin(c?.me?.on?(c.pilot?.kind??"?"):null); }');
const put='put(low && d.r && plain(d) ? low';
patch(put,'if(idle && d.first>=idle.lo && d.first<idle.hi && idle.skip(d)) continue;\n        '+put);
patch('for (const d of own) { const m','for (const d of own) { if(idle?.skip(d))continue; const m');
for(const op of ['move','moveMany','skin']){
  const form=op==='skin'?'skin(v, i, at, names) {':op+'(i, a) {';
  patch(form,form+(op==='skin'?' idle?.skin(names);':' idle?.write(i,a.length);'));
}
code="import {parkedFleet} from './"+ranges+"'; import {PARTS as fleetModels} from './models.js';\n"+code;
writeFileSync(file,code);
const untouched={};
for(const path of ['capital/src/main.js','capital/src/fleet.js','capital/src/models.js','capital/src/drone.js',
    'capital/src/chunk/dress.js','capital/chunk/ui.js','capital/chunk/build.mjs','drone/src/damage.js']){
  const sha=digest(join(prior,path));
  for(const f of [control,trial])assert.equal(digest(join(f,path)),sha);
  untouched[path]=sha;
}
const engine='capital/src/engine.js';
assert.equal(digest(join(prior,engine)),digest(join(control,engine)));
const result={prior,untouched};
for(const [label,path] of Object.entries({control,trial})){
  hold();
  const pages=path+'/pages';
  mkdirSync(pages,{recursive:true});
  const out=pages+'/city.html';
  assert(!existsSync(out));
  execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:path+'/capital',stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
  assert.equal(read(out).includes('__idleFleet'),label==='trial');
  result[label]={pages,html:digest(out),engine:digest(join(path,engine))};
}
save(dir+'/staged.json',result);
console.log(JSON.stringify(result));
