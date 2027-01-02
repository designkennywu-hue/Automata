// From capital, PASSAGE_RECHECK=kit node --import ./chunk/audit/passage-dom.mjs chunk/audit/passage-wash-probe.mjs
import {mkdirSync} from 'node:fs';
mkdirSync('/tmp/astra-b21/diner',{recursive:true});
import {scene,after,write,json,eyes} from './passage-city-stage.mjs';
import {truth} from './truth.mjs';
const L=await scene(after),{world:w}=L,D=w.data;
const q=truth(L,[],true),rows=[],near=[];
for(const d of w.draws){
 if(d.mover)continue;
 for(let i=d.first;i<d.first+d.count;i++){
  const row=Array.from(D.slice(i*12,i*12+12));const [x,y,z,a,u,h,v,m]=row;
  const val={i,name:d.mesh,row};
  if(Math.hypot(x+242,z-5942.75)<3&&y<42)rows.push(val);
  if(Math.hypot(x+575,z-5849)<14&&y+h>10.9&&y<13.6&&i<523769)near.push(val);
 }
}
const hatches=[];
for(const n of [68,85]){
 const [x,y,z,a]=D.slice((w.passageTrial.start+n)*12,(w.passageTrial.start+n)*12+4);
 const side=n===68?-1:1;
 const axis=[side*Math.cos(a),0,-side*Math.sin(a)];
 const matrix=[];
 for(const h of [11.59,11.86,12.27])for(const b of [-1,-.6,0,.6,1]){
   const hit=q.ray([x+Math.sin(a)*b,h,z+Math.cos(a)*b],axis,14);
   matrix.push([h,b,hit?.b.name,hit?.t,hit?.p,hit?.b.mat]);
 }
 hatches.push({n,x,y,z,a,matrix});
}
write('/tmp/astra-b21/diner/survey.json',{rows,near,hatches});
for(const t of rows)if(t.name==='cyl')console.log(t.i,t.name,t.row.slice(0,8).map(v=>+v.toFixed(2)).join(' '));
const {frame}=await import('./passage-model.mjs'),f=frame(1674);console.log(f.q.lease?.doors);
for(const s of [-1,1])for(const depth of [.6,1.1,1.65,2,2.4]){
 const probes=[];
 for(const v of [4.25,4.66,5.66,6.79,7.05]){
 const [x,z]=f.at((s===-1?f.lo:f.hi)+s*depth,v);
 const at=[x,11.9,z];
 const probe=axis=>{const b=q.ray(at,axis,10);return [b?.b.name,b?.t.toFixed(2)]};
 probes.push([probe([0,-1,0]),probe([0,1,0])].flat().join('/'));
 }
 console.log(s,depth,probes.join(' '));
}
