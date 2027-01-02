// T-067 private comparison. Reuse T-054's depth queries, stream equality,
// damage, repair, input and flight checks. No wrappers during timings.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {dir as city,wall,angles,ids,src,json,save,replaceOnce,ledger} from './idle-city-base.mjs';
import {cityHook,validateAngle} from './idle-city-live.mjs';
export const base='/tmp/astra-b22/idle';
export const names=biome=>biome==='city'?angles:['neon','gate'];
const wallEyes={gate:[0,14,7330],neon:[0,14,7300]};
function archived(biome){
 const b=json(biome==='city'?src+'/chunk/shots/city/idleCity21-trial/idle-city.json':wall+'/trial/live/idle-fleet.json');
 assert(b.pass&&b.trial&&b.start.models===680&&b.stop.allRetired===12);
 assert.deepEqual(b.start.kinds,ids);
 return b.start.groups;
}
export function restHook(biome,guarded,groups=archived(biome)){
 let text=cityHook();
 const edit=(a,b)=>{text=replaceOnce(text,a,b)};
 if(biome==='wall'){
   edit("window.__BIOME__==='city'&&!!cap.world.passageTrial","window.__BIOME__==='wall'");
   edit('Start in City','Start in Wall');
   edit('cap.go("passageRun-day",true)','cap.go("gate",true)');
 }
 // Never guess the damage labels for detached rows. Match the native
 // body ranges to the previous live capture before using its part IDs.
 edit('const seen=new Set(),latest=new Map();',
  'const seen=new Set(),latest=new Map(),original='+JSON.stringify(groups)+';');
 edit("for(const [i,d] of group.entries())",`
      const g=original.find(g=>g.kind===kind);
      ok(g&&g.head===group[0].first&&g.end===g.head+group.length&&g.parts.length===group.length,'Body changed '+kind);
      for(const [i,d] of group.entries())`);
 if(!guarded){
   edit('!!guard===trial&&(!trial||guard.enabled&&!guard.invalid)','trial&&!guard');
   edit('d.live===undefined&&d.back===undefined&&d.count===1','d.live===0&&d.back===0&&d.count===1');
   edit('d.live===undefined&&d.back===undefined&&!latest.has(d.first)','d.live===0&&d.back===0&&!latest.has(d.first)');
   edit('if(trial){\n      ok(guard.enabled', 'if(guard){\n      ok(guard.enabled');
   edit('if(guard)guard.enabled=on;',`
        // Diagnostic only. No game tick between the two submissions.
        // Never rewrite a launched owner, loose prop or effect.
        for(const first of cold){
          const d=byIndex.get(first);
          ok(!latest.has(first)&&!seen.has(name(d)),'Tried to change a used row');
          d.live=d.back=on?0:undefined;
        }`);
   edit('if(guard){\n          const g=guard.inspect().groups.find','{\n          const g=original.find');
   edit('ok(!trial||r.groups.every','ok(!guard||r.groups.every');
   edit("mode:trial?'trial':'control'","mode:'rest'");
   edit('if(guard)guard.enabled=success;',`
      if(!success)for(const d of active)if(!seen.has(name(d))&&!latest.has(d.first)&&!d.live&&!d.back)
        d.live=d.back=undefined;`);
 }
 return text;
}
export async function idleRest({ev,S,out,biome,pages,cost=false,moving=false}){
 assert(['city','wall'].includes(biome));
 const guarded=pages===(biome==='city'?city:wall)+'/trial/pages';
 assert(guarded||pages===base+'/'+biome+'/pages','Use a frozen T-067 or T-054 page');
 const groups=archived(biome),method=guarded?'guard':'rest';
 if(cost){
   const {timeRest}=await import('./idle-rest-time.mjs');
   return timeRest({ev,out,biome,moving,guarded,groups});
 }
 const archive=ledger(),state={biome,method,pass:false,shots:{parked:{},scout:{},retired:{}},vehicles:{}};
 const record=()=>save(join(out,'idle-rest.json'),state);
 const call=async expr=>{
   const v=await ev(expr);
   if(v==null||typeof v==='string')throw Error(String(v).slice(0,1100));
   return v;
 };
 const photo=async k=>{
   const {data}=await S('Page.captureScreenshot',{format:'jpeg',quality:88});
   assert(data?.length>5000);writeFileSync(join(out,'idle-'+k+'.jpg'),Buffer.from(data,'base64'));
 };
 const visit=async phase=>{
   for(const k of names(biome)){
     const op=phase==='scout'?'at':'parked';
     const row=state.shots[phase][k]=await call('__idleCheck.'+op+'('+JSON.stringify(k)+')');
     record();
     let ref=archive.results[k];
     if(biome==='wall'){
       const [x,y,z]=wallEyes[k];
       ref={...archive.results[angles[0]],pose:{x,y,z,yaw:0,pitch:-14,fov:64}};
     }
     validateAngle(row,phase,ref,true);
     console.log(k,phase,row.cached.without.settled,row.cached.with.settled);
   }
 };
 try{
   state.start=await call(restHook(biome,guarded,groups)+'(true)');
   assert.deepEqual(state.start.size,[1920,1080]);assert.equal(state.start.models,680);
   assert.deepEqual(state.start.kinds,ids);
   await visit('parked');await visit('scout');
   for(const k of ids){
     const r=state.vehicles[k]=await call('__idleCheck.switchTo('+JSON.stringify(k)+')');
     await photo(k);record();
     assert(r.accepted.near&&r.accepted.eye,k+' failed the depth check');
     if(k==='scout'){
       state.impact=await call('__idleCheck.impact()');await photo('impact');record();
       assert(state.impact.damage.parts.length);
       state.repair=await call('__idleCheck.repair()');record();
     }
   }
   state.stop=await call('__idleCheck.complete()');
   assert.equal(state.stop.allRetired,12);assert.deepEqual(state.stop.errors,[]);
   await visit('retired');
   state.pass=true;
 }catch(e){state.error=String(e);throw e}
 finally{
   record();
   await ev('window.__idleCheck?.restore('+state.pass+');if(window.__idleFleet&&!'+state.pass+')__idleFleet.enabled=false;true');
 }
 return state;
}
