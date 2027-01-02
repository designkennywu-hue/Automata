// Check the generated City-8 world, not just the edits manifest.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {out,old,after,before,scene,src,json,write,flag,eyes} from './passage-city-stage.mjs';
import {frame} from './passage-model.mjs';
import {truth} from './truth.mjs';
import {pairs,segment} from './campus-west-mesh.mjs';
const control=flag('before'),dir=control?before:after;
const edits=json(out+'/edits.json'),chg=json(out+'/changes.json'),survey=json(out+'/survey.json');
const L=await scene(dir),{world:w,W}=L,D=w.data;
const {abs,min,max,hypot}=Math,digest=v=>createHash('sha256').update(v).digest('hex');
const west=frame(1674),east=frame(1677);
const beforeRows=D.slice(0,edits.expected.copies*12);
for(const {i,row} of edits.modify){
 if(!control)assert.deepEqual(D.slice(i*12,(i+1)*12),new Float32Array(row));
 beforeRows.fill(0,i*12,i*12+12);
}
const leaseData=json(src+'/research/campus-register.json').leases;
assert.equal(leaseData.length,117);
for(const t of leaseData){
 const r=w.retail.find(o=>o.id===t.lease);
 assert(r&&r.use===t.use&&hypot(r.x-t.point[0],r.z-t.point[1])<.001,t.lease);
}
const drawIndex=new Map();
for(const d of w.draws){
 assert(d.count>=0&&d.first>=0&&d.first+d.count<=w.copies,d.mesh); if(d.first>=edits.expected.copies)assert(d.count>0&&L.MESH[d.mesh]?.count,d.mesh);
 for(let i=d.first;i<d.first+d.count;i++)drawIndex.set(i,d);
}
const signs=[];
for(const t of west.signs){
 const i=survey.ids[t.instance],row=D.slice(i*12,i*12+12),p=west.q.lease.signs.find(s=>s.index===t.index);
 const [u,v]=west.local(row[0],row[2]);
 assert(drawIndex.has(i)&&row[7]===71&&row[11]===p.slot&&hypot(u-(control?t.u:p.next),v-p.d)<.001);
 signs.push({i,index:t.index,slot:row[11],u,v});
}
const match={
 rows:digest(beforeRows),lights:digest(w.lights.slice(0,edits.expected.lamps*12)),
 allLeases:w.retail.map(t=>[t.id,t.x,t.y,t.z,t.use]),drone:w.draws.filter(d=>d.mesh.startsWith('drone')).map(d=>[d.mesh,d.first,d.count]),
 infrastructure:(w.infrastructure||[]).map(t=>[t.id,t.x,t.y,t.z,t.radius]),
 eyes:digest(JSON.stringify(w.shotsExtra)),core:digest(JSON.stringify(w.shots??null)),
};
const move=L.cameraCollision(W),corrections={};
for(const [k,t] of Object.entries(eyes)){
 assert.deepEqual(w.shotsExtra[k],t);
 const p=[t.x,t.y,t.z];corrections[k]=hypot(...move(p,p).map((v,i)=>v-p[i]));
}
const report={copies:w.copies,draws:w.draws.length,triangles:w.draws.reduce((n,t)=>n+t.count*L.MESH[t.mesh].count/3,0),lightSlots:w.lights.length/12,leases:leaseData.length,signs,
 currentLeases:w.retail.length,droneRanges:match.drone.length,infrastructure:match.infrastructure.length,corrections};
