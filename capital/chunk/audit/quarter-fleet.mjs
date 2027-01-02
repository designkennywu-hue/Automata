// T-085. Keep the reviewed art and its renderer fixed. Bring both sides of
// the city comparison to the same current vehicle code, including the models.
import {execFileSync} from 'node:child_process';
import {copyFileSync,mkdirSync,readdirSync,existsSync,statSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {snapshot} from './junction-block-base.mjs';
import {hold,src,save,digest,json} from './idle-city-base.mjs';
import {file} from './quarter-stage.mjs';

export const current='/tmp/astra-b27/current';
const files=['fleet.js','drone.js','cardboard.js','models.js','harm.js'].map(n=>'capital/src/'+n);
for(const n of readdirSync(join(src,'../drone/src'),{recursive:true}).sort()){
 const path='drone/src/'+n;
 if(statSync(join(src,'..',path)).isFile())files.push(path);
}
export function inventory(folder){
 return Object.fromEntries(files.map(f=>[f,digest(join(folder,f))]));
}
export function prepare(folder,source,live){
 hold();assert(!existsSync(folder),'Choose a new stage, never overwrite a control');
 const root=snapshot(folder,source);
 for(const f of files)copyFileSync(join(src,'..',f),join(folder,f));
 assert.deepEqual(inventory(folder),live);
 return root;
}
async function main(){
 hold();
 const spec=json(file),live=inventory(join(src,'..'));
 const expected=live['capital/src/fleet.js'];
 const folder=join(current,'city'),sourceFolder=join(current,'school'),pages=join(folder,'pages');
 if(process.argv[2]==='--stage'){
  const source=prepare(sourceFolder,spec.source,live),root=prepare(folder,spec.root,live);
  mkdirSync(pages);
  for(const item of ['b27-lenses.json','fit.json'])copyFileSync(join(spec.folder,item),join(folder,item));
  copyFileSync(join(spec.sourceFolder,'b26-lenses.json'),join(sourceFolder,'b26-lenses.json'));
  save(join(current,'paths.json'),{...spec,root,folder,source,sourceFolder,pages,build:false,fleet:expected,original:spec.folder,vehicles:live});
 }
 const fresh=json(join(current,'paths.json'));
 assert.deepEqual(fresh.vehicles,live);
 for(const tree of [folder,sourceFolder])assert.deepEqual(inventory(tree),live);
 if(process.argv[2]==='--stage'||process.argv[2]==='--build'){
  hold();execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:fresh.root,env:{...process.env,GOMAXPROCS:'2'},stdio:'inherit'});
  fresh.pageHash=digest(join(pages,'city.html'));fresh.build=true;
  save(join(current,'paths.json'),fresh);
 }
 assert(fresh.build);assert.equal(digest(join(pages,'city.html')),fresh.pageHash);
 assert.equal(digest(join(src,'src/fleet.js')),expected);
 console.log(pages,live['capital/src/fleet.js'],files.length,'matched files');
}
if(process.argv[1]===import.meta.filename)await main();
