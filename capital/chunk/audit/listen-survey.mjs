// T-074. Before moving either job, identify host pieces, job fixtures,
// apartment, the lower thresholds, the two paving levels and neighbouring structure.
import {join} from 'node:path';
import {ready,json,save,repo} from './school-court-base.mjs';
import {file} from './city-union-survey.mjs';
import {mkdirSync} from 'node:fs';
import './passage-dom.mjs';
const home='/tmp/astra-b24/listen',luna='/tmp/astra-b14/arcade/capital';mkdirSync(home,{recursive:true});
import {truth} from './truth.mjs';
import {cameras} from './audit-cameras.mjs';
import assert from 'node:assert/strict';
ready();
const {root}=json(file);process.env.ROOT=root;
const {load}=await import('./load.mjs'),L=await load('city',8),{world:w,W}=L;
const {region,old,doors,routes}=json(join(repo,'research/campus-density.json')).blocks.find(t=>t.id===10);
assert.deepEqual(old,[...Array.from({length:15},(_,j)=>2018+j),3902]);
const {data:D,log:{plots}}=w,site=old.map(i=>[i,...plots[i]]);
function inside([x,z],margin=0){
 return region.every(([u,v],i)=>{
   const [X,Z]=region[(i+1)%region.length];
   return (x-u)*(Z-v)-(z-v)*(X-u)<=margin*Math.hypot(X-u,Z-v);
 });
}
const leases=w.retail.filter(t=>inside([t.x,t.z],2)).map(({id,x,z,width,depth,use})=>({id,x,z,width,depth,use}));
const rows=[],count={},outside=[];
for(const d of w.draws)if(!d.mover)for(let i=d.first;i<d.first+d.count;i++){
 const k=12*i,[x,y,z]=[D[k],D[k+1],D[k+2]];
 if(x< -671||x> -593||z<5888||z>6000||y<9.5)continue;
 const t={i,mesh:d.mesh,tenant:d.tenant,r:[...D.subarray(k,k+12)]};
 if(inside([x,z])){
   rows.push(t);count[d.mesh]=(count[d.mesh]||0)+1;
 }else if(inside([x,z],5))outside.push(t);
}
const ground=[];
const verts=json(join(luna,'src/chunk/campus-mass.json'));
const {x,y,z}=verts.views.arcade10;
const shot=[x,y,z];
const V=truth(L,[],true);
for(const [u,v] of [[x,z],...region,...routes[0].p,...doors.map(t=>t.p)]){
 const ray=V.ray([u,10.75,v],[0,-1,0],5);
 ground.push([u,v,W.floor(u,v,10.5,.05),ray?.b.name,ray?.p[1],W.solid(u,v,10.4,11.8)]);
}
const other=Object.entries(cameras(w,'city')).filter(([,t])=>inside([t.x,t.z],4));
const src=verts.data;
const groups={};
for(const d of verts.draws){
 const k=d.first*12,raw=verts.rails[d.mesh];if(!raw)continue;
 const a=src[k+3],c=Math.cos(a),s=Math.sin(a);
 const part=raw.filter(f=>{
   const [u,,v]=f.P[0];
   return inside([src[k]+u*c+v*s,src[k+2]+v*c-u*s],.75);
 });
 if(part.length)groups[d.mesh]=[part.length,raw.length];
}
const hits=V.near(shot);
const result={region,site,leases,rows,count,outside,ground,other,groups,gap:hits[0],body:hits[1]?.name};
save(join(home,'survey.json'),result);
console.log(count,ground,other.length,leases,groups,hits[0],hits[1]?.name);
