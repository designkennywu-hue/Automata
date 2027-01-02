// Logic-only rehearsal. No images or GPU stats. Native transforms & pilot,
// mocked button dispatch and WebGPU encoder; values must not be reported.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {dir,src,control,trial as trialSite,ids,hold,read,save,angles,ledger} from './idle-city-base.mjs';
import {cityHook,validateAngle} from './idle-city-live.mjs';
import {parkedFleet} from './idle-fleet-ranges.mjs';
const trial=!process.argv.includes('--control'),site=trial?trialSite:control,reference=ledger();
hold();process.env.ROOT=site+'/capital';process.env.TMPDIR=dir;
const moduleAt=site+'/inventory.mjs';
const loader=read(src+'/chunk/audit/load.mjs')
  .replace("from '../../src/chunk/future-look.js'","from '"+site+"/capital/src/chunk/future-look.js'")
  .replace("const here = join(dirname(fileURLToPath(import.meta.url)), '../..')","const here = "+JSON.stringify(site+'/capital'))
  .replace('export { canopyMesh }', "export { createFleet,FLEET } from './fleet.js'; export { PARTS,MODEL } from './models.js'; export { drawRanges } from './draw-ranges.js'; export { canopyMesh }");
writeFileSync(moduleAt,loader);
await import(src+'/chunk/audit/passage-dom.mjs');
Object.assign(navigator,{getGamepads:()=>[]});
globalThis.window=globalThis;
const {load}=await import(moduleAt);
const {world:w,W,MESH,MODEL,PARTS,VERT,INDEX,createFleet,FLEET,drawRanges,dropSpot}=await load('city',8);
const draws=drawRanges(w,MESH,VERT,INDEX,true),models=draws.filter(d=>d.mesh.startsWith('drone-'));

