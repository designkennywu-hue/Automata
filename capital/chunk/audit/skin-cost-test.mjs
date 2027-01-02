// Deterministic callback rehearsal. No measured values from this test
// appear in the timing table.
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {measureMainThread,summarizeCost,rowsForCost,costHeader} from './skin-cost.mjs';
async function test(moving,problem=''){
 let t=0,next=null,seq=0;
 const E={size(){},frameSample:null},me={on:false},keys=new Set();
 const body={dispatchEvent:e=>e.type==='keydown'?keys.add(e.code):keys.delete(e.code)};
 const cap={me,E,go(){return true},cam:{x:0,y:0,z:0},pilot:null};
 const document={body,querySelector(){return {click(){
   me.on=true;cap.pilot={kind:'scout',d:{x:0,y:1,z:0}};
 }}}};
 const decide=()=>{skin.frames.push({frame:seq++,skipped:900,enabled:true,ms:.4});return 1};
 const skin={begin:decide,frames:[],enabled:true};
 const raf=f=>{next=f};
 const window={__cap:cap,__skinTrial:skin,requestAnimationFrame:raf};
 const loop=()=>{
   window.requestAnimationFrame(loop);
   const active=(problem==='stuck'?decide():skin.begin())===1,sub=t+(active?4.5:6);
   if(me.on)cap.pilot.d.x+=keys.has('KeyA')?.1:keys.has('KeyD')?-.1:0;
   if(problem==='write'&&t>3600)skin.invalid='candidate touched';
   E.frameSample?.submit(sub,9000000,active?4000:4900,problem==='size'?900:1920,1080);
 };
 raf(loop);
 const delay=(fn,d)=>{const end=t+d;for(;t<end;t+=16)next(t);fn()};
 const data=await runInNewContext('('+measureMainThread.toString()+')('+moving+')',
   {window,document,performance:{now:()=>t},setTimeout:delay,KeyboardEvent:class{constructor(type,{code}){this.type=type;this.code=code}}});
 assert.equal(window.requestAnimationFrame,raf);assert.equal(E.frameSample,null);
 assert.equal(skin.begin,decide);assert.equal(keys.size,0);
 return data;
}
for(const moving of [false,true]){
 const data=await test(moving);
 const result=summarizeCost(data,moving);
 const lines=rowsForCost(result);
 assert.equal(lines.length,moving?1:2);
 for(const line of lines){
  assert.equal(line.split('|').length,costHeader[0].split('|').length);
  assert(line.endsWith('0.40 | 1.50 |'));
 }
 for(const row of Object.values(result)){
   assert.equal(row.gain,1.5);assert.equal(row.spread,0);
   assert.equal(row.on.decision,.4);assert.equal(row.on.skips,900);
 }
 if(!moving){
   assert(result.gate.meetsGate);
   const edited=structuredClone(data);
   for(const row of edited.events[0].rows)row[1]=10;
   assert(!summarizeCost(edited,false).gate.meetsGate);
 }
 data.events[1].on=false;
 assert.throws(()=>summarizeCost(data,moving));
}
for(const fail of ['write','size','stuck'])await assert.rejects(test(false,fail));
console.log('PASS timer. Native callback, mixed camera and pilot, spread, toggles, invalidation and resolution checks.');
