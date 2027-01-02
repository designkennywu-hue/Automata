// T-080. Assemble only the two approved sites. Keep the B25 engine and
// controller tree. Compare the shared fleet each time, before copying.
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync,copyFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {hold,read,json,save,digest,src,replaceOnce} from './idle-city-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {refineLinen,linenSource,linenFiles} from './ward-linen-apply.mjs';
import {inject} from './ward-street-stage.mjs';
export const home='/tmp/astra-b26/ward',file=home+'/paths.json';
export const base='/tmp/astra-b25/union',streets='/tmp/astra-b25/lived/after';
export const entry='src/chunk/interiors.js';
function site(folder){return join(folder,'capital')}
export function preflight(){
 hold();mkdirSync(home,{recursive:true});
 const fleet=digest(join(src,'src/fleet.js'));
 for(const root of [site(base),site(streets),linenSource]){
   assert.equal(digest(join(root,'src/fleet.js')),fleet,'Stale fleet '+root);
   for(const f of ['src/meshes.js','src/chunk/room-kit.js','src/chunk/thread-street.js'])
     assert.equal(digest(join(root,f)),digest(join(site(base),f)),f);
 }
 const a=read(join(site(base),entry)),b=read(join(site(streets),entry));
 const list=t=>t.split('\n').filter(r=>r.startsWith("  if(name==='city')streetLayer(world,"));
 assert.equal(list(a).length,1);assert.deepEqual(list(a),list(b));
 const before=json('/tmp/astra-b26/streets/survey.json');
 assert(before.shots&&before.retainedLamps===50&&!before.changedTargets.length);
 assert(!a.includes('installArcade('));
 const survey={fleet,school:before,linen:json('/tmp/astra-b26/linen/stock.json')};
 save(join(home,'inputs.json'),survey);
 return {a,b,fleet};
}
export function stage(build=false){
 const {a,b,fleet}=preflight();
 const folder=mkdtempSync(home+'/block-'),root=snapshot(folder,site(base)),pages=join(folder,'pages');
 mkdirSync(pages);
 for(const rel of linenFiles)copyFileSync(join(linenSource,rel),join(root,rel));
 const linen=refineLinen(root);
 const end='function holdFronts(world)',lo=a.indexOf('function streetLayer(w,lots)');
 assert(lo>0&&lo<a.indexOf(end)&&b.startsWith('function schoolGround(')&&b.indexOf(end)>0);
 // The original fitting at the collector clips a paver into three
 // pieces. The joined road uses one uncut slab. Require its exact fit.
 const lane=replaceOnce(inject(b.slice(0,b.indexOf(end))),'initial!==7860',
   "(initial!==7858||!parts.some(({r,label})=>label==='ground collector pavers'&&abs(r[0]-172.1005)<.0001&&abs(r[2]-7661.4733333)<.0001&&abs(r[4]-2.22333333)<.0001))");
 const joined=a.slice(0,lo)+lane+a.slice(a.indexOf(end));
 const title="  if(name==='city')linenHome(world);";
 const text="import {linenFinish} from './linen-finish-model.js';\n"+
   replaceOnce(joined,title,title+"\n  if(name==='city')linenFinish(world);");
 writeFileSync(join(root,entry),text);
 assert.equal(digest(join(root,'src/fleet.js')),fleet);
 const config={root,folder,pages,source:site(base),before:base,streets,linenSource,linen,fleet,build};
 if(build){
   hold();execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 }
 save(file,config);console.log(folder);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage(process.argv.includes('--build'));