const T=globalThis.__idleFleet=trial?parkedFleet(w,draws,PARTS,MESH,ids):undefined;
const shots=w.shotsExtra;
for(const k of angles)assert.deepEqual(shots[k],reference.results[k].pose);
assert.equal(w.passageTrial?.start,reference.start+models.length-reference.parts,'Manifest rebase');
const owned=models.filter(d=>ids.includes(d.mesh.split('-')[1]));
assert.equal(models.length-owned.length,reference.parts-reference.owned);
const totals=rows=>({calls:2*rows.length,triangles:2*rows.reduce((sum,d)=>sum+MESH[d.mesh].count/3,0)});
const expected={parkedSavings:totals(owned),scoutSavingsEstimate:totals(owned.filter(d=>!d.mesh.startsWith('drone-scout-')))};
globalThis.GPUCommandEncoder=class {
  beginRenderPass(desc){return new GPURenderPassEncoder(desc)}
  resolveQuerySet(q,a,b,d){d.buf.set(q.data)}
  copyBufferToBuffer(d,i,r){r.buf.set(d.buf)}
  finish(){}
};
globalThis.GPURenderPassEncoder=class {
  constructor(desc){this.desc=desc;this.q=-1}
  drawIndexed(n,m){if(n&&m&&this.q>=0)this.desc.occlusionQuerySet.data[this.q]=1n}
  beginOcclusionQuery(i){this.q=i}
  endOcclusionQuery(){this.q=-1}
  end(){}
};
globalThis.GPUBufferUsage={};globalThis.GPUMapMode={};
const dev={createQuerySet(){return {data:new BigUint64Array(2),destroy(){}}},createBuffer(){return {buf:new BigUint64Array(2),mapAsync(){},getMappedRange(){return this.buf.buffer},destroy(){}}},createCommandEncoder(){return new GPUCommandEncoder()},queue:{submit(){}}};
const keys=new Set(),me={on:false};let pilot=null,s=null,cam=null,clock=0,previous=0;
const E={
  dev,errs:[],inner:[1920,1080],cut(){},size(){},idle(){},move(i,r){T?.write(i,r.length)},
  moveMany(i,a){T?.write(i,a.length)},skin(v,i,at,parts){T?.skin(parts)},reskin(){},
  draw(c,t){
    T?.begin(me.on?pilot.kind:undefined);
    const enc=dev.createCommandEncoder(),fresh=Math.abs(previous-c.focus[0])>1;
    previous=c.focus[0];E.tris=0;E.batches=0;
    for(const count of fresh?[0,0,2,3,1]:[0,3,1]){
      const p=enc.beginRenderPass({colorAttachments:Array(count),depthStencilAttachment:count!==1});
      // One static triangle keeps the mock cascades observable after
      // leaving pilot mode, when all model rows have live = 0.
      if(count!==1){p.drawIndexed(3,1,0,0,0);E.tris++;E.batches++}
      for(const d of models){
        if(T?.skip(d))continue;
        const n=d.live??(count!==1||E.fx?d.count:0),m=MESH[d.mesh];
        if(!n)continue;
        p.drawIndexed(m.count,n,m.first,0,d.first);
        if(count!==1){E.tris+=m.count/3*n;E.batches++}
      }
      p.end();
    }
  }
};
function go(k){
  walk(false);s=shots[k];assert.equal(s.dist,0);
  const a=s.yaw*Math.PI/180,b=s.pitch*Math.PI/180;
  cam={eye:[s.x,s.y,s.z],focus:[s.x,s.y,s.z],fwd:[-Math.sin(a)*Math.cos(b),-Math.sin(b),-Math.cos(a)*Math.cos(b)],fov:s.fov*Math.PI/180};
  return true;
}
function walk(on){
 if(on===me.on)return;
 me.on=on;keys.clear();
 if(!on)return pilot.stop();
 pilot??=createFleet({world:w,W,E,keys,canvas:{}});
 me.home=dropSpot({W,land:W.ground,cam:s,eye:cam.eye});
 pilot.start(me.home.p,me.home.yaw);
}
const cap=globalThis.__cap={me,go,walk,E,world:w,get pilot(){return pilot},lens(){return me.on?pilot.lens(clock):cam}};
globalThis.__BIOME__='city';
const dummyAudio=new Proxy(function(){return dummyAudio},{get:(_,k)=>k==='sampleRate'?44100:k==='length'||k==='currentTime'?0:dummyAudio});
globalThis.AudioContext=class {constructor(){return dummyAudio}};
globalThis.KeyboardEvent=class {constructor(type,{code}){this.type=type;this.code=code}};
const body={dispatchEvent({type,code}){
 if(type==='keydown'){keys.add(code);pilot?.press(code)}else keys.delete(code);
}};
document.querySelector=q=>{
 const k=q.split('"')[1];
 if(!ids.includes(k))return;
 return {click(){if(!me.on)walk(true);pilot.pick(k)},getAttribute(){return String(me.on&&pilot.kind===k)}};
};
document.body=body;
globalThis.requestAnimationFrame=callback=>{
  clock+=1/48;
  document.body=null;
  if(me.on)pilot.advance(1/48,clock);
  E.draw(cap.lens(),clock);
  document.body=body;
  callback();
};
const start=(new Function('return '+cityHook()))()(trial);
const results={mode:start.mode,warning:'Offline only. Native pilot, mock model paint, input, render and depth. No GPU evidence.',models:models.length,owned:owned.length,visits:[],switches:[]};
async function visit(phase){
  for(const k of angles){
    const r=await __idleCheck[phase==='scout'?'at':'parked'](k);
    validateAngle(r,phase,{...expected,pose:shots[k]},trial);
    results.visits.push({phase,k,cold:r.eligibleRows,home:r.home,gain:r.altitudeGain});
  }
}
try{
 await visit('parked');await visit('scout');
 for(const k of ids){
    const row=await __idleCheck.switchTo(k);
    assert(row.accepted.eye&&row.accepted.near,'No simulated body '+k);
    results.switches.push({kind:k,cold:row.eligibleRows,xyz:row.xyz,props:row.loose?.length});
    if(k==='scout'){
      const hit=await __idleCheck.impact();
      results.gone=hit.damage.gone;results.scraps=hit.damage.scraps.length;
      await __idleCheck.repair();
    }
 }
 results.retired=(await __idleCheck.complete()).allRetired;assert.equal(results.retired,12);
 await visit('retired');
}finally{__idleCheck.restore(false)}
save(dir+'/cpu-'+start.mode+'.json',results);
console.log(JSON.stringify(results));
