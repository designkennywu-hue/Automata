// No real graphics context. Check both interleavings and late release.
import assert from 'node:assert/strict';
import {openGraphics} from '../../src/chunk/graphics-start.js';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const device=()=>({released:0,destroy(){this.released++}});
function fake(...open){
  const calls=[],gpu={requestAdapter:async opts=>{
    const fn=open.shift();
    return {features:new Set(['timestamp-query']),limits:{maxBufferSize:2**30,maxStorageBufferBindingSize:2**29},
      requestDevice:async desc=>{calls.push([opts,desc]);return fn()}};
  }};
  return {gpu,calls};
}
const normal=device(),a=fake(()=>normal);
assert.deepEqual(await openGraphics(a.gpu,()=>{}),{dev:normal,timing:true});
assert.equal(a.calls.length,1);
assert.deepEqual(a.calls[0][1].requiredFeatures,['timestamp-query']);
for(const early of [true,false]){
  const first=device(),second=device();
  let resolve;
  const pending=new Promise(r=>{resolve=r});
  const mock=early?fake(()=>pending,()=>second):fake(()=>pending,()=>{resolve(first);return new Promise(r=>setImmediate(()=>r(second)))});
  const result=await openGraphics(mock.gpu,()=>{},{delay:6});
  if(early)resolve(first);
  await tick();
  assert.equal(result.dev,early?second:first);
  assert.equal(result.timing,!early);
  assert.equal(result.dev.released,0);assert.equal(first.released+second.released,1);
  assert.deepEqual(mock.calls[1][1],{});
}
const reject=()=>Promise.reject(new Error('Unavailable'));
const large=fake(reject,device);
await openGraphics(large.gpu,()=>{},{requiredBytes:300*2**20,storage:134217729});
assert.deepEqual(large.calls[1][1],{requiredLimits:{maxBufferSize:300*2**20,maxStorageBufferBindingSize:129*2**20}});
await assert.rejects(openGraphics(fake(reject,reject).gpu,()=>{},{delay:10}),/Unavailable/);
const late=device();let send;
const pending=new Promise(r=>{send=r});
const mock=fake(()=>pending,reject);
await assert.rejects(openGraphics(mock.gpu,()=>{},{delay:7}),/did not respond/);
send(late);await tick();
assert.equal(late.released,1);
assert.equal(mock.calls.length,2);
console.log('Device start, fallback, both winners, rejection, timeout and late release passed.');
