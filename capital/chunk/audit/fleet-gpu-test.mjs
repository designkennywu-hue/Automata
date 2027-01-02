// Tests only. Synthetic GPU and callback rates are never benchmark data.
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {ids,hold,read} from './idle-city-base.mjs';
import {sampleFleet} from './fleet-gpu-sample.mjs';
import {gpuTime,summarizeFleet} from './fleet-gpu-stats.mjs';
import {stampEngine,stampGlass} from './fleet-gpu-stage.mjs';
hold();
const root='/tmp/astra-b22/idle/city/capital/src/',original=read(root+'engine.js'),s=stampEngine(original);
assert.throws(()=>stampEngine(s));assert.throws(()=>stampGlass(stampGlass(read(root+'chunk/shop-glass.js'))));
for(const marker of ['.drawIndexed(','.draw(','beginRenderPass(','beginComputePass(','dev.queue.submit('])
 assert.equal(s.split(marker).length,original.split(marker).length);
assert(s.includes('!sample?.fleet23')&&s.includes('fleet23(enc,qs,qb,marks,cam)'));
const cover=gpuTime(['shade1','solids','down','up'],[0,4e6,3e6,6e6,7e6,9e6,8e6,10e6]);
assert.deepEqual([cover.shadow,cover.eye,cover.shared,cover.idle,cover.screen,cover.total],[3,2,1,1,3,10]);
assert.throws(()=>gpuTime(['solids'],[0,-1]));assert.throws(()=>gpuTime(['x'],[0,1]));

async function simulate(view,cargo,gpu){
 const biome=view==='drumCourt-day'?'city':'wall',frames={};
 const draws=Array.from({length:680},(_,i)=>({first:i,mesh:'drone-'+(i<39?'scout':'taxi')+'-'+i,
    count:1,...(cargo?{}:{live:0,back:0})}));
 let time=1,queued=0,resolve=0,copies=0,step=0,thrust=false;
 const mask=cargo?{enabled:false,invalid:null,saved:0,maskedCalls:0}:null;
 const pilot={kind:'scout',d:{x:0,y:0,z:0}},me={on:false},device={createBuffer({size}){
   const storage=new ArrayBuffer(size);
   return {mapAsync(){},unmap(){},getMappedRange(){return storage},destroy(){}};
 }};
 const E={dev:device,fleetProbe:23,hasTimestamps:gpu,errs:[],idle(){},size(){}};
 const cap={E,me,pilot,world:{draws},go:()=>true,walk(on){me.on=on;me.home.p=[0,0,0];pilot.d.y=0}};
 cap.me.home={p:[0,0,0]};
 const window={__BIOME__:biome,__cap:cap,__cargoTrial:mask,requestAnimationFrame(cb){queued++;cb(time)}};
 const document={body:{dispatchEvent({type}){thrust=type==='keydown'}},querySelector(){return {click(){cap.walk(true)}}}};
 const next=()=>{
   if(me.on&&thrust)pilot.d.y+=.04;
   const cam={eye:[0,pilot.d.y,0]},observer=E.frameSample,on=cargo?mask.enabled:draws.at(-1).live===0;
   if(cargo){
     mask.saved=on?(view==='neon'?902424:795240):0;mask.maskedCalls=on?26:0;
   }
   const marks=['shade1',...(step++%8===1?['shade2','bounce','gather']:[]),'solids','velocity','gaps','gapsoft','mist',
     'light',...(biome==='city'?['glass']:[]),'lens','temporal',...(me.on?['rush']:[]),'down','down','up','film'];
   const enc={
     resolveQuerySet(_,i,n,dst,at){resolve++;assert.equal(n,marks.length*2);assert.equal(i+at,0)},
     copyBufferToBuffer(_,i,dst,off,len){
       assert(!i&&len===marks.length*16&&off===copies++*768);
       const v=new BigUint64Array(dst.getMappedRange(),off,len/8);
       for(let j=0;j<v.length;j++)v[j]=BigInt(30000000+(on?380000:420000)*j);
     }};
   observer.fleet23(enc,{},null,marks,cam);
   time+=2;observer.submit(time,10000000-(cargo?mask.saved:on?1742598:0),5000-(on&&!cargo?1360:0),1920,1080);
 };
 const context={window,document,GPUBufferUsage:{},GPUMapMode:{},performance:{now(){time+=.1;return time}},
   KeyboardEvent:class{constructor(type){this.type=type}},
   setTimeout(cb,ms){const end=time+ms;while(time+17<=end){time+=14.5;window.requestAnimationFrame(next)}time=end;cb()}};
 const initial=window.requestAnimationFrame;
 const result=await runInNewContext('('+sampleFleet.toString()+')',context)({view,kinds:ids,cargo,biome});
 assert.equal(window.requestAnimationFrame,initial);assert.equal(E.frameSample,null);
 assert.equal(copies,resolve);assert.equal(copies,gpu?result.blocks.reduce((a,b)=>a+b.rows.length,0):0);
 const stats=summarizeFleet(structuredClone(result));
 for(const r of Object.values(stats.phases)){
   assert.equal(r.comparable,true);assert.equal(r.legs.length,8);
   if(gpu)assert(r.changes.gpu.aboveSpread);
   else assert(!r.off.gpu);
 }
 const bad=[
   b=>b.on=!b.on,b=>b.rows[2].i++,b=>b.rows[1].submit=b.rows[0].submit,
   b=>b.duration=300,b=>b.rows[45].eye[2]++,
   ...(gpu?[b=>b.rows[2].ns[1]=-1]:[]),
   ...(cargo?[b=>b.rows[5].masked=94]:[])
 ];
 for(const mutate of bad){
   const broken=structuredClone(result);mutate(broken.blocks[0]);
   assert.throws(()=>summarizeFleet(broken));
 }
 return bad.length;
}
let rejected=0;
for(const [v,c,g] of [['drumCourt-day',false,true],['gate',false,false],['neon',true,true],['gate',true,true]])
 rejected+=await simulate(v,c,g);
console.log('4 simulated timestamp and frame sessions, '+rejected+' corrupted blocks rejected. No benchmark data.');
