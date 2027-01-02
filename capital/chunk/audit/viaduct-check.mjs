import './passage-dom.mjs';
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {src,digest,hold,save,json} from './idle-city-base.mjs';
import {cameras} from './audit-cameras.mjs';
hold();
const dir='/tmp/astra-b41/island',prior='/tmp/astra-b40/join';
const fit=json(src+'/research/viaduct-fit.json'),before=json(prior+'/plain-build.json'),after=json(dir+'/built.json');
const out=src+'/chunk/shots/city/B41';mkdirSync(out,{recursive:true});
if(process.argv[2]==='check'){
 const {load}=await import('./load.mjs'),L=await load('city',8),w=L.world;
 const shots=cameras(w,'city'),parks=new Set(w.parkStops?.map(([k])=>k));
 const slot=Object.entries(shots).filter(([k,m])=>!m.indoor&&!parks.has(k)).map(t=>t[0]).indexOf('printLaunch');
 const stats={instances:w.copies,ranges:w.draws.length,lamps:w.lights.length/12,slot,launch:shots.printLaunch,
   solids:w.solids.length,vertices:L.VERT.length/6,indices:L.INDEX.length,grade:w.refuge,stall:w.printStall};
 const D=w.data;
 const plain=readFileSync(prior+'/plain.rows'),ref=new Float32Array(plain.buffer,plain.byteOffset,plain.length/4);
 const changed=[];
 for(let j=0;j<ref.length;j+=12){
  for(let k=0;k<12;k++)if(D[j+k]!==ref[j+k]){changed.push(j/12);break}
 }
 stats.changed=changed;
 const sets=[];
 const round=x=>+x.toFixed(5),[X,Z]=fit.origin;
 for(const arm of ['N','E']){
  const [a,b]=fit.axes[arm],{u}=fit.crossings[arm];
  const q={arm,n:0,blocked:0,gaps:0,step:0,range:[99,-99],examples:[]};
  for(let j=-9;j<=9;j++){
   let old;
   for(let k=-556;k<=556;k++){
    const v=k/20,r=u+j*.209;
    const x=X+r*a-v*b,z=Z+r*b+v*a;
    const y=L.W.floor(x,z,10.48,.012);
    const blocked=L.W.solid(x,z,10.315,12.23);
    q.n++;
    if(y<10.015||y>10.305)q.gaps++;
    if(blocked)q.blocked++;
    if((blocked||y<10.015||y>10.305)&&q.examples.length<4)q.examples.push([j,k,x,y,z]);
    q.range=[Math.min(q.range[0],y),Math.max(q.range[1],y)];
    if(old!=null)q.step=Math.max(q.step,Math.abs(y-old));
    old=y;
   }
  }
  q.step=round(q.step);q.range=q.range.map(round);sets.push(q);
 }
 stats.crossings=sets;
 if(w.refuge){
  assert.equal(w.copies,before.trial.instances+6);
  const ids=json(prior+'/sites.json').rows.map(q=>q.current);
  assert(changed.every(i=>ids.includes(i)||i>=w.printStall.first+4&&i<w.printStall.first+9));
  assert.equal(changed.length,38);
  assert(slot>=0);
  const {x,y,z}=stats.launch;stats.startGround=L.W.floor(x,z,y,.2);
  assert(!L.W.solid(x,z,10.32,12.35)&&stats.startGround>10.15);
  assert.deepEqual(w.printStall.sources.slice(1),before.trial.stall.sources.slice(1));
  const lit=w.lights.slice();w.air({sky:.55},0,[x,y,z],0);
  w.lamps([x,y,z],(i,d)=>lit.set(d,i/4));
  const f=lit.slice(225*12,226*12);
  const [a,b]=fit.axes.N,cones=[];
  for(let h=1.05;h<=2.75;h+=.085)for(let v=-3.64;v<=.68;v+=.12){
   const t=[X+a*35.72-b*v-f[0],10.3+h-f[1],Z+b*35.72+a*v-f[2]];
   cones.push(t.reduce((n,v,j)=>n+v*f[8+j],0)/Math.hypot(...t));
  }
  stats.bench={minDot:Math.min(...cones),full:f[11]+.35,samples:cones.length};
  assert(stats.bench.minDot>=stats.bench.full);
 }else assert.equal(changed.length,0);
 const {audit}=await import('./overlap.mjs');
 stats.overlap=(await audit(L,{biome:'city',seed:8,all:true,limit:30000})).counts;
 console.log(JSON.stringify(stats));
}else{
 const report={};
 for(const [key,page] of Object.entries({before,after})){
  assert.equal(page.hash,digest(page.pages+'/city.html'));hold();
  const env={...process.env,ROOT:page.root,GOMAXPROCS:'2'};
  const run=args=>execFileSync(process.execPath,['--import','./chunk/audit/passage-dom.mjs',...args],{cwd:src,env,encoding:'utf8',maxBuffer:12e6});
  const data=report[key]=JSON.parse(run([process.argv[1],'check']).trim().split('\n').at(-1));
  data.hash=page.hash;
  console.log(key,data.slot,data.instances,data.ranges,data.crossings.map(x=>[x.blocked,x.gaps,x.step]),data.overlap,data.bench);
  save(dir+'/'+key+'.json',data);
  if(!process.argv.includes('--solid'))continue;
  env.SOLID_POINTS='[[88.927,6799.418],[60.55,6802.04],[101.42,6840.72],[103.48,6865.63]]';
  env.SOLID_RADIUS='10';
  if(key==='after')env.SOLID_REPLAY_POST=String(report.before.solid.post);
  let logs;
  try{logs=run(['chunk/audit/solid.mjs','city','3000','10','8'])}catch(e){
   if(!e.stdout?.includes('proof '))throw e;logs=e.stdout;
  }
  writeFileSync(dir+'/'+key+'.log',logs);
  data.solid=JSON.parse(logs.split('\n').find(l=>l.startsWith('proof ')).slice(6));
  console.log('solid',key,['H','G','through','sunk','lost','skipped'].map(k=>data.solid[k]));
  save(out+'/island.json',report);
 }
 const a=report.before,b=report.after;
 if(b.solid)for(const k of ['H','G','through','sunk','lost','skipped'])assert(b.solid[k]<=a.solid[k],k);
 for(const k of Object.keys(b.overlap))assert(b.overlap[k]<=(a.overlap[k]??0),k);
 for(const q of b.crossings)assert(q.gaps===0&&q.blocked===0&&q.step<=.012,JSON.stringify(q));
}
