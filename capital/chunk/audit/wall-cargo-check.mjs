// CPU only. From capital: node chunk/audit/wall-cargo-check.mjs [--write]
// Replay the patched native solids function against frozen T-068 eye calls.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {hold,ids,json,read,save} from './idle-city-base.mjs';
import {motionMask,surfaceDistance} from './wall-probe-ranges.mjs';
import {cargoPilot} from './wall-cargo-switch.mjs';
import {verify,root} from './wall-cargo-stage.mjs';
import './passage-dom.mjs';
hold();
const manifest=verify();
assert.deepEqual(manifest,json(root+'/stage.json'));
process.env.ROOT=root+'/capital';
const {load}=await import('./load.mjs'),{submissions}=await import('./park-occlusion.mjs');
const L=await load('wall',8),{world:w,MESH:M,VERT:V,INDEX:I}=L,D=w.data,dynamic=motionMask(w);
const cargo=cargoPilot(w,M,V,I),{state}=cargo;
const report={version:23,page:manifest.page,lensRadius:cargo.limit,appendBytes:cargo.data.byteLength-D.byteLength,views:{}};
const same=(a,b)=>assert.equal(Buffer.compare(Buffer.from(a.buffer,a.byteOffset,a.byteLength),Buffer.from(b.buffer,b.byteOffset,b.byteLength)),0);
same(cargo.data.subarray(0,D.length),D);
assert.equal(report.appendBytes,5760);
for(const [i,id] of cargo.spare.entries())same(cargo.data.subarray(D.length+i*12,D.length+i*12+12),D.subarray(id*12,id*12+12));
const vehicle=w.draws.filter(d=>d.mesh.startsWith('drone-')&&ids.includes(d.mesh.split('-')[1]));
assert.deepEqual(new Set(vehicle.map(d=>d.mesh.split('-')[1])),new Set(ids));
assert(vehicle.every(d=>d.count===1&&d.live===undefined&&d.back===undefined));
report.nodeParked=vehicle.length;

// Independent classification by actual object dimensions. Verify all tarps
// on their carriers and both missile rails. Confirm immobile, rigid flags.
const trucks=cargo.groups.get(M.arms_truck_body).ids.map(id=>12*id);
const target=(mesh,id)=>/^arms_(crate|truck|tarp)_/.test(mesh)||
  /^arms_missile_/.test(mesh)&&D[id*12+4]<1.6;
const cargoIds=new Set();
for(const [mesh,g] of cargo.groups){
  assert(!mesh.botanical);
  const keep=[];
  for(const id of g.ids){
    const i=id*12;
    assert.equal(dynamic[id],0);
    assert(!(D[i+7]&(32|256|1024|4194304))&&![6,8,10].includes(D[i+7]&15));
    if(!target(g.key,id)){keep.push(id);continue}
    cargoIds.add(id);
    if(g.kind==='tarp'||g.kind==='missile'){
      const tarp=g.kind==='tarp',matches=[];
      for(const j of trucks){
        const s=D[j+4]*.25,c=Math.cos(D[j+3]),a=Math.sin(D[j+3]);
        for(const u of tarp?[0]:[-.85,.85]){
          const v=tarp?1.45:1.4;
          const d=Math.hypot(D[j]+s*(u*c+v*a)-D[i],D[j+1]+1.73*s-D[i+1],D[j+2]+s*(v*c-u*a)-D[i+2]);
          if(d<.001&&D[i+3]===D[j+3])matches.push(j);
        }
      }
      assert.equal(matches.length,1);
    }
  }
  assert.deepEqual(g.keep,keep);
}

