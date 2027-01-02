// T-074 first gate. Split only the two staff doors and their ground-floor
// backing. Keep the native upper storeys and every kitchen / stock marker.
// This disposable test uses the game's collision world. No page or shell.
import {file} from './city-union-survey.mjs';
import {json,frame,ready,save,repo} from './school-court-base.mjs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
export const out='/tmp/astra-b24/listen';
export const block=json(join(repo,'research/campus-density.json')).blocks.find(b=>b.id===10);
const study=json(join(out,'survey.json'));
const group=json(join(repo,'research/campus-sequence.json')).groups.find(t=>t.group==='Block 10');
export const jobs=[
 {plot:2025,back:22162,wall:33924,leaf:195469,host:2,plotEntry:-1,inner:2.65},
 {plot:2028,back:22167,wall:33934,leaf:195499,host:1,plotEntry:1,inner:2.65}
];
const site=id=>study.site.find(t=>t[0]===id);
const info=id=>[...study.rows,...study.outside].find(t=>t.i===id);
const {cos,sin,abs,hypot}=Math;
const identity={at:(x,z)=>[x,z],local:(x,z)=>[x,z]};
export function route(t){
 const [,x,z,a]=site(t.plot),meta=group.entries.find(e=>e.plot===t.plot);
 const shop=study.leases.find(v=>v.id===meta.lease),f=frame([shop.x,shop.z],a);
 const line=block.routes[0].p,station=line[0][0]+(shop.z-line[0][1])*(line[1][0]-line[0][0])/(line[1][1]-line[0][1]);
 const meet=f.local(station,shop.z)[1];
 const width=t.plot===2025?1.65:1.8;
 // The centre of the future lane lies inside the native east frontage
 // at 2022. Keep its test, and also test a point 1.9 m west of centre,
 // within the same prescribed six metres. Do not remove the obstacle.
 const start=t.plot===2028?meet-1.9:meet;
 return {shop,f,width,street:[-4,-1.55,0,t.inner].map(v=>f.at(0,v)),
   centre:[meet,meet-1,6.4,4.25,t.inner].map(v=>f.at(0,v)),
   arcade:[start,start-1,6.4,4.25,t.inner].map(v=>f.at(0,v))};
}
export function staff(){
 const added=[],cuts=[];
 for(const t of jobs){
   const {f,width}=route(t);
   for(const i of [t.back,t.wall,t.leaf]){
     const v=info(i);assert(v?.mesh==='box');cuts.push(v);
     const r=v.r,[u,z]=f.local(r[0],r[2]);
     const box=(a,b,y,h,d=r[6],offset=z)=>{
       assert(b>a&&h>0);
       const [X,Z]=f.at((a+b)/2,offset);
       added.push([X,y,Z,r[3],b-a,h,d,...r.slice(7)]);
     };
     if(i===t.leaf){
       // Steel end of the staff opening. The old closed leaf is parked
       // against the inside jamb, parallel to the route.
       const s=t.plotEntry*width/2;
       box(s-.045,s+.045,r[1],r[5],r[4],z+.63);continue;
     }
     const lo=u-r[4]/2,hi=u+r[4]/2;
     box(lo,-width/2,r[1],r[5]);box(width/2,hi,r[1],r[5]);
     box(-width/2,width/2,12.58,r[1]+r[5]-12.58);
   }
 }
 assert.deepEqual(group.homes,[2028]);
 return {cuts,added};
}
export function split(w,model){
 const key=(m,p)=>m+'|'+Array.from(p).slice(0,7).map(Math.fround).join('|');
 const ids=new Map(model.cuts.map(c=>[c.i,c]));
 const retired=new Map(model.cuts.map(c=>[key(c.mesh,c.r),c.i]));
 const live=[];
 for(const d of w.draws){
   let k=d.first;
   for(let i=k;i<d.first+d.count;i++)if(ids.has(i)){
     const c=ids.get(i);
     if(c.mesh!==d.mesh||!c.r.every((n,j)=>n===w.data[i*12+j]))throw Error('Unexpected staff door '+i);
     if(i>k)live.push({...d,first:k,count:i-k});k=i+1;ids.delete(i);
   }
   if(k===d.first)live.push(d);
   else if(k<d.first+d.count)live.push({...d,first:k,count:d.first+d.count-k});
 }
 if(ids.size)throw Error('Stale staff opening');
 w.solids=w.solids.filter(q=>{const k=key(q[0],q.slice(1,8));if(!retired.has(k))return true;retired.delete(k);return false});
 const first=w.copies,extended=new Float32Array(w.data.length+model.added.length*12);
 extended.set(w.data);extended.set(model.added.flat(),w.data.length);
 for(const r of model.added)w.solids.push(['box',...r.slice(0,7)]);
 w.data=extended;w.copies=extended.length/12;
 w.draws=[...live,{mesh:'box',first,count:model.added.length,x:-646,y:11.8,z:5965,r:24,near:4200}];
 return [...retired.values()];
}
async function verify(){
 ready();process.env.ROOT=json(file).root;
 await import('./passage-dom.mjs');
 const {load}=await import('./load.mjs'),{roundTrip}=await import('./civic-routes.mjs');
 const L=await load('city',8),w=L.world;
 const home=Array.from(w.data.slice(12*22170,12*22171));
 assert(home[7]===9&&Math.abs(home[1]-13.48)<.001);
 const gallery=w.retail.find(t=>t.id==='bay--7249-59048');
 const g=frame([gallery.x,gallery.z],w.log.plots[1937][2]);
 const visit=[-1.55,0,1.55].map(v=>g.at(0,v)),routes={};
 const walk=path=>roundTrip(L,identity,path,10.19);
 const original=walk(visit);
 const centre=route(jobs[1]).centre;
 const p=centre[0],east=info(22156).r,local=frame([east[0],east[2]],east[3]).local(...p);
 const gap=Math.max(Math.abs(local[0])-east[4]/2,Math.abs(local[1])-east[6]/2);
 const obstruction={p,gap,row:22156,plot:2022,prior:L.W.solid(p[0],p[1],10.31,12.2)};
 assert(gap<0&&obstruction.prior);
 const survey=t=>{
   const {f,arcade}=route(t);
   const d=f.local(...arcade[0])[1],blocked=new Set();
   let lo=Infinity,hi=-Infinity;
   for(let j=-14;j<=14;j++)for(let i=-70;i<=d*20;i++){
     const [x,z]=f.at(j*.05,i*.05),y=L.W.floor(x,z,10.46,.05);
     if(y<10||y>10.36||L.W.solid(x,z,y+.06,y+2.05))blocked.add(j+','+i);
     else {lo=Math.min(lo,y);hi=Math.max(hi,y)}
   }
   return {blocked,lo,hi};
 };
 const controls=new Map(jobs.map(t=>[t.plot,survey(t)]));
 const old=JSON.stringify(w.retail),jobsBefore=JSON.stringify(w.interiors.map(r=>r.property?.id));
 for(const t of jobs){
   const {shop,street}=route(t);
   const native=w.retail.find(t=>t.id===shop.id);
   assert(native.work===group.entries.find(v=>v.plot===t.plot).work);
   routes[t.plot]={before:walk(street)};
 }
 const model=staff(),skipped=split(w,model);
 console.log('Visual only',skipped);
 L.W=L.reach(w,null,L.W.ground);L.B=L.grounds(L.W);
 const galleryAfter=walk(visit);
 try{obstruction.trip=walk(centre)}catch(e){obstruction.failure=e.message}
 console.log('Centre',obstruction);
 assert.deepEqual(galleryAfter,original);
 for(const t of jobs){
   const {street,arcade,f,width}=route(t),rec=routes[t.plot];
   rec.street=walk(street);rec.arcade=walk(arcade);
   console.log(t.plot,rec);
   assert.deepEqual(rec.street,rec.before);
   const {lo,hi,blocked}=survey(t);
   const gained=[],old=controls.get(t.plot);
   for(const k of blocked)if(!old.blocked.has(k))gained.push(k);
   const limits=Array.from(blocked,k=>k.split(',').map(Number));
   const range=limits.filter(([j,i])=>i>=-31);
   console.log('Samples still blocked',blocked.size,'new',gained.length,'beyond front',range.length,range.slice(0,3));
   rec.range=[lo,hi];rec.width=width;rec.existing=limits;rec.new=gained;
 }
 assert.deepEqual(Array.from(w.data.slice(12*22170,12*22171)),home);
 assert.equal(JSON.stringify(w.retail),old);assert.equal(JSON.stringify(w.interiors.map(r=>r.property?.id)),jobsBefore);
 for(const rec of Object.values(routes)){
   assert.equal(rec.new.length,0);
   assert(rec.existing.every(([j,i])=>i< -31&&Math.abs(j)>=10));
 }
 const result={obstruction,routes,home,galleryAfter,skipped,model};
 save(join(out,'thresholds.json'),result);
 console.log('Four approaches, two street controls, retained 2028 walkup and gallery');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await verify();
