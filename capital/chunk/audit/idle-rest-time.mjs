// T-067. T-063 callback-start to just after queue submission, same durations,
// key sequence, quantile definitions, spread and per-block acceptance checks.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {summarizeCost} from './skin-cost.mjs';
import {save} from './idle-city-base.mjs';

export async function measureRest({biome,moving,guarded,groups}){
 const {__cap:cap,__idleFleet:guard}=window,E=cap.E;
 const ok=(v,s)=>{if(!v)throw Error(s)};
 ok(window.__BIOME__===biome&&!!guard===guarded&&(!guard||guard.enabled&&!guard.invalid)&&
   !cap.me.on&&!E.frameSample,'Expected fresh private page');
 const byIndex=new Map(cap.world.draws.filter(d=>d.mesh.startsWith('drone-')).map(d=>[d.first,d]));
 const cold=[];
 for(const {kind,head,end} of groups)for(let i=head;i<end;i++){
   const d=byIndex.get(i),initial=guarded?undefined:0;
   ok(d?.mesh==='drone-'+kind+'-'+(i-head)&&d.live===initial&&d.back===initial,'Unexpected model '+i);
   if(!moving||kind!=='scout')cold.push(d);
 }
 ok(cold.length===(moving?641:680),'Changed body inventory');
 const size=E.size,raf=window.requestAnimationFrame,begin=guard?.begin;
 const key=(code,down)=>document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}));
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const disable=()=>{},events=[];
 let block=null,start=null,error=null;
 const flip=on=>{
   // Between blocks only. Never touch the active aircraft. The older
   // guard still has hook sites in its off case, including upload taps.
   if(guard){guard.enabled=on;guard.begin=on?begin:disable}
   else for(const d of cold){
     ok(!d.live&&!d.back,'Occupied parked row');
     d.live=d.back=on?0:undefined;
   }
 };
 function verify(on){
   if(guard){
     ok(!guard.invalid&&guard.enabled===on,'Filter changed');
     const rows=guard.inspect().groups.reduce((n,g)=>n+(g.eligible?g.end-g.head:0),0);
     ok(rows===(on?cold.length:0),'Unexpected eligible count');
   }else{
     const expect=on?0:undefined;
     ok(cold.every(r=>r.live===expect&&r.back===expect),'Inactive row changed');
   }
 }
 const sample={
   submit(t,tr,calls,w,h){
     if(!block)return false;
     const pilot=cap.pilot?.d;
     if(start===null||t<start||w!==1920||h!==1080||guard?.invalid||cap.me.on!==moving||
       (moving&&(cap.pilot.kind!=='scout'||pilot.landed||pilot.off)))error='Frame, pilot or resolution changed';
     // Column 4 counts owner rows in the selected state. No separate
     // decision timer, column 5 is padding for T-063 summary compatibility.
     block.rows.push([t-block.at,t-start,calls,tr,block.on?cold.length:0,0,
       ...(moving?[pilot.x,pilot.y,pilot.z]:[cap.cam.x,cap.cam.y,cap.cam.z])]);
     return false;
   },gpu(){}
 };
 const launch=biome==='city'?'passageRun-day':'gate';
 const views=moving?[launch]:biome==='city'?['drumCourt-day','dinerLane-day']:['gate','neon'];
 try{
   E.size=()=>size.call(E,1920,1080,1);E.size();E.frameSample=sample;
   window.requestAnimationFrame=cb=>raf.call(window,t=>{
     const old=start;start=performance.now();
     try{return cb(t)}finally{start=old}
   });
   for(const view of views){
     ok(cap.go(view,true),'No camera '+view);
     if(moving){
       document.querySelector('#drones button[value="scout"]').click();
       await pause(900);key('Space',true);await pause(3000);key('Space',false);
     }
     for(const on of [false,true]){flip(on);await pause(1100);verify(on)}
     for(let j=0;j<(moving?8:6);j++){
       const on=j%2===1;flip(on);
       block={view:moving?'flight':view,on,rows:[],at:performance.now()};
       if(!moving)await pause(4000);
       else for(const k of ['KeyA','KeyD','KeyD','KeyA']){
         key(k,true);await pause(1400);key(k,false);await pause(650);
       }
       block.duration=performance.now()-block.at;events.push(block);block=null;
       verify(on);ok(!error&&!E.errs?.length,error||E.errs?.[0]);
     }
   }
   return {biome,method:guarded?'guard':'rest',moving,views,events};
 }finally{
   block=null;E.frameSample=null;E.size=size;window.requestAnimationFrame=raf;
   for(const k of ['Space','KeyA','KeyD'])key(k,false);
   if(guard){guard.enabled=true;guard.begin=begin}
   else for(const d of cold)if(!d.live&&!d.back)d.live=d.back=0;
 }
}

export function summarizeRest(data){
 const {moving,biome,method,events}=data;
 assert(['city','wall'].includes(biome)&&['guard','rest'].includes(method));
 const names=moving?['flight']:biome==='city'?['drumCourt-day','dinerLane-day']:['gate','neon'];
 const stub=moving?['flight']:['gate','neon'];
 assert.equal(events.length,moving?8:12);
 const mapped=events.map((b,i)=>{
   const index=moving?0:Math.floor(i/6);
   assert.equal(b.view,names[index]);
   assert(b.rows.every((r,j)=>r[4]===(b.on?(moving?641:680):0)&&r[5]===0&&(!j||r[0]>b.rows[j-1][0])));
   return {...b,view:stub[index]};
 });
 const stats=summarizeCost({events:mapped},moving),report={biome,method,moving,views:{}};
 for(const [i,k] of stub.entries()){
   const r=stats[k];delete r.meetsGate;
   for(const b of [r.off,r.on,...r.legs]){
     b.ownerRows=b.skips;delete b.skips;delete b.decision;
   }
   r.exceedsSpread=r.gain>r.spread;
   report.views[names[i]]=r;
 }
 return report;
}
export async function timeRest({ev,out,biome,moving,guarded,groups}){
 const k=moving?'flight':'standing',args={biome,moving,guarded,groups};
 const data=await ev('('+measureRest.toString()+')('+JSON.stringify(args)+')');
 save(join(out,k+'-frames.json'),data??null);
 assert(data?.events&&data.biome===biome&&data.moving===moving&&data.method===(guarded?'guard':'rest'),String(data).slice(0,300));
 const report=summarizeRest(data);
 save(join(out,k+'.json'),report);
 for(const [name,v] of Object.entries(report.views))console.log(name,{off:v.off,on:v.on,gain:v.gain,spread:v.spread});
 return report;
}
