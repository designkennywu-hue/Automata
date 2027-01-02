// Timer plumbing only. No browser, game or benchmark samples.
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {measureRest,summarizeRest} from './idle-rest-time.mjs';
import {ids} from './idle-city-base.mjs';
async function mock(biome,guarded,moving){
 const draws=[],groups=[];
 for(const [i,kind] of ids.entries()){
   const head=draws.length,n=i===0?39:i===1?61:58;
   for(let j=0;j<n;j++)draws.push({mesh:'drone-'+kind+'-'+j,first:head+j,...(guarded?{}:{live:0,back:0})});
   groups.push({head,end:draws.length,kind});
 }
 assert.equal(draws.length,680);
 let t=0,dir=0,raf,decisions=0;
 const pilot={kind:'scout',d:{x:0,y:0,z:0,off:false,landed:false}},E={size(){},errs:[]};
 const cap={E,world:{draws},pilot,me:{on:false},go(){return true},cam:{x:0,y:0,z:0}};
 const guard=guarded?{enabled:true,begin(){decisions++},inspect(){return {groups:groups.map(g=>({...g,
   eligible:this.enabled&&!(g.kind==='scout'&&cap.me.on)}))}}}:null;
 const window={__BIOME__:biome,__cap:cap,__idleFleet:guard,requestAnimationFrame:cb=>{raf=cb}};
 const document={
   querySelector(){return {click(){cap.me.on=true;for(const d of draws.slice(0,39))d.live=1}}},
   body:{dispatchEvent({code,type}){dir=type==='keyup'?0:code==='KeyA'?-1:code==='KeyD'?1:0}}
 };
 const clock={window,document,KeyboardEvent:class{constructor(type,{code}){this.type=type;this.code=code}},
   performance:{now:()=>t},setTimeout(resolve,n){
     for(let i=0;i<Math.ceil(n/16);i++){
       window.requestAnimationFrame(()=>{
         pilot.d.x+=dir*.1;
         guard?.begin();
         const on=guard?guard.enabled:draws.at(-1).live===0;
         t+=on?2:3;
         E.frameSample.submit(t,9000,on?5:12,1920,1080);
         t+=on?14:13;
       });raf();
     }
     resolve();
   }};
 const begin=guard?.begin;
 const result=await runInNewContext('('+measureRest.toString()+')',clock)({biome,moving,guarded,groups});
 assert.equal(guard?.begin,begin);assert.equal(E.frameSample,null);if(guard)assert(decisions>0&&guard.enabled);
 if(moving)assert(draws.slice(0,39).every(d=>d.live===1));
 if(!guarded)assert(draws.slice(39).every(d=>d.live===0&&d.back===0));
 const summary=summarizeRest(result);
 for(const r of Object.values(summary.views)){
   assert.equal(r.off.median,3);assert.equal(r.on.p95,2);assert.equal(r.gain,1);assert.equal(r.spread,0);
 }
 for(const bad of [b=>b.rows.pop()&&b.rows.splice(0),b=>b.rows[2][4]=2,b=>b.on=!b.on,b=>b.duration=1]){
   const d=structuredClone(result);bad(d.events[0]);assert.throws(()=>summarizeRest(d));
 }
}
for(const biome of ['city','wall'])for(const g of [false,true])for(const moving of [false,true])await mock(biome,g,moving);
console.log('Eight simulated timers, 32 bad blocks rejected. No game timings.');
