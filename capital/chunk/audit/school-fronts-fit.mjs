// Compare nominal oriented box contacts of the proposed kit against the
// prior City 8 survey and the approved fittings. Do not count the earlier
// street surfacing as a wall. Rigid boxes only. No occlusion inference.
import assert from 'node:assert/strict';
import {schoolFronts} from './school-fronts-kit.mjs';
import {home} from './school-fronts-survey.mjs';
import {json,save,ready} from './school-court-base.mjs';
ready();const {rows,first}=json(home+'/survey.json');
const {abs,hypot,sin,cos,min,max}=Math,old=[],newParts=[],D=new Float32Array((first+1)*12);
function item(id,label,[x,y,z,a,b,h,d]){
 const c=cos(a),s=sin(a);
 return {id,label,x,y,z,a,b,h,d,c,s,W:b/2,T:d/2,r:hypot(b,d)/2};
}
for(const q of Object.values(rows)){
 if(q.id<first)D.set(q.r,q.id*12);
 if(q.mesh!=='box'&&q.mesh!=='cyl'||q.r[1]>35||q.r[1]+q.r[5]<10.18)continue;
 old.push(item(q.id,q.label,q.r));
}
schoolFronts({data:D},(tag,...q)=>newParts.push(item('N'+newParts.length,tag,q)));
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
save(home+'/fit.json',{count:newParts.length,byLabel,faults,detached,newParts});
if(process.argv.includes('--strict'))assert(!faults.length&&!detached.length);
