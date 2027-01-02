// T-100. Keep the same positions, shading and tone assignment. Compare
// linear albedos offline, then send only the chosen palette to the GPU.
import './passage-dom.mjs';
import {hold,read,replaceOnce,digest,json,save,src} from './idle-city-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
hold();
const ref=json('/tmp/astra-b39/leaves/built.json'),dir='/tmp/astra-b40/leaves';
const data=json(src+'/chunk/shots/city/B38/wall-placement.json');
assert.equal(ref.hash,digest(ref.pages+'/city.html'));
const palettes={green:ref.palette,
 olive:[[.064,.082,.049],[.069,.089,.052],[.068,.085,.05]],
 grey:[[.069,.079,.059],[.072,.084,.064],[.071,.082,.061]]};
const weight=([r,g,b])=>r*.2126+g*.7152+b*.0722;
const average=fn=>ref.b.counts.reduce((s,n,k)=>s+n*fn(k),0)/359;
function describe(p){
 return {palette:p,linearY:average(k=>weight(p[k])),
  saturation:average(k=>1-Math.min(...p[k])/Math.max(...p[k])),
  greenLead:average(k=>p[k][1]-Math.max(p[k][0],p[k][2]))};
}
const compare=Object.fromEntries(Object.entries(palettes).map(([k,p])=>[k,describe(p)]));
if(process.argv[2]==='audit'){
 const {load}=await import('./load.mjs'),{world:w}=await load('wall',8),D=w.data;
 const palette=palettes[process.argv[3]],counts=[0,0,0];
 for(const {id,x,y,z,rgb} of data.rows){
  const i=id*12;
  assert.deepEqual(Array.from(D.slice(i,i+3)),[x,y,z]);
  let v=Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(z*10),19349663);
  const k=((v^(v>>>16))>>>0)%3;
  assert.deepEqual(Array.from(D.slice(i+8,i+11)),palette[k].map(Math.fround));
  D.set(rgb,i+8);counts[k]++;
 }
 const hash=values=>createHash('sha256').update(values).digest('hex');
 const actual={counts,digest:hash(D),instances:w.copies,ranges:w.draws.length,order:hash(JSON.stringify(w.draws)),lights:hash(w.lights)};
 for(const k in actual)assert.deepEqual(actual[k],ref.b[k],k);
 console.log(JSON.stringify(actual));
}else{
 mkdirSync(dir,{recursive:true});
 const trials={};
 for(const key of ['olive','grey']){
  const folder=mkdtempSync(dir+'/'+key+'-'),root=snapshot(folder,ref.root);
  const p=root+'/src/chunk/wall-biome.js';
  writeFileSync(p,replaceOnce(read(p),JSON.stringify(ref.palette),JSON.stringify(palettes[key])));
  const result=execFileSync(process.execPath,[process.argv[1],'audit',key],{
   cwd:src,env:{...process.env,ROOT:root,GOMAXPROCS:'2'},encoding:'utf8'});
  trials[key]={folder,root,inventory:JSON.parse(result.trim().split('\n').at(-1))};
 }
 // Olive keeps more of the original brightness and leaves a larger
 // green lead than grey in the shadows. Both lower the lime saturation.
 assert(compare.olive.linearY>compare.grey.linearY);
 assert(compare.olive.greenLead>compare.grey.greenLead);
 assert(compare.olive.saturation<compare.green.saturation);
 const {folder,root,inventory}=trials.olive,pages=folder+'/pages';
 mkdirSync(pages);
 await guarded(['chunk/build.mjs','city',pages],{cwd:root,env:{...process.env,GOMAXPROCS:'2'}});
 const hash=digest(pages+'/city.html');
 assert.notEqual(hash,ref.hash);
 const terms=ref.terms,info={hash,base:ref.hash,control:ref.control,terms,compare,inventory};
 save(dir+'/built.json',{...info,root,pages,palette:palettes.olive});
 mkdirSync(src+'/chunk/shots/city/B40',{recursive:true});
 save(src+'/chunk/shots/city/B40/colour.json',info);
 writeFileSync(dir+'/commands',['node chunk/look.mjs wall chunk/shots/city/B40/olive','pages='+pages,'seed=8 size=1920x1080 rain=off passes=1 fixed=1',...terms].join(' ')+'\n');
 console.log(compare,pages);
}
