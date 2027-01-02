// T-076. Load each candidate once in a separate process. Compare raw
// static rows and active light writes, including the trip out of district.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {ready,json,save} from './school-court-base.mjs';
import {home,eyes} from './school-fronts-survey.mjs';
import {cameras} from './audit-cameras.mjs';
import {truth} from './truth.mjs';
const {root,folder,source,before,views}=json(join(home,'paths.json'));
const old=process.argv.includes('--control');
ready();
if(!old&&!process.argv.includes('--reuse'))execFileSync(process.execPath,[process.argv[1],'--control'],{stdio:'inherit'});
ready();process.env.ROOT=old?source:root;
const {load}=await import('./load.mjs'),{profile}=await import('./view-cost.mjs');
const L=await load('city',8),{world:w}=L,b=w.schoolLanes,D=w.data,shots=cameras(w,'city');
const hash=x=>createHash('sha256').update(x).digest('hex'),stamp=x=>hash(JSON.stringify(x));
const names=[...eyes,...eyes.map(k=>k+'Night'),'schoolair','schoolairNight'];
const costs={},subset={};
for(const name of names){
  assert.deepEqual(shots[name],views[name]);subset[name]=shots[name];
}
const {bufferBytes}=profile({...L,world:{...w,shots:subset,shotsExtra:{}}},'city',
 {breakdown:({view,calls,triangles})=>costs[view]={calls,triangles}});
const street=old?['collector','gallery','market','green']:[];
const grade=b.parts.filter(t=>old?street.includes(t.label):t.label.startsWith('ground '));
const kit=old?[]:b.parts.slice(-Object.values(w.schoolFronts).reduce((a,v)=>a+v,0));
const retained=b.parts.filter(t=>!grade.includes(t)&&!kit.includes(t));
const raw=D.slice(),seen=new Set(),coats={};
for(const [name,ids] of Object.entries(w.schoolCoats??{})){
 coats[name]=ids.length;
 for(const i of ids){
  const prev=b.changed[i],k=i*12;
  assert(!seen.has(i)&&i<b.first);seen.add(i);
  assert.equal(D[k+7],8265);
  assert.deepEqual(Array.from(D.slice(k,k+7)),prev.slice(0,7));
  assert.equal(D[k+11],prev[11]);
  if(name!=='post')assert.deepEqual(Array.from(D.slice(k+8,k+11)),prev.slice(8,11));
  if(name==='hood'||name==='bin')assert(prev[7]===0&&prev[8]>1.24*prev[9]&&prev[9]>1.09*prev[10]&&prev[10]<.2);
  else assert.equal(prev[7],65);
  raw.set(prev,k);
 }
}
raw.copyWithin(12*b.first,12*(b.first+b.parts.length));
const same={
 originalRows:hash(raw.subarray(0,raw.length-12*b.parts.length)),
 kept:stamp(retained.map(t=>[t.label,t.solid,...D.slice(t.id*12,t.id*12+12)])),
 solids:stamp(w.solids),gates:stamp(w.T.P[32].publicPark.gates),leases:stamp(w.retail),sites:stamp(w.log.plots),
 fleet:stamp([w.traffic.movers,w.traffic.tables]),lamps:stamp(b.lamp),roofs:stamp(b.roofs),shots:stamp(shots),
 groups:retained.length,banks:[]
};
const bank=w.lights.slice(),nightActive={},sight={},V=truth(L,[],true);
const {sin,cos,PI}=Math;
for(const k of ['schoolLane','schoolLaneNight','schoolGreenNight','schoolBendNight','schoolBend','tlSeat-night','schoolairNight','schoolGreen','schoolLaneNight','schoolLane']){
  const c=shots[k],a=c.yaw*PI/180,p=c.pitch*PI/180,night=/Night$|-night$/.test(k);
  const dir=[-sin(a)*cos(p),-sin(p),-cos(a)*cos(p)],eye=dir.map((v,i)=>[c.x,c.y,c.z][i]-c.dist*v);
  w.air({sky:night?.55:1.75,windows:night?1:.06},{},eye,.2);
  w.lamps(eye,(at,data)=>bank.set(data,at/4));
  same.banks.push([k,hash(bank),b.active.slice()]);
  if(!night||!names.includes(k)||k==='schoolairNight'){
    assert.equal(b.active.length,0);
    assert(bank.slice(b.off/4,b.off/4+192).every(v=>v===0));continue;
  }
  assert(b.active.length>=4);nightActive[k]=b.active.length;
  const gap=V.near(eye)[0],axis=V.ray(eye,dir,400)?.t??400;
  const drop=L.dropSpot({W:L.W,land:L.W.ground,cam:c,eye});assert.deepEqual(eye,drop.p);
  assert(gap>.60&&axis>2.5,k);
  sight[k]={gap,axis};
}
const count={},groups={},bearings={samples:0,outside1mm:0,worstError:0,examples:[],onSump:0,gratePoints:0};
const pans=grade.filter(t=>t.label.endsWith(' sump')).map(t=>D.slice(t.id*12,t.id*12+7));
for(const t of grade){
 const [label,set,key]=t.label.split(' ');count[key??label]=(count[key??label]??0)+1;
 if(!old){
   const [x,y,z,a,b,h,d]=t.r;assert([10.16,10.167].includes(y));
   assert(y+h<=10.219001);assert(set.length>0);
   const group=groups[set]??={n:0,footprint:0};group.n++;
   if(y===10.16)group.footprint+=b*d;
   // The contact sampler ignores the thin sump plates. Record this
   // difference, then check actual Float32 pan edges under every grate.
   for(const [u,v] of [[0,0],[-.48,-.48],[.48,-.48],[-.48,.48],[.48,.48]]){
     const k=t.id*12,X=D[k]+u*D[k+4]*cos(a)+v*D[k+6]*sin(a),Z=D[k+2]-u*D[k+4]*sin(a)+v*D[k+6]*cos(a);
     const Y=L.W.floor(X,Z,y,.001),diff=Math.abs(Y-y);
     if(key==='grate'){
       bearings.gratePoints++;
       if(pans.some(([x,y,z,a,b,h,d])=>Math.abs(y+h-D[k+1])<.00001&&
           Math.abs((X-x)*cos(a)-(Z-z)*sin(a))<b/2+.0005&&
           Math.abs((X-x)*sin(a)+(Z-z)*cos(a))<d/2+.0005))bearings.onSump++;
     }
     bearings.samples++;
     bearings.worstError=Math.max(bearings.worstError,diff);
     if(diff>.001){
       bearings.outside1mm++;
       if(bearings.examples.length<5)bearings.examples.push({label:t.label,X,Z,y,Y});
     }
   }
 }
}
const report={same,draws:w.draws.length,bufferBytes,costs,nightActive,sight,grade:grade.length,bearings,
 gradeKinds:count,byStreet:groups,fixtures:kit.length,parts:w.schoolFronts,spans:w.schoolGrade,coats};
