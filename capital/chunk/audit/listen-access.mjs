// T-074, independent check of two actual City sources. No page inspection.
// Run from capital with node chunk/audit/listen-access.mjs /tmp/astra-b24/listen/paths.json
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {json,save,ready,frame,repo} from './school-court-base.mjs';
import {truth} from './truth.mjs';
import {segment} from './campus-west-mesh.mjs';
import {placeBlock} from './campus-west-blocks.mjs';
import {visuals,homeProof,headroom} from './listen-access-views.mjs';

const base='/tmp/astra-b24/listen',file=process.argv[2]??join(base,'paths.json');
const repair=file==='/tmp/astra-b26/hall/paths.json';
const hallControl=file==='/tmp/astra-b27/current/hall.json';
const current=hallControl||file==='/tmp/astra-b27/current/paths.json';
const quarter=current||file==='/tmp/astra-b27/join/paths.json';
const out=hallControl?'/tmp/astra-b27/current/hall-access':current?'/tmp/astra-b27/current/access':quarter?'/tmp/astra-b27/join/access':repair?'/tmp/astra-b26/hall/access':join(base,'access');
const control=process.argv[3]==='--control',paths=json(file);
assert(hallControl?paths.sourceFolder==='/tmp/astra-b27/current/union':current?paths.sourceFolder==='/tmp/astra-b27/current/school':quarter?paths.sourceFolder==='/tmp/astra-b26/ward/block-M7u6JC':repair?paths.sourceFolder==='/tmp/astra-b24/listen/market-hlaii4':['/tmp/astra-b24/join/ward-a5q9Oo','/tmp/astra-b25/union'].includes(paths.sourceFolder),'Unknown T-073 source');
assert.equal(paths.source,join(paths.sourceFolder,'capital'));assert.equal(paths.root,join(paths.folder,'capital'));
assert.notEqual(paths.root,paths.source);
ready();mkdirSync(out,{recursive:true});
const historic=process.argv.includes('--historic');
const disk=control?'control':historic?'initial':'candidate';
process.env.ROOT=control&&repair?'/tmp/astra-b25/union/capital':control?paths.source:paths.root;
process.env.TMPDIR=out;
delete process.env.BIOME_JOB_SEED;
// Different roots must be separate processes. The loader and controllers
// bind their source tree at import, as does the browser's build.
if(!control){
  execFileSync(process.execPath,[process.argv[1],file,'--control'],{env:{...process.env,GOMAXPROCS:'2'},stdio:'inherit'});
  ready();
}
await import('./passage-dom.mjs');
const {load}=await import('./load.mjs'),{roundTrip}=await import('./civic-routes.mjs');
const L=await load('city',8),{world:w,W}=L,{data:D}=w;
const plan=json(join(repo,'research/campus-density.json')).blocks;
const sign=json(join(repo,'research/campus-register.json'));
const {entries}=json(join(repo,'research/campus-sequence.json')).groups.find(k=>k.group==='Block 10');
const kit=json('/tmp/astra-b14/arcade/kit.json'),before=control?null:json(join(out,'control.json'));
const [strip]=plan.find(k=>k.id===10).routes,lane=segment(...strip.p);
assert.equal(strip.width,6);assert.equal(strip.overhead,5.3);assert.equal(+lane.d.toFixed(2),75.19);
const {sin,cos,hypot,abs,min,max}=Math;
const hash=v=>createHash('sha256').update(ArrayBuffer.isView(v)?v:JSON.stringify(v)).digest('hex');
const identity={at:(x,z)=>[x,z],local:(x,z)=>[x,z]};
const issues=[],notes=[],report={root:process.env.ROOT,issues,notes};
const check=(ok,key,why)=>{if(!ok)issues.push({key,why})};
const idRow=i=>Array.from(D.subarray(i*12,i*12+12));
const near=(x,y)=>abs(x-y)<.001;
const count=w.draws.filter(d=>d.mesh.startsWith('drone-')).length;
report.fleet=count;
const shown=new Map(),panels=[45,50,51,150].map(k=>[k,...sign.source.frontages[k]]);
const align=[];
for(const d of w.draws)if(!d.mover)for(let i=d.first;i<d.first+d.count;i++){
  const k=12*i,x=D[k],z=D[k+2];
  if(x< -740||x> -601||z<5880||z>6010)continue;
  shown.set(i,d.mesh);
  if(D[k+7]===71)align.push(i);
}
const geometry={shown,idRow,hash};
ready();const T=truth(L,[],true);
report.leases={all:w.retail.length,tracked:sign.leases.length,records:hash(w.retail),
    interiors:hash(w.interiors.map(f=>[f.property?.id,f.x,f.y,f.z,f.a,f.keys,f.pickup,f.intake,f.cleanup,f.marks])),panels:[]};
