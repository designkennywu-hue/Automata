// T-073 supplementary diagnosis. Read the same analyser and inputs as
// play.mjs. Keep the meter running while sampling each route. No verdict
// here replaces the two independent twelve-vehicle play.mjs runs.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {read,src,json,save} from './idle-city-base.mjs';
import {file} from './union-runtime.mjs';
const play=read(src+'/chunk/play.mjs');
export function meter(){
 const m=play.match(/function monitorAudio\(page\)\{[\s\S]+?\n\}\nconst monitorSource=/);
 assert(m);
 const script=m[0].split('\nconst monitorSource=')[0];
 const keys=runInNewContext('('+play.match(/const DRIVE = (\{[^}]+\});/)[1]+')');
 for(const kind of ['taxi','delivery'])assert.equal(keys[kind].join(','),'KeyW');
 return '('+script+')(window)';
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const median=values=>values.slice().sort((a,b)=>a-b)[values.length>>1];
export async function driveSound({ev,pages,views,out,biome}){
 const {before,folder}=json(file);
 assert.equal(biome,'city');assert([before,folder].includes(join(pages,'..')));
 assert.deepEqual(views,['courtStart','lnStreet','schoolLane']);
 const runs=[];
 await wait(800);
 for(const [j,name] of views.entries())for(const kind of ['taxi','delivery']){
   const slot=[5,216,217][j];
   const start=await ev(`(()=>{
     if(__cap.me.on)__cap.walk(false);
     const v=document.querySelectorAll('#views button')[${slot}];
     if(v.dataset.s!=='${name}')return v.dataset.s;
     v.click();document.querySelector('#drones button[value="${kind}"]').click();
     return __cap.pilot.kind;
   })()`);
   assert.equal(start,kind);await wait(700);
   const pos=()=>ev(`(()=>{const p=__cap.pilot,d=p.d;return {p:[d.x,d.y,d.z],u:p.c.u,w:p.c.w??0,
      y:__cap.W.floor(d.x,d.z,d.y+.5),t:performance.now(),on:__cap.me.on}})()`);
   const state=await pos();assert(state?.on);
   await ev("window.__beginAudio();document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',bubbles:true}));1");
   let prev=state.p,path=0;
   const samples=[];
   for(let i=0;i<11;i++){
     await wait(250);const f=await pos();assert(f?.on);
     path+=Math.hypot(...prev.map((x,i)=>f.p[i]-x));prev=f.p;
     samples.push({...f,path,time:(f.t-state.t)/1000});
   }
   const rms=await ev('window.__endAudio()');
   await ev("document.body.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',bubbles:true}));__cap.walk(false);1");
   assert(Array.isArray(rms)&&rms.length>20&&rms.every(Number.isFinite));
   const seconds=samples.at(-1).time;
   // Raw analyser levels at the native nominal 40 ms resolution. Group by
   // sample order for console readability, not a second timing standard.
   const blocks=Array.from({length:5},(_,i)=>median(rms.slice(Math.floor(i*rms.length/5),Math.floor((i+1)*rms.length/5))));
   runs.push({name,kind,slot,state,path,seconds,samples,rms,blocks,median:median(rms)});
   save(join(out,'drive-sound.json'),{pages,runs});
   console.log(name,kind,path.toFixed(2)+' m',seconds.toFixed(2)+' s','median RMS',median(rms).toFixed(5),'fifths',blocks.map(n=>n.toFixed(5)).join(' '));
 }
}
