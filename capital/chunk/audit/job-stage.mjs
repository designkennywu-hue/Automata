// Run from capital. Both City and Towers are served by the same city.html.
// Use a frozen source tree when measuring a change against the last review.
import {readFileSync,writeFileSync,cpSync,copyFileSync,existsSync,mkdirSync,symlinkSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const src=fileURLToPath(new URL('../../',import.meta.url)),base=resolve(process.env.BASE||src);
const dir=resolve(process.env.JOB_STAGE||'/tmp/astra-b12/office'),root=join(dir,'capital'),pages=join(dir,'pages');
assert(dir.startsWith('/tmp/astra-')&&!dir.startsWith('/tmp/astra-b11/'));
for(const p of [pages,join(root,'chunk/audit')])mkdirSync(p,{recursive:true});
copyFileSync(join(src,'chunk/audit/shaders.mjs'),join(root,'chunk/audit/shaders.mjs'));
for(const which of ['src','chunk/library'])cpSync(join(base,which),join(root,which),{recursive:true});
for(const p of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
  copyFileSync(join(base,p),join(root,p));
for(const p of [dir,root])if(!existsSync(join(p,'node_modules')))symlinkSync(join(src,'node_modules'),join(p,'node_modules'),'dir');
if(!existsSync(join(dir,'drone')))symlinkSync(join(base,'../drone'),join(dir,'drone'),'dir');
const files=['express-kitchen.js','job-film.js','job-spill.js','job-dishes.js','office-studio.js','party-loggia.js','workplaces.js','city-hooks.json','towers-hooks.json'];
for(const f of files)copyFileSync(join(src,'src/chunk',f),join(root,'src/chunk',f));
const inputs=[...files,'interiors.js','finish-look.js'].map(f=>join(root,'src/chunk',f));
const start=Date.now();
execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit'});
const page=join(pages,'city.html'),st=statSync(page);
assert(st.mtimeMs>=start-2&&inputs.every(p=>statSync(p).mtimeMs<=st.mtimeMs+1));
const addresses=['city','towers'].flatMap(name=>[1,2,3].map(seed=>({name,seed,page,
  query:(name==='towers'?'?biome=towers&':'?')+'seed=8&jobSeed='+seed})));
writeFileSync(join(dir,'built.json'),JSON.stringify({bytes:st.size,addresses},null,2)+'\n');
console.log('Fresh page',pages,addresses.length,'cases');
