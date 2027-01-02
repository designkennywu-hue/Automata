// Isolate the query book-keeping from GPU timings. These mock passes test
// wiring only. They cannot determine visibility on the real Wall.
import assert from 'node:assert/strict';
import {installSurvey,paths} from './skin-sweep.mjs';
import {approach} from './stack-sweep.mjs';
let injectHit=false;
const cap={goal:{},cam:{},lens:()=>({eye:[cap.cam.x,cap.cam.y,cap.cam.z]})};
const skin={frames:[],coreCount:973};
class Pass{
 constructor(q){this.q=q}
 beginOcclusionQuery(i){assert.equal(this.i,undefined);this.i=i;this.q.data[i]=0n}
 endOcclusionQuery(){assert.notEqual(this.i,undefined);delete this.i}
 drawIndexed(a,b,c,d,e){
   if(!this.q)return;
   if(this.i%2===0||injectHit)this.q.data[this.i]=1n;
   if(this.i%2)assert.deepEqual([a,b,c,d,e],[33,4,210,0,123]);
 }
 end(){assert.equal(this.i,undefined)}
}
class Encoder{
 beginRenderPass(d){return new Pass(d.occlusionQuerySet)}
 resolveQuerySet(q,a,n,d){assert.equal(n,q.count);d.data.set(q.data)}
 copyBufferToBuffer(d,a,r){r.data.set(d.data)}
 finish(){return this}
}
const dev={
 createCommandEncoder:()=>new Encoder(),
 createQuerySet:({count})=>({count,data:new BigUint64Array(count),destroy(){}}),
 createBuffer:({size})=>({data:new BigUint64Array(size/8),mapAsync(){},getMappedRange(){return this.data.buffer},destroy(){}}),
 queue:{submit(){}}
};
cap.E={dev,size(){},draw(lens){
 const enc=dev.createCommandEncoder();
 for(const n of [0,2,3,1]){
  const pass=enc.beginRenderPass({colorAttachments:Array(n),depthStencilAttachment:{}});
  if(n===3){
    skin.frames.push({eye:lens.eye,skipped:1,enabled:true,triangles:44,ms:1});
    skin.replay?.push(33,4,210,0,123);
    if(window.__farRails){
     const far=lens.eye[2]>132;
     Object.assign(window.__farRails,{active:true,eye:lens.eye,copies:+far,saved:far?236:0});
     if(far)window.__farRails.replay?.push(33,4,210,0,123);
    }
  }
  pass.drawIndexed(3,2,0,0,42);pass.end();
 }
 this.batches=4;this.tris=8;
}};
const end=Pass.prototype.end,begin=Encoder.prototype.beginRenderPass,draw=cap.E.draw;
Object.assign(globalThis,{window:{__cap:cap,__skinTrial:skin},GPUCommandEncoder:Encoder,GPURenderPassEncoder:Pass,
 GPUBufferUsage:{COPY_DST:1,COPY_SRC:2,QUERY_RESOLVE:4,MAP_READ:8},GPUMapMode:{READ:1}});
assert.throws(()=>installSurvey(false));
assert(installSurvey(true));
const run=window.__sweep;
for(const poses of paths()){
 run.arm(poses.length);
 const done=run.start(poses);
 for(let i=0;i<poses.length;i++){
   injectHit=i===24;
   cap.E.draw({},0);
 }
 assert.equal((await done).length,poses.length);
 const r=await run.resolve();
 assert.deepEqual(r,{frames:poses.length,total:poses.length,empty:[],visible:[24]});
 assert.equal(Pass.prototype.end,end);assert.equal(Encoder.prototype.beginRenderPass,begin);
}
// A pilot move must not overwrite either the pilot lens or the free camera.
const pose={...cap.cam};
cap.me={on:true};cap.pilot={kind:'scout',d:{x:1,y:2,z:3}};
injectHit=false;
run.arm(2);
const direct=run.start([{s:0,pilot:'scout'},{s:1,pilot:'scout'}]);
for(let i=0;i<2;i++)cap.E.draw({eye:[9,8,7],fwd:[1,0,0]},i);
const rows=await direct;
assert.deepEqual(rows[1].slice(6),[1,1,2,3,9,8,7,1,0,0]);
assert.deepEqual(cap.cam,pose);
assert.deepEqual(await run.resolve(),{frames:2,total:2,empty:[],visible:[]});
run.restore();assert.equal(cap.E.draw,draw);
window.__farRails={rangeCount:1};
assert(installSurvey(true,true));
const railRun=window.__sweep;
for(const mood of ['day','night']){
 const poses=approach({set:[{x:0,y:0,z:150,dist:0}],f:{at:[0,0,0]}},mood);
 assert.equal(poses.length,301);
 railRun.arm(poses.length);
 const record=railRun.start(poses);
 for(let i=0;i<poses.length;i++){
  injectHit=i===24;
  cap.E.draw({},0);
 }
 const stamps=await record;
 assert.equal(stamps[131][4],236);
 assert.equal(stamps[132][4],0);
 assert.deepEqual(await railRun.resolve(),{frames:301,total:132,empty:[],visible:[24]});
}
railRun.restore();assert.equal(cap.E.draw,draw);
console.log('Mock passes · each injected visible panel detected at frame 24. Query hooks restored.');
