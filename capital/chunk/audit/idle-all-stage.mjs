// T-077. Fresh current biome preview builds only. No game, review or
// distribution writes. --verify audits the existing copy without rebuilding.
import {execFileSync,spawnSync} from 'node:child_process';
import {existsSync,statSync,mkdirSync,writeFileSync,readdirSync,symlinkSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {snapshot} from './junction-block-base.mjs';
import {read,json,save,src,hold,digest} from './idle-city-base.mjs';
import {stampGlass,stampEngine} from './fleet-gpu-stage.mjs';
import {patchEngine,originalEngine} from './idle-all-init.mjs';
import {pathToFileURL} from 'node:url';
export const root='/tmp/astra-b24/idle-all',before=root+'/before.js',candidate=root+'/plain/capital/src/engine.js';
const entry=src+'/src/engine.js',timing='capital/src/chunk/shop-glass.js',tag='capital/src/engine.js';
export const seeds=Object.fromEntries('city wall square monument future oldtown towers under coast town suburb'.split(' ').map(k=>[k,['town','suburb'].includes(k)?7:8]));
export const peaks=Object.fromEntries(Object.keys(seeds).map(k=>[k,json(src+'/chunk/shots/'+k+'/B1/cost.json').maxTriangles.view]));
export const gpuPeaks={wall:'neon',monument:'fountain',future:'poster'};
function inventory(){
 const map={};
 for(const base of ['capital/src','drone/src','capital/chunk/library','capital/chunk/build.mjs','capital/chunk/drones.mjs','capital/chunk/rooms.mjs','capital/chunk/ui.js','capital/chunk/ui.css']){
  const p=join(src,'..',base);
  for(const name of statSync(p).isDirectory()?readdirSync(p,{recursive:true}).sort().map(f=>join(base,f)):[base]){
    const path=join(src,'..',name);
    if(statSync(path).isFile())map[name]=digest(path);
  }
 }
 return map;
}
function patch(){
 assert.equal(digest(entry),originalEngine,'Engine changed. Preserve the newer source and reconcile first.');
 assert(!existsSync(before),'B24 source already frozen.');
 mkdirSync(root,{recursive:true});
 symlinkSync(src+'/node_modules',root+'/node_modules','dir');
 const original=read(entry),proposed=patchEngine(original);
 writeFileSync(before,original);
 const temp=root+'/candidate.js';writeFileSync(temp,proposed);
 const d=spawnSync('diff',['-u','-L','a/capital/src/engine.js','-L','b/capital/src/engine.js',before,temp],{encoding:'utf8'});
 assert.equal(d.status,1);
 assert.equal(d.stdout.split('\n').filter(l=>l.startsWith('-')&&!l.startsWith('--- ')).length,0);
 writeFileSync(root+'/engine.patch',d.stdout);
 console.log(originalEngine,digest(temp),root+'/engine.patch');
}
function stage(verify){
 hold();
 const out=root+'/stage.json',state={original:originalEngine,peaks,seeds,gpuPeaks,builds:{}};
 if(!verify){
   if(!existsSync(before))patch();
   assert.equal(digest(entry),originalEngine,'Source changed before staging');
   save(root+'/sources.json',inventory());
 }
 const files=json(root+'/sources.json');
 assert.equal(files[tag],originalEngine);assert.equal(digest(before),originalEngine);
 const proposed=patchEngine(read(before));
 assert.equal(read(root+'/candidate.js'),proposed);
 for(const [name,targets] of [['plain',['city','town','suburb']],['timed',['city']]]){
   hold();
   const dir=root+'/'+name,engine=dir+'/'+tag,glass=dir+'/'+timing,pages=dir+'/pages';
   if(!verify){
     assert(!existsSync(dir),'Protect first freeze. Use --verify');
     snapshot(dir);
     for(const [f,s] of Object.entries(files))assert.equal(digest(dir+'/'+f),s,f+' changed during copy');
     mkdirSync(pages);
     writeFileSync(engine,name==='plain'?proposed:stampEngine(proposed));
     if(name==='timed')writeFileSync(glass,stampGlass(read(glass)));
   }
   assert.equal(read(engine),name==='plain'?proposed:stampEngine(proposed));
   if(name==='timed')assert.equal(read(glass),stampGlass(read(root+'/plain/'+timing)));
   for(const [f,s] of Object.entries(files))if(f!==tag&&(f!==timing||name==='plain'))assert.equal(digest(dir+'/'+f),s,f);
   const build=state.builds[name]={engine:digest(engine),glass:digest(glass),pages,bytes:{}};
   for(const kind of targets){
     hold();
     if(!verify)execFileSync(process.execPath,['chunk/build.mjs',kind,pages],{cwd:dir+'/capital',stdio:'inherit',env:{...process.env,TMPDIR:root,GOMAXPROCS:'2'}});
     build.bytes[kind]=statSync(join(pages,kind+'.html')).size;
     assert(build.bytes[kind]>1e6);
   }
   console.log(name,build.engine,build.bytes);
 }
 if(verify)assert.deepEqual(state,json(out));
 else {assert.equal(digest(entry),originalEngine);save(out,state)}
 console.log('Shared engine matches',digest(entry)===originalEngine?'initial source':digest(entry)===digest(candidate)?'private candidate':'NEITHER — preserve and investigate');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.includes('--patch'))patch();
 else stage(process.argv.includes('--verify'));
}
