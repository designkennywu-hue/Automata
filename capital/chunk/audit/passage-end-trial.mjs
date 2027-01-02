// B16 detached block comparison. From capital after passage-end-survey
// and passage-end-map, run with --build --check --replay --images.
import assert from 'node:assert/strict';
import {cpSync,mkdirSync,existsSync,symlinkSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {src,json,write} from './campus-join-model.mjs';
import {model,root as prior} from './passage-model.mjs';
import {ends} from './passage-end-blocks.mjs';
const root='/tmp/astra-b16/passages',base=prior+'/after',key=k=>process.argv.includes('--'+k);
const previous=json(model(base)),survey=json(root+'/map.json');
assert.equal(previous.draws.length,6085);assert.equal(Object.keys(previous.views).length,121);
assert.deepEqual(survey.after.map(t=>t.hits.length),[0,0,0,0]);
const eyes=['dinerCourt','dinerLane','drumCourt','drumLane','dinerCounter','drumGarden'];
const controls=join(src,'chunk/audit');
const run=(file,args,cwd,ROOT)=>execFileSync(process.execPath,[file,...args],{
  cwd,stdio:'inherit',env:{...process.env,ROOT:ROOT??'',TMPDIR:root}});
const dep=join(root,'node_modules');if(!existsSync(dep))symlinkSync(join(src,'node_modules'),dep,'dir');
for(const mode of key('after')?['after','east']:['before','after','east']){
  const spec=json(model(base)),changes=json(base+'/changes.json'),dir=join(root,mode),site=join(dir,'capital');
  if(mode!=='before')ends(spec,changes,survey);
  changes.mode=mode;
  if(mode==='east')spec.views.poster=json(model('/tmp/astra-b15/fly-passages')).views.poster;
  for(const k of ['draws','data','lights'])assert.deepEqual(spec[k].slice(0,previous[k].length),previous[k]);
  assert.deepEqual(spec.volumes,previous.volumes);
  for(const [k,v] of Object.entries(previous.views))if(mode!=='east'||k!=='poster')assert.deepEqual(spec.views[k],v);
  assert.equal(spec.draws.length*12,spec.data.length);
  assert.equal(spec.lights.length%12,0);
  console.log(mode,spec.draws.length,'draws',spec.lights.length/12,'lights',Object.keys(spec.views).length,'eyes');
  if(key('build')){
    mkdirSync(dir,{recursive:true});
    for(const f of ['capital/src','capital/chunk/library','capital/chunk/audit','drone/src','capital/package.json',
      'capital/chunk/build.mjs','capital/chunk/drones.mjs','capital/chunk/rooms.mjs','capital/chunk/ui.js','capital/chunk/ui.css'])
      cpSync(join(base,f),join(dir,f),{recursive:true});
    for(const [d,p] of [[dir,src],[site,src],[join(dir,'drone'),join(src,'../drone')]]){
      const dest=join(d,'node_modules');if(!existsSync(dest))symlinkSync(join(p,'node_modules'),dest,'dir');
    }
    writeFileSync(model(dir),JSON.stringify(spec));
    write(join(dir,'changes.json'),changes);
    run('chunk/build.mjs',['city',dir],site);
    run(join(controls,'check-study.mjs'),[dir,'court'],site);
  }
  assert.equal(readFileSync(model(dir),'utf8')===JSON.stringify(spec),true);
  assert.equal(readFileSync(join(dir,'changes.json'),'utf8')===JSON.stringify(changes,null,2)+'\n',true);
  assert(statSync(join(dir,'city.html')).size>1000000);
  if(mode==='east'){
    const fixed=json(model(root+'/after'));fixed.views.poster=spec.views.poster;assert.deepEqual(fixed,spec);
  }
}
function verify(stem,out,text,args){
  const path=join(root,out);
  writeFileSync(path,text.replaceAll("'./","'"+pathToFileURL(controls+'/').href));
  console.log('Run',stem,path);
  run(path,args,src);
}
const script=key=>readFileSync(join(controls,key+'.mjs'),'utf8');
if(key('check')){
  const text=script('passage-check')
    .replace("const dir=root+'/after'","const dir='"+root+"/after'")
    .replace("process.env.TMPDIR=root;","process.env.TMPDIR='"+root+"';");
  assert(text.includes("const dir='"+root+"/after'"));
  verify('passage-check','local.mjs',text,[]);
}
if(key('replay')){
  const text=script('lease-join-check')
    .replace("folder=out+'/'+mode","folder='"+root+"/after'")
    .replace("read(folder+'/../before/checks.json')","read(out+'/before/checks.json')");
  assert(text.includes("folder='"+root+"/after'"));
  verify('lease-join-check','controls.mjs',text,['after']);
}
if(key('images'))for(const mode of key('after')?['after']:['before','after']){
  const dir=join(root,mode,'cpu');mkdirSync(dir,{recursive:true});
  run('chunk/audit/geometry.mjs',['city',dir,'size=960x540','range=620','seed=8',...eyes],src,join(root,mode,'capital'));
}
