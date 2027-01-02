// City 8 T-076. Rerun post-install sight and beam checks against the
// frozen B24 survey. No screen captures or GPU estimates from this tool.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {ready,json,save} from './school-court-base.mjs';
import {dir,file,capture} from './school-lived-survey.mjs';
import {eyes} from './school-fronts-survey.mjs';
import {cameras} from './audit-cameras.mjs';
import {truth} from './truth.mjs';
const {root,folder,before,views}=json(file);
ready();
if(process.argv.includes('--screen')){await capture(root,'screen');process.exit()}
if(!process.argv.includes('--reuse'))execFileSync(process.execPath,[process.argv[1],'--screen'],{stdio:'inherit'});
ready();
execFileSync(process.execPath,[fileURLToPath(new URL('./school-lived-fit.mjs',import.meta.url)),'--actual','--strict'],{stdio:'inherit'});
const prior=json(join(dir,'survey.json')),screen=json(join(dir,'screen.json')),fit=json(join(dir,'fit-emitted.json'));
const base=json(join(before,'../check.json')),origin=json(join(before,'../control-cost.json'));
process.env.ROOT=root;
const {load}=await import('./load.mjs'),{profile}=await import('./view-cost.mjs');
const L=await load('city',8),{world:w}=L,b=w.schoolLanes,D=w.data,shots=cameras(w,'city');
const hash=x=>createHash('sha256').update(x).digest('hex'),stamp=x=>hash(JSON.stringify(x));
const names=[...eyes,...eyes.map(k=>k+'Night'),'schoolair','schoolairNight'],costs={},subset={};
for(const k of names){
  assert.deepEqual(shots[k],views[k]);subset[k]=shots[k];
}
const {bufferBytes}=profile({...L,world:{...w,shots:subset,shotsExtra:{}}},'city',
 {breakdown:({view,calls,triangles})=>costs[view]={calls,triangles}});
const {initial,adjusted,changes,families}=w.lived;
const additions=Object.values(families).reduce((sum,v)=>sum+v,0);
assert.equal(adjusted.length,16);assert.equal(b.parts.length,initial+additions);
assert.equal(prior.prior.length,initial);assert.equal(fit.count,adjusted.length+additions);
assert.equal(fit.faults.length+fit.detached.length,0);
assert.deepEqual(Object.keys(changes),['260356','260357','263395']);
const reversals=new Map(adjusted),row=i=>Array.from(D.slice(i*12,i*12+12));
for(const [i,part] of b.parts.entries()){
  assert.deepEqual(row(part.id),part.r.map(Math.fround));
  assert.deepEqual(row(part.id),screen.rows[part.id].r);
  if(i>=initial){
    assert.equal(part.solid,false);
    const item=fit.newParts[i-initial],{x,y,z,a,b,h,d}=item;
    assert.equal(item.label,part.label);assert.deepEqual(row(part.id).slice(0,7),[x,y,z,a,b,h,d]);
    continue;
  }
  const [id,label]=prior.prior[i];assert.equal(label,part.label);
  const beforeRow=prior.rows[id].r;
  if(reversals.has(i)){
    assert(label.startsWith('grove '));
    assert.deepEqual(reversals.get(i).map(Math.fround),beforeRow);
    assert.deepEqual(beforeRow.slice(7),row(part.id).slice(7));
  }else assert.deepEqual(beforeRow,row(part.id));
}
const raw=D.slice();
for(const [i,q] of Object.entries(changes)){
 assert.deepEqual(q,prior.rows[i].r);
 if(i==='263395'){
   const now=row(+i);assert.deepEqual(q.slice(7),now.slice(7));
   assert(Math.abs(q[6]-now[6]-.95)<1e-6);
   for(const [index,v] of [[0,Math.sin(q[3])],[2,Math.cos(q[3])]])
     assert(Math.abs(q[index]-q[6]*v/2-(now[index]-now[6]*v/2))<.0005);
 }else{assert.deepEqual(q.slice(0,8),row(+i).slice(0,8));assert.equal(q[11],row(+i)[11])}
 raw.set(q,+i*12);
}
for(const ids of Object.values(w.schoolCoats))for(const i of ids)raw.set(b.changed[i],i*12);
raw.copyWithin(12*b.first,12*(b.first+b.parts.length));
const same={originalRows:hash(raw.subarray(0,raw.length-12*b.parts.length)),
 solids:stamp(w.solids),gates:stamp(w.T.P[32].publicPark.gates),leases:stamp(w.retail),sites:stamp(w.log.plots),
 fleet:stamp([w.traffic.movers,w.traffic.tables]),lamps:stamp(b.lamp.slice(0,prior.lamps.length)),
 roofs:stamp(b.roofs),shots:stamp(shots)};
