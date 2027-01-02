// Private CPU scene only. Deliberately no page build.
import {writeFileSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {snapshot} from './junction-block-base.mjs';
import {ready,read,save} from './school-court-base.mjs';
import {base,home} from './ward-street-survey.mjs';
import {wardStreet} from './ward-street-kit.mjs';
export function inject(source){
 const call=';lived(w,put,parts,light);',end=' const first=D.length/12,data=new Float32Array(D.length+parts.length*12);';
 assert.equal(source.split(call+end).length,2);
 return source.replace(call+end,()=>call+wardStreet.toString()+';wardStreet(w,put,parts,light);'+end);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 ready();
 const folder=mkdtempSync(join(home,'study-')),root=snapshot(folder,base),file=join(root,'src/chunk/interiors.js');
 writeFileSync(file,inject(read(file)));
 save(join(home,'private.json'),{folder,root});console.log(folder);
}
