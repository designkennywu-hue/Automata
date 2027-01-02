// T-041. Measure first in the registered City scene. Keep it detached.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {json,atlas,write,data} from './campus-join-model.mjs';
import {frame,reference} from './passage-model.mjs';
import {segment,pairs,distance,sub,dot} from './campus-west-mesh.mjs';
import {truth} from './truth.mjs';
const dir='/tmp/astra-b16/passages';
mkdirSync(dir,{recursive:true});process.env.TMPDIR=dir;process.env.ROOT='/tmp/astra-b14/home/capital';
const {load}=await import('./load.mjs'),L=await load('city',8),{world:w,W}=L,V=truth(L);
const {max,min,hypot,abs}=Math;
const mesh=new Map();
for(const d of w.draws)for(let i=0;i<d.count;i++)mesh.set(d.first+i,d.mesh);
const row=i=>Array.from(w.data.slice(i*12,i*12+12));
const q=data('research/lease-passages.json'),registry=data('research/campus-register.json');
const west=frame(1674),east=frame(1677);
const ends=[['dinerCourt',west,13,1],['dinerLane',west,0,-1],['drumLane',east,0,-1]].map(([name,f,d,sign])=>({
  name,id:f.id,d,sign,o:f.at(f.mid,d),view:f.at(f.mid,d+sign*24)
}));
const around=(a,b,p)=>{const r=segment(a,b);return distance(p,r.at(max(0,min(r.d,r.along(p)))))};
const plots=atlas.plots.map((t,id)=>{
 const lease=registry.leases.find(t=>t.plot===id),p=t.poly;
 const distances=ends.map(e=>min(...pairs([...p,p[0]]).map(([a,b])=>around(a,b,e.o))));
 return {id,p,h:t.height,lease:lease?.lease,use:lease?.use,point:lease?.point,distances};
}).filter(t=>min(...t.distances)<=60);
const trees=[],roots=[];
for(const [i,m] of mesh){
 if(!['leaf','pine','rootBed','strapLeaf','floret','pitLip','pitSoil'].includes(m))continue;
 const source=row(i),[x,y,z]=source;
 if(y<9.9||y>10.4||!ends.some(e=>distance(e.o,[x,z])<69))continue;
 (m==='leaf'||m==='pine'?trees:roots).push({i,m,x,y,z,source});
}
const floors=[];
for(const [i,e] of ends.entries()){
 const f=frame(e.id),surface={};
 // A one-metre cell, with the original surfaces just below head height.
 // Occupied plots are drawn separately from the cadastral survey.
 for(let x=-60;x<60;x++)for(let z=-60;z<60;z++){
   if(hypot(x+.5,z+.5)>60)continue;
   const hit=V.ray([e.o[0]+x+.5,10.66,e.o[1]+z+.5],[0,-1,0],2);
   const kind=hit?.b.name??'void';
   (surface[kind]??=[]).push([x,z]);
 }
 const line=[];
 for(let k=0;k<=600;k++){
   const [x,z]=f.at(f.mid,e.d+e.sign*k/10),hit=V.ray([x,10.63,z],[0,-1,0],1.9),kind=hit?.b.name;
   if(kind!==line.at(-1)?.kind)line.push({metres:k/10,kind,y:hit?.p[1]});
 }
 floors.push({surface,line});
 console.log(e.name,plots.filter(t=>t.distances[i]<=60).map(t=>t.id),line);
}
const shifts=[
 [west,192808,45.04,22.08],[west,192801,42.70,-12.26],[west,192831,27.35,-23.43],
 [east,203615,21.63,-36.42],[east,203659,31.49,-36.46]
].map(([f,i,u,v])=>{
 const box=trees.find(t=>t.i===i),p=[box.x,box.z],to=f.at(u,v);
 const bed=roots.find(r=>r.m==='rootBed'&&distance(p,[r.x,r.z])<.05);
 const pit=roots.find(r=>r.m==='pitLip'&&distance(p,[r.x,r.z])<.05);
 const cluster=[box,...roots.filter(r=>distance(p,[r.x,r.z])<(pit?.97:(bed?.source[4]??1.4)*.5))];
 const supports=[];
 if(pit){
   const c=Math.cos(pit.source[3]),s=Math.sin(pit.source[3]);
   for(const u of [-1,1])for(const v of [-.68,.68]){
     const point=[to[0]+c*u+s*v,to[1]-s*u+c*v],hit=V.ray([point[0],10.64,point[1]],[0,-1,0],1.2);
     supports.push({point,kind:hit?.b.name,y:hit?.p[1]});
   }
   console.log('Shifted kerb pit',supports,cluster.map(t=>[t.m,t.i]));
 }
 const toWalk=min(...q.links.flatMap(t=>pairs(t.p).map(([a,b])=>around(a,b,to))));
 const nearest=min(...trees.filter(t=>t.i!==i).map(t=>distance([t.x,t.z],to)));
 const floor=W.floor(...to,10.38,.05);
 console.log(i,f.local(...p),[u,v],distance(p,to),toWalk,nearest,floor,cluster.map(t=>t.i));
 return {id:f.id,i,p,to,toWalk,nearest,floor,cluster,supports};
});
function probe(){
 return q.links.map(({name,p})=>{
   const hits=[];let n=0;
   for(const [a,b] of pairs(p)){
     const r=segment(a,b),N=Math.ceil(r.d/.2);
     for(let k=0;k<=N;k++)for(const off of [-2.9,-1.5,0,1.5,2.9]){
       const [x,z]=r.at(k*r.d/N,off);n++;
       if(W.solid(x,z,10.29,13.58))hits.push([x,z,off]);
     }
   }
   return {name,p,n,hits};
 });
}
const before=probe();
assert.deepEqual(before.map(t=>t.hits.length),[6,0,9,2]);
for(const s of shifts)for(const t of s.cluster){
 w.data[t.i*12]+=s.to[0]-s.p[0];w.data[t.i*12+2]+=s.to[1]-s.p[1];
}
const base=(x,z)=>w.foundationGround?w.foundationGround(x,z):max(L.height(x,z),w.plan.ground.at(x,z)?.y??-400);
const fresh=L.reach(w,null,base);
const after=before.map(t=>({name:t.name,hits:[]}));
for(const [index,t] of before.entries()){
 for(const [a,b] of pairs(t.p)){
   const r=segment(a,b),N=Math.ceil(r.d/.2);
   for(let k=0;k<=N;k++)for(const off of [-2.9,-1.5,0,1.5,2.9]){
     const [x,z]=r.at(k*r.d/N,off);
     if(fresh.solid(x,z,10.29,13.58))after[index].hits.push([x,z,off]);
   }
 }
}
console.log('Prior and new',before.map(t=>[t.n,t.hits.length]),after.map(t=>t.hits.length));
// Record curb positions across the occupied frontage, not only on axis.
const kerb=[];
for(let i=0;i<=44;i++){
  const u=26+i*.5;
  for(let j=0;j<160;j++){
    const v=20+j*.04,[x,z]=west.at(u,v),hit=V.ray([x,10.63,z],[0,-1,0],1.9);
    if(hit?.b.name==='waylane'){kerb.push({u,v});break;}
  }
}
console.log('Carriageway',kerb.length,min(...kerb.map(q=>q.v)),max(...kerb.map(q=>q.v)));
// A block feasibility check on the actual source before appending objects.
// Include baseline curb furniture and the tree shifts described above.
const reservations=[];
for(const [name,f,l,r,d,D] of [
  ['shelter',west,31.97,37.19,20.38,22.80],['lockers',west,37.58,42.59,20.63,22.71],
  ['radio',west,27.9,47,-35.436,-31.31],['shed',east,33.94,42.35,-51.12,-45.29],
  ['gate',east,31.98,40.63,-16.87,-12.77]
]){
  const N=Math.ceil((r-l)/.1),M=Math.ceil((D-d)/.1),hits=[];
  for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){
    const u=l+(r-l)*i/N,v=d+(D-d)*j/M;
    const [x,z]=f.at(u,v);
    if(fresh.solid(x,z,10.29,14.09))hits.push([u,v]);
  }
  reservations.push({name,samples:(N+1)*(M+1),hits});
  console.log('Reservation',name,(N+1)*(M+1),hits.length,hits.slice(0,2));
}
write(dir+'/map.json',{ends,plots,trees,shifts,before,after,floors,kerb,reservations});
