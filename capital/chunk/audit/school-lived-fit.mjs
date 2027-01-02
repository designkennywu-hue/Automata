// Compare nominal oriented box contacts of the proposed kit against the
// prior City 8 survey and the approved fittings. Do not count the earlier
// street surfacing as a wall. Rigid boxes only. No occlusion inference.
import assert from 'node:assert/strict';
import {lived} from './school-lived-kit.mjs';
import {dir as home} from './school-lived-survey.mjs';
import {json,save,ready} from './school-court-base.mjs';
ready();const actual=process.argv.includes('--actual'),baseline=json(home+'/survey.json');
const {rows,first,prior}=actual?json(home+'/screen.json'):baseline;
const {abs,hypot,sin,cos,min,max}=Math,old=[],newParts=[],D=new Float32Array((first+1)*12);
function item(id,label,[x,y,z,a,b,h,d]){
 const c=cos(a),s=sin(a);
 return {id,label,x,y,z,a,b,h,d,c,s,W:b/2,T:d/2,r:hypot(b,d)/2};
}

for(const q of Object.values(rows))if(q.id<first)D.set(q.r,q.id*12);
const limit=first+baseline.prior.length,added=new Set();
if(actual){
 // Use the submitted Float32 rows. Prior fittings were placed from
 // double coordinates and can differ by one ULP on a rounded replay.
 for(const [id,label] of prior.slice(limit-first)){
   added.add(id);newParts.push(item(id,label,rows[id].r));
 }
}else{
 const parts=prior.map(([id,label])=>({id,label,r:rows[id].r})),w={data:D};
 lived(w,(tag,...q)=>newParts.push(item('N'+newParts.length,tag,Float32Array.from(q.slice(0,7)))),parts,()=>{});
}
for(const q of Object.values(rows)){
 if(added.has(q.id)||q.mesh!=='box'&&q.mesh!=='cyl'||q.r[1]>39||q.r[1]+q.r[5]<10.18)continue;
 const r=q.id<first?D.subarray(q.id*12,q.id*12+12):Float32Array.from(q.r);
 const pipe=q.label?.startsWith('grove ')&&Math.abs(r[0]-116.07)<.25&&Math.abs(r[2]-7633.44)<.06&&
      ['rain leader','saddle','clip','pipe shoe'].includes(q.label.slice(6));
 (pipe?newParts:old).push(item(q.id,q.label,r));
}
function sep(p,q){
 const x=q.x-p.x,z=q.z-p.z;
 if(abs(x)>q.r+p.r+.04||abs(z)>q.r+p.r+.04||p.y>q.y+q.h+.04||q.y>p.y+p.h+.04)return 3;
 const C=abs(p.c*q.c+p.s*q.s),S=abs(p.s*q.c-q.s*p.c);
 return max(p.y-q.y-q.h,q.y-p.y-p.h,abs(p.c*x-p.s*z)-p.W-C*q.W-S*q.T,
   abs(p.s*x+p.c*z)-p.T-C*q.T-S*q.W,abs(q.c*x-q.s*z)-q.W-C*p.W-S*p.T,
   abs(q.s*x+q.c*z)-q.T-C*p.T-S*p.W);
}
const connections=new Map(),faults=[],anchors=new Set();
for(const [i,p] of newParts.entries()){
 const links=[];
 for(const q of old){
   const gap=sep(p,q);if(gap<.002)anchors.add(i);
   if(gap<-.002)faults.push([p.id,p.label,q.id,q.label,gap]);
 }
 for(const [j,q] of newParts.entries())if(j!==i){
   const gap=sep(p,q);
   if(gap<.001)links.push(j);
   if(i>j&&gap<-.001)faults.push([p.id,p.label,q.id,q.label,gap]);
 }
 connections.set(i,links);
}
for(const i of anchors)for(const j of connections.get(i))anchors.add(j);
const detached=newParts.filter((p,i)=>!anchors.has(i)),byLabel={};
for(const [id,label,i,k,gap] of faults)(byLabel[label+' '+(k??i)]??=[]).push([id,i,Number(gap.toFixed(4))]);
console.log(newParts.length,'kit pieces',faults.length,'contacts over 1 mm (2 mm native)',detached.length,'without bearing');
for(const [k,v] of Object.entries(byLabel))console.log(k,v.length,...v[0]);
if(detached.length)console.log('detached',Array.from(new Set(detached.map(t=>t.label))).join(', '));
save(home+(actual?'/fit-emitted.json':'/fit.json'),{count:newParts.length,byLabel,faults,detached,newParts});
if(process.argv.includes('--strict'))assert(!faults.length&&!detached.length);
