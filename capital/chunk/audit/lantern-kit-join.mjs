// Assembly rules in the measured street frame. Every added unit must
// have a chain of bearing or face connections to a known footing.
// Apply to the design before float32 conversion, then verify in the scene.
import assert from 'node:assert/strict';
import {rimCheck} from './lantern-kit-rims.mjs';
import {base,json,out,save} from './lantern-kit-base.mjs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const {abs,max,min,hypot}=Math;
function design(parts){
 const keep=base.boxes.filter(b=>['B1','B2','B3','B4','C1','C2','C3','C4'].includes(b.id)&&
   (!['B1','C1'].includes(b.id)||!b.enclosed&&b.y<.01)).map(b=>({...b,tag:'B17 pier or block',old:true}));
 return parts.concat(keep).map((t,i)=>({...t,n:i}));
}
export function joins(parts){
 const rows=design(parts),sorted=rows.slice().sort((a,b)=>a.u-b.u),G=rows.map(()=>[]),clash=[],pairs=[];
 for(let i=0;i<sorted.length;i++){
   const a=sorted[i];
   for(let j=i+1;j<sorted.length;j++){
     const b=sorted[j];
     if(b.u>a.U+.00001)break;
     if(a.old&&b.old)continue;
     const d=[min(a.U,b.U)-max(a.u,b.u),min(a.V,b.V)-max(a.v,b.v),min(a.Y,b.Y)-max(a.y,b.y)];
     if(min(...d)<-.00001||d.filter(t=>t>.00001).length<2)continue;
     // For coaxial, vertically stacked sections require circular contact.
     if(a.mesh==='cyl'||b.mesh==='cyl'){
       const c=a.mesh==='cyl'?a:b,r=c===a?b:a,x=(c.u+c.U)/2,z=(c.v+c.V)/2;
       const radial=r.mesh==='cyl'?hypot(x-(r.u+r.U)/2,z-(r.v+r.V)/2)-(r.U-r.u)/2:
         hypot(max(r.u-x,x-r.U,0),max(r.v-z,z-r.V,0));
       if(radial>(c.U-c.u)/2+.0001)continue;
     }
     if(min(...d)>.00001)clash.push({a,b,d});
     else pairs.push([a.n,b.n]);
     G[a.n].push(b.n);G[b.n].push(a.n);
   }
 }
 const supported=new Set(rows.filter(q=>q.old||q.y<=.380001).map(q=>q.n));
 for(const i of supported)for(const j of G[i])supported.add(j);
 const loose=rows.filter(q=>!supported.has(q.n));
 return {count:parts.length,contacts:pairs.length,clash,loose};
}
export function verify(layout){
 const {parts}=layout,info=joins(parts);
 const stats={};
 for(const p of parts){
   const r=stats[p.id]??={large:0,middle:0,small:0};
   const d=max(p.U-p.u,p.V-p.v,p.Y-p.y);
   r[d<1?'small':d<5?'middle':'large']++;
 }
 info.stats=stats;
 const test=parts.find(t=>t.tag==='living room');
 assert(test);
 const displaced={...test,u:110,U:111,v:-20,V:-19,y:24,Y:25};
 const fault=joins([test,{...test},displaced]);
 assert(fault.clash.length===1&&fault.loose.some(t=>t.u===110));
 assert(parts.every(p=>p.U<69.465&&p.u>=18.1&&min(abs(p.v),abs(p.V))>=3.8));
 return info;
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const {after}=json(join(out,'paths.json')),dir=after.folder;
 const layout=json(join(dir,'architecture.json')),info=verify(layout);
 info.custom=rimCheck(design(layout.parts),json(join(after.root,'src/chunk/junction63.json')).shapes);
 console.log(info.custom);
 const feet=layout.parts.filter(p=>p.footing);
 assert(feet.every(t=>t.footing.low>=t.y-.0001&&t.footing.fraction>.99999));
 info.feet={count:feet.length,extended:feet.filter(t=>t.y<.3799).length,low:min(...feet.map(t=>t.footing.low)),high:max(...feet.map(t=>t.footing.high))};
 console.log(info.feet);
 save(join(dir,'joins.json'),info);
 console.log(info.stats,'clashes',info.clash.length,'loose',info.loose.length);
 const desc=t=>[t.id,t.tag,...['u','U','v','V','y','Y'].map(k=>+t[k].toFixed(2))].join(' ');
 for(const {a,b} of info.clash.slice(0,20))console.log(desc(a),'x',desc(b));
 for(const t of info.loose.slice(0,8))console.log('loose',desc(t));
 assert.equal(info.clash.length+info.loose.length+info.custom.clash.length,0);
}
