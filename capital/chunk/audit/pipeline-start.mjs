// Deterministic cold-start fault injection. No real timeouts or WebGPU.
import assert from 'node:assert/strict';
import {startPipelines} from '../../src/chunk/pipeline-start.js';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(){
  const host=new EventTarget(),timers=new Map(),phases=[];
  let calls=0,released=0,late=0,failed=0;
  host.setTimeout=(cb,ms)=>{
    assert.equal(ms,90000);
    timers.set(++calls,cb);return calls;
  };
  host.clearTimeout=id=>timers.delete(id);
  const lost=Promise.withResolvers(),gpu=Promise.withResolvers();
  const dev={lost:lost.promise,destroy(){released++},
    createRenderPipelineAsync(){return gpu.promise},
    createComputePipelineAsync(){return gpu.promise}};
  function start(fn){
    const p=startPipelines(dev,text=>phases.push(text),fn,{host});
    p.catch(()=>failed++);
    return p;
  }
  function hide(persisted=false){host.dispatchEvent(Object.assign(new Event('pagehide'),{persisted}))}
  function fire(){assert.equal(timers.size,1);timers.get(1)()}
  async function check(){
    await tick();
    assert.equal(calls,1);assert.equal(timers.size,0);
    assert.equal(released,1);assert.equal(failed,1);
    hide();gpu.resolve('late');lost.resolve({message:'destroyed'});await tick();
    assert.equal(released,1);assert.equal(late,0);
  }
  return {start,fire,check,hide,lost,gpu,phases,timers,arrived(){late++},released:()=>released};
}
for(const [name,task] of [
  ['solid shader',({wait},q)=>wait('solid shader',q.gpu.promise)],
  ['light pipeline',({render})=>render({label:'light'})],
  ['gather pipeline',({compute})=>compute({compute:{module:{label:'gather'}}})],
  ['glass pipeline',({wait},q)=>wait('glass pipeline',q.gpu.promise)],
  ['foliage pipelines',({wait},q)=>wait('foliage pipelines',q.gpu.promise)]
]){
  const q=fixture(),p=q.start(async startup=>{
    startup.phase('Preparing scene geometry');
    await startup.wait('finished shader',Promise.resolve());
    startup.phase('Test phase');
    await task(startup,q);q.arrived();
  });
  await tick();q.fire();
  await assert.rejects(p,e=>/timed out after 90 s during Test phase/.test(e.message)&&
    e.message.includes(name)&&!e.message.includes('finished'));
  await q.check();
}
for(const reason of ['pagehide','lost','diagnostic']){
  const q=fixture(),original=Error('solid line 74: unexpected token');
  const p=q.start(async ({phase,wait})=>{
    phase('Compiling surface shaders');
    const sibling=wait('solid shader',q.gpu.promise).then(q.arrived);
    return Promise.all([sibling,reason==='diagnostic'?Promise.reject(original):true]);
  });
  if(reason!=='diagnostic'){
    await tick();
    if(reason==='pagehide')q.hide();else q.lost.resolve({message:'driver reset'});
  }
  await assert.rejects(p,reason==='diagnostic'?e=>e===original:
    reason==='pagehide'?/Page closed/:/device lost.*driver reset.*Compiling surface shaders.*solid shader/);
  await q.check();
}
const normal=fixture();
const ready=normal.start(async ({phase,render})=>{
  phase('Initialising');return render({vertex:{module:{label:'solid'}}});
});
normal.gpu.resolve('ready');
assert.equal(await ready,'ready');
assert.equal(normal.timers.size,0);assert.equal(normal.released(),0);
normal.hide(true);assert.equal(normal.released(),1);
normal.hide();normal.hide();
normal.lost.resolve({message:'navigation'});await tick();
assert.equal(normal.released(),1);
console.log('Shader, render, compute, glass, foliage deadlines, device loss, diagnostics, late completion and pagehide passed.');
