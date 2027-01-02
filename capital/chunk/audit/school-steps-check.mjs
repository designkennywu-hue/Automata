// T-064. Run from capital after staging. Compare the frozen scene, not
// merely the proposed footprint. Each application loads in a fresh process.
// --eyes checks just the street cameras. --reuse reads the prior walk record.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {frame,plan,views,json,save,ready} from './school-court-base.mjs';
import {file,study,lanes} from './school-steps-stage.mjs';
import {cameras} from './audit-cameras.mjs';
import {truth} from './truth.mjs';
const {abs,max,min,cos,sin,PI}=Math;
const digest=t=>createHash('sha256').update(t).digest('hex');
const hash=v=>digest(JSON.stringify(v));
const near=(x,y,e=.001)=>abs(x-y)<e;
const rounded=t=>+t.toFixed(5);
const sub=(script,args)=>{ready();return execFileSync(process.execPath,[script,...args],
  {maxBuffer:64*1024*1024,env:{...process.env,GOMAXPROCS:'2'},stdio:['ignore','pipe','inherit']})};
const eyes=process.argv.includes('--eyes'),prior=process.argv.includes('--control');
ready();
const {folder,before,root,source}=json(file),{survey,lots}=json(study);
assert.equal(survey.source,before);
assert.equal(digest(readFileSync(join(before,'pages/city.html'))),survey.hash);
assert.equal(digest(readFileSync(join(before,'walks.json'))),survey.walks);
assert.equal(lots.length,30);
let old,meta;
if(!prior&&!eyes){
 if(!process.argv.includes('--reuse')){
   const result=sub(join(import.meta.dirname,'school-court-check.mjs'),['steps']);
   console.log(result.toString().trim());
 }
 // Transfer the B21 Float32 instance array via a pipe. Keep control records
 // read-only. No duplicate world, page or controller in the candidate process.
 const buf=sub(process.argv[1],['--control']),len=buf.readUInt32LE(0);
 meta=JSON.parse(buf.subarray(4,4+len).toString());
 old=new Float32Array(Uint8Array.from(buf.subarray(4+len)).buffer);
}
ready();
process.env.ROOT=prior?source:root;
const {load}=await import('./load.mjs'),L=await load('city',8),{world:w,W}=L,D=w.data;
const all=cameras(w,'city');
const visible=Object.keys(all).filter(k=>!all[k].indoor&&!w.parkStops?.some(([id])=>id===k));
const gate=w.T.P[32].publicPark.gates;
function invariants(){
 const shots=Object.fromEntries(Object.entries(all).filter(([k])=>!(k in lanes)));
 return {draws:hash(w.draws),plots:hash(w.log.plots),lights:hash(w.lights),shots:hash(shots),
   parked:hash(w.parkStops),gates:hash(gate),shops:hash(w.retail),
   movers:hash(w.traffic.movers),tables:hash(w.traffic.tables),n:D.length/12};
}
if(prior){
 const header=Buffer.from(JSON.stringify(invariants())),p=Buffer.alloc(4);
 p.writeUInt32LE(header.byteLength);
 process.stdout.write(p);process.stdout.write(header);
 process.stdout.write(Buffer.from(D.buffer,D.byteOffset,D.byteLength));
 process.exitCode=0;
}else{
 const report={folder,views:{}};
 const V=truth(L,[],true),cast=(a,n,far)=>V.ray(a,n,far);
 for(const [k,v] of Object.entries({...views,...lanes}))assert.deepEqual(all[k],v,k);
 assert.equal(visible.indexOf('courtStart'),5);
 const laneKeys=Object.keys(lanes);
 for(const key of ['courtStart',...laneKeys]){
   const c=all[key],{x,y,z}=c,p=[x,y,z],h=W.floor(x,z,y-.4,.03);
   const a=c.yaw*PI/180,b=c.pitch*PI/180;
   const d=[-sin(a)*cos(b),-sin(b),-cos(a)*cos(b)];
   const hit=cast(p,d,400),[gap,body]=V.near(p);
   const drop=L.dropSpot({W,land:W.ground,cam:c,eye:p});
   const rec=report.views[key]={slot:visible.indexOf(key),h,gap,closest:body?.name,drop,center:hit?.b.name,metres:hit?.t??400};
   if(!key.endsWith('Night'))console.log(key,rec.slot,rounded(h),rounded(gap),rec.closest,rec.center,rounded(rec.metres));
   assert.equal(rec.slot,key==='courtStart'?5:135+laneKeys.indexOf(key),key);
   assert.deepEqual(drop.p,p,key+' moved on spawn');
   assert(gap>.6&&rec.metres>2.5&&y-h>1.4&&y-h<1.95&&!W.solid(x,z,h+.24,y+.18),key);
   if(key.endsWith('Night')){
     const {slot,...day}=report.views[key.slice(0,-5)],{slot:unused,...night}=rec;
     assert.deepEqual(night,day);
   }
 }
 if(eyes)process.exit(0);
 const checks=invariants();
 assert.deepEqual(checks,meta);
 assert.equal(old.length,D.length);
 assert.equal(w.traffic.movers.length,4207);assert.equal(w.traffic.tables.length,98);
 assert.equal(gate.length,14);assert.deepEqual(w.junction63.lifts,[94,96]);
 report.control={...checks,drawCount:w.draws.length,movers:w.traffic.movers.length,tables:w.traffic.tables.length};
 const mesh=[],sites=[];
 for(const d of w.draws)for(let i=d.first;i<d.first+d.count;i++){
   mesh[i]=d.mesh;
   const k=12*i;
   if(!d.mover&&old[k]>=10&&old[k]<=319&&old[k+2]>=7538&&old[k+2]<=7800&&old[k+1]>9.8)
     sites.push({i,m:d.mesh,r:[...old.subarray(k,k+12)]});
 }
 const row=(data,i)=>[...data.subarray(12*i,12*i+12)];
 const full=new Set(),changes=new Map(),records=[],protectedRows=new Set();
 const equalAt=i=>assert.deepEqual(row(old,i),row(D,i),'protected row '+i);
 const bits=d=>new Uint32Array(d.buffer,d.byteOffset,d.length);
 const controlBits=bits(old),trialBits=bits(D);
 for(let k=0;k<old.length;k++)if(controlBits[k]!==trialBits[k])full.add(Math.floor(k/12));
 const tag=(i,q,kind)=>{
   assert(mesh[i]&&full.has(i)&&!changes.has(i),[i,q.id,kind,'unexpected or duplicate'].join(' '));
   changes.set(i,{lot:q.id,kind});
 };
 const oldPanelIds=[],panels=[],backIDs=[],brickBodies=[];
 const brick={3754:[.32,.129,.084],3755:[.285,.105,.068]};
 for(const q of lots){
   const t=plan.plots.find(t=>t.id===q.id),F=frame([t.x,t.z],t.a);
   const [x,z,a,b,d,y,Y]=q.extension,step=Y-y;
   const [u,v]=F.local(x,z),face=v-d/2,site=survey.lots.find(p=>p.id===q.id);
   const base=row(old,q.cap),body=row(D,q.cap);
   assert.equal(mesh[q.cap],'box');assert.equal(q.height,+(4.2+3.1*(q.floors-1)).toFixed(3));
   assert(q.floors>q.old&&Y>y&&near(Y,10+q.height)&&near(y,10+t.h));
   assert([x,z,a,b,d].every((n,j)=>near(n,base[[0,2,3,4,6][j]])),q.id+' front');
   assert(near(base[1]+base[5],y)&&near(body[1]+body[5],Y),q.id+' height');
   const expected=base.with(5,body[5]);
   if(brick[q.id]){
     assert.equal(base[7]&32767,9);
     expected.splice(7,4,(base[7]&~32767)|73,...brick[q.id].map(Math.fround));
     brickBodies.push(q.cap);
   }
   assert.deepEqual(body,expected,q.id+' footprint, material or colour');
   tag(q.cap,q,'body');
   if(q.base!==q.cap)equalAt(q.base);
   const record={id:q.id,cap:q.cap,kind:q.kind,old:base[1]+base[5],top:body[1]+body[5],roof:[],atRoof:[],rear:[]};
   const rear=site.main.find(t=>t.i===q.retainedRear?.id);
   if(rear){equalAt(rear.i);backIDs.push(rear.i);record.rear.push(rear.i)}
   let panel=q.door.existingPanel,ribbons=0;
   for(const {i,m,r} of sites){
     const [X,h,Z,angle,B,H,A,mat]=r;
     if(abs(X-x)>19||abs(Z-z)>19)continue;
     const [U,V]=F.local(X,Z);
     const inside=(u,v,b,d)=>abs(U-u)<b/2+.001&&abs(V-v)<d/2+.001;
     if(rear&&inside(rear.u,rear.v,rear.b,rear.d)&&h>=10+rear.h+rear.y-.002){
       equalAt(i);record.rear.push(i);protectedRows.add(i);continue;
     }
     if(inside(u,v,b,d)&&h>=y-.002){
       // Every cap, gable, cooling box and tank centred on the old
       // front roof rises by exactly the recorded amount as one set.
       const current=row(D,i);
       assert(near(current[1]-h,step),q.id+' roof displacement '+i+' '+m);
       assert.deepEqual(current,r.with(1,current[1]),'Roof changed '+i);
       tag(i,q,'roof');record.roof.push(i);
       if(near(h,y,.002))record.atRoof.push(i);
       continue;
     }
     if(m!=='box'||!near(angle,a)||abs(U-u)>b/2+.001)continue;
     if(q.kind==='loft'&&near(V,face-.08)&&near(h,10.38)&&near(H,3)&&near(A,.2)&&near(B,b*.6)&&mat===129){
       assert.equal(panel,null);panel=i;
       const p=row(D,i);
       assert.deepEqual(p.slice(4,8).map(rounded),[1.08,2.28,.026,0]);
       assert(near(p[1],10.18)&&near(p[3],angle)&&p[11]===r[11]);
       tag(i,q,'panel');panels.push(i);
     }else if(q.kind==='loft'&&near(V,face-.1)&&near(h,14.18)&&near(B,.84*b)&&near(A,.24)&&mat===66){
       const current=row(D,i);
       assert(near(current[1]+current[5],Y-1)&&near(H+step,current[5]));
       assert.deepEqual(current,r.with(5,current[5]));
       tag(i,q,'ribbon');ribbons++;
     }else if(q.kind==='shutter'&&near(B,.12)&&near(A,1.8)&&near(h+H,y+1)){
       const current=row(D,i);
       assert(near(current[1]+current[5],Y+1));assert.deepEqual(current,r.with(5,current[5]));
       tag(i,q,'stair edge');
     }
   }
   assert(record.atRoof.length,'Lost roof on '+q.id);
   if(rear)assert(record.rear.length>1,'Check retained roof '+q.id);
   assert.equal(ribbons,q.kind==='loft'?1:0);
   assert(panel!==null&&mesh[panel]==='box','Missing door on '+q.id);
   if(q.kind!=='loft'){
     assert.equal(panel,site.panel.i);equalAt(panel);oldPanelIds.push(panel);
   }
   record.door=door(q,F,panel,face,q.door.probe.bend);
   if(q.id===3690){
     // The original 36-angle sample straddles the corner of this older
     // box. Preserve the straight test and measure the amended route too.
     assert.equal(q.door.probe.bend,.10);
     const i=260725;
     equalAt(i);
     const [x,,z,a,b,,d]=row(old,i);
     assert.equal(mesh[i],'box');
     const cornerGap=bend=>{
       const [X,Z]=F.at(record.door.u+bend,q.door.probe.last);
       const du=abs((X-x)*cos(a)-(Z-z)*sin(a)),dv=abs((X-x)*sin(a)+(Z-z)*cos(a));
       return Math.hypot(max(0,du-b/2),max(0,dv-d/2))-.5;
     };
     const straight=door(q,F,panel,face,0);
     report.corner={lot:q.id,box:i,straight,originalGap:cornerGap(0),newGap:cornerGap(.10)};
     console.log('Corner',report.corner);
     assert(straight.blocked>0&&report.corner.originalGap<0&&report.corner.newGap>0);
   }
   records.push(record);
 }
 const rogue=[...full].filter(i=>!changes.has(i));
 if(rogue.length)console.log('Out of scope',rogue.length,rogue.slice(0,6).map(i=>[i,mesh[i],row(old,i),row(D,i)]));
 assert.equal(rogue.length,0);assert.equal(changes.size,full.size);
 assert.equal(oldPanelIds.length,23);assert.equal(panels.length,7);assert.equal(backIDs.length,5);
 assert.equal(new Set([...oldPanelIds,...panels]).size,30);assert.equal(brickBodies.length,2);
 report.placements={changed:full.size,unchanged:D.length/12-full.size,oldPanelIds,panels,brickBodies,
   countByRole:[...changes.values()].reduce((v,c)=>{v[c.kind]=(v[c.kind]||0)+1;return v},{}),
   retainedRear:backIDs,retainedRearRoofs:protectedRows.size,records};
 const blocked=records.filter(t=>t.door.blocked).map(t=>[t.id,t.door.blocked,t.door.example]);
 const obscured=records.filter(t=>!t.door.first).map(t=>[t.id,t.door.ray]);
 report.approaches={probes:records.reduce((sum,t)=>sum+t.door.probes,0),blocked,obscured};
 console.log('roles',report.placements.countByRole,'rear',backIDs.length,protectedRows.size,'blocked',blocked,'obscured',obscured);
 save(join(folder,'steps-check.json'),report);
 assert.deepEqual(blocked,[]);
 assert.equal(obscured.length,0,'Check sight lines into door panels');
 const walks=json(join(folder,'walks.json')),original=json(join(before,'walks.json'));
 assert.deepEqual(walks,original);
 const total=['doors','gates','new','approach','rim'].reduce((s,id)=>s+Object.keys(walks[id]).length,0);
 assert.equal(total,114);
 report.walks={total,slot:walks.slot,shops:Object.keys(walks.doors).length,gates:Object.keys(walks.gates).length,matched:true};
 save(join(folder,'steps-check.json'),report);
 console.log('PASS',report.walks,'unchanged rows',report.placements.unchanged,folder);

 function door(q,F,i,front,bend){
   const [x,y,z,a,b,h,d]=row(D,i),[u,v]=F.local(x,z),face=v-d/2;
   const path=q.door.probe;
   assert(near(u,path.u)&&near(a,q.a)&&near(b-.1,q.door.clear));
   if(q.kind==='loft')assert(near(face,front-.025));
   else assert(near(face,survey.lots.find(t=>t.id===q.id).doorFace));
   // Fit a 1 m wide body with 2.05 m headroom to the actual outer
   // face. Sweep up to the stop line, then check the last 24 cm offset.
   const result={i,u,face,bend,probes:0,blocked:0,lo:Infinity,hi:-Infinity};
   const start=face-.28,end=path.last,n=Math.ceil(abs(end-start)/.04);
   function probe(U,V){
     if(V>face-.24+.00001)return;
     const [X,Z]=F.at(U,V),floor=W.floor(X,Z,10.38,.14);
     const bad=floor<9.97||floor>10.37||W.solid(X,Z,floor+.04,floor+2.05);
     result.probes++;result.lo=min(floor,result.lo);result.hi=max(floor,result.hi);
     if(bad){result.blocked++;result.example??=[U,V,floor]}
   }
   for(let k=0;k<=n;k++){
     const V=start+(end-start)*k/n,U=u+bend*min(1,max(0,(face-.29-V)/path.travel));
     for(let j=-5;j<=5;j++)probe(U+j*.1,V);
     for(const r of [.25,.39,.5]){
       const steps=r===.5?360:48;
       for(let j=0;j<steps;j++)probe(U+r*cos(2*PI*j/steps),V+r*sin(2*PI*j/steps));
     }
   }
   const [X,Z]=F.at(u,face-.75),dir=[sin(a),0,cos(a)];
   // Measure below the inset window as well as through the centre. Old
   // houses have a 37.5 mm projecting light, old shutters a 60 mm one.
   const read=f=>{
     const hit=cast([X,y+h*f,Z],dir,1.5);
     return hit?{mesh:hit.b.name,mat:hit.b.mat,t:hit.t}:null;
   };
   const lower=result.lower=read(.2),mid=result.ray=read(.5);
   const faceAt=q.kind==='loft' ? .75 : q.kind==='shutter' ? .69 : .7125;
   result.first=lower?.mesh==='box'&&mid?.mesh==='box'&&near(lower.t,.75,.002)&&near(mid.t,faceAt,.002);
   return result;
 }
}
