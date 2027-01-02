// T-055 revision. Clone the exact B19 pages. Never write through the
// baseline paths and never load the published City.
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync,mkdtempSync,copyFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {json,read,save,ready,snapshot,repo} from './lantern-kit-base.mjs';
import {lanternFinish} from './lantern-finish.mjs';
const last=process.env.LANTERN_REPAIR==='2',prior='/tmp/astra-b19/relight/study-SNhGYj';
const study='/tmp/astra-b19/lantern/trial-zfL2OA',out=last?'/tmp/astra-b20/lantern':'/tmp/astra-b19/relight';
const test=process.argv.includes('--shader');
ready();mkdirSync(out,{recursive:true});
const version=mkdtempSync(out+'/study-');
const model='src/chunk/junction63.json',finish='src/chunk/finish-look.js';
const stage=which=>{
 const folder=version+'/'+which,pages=folder+'/pages',origin=(last?prior:study)+'/'+which;
 const root=snapshot(folder,origin+'/capital');
 mkdirSync(pages);
 mkdirSync(root+'/chunk/audit');
 copyFileSync(repo+'/chunk/audit/shaders.mjs',root+'/chunk/audit/shaders.mjs');
 for(const file of which==='after'?['model','architecture']:['model'])
   copyFileSync(origin+'/'+file+'.json',folder+'/'+file+'.json');
 return {root,folder,pages};
};
const after=stage('after'),file=after.root+'/'+model,source=json(file);
const shader=after.root+'/'+finish;
const code=last?(await import('./lantern-last.mjs')).completeCorner(read(shader),source,json(after.folder+'/architecture.json').parts)
                 :lanternFinish(read(shader),source);
writeFileSync(shader,code);
async function verify(){
 globalThis.__BIOME__='city';
 const {root}=after;
 const {roomShaders}=await import(root+'/chunk/rooms.mjs');
 const {future}=await import(root+'/src/chunk/future-look.js');
 const src=roomShaders(future(read(root+'/src/shaders.js')));
 const name=root+'/src/study-shaders.js';
 writeFileSync(name,src);
 const {GEO}=await import(name),{rainGeo}=await import(root+'/src/chunk/rain-look.js');
 for(const job of ['','&jobSeed=1']){
   globalThis.location={search:'?biome=city'+job};
   const wgsl=rainGeo(GEO);
   for(const key of ['let ljRoad=','let ljAA=','let kind=select(I.c.b,8.,ljRoad)','if(I.c.b==8.||ljRoad)','let lit=select(vec3f(1.52','let cloth=uv+ray'])
     assert.equal(wgsl.split(key).length,2,key);
   const pairs={'(':')','[':']','{':'}'},stack=[];
   for(const c of wgsl.replace(/\/\/.*|\/\*[\s\S]*?\*\//g,'').match(/[(){}[\]]/g)){
     if(c in pairs)stack.push(pairs[c]);else assert.equal(c,stack.pop());
   }
   assert.equal(stack.length,0);
   writeFileSync(version+'/'+(job?'job':'city')+'.wgsl',wgsl);
 }
}
await verify();
console.log('Assembled both shader variants',version);
if(test)process.exit();
const {closeEdge}=await import('./lantern-edge.mjs');
const metrics=last?json(prior+'/edge.json').metrics:closeEdge(source);
const a=json(file);
assert.deepEqual(source.data.slice(0,a.data.length),a.data);
assert.deepEqual(source.views,a.views);
assert.deepEqual(source.shopZone,a.shopZone);
for(const [mesh,v] of Object.entries(a.shapes))assert.deepEqual(source.shapes[mesh].slice(0,v.length),v);
const extra=last?json(prior+'/edge.json').extra:{draws:source.draws.length-a.draws.length,
 triangles:Object.values(source.shapes).reduce((s,v)=>s+v.length/18,0)-Object.values(a.shapes).reduce((s,v)=>s+v.length/18,0)};
if(last)assert.deepEqual(source,json(prior+'/after/capital/'+model));
save(file,source);save(version+'/edge.json',{extra,metrics});console.log('Edge',extra);
const before=stage('before');
for(const {root,pages} of [before,after]){
 ready();
 execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit'});
 execFileSync(process.execPath,[repo+'/chunk/audit/check-study.mjs',root+'/..','allJobs'],{cwd:root,stdio:'inherit'});
}
save(out+'/paths.json',{version,after,before,extra});
console.log(version);
