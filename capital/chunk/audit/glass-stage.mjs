// Exact B16 optical control, with the same fleet, shaders and meshes.
// From capital run node chunk/audit/glass-stage.mjs --build
import {readFileSync,writeFileSync,existsSync,cpSync,mkdirSync,symlinkSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {updateWindows} from './night-windows.mjs';
import {revise,byHour,roomKey} from './glass-detail.mjs';
const home=fileURLToPath(new URL('../../',import.meta.url));
const source='/tmp/astra-b16/windows/after',out='/tmp/astra-b17/glass',dir=out+'/after',root=dir+'/capital';
const data='capital/src/chunk/campus-mass.json',init='capital/src/chunk/interiors.js';
const read=f=>readFileSync(f,'utf8'),save=(k,o)=>writeFileSync(join(out,k+'.json'),JSON.stringify(o,null,2)+'\n');
const prior=JSON.parse(read(join(source,data))),spec=structuredClone(prior),proof=revise(spec);
const launch=(args,cwd=home,ROOT=root)=>execFileSync(process.execPath,args,{cwd,env:{...process.env,ROOT},stdio:'inherit'});
const before=read(join(source,init)),after=before.replace(updateWindows.toString(),()=>byHour.toString());
assert.notEqual(before,after);
assert.deepEqual(spec.draws.slice(0,prior.draws.length),prior.draws);
assert.deepEqual(spec.data.slice(0,prior.data.length),prior.data);
assert.deepEqual(spec.data.slice(prior.data.length,prior.data.length+12),JSON.parse(read('/tmp/astra-b15/walls/after/'+data)).data.slice(5563*12,5564*12));
for(const k of Object.keys(prior))if(!['draws','data','rails','roomHours'].includes(k))assert.deepEqual(prior[k],spec[k]);
for(const [k,faces] of Object.entries(prior.rails))if(![5132,5573,5574].some(i=>prior.draws[i].mesh===k))assert.deepEqual(spec.rails[k],faces);
assert.deepEqual(spec.roomHours.night,prior.roomHours.night);
if(process.argv.includes('--build')){
 mkdirSync(dir,{recursive:true});
 for(const p of ['capital/src','capital/chunk','capital/package.json','drone/src'])cpSync(join(source,p),join(dir,p),{recursive:true});
 for(const base of [dir,root,dir+'/drone'])if(!existsSync(base+'/node_modules'))
  symlinkSync(join(home,base.endsWith('/drone')?'../drone':'','node_modules'),base+'/node_modules','dir');
 writeFileSync(join(dir,data),JSON.stringify(spec));writeFileSync(join(dir,init),after);
 launch(['chunk/build.mjs','city',dir],root);
 launch([join(home,'chunk/audit/check-study.mjs'),dir,'court'],root);
}
assert.equal(read(join(dir,init)),after);
assert(read(join(dir,data))===JSON.stringify(spec));
process.env.ROOT=root;
const {load}=await import('./load.mjs'),{profile}=await import('./view-cost.mjs');
const L=await load('city',8),{world}=L;
const gpu=world.data.slice(),writes=[],j=world.draws[5563].first*12;
const E={moveMany(i,a){writes.push([i,a.length]);gpu.set(a,i*12);}};
for(const t of ['night','night','dawn','day','night','day']){
 world.lightWindows(E,t);
 if(t==='night'){
  assert.equal(gpu[j+11],Math.fround(proof.light.power));
  assert.equal(roomKey(gpu[j],gpu[j+2],gpu[j+11]),proof.light.id);
  assert.deepEqual(gpu.slice(j,j+11),world.data.slice(j,j+11));
  assert.deepEqual(gpu.slice(-12),world.data.slice(-12));
 }else assert.deepEqual(gpu,world.data);
}
assert.equal(writes.length,8);
const cost={};
profile(L,'city',{breakdown:({view,calls,triangles})=>{if(/^(stage07|courtTurn)-(day|night)$/.test(view))cost[view]={calls,triangles};}});
assert.equal(Object.keys(cost).length,4);
save('detail',{...proof,cost,writes});console.log(proof.light,proof.pleats,cost);
if(process.argv.includes('--pairs')){
 for(const [k,d] of [['before',source],['after',dir]]){
  launch(['chunk/audit/geometry.mjs','city',out+'/'+k+'/cpu','size=1280x720','seed=8','range=800','stage07-day','courtTurn-day'],home,d+'/capital');
 }
}
