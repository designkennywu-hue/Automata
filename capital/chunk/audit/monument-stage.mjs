// Only private copies of the renderer get the park visibility experiment.
// node chunk/audit/monument-stage.mjs   (run from capital)
import {cpSync,copyFileSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync,symlinkSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const src=fileURLToPath(new URL('../../',import.meta.url));
const dir=mkdtempSync('/tmp/astra-park-'),root=join(dir,'capital');
mkdirSync(join(root,'chunk'),{recursive:true});
for(const folder of ['src','chunk/library'])cpSync(join(src,folder),join(root,folder),{recursive:true});
for(const file of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
  copyFileSync(join(src,file),join(root,file));
for(const parent of [dir,root])symlinkSync(join(src,'node_modules'),join(parent,'node_modules'),'dir');
symlinkSync(join(src,'../drone'),join(dir,'drone'),'dir');
if(process.argv.includes('--rank')){
  // Expose the actual index ranges from this build instead of assuming the
  // working tree still has the same mesh order as a previously staged page.
  const engine=join(root,'src/engine.js'),target='const draws = drawRanges(';
  const original=readFileSync(engine,'utf8');
  assert.equal(original.split(target).length,2);
  writeFileSync(engine,original.replace(target,
    'world.auditMeshes=Object.entries(MESH).map(([name,m])=>[name,m.first,m.count]); '+target));
}
function page(name){
  const folder=join(dir,name);mkdirSync(folder);
  execFileSync(process.execPath,['chunk/build.mjs','city',folder],{cwd:root,stdio:'inherit'});
  console.log(name,folder);
}
page('control');
const file=join(root,'chunk/rooms.mjs');
let code=readFileSync(file,'utf8');
function change(needle,value){
  assert.equal(code.split(needle).length,2,needle);
  code=code.replace(needle,value);
}
change('import {submitLawn}',"import {parkRanges} from './chunk/monument-visibility.js'; import {submitLawn}");
change('crownRanges(draws,world.data,MESH)\'],',`crownRanges(draws,world.data,MESH); const park=parkRanges(draws,world.data,MESH)'],
    ['markRanges(draws, ex, ey, ez, reach);','markRanges(draws, ex, ey, ez, reach); park?.frame(ex,ey,ez,H/(2*th));'],`);
change('        const nearModel =',`        if(d.park && keep===inView){
          park.submit(d,keep,put,d.r && plain(d));
          continue;
        }
        const nearModel =`);
writeFileSync(file,code);
page('study');
if(process.argv.includes('--steady')){
  // Keep 88 px near, merged park ranges and whole-group fallbacks.
  // Change only the per-instance 12 px cutoff on this second page.
  const visibility=join(root,'src/chunk/monument-visibility.js');
  const text=readFileSync(visibility,'utf8');
  assert.equal(text.split('farPixels=12').length,2);
  writeFileSync(visibility,text.replace('farPixels=12','farPixels=0'));
  page('steady');
}
