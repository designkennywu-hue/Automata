// Seed 8 controls and isolated studies for the B29 review.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {json,save,src,digest,hold} from './idle-city-base.mjs';
import {cameras} from './audit-cameras.mjs';
import {truth} from './truth.mjs';
import './passage-dom.mjs';
const post=process.argv.includes('--post');
const kiln=process.argv[2]==='kiln';
const print=kiln&&process.argv.includes('--print');
const relit=process.argv[2]==='island'&&process.argv.includes('--relit');
const folder=relit?'/tmp/astra-b38':print?'/tmp/astra-b36':kiln?'/tmp/astra-b31':post?'/tmp/astra-b30':'/tmp/astra-b29';
const study=process.argv[2],base='/tmp/astra-b28/linen/capital';
if(post)assert.equal(study,'keeper');
const lab=study==='keeper'?'wall':'city';
const spec=json(folder+'/'+study+(study==='island'?'/latest.json':'/built.json'));
const old=relit?json('/tmp/astra-b29/island/latest.json').root:print?json('/tmp/astra-b31/kiln/built.json').root:kiln?json('/tmp/astra-b30/lamps/built.json').root:post?json('/tmp/astra-b29/keeper/built.json').root:study==='keeper'?json('/tmp/astra-b28/blocks/built.json').root:base;
const survey=json('/tmp/astra-b29/paper/survey.json'),hash=data=>createHash('sha256').update(data).digest('hex');
hold();
if(process.argv[3]==='measure'){
 const {load}=await import('./load.mjs'),L=await load(lab,8),w=L.world;
 // ui.js moves park stops into a separate selector before play.mjs indexes the buttons.
 const parks=new Set(w.parkStops?.map(([k])=>k));
 const buttons=Object.entries(cameras(w,lab)).filter(([k,m])=>!m.indoor&&!parks.has(k)).map(([k])=>k);
 const r={instances:w.copies,ranges:w.draws.length,lights:w.lights.length/12,buttons:buttons.length,slot:buttons.indexOf('paperStart')};
 if(kiln){
  assert.equal(r.slot,239);
  assert.deepEqual(w.paperStreet.trees,[102101,102207,102102,102103,102104,102105,102106,102152,102153]);
  const skip=new Set([14862,14863,14864,14868,14869,26800,103514]);
  for(const [a,b] of [[26804,26836],[103525,103542],[103547,103551],[105573,105578],[106512,106532]])
   for(let i=a;i<=b;i++)skip.add(i);
  if(print){
   skip.clear();
   for(const i of [14868,14869,26804,105566,105567,105568,105569,105573,105574,105575,105576,105577,105578])skip.add(i);
   if(w.rook){
    assert.deepEqual([...w.rook.records].sort(),[...skip].sort());
    const {start,aspect}=w.rook;assert.equal(aspect.length,12);
    const solids=w.solids.filter(q=>q[0]==='box'&&q[1]>143&&q[1]<169);
    for(const i of skip){
     const row=w.data.subarray(i*12,i*12+12);
     assert.equal(row[7],71);assert(row[4]>row[6]);
     const k=row[11]-start/16;
     assert(Math.abs(aspect[k]-row[4]/row[5])<.002,'Aspect '+i);
     if(i!==26804)assert.equal(solids.filter(q=>q.slice(1,8).every((v,j)=>Math.abs(v-row[j])<.001)).length,1,'Contact '+i);
    }
    r.atlas={start,aspect,addedBytes:[0,1,2,3,4].reduce((v,j)=>v+(1024>>j)*(192>>j),0)};
   }
  }
  const D=w.data.slice();
  for(const i of skip)D.fill(0,i*12,i*12+12);
  r.untouched=hash(D);
  r.oldBank=hash(w.lights.subarray(0,218*12));
  const areas=w.draws.filter(d=>d.first<=106532&&d.first+d.count>106511);
  r.stock=areas.map(d=>[d.first,d.count,d.mesh]);
  r.stockTriangles=areas.reduce((t,d)=>t+(Math.min(106533,d.first+d.count)-Math.max(106512,d.first))*L.MESH[d.mesh].count/3,0);
  r.contacts=w.solids.length;
  r.drawOrder=hash(w.draws.map(d=>[d.first,d.count]).flatMap(([i,n])=>Array.from({length:n},(_,k)=>i+k)).join(','));
  r.writes=[];
  const eye=[157.095,11.82,6808.726];
  for(const sky of [1.75,1.75,1.45,.55,.55,1.75]){
   w.air({sky});
   const changes=[];
   w.lamps(eye,(idx,data)=>{if(idx===218*48){changes.push(data.byteLength);if(sky===.55)r.night=Array.from(data)}
    else assert(idx+data.byteLength<=218*48)});
   r.writes.push(changes);
  }
 }else if(study==='paper'){
  const D=w.data.slice();
  for(const q of [...survey.rows,...survey.fringe])if(w.paperStreet?.trees.includes(q.i)){
   const actual=w.draws.find(d=>d.first<=q.i&&q.i<d.first+d.count&&d.mesh==='leaf');
   assert(actual);
   const data=Array.from(D.slice(q.i*12,q.i*12+12));
   for(const k of [0,1,2,3,7,11])assert.equal(data[k],q.row[k]);
   if(q.mesh==='pine')assert(data[5]*.2974>2.5);
   D.set(q.row,q.i*12);
  }
  assert.equal(hash(D),survey.hash,'unrelated row or reorder');
  r.pilot=w.paperStreet;
  const anchor=survey.rows[1],m=w.draws.find(d=>d.first<=anchor.i&&anchor.i<d.first+d.count);
  r.mesh=m.mesh;
  if(w.paperStreet){
   assert.equal(m.mesh,'leaf');
   assert.equal(m.first,anchor.i);assert.equal(m.count,1);
   assert.equal(w.data[12*anchor.i+5],Math.fround(8.82));
   assert.equal(w.lights.length/12,survey.lights+3);
   assert.deepEqual(buttons.slice(0,-1),json(src+'/chunk/shots/city/B28/new/starts.json').buttons);
  }
 }else if(study==='island'){
  assert.equal(hash(w.data.subarray(0,survey.instances*12)),survey.hash);
  r.stall=w.printStall;
  if(r.stall){
   const fresh=relit&&process.env.ROOT===spec.root;
   assert.equal(w.copies,survey.instances+(fresh?27:20));
   assert.equal(r.stall.count,fresh?27:20);
   if(relit){
    r.oldLights=hash(w.lights.subarray(0,218*12));
    r.drawOrder=hash(JSON.stringify(w.draws.slice(0,-1)));
    assert.equal(w.lights.length,224*12);
    r.changes=[];r.original=w.lights[218*12+4];
    for(const sky of [1.75,1.75,1.45,.55,.55,1.75]){
     const span=[];
     w.air({sky});w.lamps([64,11.72,6843.7],(offset,data)=>{
      if(offset===218*48){span.push([data.byteLength,data[4]]);if(sky===.55)r.night=Array.from(data)}
      else assert(offset+data.byteLength<=218*48);
     });
     r.changes.push(span);
    }
    if(fresh){
     assert.equal(r.original,0);
     assert.deepEqual(r.changes,[[],[],[[288,8.5]],[[288,34]],[],[[288,0]]]);
     assert(r.night.every(Number.isFinite));
    }
   }
   const {x,y,z}=r.stall;
   r.support=L.W.floor(x,z,10.65);assert(Math.abs(r.support-10.3)<.05);
  }
 }else{
  const V=truth(L),eye=[155.94,12.42,5311.5];
  const probe=(x,y,z)=>{
   const d=[x-eye[0],y-eye[1],z-eye[2]],len=Math.hypot(...d);
   const hit=V.ray(eye,d.map(p=>p/len),len-.003);
   return hit?{id:hit.b.i,point:hit.p,mesh:hit.b.name}:null;
  };
  const clear=(x,a,b,z,Z)=>{
   let n=0,total=0;
   for(let i=0;i<17;i++)for(let j=0;j<17;j++){
    if(!probe(x,a+(b-a)*i/16,z+(Z-z)*j/16))n++;
    total++;
   }
   return [n,total];
  };
  r.port=clear(154,12.25,13.13,5315.55,5316.48);
  r.window=clear(154,11.70,14.25,5313.55,5316.48);
  r.desk=probe(154.61,11.595,5315.70);
 }
 for(const k of ['overlap','repeat','streets']){
  const {audit}=await import('./'+k+'.mjs');
  const a=await audit(L,{biome:lab,seed:8,all:true,limit:30000});r[k]=a.counts;
 }
 console.log(JSON.stringify(r));
}else{
 const report={};
 for(const [key,root] of [['before',old],['after',spec.root]]){
  hold();
  const env={...process.env,ROOT:root,GOMAXPROCS:'2'};
  const run=args=>execFileSync(process.execPath,['--import','./chunk/audit/passage-dom.mjs',...args],{env,cwd:src,encoding:'utf8',maxBuffer:12e6});
  const res=report[key]=JSON.parse(run([process.argv[1],study,'measure',...(relit?['--relit']:[]),...(print?['--print']:[]),...(post?['--post']:[])]));
  res.page=digest(root+'/../pages/city.html');
  assert.equal(res.page,key==='before'?spec.control:(spec.hash||spec.pageHash));
  console.log(key,res.instances,res.ranges,res.lights,res.slot,res.window,res.port,res.desk);
  const points=kiln?[[157.236,6801.105],[154,6800.6],[149.7,6801.6],[149.8,6811],[183.78,6808.1]]:study==='keeper'?[[155.94,5311.5],[154.61,5315.7],[149,5311.7],[157.7,5311.7]]:study==='island'?[[60.41,6807.64],[61.3,6797.2]]:survey.rows.map(q=>[q.x,q.z]);
  env.SOLID_POINTS=JSON.stringify(points);env.SOLID_RADIUS=kiln?'5':study==='paper'?'9':'13';
  if(key==='after')env.SOLID_REPLAY_POST=String(report.before.solid.post);
  let logs;
  try{logs=run(['chunk/audit/solid.mjs',lab,'3000','10','8'])}catch(e){
   if(!e.stdout?.includes('proof '))throw e;logs=e.stdout;
  }
  writeFileSync(folder+'/'+study+'/'+key+'.log',logs);
  res.solid=JSON.parse(logs.split('\n').find(line=>line.startsWith('proof ')).slice(6));
  console.log('solid',key,...['H','G','through','sunk','lost','moved','skipped'].map(k=>[k,res.solid[k]]));
 }
 save(src+'/chunk/shots/'+lab+(relit?'/B38/':print?'/B36/':kiln?'/B31/':post?'/B30/':'/B29/')+study+'.json',report);
 if(kiln){
  const a=report.before,b=report.after;
  for(const field of ['untouched','oldBank','instances','contacts','slot','drawOrder'])assert.equal(b[field],a[field],field);
  if(print){
   for(const field of ['lights','ranges','stockTriangles','writes','buttons','stock','overlap','repeat','streets'])assert.deepEqual(b[field],a[field],field);
   for(const i of [0,1,3,5,6])assert.deepEqual(b.night.slice(i*12,i*12+12),a.night.slice(i*12,i*12+12));
   for(const k of ['H','G','through','sunk','lost'])assert.equal(b.solid[k],a.solid[k],k);
   assert.equal(b.atlas.addedBytes,261888);
   console.log('Print contacts, stock, old light bank, unchanged scans and diagram offsets checked.');
  }else{
  assert(b.stockTriangles<a.stockTriangles);
  assert.equal(b.ranges-a.ranges,3);
  assert.deepEqual(b.writes,[[],[],[336],[336],[],[336]]);
  assert.deepEqual(a.night.slice(36,60),b.night.slice(36,60));
  assert.deepEqual(a.night.slice(12,15),b.night.slice(12,15));
  console.log('Static stock',a.stockTriangles,b.stockTriangles,'matched contact count, draw indices and existing counter lamps');
  }
 }
 if(post){
  assert(report.before.desk,'Control did not recover the jamb');
  assert.equal(report.after.desk,null,'Desk centre obscured');
  assert.equal(report.after.ranges-report.before.ranges,2);
  assert.equal(report.after.lights-report.before.lights,2);
 }
 for(const k of ['overlap','repeat','streets'])assert.deepEqual(report.after[k],report.before[k],k);
 const a=report.before.solid,b=report.after.solid;
 for(const k of ['H','through','sunk','lost','skipped'])assert(b[k]<=a[k],k);
 // A hit can redirect the next ray. Reproduce both streams on both pages
 // before attributing a count change to the island or its surroundings.
 if(relit){
  for(const k of ['oldLights','drawOrder','ranges','lights','buttons'])assert.equal(report.before[k],report.after[k],k);
  for(const side of [a,b]){assert.equal(side.n,3000);assert.equal(side.ran,10)}
  assert.equal(report.after.instances-report.before.instances,7);
  assert(b.G<=a.G,'Changed ghost count');
 }else if(study==='island' && a.hash!==b.hash){
  execFileSync(process.execPath,[src+'/chunk/audit/island-replay.mjs'],{cwd:src,stdio:'inherit'});
 }else assert(b.G<=a.G,'G');
}