// Keep the native grouping, branch on the native inView function identity.
// Input records here are the already merged/camera-tested draw list. The
// mocked encoder sees every drawIndexed argument, including zero work.
const engine=read(root+'/capital/src/engine.js');
const body=engine.slice(engine.indexOf('const solids = ('),engine.indexOf('for (const k of redo'));
assert(body.includes('cargoEye.submit')&&body.endsWith('};\n    '));
const replay=new Function('draws','MESH','cam','cargo','eye',`
  const vb={},ib={},inView=()=>true,calls=[],p={setVertexBuffer(){},setIndexBuffer(){},drawIndexed(...args){calls.push(args)}};
  let batches=0,drawn=0;
  ${body}
  solids(p,[],eye?110:60,eye?inView:()=>true);
  return {calls,drawn,batches};
`);
for(const view of ['neon','gate']){
  hold();
  const {calls,reference,C,s}=submissions(L,view,'wall'),distance=surfaceDistance(L,C.eye);
  assert.deepEqual(C.eye,[0,14,view==='neon'?7300:7330]);
  assert.deepEqual([s.fov,s.yaw,s.pitch],[64,0,-14]);
  const ranges=calls.map(c=>({first:c.first,count:c.count,mesh:c.label}));
  const original={calls:calls.map(c=>[c.mesh.count,c.count,c.mesh.first,0,c.first]),drawn:reference.triangles,batches:calls.length};
  const run=(on,eye=true,at=C.eye)=>{state.enabled=on;return replay(ranges,M,{eye:at},cargo,eye)};
  assert.deepEqual(run(false),original);
  assert.equal(state.saved,0);assert.equal(state.maskedCalls,0);
  const hidden=run(true),counts={},before={...state};
  assert.equal(state.invalid,null);
  let min=Infinity,kept=0,changed=0,mixed=0;
  for(const [k,c] of calls.entries()){
    const [n,count,mesh,base,start]=hidden.calls[k],preserved=[];
    assert.equal(mesh,c.mesh.first);assert.equal(base,0);
    for(let j=c.first;j<c.first+c.count;j++){
      if(!target(c.label,j)){preserved.push(j);continue}
      assert(cargoIds.has(j));
      const kind=c.label.split('_')[1],bucket=counts[kind]??={bodies:0,triangles:0};
      if(c.label.endsWith('_body'))bucket.bodies++;
      bucket.triangles+=c.mesh.count/3;
      min=Math.min(min,distance(c.mesh,j));
    }
    if(preserved.length===c.count){assert.deepEqual(hidden.calls[k],original.calls[k]);continue}
    changed++;
    if(!preserved.length){assert.deepEqual(hidden.calls[k],[0,c.count,c.mesh.first,0,c.first]);continue}
    mixed++;
    assert.equal(count,preserved.length);assert.equal(n,c.mesh.count);
    for(const [i,j] of preserved.entries()){
      same(cargo.data.subarray((start+i)*12,(start+i+1)*12),D.subarray(j*12,j*12+12));kept++;
    }
  }
  const saved=Object.values(counts).reduce((n,t)=>n+t.triangles,0);
  assert.equal(hidden.drawn,original.drawn-saved);assert.equal(hidden.batches,original.batches);
  assert.equal(kept,120);assert(min>700);
  assert.deepEqual([state.saved,state.eligible,state.maskedCalls],[saved,saved,changed]);
  assert.deepEqual([saved,changed],view==='neon'?[902424,42]:[795240,39]);
  // Same calls as above, submitted as non-eye work. This is a branch
  // control, not a claim to reproduce a live shadow view or its cost.
  assert.deepEqual(run(true,false),original);assert.deepEqual(state,before);
  assert.deepEqual(run(true,true,[0,14,6400]),original);
  assert(state.invalid);assert.equal(state.saved,0);
  assert.deepEqual(run(false),original);assert.equal(state.invalid,null);
  assert.equal(state.saved,0);assert.equal(state.maskedCalls,0);
  report.views[view]={eye:C.eye,counts,minMetres:min,off:original.drawn,on:hidden.drawn,
    saved,calls:original.batches,changed,mixed,retainedMissileCopies:kept};
}
const d=w.draws.find(o=>o.mesh==='arms_crate_body');
for(const fault of [{live:0},{mover:true}])
  assert.throws(()=>cargoPilot({...w,draws:w.draws.map(row=>row===d?{...row,...fault}:row)},M,V,I),/not fixed/);
const near=D.slice();
near.set([0,14,6600],d.first*12);
assert.throws(()=>cargoPilot({...w,data:near},M,V,I),/unproved lens distance/);
const file=root+'/checks.json';
if(process.argv.includes('--write')){assert(!existsSync(file));save(file,report)}
else if(existsSync(file))assert.deepEqual(report,json(file));
console.log(JSON.stringify(report,null,2));
