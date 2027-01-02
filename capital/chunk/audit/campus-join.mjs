// T-038. From capital: node chunk/audit/campus-join.mjs --pages
// --verify reopens staged sources only. Include --b12 to reproduce the
// earlier foliage with the same controls in join12 and play12.
import assert from 'node:assert/strict';
import {mkdirSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {out as prior,src,old,atlas,json,data,write,combine,stage,at,local} from './campus-join-model.mjs';
import {ranges,passages,testRoutes} from './campus-east-check.mjs';
import {measure} from './campus-west-check.mjs';
import {landingCheck} from './campus-east-home.mjs';
import {courtPaths} from './court-paths.mjs';
import {truth} from './truth.mjs';
import {distance,pairs,segment} from './campus-west-mesh.mjs';

const flag=k=>process.argv.includes('--'+k),pages=flag('pages'),verify=flag('verify'),rev=flag('b12')?12:13;
const restored=flag('b14'),out=restored?'/tmp/astra-b14':prior;
assert(!restored||verify&&rev===13,'B14 checks reuse frozen pages and never rebuild B13');
assert(!(pages&&verify));
const arcade=flag('arcade'),label=rev===12?'12':'',name=arcade?'arcade':restored?'control':'join'+label,dest=join(out,name);
if(arcade)assert(rev===13&&verify);
mkdirSync(dest,{recursive:true});process.env.TMPDIR=out;
const {spec:merged,court,report}=await combine(rev);
if(restored){
  const {restore}=await import('./court-material-repair.mjs');
  const pre=json(join(prior,'control/capital/src/chunk/campus-mass.json'));
  for(const [k,v] of Object.entries(merged.views))assert.deepEqual(pre.views[k],v);
  merged.views=pre.views;
  assert.deepEqual(pre,merged);
  report.materials=restore(merged);
  assert.deepEqual(merged,json(join(out,'control/capital/src/chunk/campus-mass.json')));
}
const spec=arcade?json(join(dest,'capital/src/chunk/campus-mass.json')):merged;
if(arcade){
  const control=json(join(out,'control/capital/src/chunk/campus-mass.json'));
  assert.deepEqual(control.views,spec.views);assert.deepEqual(spec.lights.slice(0,merged.lights.length),merged.lights);
  assert.deepEqual(spec.draws.slice(0,merged.draws.length),merged.draws);
  assert(merged.data.every((q,i)=>i%12===11||spec.data[i]===q));
  report.kit=json(join(dest,'kit.json')).kit;report.lights=spec.lights.length/12;
}
const file=join(dest,verify?'verify.json':'checks.json');
report.views=spec.views;
report.play={poster:old.play.poster};
report.lamps=spec.lights;
if(restored){
  report.bytes=statSync(join(dest,'city.html')).size;
  if(!arcade)stage(dest,court,spec,true);
}
if(!arcade&&!restored)for(const [k,q] of [[name,spec],['play'+label,{...spec,views:{...spec.views,poster:old.play.poster}}]]){
  const folder=join(out,k),root=stage(folder,court,q,verify);
  const rec=k===name?report:report.play;
  if(pages){
    execFileSync(process.execPath,['chunk/build.mjs','city',folder],{cwd:root,stdio:'inherit'});
    execFileSync(process.execPath,[join(src,'chunk/audit/check-study.mjs'),folder,'court'],{cwd:root,stdio:'inherit'});
  }
  if(pages||verify)rec.bytes=statSync(join(folder,'city.html')).size;
}
if(flag('prepare'))process.exit();

process.env.ROOT=join(dest,'capital');
const {load}=await import('./load.mjs?join='+rev),snap=await load('city',8);
const {roundTrip}=await import('./civic-routes.mjs');
const {world:w,W}=snap,geo=truth(snap);
assert.deepEqual(w.lights,new Float32Array(spec.lights));assert(!w.lamps&&w.pillars.length===12);
assert(w.lights.every(Number.isFinite)&&w.lights.length>0&&w.lights.length%12===0);
for(let i=0;i<w.lights.length;i+=12)assert(w.lights[i+3]>0&&w.lights[i+4]>0);
assert(w.data.slice(-spec.data.length).every((x,i)=>x===Math.fround(spec.data[i])));
Object.assign(report,ranges(snap,spec,atlas));
const cam=old.play.poster,spawn=snap.dropSpot({W,land:()=>10,cam,eye:[cam.x,cam.y,cam.z]});
assert.deepEqual(spawn,old.play.spawn);report.play.spawn=spawn;
for(let i=0;i<160;i++){
  const x=spawn.p[0]-Math.sin(spawn.yaw)*i*.5,z=spawn.p[2]-Math.cos(spawn.yaw)*i*.5;
  assert(Math.abs(W.floor(x,z,10.3)-10)<.001&&!W.solid(x,z,10.06,13.5));
}
const frame={at,local,y:10},routes=courtPaths(),street={};
for(const [k,path] of Object.entries(routes)){
  try{street[k]=roundTrip(snap,frame,path,['bridge','dye','drying'].includes(k)?17.2:10);}
  catch(err){street[k]={failure:err.message};console.log(k,err.message);}
}
const floor={clearance:0,roof:0,measured:0,worst:0,blocked:[]};
for(const [a,b] of pairs(routes.through)){
  const f=segment(a,b),n=Math.ceil(f.d*4);
  for(let k=0;k<=n;k++)for(const off of [-1.8,0,1.8]){
    const p=f.at(k*f.d/n,off),[x,z]=at(...p);
    if(W.solid(x,z,10.07,12.85)||geo.ray([x,10.07,z],[0,1,0],2.78))floor.blocked.push(p);
    floor.clearance++;
    if(off===0){
      const y=W.floor(x,z,10,.05),r=geo.ray([x,10.05,z],[0,-1,0],.08);
      if(!r||y<9.999||y>10.011||Math.abs(y-r.p[1])>.011)floor.blocked.push({x,z,y,surface:r?.p[1]});
      if(r)floor.worst=Math.max(floor.worst,Math.abs(y-r.p[1]));
      floor.measured++;
    }
  }
}
for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){
  const [x,z]=at(.15+.2*i,92.7+.2*j);
  if(Math.abs(W.floor(x,z,17.24)-17.2)>.025||W.solid(x,z,17.26,21.4))floor.blocked.push([x,z]);
  floor.roof++;
}
Object.assign(report,{street,floor});write(file,report);
console.log('Court',floor.clearance,floor.roof,floor.measured,floor.blocked.length,floor.blocked.slice(0,3));
const west=json('/tmp/astra-b10/campus/checks.json'),density=data('research/campus-density.json');
const westCheck=measure(snap,density.blocks.slice(0,3),west.shops,p=>at(...p),west.paths,spec.views);
report.west={counts:westCheck.counts,blocked:westCheck.blocked};console.log('West',report.west.blocked.length,report.west.blocked.slice(0,3));
assert.deepEqual(landingCheck(snap),old.home.circles);
const east=Object.fromEntries(Object.keys(old.measured.samples).map(k=>[k,old.paths[k]]));
report.measured=passages(snap,east,spec.views);
report.trips=await testRoutes(snap,old.paths);
if(arcade){
  report.connector=await testRoutes(snap,report.kit.routes);
  report.illumination=report.kit.lamps.map(q=>{
    const p=[q.x,10+q.y,q.z],hit=geo.ray(p,[0,-1,0],q.r);
    return {...q,path:hit?.t??null,above:geo.ray(p,[0,1,0],.2)?.t??null};
  });
  console.log('Connector',report.connector,'light checks',report.illumination.filter(t=>!t.path||!t.above||t.path<.06));
}
write(file,report);
console.log('Joined',report.draws,report.tris,'street',Object.keys(street).length,'campus',Object.keys(report.trips).length);
assert(Object.values(report.corrections).every(d=>d<.025));
assert(Object.values(street).every(t=>!t.failure));
assert(!floor.blocked.length&&!report.measured.faults.length);
assert.deepEqual(report.measured.samples,old.measured.samples);
assert(report.measured.yard.every(t=>t.clear)&&report.measured.bridge.every(h=>Math.abs(h-6.4)<.002));
assert(Object.values(report.trips).every(t=>!t.failure));
for(const [k,t] of Object.entries(report.trips)){
  const q=old.trips[k];
  assert(Math.abs(t.turnHeight-q.turnHeight)<.011&&Math.abs(t.rise-q.rise)<.011&&Math.abs(t.metres-q.metres)<.001,k);
}
assert.deepEqual(report.west,old.west);
if(arcade)assert(Object.values(report.connector).every(t=>!t.failure));
