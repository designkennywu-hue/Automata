// Orthographic coverage of glass and paper panes in the rim-facing
// elevations. Split at every occulting rectangle for a reproducible area.
// No weighted sampling, camera threshold or inference from RGB.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {json,out,save} from './lantern-kit-base.mjs';
const {min,max,abs}=Math;
const width=t=>(t.V-t.v)*(t.Y-t.y);
const clip=(p,q)=>({v:max(p.v,q.v),V:min(p.V,q.V),y:max(p.y,q.y),Y:min(p.Y,q.Y)});
const exists=p=>p.v+.0000001<p.V&&p.y+.0000001<p.Y;
function remove(r,s){
 const q=clip(r,s);
 if(!exists(q))return [r];
 return [{...r,V:q.v},{...r,v:q.V},{...q,y:r.y,Y:q.y},{...q,y:q.Y,Y:r.Y}].filter(exists);
}
const area=panes=>panes.reduce((n,r)=>n+width(r),0);
assert(Math.abs(area(remove({v:0,V:1,y:0,Y:1},{v:.3,V:2,y:.25,Y:.75}))-.65)<1e-9);
const paths=json(join(out,'paths.json'));
const all=json(join(paths.after.folder,'architecture.json')).parts;
const report={};
for(const id of ['B1','C1']){
 const north=id==='B1',maxFloor=north?4:3;
 const parts=all.filter(p=>p.id===id);
 const glazing=parts.filter(p=>['smoked glass','paper blind'].includes(p.tag)&&abs(p.U-p.u-.055)<1e-6);
 const rows=[];
 for(let i=0;i<maxFloor;i++){
   const y=5.18+i*2.9;
   const bay={v:north?-34:i?7.8:6,V:north?i?-7.6:-6:26,y,Y:y+2.9};
   const faces=glazing.filter(p=>exists(clip(p,bay)));
   const raw=area(faces.map(p=>clip(p,bay)));
   const projected=faces.flatMap(p=>{
     let slices=[clip(p,bay)];
     for(const b of parts){
       if(b.u>=p.u-.00001||!exists(clip(b,p)))continue;
       slices=slices.flatMap(s=>remove(s,b));
     }
     return slices;
   });
   const clear=area(projected);
   const ratio=clear/width(bay);
   assert(raw>0&&clear>0&&clear<=raw+1e-7);
   rows.push({floor:i+1,visible:clear,raw,bay:width(bay),ratio,panes:faces.length});
 }
 const sum=k=>rows.reduce((n,t)=>n+t[k],0);
 const measured={visible:sum('visible'),raw:sum('raw'),bay:sum('bay'),ratio:sum('visible')/sum('bay'),rows};
 console.log(id,measured);
 report[id]=measured;
}
save(join(paths.after.folder,'coverage.json'),report);
