// Private B14. Run only after staging the repaired control. The frozen
// B13 builders and trial pages do not read this revision.
import assert from 'node:assert/strict';
import {mkdirSync,cpSync,writeFileSync,readFileSync,existsSync,symlinkSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {src,write,json} from './campus-join-model.mjs';
import {assemble} from './campus-stage14-kit.mjs';
const before='/tmp/astra-b14/control',folder='/tmp/astra-b14/arcade',root=join(folder,'capital');
const mass='capital/src/chunk/campus-mass.json',path=join(folder,mass);
const spec=json(join(before,mass)),old=json(join(before,mass)),verify=process.argv.includes('--verify');
assert(Object.keys(spec.views).length===97&&spec.draws.length===5111);
const kit=assemble(spec);
assert.deepEqual(old.views,spec.views);
assert.deepEqual(spec.lights.slice(0,old.lights.length),old.lights);
assert.deepEqual(spec.draws.slice(0,old.draws.length),old.draws);
assert.deepEqual(spec.ground.patches.asphalt,old.ground.patches.asphalt);
assert(old.data.every((q,i)=>q===spec.data[i]||i%12===11&&q===.29&&kit.refinished.some(t=>t.index===Math.floor(i/12))));
console.log(kit.proof,kit.extra,'additional draws',kit.lamps.length,'new lights',kit.refinished.length,'local surfaces');
if(process.argv.includes('--check'))process.exit(0);
mkdirSync(folder,{recursive:true});process.env.TMPDIR=folder;
if(!verify){
  for(const f of ['capital/src','capital/chunk/library','capital/chunk/audit','drone/src','capital/package.json',
    'capital/chunk/build.mjs','capital/chunk/drones.mjs','capital/chunk/rooms.mjs','capital/chunk/ui.js','capital/chunk/ui.css']){
    cpSync(join(before,f),join(folder,f),{recursive:true});
  }
  for(const [dir,p] of [[folder,src],[root,src],[join(folder,'drone'),join(src,'../drone')]]){
    const dest=join(dir,'node_modules');if(!existsSync(dest))symlinkSync(join(p,'node_modules'),dest,'dir');
  }
  writeFileSync(path,JSON.stringify(spec));
  execFileSync(process.execPath,['chunk/build.mjs','city',folder],{cwd:root,stdio:'inherit'});
  execFileSync(process.execPath,[join(src,'chunk/audit/check-study.mjs'),folder,'court'],{cwd:root,stdio:'inherit'});
}
for(const f of ['src/chunk/interiors.js','src/chunk/finish-look.js','src/chunk/rain-look.js','src/textures.js','chunk/audit/shaders.mjs'])
  assert(readFileSync(join(before,'capital',f)).equals(readFileSync(join(root,f))),f);
assert(readFileSync(path,'utf8')===JSON.stringify(spec));
const bytes=statSync(join(folder,'city.html')).size;
write(join(folder,verify?'verify-kit.json':'kit.json'),{mode:'arcade',eyes:spec.views,kit,bytes});
console.log(root,spec.draws.length,'draws',spec.lights.length/12,'lights');
