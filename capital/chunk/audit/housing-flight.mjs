// Regenerate an east-lane start without modifying any study page or model.
import {readFileSync,writeFileSync,cpSync,mkdirSync,symlinkSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const home=fileURLToPath(new URL('../../',import.meta.url));
const name=process.argv[2];
assert(['passages','walls','windows'].includes(name));
const prior=name==='windows'?'/tmp/astra-b16/windows/after':name==='walls'?'/tmp/astra-b15/walls/after':'/tmp/astra-b14/passages/after';
const dest=(name==='windows'?'/tmp/astra-b16/':'/tmp/astra-b15/')+'fly-'+name,root=join(dest,'capital');
const file='src/chunk/campus-mass.json';
const json=p=>JSON.parse(readFileSync(p));
const test=json('/tmp/astra-b14/arcade/verify.json').play;
const spec=json(join(prior,'capital',file));
const old=spec.views.poster;
spec.views.poster=test.poster;
mkdirSync(root,{recursive:true});
for(const p of ['src','chunk','package.json'])cpSync(join(prior,'capital',p),join(root,p),{recursive:true});
cpSync(join(prior,'drone/src'),join(dest,'drone/src'),{recursive:true});
for(const k of [root,dest,join(dest,'drone')]){
 const d=join(k,'node_modules');
 if(!existsSync(d))symlinkSync(join(k.endsWith('drone')?join(home,'../drone'):home,'node_modules'),d,'dir');
}
writeFileSync(join(root,file),JSON.stringify(spec));
const check=json(join(root,file));
check.views.poster=old;
assert.deepEqual(check,json(join(prior,'capital',file)));
process.env.ROOT=root;
const {load}=await import('./load.mjs'),scene=await load('city',8),cam=test.poster;
const spawn=scene.dropSpot({W:scene.W,land:()=>10,cam,eye:[cam.x,cam.y,cam.z]});
assert.deepEqual(spawn,test.spawn);
execFileSync(process.execPath,['chunk/build.mjs','city',dest],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,[join(home,'chunk/audit/check-study.mjs'),dest,'court'],{cwd:root,stdio:'inherit'});
console.log('East lane',spawn.p,spec.draws.length);
