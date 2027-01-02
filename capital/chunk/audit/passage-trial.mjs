// Usage from capital: node chunk/audit/passage-trial.mjs --build [--images]
// --verify compares staged sources. --replay also runs every inherited trip.
import assert from 'node:assert/strict';
import {cpSync,mkdirSync,existsSync,symlinkSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {src,json,write} from './campus-join-model.mjs';
import {root,origin,host,model,frame} from './passage-model.mjs';
import {diner} from './passage-diner.mjs';
import {drum} from './passage-drum.mjs';
const flag=k=>process.argv.includes('--'+k),build=flag('build'),verify=flag('verify');
assert(!(build&&verify));
const available=()=>{
  if(!process.env.TIMINGS_FINISHED)for(const state of ['ready','reviewing'])
    assert(!existsSync(join(src,'../Plan/collab/B14.'+state)),'Pause while timing');
};
available();
const keys=['dinerCourt','dinerLane','drumCourt','drumLane','dinerCounter','drumGarden'];
const modes=flag('after')?['after']:['before','after'];
const tower=frame(1677),previous=json(model(origin)),base=previous.draws.length;
assert.equal(base,5563);assert.equal(Object.keys(previous.views).length,115);
const run=(file,args,cwd,ROOT)=>{available();return execFileSync(process.execPath,[file,...args],{
  cwd,stdio:'inherit',env:{...process.env,ROOT:ROOT??'',TMPDIR:root}})};
for(const mode of modes){
  const after=mode==='after',folder=join(root,mode),site=join(folder,'capital');
  const spec=json(model(origin)),results={base,mode,sites:{},paths:{},eyes:{},lamps:[]};
  for(const [id,buildSite] of [[1674,diner],[1677,drum]]){
    const S=host(spec,id,after);buildSite(S);
    results.sites[id]=S.records;
    Object.assign(results.paths,S.paths);Object.assign(results.eyes,S.eyes);results.lamps.push(...S.lights);
  }
  assert.equal(spec.data.length,12*spec.draws.length);
  assert.deepEqual(spec.lights.slice(0,previous.lights.length),previous.lights);
  assert.deepEqual(Object.keys(results.eyes).sort(),[...keys].sort());
  for(const [k,t] of Object.entries(previous.views))assert.deepEqual(spec.views[k],t);
  for(let i=0;i<base;i++)if(i!==3651&&i!==3654){
    assert.deepEqual(previous.draws[i],spec.draws[i]);assert.deepEqual(previous.data.slice(i*12,i*12+12),spec.data.slice(i*12,i*12+12));
  }
  for(const {tag,k} of results.sites[1677])if(tag.startsWith('original ')){
    const t=hostTower(tag);
    assert.deepEqual(spec.data.slice(k*12,k*12+12),t.source);
  }
  function hostTower(tag){
    return tower.parts.find(t=>t.i===+tag.slice(9));
  }
  results.draws=spec.draws.length;
  console.log(mode,results.draws,'draws',Object.keys(spec.views).length,'views',results.lamps.length,'new lamps');
  if(build){
    mkdirSync(folder,{recursive:true});
    for(const f of ['capital/src','capital/chunk/library','capital/chunk/audit','drone/src','capital/package.json',
      'capital/chunk/build.mjs','capital/chunk/drones.mjs','capital/chunk/rooms.mjs','capital/chunk/ui.js','capital/chunk/ui.css'])
      cpSync(join(origin,f),join(folder,f),{recursive:true});
    for(const [dir,p] of [[folder,src],[site,src],[join(folder,'drone'),join(src,'../drone')]]){
      const dest=join(dir,'node_modules');if(!existsSync(dest))symlinkSync(join(p,'node_modules'),dest,'dir');
    }
    writeFileSync(model(folder),JSON.stringify(spec));
    write(join(folder,'changes.json'),results);
    run('chunk/build.mjs',['city',folder],site);
    run(join(src,'chunk/audit/check-study.mjs'),[folder,'court'],site);
  }
  if(build||verify){
    assert.equal(readFileSync(model(folder),'utf8')===JSON.stringify(spec),true);
    assert.equal(readFileSync(join(folder,'changes.json'),'utf8'),JSON.stringify(results,null,2)+'\n');
    assert(statSync(join(folder,'city.html')).size>1000000);
    if(after&&existsSync(join(root,'before/changes.json')))assert.deepEqual(results.eyes,json(join(root,'before/changes.json')).eyes);
  }
  if(flag('images')){
    const dir=join(folder,'cpu');mkdirSync(dir,{recursive:true});
    run('chunk/audit/geometry.mjs',['city',dir,'size=960x540','range=620','seed=8',...keys],src,site);
  }
}
if(flag('replay')){
  // Root only the input and output paths of the existing private control
  // test in this study, keeping every original drive and assertion.
  const controls=join(src,'chunk/audit'),path=join(root,'controls.mjs');
  const text=readFileSync(join(controls,'lease-join-check.mjs'),'utf8')
    .replace("folder=out+'/'+mode","folder='"+root+"/after'")
    .replace("read(folder+'/../before/checks.json')","read(out+'/before/checks.json')")
    .replaceAll("'./","'"+pathToFileURL(controls+'/').href);
  assert(text.includes("folder='"+root+"/after'"));
  const dep=join(root,'node_modules');if(!existsSync(dep))symlinkSync(join(src,'node_modules'),dep,'dir');
  writeFileSync(path,text);run(path,['after'],src);
}