for(const [k,v] of Object.entries(same))assert.equal(v,base.same[k],k);
const addedLights=b.lamp.slice(prior.lamps.length);
assert.equal(addedLights.length,5);
const bank=w.lights.slice(),night={},series=[],sight={},V=truth(L,[],true);
const {sin,cos,PI}=Math;
for(const [k] of base.same.banks){
  const c=shots[k],a=c.yaw*PI/180,p=c.pitch*PI/180,dark=/Night$|-night$/.test(k);
  const dir=[-sin(a)*cos(p),-sin(p),-cos(a)*cos(p)],eye=dir.map((v,i)=>[c.x,c.y,c.z][i]-c.dist*v);
  w.air({sky:dark?.55:1.75,windows:dark?1:.06},{},eye,.2);
  w.lamps(eye,(at,data)=>bank.set(data,at/4));
  const active=b.active.slice(),local=bank.slice(b.off/4,b.off/4+192);
  series.push([k,active]);
  if(!dark||!names.includes(k)||k==='schoolairNight'){
    assert.equal(active.length,0);assert(local.every(v=>v===0));continue;
  }
  const used=addedLights.filter(t=>active.includes(t.name)).map(t=>t.name),priorNames=base.same.banks.find(t=>t[0]===k)[2];
  const displaced=priorNames.filter(n=>!active.includes(n)).map(n=>{
    const {r}=b.lamp.find(t=>t.name===n);
    return [n,Math.hypot(...eye.map((v,i)=>v-r[i])),r[3]];
  });
  assert.equal(used.length,k==='schoolBendNight'?3:k==='schoolLaneNight'?2:0);
  for(const [i,n] of active.entries())assert.deepEqual(local.slice(i*12,i*12+12),Float32Array.from(b.lamp.find(t=>t.name===n).r));
  assert(local.slice(active.length*12).every(v=>v===0));
  night[k]={n:active.length,used,displaced};
  const gap=V.near(eye)[0],axis=V.ray(eye,dir,400)?.t??400;
  const drop=L.dropSpot({W:L.W,land:L.W.ground,cam:c,eye});assert.deepEqual(eye,drop.p);
  assert(gap>.60&&axis>2.5,k);sight[k]={gap,axis};
}
const lamps=addedLights.map(({name,r})=>{
  const at=r.slice(0,3),normal=r.slice(8,11),hit=V.ray(at,normal,r[3]);
  const source=V.ray(at,[0,1,0],.18);
  return {name,at,fixture:source?.t,fixtureMat:source?.b.mat,distance:hit?.t,hit:hit?.p,mat:hit?.b.mat,gap:V.near(at)[0]};
});
for(const beam of lamps){
  assert.equal(beam.fixtureMat,7);
  assert(beam.gap>.02&&beam.fixture<.1&&beam.distance>.1);
}
// Independent sight from the locked eye to the actual top plane, and
// from each new spotlight to each such point, rejecting intervening solids.
const floor={samples:0,visible:0,lit:0,inCone:0},cam=shots.schoolBendNight;
const view=[cam.x,cam.y,cam.z],P=cam.pitch*PI/180,A=cam.yaw*PI/180;
const dot=(r,s)=>r.reduce((v,k,i)=>v+k*s[i],0);
function reaches(o,Q,r,coneOnly=false){
  const v=Q.map((t,i)=>t-o[i]),d=Math.hypot(...v);
  if(!r){
    const z=dot(v,[-sin(A)*cos(P),-sin(P),-cos(A)*cos(P)]),hy=z*Math.tan(cam.fov*PI/360);
    if(z<=0||Math.abs(dot(v,[cos(A),0,-sin(A)]))>hy*16/9||
       Math.abs(dot(v,[-sin(A)*sin(P),cos(P),-cos(A)*sin(P)]))>hy)return false;
  }else if(d>=r[3]||dot(v,r.slice(8,11))<r[11]*d)return false;
  if(coneOnly)return true;
  const hit=V.ray(o,v.map(t=>t/d),d+.01);return hit&&Math.abs(hit.t-d)<.002;
}
const [X,Y,Z,a,,,T]=changes[263395];
for(let i=0;i<120;i++)for(let j=0;j<8;j++){
  const u=-7.38+i*.099,v=T/2-.88+j*.10;
  const Q=[X+cos(a)*u+sin(a)*v,10.56,Z-sin(a)*u+cos(a)*v];floor.samples++;
  if(!reaches(view,Q))continue;floor.visible++;
  if(addedLights.some(({name,r})=>name.startsWith('studio')&&reaches(r.slice(0,3),Q,r,true)))floor.inCone++;
  if(addedLights.some(({name,r})=>name.startsWith('studio')&&reaches(r.slice(0,3),Q,r)))floor.lit++;
}
assert(floor.lit>0&&floor.inCone>=floor.lit);
const tags={};
for(const k of eyes){
  const T=tags[k]={};
  for(const [id,n] of screen[k]){
    const l=screen.rows[id]?.label;if(!l||!Object.hasOwn(families,l.split(' ')[0]))continue;
    T[l]=(T[l]??0)+n;
  }
}
for(const [k,list] of Object.entries({schoolLane:['terrace linen','terrace baluster','service leaf','service fan','service meter box'],
 schoolBend:['exhibit back sill','exhibit tower','exhibit strip','exhibit band','exhibit table'],
 schoolGreen:['rooms drawn curtain','rooms binding','rooms bulb','programme wave','programme set','landing pull']})){
 for(const label of list)assert(tags[k][label]>0,k+' '+label);
}
const surveyed=S=>S.blank.map(i=>S.rows[i].label).reduce((a,v)=>({...a,[v]:(a[v]??0)+1}),{});
const panes={prior:surveyed(prior),final:surveyed(screen),legacy:prior.legacy.length};
assert.deepEqual(screen.legacy,prior.legacy);
const delta={draws:w.draws.length-base.draws,bytes:bufferBytes-base.bufferBytes,vsB23:{},vsB24:{}};
for(const [key,ref] of [['vsB23',origin],['vsB24',base]])for(const k of names){
 const calls=costs[k].calls-ref.costs[k].calls,triangles=costs[k].triangles-ref.costs[k].triangles;
 delta[key][k]={calls,triangles};assert(calls<=60,k);
}
const report={same,draws:w.draws.length,bufferBytes,costs,delta,panes,initial,additions,adjusted:adjusted.length,
 families,night,lamps,sight,series,tags,floor};
if(existsSync(join(folder,'walks.json'))){
 const ref=json(join(before,'walks.json')),next=json(join(folder,'walks.json')),changed=[];
 assert.deepEqual(next.errors,[]);let n=0;
 for(const group of ['doors','gates','approach','rim','new']){
   assert.deepEqual(Object.keys(ref[group]),Object.keys(next[group]));
   for(const [k,v] of Object.entries(next[group])){
     n++;if(group==='doors')assert.deepEqual(v.route,ref[group][k].route);
     if(stamp(v)!==stamp(ref[group][k]))changed.push(group+' '+k);
   }
 }
 assert.equal(n,114);report.walks={n,changed};
}
save(join(dir,'check.json'),report);
console.log(JSON.stringify({families,delta,night,floor,sight,lamps,walks:report.walks}));
