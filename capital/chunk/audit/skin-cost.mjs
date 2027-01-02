// T-063. Time the actual game callback (not the gap between frames).
// E.frameSample.submit receives the timestamp just after queue.submit returns.
// No page changes, draw inspection, screenshots or GPU reads during samples.
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

export async function measureMainThread(moving){
 const {__cap:cap,__skinTrial:skin}=window,E=cap.E;
 if(!skin?.enabled||skin.invalid||E.frameSample||cap.me.on)throw Error('Use an idle B18 trial');
 const raf=window.requestAnimationFrame,size=E.size,begin=skin.begin;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const key=(code,down)=>document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}));
 const disabled=()=>0,events=[];
 let block=null,start=null,issue=null;
 const hook=function(cb){
   return raf.call(window,t=>{
     const old=start;
     start=performance.now();
     try{return cb(t)}finally{start=old}
   });
 };
 const sample={
   submit(t,tr,calls,w,h){
     if(!block)return false;
     const pilot=cap.pilot?.d;
     if(start===null||t<start||w!==1920||h!==1080||skin.invalid||cap.me.on!==moving||
        (moving&&(cap.pilot.kind!=='scout'||pilot.landed||pilot.off)))issue='Frame, resolution, invalidation or pilot changed';
     const s=skin.frames.at(-1);
     if(block.on&&(!s?.enabled||s.frame===block.last))issue='No fresh decision';
     if(!block.on&&s?.frame!==block.last)issue='Decision advanced with the skip off';
     block.last=s?.frame;
     block.rows.push([t-block.at,t-start,calls,tr,block.on?s.skipped:0,block.on?s.ms:0,
       ...(moving?[pilot.x,pilot.y,pilot.z]:[cap.cam.x,cap.cam.y,cap.cam.z])]);
     return false;
   },gpu(){}
 };
 try{
   E.size=()=>size.call(E,1920,1080,1);E.size();
   window.requestAnimationFrame=hook;
   E.frameSample=sample;
   for(const view of moving?['gate']:['gate','neon']){
     if(!cap.go(view,true))throw Error('Missing '+view);
     if(moving){
       document.querySelector('#drones button[value="scout"]').click();
       await wait(900);key('Space',true);await wait(3000);key('Space',false);
     }
     for(const fn of [disabled,begin]){skin.begin=fn;await wait(1100)}
     // Every leg includes acceleration and braking. The four-leg pattern
     // closes a loop before the next switch. Keep transition frames.
     for(let j=0;j<(moving?8:6);j++){
       const on=j%2===1;
       skin.begin=on?begin:disabled;
       block={view:moving?'flight':view,on,rows:[],last:skin.frames.at(-1)?.frame,at:performance.now()};
       if(moving){
         for(const k of ['KeyA','KeyD','KeyD','KeyA']){
           key(k,true);await wait(1400);key(k,false);await wait(650);
         }
       }else await wait(4000);
       block.duration=performance.now()-block.at;
       events.push(block);block=null;
       if(issue||skin.invalid||E.errs?.length)throw Error(issue||skin.invalid||E.errs[0]);
     }
   }
   return {events};
 }finally{
   block=null;
   for(const k of ['Space','KeyA','KeyD'])key(k,false);
   E.size=size;skin.begin=begin;E.frameSample=null;window.requestAnimationFrame=raf;
 }
}

export function summarizeCost(data,moving){
 const q=(arr,p=.5)=>arr.slice().sort((a,b)=>a-b)[Math.ceil(p*arr.length)-1];
 const span=a=>Math.max(...a)-Math.min(...a);
 const result={};
 for(const view of moving?['flight']:['gate','neon']){
   const blocks=data.events.filter(b=>b.view===view);
   assert.equal(blocks.length,moving?8:6);
   const info=rows=>{
     const pick=(col,p)=>q(rows.map(r=>r[col]),p);
     return {n:rows.length,median:pick(1),p95:pick(1,.95),calls:pick(2),triangles:pick(3),skips:pick(4),decision:pick(5)};
   };
   const legs=blocks.map((b,j)=>{
     assert.equal(b.on,j%2===1);assert(b.rows.length>=60&&b.duration>=(moving?8000:3900));
     assert(b.rows.every(r=>r.length===9&&r.every(Number.isFinite)&&r[1]>=0&&r[2]>0&&r[3]>0&&(b.on||!r[4]&&!r[5])));
     assert(!b.on||b.rows.some(r=>r[4]>0));
     const travel=Math.hypot(...[6,7,8].map(k=>span(b.rows.map(r=>r[k]))));
     assert(moving?travel>=3:travel<.01,'Camera movement inconsistent with test');
     return {on:b.on,travel,duration:b.duration,...info(b.rows)};
   });
   const mode=on=>{
     const runs=legs.filter(r=>r.on===on);
     return {...info(blocks.filter(b=>b.on===on).flatMap(b=>b.rows)),
       spread:span(runs.map(r=>r.median)),p95Spread:span(runs.map(r=>r.p95))};
   };
   const on=mode(true),off=mode(false);
   const gains=legs.filter(r=>!r.on).map((r,j)=>r.median-legs[j*2+1].median);
   const gain=off.median-on.median,spread=Math.max(off.spread,on.spread,span(gains));
   result[view]={on,off,gain,spread,p95Gain:off.p95-on.p95,gains,legs,
     meetsGate:view==='gate'&&gain>=1&&gain>spread};
 }
 return result;
}
export function rowsForCost(stats){
 const ms=x=>x.toFixed(2),rows=[];
 for(const [k,r] of Object.entries(stats)){
  const pair=field=>[r.off,r.on].map(m=>ms(m[field])).join(' / ');
  rows.push('| '+[k,r.off.n+' / '+r.on.n,pair('median'),pair('p95'),pair('spread'),ms(r.spread),ms(r.on.decision),ms(r.gain)].join(' | ')+' |');
 }
 return rows;
}
export const costHeader=[
 '| Lens | Frames | Median | p95 | Repeat spans | Largest span | Decision | Net gain |',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|'
];
export async function timedSkin({ev,out,moving}){
 const part=moving?'flight':'standing';
 const record=await ev('('+measureMainThread.toString()+')('+moving+')');
 const save=(suffix,v)=>writeFileSync(join(out,part+suffix+'.json'),JSON.stringify(v)+'\n');
 save('-frames',record);
 assert(record?.events,'Timing failed: '+String(record).slice(0,240));
 const stats=summarizeCost(record,moving);
 save('',stats);
 writeFileSync(join(out,part+'.md'),[
  '# Wall · '+part+' · main thread','',
  'Off / on in milliseconds, including the decision. Positive net gains are faster with filtering.','',
  ...costHeader,...rowsForCost(stats),'',
  moving?'Flight repeats the Scout strafe pattern.':stats.gate.meetsGate?'Gate qualifies for review.':'Park the skip at Gate.',''
 ].join('\n'));
 for(const [k,{gain,spread,on,off,meetsGate}] of Object.entries(stats))console.log(k,{gain,spread,on,off,meetsGate});
}
