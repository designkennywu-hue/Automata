// Measure distance and repeated mesh variants at the two study eyes.
import {load} from './load.mjs';
import {submissions} from './park-occlusion.mjs';
import assert from 'node:assert/strict';
const L=await load('monument',8),report={};
for(const name of ['fountain','pondfront']){
 const {calls,C,reference}=submissions(L,name),D=L.world.data,groups={};
 for(const {label,mesh,count,first} of calls){
   if(!label.startsWith('mt'))continue;
   const id=label.replace(/[0-9]+~?$/,'');
   const group=groups[id]??={labels:{},calls:0,t:0,bands:[0,0,0,0],near:1e9};
   group.calls++;
   group.labels[label]=(group.labels[label]??0)+count;
   for(let i=first;i<first+count;i++){
     const j=i*12;
     const r=Math.hypot(...C.eye.map((v,k)=>v-D[j+k]));
     const radius=Math.hypot(D[j+4]/2,D[j+5],D[j+6]/2);
     const n=mesh.count/3,d=r-radius;
     group.bands[d<150?0:d<400?1:d<900?2:3]+=n;group.t+=n;
     group.near=Math.min(group.near,d);
   }
 }
 const ranked=Object.entries(groups).sort((a,b)=>b[1].t-a[1].t);
 for(const [,o] of ranked)assert.equal(o.t,o.bands.reduce((a,b)=>a+b));
 report[name]={reference,ranked};
 console.error(name,reference.triangles,ranked.slice(0,6).map(([k,v])=>[k,v.calls,v.t,...v.bands]));
}
console.log(JSON.stringify(report,null,2));
