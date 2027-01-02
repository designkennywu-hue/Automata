// City seed 8, T-076. Re-cut B24's strip in its own private layer.
// Never change the game's building or material generators.
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {snapshot} from './junction-block-base.mjs';
import {ready,json,read,save} from './school-court-base.mjs';

import {dir as home,before,source,views,file} from './school-lived-survey.mjs';
import {lived} from './school-lived-kit.mjs';
export function stage(){
 ready();const finish=process.argv.includes('--freeze');mkdirSync(home,{recursive:true});
 const folder=finish?join(home,'after'):mkdtempSync(join(home,'test-'));
 if(finish)assert(!existsSync(folder)&&!existsSync(file),'Preserve frozen study');
 const root=snapshot(folder,source),pages=join(folder,'pages'),entry=join(root,'src/chunk/interiors.js');
 mkdirSync(pages);
 const code=read(entry),anchor=' const first=D.length/12,data=new Float32Array(D.length+parts.length*12);';
 assert.equal(code.split(anchor).length,2);
 writeFileSync(entry,code.replace(anchor,()=>lived.toString()+';lived(w,put,parts,light);'+anchor));
 const state={folder,root,source,before,pages,views};
 console.log(folder);save(join(home,'current.json'),state);
 if(finish||process.argv.includes('--page')){
   ready();
   execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 }
 if(finish)save(file,state);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage();
