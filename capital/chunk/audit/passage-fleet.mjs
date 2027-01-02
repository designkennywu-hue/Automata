// T-052. On the original 12-vehicle freeze, stage only the installer.
// node chunk/audit/passage-fleet.mjs --build from capital.
import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync,symlinkSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {rebasePassages} from './passage-rebase.mjs';
import {installPassages} from './passage-city-install.mjs';
const home=fileURLToPath(new URL('../../',import.meta.url)),prior='/tmp/astra-b18/passages',dir='/tmp/astra-b19/passages';
const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const dump=(key,v)=>writeFileSync(dir+'/'+key+'.json',JSON.stringify(v,null,2)+'\n');
const input=json(prior+'/edits.json'),prefix=dir+'/capital/src/chunk/';
const loadAt=async base=>{
 process.env.ROOT=base+'/capital';
 process.env.TMPDIR=dir;
 const {load}=await import(base+'/capital/chunk/audit/load.mjs');
 return (await load('city',8)).world;
};
mkdirSync(dir,{recursive:true});
if(process.argv.includes('--fleet')){
 await import('./passage-dom.mjs');
 const w=await loadAt(prior+'/before'),e=json(prefix+'passage-city.json');
 const layout=w.draws.filter(d=>d.mesh.startsWith('drone-')),ids=[...new Set(layout.map(d=>d.mesh.split('-')[1]))];
 const extra=layout.length;
 console.log('DOM inventory',w.copies,w.draws.length,extra,ids);
 assert(extra>0);
 assert.throws(()=>installPassages(w,input),/Unexpected City snapshot/);
 const q=rebasePassages(w,e);
 const m=e.targets[0],i=m[0]+(m[0]<e.expected.pool?0:extra);
 const x=w.data[i*12];
 w.data[i*12]+=1;
 assert.throws(()=>rebasePassages(w,e),/Wrong passage part/);
 w.data[i*12]=x;
 const data=w.data,draws=w.draws;
 const bad=layout[0];bad.count++;
 assert.throws(()=>rebasePassages(w,e),/Unexpected City fleet layout/);
 bad.count--;
 installPassages(w,q);
 assert(w.passageTrial);
 assert.equal(w.passageTrial.start,input.expected.copies+extra);
 assert.equal(w.copies,523555+extra);
 for(const d of layout){
  assert(w.draws.includes(d));
  assert.deepEqual(w.data.slice(d.first*12,(d.first+1)*12),data.slice(d.first*12,(d.first+1)*12));
 }
 const after=await loadAt(dir);assert.deepEqual(after.data,w.data);assert.deepEqual(after.lights,w.lights);
 assert.deepEqual(JSON.parse(JSON.stringify(after.draws)),JSON.parse(JSON.stringify(w.draws)));
 const {remove,modify,newDraws}=q;
 dump('fleet',{paint:'uniform opaque CPU canvas mask',extra,ids,oldRejected:true,sourceCount:draws.length,
  copies:w.copies,draws:w.draws.length,targets:e.targets.length,pool:e.expected.pool,
  removed:remove.length,moved:modify.length,append:newDraws[0].first,shiftedBefore:e.targets.filter(t=>t[0]<e.expected.pool).length,
  guards:['wrong part','wrong pool size'],installation:'matches the full isolated overlay'});
 process.exit(0);
}
const w=await loadAt(prior+'/before');
const e=structuredClone(input);
e.expected.pool=w.draws.find(d=>d.mesh==='dronegrit').first;
const targets=[...e.remove,...e.modify.map(t=>t.i)];
assert.equal(new Set(targets).size,460);
e.targets=targets.map(i=>{
 const d=w.draws.find(d=>d.first<=i&&i<d.first+d.count);
 assert(!d.mover&&!d.mesh.startsWith('drone'));
 return [i,d.mesh,Array.from(w.data.slice(i*12,i*12+12))];
});
const q=rebasePassages(w,e);
assert.deepEqual(q,e);
installPassages(w,input);
const installer="import {rebasePassages} from './passage-rebase.mjs';\n"+read(join(home,'chunk/audit/passage-city-install.mjs')).replace(' const {expected,remove',' e=rebasePassages(w,e);\n const {expected,remove');
if(process.argv.includes('--build')){
 for(const key of ['capital/src','capital/chunk','capital/package.json','drone/src','drone/package.json','views.json','slots.json'])
  cpSync(prior+'/after/'+key,dir+'/'+key,{recursive:true});
 for(const sub of ['','/capital','/drone'])if(!existsSync(dir+sub+'/node_modules'))symlinkSync(home+(sub==='/drone'?'../drone/':'')+'node_modules',dir+sub+'/node_modules','dir');
 cpSync(join(home,'chunk/audit/passage-rebase.mjs'),prefix+'passage-rebase.mjs');
 writeFileSync(prefix+'passage-city-install.mjs',installer);
 writeFileSync(prefix+'passage-city.json',JSON.stringify(e));
}
assert.equal(read(prefix+'passage-city-install.mjs'),installer);
assert.equal(read(prefix+'interiors.js'),read(prior+'/after/capital/src/chunk/interiors.js'));
assert.deepEqual(json(prefix+'passage-city.json'),e);
const after=await loadAt(dir);
assert.deepEqual(after.data,w.data);assert.deepEqual(after.lights,w.lights);assert.deepEqual(JSON.parse(JSON.stringify(after.draws)),JSON.parse(JSON.stringify(w.draws)));
console.log('Regular arrays match B18. Insertion starts at',e.expected.pool);
execFileSync(process.execPath,[process.argv[1],'--fleet'],{stdio:'inherit'});
if(process.argv.includes('--build')){
 execFileSync(process.execPath,['chunk/build.mjs','city',dir],{cwd:dir+'/capital',stdio:'inherit'});
 execFileSync(process.execPath,[join(home,'chunk/audit/check-study.mjs'),dir,'city'],{cwd:dir+'/capital',stdio:'inherit'});
}
assert(statSync(dir+'/city.html').mtimeMs>=statSync(prefix+'passage-city-install.mjs').mtimeMs);
