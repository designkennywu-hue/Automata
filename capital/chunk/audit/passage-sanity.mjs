// T-052 independent check. Read only the frozen City and B16 manifests.
// No survey.json, generated measurements or routes helper are used.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const src=resolve(fileURLToPath(new URL('../../',import.meta.url)));
const trial='/tmp/astra-b18/passages',out='/tmp/astra-b18/sanity',json=f=>JSON.parse(readFileSync(f));
const save=(k,r)=>writeFileSync(out+'/'+k+'.json',JSON.stringify(r,null,2)+'\n');
const {cos,sin,min,max,hypot,abs}=Math;
const schedule=json(src+'/research/lease-passages.json').sites,leases=json(src+'/research/campus-register.json').leases;
const frame=id=>{
  const {frame:{origin:[x,z],u,d},bypass,openings}=schedule.find(p=>p.id===id);
  const [c,s]=u.map(t=>t/hypot(...u)),[v,w]=d.map(t=>t/hypot(...d));
  const [l,r]=bypass?.band??openings[0];
  return {id,l,r,m:(l+r)/2,at:(a,b)=>[x+a*c+b*v,z+a*s+b*w],
    local:(a,b)=>[(a-x)*c+(b-z)*s,(a-x)*v+(b-z)*w]};
};
const f=frame(1674),tower=frame(1677),radio=frame(1673);
const pose=(a,row,u,v)=>{const [x,,z,yaw]=row;return a.local(x+cos(yaw)*u+sin(yaw)*v,z-sin(yaw)*u+cos(yaw)*v)};
function footprint(a,row){
 const [,y,,,w,h,d]=row;
 const p=[-1,1].flatMap(i=>[-1,1].map(j=>pose(a,row,i*w/2,j*d/2)));
 const u=p.map(t=>t[0]),v=p.map(t=>t[1]);
 return {u:min(...u),U:max(...u),v:min(...v),V:max(...v),y,Y:y+h};
}
function verifyLeases(list){
 const index=new Map(list.map(t=>[t[0],t]));
 assert.equal(list.length,1288);assert.equal(index.size,1288);
 assert.equal(leases.length,117);assert.equal(new Set(leases.map(t=>t.lease)).size,117);
 let worst=0;
 for(const {lease,use,point:[x,z]} of leases){
   const row=index.get(lease);assert(row&&row[4]===use,'Lease use '+lease);
   worst=max(worst,hypot(x-row[1],z-row[3]));
 }
 assert(worst<.001,'Lease location changed');
 return {registered:leases.length,total:list.length,worst};
}
const marker=k=>existsSync(join(src,'../Plan/collab',k));
for(const batch of ['B17','B18'])if((marker(batch+'.ready')||marker(batch+'.reviewing'))&&!marker(batch+'.submitted'))throw Error('Pause during '+batch);
mkdirSync(out,{recursive:true});
const side=process.argv[2];
if(!side){
 for(const k of ['before','after'])execFileSync(process.execPath,[process.argv[1],k],{stdio:'inherit',env:{...process.env,TMPDIR:out,TMP:out,TEMP:out,ROOT:trial+'/'+k+'/capital'}});
 process.exit(0);
}
assert(['before','after'].includes(side));
const root=trial+'/'+side+'/capital';
assert.equal(process.env.ROOT,root,'Run this checker with no arguments');
const {load}=await import(join(root,'chunk/audit/load.mjs'));
const L=await load('city',8),{world:w,MESH,INDEX:I,VERT:V}=L;
const row=i=>Array.from(w.data.subarray(i*12,i*12+12));
const leaseList=w.retail.map(t=>[t.id,t.x,t.y,t.z,t.use]);
const report={leases:verifyLeases(leaseList)};
const tags=json(trial+'/changes.json'),old=json('/tmp/astra-b16/passages/after/capital/src/chunk/campus-mass.json');
const index=new Map();
for(const t of tags.names)if(['radio wall','waiting roof','locker hood','delivery back','locker base'].includes(t.tag)){
 const oldRow=old.data.slice(t.from*12,t.from*12+12),r=side==='before'?oldRow:row(t.k);
 if(side==='after')assert(w.draws.some(d=>d.mesh==='box'&&d.first<=t.k&&d.first+d.count>t.k));
 index.set(t.tag,{old:footprint(f,oldRow),next:footprint(f,r)});
}
// Clip the actual lane triangles to each roof's width. The nearest edge
// of a convex triangle on that interval occurs at a vertex or an end cut.
const lane=[];
for(const d of w.draws.filter(t=>t.mesh==='waylane')){
 const mesh=MESH[d.mesh];
 for(let i=d.first;i<d.first+d.count;i++){
  const r=row(i);
  for(let j=mesh.first;j<mesh.first+mesh.count;j+=3){
   const t=[0,1,2].map(n=>{const k=I[j+n]*6;return pose(f,r,V[k]*r[4],V[k+2]*r[6])});
   if(t.every(([u])=>u<25)||t.every(([u])=>u>50)||t.every(([,v])=>v<20)||t.every(([,v])=>v>26))continue;
   lane.push(t);
  }
 }
}
function kerb({u,U}){
 const p=[];
 for(const q of lane)for(let k=0;k<3;k++){
   const [a,b]=q[k],[c,d]=q[(k+1)%3];
   if(a>=u&&a<=U)p.push(b);
   for(const x of [u,U])if((a-x)*(c-x)<0)p.push(b+(d-b)*(x-a)/(c-a));
 }
 const v=min(...p.filter(y=>y>18));assert(v>21&&v<25);return v;
}
for(const name of ['waiting roof','locker hood']){
 const q=index.get(name),s=kerb(q.next); q.edge=s;q.free=s-q.next.V;q.oldFree=kerb(q.old)-q.old.V;
}
const r=index.get('radio wall'),hood=index.get('waiting roof');
const tips=[];
for(const d of w.draws)if(d.mesh==='box')for(let i=d.first;i<d.first+d.count;i++){
 const k=i*12,D=w.data;
 if(abs(D[k]+575)>110||abs(D[k+2]-5890)>25||D[k+1]>14.55||D[k+1]+D[k+5]<13.91)continue;
 const p=footprint(f,row(i));
 if(p.U<r.next.u||p.u>r.next.U||p.v> -35.22||p.V< -35.55)continue;
 tips.push({i,...p});
}
assert(tips.length>=2);r.cap=max(...tips.map(p=>p.V));r.free=r.next.v-r.cap;r.oldFree=r.old.v-r.cap;
report.boxes=Object.fromEntries(index);report.canopy=tips;
console.log(side,report.leases,'kerb',hood.free,'radio',r.free);
if(side==='before'){
 save('before',{leaseList,report});process.exit(0);
}
const prior=json(out+'/before.json');
assert.deepEqual(prior.leaseList,leaseList);
assert.deepEqual(prior.report.canopy,tips);
const pass=(h,z)=>h.free>.12&&z.free>0&&z.next.v-z.old.v>=.18;
assert(!pass(prior.report.boxes['waiting roof'],r),'Original roof must cross kerb');
assert(!pass(hood,prior.report.boxes['radio wall']),'Original radio wall must conflict');
assert(pass(hood,r));
assert(abs(hood.next.v-hood.old.v)<.001&&abs(r.next.V-r.old.V)<.001);
assert.throws(()=>verifyLeases([...leaseList.slice(1),leaseList[1]]));
const moved=structuredClone(leaseList);moved.find(t=>t[0]===leases[0].lease)[1]+=.01;
assert.throws(()=>verifyLeases(moved),/location/);
report.negative=['restore B16 roof','restore B16 radio','duplicate lease','shift registered lease 10 mm'];
const radioWall=tags.names.find(t=>t.tag==='radio wall'),extent=footprint(radio,row(radioWall.k));
const cuts=schedule.find(q=>q.id===1673).openings;
report.radioStripMargins=[extent.u-cuts[0][1],cuts[1][0]-extent.U];assert(min(...report.radioStripMargins)>0);
// Measure the endpoint domain of the published routes. Test three
// additional starts on actual street or service lane, then reverse through
// the same crossing with one continuously simulated body.
const reference=json('/tmp/astra-b16/passages/after/changes.json').paths;
assert.deepEqual(reference,tags.paths);assert.equal(Object.keys(reference).length,16);
const evidence=json(trial+'/after/drives.json').drives;
for(const [key,p] of Object.entries(reference))for(const suffix of ['','Loaded']){
 const q=evidence[key+suffix],targets=p.slice(1).concat(p.slice(0,-1).reverse());
 assert(q.halts.length===targets.length&&!q.failure&&q.loaded===!!suffix);
 assert(targets.every(([x,z],i)=>hypot(q.halts[i].point[0]-x,q.halts[i].point[1]-z)<.048));
}
report.maxOriginalDepth=[f,tower].map(a=>({site:a.id,v:max(...Object.values(reference).filter(p=>(p[0][0]<-400)===(a===f)).flat().map(p=>a.local(...p)[1]))}));
const {W,B,prowl:P}=L;
function street(a,u,v){
 const p=[[u,v],[u,19.29],[a.m,19.29],[a.m,15.4],[a.m,1.2],[a.m,-4]]
   .filter((q,j,t)=>!j||q[0]!==t[j-1][0]||q[1]!==t[j-1][1]).map(q=>a.at(...q));
 const [x,z]=p[0],h=W.floor(x,z,10.4,.01);
 const yaw=([x,z],[u,v])=>Math.atan2(x-u,z-v);
 const bot=P.createProwl([x,h+P.PROWL.stand,z],[0,0,0],yaw(p[0],p[1]),true);
 const xy=()=>[bot.p[0],bot.p[2]],rec={site:a.id,u,v,h,peaks:0,ticks:0,halts:0,ok:false};
 for(const t of [...p.slice(1),...p.slice(0,-1).reverse()]){
   let done=false;
   for(let j=0;j<4200;j++){
     B.select(bot.p);
     const here=xy(),dist=hypot(t[0]-here[0],t[1]-here[1]);
     P.prowl(bot,{look:yaw(here,t),f:dist<.05?0:min(.87,2*dist+.10),r:0,jump:false,low:true,sport:false},B,1/120);
     rec.ticks++;
     const push=hypot(bot.p[0]-here[0]-bot.v[0]/120,bot.p[2]-here[1]-bot.v[2]/120);
     rec.peaks=max(rec.peaks,push);
     if(!bot.grip||bot.hit||push>1e-6)return {...rec,blocked:a.local(...xy()),hit:bot.hit,grip:bot.grip};
     if(hypot(t[0]-bot.p[0],t[1]-bot.p[2])<.05&&hypot(bot.v[0],bot.v[2])<.06){done=true;break;}
   }
   if(!done)return {...rec,stall:a.local(...xy())};
   rec.halts++;
 }
 return {...rec,offset:hypot(bot.p[0]-x,bot.p[2]-z),ok:true};
}
report.trips=[street(f,30.5,24.4),street(f,44,24.4),street(tower,tower.m,21.55)];
report.centre=street(f,f.m,24.4);
const bench=index.get('delivery back').next,locker=index.get('locker base').next;
report.directGap=locker.u-bench.U;report.nominalRight=locker.u-f.m;
report.blocked=street(f,34.58,24.4);
save('results',report);console.log('entry',report.trips,report.centre,report.blocked);
assert(!report.blocked.ok);
assert(report.trips.every(t=>t.ok));
