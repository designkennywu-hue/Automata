// Independent rays into the staged City, including its terrain and railway.
// node chunk/audit/junction-block-check.mjs
import {blocks,retained} from './junction-block-bays.mjs';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {launch} from './junction-block-drive.mjs';
import {repo,work,json,save,base,plan,X,A,B,world,preserved,utils} from './junction-block-base.mjs';
const {mix,pairs}=utils;
const active=json(join(work,'paths.json')),{root,folder}=active;
process.env.ROOT=root;
const audit=f=>import(join(repo,'chunk/audit',f+'.mjs'));
const {load}=await audit('load'),{truth}=await audit('truth'),{cameras}=await audit('audit-cameras');
const L=await load('city',8),{world:w,W}=L;
const eyes=cameras(w,'city'),cam=eyes.junctionStart;
const drop=L.dropSpot({W,land:W.ground,cam,eye:[cam.x,cam.y,cam.z]});
assert(w.junction63&&cam);
const buttons=Object.keys(eyes).filter(k=>!eyes[k].indoor&&!w.parkStops?.some(([id])=>id===k));
const report={slot:buttons.indexOf('junctionStart'),drop,end:w.junction63.first,preservation:{},errors:[]};
const old=json(join(work,'survey.json')).preserved,now=preserved(w);
for(const k of ['rows','end','lights','movers'])report.preservation[k]=now[k]===old[k];
report.preservation.changed=Object.keys({...old.tally,...now.tally}).filter(k=>now.tally[k]!==old.tally[k])
  .map(k=>[k,old.tally[k],now.tally[k]]);
