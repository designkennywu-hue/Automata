// Stage only from the B17 optical control. No changes to the main project
// source or to the day pose. From capital, run with --build after reviewing
// the three B18 lamp controls. Use --verify to check the frozen results.
import {readFileSync,writeFileSync,existsSync,mkdirSync,cpSync,symlinkSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {byHour} from './glass-detail.mjs';
import {fitDrape,dusk} from './luna-drape.mjs';
import {truth} from './truth.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const control='/tmp/astra-b17/glass/after',out='/tmp/astra-b19/luna',after=out+'/after',site=after+'/capital';
const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const file='/capital/src/chunk/campus-mass.json',init='/capital/src/chunk/interiors.js';
for(const key of ['zero','off60','off65'])assert(existsSync(root+'chunk/shots/city/reviewLight18-'+key+'/stage07-night.jpg'));
const original=json(control+file),m=structuredClone(original),result=fitDrape(m);
assert.deepEqual(m.draws.slice(0,result.start),original.draws);
assert.deepEqual(m.data.slice(0,12*result.start),original.data);
for(const key of Object.keys(original.rails))assert.deepEqual(m.rails[key],original.rails[key]);
for(const key of Object.keys(original))if(!['draws','data','rails','roomHours'].includes(key))assert.deepEqual(m[key],original[key]);
const source=read(control+init);
assert.equal(source.split(byHour.toString()).length,2);
const src=source.replace(byHour.toString(),()=>dusk.toString());
const run=(args,cwd=root,ROOT=site)=>execFileSync(process.execPath,args,{cwd,env:{...process.env,ROOT},stdio:'inherit'});
if(process.argv.includes('--build')){
 mkdirSync(after,{recursive:true});
 for(const k of ['capital/src','capital/chunk','capital/package.json','drone/src'])cpSync(control+'/'+k,after+'/'+k,{recursive:true});
 for(const k of ['','/capital','/drone'])if(!existsSync(after+k+'/node_modules'))
  symlinkSync(root+(k==='/drone'?'../drone/':'')+'node_modules',after+k+'/node_modules','dir');
 writeFileSync(after+file,JSON.stringify(m));writeFileSync(after+init,src);
 run(['chunk/build.mjs','city',after],site);
 run([root+'chunk/audit/check-study.mjs',after,'court'],site);
}
assert.equal(read(after+init),src);assert.equal(read(after+file),JSON.stringify(m));
process.env.ROOT=site;
const {load}=await import('./load.mjs'),{profile}=await import('./view-cost.mjs');
const L=await load('city',8),w=L.world,originalData=w.data.slice();
const j=w.draws[result.pane].first*12,[x,y,z,a]=w.data.slice(j,j+4);
const c=Math.cos(a),s=Math.sin(a),v=m.views['stage07-night'],eye=[v.x,v.y,v.z];
const mock={moveMany(i,data){w.data.set(data,i*12)}};
function probe(){
 const V=truth(L,[],true),found={};
 function ray(u,h){
  const dest=[x+u*c+s*.068,y+h,z-u*s+c*.068],vector=dest.map((t,i)=>t-eye[i]);
  const length=Math.hypot(...vector);
  const hit=V.ray(eye,vector.map(t=>t/length),length+.05);
  const id=hit?.b.name||'missing';found[id]=(found[id]||0)+1;
  return id;
 }
 for(let u=0;u<139;u++)for(let h=0;h<81;h++)ray((u-69)*.020,.105+.02*h);
 const lamp=ray(-1.083,1.167);
 return {found,lamp};
}
result.day=probe();
w.lightWindows(mock,'night');
assert.deepEqual(w.data.slice(j,j+12),new Float32Array(result.late));
result.night=probe();
assert.equal(result.night.lamp,'cwLunaFold_light');
assert.equal(result.day.lamp,'box');
for(const mesh of m.draws.slice(result.start).map(d=>d.mesh)){
 assert.equal(result.day.found[mesh],undefined);
 assert(result.night.found[mesh]>0,mesh);
}
const late=w.data.slice();
w.lightWindows(mock,'dawn');assert.deepEqual(w.data,originalData);
w.lightWindows(mock,'night');assert.deepEqual(w.data,late);
w.lightWindows(mock,'day');assert.deepEqual(w.data,originalData);
result.cost={};
profile(L,'city',{breakdown:({view,calls,triangles})=>{
 if(view.startsWith('stage07-'))result.cost[view]={calls,triangles};
}});
assert.equal(Object.keys(result.cost).length,2);
console.log(result);
writeFileSync(out+'/verify.json',JSON.stringify(result,null,2)+'\n');
if(process.argv.includes('--images')){
 // Substitute measured buffers in isolated CPU copies only. These are
 // occlusion illustrations, never a substitute for seeing GPU lighting.
 const camera='pane,-698.15,11.57,5903.3,0,-117.6,-20.55,7.7';
 for(const [key,data] of [['day',originalData],['night',late]]){
  const folder=out+'/'+key;
  mkdirSync(folder,{recursive:true});
  for(const k of ['capital/src','capital/chunk','capital/package.json','drone/src'])cpSync(after+'/'+k,folder+'/'+k,{recursive:true});
  for(const k of ['','/capital','/drone'])if(!existsSync(folder+k+'/node_modules'))
   symlinkSync(root+(k==='/drone'?'../drone/':'')+'node_modules',folder+k+'/node_modules','dir');
  const snap=structuredClone(m);
  // Keep double precision for every unmodified mounting transform.
  const offset=w.draws[0].first*12;
  for(let i=0;i<snap.data.length;i++){
   assert.equal(Math.fround(snap.data[i]),originalData[i+offset]);
   if(data[i+offset]!==originalData[i+offset])snap.data[i]=data[i+offset];
  }
  writeFileSync(folder+file,JSON.stringify(snap));
  run(['chunk/audit/geometry.mjs','city',folder+'/cpu','seed=8','size=960x540','range=150',camera],root,folder+'/capital');
 }
}
