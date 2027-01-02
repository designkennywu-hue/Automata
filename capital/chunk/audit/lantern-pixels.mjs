// T-055. Recover exact materials from the previously submitted camera planes.
import {local,json,save} from './lantern-kit-base.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
const root='/tmp/astra-b19/relight/study-SNhGYj/after',out='/tmp/astra-b20/lantern';
mkdirSync(out,{recursive:true});
process.env.ROOT=root+'/capital';
const {load}=await import('./load.mjs');
const L=await load('city',8),w=L.world,V=truth(L,[],true),result=[];
const samples={
 cycleRepair:[[.85,.84],[.95,.78],[.942,.728],[.06,.437]],
 junctionTurn:[[.981,.966],[.91,.94],[.778,.789],[.43,.41]],
 junction:[[.164,.629],[.685,.583],[.544,.481]],
 paperArcade:[[.18,.75],[.29,.37],[.826,.631],[.614,.46]]
};
for(const [key,pts] of Object.entries(samples)){
 const q=w.shotsExtra[key],a=q.yaw*Math.PI/180,p=q.pitch*Math.PI/180;
 const C=Math.cos(a),S=Math.sin(a),c=Math.cos(p),s=Math.sin(p);
 const R=[C,0,-S],U=[-S*s,c,-C*s],F=[-S*c,-s,-C*c];
 const h=Math.tan(q.fov*Math.PI/360);
 for(const [u,v] of pts){
   const d=F.map((f,i)=>f+h*((2*u-1)*16/9*R[i]+(1-2*v)*U[i]));
   const hit=V.ray([q.x,q.y,q.z],d.map(k=>k/Math.hypot(...d)),110);
   if(!hit)continue;
   const {b,p:[x,y,z]}=hit;
   const pos=local([x,z]).concat(y-10).map(k=>+k.toFixed(3));
   result.push({key,u,v,mesh:b.name,mat:b.mat,pos});
   console.log(key,u,v,b.name,b.mat,pos);
 }
}
const data=json(root+'/capital/src/chunk/junction63.json'),range={};
for(const k of ['jb_paper','jb_red']){
 const points=[],v=data.shapes[k];
 for(let i=0;i<v.length;i+=6){
   const [a,b]=local([v[i],v[i+2]]);
   if(b>-15)points.push([a,b,v[i+1]]);
 }
 range[k]=points[0].map((_,i)=>[Math.min(...points.map(p=>p[i])),Math.max(...points.map(p=>p[i]))]);
 assert(range[k][1][0]<-4&&range[k][1][0]>-4.3);
 console.log(k,range[k]);
}
save(out+'/survey.json',{result,range});
