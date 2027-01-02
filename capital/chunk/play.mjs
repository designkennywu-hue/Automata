// Flies every drone in every biome in a hidden browser and says how it went: node chunk/play.mjs <folder with the pages> <picture folder> [biome,biome] [drone,drone] [number of the view to start from]   (each biome takes about 35 s; run a few at once with different biomes)
import {mapRequest} from '../../maia/diagnostic.mjs';
import { createServer } from 'http'; import { readFileSync, writeFileSync, mkdirSync } from 'fs'; import { join } from 'path';
const [from, out, only, which, view = 0] = process.argv.slice(2), zz = ms => new Promise(r => setTimeout(r, ms)), PAGES = { city: 'city.html', town: 'town.html', suburb: 'suburb.html', towers: 'city.html?biome=towers', square: 'city.html?biome=square', oldtown: 'city.html?biome=oldtown', future: 'city.html?biome=future', wall: 'city.html?biome=wall', monument: 'city.html?biome=monument', coast: 'city.html?biome=coast', under: 'city.html?biome=under' };
if(only?.split(',').includes('maia'))PAGES.maia='maia.html';
const BOOST = { scout: 'KeyF', crawl: 'KeyW', strike: 'KeyF', prowl: 'KeyW', rover: 'KeyF', dash: 'ShiftLeft', valkyrie: 'KeyF', car: 'KeyF', vacuum: 'ShiftLeft', delivery: 'ShiftLeft', palm: 'KeyF', taxi: 'ShiftLeft' }, HUM = k => k !== 'crawl' && k !== 'prowl', mid = a => [...a].sort((x, y) => x - y)[a.length >> 1] || 0;
// Measure only while a drone is under test. The first key starts Scout's
// AudioContext. The page can already have spent seconds loading with no audio.
// Keep every sample after the first key, including silence and engine startup.
function monitorAudio(page,quiet=false){
  const {AudioNode,AudioDestinationNode}=page;
  const connect=AudioNode.prototype.connect,ears=new Map(),buffer=new Float32Array(2048);
  AudioNode.prototype.connect=function(dest,...args){
    if(dest instanceof AudioDestinationNode){
      let ear=ears.get(dest.context);
      if(!ear){
        ear=dest.context.createAnalyser();
        ear.fftSize=buffer.length;
        ears.set(dest.context,ear);
      }
      connect.call(this,ear);
      if(quiet){
        const mute=dest.context.createGain();
        mute.gain.value=0;connect.call(mute,dest);
        return connect.call(this,mute,...args);
      }
    }
    return connect.call(this,dest,...args);
  };
  let samples=null;
  page.__beginAudio=()=>{samples=[];};
  page.__endAudio=()=>{const result=samples;samples=null;return result;};
  page.setInterval(()=>{
    if(!samples)return;
    let sum=0;
    for(const ear of ears.values()){
      ear.getFloatTimeDomainData(buffer);
      for(const v of buffer)sum+=v*v/buffer.length;
    }
    samples.push(Math.sqrt(sum));
  },40);
}
const monitorSource=`(${monitorAudio})(window)`;
const heard=async()=>{
  const samples=await ev('window.__endAudio()');
  if(!Array.isArray(samples)||!samples.every(Number.isFinite))throw Error('Invalid audio capture');
  return samples;
};
const keyDown=(code,begin)=>`${begin?'window.__beginAudio();':''}document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'${code}',bubbles:true}));1`;

