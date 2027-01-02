// T-085 private rebuild. Only change the Linen Street launch pose.
import {join} from 'node:path';
import {existsSync,mkdirSync,writeFileSync,statSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {snapshot} from './junction-block-base.mjs';
import {src,json,hold,read,save,digest,replaceOnce} from './idle-city-base.mjs';
import {current,inventory} from './quarter-fleet.mjs';
import {guarded} from './ward-ledger-stage.mjs';
const dst='/tmp/astra-b28/linen',file='src/chunk/linen-home-model.js';
const spec=json(current+'/paths.json'),folder=spec.folder;
const original=read(join(spec.root,file)),match=original.match(/w\.shotsExtra\.lnStreet=(\{[^\n]+\});/);
const source=json(join(folder,'b27-lenses.json'));
const choice=json(join(src,'chunk/shots/city/B28/launch.json'));
const {placement:p}=choice;
assert(choice.ok&&choice.runs.length===12&&choice.runs.every(r=>r.ok));
assert(Math.min(p.straight,p.vac,p.taxi)>=15);
assert.equal(source.buttons.indexOf('lnStreet'),216);
assert.equal(digest(spec.pages+'/city.html'),spec.pageHash);
assert.deepEqual(inventory(join(src,'..')),spec.vehicles);
hold();
const candidate=replaceOnce(original,match[0],'w.shotsExtra.lnStreet='+JSON.stringify(p.view)+';');
const root=join(dst,'capital'),pages=join(dst,'pages');
if(!existsSync(dst)){
 assert.equal(snapshot(dst,spec.root),root);
 writeFileSync(join(root,file),candidate);
 mkdirSync(pages);
}
assert.equal(read(join(root,file)),candidate);
assert.deepEqual(inventory(dst),spec.vehicles);
let checked=0;
for(const f of readdirSync(spec.root,{recursive:true})){
 const a=join(spec.root,f),b=join(root,f);
 if(f!==file&&statSync(a).isFile()){
  assert.equal(digest(a),digest(b),f);
  checked++;
 }
}
if(!process.argv.includes('--verify'))await guarded(['chunk/build.mjs','city',pages],{cwd:root});
const proof={pages,pageHash:digest(join(pages,'city.html')),original:spec.pageHash,checked,changed:file,
 before:source.all.lnStreet,after:p.view,slot:216,fleet:digest(join(root,'src/fleet.js'))};
assert.notEqual(proof.original,proof.pageHash);
assert.equal(proof.fleet,spec.fleet);
if(process.argv.includes('--verify'))assert.deepEqual(proof,json(dst+'/stage.json'));
else save(dst+'/stage.json',proof);
console.log(proof);