console.log('Launch and controls',report);
const V=truth(L);
report.motion=await launch(L,V,root,drop);
console.table(Object.entries(report.motion).map(([name,{distance,hit,cuts,minGap,lo,ok}])=>({name,distance,hit,cuts,minGap,lo,ok})));
const check=(pass,msg)=>{if(!pass&&report.errors.length<25)report.errors.push(msg)};
for(const [k,m] of Object.entries(report.motion))check(m.ok,'motion '+k);
save(join(folder,'checks.json'),report);
const {min,max,abs,hypot}=Math;
function levels([x,z],top=10.46,far=30){
  const ray=V.ray([x,top,z],[0,-1,0],1.2);
  if(!ray){check(false,['missing',x,z]);return {height:0,head:0,error:1,gap:1}}
  const h=ray.p[1],g=W.floor(x,z,top,.002),up=V.ray([x,h+.03,z],[0,1,0],far);
  return {height:h,name:ray.b.name,floor:g,error:abs(g-h),head:up?.t+.03||far,roof:up?.b.name};
}
const test=(rows,expected=0,tolerance=.002)=>{
  const q={count:0,lowest:Infinity,highest:0,minHead:Infinity,maxError:0,maxDev:0};
  for(const [p,h] of rows){
    const el=levels(p);
    q.count++;q.lowest=min(q.lowest,el.height);q.highest=max(q.highest,el.height);
    if(q.minHead>el.head){q.minHead=el.head;q.where={p,el}}
    if(q.maxError<el.error){q.maxError=el.error;q.at={p,el}}
    if(h!==undefined&&q.maxDev<abs(el.height-h)){q.maxDev=abs(el.height-h);q.off={p,el,h}}
  }
  check(q.maxError<.025&&q.minHead>=expected&&q.maxDev<tolerance,q);
  return q;
};
const crossings={};
for(const {name,poly:[a,b,c,d],width,z,ramps:[l,j,k,r]} of plan.mouths){
  const rows=[];
  for(const t of [.015,.25,.5,.75,.985]){
    for(let i=0;i<=172;i++)rows.push([[A-4.5+i*.197,z+(t-.5)*width],10.17]);
    for(let i=0;i<=100;i++)rows.push([mix(mix(a,d,t),mix(b,c,t),i/100)]);
  }
  for(const x of [A+.15,X-8.6,X-5.3,X-2,X+2,X+5.3,X+8.6,B-.15])
    for(let i=0;i<=75;i++){
      const t=i/75;
      rows.push([[x,l+t*(j-l)],10.02+.15*t],[[x,k+t*(r-k)],10.17-.15*t]);
    }
  crossings[name]=test(rows,2.05);
}
const lanes=[];
for(let i=0;i<=2960;i++){
  const u=2.035+.1*i;
  const expected=u<27.5?plan.road:base.profile;
  const [[a,h],[b,g]]=pairs(expected).find(([[a],[b]])=>a<=u&&u<=b)||expected.slice(0,2);
  const y=h+(g-h)*max(0,min(1,(u-a)/(b-a)))+(u<27.5?0:10);
  for(const v of [-2.91,-1.5,0,1.5,2.91])lanes.push([world([u,v]),y]);
}
const gates=base.gates.map(({id,p})=>({id,p,...levels(world(p),10.60)}));
report.gates=gates;report.crossings=crossings;
for(const g of gates)check(g.error<.025&&g.head>1.95,g);
report.road=test(lanes,5.90,.035);
console.log('Ramps',Object.values(crossings).map(q=>[q.count,q.maxDev,q.minHead,q.maxError]),'road',report.road);
const support=[];
for(const plot of plan.plots){
  const boxes=[...retained,...blocks].filter(b=>b.id===plot.key&&b.y<=.001);
  assert(boxes.length,plot.key);
  const rows=[];
  for(const b of boxes){
    const samples=[.04,.5,.96];
    for(const x of samples)for(const y of samples){
      const [u,v]=[b.u+x*(b.U-b.u),b.v+y*(b.V-b.v)];
      const [a,z]=world([u,v]);
      // Trace upward to the lower face and downward to the bed separately.
      const ref=V.ray([a,8,z],[0,1,0],3.5);
      const cap=V.ray([a,10.428,z],[0,-1,0],.7);
      rows.push({u,v,low:ref?.p[1],first:ref?.b.name,top:cap?.p[1],bed:cap?.b.name});
    }
  }
  support.push({plot:plot.key,n:rows.length,low:min(...rows.map(q=>q.top??0)),high:max(...rows.map(q=>q.top??0)),
    faces:[...new Set(rows.map(q=>q.bed))],base:[...new Set(rows.map(q=>q.first))],example:rows[0]});
}
report.support=support;
for(const s of support)check(abs(s.low-10.38)<.0005&&abs(s.high-10.38)<.0005,s);
const trees=base.trees.map(([u,v,h,d])=>{
  const [x,z]=world([u,v]),r=V.ray([x,10.5,z],[0,-1,0],1.45);
  return {u,v,h,d,x,z,top:r?.p[1],source:r?.b.name};
});
const planted=w.draws.find(t=>t.first>=w.junction63.first&&t.mesh==='leaf');
const native=w.draws.filter(t=>t.first<w.junction63.first&&t.mesh==='leaf');
const flags=new Set(native.flatMap(t=>Array.from({length:t.count},(_,j)=>w.data[(t.first+j)*12+7])));
assert.equal(flags.size,1);
const material=[...flags][0];
assert((material&15)===15);
let trunks=0;
const diff=[];
for(let i=0;i<planted.count;i++){
  const j=(planted.first+i)*12;
  const [x,y,z]=w.data.slice(j,j+3);
  assert.equal(w.data[j+7],material);
  if(W.raw.kind[j/12]&&W.raw.skin(j/12)?.skin)trunks++;
  const s=trees.find(t=>hypot(t.x-x,t.z-z)<.002);
  if(!s)throw Error('Unidentified tree '+x+' '+z);
  const low=W.raw.skin(j/12).y0;
  diff.push({...s,root:y,low,gap:s.top==null?null:low-s.top});
}
const ranked=diff.filter(t=>t.gap>0||t.gap==null).sort((a,b)=>(b.gap??10)-(a.gap??10));
save(join(folder,'trees.json'),diff);
report.trees={material,maxGap:max(...diff.map(t=>t.gap)),minGap:min(...diff.map(t=>t.gap)),controlCount:native.reduce((n,d)=>n+d.count,0),trunks,n:diff.length,floating:ranked.length,examples:ranked.slice(0,4),first:diff[0]};
console.log('Trees',report.trees);
check(diff.length===857&&trunks===857&&!ranked.length,'trees');
check(report.preservation.movers&&report.preservation.lights,'movers or lights changed');
check(Object.keys(report.motion).length===12,'fleet');
check(report.slot===5,'start index');
console.table(support.map(({plot,n,low,high,faces,base})=>({plot,n,low,high,faces:faces.join(','),base:base.join(',')})));
save(join(folder,'checks.json'),report);
console.log('Errors',JSON.stringify(report.errors).slice(0,1500));
assert.equal(report.errors.length,0);
