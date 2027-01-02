// Check the submitted rows, fixture contact, geometry, city shader emission
// inputs, switched lamp data and static ranges against the B25 control.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {home,base,digest,sha,eyes} from './ward-street-survey.mjs';
import {ready,json,save} from './school-court-base.mjs';
import {cameras} from './audit-cameras.mjs';
ready();
const {folder,root}=json(join(home,'private.json')),old=process.argv.includes('--before');
if(!old&&!process.argv.includes('--reuse'))execFileSync(process.execPath,[process.argv[1],'--before'],{stdio:'inherit'});
ready();process.env.ROOT=old?base:root;
const {load}=await import('./load.mjs'),{profile}=await import('./view-cost.mjs');
const L=await load('city',8),w=L.world,D=w.data,b=w.schoolLanes,kit=w.wardStreet;
const initial=old?b.parts.length:kit.initial;
const row=i=>Array.from(D.slice(12*i,12*i+12));
const shots=cameras(w,'city'),subset=Object.fromEntries(eyes.map(k=>[k,shots[k]])),costs={};
const {bufferBytes}=profile({...L,world:{...w,shots:subset,shotsExtra:{}}},'city',{breakdown:({view,calls,triangles})=>costs[view]={calls,triangles}});
const {sin,cos,PI,abs,max,min}=Math,series=[],bank=w.lights.slice();
for(const k of [...eyes,'tlSeat-night','schoolBendNight','schoolLane']){
 const c=shots[k],a=c.yaw*PI/180,p=c.pitch*PI/180,night=/Night$|-night$/.test(k);
 const dir=[-sin(a)*cos(p),-sin(p),-cos(a)*cos(p)],eye=dir.map((v,i)=>[c.x,c.y,c.z][i]-c.dist*v);
 w.air({sky:night?.55:1.75,windows:night?1:.06},{},eye,.2);w.lamps(eye,(at,data)=>bank.set(data,at/4));
 series.push([k,b.active.slice(),sha(bank)]);
}
const same={prefix:sha(D.slice(0,b.first*12)),first:b.first,prior:digest(b.parts.slice(0,initial).map(t=>[t.label,t.solid,...row(t.id)])),
 remainder:sha(D.slice((b.first+b.parts.length)*12)),lamp:digest(b.lamp),series,off:b.off,shots:digest(shots),
 solids:digest(w.solids),gates:digest(w.T.P[32].publicPark.gates),leases:digest(w.retail),sites:digest(w.log.plots),
 traffic:digest([w.traffic.movers,w.traffic.tables])};
const info={same,draws:w.draws.length,bufferBytes,costs},control=join(folder,'control.json');
if(old){save(control,info);process.exit()}
const before=json(control);
for(const k in same)assert.deepEqual(same[k],before.same[k],k);
const delta={draws:info.draws-before.draws,bytes:bufferBytes-before.bufferBytes,costs:{}};
for(const k of eyes)delta.costs[k]=Object.fromEntries(['calls','triangles'].map(t=>[t,costs[k][t]-before.costs[k][t]]));
function item(id,[x,y,z,a,b,h,d]){
 return {id,x,y,z,a,c:cos(a),s:sin(a),W:b/2,T:d/2,h,r:Math.hypot(b,d)/2};
}
function gap(p,q){
 const x=q.x-p.x,z=q.z-p.z;
 if(abs(x)>p.r+q.r+.004||abs(z)>p.r+q.r+.004||p.y>q.y+q.h+.004||q.y>p.y+p.h+.004)return 2;
 const c=abs(q.c*p.c+q.s*p.s),s=abs(q.c*p.s-q.s*p.c);
 return max(p.y-q.y-q.h,q.y-p.y-p.h,abs(x*p.c-z*p.s)-p.W-c*q.W-s*q.T,abs(x*p.s+z*p.c)-p.T-c*q.T-s*q.W,
  abs(x*q.c-z*q.s)-q.W-c*p.W-s*p.T,abs(x*q.s+z*q.c)-q.T-c*p.T-s*p.W);
}
const nominal=[],cover=[],held=[],roots=[],amount={},strength=[],bad=[];
for(const [j,t] of b.parts.slice(initial).entries()){
 const [label,host,mesh]=kit.ledger[j],r=row(t.id),q=item(t.id,r);
 assert.equal(t.label,'ward '+label);assert.deepEqual(t.r.map(Math.fround),r);
 amount[label]=(amount[label]??0)+1;
 if(mesh==='box'){
   const id=label==='opal'?b.parts[host].id:host,p=item(id,row(id));
   const bearing=gap(q,p);held.push(bearing);
   nominal.push(q);
   if(label==='opal'){
     assert.equal(r[7],7);assert(r[4]<1.2&&r[5]<1.1);
     const watts=r[11]*(.2126*r[8]+.7152*r[9]+.0722*r[10]);
     strength.push(watts);
     assert(watts>.52);
   }
 }else{
   assert.equal(r[7],mesh==='parkBush'?8388639:31);
   const p=item(host,row(host)),x=q.x-p.x,z=q.z-p.z;
   const u=x*p.c-z*p.s,v=x*p.s+z*p.c;
   const root={id:t.id,host,error:abs(q.y-p.y-p.h),edge:min(p.W-abs(u),p.T-abs(v)),spill:0};
   for(const name of mesh==='parkBush'?['parkBush','bushClose0','bushMiddle0','bushFar0']:[mesh]){
     const m=L.MESH[name];assert(m);
     for(let j=m.first;j<m.first+m.count;j++){
       const n=L.INDEX[j]*6,X=L.VERT[n]*r[4],Z=L.VERT[n+2]*r[6];
       const du=X*cos(q.a-p.a)+Z*sin(q.a-p.a),dv=Z*cos(q.a-p.a)-X*sin(q.a-p.a);
       root.spill=max(root.spill,abs(u+du)-p.W,abs(v+dv)-p.T);
     }
   }
   roots.push(root);
 }
}
for(const d of w.draws)if(!d.mover&&d.live===undefined&&['box','cyl'].includes(d.mesh)){
 for(let i=d.first;i<d.first+d.count;i++){
  const k=12*i;
  if(D[k]<101||D[k]>244||D[k+2]<7580||D[k+2]>7648||D[k+1]>32||D[k+1]+D[k+5]<11.25)continue;
  cover.push(item(i,row(i)));
 }
}
for(const p of nominal)for(const q of cover)if(p.id!==q.id){
 const g=gap(p,q);if(g<-.001)bad.push([p.id,q.id,g]);
}
const ties={count:held.length,error:max(...held.map(abs)),penetrations:bad,roots:roots.length,
 rootError:max(...roots.map(t=>t.error)),inset:min(...roots.map(t=>t.edge)),maxOverhang:max(...roots.map(t=>t.spill)),
 opal:[min(...strength),max(...strength)]};
const screens=json(join(folder,'screens.json')),samples=screens.counts;
for(const [name,t] of Object.entries({schoolBend:'ward meal',schoolLane:'ward spray',schoolGreen:'ward opal',droplight:'ward opal',shade:'ward opal',menu:'ward type',hedge:'ward leaf',leaves:'ward leaf'}))assert(samples[name][t]>0);
save(join(folder,'check.json'),{...info,delta,ties,amount,roots,samples});
console.log(JSON.stringify({delta,ties,amount}));
assert(ties.inset>0&&ties.rootError<.0005&&ties.maxOverhang<.17);
assert(ties.error<.001);assert.equal(bad.length,0);
assert.equal(kit.posters.length,4);assert.equal(kit.pendants.length,21);assert.equal(kit.beds.length,3);
