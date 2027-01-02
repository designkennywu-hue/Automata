// Sample the actual pilot at 48 Hz. Use both unedited voice tables on
// each same state. These are gain targets, not a browser RMS meter.
import {runInNewContext} from 'node:vm';
import {join} from 'node:path';
import {read,json,save,digest} from './idle-city-base.mjs';
import assert from 'node:assert/strict';
import {file} from './union-runtime.mjs';
const versions=json(file);
function table(root,hash){
 const path=join(root,'src/fleet.js');
 assert.equal(digest(path),hash);
 const s=read(path).split('const VOICE = ')[1].split('\nexport function createFleet')[0].trim().replace(/;$/,'');
 return runInNewContext('('+s+')',{clamp:(n,a,b)=>Math.min(b,Math.max(n,a))},{timeout:200});
}
const old=table(versions.source,versions.old),now=table(versions.root,versions.current);
export function sampler(W,pilot,kind,start){
 const dot=p=>[p.x,p.y,p.z],ticks=[];
 let prior=start,path=0;
 function sample(time){
   const point=dot(pilot.d),[x,y,z]=point;
   const gap=Math.hypot(x-prior[0],z-prior[2]),floor=W.floor(x,z,y+.5);
   const guard=(X,Z)=>{
     const g=W.floor(X,Z,floor+.65);
     return {rise:g-floor,wall:!!W.solid(X,Z,floor+.25,floor+1.9)};
   };
   const edge=(s)=>gap<.00001?null:guard(x+s*(z-prior[2])/gap,z-s*(x-prior[0])/gap);
   path+=gap;
   const a=old[kind](pilot.c)[2],b=now[kind](pilot.c)[2];
   assert(Number.isFinite(a+b+y+floor));
   ticks.push({time,point,floor,path,v:gap*48,u:pilot.c.u,w:pilot.c.w??0,a,b,left:edge(-1.1),right:edge(1.1)});
   prior=point;
 }
 sample(0);
 return {ticks,sample};
}
export function write(site,report){
 const rows=[];
 for(const {name,runs} of report.named)for(const {kind,series:t} of runs.filter(k=>k.series)){
   const bounds=t.flatMap(s=>[s.left,s.right]).filter(Boolean);
   const span=t.map(s=>s.floor),height=Math.max(...span)-Math.min(...span);
   const median=k=>t.slice(1).map(s=>s[k]).sort((a,b)=>a-b)[66];
   const times=t.filter((s,i)=>i%12===0).map(({time,path,v,a,b})=>[time,path,v,a,b].map(n=>+n.toFixed(5)));
   rows.push({name,kind,height,maxEdge:Math.max(...bounds.map(e=>Math.abs(e.rise))),
    walls:bounds.filter(e=>e.wall).length,probes:bounds.length,vmax:Math.max(...t.map(s=>s.v)),v:median('v'),a:median('a'),b:median('b'),times});
 }
 assert(rows.length);
 save(join(site,'drive-series.json'),{site,columns:['s','path m','instant m/s','B22 target','current target'],rows});
 console.log(rows.map(({name,kind,height,maxEdge,walls,v,vmax,a,b,times})=>[name,kind,...[height,maxEdge,walls,v,vmax,a,b,times.at(-1)[1]].map(x=>+x.toFixed(5))]));
}
