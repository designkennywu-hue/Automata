// T-077 and T-081 private profiles for look.mjs.
// Screenshots and 120 frame intervals use the actual one-change engine.
// The longer GPU series always uses a different instrumented folder.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {ids,json,save} from './idle-city-base.mjs';
import {root,peaks,seeds,gpuPeaks} from './idle-all-stage.mjs';
import {livePilot,launch} from './idle-all-pilot.mjs';
import {liveGPU} from './idle-all-gpu.mjs';
import {diagnosticFrames} from './diagnostic-frames.mjs';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

export function inspect({biome,view,kinds,on,seed,timed,pilot}){
 const cap=window.__cap,E=cap.E,check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const query=new URLSearchParams(location.search);
 check(!cap.me.on&&!E.frameSample&&window.__BIOME__===biome&&query.get('seed')===String(seed),'Wrong page');
 check((E.fleetProbe===23)===timed,'Wrong instrumentation');
 check(on?!query.has('idleRest'):query.get('idleRest')==='off','Wrong URL');
 const all=cap.world.draws.filter(d=>d.mesh.startsWith('drone-'));
 const owned=all.filter(d=>kinds.includes(d.mesh.split('-')[1]));
 const other=all.filter(d=>!kinds.includes(d.mesh.split('-')[1]));
 check(owned.length===680&&other.length===62,'Browser model inventory');
 check(all.every((d,i)=>d.first===all[0].first+i&&d.count===1),'Unexpected model span');
 check(owned.every(d=>on?d.live===0&&d.back===0:d.live===undefined&&d.back===undefined),'Unexpected vehicle counts');
 check(other.every(d=>d.live===undefined&&d.back===undefined),'Non-body modified');
 const slots=Array.from(document.querySelectorAll('#views button'),b=>b.dataset.s);
 const slot=slots.indexOf(view);
 if(pilot)check(slot>=0&&slots.lastIndexOf(view)===slot,'Pilot start is missing or ambiguous');
 document.body.classList.add('bare','nokeys');
 for(const selector of ['#shots','#finder','#help','#keys','#bar','#info'])document.querySelector(selector)?.style.setProperty('display','none');
 check(cap.go(view,true),'Missing view '+view);
 const rain=document.querySelector('#rain'),hour=document.querySelector('#hour');
 if(rain&&rain.textContent.toLowerCase()!=='rain: off')rain.click();
 if(!pilot&&!timed){
   for(let i=0;i<3&&hour.textContent.toLowerCase()!=='day';i++)hour.click();
   check(hour.textContent.toLowerCase()==='day','Hour control failed');
   // Match native 1080p for the entire photograph as well as the sample.
   E.profileFixed=true;E.size(1920,1080,1);
 }
 const lens=cap.lens();check(!E.errs.length,E.errs[0]);
 return {biome,view,seed,on,timed,slot,first:owned[0].first,count:owned.length,other:other.length,
   eye:[...lens.eye],fwd:[...lens.fwd],fov:lens.fov,hour:hour.textContent.toLowerCase(),
   dataBytes:cap.world.data.byteLength,lightsBytes:cap.world.lights.byteLength,draws:cap.world.draws.length};
}
async function toOff(ev,S,biome){
 const u=new URL(await ev('location.href'));
 assert.equal(u.protocol,'http:');assert.equal(u.hostname,'127.0.0.1');assert(u.port);
 assert.equal(u.pathname,'/'+(['town','suburb'].includes(biome)?biome:'city')+'.html');
 assert.equal(u.searchParams.get('biome')||(['town','suburb'].includes(biome)?biome:'city'),biome);
 assert.equal(u.searchParams.get('seed'),String(seeds[biome]));
 assert([...u.searchParams.keys()].every(k=>k==='biome'||k==='seed'));
 u.searchParams.set('idleRest','off');
 const nav=await S('Page.navigate',{url:u.href});
 assert(nav&&!nav.errorText,'Off page navigation failed');
 const deadline=Date.now()+65000;
 while(Date.now()<deadline){
   await wait(300);
   const ready=await ev('location.href==='+JSON.stringify(u.href)+'&&!!window.__cap?.E&&!!document.querySelector("#drones button")');
   if(ready===true){await wait(1500);return}
 }
 throw Error('Off page failed to initialize');
}
async function checkPage(ev,options){
 const m=await ev('('+inspect.toString()+')('+JSON.stringify(options)+')');
 assert(m&&typeof m==='object',String(m).slice(0,900));
 assert.equal(m.view,options.view);assert.equal(m.biome,options.biome);assert.equal(m.on,options.on);
 return m;
}
async function capture({ev,S,out,options}){
 const meta=await checkPage(ev,options);
 await wait(2600);
 const timings=await ev('('+diagnosticFrames.toString()+')(__cap.E)');
 assert(timings?.frames===120&&!timings.error&&!timings.errors,JSON.stringify(timings));
 assert.deepEqual(timings.resolution,[1920,1080]);
 const state=await ev(`(()=>{
   const {E,S,lens}=__cap,cam=lens();
   return {eye:[...cam.eye],fwd:[...cam.fwd],fov:cam.fov,inner:E.inner,out:[E.w,E.h],
     errs:E.errs,hour:document.querySelector('#hour').textContent.toLowerCase(),
     rain:document.querySelector('#rain')?.textContent,style:S.style,sky:S.sky,windows:S.windows};
 })()`);
 assert.deepEqual(state.errs,[]);assert.deepEqual(state.inner,[1920,1080]);assert.deepEqual(state.out,[1920,1080]);
 assert.equal(state.hour,'day');assert.equal(state.rain?.toLowerCase(),'rain: off');
 for(const key of ['eye','fwd'])assert(Math.hypot(...state[key].map((v,i)=>v-meta[key][i]))<.001,'Camera moved '+key);

 const image=options.view+'-day-'+(options.on?'on':'off')+'.jpg';

 return {image,meta,state,timings};
}
// Reload only for photography. Drain the browser's animation callbacks in
// lockstep from the first draw, including the traffic and sky. The normal
// timing samples have already finished before this clock is installed.
export function stillClock(){
 let waiting=new Map(),next=0;
 window.requestAnimationFrame=f=>{waiting.set(++next,f);return next};
 window.cancelAnimationFrame=id=>waiting.delete(id);
 window.pairPhoto=async()=>{
   const E=window.__cap.E,original=E.draw;
   let at=0,frames=0;
   E.draw=function(lens,t,...rest){frames++;at=t;return original.call(this,lens,t,...rest)};
   try{
     for(let i=1;i<=120;i++){
       const q=waiting;waiting=new Map();
       for(const f of q.values())f(i*1000/60);
       if(i%5===0)await E.idle();
     }
     return {at,frames};
   }finally{E.draw=original}
 };
}
async function takePair(ev,S,out,options,pair){
 const url=new URL(await ev('location.href'));
 assert.equal(url.hostname,'127.0.0.1');
 const hook=await S('Page.addScriptToEvaluateOnNewDocument',{source:'('+stillClock.toString()+')()'});
 assert(hook.identifier);
 for(const label of ['on','off']){
   if(label==='on')url.searchParams.delete('idleRest');
   else url.searchParams.set('idleRest','off');
   url.hash='pair-'+label;
   const nav=await S('Page.navigate',{url:url.href});assert(!nav.errorText);
   let ready=false;
   for(let j=0;j<230&&!ready;j++){
     await wait(300);
     ready=await ev('location.href==='+JSON.stringify(url.href)+'&&!!window.pairPhoto&&!!window.__cap?.E&&!!document.querySelector("#drones button")')===true;
   }
   assert(ready,'Still page did not load');
   const meta=await checkPage(ev,{...options,on:label==='on'});
   const m=pair[label];assert.deepEqual(meta,m.meta);
   const frame=m.photoFrame=await ev('pairPhoto()');
   assert(frame?.frames===120&&Math.abs(frame.at-2)<.0001,JSON.stringify(frame));
   const photo=await S('Page.captureScreenshot',{format:'jpeg',quality:93});
   assert(photo?.data?.length>5000);
   writeFileSync(join(out,m.image),Buffer.from(photo.data,'base64'));
 }
 assert.deepEqual(pair.on.photoFrame,pair.off.photoFrame);
 console.log('Matched photograph clock',pair.on.photoFrame);
}
export async function idleAll({ev,S,out,biome,pages,views,profile}){
 assert(['idleAll','idleAllPilot','idleAllGPU'].includes(profile));
 const timed=profile==='idleAllGPU',pilot=profile==='idleAllPilot';
 const fresh=pages==='/tmp/astra-b25/park/pages';
 if(fresh)assert(!timed&&!pilot&&['city','wall'].includes(biome));
 else assert.equal(pages,root+(timed?'/timed':'/plain')+'/pages');
 const view=(timed?gpuPeaks:pilot?launch:peaks)[biome];
 assert(view);assert.deepEqual(views,[view]);
 const options={biome,view,seed:seeds[biome],kinds:ids,on:true,timed,pilot};
 if(timed||pilot){
   const meta=await checkPage(ev,options);
   save(join(out,pilot?'pilot-start.json':'gpu-start.json'),meta);
   await wait(1100);
   return (timed?liveGPU:livePilot)({ev,S,out,biome,meta});
 }
 const file=join(out,'idle-pair.json'),pair={biome,view,pass:false};
 try{
   pair.on=await capture({ev,S,out,options});save(file,pair);
   await toOff(ev,S,biome);
   pair.off=await capture({ev,S,out,options:{...options,on:false}});
   assert.deepEqual({...pair.off.meta,on:true},pair.on.meta,'Different inventory or lens');
   const {off,on}=pair;
   assert.equal(off.state.style,on.state.style);
   for(const key of ['sky','windows'])assert(Math.abs(off.state[key]-on.state[key])<.01,'Lighting changed '+key);
   pair.callsSaved=off.timings.medianCalls-on.timings.medianCalls;
   pair.trianglesSaved=off.timings.medianTriangles-on.timings.medianTriangles;
   if(fresh)assert.equal(pair.callsSaved,1360);
   await takePair(ev,S,out,options,pair);
   pair.pass=true;
   console.log(biome,view,'day, off / on',JSON.stringify(off.timings),JSON.stringify(on.timings));
 }catch(e){pair.error=String(e);throw e}
 finally{save(file,pair)}
}