assert.equal(w.retail.length,1288);assert.equal(sign.leases.length,117);
const leases=new Map(w.retail.map(t=>[t.id,t]));
assert.equal(leases.size,1288);
for(const {lease,use,work,point} of sign.leases){
  const t=leases.get(lease);
  assert(t&&t.use===use&&t.work===work&&hypot(t.x-point[0],t.z-point[1])<.001,lease);
}
for(const [slot,x,z,y,a,b,d,seed] of panels){
  const saved=before?.leases.panels.find(p=>p.index===slot);
  const match=control?align.filter(i=>{const r=idRow(i);return r[11]===seed&&[x,y,z,a,b,d].every((v,j)=>near(v,r[[0,1,2,3,4,6][j]]))}):align.filter(i=>i===saved.id&&idRow(i)[11]===seed);
  if(match.length!==1){issues.push({key:'panel'+slot,why:match});continue}
  const i=match[0],r=idRow(i),face=frame([r[0],r[2]],r[3]);
  let visible=0;
  for(let j=-5;j<=5;j++)for(let l=1;l<=4;l++){
    const dist=slot===150?1.05:1.8,[X,Z]=face.at(r[4]*j*.08,-dist),eye=[X,r[1]+l*r[5]*.2,Z];
    const sight=T.ray(eye,[sin(r[3]),0,cos(r[3])],dist+.01);
    if(sight&&near(sight.t,dist-r[6]/2)&&sight.b.mat===71)visible++;
  }
  const shift=hypot(x-r[0],z-r[2]);
  check(control||slot!==45||saved.hash===hash(r),'gallery sign',i);
  check(near(r[1],y)&&near(a,r[3])&&shift<2.5&&visible>=min(saved?.visible??0,40),'panel '+slot,{id:i,visible,shift});
  report.leases.panels.push({index:slot,id:i,seed,mesh:shown.get(i),hash:hash(r),visible,shift});
}
if(before){
  check(count===before.fleet,'fleet',count);
  for(const key of ['interiors','records'])check(before.leases[key]===report.leases[key],'leases '+key);
}
const trips=report.trips={},optional=report.optional={};
function trip(k,path,base=10.19,extra=false){
  try{
    let ticks=0,longest=0,first=null,prior=path[0],nudge=0,largest;
    const original=L.prowl.prowl;
    const P={...L,prowl:{...L.prowl,prowl(p,input,B,dt){
      if(!first)first=p;
      assert.equal(p,first); // The same body throughout, including every reversal.
      assert(hypot(p.p[0]-prior[0],p.p[2]-prior[1])<1e-9,'External displacement');
      const start=p.p.slice();
      assert.equal(dt,1/120);assert.equal(input.jump,false);assert.equal(input.sport,false);
      const state=original(p,input,B,dt);
      ticks++;
      const step=hypot(p.p[0]-start[0],p.p[2]-start[2]);
      if(step>longest){longest=step;largest={tick:ticks,from:[start[0],start[2]],to:[p.p[0],p.p[2]]}}
      if(step>L.prowl.PROWL.stalk*dt+1e-6)nudge++;
      prior=[p.p[0],p.p[2]];
      return state;
    }}};
    const value=roundTrip(P,identity,path,base);
    // The controller can resolve contact three times per tick, capped at
    // 12 cm per correction. Report steering contact separately from resets.
    assert(longest<=L.prowl.PROWL.stalk/120+3*.12+1e-6&&ticks>0,'outside controller step');
    if(longest>=.1)notes.push({key:k+' controller correction',longest,...largest});
    const result={...value,ticks,longest,nudge,waypoints:path.length};
    (extra?optional:trips)[k]=result;
    if(before?.trips[k]){
      const same=hash(result)===hash(before.trips[k]);
      if(['gallery','stage07','pass7'].includes(k))check(same,'trip parity '+k,result);
      else result.exactReplay=same;
    }
  }catch(e){(extra?notes:issues).push({key:k,why:e.message})}
}
const controls={};placeBlock({solid(){}},plan.find(v=>v.id===7),controls);
for(const [k,path] of Object.entries(controls))trip(k,path,W.floor(...path[0],10.4));
const gallery=leases.get('bay--7249-59048'),g=frame([gallery.x,gallery.z],w.log.plots[1937][2]);
trip('gallery',[-1.55,0,1.55].map(t=>g.at(0,t)));
const gallerySight=[];
for(let i=-7;i<=7;i++){
  const [x,z]=g.at(i*.07,-1.55),r=T.ray([x,11.7,z],[sin(g.a),0,cos(g.a)],2.6);
  if(r)gallerySight.push([i,r.b.name]);
}
check(!gallerySight.length,'gallery sight',gallerySight);
const jobs=report.jobs={};
for(const {plot,lease,use,work} of entries){
  const shop=leases.get(lease),a=w.log.plots[plot][2],f=frame([shop.x,shop.z],a);
  assert.equal(shop.use,use);assert.equal(shop.work,work);
  const [rx,rz]=strip.p[0],slope=lane.u[0]/lane.u[1];
  // Reproduce the original centre target as well as the exact intersection
  // of the job's normal with the now available lane centreline.
  const approx=f.local(rx+(shop.z-rz)*slope,shop.z)[1];
  const meet=(rx+(shop.z-rz)*slope-shop.x)/(sin(a)-cos(a)*slope);
  const west=[-4,-1.55,0,2.65],east=[meet,meet-1,6.4,4.25,2.65];
  const at=q=>q.map(v=>f.at(0,v)),target=at([meet])[0];
  const stats=jobs[plot]={lease,work,marker:[shop.x,shop.z],centre:target,meet};
  trip(plot+'west',at(west));
  if(plot===2025)trip(plot+'westTurn235',at([-4,-1.55,0,2.35]));
  stats.street=at(west);stats.staff=at(east);
  const p=f.at(0,approx);
  stats.oldCentreBlocked=W.solid(...p,10.31,12.2);
  if(plot===2028)check(stats.oldCentreBlocked===control,'2022 obstruction',p);
  if(!control){
    trip(plot+'centre',at(east));
    trip(plot+'staffToMarker',at([...east,1.45,0]));
    trip(plot+'through',at([...west,...east.slice(0,-1).reverse()]));
    const route=v=>at([v,v-1,6.4,4.25,2.65]);
    trip(plot+'originalCentre',route(approx));
    if(plot===2028)trip(plot+'originalSide',route(approx-1.9));
  }
  let lo=Infinity,hi=-Infinity,gap=Infinity,samples=0;
  const blocked=[],intrusions=[];
  for(let j=-14;j<=14;j++)for(let i=-70;i<=Math.floor((control?2.65:meet)*20);i++){
    const [x,z]=f.at(.05*j,.05*i),y=W.floor(x,z,10.46,.05);
    const physical=y<10||y>10.36||W.solid(x,z,y+.06,y+2.05);
    const top=T.ray([x,y+.06,z],[0,1,0],5.4);
    if(physical)blocked.push([j,i]);else if(top&&top.t<1.99)intrusions.push([j,i,top.b.name]);
    if(i>=-31&&top)gap=min(gap,top.t+.06);
    samples++;lo=min(lo,y);hi=max(hi,y);
  }
  Object.assign(stats,{samples,floor:[lo,hi],minRoof:gap,blocked,visibleObstructions:intrusions.length});
  if(control)check(blocked.every(([j,i])=>i< -31&&abs(j)>=10),'inherited obstacle '+plot,blocked.slice(0,4));
  else check(hash(blocked)===hash(before.jobs[plot].blocked),'job corridor '+plot,blocked.slice(0,4));
  if(intrusions.length)notes.push({key:'drawn obstacles '+plot,why:intrusions.slice(0,3)});
  if(!control){
    const clear=[];
    for(let j=-14;j<=14;j++){
      const [x,z]=f.at(.05*j,2.65),hit=T.ray([x,11.7,z],[sin(a),0,cos(a)],meet-2.65);
      if(hit)clear.push([j,hit.b.name,hit.t]);
    }
    stats.sightClear=29-clear.length;
    check(!clear.length,'staff sight '+plot,clear.slice(0,3));
  }
}
ready();
if(!control){
  trip('pass10',strip.p);
  for(const [k,path] of Object.entries(kit.kit.routes))trip(k,path,10.19,true);
  const [start,booth,...stage]=kit.kit.routes.connector;
  const street=[start,[-640.87,5910.53],[-640.87,5907],[-642.37,5905.77],booth];
  const adapted={ticketNative:[...street,kit.kit.routes.ticket.at(-1)],
    theatreNative:[...street,[-676,5904.5],[-698.16,5904.5],...stage]};
  report.nativeConnections=adapted;
  for(const [k,path] of Object.entries(adapted))trip(k,path);
  const N=Math.ceil(lane.d*10),scan={n:0,axis:lane.d,width:strip.width,target:strip.overhead,
    gated:Infinity,tracks:Infinity,lo:Infinity,hi:-Infinity,worst:0,minHead:Infinity,blocked:0,examples:[]};
  for(let i=0;i<=N;i++)for(let j=-30;j<=30;j++){
    const at=i*lane.d/N,[x,z]=lane.at(at,j*.1),y=W.floor(x,z,10.45,.05),p=[x,y+.06,z];
    const top=T.ray(p,[0,1,0],9),low=T.ray(p,[0,-1,0],.31);
    const body=W.solid(x,z,y+.06,y+5.299);
    const base=low?abs(low.p[1]-y):Infinity;
    scan.n++;scan.lo=min(y,scan.lo);scan.hi=max(y,scan.hi);scan.worst=max(scan.worst,base);
    if(top)scan.minHead=min(scan.minHead,top.t+.06);
    if(top&&at>lane.d-6&&at<lane.d-2)scan.gated=min(scan.gated,top.t+.06);
    if(top&&at>8&&at<61)scan.tracks=min(scan.tracks,top.t+.06);
    if(body||top&&top.t+.06<5.299||base>.05||y<10.14||y>10.25){
      scan.blocked++;
      if(scan.examples.length<5)scan.examples.push({at,cross:j*.1,x,z,y,body,top:top?.b.name,height:top?.t+.06,base});
    }
  }
  scan.prism=headroom(T,lane);
  check(scan.prism.faults===0,'nominal prism',scan.prism.issues[0]);
  report.lane=scan;check(!scan.blocked,'full strip',scan.examples[0]);
}
ready();
if(!control&&!historic){
  report.routing={
    attempt:'Retained the two original B14 ticket and connector routes as optional diagnostics.',
    native:'Both detours share the B14 start and destinations, via the gap between the retained kerb cases and the parked car.',
    original:'market-iH5QsG had 13 obstructed width samples at the north entry and 102 mm maximum Prowl correction on the stock return. See initial.json.',
    turn:'The original 2.65 m job stops remain required. 2025westTurn235 is a supplementary 2.35 m interior stop.'
  };
}
report.home=homeProof({control,L,geometry,before,check,notes});
report.views=visuals({control,L,T,geometry,before,check,notes,lane,kit});
save(join(out,disk+'.json'),report);
console.log(disk,'trips',Object.keys(trips).length,'placements',report.leases.all,
  ...(control?[]:['lane',report.lane.n,report.lane.minHead,'obstructions',report.lane.blocked]),issues,notes);
assert.equal(issues.length,0,JSON.stringify(issues.slice(0,3)));
