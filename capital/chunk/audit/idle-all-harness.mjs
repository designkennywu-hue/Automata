// Only simulated CDP messages and GPU writes. No network or browser process.
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {mkdtempSync} from 'node:fs';
import {ids,hold,read,json,replaceOnce} from './idle-city-base.mjs';
import {idleAll} from './idle-all-live.mjs';
import {root,seeds,peaks} from './idle-all-stage.mjs';
import {timer,summarize} from './idle-all-gpu.mjs';
hold();
function fake(biome,flags){
 const view=peaks[biome],seed=seeds[biome],pose=json(root+'/'+biome+'-inventory.json').pose;
 const where=new URL('http://127.0.0.1:3000/'+(['town','suburb'].includes(biome)?biome:'city')+'.html?seed='+seed);
 if(!['town','suburb','city'].includes(biome))where.searchParams.set('biome',biome);
 const buttons=[{dataset:{s:view}}],hour={textContent:pose.mood,click(){this.textContent='Day'}},rain={textContent:'Rain: Off'};
 const document={body:{classList:{add(){}}},querySelectorAll:()=>buttons,querySelector:q=>q==='#hour'?hour:q==='#rain'?rain:q==='#drones button'?{}:null};
 const eye=[pose.x,pose.y,pose.z],lens=()=>({eye,fwd:[1,0,0],fov:1});
 const E={size(){},inner:[1920,1080],errs:[],w:1920,h:1080};
 const world={lights:new Float32Array(2),data:new Float32Array(8),draws:[]};
 const cap={me:{on:false},E,world,lens,S:{style:1,windows:.06,sky:1.75},go:k=>k===view};
 const context={location:where,document,window:{__cap:cap,__BIOME__:biome},__cap:cap,URLSearchParams};
 function refresh(on){
   world.draws=Array.from({length:742},(_,i)=>({first:i+20,count:1,mesh:'drone-'+(i<680?ids[i%ids.length]:'stand')+'-'+i,...(on&&i<680?{live:0,back:0}:{})}));
 }
 refresh(true);
 const ev=async s=>{
   if(s.includes('diagnosticFrames(')){
     const promise=runInNewContext(s,{...context,setTimeout:()=>0,clearTimeout:()=>{}});
     for(let i=0;i<150;i++)E.frameSample.submit(15*(i+1),1230000,1000,1920,1080);
     return JSON.parse(JSON.stringify(await promise));
   }
   return JSON.parse(JSON.stringify(runInNewContext(s,context)));
 };
 const S=async(cmd,{url})=>{
  flags.push(cmd);
  if(cmd==='Page.captureScreenshot')return {data:'a'.repeat(5800)};
  assert.equal(cmd,'Page.navigate');assert(url.endsWith('idleRest=off'));
  where.href=url;refresh(false);return {frameId:'mock'};
 };
 return {biome,pages:root+'/plain/pages',views:[view],profile:'idleAll',ev,S};
}
const save=globalThis.setTimeout,folder=mkdtempSync(root+'/mock-');
try{
 let calls=0;globalThis.setTimeout=cb=>{assert(++calls<100);queueMicrotask(cb)};
 for(const biome of Object.keys(seeds)){
   const messages=[],params=fake(biome,messages);
   await idleAll({...params,out:folder});
   assert.deepEqual(messages,['Page.captureScreenshot','Page.navigate','Page.captureScreenshot']);
   assert(json(folder+'/idle-pair.json').pass);
 }
}finally{globalThis.setTimeout=save}
// Exercise the B23 sampler fixture with exactly the new labels, duration,
// block count and off/on order. Reduce the mock-only arithmetic workload.
const raw=read(import.meta.dirname+'/fleet-gpu-test.mjs');
let body=raw.slice(raw.indexOf('async function simulate'),raw.indexOf('const stats=summarizeFleet'));
body=replaceOnce(body,"const biome=view==='drumCourt-day'?'city':'wall'", "const biome=view==='fountain'?'monument':view==='poster'?'future':'wall'");
body=replaceOnce(body,'sampleFleet.toString()', 'source');
const simulate=new Function('runInNewContext','assert','ids','source',body+';return structuredClone(result)};return simulate;')(runInNewContext,assert,ids,timer.replace('j<1500000','j<1500'));
for(const [view,gpu] of [['neon',true],['fountain',true],['poster',true],['neon',false]]){
 const r=await simulate(view,false,gpu),stats=summarize(structuredClone(r));
 assert.equal(stats.legs.length,8);assert.equal(stats.gpu,gpu);
 assert.deepEqual(stats,JSON.parse(JSON.stringify(stats)));
 for(const mutate of [x=>x.on=!x.on,x=>x.duration=100,x=>x.rows[10].eye[0]++,x=>x.rows[3].i++,x=>x.rows[0].submit=0,...(gpu?[x=>x.rows[0].ns[1]=-1]:[])]){
   const copy=structuredClone(r);mutate(copy.blocks[1]);assert.throws(()=>summarize(copy));
 }
}
console.log('All simulated pairs and four simulated timer sessions passed. No browser or performance result.');
