// T-073. Read each source separately and intercept just its approved
// installation boundary. This run writes metadata only, no game pages.
import {join} from 'node:path';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {repo,json,read,save,ready} from './school-court-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {patch} from './city-join-stage.mjs';
import {pathToFileURL} from 'node:url';
export const home='/tmp/astra-b24/join',file=home+'/paths.json',manifest=home+'/survey.json';
export const src={joined:'/tmp/astra-b22/joined/theatre-GlAFLC',lanes:'/tmp/astra-b23/lanes/arcade-ZIbaKJ',linen:'/tmp/astra-b23/linen-home'};
export const entry='src/chunk/interiors.js';
export const laneKeys=[263704,263501,263854,263860,264687,264688,263504,264456];
export const linenKeys=[105133,105134,14238,11257,11256,145391,145392];
const sha=d=>createHash('sha256').update(d).digest('hex');
const dims=r=>r.slice(0,7).map(Math.fround),tag=(mesh,r)=>mesh+' '+dims(r).join(' ');
function copy(w){
 const labels=[];
 for(const d of w.draws)for(let i=d.first;i<d.first+d.count;i++)labels[i]=d.mesh;
 return {labels,data:w.data.slice(),draws:w.draws.length,lights:w.lights.length/12,
  practical:w.threadLane.street.practicals.slice(),solids:w.solids.map(t=>t.slice()),n:w.data.length/12};
}
function extent(data){
 const a=[Infinity,Infinity,Infinity],b=a.map(n=>-n);
 for(let j=0;j<data.length;j+=12){
   const [x,y,z,r,w,h,d]=data.slice(j,j+7);
   const c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));
   const size=[(c*w+s*d)/2,h/2,(c*d+s*w)/2];
   [x,y+h/2,z].forEach((q,i)=>{a[i]=Math.min(a[i],q-size[i]);b[i]=Math.max(b[i],q+size[i])});
 }
 return [a,b].map(p=>p.map(t=>+t.toFixed(4)));
}
const row=(d,i)=>Array.from(d.subarray(i*12,i*12+12));
async function intercept(task){
 ready();
 let root=join(src[task],'capital');
 const ref=join(root,entry);
 if(task!=='joined'){
   const tmp=mkdtempSync(home+'/read-');
   root=snapshot(tmp,root);
   const source=read(ref);
   const start="  if(name==='city')threadWorkroom(world);";
   const end="  if(name==='city')threadDusk(world);";
   writeFileSync(join(root,entry),patch(patch(source,start,start+"\n  globalThis.captureJoin(world,0);"),end,"  globalThis.captureJoin(world,1);\n"+end));
 }
 process.env.ROOT=root;
 let a,b;
 globalThis.captureJoin=(w,k)=>{if(k===0)a=copy(w);else b=copy(w)};
 const {load}=await import('./load.mjs'),L=await load('city',8),w=L.world;
 const archive={source:src[task],script:sha(read(ref)),rows:w.copies,draws:w.draws.length,lights:w.lights.length/12,
   merchantCount:w.retail.length,lanes:w.schoolLanes?.lamp.length,solids:w.solids.length};
 if(task==='joined'){
   const {labels,data}=copy(w),rows=[];
   for(let i=0;i<labels.length;i++){
     const x=data[i*12],z=data[i*12+2];
     if(!(z>=6760&&z<7820&&x>0&&x<440)||!labels[i])continue;
     rows.push([i,labels[i],row(data,i)]);
   }
   archive.targets=rows;archive.prior=w.threadLane.street.practicals;
   archive.banks={dusk:w.threadLane.street.dusk,passage:w.passageTrial,court:w.courtLights,theatre:w.theatre?.first};
 }else{
   assert(a&&b&&a.n<b.n);
   const delta=[],asked=task==='lanes'?laneKeys:linenKeys;
   for(let i=0;i<a.n;i++){
     const k=i*12;
     if(!asked.includes(i)&&a.labels[i]===b.labels[i]&&a.data.subarray(k,k+12).every((n,j)=>n===b.data[k+j]))continue;
     delta.push({i,mesh:a.labels[i],next:b.labels[i],before:row(a.data,i),after:row(b.data,i)});
   }
   assert.deepEqual(a.practical,b.practical.slice(0,a.practical.length));
   const baseSet=new Set(a.solids.map(r=>JSON.stringify(r))),newSet=new Set(b.solids.map(r=>JSON.stringify(r)));
   const add=b.solids.filter(t=>!baseSet.has(JSON.stringify(t))),omit=a.solids.filter(t=>!newSet.has(JSON.stringify(t)));
   archive.install={from:a.n,rows:b.n-a.n,extent:extent(b.data.subarray(a.n*12)),draws:b.draws-a.draws,
    constants:b.lights-a.lights-(task==='lanes'?16+w.courtLights.count:0),newNight:(b.practical.length-a.practical.length)/12,
    oldNight:a.practical.length/12,addedSolids:add.length,omittedSolids:omit.length,ground:add.filter(t=>t[2]<=10.26).length};
   archive.delta=delta;archive.required=asked;
   if(task==='lanes'){
     archive.ledges=json(join(repo,'research/school-steps.json')).lots.map(t=>[t.id,t.cap,t.extension]);
     archive.lightSlots=[w.schoolLanes.off/4,16];
   }else archive.found=w.linenTrial.found;
 }
 save(home+'/'+task+'.json',archive);console.log(task,archive.rows,archive.draws,archive.install||archive.banks);
}
export function analyze(){
 const joined=json(home+'/joined.json'),index=new Map();
 for(const [i,m,r] of joined.targets){
   const key=tag(m,r);if(!index.has(key))index.set(key,[]);index.get(key).push([i,r]);
 }
 const out={joined:{...joined,targets:undefined,prior:undefined},delta:{},conflicts:[]};
 for(const key of ['lanes','linen']){
   const doc=json(home+'/'+key+'.json'),off={},matches={},bad=[];
   for(const t of doc.delta){
     const hit=index.get(tag(t.mesh,t.before))||[],same=hit.filter(([,r])=>r.every((x,j)=>x===t.before[j]));
     const exact=same.length===1?same:hit;
     if(exact.length!==1){bad.push([t.i,t.mesh,hit.length,t.before.slice(0,3)]);continue;}
     const [j,r]=exact[0];
     off[t.i]=j;
     if(!same.length)out.conflicts.push([key,t.i,j,r.slice(7),t.before.slice(7)]);
     matches[j-t.i]=(matches[j-t.i]||0)+1;
   }
   const direct=doc.required.map(i=>[i,off[i]]);
   console.log(key,doc.delta.length,JSON.stringify(matches),'missing',bad.length,bad.slice(0,3),'required',JSON.stringify(direct));
   out.delta[key]={...doc,off,bad,matches};
 }
 const t=out.delta;
 out.intersection=Object.values(t.lanes.off).filter(v=>Object.values(t.linen.off).includes(v));
 console.log('shared targets',out.intersection.length,'material differences',out.conflicts.length);
 save(manifest,out);return out;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 mkdirSync(home,{recursive:true});
 const arg=process.argv[2];
 if(!arg||arg==='--cached'){
   if(!arg)for(const key of Object.keys(src))execFileSync(process.execPath,['--import','./chunk/audit/passage-dom.mjs',process.argv[1],key],{cwd:repo,stdio:'inherit'});
   analyze();
 }else await intercept(arg);
}
