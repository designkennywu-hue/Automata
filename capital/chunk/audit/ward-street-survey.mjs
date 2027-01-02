// Inventory the exact B25 runtime and street touches before joining anything.
import {readFileSync,readdirSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {coatSchool} from './school-fronts-stage.mjs';
import {json,ready,save,repo} from './school-court-base.mjs';
export const home='/tmp/astra-b26/streets',base='/tmp/astra-b25/lived/after/capital',union='/tmp/astra-b25/union/capital';
export const linen='/tmp/astra-b24/linen-finish-launch/capital';
export const eyes=['schoolBend','schoolLane','schoolGreen','schoolair'].flatMap(k=>[k,k+'Night']);
export const hosts=[265359,265360,265361,265362,265363,265364,265365,265366,266844,266845,266881];
export const sha=x=>createHash('sha256').update(x).digest('hex'),digest=x=>sha(JSON.stringify(x));
export function inventory(){
 const result={};
 for(const [k,root] of Object.entries({base,union,linen,current:repo})){
  const list=['src/fleet.js','src/drone.js','src/engine.js','chunk/drones.mjs',
    ...readdirSync(join(root,'../drone/src')).filter(p=>p.endsWith('.js')).map(p=>'../drone/src/'+p)];
  result[k]=Object.fromEntries(list.map(p=>[p,sha(readFileSync(join(root,p)))]));
 }
 return result;
}
function count(rows,fn){
 const c={};for(const r of rows){const k=fn(r);c[k]=(c[k]??0)+1}return c;
}
export async function collect(root,name){
 ready();process.env.ROOT=root;
 const {load}=await import('./load.mjs'),{cameras}=await import('./audit-cameras.mjs');
 const L=await load('city',8),{world:w,MESH,VERT,INDEX}=L,b=w.schoolLanes,D=w.data;
 const row=i=>Array.from(D.slice(i*12,i*12+12));
 const meshStats={};
 for(const [k,m] of Object.entries(MESH)){
   if(!/hedge|bush|fern|cover|shrub|turf|strapLeaf|bankGrass|oats|wild|tuft|roundleaf/i.test(k))continue;
   const min=[Infinity,Infinity,Infinity],max=min.map(t=>-t);
   for(let i=m.first;i<m.first+m.count;i++)for(let j=0;j<3;j++){
     const v=VERT[INDEX[i]*6+j];min[j]=Math.min(v,min[j]);max[j]=Math.max(v,max[j]);
   }
   meshStats[k]={n:m.count/3,min,max};
 }
 const views=cameras(w,'city');
 const pending={};
 for(const [i,q] of Object.entries({...b.changed,...w.lived?.changes})){
   if(!q?.length)continue;
   const v=row(+i);pending[i]={from:q,to:v,channel:v.map((x,j)=>x!==q[j]?j:-1).filter(j=>j>=0)};
 }
 const native=w.draws.filter(d=>d.first<b.first&&d.first+d.count<=b.first);
 const shrub=native.filter(d=>/^(parkBush|bankFern|mtshrub)$/.test(d.mesh)).flatMap(d=>Array.from({length:d.count},(_,j)=>[d.mesh,row(d.first+j)[7]]));
 const trial={data:D.slice(0,b.first*12),draws:native},prospective={};
 if(name==='union')coatSchool(trial,prospective);
 const info={nativeShrub:count(shrub,([m,k])=>m+' '+k),prospective,root,first:b.first,n:b.parts.length,shots:eyes.map(k=>[k,views[k]]),
  lamp:{off:b.off,lamps:b.lamp,total:w.lights.length/12},
  fitting:count(b.parts,t=>t.label.split(' ')[0]),fittingMaterials:count(b.parts,t=>t.r[7]),
  coating:count(Object.values(pending),q=>q.from[7]+' to '+q.to[7]),pending,
  lampShades:b.parts.filter(t=>/^rooms (shade|bulb|rim)$/.test(t.label)&&t.r[0]<133),
  targets:hosts.map(i=>[i,row(i)]),meshStats};
 save(join(home,name+'.json'),info);
 console.log(name,info.first,b.parts.length,Object.keys(pending).length,JSON.stringify(info.coating),b.off,b.lamp.length,info.lamp.total);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 ready();mkdirSync(home,{recursive:true});
 if(process.argv[2])await collect(process.argv[2]==='base'?base:union,process.argv[2]);
 else{
  const fleet=inventory();save(join(home,'fleet.json'),fleet);
  for(const k of ['base','union']){
    ready();execFileSync(process.execPath,[fileURLToPath(import.meta.url),k],{stdio:'inherit'});
  }
  const B=json(join(home,'base.json')),U=json(join(home,'union.json'));
  const delta={changedTargets:B.targets.filter(([i,q],j)=>digest(q)!==digest(U.targets[j][1])),shots:digest(B.shots)===digest(U.shots),
   retainedLamps:U.lamp.lamps.length,added:B.lamp.lamps.slice(U.lamp.lamps.length),lampPrefix:digest(B.lamp.lamps.slice(0,U.lamp.lamps.length))===digest(U.lamp.lamps),
   both:Object.keys(B.pending).filter(i=>!!U.pending[i]),different:Object.entries(B.pending).filter(([i,q])=>U.pending[i]&&digest(U.pending[i].to)!==digest(q.to)).map(([i])=>i)};
  delta.selector={found:Object.keys(U.prospective).length,missing:[],unexpected:[],different:[]};
  for(const [i,q] of Object.entries(B.pending)){
   if(![0,65].includes(q.from[7]))continue;
   if(!U.prospective[i])delta.selector.missing.push(i);
   else if(digest(U.prospective[i])!==digest(q.from))delta.selector.different.push(i);
  }
  for(const i in U.prospective)if(!B.pending[i])delta.selector.unexpected.push(i);
  save(join(home,'survey.json'),delta);
  console.log('targets',delta.changedTargets.length,'both',delta.both.length,'different',delta.different.length,'lamps',delta.lampPrefix,'cameras',delta.shots);
 }
}
