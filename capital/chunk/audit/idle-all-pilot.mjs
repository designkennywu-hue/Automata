// T-077. Reuse the established T-067 native controller and depth checks.
// Resolve every group at its actual new firstInstance, keeping the order
// and per-part damage labels from the measured browser model.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {ids,read,src,json,save,replaceOnce} from './idle-city-base.mjs';
import {restHook} from './idle-rest-live.mjs';
import {validateAngle} from './idle-city-live.mjs';
export const launch={city:'laneRoad-day',wall:'gate',square:'unpack'};
export function hook(biome,groups){
  assert(biome in launch);
  const code=restHook('wall',false,groups);
  return replaceOnce(replaceOnce(code,"window.__BIOME__==='wall'","window.__BIOME__==="+JSON.stringify(biome)),
    'cap.go("gate",true)','cap.go('+JSON.stringify(launch[biome])+',true)');
}
function browserParts({first,count}){
  const old=json(src+'/chunk/shots/city/idleCity21-trial/idle-city.json').start;
  assert.equal(old.models,count);assert.equal(count,680);
  const offset=first-Math.min(...old.groups.map(g=>g.head));
  return old.groups.map(({kind,parts,head,end})=>({kind,parts,head:head+offset,end:end+offset}));
}
async function exercise(call,biome,groups,state,record,photo){
  const apply=async expr=>{const r=await call(expr);assert(r&&typeof r==='object',String(r).slice(0,1800));return r};
  try{
    state.start=await apply(hook(biome,groups)+'(true)');
    assert.deepEqual(state.start.kinds,ids);
    const angle=JSON.stringify(launch[biome]);
    state.parked=await apply('__idleCheck.parked('+angle+')');
    state.flight=await apply('__idleCheck.at('+angle+')');
    assert(state.flight.altitudeGain>.25);
    for(const k of ids){
      const r=state.vehicles[k]=await apply('__idleCheck.switchTo('+JSON.stringify(k)+')');
      record();assert(r.accepted.eye&&r.accepted.near,k+' failed depth');await photo(k);
      if(['rover','dash'].includes(k))assert.equal(r.loose.length,5);
      if(k==='scout'){
        state.impact=await apply('__idleCheck.impact()');record();
        const {parts,scraps,gone}=state.impact.damage;
        assert(parts.length&&scraps.length&&gone.length);await photo('impact');
        state.repair=await apply('__idleCheck.repair()');record();await photo('repair');
      }
    }
    state.stop=await apply('__idleCheck.complete()');assert.deepEqual(state.stop.errors,[]);assert.equal(state.stop.allRetired,12);
    state.retired=await apply('__idleCheck.parked('+angle+')');
    assert.equal(state.retired.eligibleRows,0);
    assert.deepEqual(state.retired.fresh.with,state.retired.fresh.without);
    state.pass=true;
  }catch(e){state.error=String(e);throw e}
  finally{record();await call('window.__idleCheck?.restore('+state.pass+')')}
}
export async function pilotTest({biome,W,MESH,models,shots,createFleet,w,dropSpot,groups,expected}){
  const source=read(import.meta.dirname+'/idle-city-test.mjs');
  const stub=source.slice(source.indexOf('globalThis.GPUCommandEncoder='),source.indexOf('const start=(new Function'));
  const install=replaceOnce(stub,"globalThis.__BIOME__='city';","globalThis.__BIOME__="+JSON.stringify(biome)+";");
  new Function('W','T','MESH','models','shots','createFleet','w','dropSpot','ids','assert',install)(
    W,undefined,MESH,models,shots,createFleet,w,dropSpot,ids,assert);
  const state={biome,launch:launch[biome],pass:false,vehicles:{},warning:'Offline rehearsal only. Simulated buttons, graphics, depth and audio.'};
  const run=expr=>new Function('return '+expr)();
  await exercise(run,biome,groups,state,()=>{},()=>{});
  for(const [key,phase] of [['parked','parked'],['flight','scout'],['retired','retired']]){
    validateAngle(state[key],phase,{...expected,pose:shots[launch[biome]]},true);
  }
  console.log(biome,launch[biome],state.stop.allRetired,'pilots, detached',state.impact.damage.parts.length,'rows, repaired and closed');
  return state;
}
export async function livePilot({ev,S,out,biome,meta}){
  const state={biome,launch:launch[biome],pass:false,vehicles:{},slot:meta.slot};
  const record=()=>save(join(out,'pilot.json'),state);
  const photo=async k=>{
    const {data}=await S('Page.captureScreenshot',{format:'jpeg',quality:88});
    assert(data?.length>5000);writeFileSync(join(out,'pilot-'+k+'.jpg'),Buffer.from(data,'base64'));
  };
  const groups=browserParts(meta);
  await exercise(ev,biome,groups,state,record,photo);
  for(const [key,n,tr] of [['parked',680,871299],['flight',641,859631],['retired',0,0]]){
    const r=state[key];assert.equal(r.eligibleRows,n);
    for(const p of ['eye','near'])assert.deepEqual(r.cached.saved[p],{calls:n,triangles:tr});
  }
  console.log(biome,'pilot start',state.slot,'passed',state.stop.allRetired,'detached',state.impact.damage.parts.length);
}
