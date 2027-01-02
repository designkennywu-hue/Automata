// T-052 survey. Locate instances in this freeze by geometry, never by
// historical index. Measure the kerb and the radio canopy before any edit.
import assert from 'node:assert/strict';
import {scene,src,out,old,before,json,write} from './passage-city-stage.mjs';
import {frame,reference} from './passage-model.mjs';
import {truth} from './truth.mjs';
import {segment,pairs} from './campus-west-mesh.mjs';
const past=json(old+'/../map.json'),change=json(old+'/changes.json');
const L=await scene(before),{world:w,W}=L,D=w.data,V=truth(L),{abs,hypot,min,max}=Math;
const a=frame(1674),b=frame(1677),ids=new Map(),index=new Map(),objects=[],treeMoves=[];
const key=(mesh,row)=>mesh+'_'+row.slice(0,7).map(t=>t.toFixed(4)).join(' '),rows=new Map();
console.log('Original',w.draws.length,w.copies,w.retail.length,w.lights.length/12,w.seed);
for(const d of w.draws)if(!d.mover&&!d.mesh.startsWith('drone'))for(let i=d.first;i<d.first+d.count;i++){
 const [x,y,z]=D.subarray(i*12,i*12+3);if(x< -660||x> -178||z<5800||z>6013||y<7||y>47)continue;
 const t={i,m:d.mesh,source:Array.from(D.slice(i*12,i*12+12)),first:d.first,count:d.count},k=key(d.mesh,t.source);
 if(!index.has(k))index.set(k,[]);index.get(k).push(t);objects.push(t);
}
const locate=(i,m,source)=>{
 if(rows.has(i))return rows.get(i);
 const found=index.get(key(m,source))??[],t=found.find(t=>t.source.every((v,j)=>v===source[j]))??found[0];
 if(t){rows.set(i,t);ids.set(i,t.i);}
 return t;
};
const misses=[],duplicates=[];
for(const f of [a,b]){
 const chosen=f.parts.filter(t=>t.u>=0&&t.u<f.q.length&&t.v>=-.15&&t.v<13.25);
 for(const t of chosen){
  const q=locate(t.i,t.mesh,t.source);if(!q)misses.push([t.i,t.mesh]);
  const n=index.get(key(t.mesh,t.source))?.length;if(n>1)duplicates.push([t.i,n]);
 }
}
for(const shift of past.shifts)for(const t of shift.cluster){
 const q=locate(t.i,t.m,t.source);
 if(!q)misses.push([t.i,t.m]);
 else treeMoves.push({i:q.i,old:t.i,m:q.m,p:shift.p,to:shift.to,source:q.source});
}
console.log('Located',ids.size,treeMoves.length,'missing',misses.length,misses.slice(0,12),'duplicates',duplicates.length,duplicates.slice(0,6));
const sites={};
for(const f of [a,b]){
 const lines=[];
 for(const u of [f.mid-2.99,f.mid-1.25,f.mid,f.mid+2.99,f.mid+4.54]){
   const line=[];
   for(let j=-570;j<=235;j++){
    const v=j/10,[x,z]=f.at(u,v),hit=V.ray([x,10.665,z],[0,-1,0],2),k=hit?.b.name;
    const top=+(hit?.p[1]??-100).toFixed(4),y=+W.floor(x,z,10.38,.05).toFixed(4);
    if(line.at(-1)?.k!==k||line.at(-1)?.top!==top||line.at(-1)?.y!==y)line.push({v,k,top,y});
   }
   lines.push({u,line});
 }
 sites[f.id]={lines};
 console.log('Centre',f.id,lines[2].line.map(t=>Object.values(t).join(' ')).join(' / ').slice(0,660));
}
const kerb=[];
for(let j=0;j<=240;j++){
 const u=25+j*.1;let lo=20,hi=25;
 for(let k=0;k<17;k++){
  const v=(lo+hi)/2,[x,z]=a.at(u,v),hit=V.ray([x,10.68,z],[0,-1,0],2);
  if(hit?.b.name==='waylane')hi=v;else lo=v;
 }
 kerb.push({u,v:lo});
}
const canopy=frame(1673).parts.filter(t=>{
 if(t.u<0||t.u>90.52||t.v< -1||t.v>2||t.y>15||t.h<10.4)return false;
 const [u,v]=a.local(t.source[0],t.source[2]);
 return u+t.source[4]*.5>=27.9&&u-t.source[4]*.5<=47&&v+t.source[6]*.5> -35.438;
}).map(t=>{
 const [u,v]=a.local(t.source[0],t.source[2]),other=locate(t.i,t.mesh,t.source);
 return {i:other?.i,old:t.i,m:t.mesh,y:t.y,h:t.h,tip:v+t.source[6]/2};
});
console.log('Curb at roof',kerb.find(t=>t.u>=31.97),kerb.find(t=>t.u>=37.18),'canopy',canopy);
const leases=json(src+'/research/campus-register.json').leases;
const lost=leases.filter(t=>!w.retail.some(r=>r.id===t.lease&&r.use===t.use&&hypot(r.x-t.point[0],r.z-t.point[1])<.001));
const routes=past.before.map(t=>{
 let n=0,hits=[];
 for(const [p,q] of pairs(t.p)){
  const s=segment(p,q),N=Math.ceil(s.d/.2);
  for(let i=0;i<=N;i++)for(const d of [-2.9,-1.5,0,1.5,2.9]){
   const [x,z]=s.at(i*s.d/N,d);n++;
   if(W.solid(x,z,10.29,13.58))hits.push([x,z,d]);
  }
 }
 return {name:t.name,n,hits};
});
console.log('Leases',leases.length,lost.length,lost.slice(0,3).map(t=>t.lease),'contacts',routes.map(t=>t.hits.length),'local rows',objects.length);
const expected={copies:w.copies,draws:w.draws.length,lamps:w.lights.length/12,retail:w.retail.length};
write(out+'/survey.json',{expected,ids:Object.fromEntries(ids),treeMoves,sites,kerb,canopy,misses,duplicates,lost:lost.map(t=>t.lease),routes});
write(out+'/vicinity.json',objects);
