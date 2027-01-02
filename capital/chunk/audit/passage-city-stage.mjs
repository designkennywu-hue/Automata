// T-052 seed 8. All writes stay within a private before/after pair.
// Freeze current files once, then feed the survey before overlay assembly.
import assert from 'node:assert/strict';
import {cpSync,mkdirSync,existsSync,symlinkSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
export const src=resolve(fileURLToPath(new URL('../../',import.meta.url))),audit=join(src,'chunk/audit');
export const out=process.env.PASSAGE_RECHECK==='wash'?'/tmp/astra-b21/diner/qa':process.env.PASSAGE_RECHECK==='kit'?'/tmp/astra-b20/kit/qa':process.env.PASSAGE_RECHECK==='link'?'/tmp/astra-b20/qa':process.env.PASSAGE_RECHECK==='1'?'/tmp/astra-b19/qa':'/tmp/astra-b18/passages',before=out+'/before',after=out+'/after',old='/tmp/astra-b16/passages/after';
export const read=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),write=(p,t)=>writeFileSync(p,JSON.stringify(t,null,2)+'\n');
export const flag=s=>process.argv.includes('--'+s);
export const keys=['dinerCourt','dinerLane','drumCourt','drumLane','dinerCounter','drumGarden'];
export const eyes={...json(old+'/changes.json').eyes};
for(const k of ['dinerCourt','dinerLane','drumLane'])eyes[k+'-night']={...eyes[k],mood:'night'};
const original=JSON.stringify(eyes);
for(const mood of ['day','night'])for(const key of keys)eyes[key+'-'+mood]??={...eyes[key],mood};
// Diner road, 1.80 m above the existing 10.02 m surface.
eyes['passageRun-day']={x:-570.0294136923993,y:11.82,z:5818.118657971732,dist:0,yaw:-94.19332788756839,pitch:-4,fov:69,mood:'day'};
export function available(){
 const marker=s=>existsSync(join(src,'../Plan/collab/B17.'+s));
 if(!marker('submitted')&&(marker('ready')||marker('reviewing')))throw Error('Hold during B17 timing');
 if(['ready','reviewing'].some(s=>existsSync(join(src,'../Plan/collab/B18.'+s))))throw Error('Hold during B18 timing');
}
export function run(args,base=src,ROOT,env={}){
 available();return execFileSync(process.execPath,args,{cwd:base,stdio:'inherit',env:{...process.env,TMPDIR:out,ROOT:ROOT??'',...env}});
}
export async function scene(dir){
 available();process.env.ROOT=dir+'/capital';process.env.TMPDIR=out;
 // Also resolve the drone source and collision helpers inside the freeze.
 const {load}=await import(pathToFileURL(dir+'/capital/chunk/audit/load.mjs'));
 return load('city',8);
}
function copy(folder,base){
 const paths=['capital/src','capital/chunk/library','drone/src','capital/package.json','drone/package.json',
  ...['build.mjs','ui.js','ui.css','drones.mjs','rooms.mjs','audit/load.mjs','audit/shaders.mjs'].map(p=>'capital/chunk/'+p)];
 mkdirSync(folder,{recursive:true});
 for(const path of paths)cpSync(join(base,path),join(folder,path),{recursive:true});
 for(const dir of ['','capital','drone']){
   const dep=join(folder,dir,'node_modules');
   if(!existsSync(dep))symlinkSync(resolve(src,dir==='drone'?'../drone':'','node_modules'),dep,'dir');
 }
}
const enter='/capital/src/chunk/interiors.js';
function hook(s,key,extra){
 assert.equal(s.split(key).length,2);return s.replace(key,()=>key+'\n'+extra);
}
function freeze(){
 available();assert(!existsSync(before+'/views.json'),'Already frozen');
 copy(before,join(src,'..'));
 const p=before+enter;
 writeFileSync(p,hook(read(p),"  if(name==='city')threadDusk(world);","  if(name==='city')Object.assign(world.shotsExtra,"+JSON.stringify(eyes)+");"));
 write(before+'/views.json',eyes);
}
function install(){
 available();assert(existsSync(out+'/survey.json')&&existsSync(out+'/edits.json'));
 copy(after,before);
 const srcDir=after+'/capital/src/chunk/';
 cpSync(out+'/edits.json',srcDir+'passage-city.json');
 cpSync(join(audit,'passage-city-install.mjs'),srcDir+'passage-city-install.mjs');
 const text=hook(read(before+enter),"    write(offset,next);\n  };","  if(name==='city')installPassages(world,edits);");
 writeFileSync(after+enter,"import {installPassages} from './passage-city-install.mjs';\nimport edits from './passage-city.json';\n"+text);
 write(after+'/views.json',eyes);
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
 if(flag('aliases')){
   available();
   for(const folder of [before,after]){
    const current=read(folder+enter);
    if(current.includes(JSON.stringify(eyes)))continue;
    assert.equal(current.split(original).length,2);
    writeFileSync(folder+enter,current.replace(original,()=>JSON.stringify(eyes)));write(folder+'/views.json',eyes);
   }
 }
 if(flag('freeze'))freeze();
 if(flag('install'))install();
 for(const folder of flag('before')?[before]:flag('after')?[after]:[before,after]){
   const site=folder+'/capital';
   if(flag('build')){
    run(['chunk/build.mjs','city',folder],site,site);
    run([join(audit,'check-study.mjs'),folder,'city'],site,site);
    assert(statSync(folder+'/city.html').size>1e6);
   }
   if(flag('images'))run(['chunk/audit/geometry.mjs','city',folder+'/cpu','size=960x540','range=620','seed=8',...keys],src,site);
 }
}
