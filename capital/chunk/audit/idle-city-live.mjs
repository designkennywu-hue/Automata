// Private City T-054 profile for look.mjs. No built-page reads. Reuse the
// same pass attribution, damage checks and query brackets as the Wall hook.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {installIdleFleet} from './idle-fleet-live.mjs';
import {angles,run,root,dir,json,save,replaceOnce} from './idle-city-base.mjs';

// Both native captures and the CPU rehearsal use the very same hook text.
// Fail closed on drift in the Wall helper instead of weakening its checks.
export function cityHook(){
  let code=installIdleFleet.toString();
  const edit=(a,b)=>{code=replaceOnce(code,a,b)};
  edit("window.__BIOME__==='wall'","window.__BIOME__==='city'&&!!cap.world.passageTrial");
  edit('Start in Wall','Start in City');
  edit("cap.go('gate',true),'No gate'",'cap.go('+JSON.stringify(run)+',true),"No passage launch"');
  edit('const t=clock,d=cap.pilot.d;','const t=clock,d=kind?cap.pilot.d:null;');
  edit("ok(Number.isFinite(t)&&cap.me.on&&cap.pilot.kind===kind,'Idle pilot '+kind);",
    "ok(Number.isFinite(t)&&(kind?cap.me.on&&cap.pilot.kind===kind:!cap.me.on),'Idle pilot '+kind);");
  edit('xyz:[d.x,d.y,d.z]','xyz:d?[d.x,d.y,d.z]:null,fwd:[...cam.fwd],fov:cam.fov');
  edit('r.body=verify(after[k],body(kind),kind);','if(kind)r.body=verify(after[k],body(kind),kind);');
  edit('window.__idleCheck={at,switchTo,impact,repair,complete,restore};',`
    async function parked(name){
      ok(!cap.me.on&&cap.go(name,true),'No City position '+name);
      await wait(8);
      const cam=structuredClone(cap.lens());
      const r=await paired(null,cam);
      E.cut();return r;
    }
    window.__idleCheck={at,parked,switchTo,impact,repair,complete,restore};`);
  return '('+code+')';
}

// Reject a different source page or camera before launching. The browser
// rows include every baked part, including the 62 unfiltered accessories.
function inventory(){
  const w=window.__cap.world,parts=w.draws.filter(d=>d.mesh.startsWith('drone-'));
  const views=Array.from(document.querySelectorAll('#views button'),b=>b.dataset.s);
  return {copies:w.copies,draws:w.draws.length,start:w.passageTrial?.start,
    launch:views.indexOf('passageRun-day'),views,
    parkedRows:parts.map(d=>[d.mesh,d.first,d.count,...w.data.slice(d.first*12,d.first*12+7)]),
    poses:Object.fromEntries(['drumCourt-day','dinerLane-day'].map(k=>[k,w.shotsExtra?.[k]??w.shots?.[k]])),
    first:Math.min(...parts.map(d=>d.first)),grit:w.draws.find(d=>d.mesh==='dronegrit')?.first,
    parkedRecords:parts.length};
}

