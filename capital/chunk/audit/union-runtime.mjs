// T-073. The B22 city copy predates the shared fleet revision already used
// by both individual B24 pages. Rebuild just the test bundle. No editing of
// vehicle, audio, engine or controller code. No changes to the B24 review.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {mkdirSync,copyFileSync,readdirSync,statSync} from 'node:fs';
import assert from 'node:assert/strict';
import {snapshot} from './junction-block-base.mjs';
import {hold,digest,src,read,save,json} from './idle-city-base.mjs';
export const file='/tmp/astra-b25/union.json';
export function rebase(){
 hold();
 const fixture=json('/tmp/astra-b24/join/paths.json'),before=fixture.folder;
 const folder='/tmp/astra-b25/union',pages=join(folder,'pages');
 const current=join(src,'src/fleet.js'),old=join(fixture.root,'src/fleet.js');
 const controls=['/tmp/astra-b24/fronts/after','/tmp/astra-b24/linen-finish-launch'];
 for(const dir of controls)assert.equal(digest(current),digest(join(dir,'capital/src/fleet.js')));
 const a=read(old).split('\n'),b=read(current).split('\n');
 assert.equal(a.length,b.length);
 const delta=b.flatMap((s,i)=>s!==a[i]?[i+1]:[]);
 assert.deepEqual(delta,[40]);
 assert(a[39].startsWith('const VOICE = ')&&b[39].startsWith('const VOICE = '));
 mkdirSync(pages,{recursive:true});
 const root=snapshot(folder,fixture.root);
 copyFileSync(current,join(root,'src/fleet.js'));
 const changed=[];
 for(const dir of ['capital/src','capital/chunk','drone/src']){
   for(const f of readdirSync(join(folder,dir),{recursive:true})){
     const path=join(dir,f),p=join(folder,path);
     if(statSync(p).isFile()&&digest(p)!==digest(join(before,path)))changed.push(path);
   }
 }
 assert.deepEqual(changed,['capital/src/fleet.js']);
 const info={folder,pages,root,source:fixture.root,before,controls,old:digest(old),current:digest(current),changed,delta};
 hold();
 execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 assert.equal(info.current,digest(current));save(file,info);console.log(info);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)rebase();