const ref=join(home,'control-cost.json');
if(old){save(ref,report);console.log('B23',report.draws,costs);process.exit()}
const pre=json(ref);
for(const key in same)assert.deepEqual(same[key],pre.same[key],key);
report.delta={draws:report.draws-pre.draws,bufferBytes:bufferBytes-pre.bufferBytes,costs:{}};
for(const k of names){
 const calls=costs[k].calls-pre.costs[k].calls,triangles=costs[k].triangles-pre.costs[k].triangles;
 report.delta.costs[k]={calls,triangles};assert(calls<=60,k);
}
const route=join(folder,'walks.json');
if(existsSync(route)){
 const A=json(join(before,'walks.json')),B=json(route),changed={};let n=0;
 assert.deepEqual(B.errors,[]);
 for(const group of ['doors','gates','approach','rim','new']){
   assert.deepEqual(Object.keys(A[group]),Object.keys(B[group]));
   for(const [k,m] of Object.entries(B[group])){
     const q=A[group][k];n++;
     if(group==='doors')assert.deepEqual(q.route,m.route);
     if(stamp(q)!==stamp(m))changed[group+' '+k]=[q.rise,m.rise,q.offset,m.offset];
   }
 }
 assert.equal(n,114);report.walks={n,changed};
}
save(join(home,'check.json'),report);
console.log('B24',report.draws,costs,report.delta,coats,nightActive,groups);
console.log(bearings);
assert.equal(bearings.gratePoints,bearings.onSump);
assert.equal(bearings.gratePoints,bearings.outside1mm);
assert(bearings.worstError<.00701);
console.log('Kept',same.groups,'prior fittings, removed',pre.grade,'added',grade.length,'ground pieces,',kit.length,'details');
