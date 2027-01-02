// T-086 replay. No modification of the controller, scanner or snapshots.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {hold,json,save} from './idle-city-base.mjs';
import {contacts as overlaps,place as revised,locate,hull} from './listen-dash-starts.mjs';
import {assessWall} from './listen-dash-wall.mjs';
import {truth} from './truth.mjs';
import {crossing,place,supported} from './solid-starts.mjs';
const root='/tmp/astra-b26/hall/end-uQLu9y',dir='/tmp/astra-b27/dash';
const site={before:'/tmp/astra-b24/listen/market-hlaii4/capital',after:root+'/capital'};
const focus=[[-635,5994],[-640,5910],[-638,5935],[-646,5954],[-647,5978],[-631,5977]],spread=19;
const saved=json(root+'/proof-near.json');
const hash=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex');
const {hypot}=Math;
const len=(a,b)=>hypot(...a.map((x,i)=>x-b[i]));
const hitItem=h=>h&&({t:h.t,p:h.p,n:h.n,mesh:h.b?.name});


function fixture(w,V){
 // Reproduce the independent line pass's saved hand-off. Consume exactly
 // the stock random draws of each run, including unobserved vehicle types.
 let s=saved.before.post;
 const starts=[],runs=[];
 const rnd=(a=1,b)=>{
  s=s*16807%2147483647;
  const r=s/2147483647;
  return b===undefined?r*a:a+r*(b-a);
 };
 const drop=()=>{
  for(let i=0;i<50;i++){
   const [x,z]=focus[Math.floor(rnd(focus.length))];
   const hit=V.ray([x+rnd(-spread,spread),2600,z+rnd(-spread,spread)],[0,-1,0],3600);
   if(hit)return hit;
  }
  throw Error('Missing launch surface');
 };
 for(let i=0;i<10;i++){
  const h=drop();
  starts.push(['crawl',i,s,...h.p.map((x,j)=>x+.7*h.n[j])]);
  rnd();
  for(let t=0;t<960;t++){
   if(t%90===0)for(let j=0;j<5;j++)rnd();
   rnd();
  }
 }
 for(const [kind,ride] of [['rover',w.rover.ROVER.ride],['dash',w.dash.DASH.ride],['car',w.car.RIDE],['prowl',w.prowl.PROWL.stand]]){
  for(let i=0;i<12;i++){
   let h;
   for(let j=0;j<80&&!h;j++){
    const g=drop();
    if(g.n[1]>.97&&supported(w,g.p))h=g;
   }
   assert(h);
   const state=s,yaw=rnd(6.28),p=[h.p[0],h.p[1]+ride,h.p[2]],input=[];
   starts.push([kind,i,state,...p]);rnd();
   for(let j=0;j<8;j++){
    const r=kind==='prowl'?0:rnd()<.5?0:rnd(-1,1);
    input.push({r,f:rnd()<.8?1:-1,look:rnd(6.28),sport:rnd()<.5});
   }
   if(kind==='dash')runs.push({i,state,yaw,p,h,input});
  }
 }
 for(const info of Object.values(saved)){
  assert.equal(hash(starts),info.startsHash);
  assert.equal(s,info.s);
 }
 return runs;
}
function simulate(w,V,run){
 const {dash,solid,B}=w,{p,yaw,h,input,i}=run;
 assert(len([h.p[0],h.p[1]+dash.DASH.ride,h.p[2]],p)<1e-6);
 const origin=place(w,V,h,p,'dash',yaw);assert(!origin.issue);
 const c=dash.createDash(origin.p,[0,0,0],yaw),hits=[],track=[],blocks=[];
 const first={i,p,yaw,h:hitItem(h),nearest:V.near(p)[0],overlaps:overlaps(w,c),
  grounded:overlaps(w,c,h.p[1]+dash.DASH.step),hull:hull(V,p,yaw)};
 let idle=0,still=0;
 for(let t=0;t<960;t++){
  const control=input[Math.floor(t/120)],was=[...c.p],before={yaw:c.yaw,v:[...c.v]};
  dash.dash(c,control,B,[],1/120);
  const raw=[...c.p],block=solid.block(B,was,c.p,c.v);
  if(block){c.p=block.p;c.v=block.v;blocks.push({t,was,raw,block});}
  const q=crossing(V,was,c.p);
  if(q)hits.push({t,was,before,control,raw,block,end:[...c.p],hit:hitItem(q),overlaps:overlaps(w,c)});
  track.push([...c.p,c.yaw,c.hit,c.bump]);
  idle=len(was,c.p)<.001?idle+1:0;if(idle===240)still++;
 }
 return {first,hits,blocks,track,still};
}
function valid(w,V,t,p){
 const h=V.ray([p[0],p[1]+.16,p[2]],[0,-1,0],1.2);
 assert(h);
 const check=revised(w,V,h,p,'dash',t.yaw);
 assert(!check.issue&&check.p===p,'a valid trial start must be stable');
 const test=simulate(w,V,{...t,h,p});
 assert(!test.first.grounded.length&&!test.first.overlaps.length&&!test.hits.length);
 return test;
}
async function examine(side){
 await import('./passage-dom.mjs');
 const {load}=await import('./load.mjs'),w=await load('city',8);
 hold();
 const V=truth(w),tests=fixture(w,V),runs=tests.map(run=>simulate(w,V,run)),fail=runs.filter(v=>v.hits.length);
 assert.equal(fail.length,1);assert.equal(fail[0].hits.length,1);
 const run=fail[0],trial=tests[run.first.i],q=run.hits[0];
 assert.equal(q.hit.mesh,'listen_eastern97');
 const wall=assessWall(w,V,run);
 assert.equal(q.t,392);
 assert.equal(run.first.hull,q.hit.mesh);
 assert.equal(run.first.overlaps.length,4);
 assert.equal(run.first.grounded.length,4);
 for(const [j,ground] of run.first.grounded.entries()){
  const q=run.first.overlaps[j];
  assert.equal(ground.offset,q.offset);assert.deepEqual(ground.bounds,q.bounds);
  assert(Math.abs(ground.deep-q.deep)<1e-12&&len(ground.n,q.n)<1e-12);
 }
 assert.equal(runs.reduce((s,r)=>s+r.still,0),saved[side].E.dash.still);
 const proposals=tests.map(t=>{
  hold();const {h,p,yaw,i}=t,fix=revised(w,V,h,p,'dash',yaw);
  assert(fix.p,'a missing run is incomplete');
  const test=valid(w,V,t,fix.p);
  if(!fix.issue)assert.deepEqual(test.track,runs[i].track);
  else assert(!test.first.hull);
  return {i,p,yaw,support:h.b.name,fix,originalTrackHash:hash(runs[i].track),through:test.hits.length,still:test.still,
   net:len(test.track.at(-1).slice(0,3),fix.p),trackHash:hash(test.track)};
 });
 const target=proposals[trial.i].fix;
 assert.equal(target.issue.discs,4);
 const neighbours=[.05,.10].map(extra=>{
  const offset=target.p.map((x,i)=>x+extra*wall.normal[i]);
  const safe=locate(w,V,trial.h,offset,trial.yaw,trial.p);
  assert(safe);
  const test=valid(w,V,trial,safe.p);
  assert(!test.first.hull);
  return {extra,...safe,through:test.hits.length,still:test.still,net:len(test.track.at(-1).slice(0,3),safe.p)};
 });
 // A missing surface in every direction must refuse the launch, never
 // run a shorter test. This synthetic loss affects only candidate casts.
 const missing={...V,ray:(o,d,t)=>d[1]<0?null:V.ray(o,d,t)};
 const refused=revised(w,missing,trial.h,trial.p,'dash',trial.yaw);
 assert.equal(refused.p,null);assert.equal(refused.issue.discs,4);
 const details={proposals,...run,wall,neighbours,refused,input:trial.input,state:trial.state,replayed:hash(runs.map(r=>r.track))};
 save(dir+'/'+side+'.json',details);
 console.log(side,'Dash',trial.i,'tick',q.t,'into',q.hit.mesh,'width',wall.thickness,'m, replaced by',target.p,'neighbour trials',neighbours.length);
}
hold();mkdirSync(dir,{recursive:true});
const mode=process.argv[2];
if(!mode){
 for(const side of Object.keys(site)){
  hold();
  const r=spawnSync(process.execPath,[process.argv[1],side],{stdio:'inherit'});
  assert.equal(r.status,0,side);
 }
 const [a,b]=Object.keys(site).map(k=>json(join(dir,k+'.json')));
 for(const k of ['wall','first','hits','input','state','neighbours','track'])assert.deepEqual(a[k],b[k],k);
 for(const [i,p] of a.proposals.entries()){
  const q=b.proposals[i];
  // Surrounding details can differ. Compare the policy choices and tracks,
  // then report which initial contacts or original trajectories differ.
  for(const k of ['i','p','yaw','support','trackHash'])assert.deepEqual(p[k],q[k],k);
  assert.deepEqual(p.fix.p,q.fix.p);assert.deepEqual(p.fix.issue?.discs,q.fix.issue?.discs);
  if(p.fix.issue?.contacts!==q.fix.issue?.contacts||p.originalTrackHash!==q.originalTrackHash)
   console.log('Dash',i,'original contacts',p.fix.issue?.contacts,q.fix.issue?.contacts,'original path differed',p.originalTrackHash!==q.originalTrackHash);
 }
 console.log('Both frozen pages reproduce the same event and placement trials');
}else if(Object.hasOwn(site,mode)){
 process.env.ROOT=site[mode];process.env.TMPDIR=dir;
 await examine(mode);
}else throw Error('Expected before or after, or no arguments for the pair');
