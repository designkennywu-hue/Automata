// Triangle/box SAT in local metres for the two shaped fittings. Slightly
// erode the boxes for penetration and dilate them for contact. The wheel
// spokes end on the flats, with the axle running in the polygonal bore.
import assert from 'node:assert/strict';
import {local} from './lantern-kit-base.mjs';
const xyz=[[1,0,0],[0,1,0],[0,0,1]],e=.00001;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[r,s,t])=>[y*t-z*s,z*r-x*t,x*s-y*r];
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const limits=b=>[[b.u,b.y,b.v],[b.U,b.Y,b.V]];
function overlap(p,lo,hi,eps){
 const edges=p.map((v,i)=>sub(v,p.at(i-1)));
 const axes=[...xyz,cross(edges[0],edges[1]),...edges.flatMap(u=>xyz.map(v=>cross(u,v)))];
 for(const n of axes){
   if(dot(n,n)<1e-14)continue;
   let l=0,r=0;
   for(let k=0;k<3;k++){
     const a=n[k]*(lo[k]+eps),b=n[k]*(hi[k]-eps);
     l+=Math.min(a,b);r+=Math.max(a,b);
   }
   const d=p.map(t=>dot(n,t));
   if(Math.min(...d)>=r||Math.max(...d)<=l)return false;
 }
 return true;
}
export function rimCheck(rows,shapes){
 const members=rows.filter(t=>t.id==='C1'&&t.y<5.5&&t.U>18.5&&t.u<22.01)
    .map(t=>[t,...limits(t)]);
 const contacts={},clash=[],counts={};
 for(const name of ['ln_tyres','ln_hubs']){
   const raw=shapes[name];assert(raw.length%18===0);
   counts[name]=raw.length/18;
   for(let j=0;j<raw.length;j+=18){
     const p=[0,6,12].map(k=>{
       const [u,v]=local([raw[j+k],raw[j+k+2]]);
       return [u,raw[j+k+1]-10,v];
     });
     const l=[0,1,2].map(i=>Math.min(...p.map(q=>q[i])));
     const r=[0,1,2].map(i=>Math.max(...p.map(q=>q[i])));
     if(j===0){
       const a=p[0].map(v=>v-.01),b=p[0].map(v=>v+.01);
       assert(overlap(p,a,b,e));
     }
     for(const [part,a,b] of members){
       if(l.some((v,i)=>v>b[i]+e||r[i]<a[i]-e))continue;
       assert(part.mesh!=='cyl','Add cylinder narrow phase for '+part.tag);
       if(overlap(p,a,b,e))clash.push([name,j/18,part.tag]);
       else if(overlap(p,a,b,-e)){
         const key=name+' / '+part.tag;
         contacts[key]=(contacts[key]||0)+1;
       }
     }
   }
 }
 assert(contacts['ln_hubs / wheel nut']&&contacts['ln_tyres / repair wall']&&contacts['ln_tyres / pump mounting plate']);
 return {counts,contacts,clash};
}