if(from==='--self-test'){
  // Run the exact page script and key events with a synthetic clock. Never
  // launch a browser or produce a sound in this mode.
  const {runInNewContext}=await import('node:vm');
  const {strict:assert}=await import('node:assert');
  let tick,level=0,attached=false;
  class AudioNode { connect(dest){return dest;} }
  class AudioDestinationNode {
    context={createAnalyser:()=>({getFloatTimeDomainData:b=>b.fill(level)})};
  }
  const window={AudioNode,AudioDestinationNode,setInterval(fn,ms){assert.equal(ms,40);tick=fn;}};
  const context={window,KeyboardEvent:class { constructor(type,data){this.code=data.code;} },
    document:{body:{dispatchEvent(e){
      if(!attached&&e.code==='Space'){
        const dest=new AudioDestinationNode();
        assert.equal(new AudioNode().connect(dest),dest);
        attached=true;
      }
    }}}};
  runInNewContext(monitorSource,context);
  const capture=(value,count)=>{level=value;for(let i=0;i<count;i++)tick();};
  const press=(code,begin)=>runInNewContext(keyDown(code,begin),context);
  capture(0,150); // Six seconds assembling the page.
  press('Space',true);
  capture(0,5);
  press('KeyW',false);
  capture(.008,64);
  const normal=window.__endAudio();
  assert.equal(normal.length,69);
  assert.equal(normal.filter(x=>x===0).length,5,'silent startup stays in the window');
  assert.equal(mid([...Array(150).fill(0),...normal]),0,'old first-run failure reproduced');
  assert(mid(normal)>.0015,'audible drive must pass');
  press('KeyF',true);
  capture(.021,22);
  const boost=window.__endAudio();
  assert.equal(boost.length,22);
  assert(mid(boost)>mid(normal));
  capture(.1,100); // Loud idle cannot rescue a silent second drive.
  press('Space',true);
  capture(0,69);
  assert.equal(mid(window.__endAudio()),0,'silent run must fail');
  assert.equal(mid([]),0,'no samples must fail');
  console.log('Audio windows passed: startup, drive, boost, idle and silence.');
  process.exit(0);
}
const DRIVE = { scout: ['Space', 'KeyW'], crawl: ['KeyW', 'KeyF!'], strike: ['Space'], prowl: ['KeyW', 'KeyF!'], rover: ['KeyW'], dash: ['KeyW'], valkyrie: ['Space'], car: ['KeyW'], vacuum: ['KeyW'], delivery: ['KeyW'], palm: ['Space', 'KeyW'], taxi: ['KeyW'] };
if(only==='maia'&&process.env.MAIA_VISIBLE){
  const kinds=which?which.split(','):Object.keys(DRIVE);
  // Keep the meter on the original signal, but mute the speaker during visible QA.
  const quiet=`(${monitorAudio})(window,true)`;
  await (await import('../../maia/visible.mjs')).visible(from,out,{kinds,drive:DRIVE,boost:BOOST,slot:+view,size:[1440,860]},quiet);
  process.exit(process.exitCode||0);
}
mkdirSync(out, { recursive: true }); const srv = createServer((q, r) => { if(PAGES.maia && mapRequest(q,r,from,'play'))return; if (!/^\/(\w+\.html)?(\?|$)/.test(q.url)) return r.writeHead(404).end(); r.setHeader('content-type', 'text/html'); r.end(readFileSync(join(from, new URL(q.url, 'http://x').pathname.slice(1).replace(/[^a-z.]/g, '') || 'city.html'))); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
import {browserRun} from './browser-run.mjs';
const {ws,end}=await browserRun(srv,'play',[
  '--autoplay-policy=no-user-gesture-required','--mute-audio','--window-size=1440,860'],
  30000+(only?only.split(',').length:Object.keys(PAGES).length)*140000);
let id = 0, said = []; const wait = new Map(); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Runtime.exceptionThrown') said.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); wait.get(d.id)?.(d.result); wait.delete(d.id); };
const S = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), ev = async e => { const r = await S('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); return r?.exceptionDetails ? 'ERR ' + r.exceptionDetails.exception?.description : r?.result?.value; };
await S('Runtime.enable'); await S('Page.enable');
// Count short footstep bursts separately. A motor, a foliage sound or a
// continuous noise loop can pass an overall loudness check on its own.
await S('Page.addScriptToEvaluateOnNewDocument',{source:`{
  const connect=AudioBufferSourceNode.prototype.connect;
  AudioBufferSourceNode.prototype.connect=function(filter,...args){
    if(window.__feet && !this.loop && filter instanceof BiquadFilterNode &&
       filter.type==='bandpass' && this.buffer?.duration<.31){
      const hz=filter.frequency.value;
      if(hz>=__feet.low && hz<=__feet.high) __feet.count++;
    }
    return connect.call(this,filter,...args);
  };
}`});
// listens to everything the page sends to the speakers
await S('Page.addScriptToEvaluateOnNewDocument',{source:monitorSource});
await S('Emulation.setDeviceMetricsOverride', { width: 1440, height: 860, deviceScaleFactor: 1, mobile: false }); let bad = 0;
const state = () => ev('(()=>{const d=__cap.pilot.d;return {on:__cap.me.on,kind:__cap.pilot.kind,p:[d.x,d.y,d.z],g:__cap.W.floor(d.x,d.z,d.y+.5),h:__cap.me.home.p,read:__cap.pilot.read(),ms:__cap.E.ms}})()');
for (const b of only ? only.split(',') : Object.keys(PAGES)) { said = []; await S('Page.navigate', { url: `http://${b==='maia'?'127.0.0.1':'localhost'}:${srv.address().port}/${PAGES[b]}` }); const t0 = Date.now(); while (Date.now() - t0 < 60000 && !(b==='maia'&&await ev('!!window.maia?.failed')) && !(await ev('!!document.querySelector("#drones button")&&!!(window.__cap&&__cap.E)'))) await zz(300); await zz(800);
  if(await ev("window.__MAIA__?'maia':window.__BIOME__")!==b||!await ev('!!window.__cap?.E'))throw Error('Wrong or missing game page '+b+(b==='maia'?' '+await ev('window.maia?.failed'):''));
  if(b==='maia')console.log('Maia map',await ev('window.maia.source'));
  for (const k of which ? which.split(',') : Object.keys(DRIVE)) { await ev(`__cap.me.on&&__cap.walk(false);document.querySelectorAll('#views button')[${+view}].click();document.querySelector('#drones button[value="${k}"]').click();1`); await zz(700); const a = await state(); const hold = DRIVE[k].filter(c => !c.endsWith('!'));
    if (typeof a !== 'object') { bad++; console.log('FAIL', b, k, a); continue; }
    const feet=k==='crawl'||k==='prowl';
    if(feet) await ev(k==='crawl'?'window.__feet={low:1500,high:2400,count:0}':'window.__feet={low:900,high:1400,count:0}');
    for(const [i,c] of DRIVE[k].entries())await ev(keyDown(c.replace('!',''),i===0));
    let low = 0, path = 0, was = a.p; for (let i = 0; i < 11; i++) { await zz(250); const s = await state(); path += Math.hypot(...s.p.map((v, q) => v - was[q])); was = s.p; if (!s.p.every(Number.isFinite) || s.p[1] < s.g - 1) low++; if (i === 8) writeFileSync(join(out, `${b}-${k}.jpg`), Buffer.from((await S('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).data, 'base64')); }
    if(feet){
      const count=await ev('window.__feet.count');
      if(!(count>=2)){ bad++; console.log('FAIL',b,k,'missing footstep sounds',count); }
      else console.log(b,k,'footstep sounds',count);
    }
    const normal=await heard(); await ev(keyDown(BOOST[k],true)); await zz(900); const boost=await heard(); await ev(`document.body.dispatchEvent(new KeyboardEvent('keyup',{code:'${BOOST[k]}',bubbles:true}));1`);
    for (const c of hold) await ev(`document.body.dispatchEvent(new KeyboardEvent('keyup',{code:'${c}',bubbles:true}));1`); const s = await state(), loud = HUM(k) ? mid(normal) : Math.max(0, ...normal), ok = s.on && s.kind === k && !low && path > (k === "vacuum" || k === "delivery" ? 4 : 8) && loud > .0015; if (!ok) bad++;
    console.log(ok ? 'pass' : 'FAIL', b.padEnd(8), k.padEnd(9), 'start', a.p.map(v => v.toFixed(1)).join(), 'floor', a.g.toFixed(1), 'went', path.toFixed(0) + ' m', low ? 'below ground ' + low : '', `sound ${loud.toFixed(4)} boost ${(HUM(k) ? mid(boost) : Math.max(0, ...boost)).toFixed(4)} samples ${normal.length}/${boost.length}`, s.read, s.ms.toFixed(1) + ' ms'); }
  const gpuErrors=await ev('window.__cap?.E?.errs?.slice(0,5)');
  if(!Array.isArray(gpuErrors)||gpuErrors.length){bad++;console.error('GPU errors or missing engine',b,gpuErrors)}
  if (said.length) { bad++; console.log('ERRORS', b, said.slice(0, 3).join('\n')); } }
console.log(bad ? bad + ' failed' : 'All drones fly.'); await end(bad ? 1 : 0);