console.log(report);
write(dir+'/state.json',match);
if(control){write(dir+'/qa.json',report);process.exit(0);}
assert.deepEqual(json(before+'/state.json'),json(after+'/state.json'));
assert.equal(w.copies,edits.expected.copies+chg.names.length);
assert.deepEqual(D.slice(edits.expected.copies*12),new Float32Array(edits.append));
for(const i of edits.remove)assert(!drawIndex.has(i),'retired '+i);
for(const m of survey.treeMoves){
 const d=drawIndex.get(m.i);assert(d&&d.mesh===m.m);
 const p=D.subarray(m.i*12,m.i*12+12);
 assert(hypot(p[0]-m.source[0]-m.to[0]+m.p[0],p[2]-m.source[2]-m.to[1]+m.p[1])<.001,'plant move');
}
const columns=truth(L),lit=truth(L,[],true),issues=[];
function demand(ok,...detail){if(!ok)issues.push(detail);}
demand(max(...Object.values(corrections))<.025,'camera');
report.band={};
for(const f of [west,east]){
 let blocked=0,doors=0,head=Infinity,low=Infinity,high=0,maxGap=0;
 const sample=(u,v,h,door=false)=>{
   const [x,z]=f.at(u,v),floor=W.floor(x,z,10.38,.05),hit=columns.ray([x,10.38,z],[0,-1,0],.42);
   const H=columns.ray([x,10.28,z],[0,1,0],7);
   maxGap=max(maxGap,abs((hit?.p[1]??0)-floor));
   if(!hit||abs(hit.p[1]-floor)>.003||W.solid(x,z,10.28,h)||H&&H.p[1]<h||(!door&&floor<10.199)){
    if(!blocked)issues.push(['band',f.id,u,v,floor,hit?.p[1],H?.p[1]]);blocked++;
   }
   if(!door){low=min(low,floor);high=max(high,floor);if(H)head=min(head,H.p[1]-floor);}
   else doors++;
 };
 for(let i=0;i<60;i++)for(let j=0;j<130;j++)sample(f.lo+.05+.1*i,.05+.1*j,13.628);
 for(const d of f.q.lease?.doors??[])for(let i=0;i<11;i++)for(let j=0;j<7;j++)sample(d.clear[0]+.005+i*1.77/10,2.88+j*.11,12.4,true);
 report.band[f.id]={slots:7800,doors,head:Number.isFinite(head)?head:null,low,high,maxGap,blocked};
}
report.lamps=[];assert.deepEqual(w.lights.slice(edits.expected.lamps*12),new Float32Array(edits.lamps));
for(const t of chg.fixtures){
 const a=lit.ray(t.at,[0,1,0],.15),b=lit.ray(t.at,[0,-1,0],t.r);
 demand(a&&b&&b.t>.6,'fixture',t.name,a?.t,b?.t);
 report.lamps.push({name:t.name,up:a?.t,down:b?.t});
}
// Moving between the nearest-room, dusk and existing work areas must
// never clobber the new static bank. Exercise the real light updater.
const buffer=w.lights.slice(),writes=[];
for(const t of [...Object.values(eyes),...w.interiors.slice(0,14),...Object.values(eyes)]){
 w.lamps([t.x,t.y,t.z],(offset,data)=>{
   writes.push([offset,data.byteLength]);
   assert(offset+data.byteLength<=edits.expected.lamps*48);buffer.set(data,offset/4);
 });
}
report.writes=writes;assert.deepEqual(w.lights.slice(edits.expected.lamps*12),buffer.slice(edits.expected.lamps*12));
report.links=[];
for(const {name,p} of json(old+'/../map.json').before){
 const hits=[];let n=0;
 for(const [a,b] of pairs(p)){
   const s=segment(a,b),N=Math.ceil(s.d/.2);
   for(let i=0;i<=N;i++)for(const off of [-2.9,-1.5,0,1.5,2.9]){
     const [x,z]=s.at(i*s.d/N,off);n++;
     if(W.solid(x,z,10.29,13.58))hits.push([x,z,off]);
   }
 }
 report.links.push({name,n,hits});demand(!hits.length,'link',name,hits.length,hits[0]);
}
report.rays=[];
for(const [k,id,tag] of [['dinerCourt',1674,'pickup hatch'],['dinerCourt',1674,'menu field'],
 ['dinerLane',1674,'speaker cone'],['dinerLane',1674,'receiver inset'],
 ['drumLane',1677,'gate post'],['drumLane',1677,'back panel'],['drumGarden',1677,'gate post']]){
 const pose=eyes[k],eye=[pose.x,pose.y,pose.z],f=frame(id),results=[];
 for(const t of chg.names.filter(q=>q.tag===tag)){
  const [,y,,,,h,d]=D.subarray(t.k*12,t.k*12+7);
  const [x,z]=f.at(t.u,t.v+d*(k==='dinerCourt'?-.5:.5));
  const delta=[x-eye[0],y+h*.5-eye[1],z-eye[2]],distance=hypot(...delta),hit=lit.ray(eye,delta.map(q=>q/distance),distance+.2);
  results.push({target:t.k,distance,hit:hit?.t,mesh:hit?.b.name,clear:!!hit&&abs(hit.t-distance)<.02});
 }
 report.rays.push({k,tag,results});demand(results.some(r=>r.clear),'sight',k,tag,results.map(r=>r.mesh));
}
report.issues=issues;write(after+'/qa.json',report);
console.log('bands',report.band,'links',report.links.map(t=>t.hits.length),'lamp writes',writes.length,'issues',issues);
assert.deepEqual(issues,[]);