export function validateAngle(r,phase,ref,trial){
  const p=ref.pose,a=p.yaw*Math.PI/180,b=p.pitch*Math.PI/180;
  const fwd=[-Math.sin(a)*Math.cos(b),-Math.sin(b),-Math.cos(a)*Math.cos(b)];
  const near=(a,b)=>a.length===b.length&&Math.hypot(...a.map((n,i)=>n-b[i]))<1e-5;
  assert(near(r.eye,[p.x,p.y,p.z])&&near(r.fwd,fwd)&&Math.abs(r.fov-p.fov*Math.PI/180)<1e-5,'Lens shifted');
  assert.deepEqual(r.inner,[1920,1080]);
  const scout=phase==='scout';
  assert.equal(r.kind,scout?'scout':null);
  if(scout)assert(r.altitudeGain>.25&&r.xyz.length===3);
  const expected=phase==='parked'?ref.parkedSavings:scout?ref.scoutSavingsEstimate:{calls:0,triangles:0};
  assert.equal(r.eligibleRows,expected.calls/2);
  for(const k of ['cached','fresh']){
    const frame=r[k];
    for(const pass of ['eye','near'])assert(frame.without[pass].calls>0);
    assert.equal(!!frame.without.far.calls,k==='fresh');
    // Some frames refresh the indirect-light camera independently. Never
    // include it in a settled eye + near comparison to T-060.
    for(const which of trial?['without','with']:['without']){
      const costs=frame[which];
      costs.settled={calls:costs.eye.calls+costs.near.calls,triangles:costs.eye.triangles+costs.near.triangles};
    }
    if(!trial)continue;
    for(const pass of ['eye','near','far','bounce']){
      const active=!!frame.without[pass].calls;
      for(const what of ['calls','triangles'])
        assert.equal(frame.saved[pass][what],active?expected[what]/2:0,phase+' '+pass+' '+what);
    }
    frame.saved.settled={calls:frame.without.settled.calls-frame.with.settled.calls,
      triangles:frame.without.settled.triangles-frame.with.settled.triangles};
    assert.deepEqual(frame.saved.settled,expected);
    if(phase==='retired')assert.deepEqual(frame.with,frame.without);
  }
}

export async function idleCity({ev,S,out,trial}){
  assert.equal(typeof trial,'boolean');
  const reference=json(root+'/inventory.json'),{ledger}=json(dir+'/staged.json');
  const file=join(out,'idle-city.json'),state={trial,shots:{parked:{},scout:{},retired:{}},vehicles:{},pass:false};
  const record=()=>save(file,state);
  const call=async expr=>{
    const v=await ev(expr);
    if(v==null||typeof v==='string')throw Error(String(v).slice(0,1200));
    return v;
  };
  const photo=async k=>{
    const {data}=await S('Page.captureScreenshot',{format:'jpeg',quality:88});
    assert(data?.length>5000);writeFileSync(join(out,'idle-'+k+'.jpg'),Buffer.from(data,'base64'));
  };
  const named=async phase=>{
    for(const name of angles){
      const op=phase==='scout'?'at':'parked';
      const row=state.shots[phase][name]=await call('__idleCheck.'+op+'('+JSON.stringify(name)+')');
      record();validateAngle(row,phase,ledger.results[name],trial);
      console.log(name,phase,'cached HUD',row.cached.without.hud,row.cached.with?.hud,'saved',row.cached.saved?.settled);
    }
  };
  try{
    const inv=await call('('+inventory.toString()+')()');
    for(const k of Object.keys(inv))assert.deepEqual(inv[k],reference[k],'T-060 '+k);
    state.reference={scene:ledger.scene,models:inv.parkedRecords,launch:inv.launch,poses:inv.poses};
    state.start=await call(cityHook()+'('+trial+')');
    assert.deepEqual(state.start.size,[1920,1080]);assert.equal(state.start.models,ledger.owned);
    await named('parked');await named('scout');
    for(const k of state.start.kinds){
      const row=state.vehicles[k]=await call('__idleCheck.switchTo('+JSON.stringify(k)+')');
      await photo(k);record();
      assert(row.accepted.near&&row.accepted.eye,k+' failed native depth checks');
      if(k==='scout'){
        state.impact=await call('__idleCheck.impact()');await photo('impact');record();
        state.repair=await call('__idleCheck.repair()');record();
      }
    }
    state.stop=await call('__idleCheck.complete()');
    assert.equal(state.stop.allRetired,12);assert.deepEqual(state.stop.errors,[]);
    await named('retired');
    state.pass=true;
  }catch(e){state.error=String(e);throw e}
  finally{
    record();
    await ev('window.__idleCheck?.restore('+state.pass+');if(window.__idleFleet&&!'+state.pass+')__idleFleet.enabled=false;true');
  }
  return state;
}
