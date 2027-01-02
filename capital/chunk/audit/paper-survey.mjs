// Trace the exact kerb picks in an isolated replay. No seed or instance edits.
import {join} from 'node:path';
import {writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {snapshot} from './junction-block-base.mjs';
import {hold,read,json,save,digest,replaceOnce,src} from './idle-city-base.mjs';
import './passage-dom.mjs';
const folder='/tmp/astra-b29/paper',source='/tmp/astra-b28/linen/capital',spec=json(src+'/chunk/shots/city/B28/stage.json');
const eye=json(src+'/research/quarter-eyes/captures.json').jobs.find(j=>j.name==='c09-day').pose;
hold();
assert.equal(digest(source+'/../pages/city.html'),spec.pageHash);
mkdirSync(folder,{recursive:true});
const root=snapshot(mkdtempSync(folder+'/trace-'),source),path=join(root,'src/chunk/dense.js');
const line='if (k % 4) { Q.tree(x, Y0 + .17, z, .68);';
writeFileSync(path,replaceOnce(read(path),line,'globalThis.kerbTrace.push({x,z,k,g}); '+line));
globalThis.kerbTrace=[];
process.env.ROOT=root;
const {load}=await import('./load.mjs'),L=await load('city',8),w=L.world,D=w.data;
const key=(x,z)=>Math.fround(x)+','+Math.fround(z);
const map=new Map(kerbTrace.map(q=>[key(q.x,q.z),q]));
assert.equal(map.size,kerbTrace.length);
for(const d of w.draws){
 if(!['leaf','pine','box'].includes(d.mesh)||d.mover)continue;
 for(let i=d.first;i<d.first+d.count;i++){
  const r=i*12,q=map.get(key(D[r],D[r+2]));
  if(!q)continue;
  if(q.k%4?d.mesh==='box':!(d.mesh==='box'&&Math.abs(D[r+5]-8.4)<.01))continue;
  assert(!q.mesh);
  Object.assign(q,{i,mesh:d.mesh,first:d.first,count:d.count,row:Array.from(D.subarray(r,r+12))});
 }
}
const anchor=kerbTrace.find(q=>q.i===102207);
const theta=anchor.g,c=Math.cos(theta),s=Math.sin(theta);
const rows=[],counts={};
for(const q of kerbTrace){
 const dx=q.x-eye.x,dz=q.z-eye.z;
 q.u=c*dx-s*dz;q.v=s*dx+c*dz;
 const name=q.mesh??'excluded';
 counts[name]=(counts[name]??0)+1;
 if(q.u>=-5&&q.u<101&&Math.abs(q.v)<10)rows.push(q);
}
rows.sort((a,b)=>a.u-b.u);
const tri={},v=L.VERT,I=L.INDEX;
for(const [k,m] of Object.entries(L.MESH))if(/^(pine|leaf)(Far|Middle|Close)/.test(k)){
 let min=Infinity;
 for(let j=m.first;j<m.first+m.count;j++){
  const i=I[j]*6;
  if(v[i+1]>.12&&Math.hypot(v[i],v[i+2])>.098)min=Math.min(min,v[i+1]);
 }
 tri[k]={triangles:m.count/3,min};
}
for(const q of rows.filter(r=>r.mesh==='box')){
 const e=[];
 for(let k=0;k<D.length;k+=12){
  if(D[k+7]!==7||Math.abs(D[k+1]-18.33)>.01||Math.hypot(D[k]-q.x,D[k+2]-q.z)>3)continue;
  e.push({id:k/12,row:Array.from(D.subarray(k,k+12))});
 }
 console.log('Emitter',q.i,JSON.stringify(e));
 assert.equal(e.length,1);q.head=e[0];
}
const localSolids=w.solids.filter(([m,x,y,z])=>['pine','leaf'].includes(m)&&rows.some(t=>Math.abs(t.x-x)<.001&&Math.abs(t.z-z)<.001));
const fringe=[];
for(const d of w.draws)if(d.mesh==='pine'||d.mesh==='leaf')for(let i=d.first;i<d.first+d.count;i++){
 const row=Array.from(D.slice(12*i,12*i+12)),[x,y,z]=row;
 const dx=x-eye.x,dz=z-eye.z,u=c*dx-s*dz,v=s*dx+c*dz;
 if(u< -5||u>101||v< -10||v>11||y>11||map.has(key(x,z)))continue;
 console.log('other',i,d.mesh,u.toFixed(2),v.toFixed(2),y.toFixed(2),row[5].toFixed(2));
 fringe.push({i,x,z,u,v,row,mesh:d.mesh,first:d.first,count:d.count});
}
const data={eye,fringe,localSolids,counts,lights:w.lights.length/12,instances:w.copies,rows,tri,hash:createHash('sha256').update(D).digest('hex')};
save(folder+'/survey.json',data);
console.log(counts,'lights',data.lights,'instances',data.instances);
for(const q of rows)console.log(q.i,q.mesh,q.u.toFixed(2),q.v.toFixed(2),q.g.toFixed(4),q.row?.[5].toFixed(2));
console.log(tri);
