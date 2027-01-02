// Single disposable Wall 8 tab. This instrumented check must run separately
// from timing and play. The staged pages themselves do not patch WebGPU.
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

export function installIdleFleet(trial){
  const cap=window.__cap,E=cap.E,dev=E.dev,guard=window.__idleFleet;
  const ok=(b,msg)=>{if(!b)throw Error(msg)};
  const kinds=['scout','crawl','strike','prowl','rover','dash','valkyrie','car','vacuum','delivery','palm','taxi'];
  ok(window.__BIOME__==='wall'&&!cap.me.on&&!E.frameSample,'Start in Wall camera mode without sampling');
  ok(!!guard===trial&&(!trial||guard.enabled&&!guard.invalid),'Wrong trial or failed setup '+guard?.invalid);
  const key=(code,on)=>document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));
  const wait=async n=>{for(let k=0;k<n;k++)await new Promise(requestAnimationFrame)};
  const name=d=>d.mesh.split('-')[1];
  const model=cap.world.draws.filter(d=>d.mesh.startsWith('drone-'));
  const active=model.filter(d=>kinds.includes(name(d))),byIndex=new Map(model.map(d=>[d.first,d]));
  const seen=new Set(),latest=new Map();
  for(const kind of kinds){
    const group=active.filter(d=>name(d)===kind);
    ok(document.querySelector('#drones button[value="'+kind+'"]')&&group.length>0,'No button/rows '+kind);
    for(const [i,d] of group.entries())ok(d.mesh==='drone-'+kind+'-'+i&&d.first===group[0].first+i&&
      d.live===undefined&&d.back===undefined&&d.count===1,'Missing parked span '+kind);
  }
  const draw=E.draw,size=E.size,many=E.moveMany,move=E.move;
  const body=kind=>model.filter(d=>name(d)===kind&&d.live>0);
  let clock=null,lastLift=-1e9;
  const tap=(i,a)=>{
    if(i>model.at(-1).first||i*12+a.length<=model[0].first*12)return;
    for(let j=0;j+2<a.length;j+=12)if(byIndex.has(i+j/12))latest.set(i+j/12,[a[j],a[j+1],a[j+2]]);
  };
  async function click(kind){
    const b=document.querySelector('#drones button[value="'+kind+'"]');
    b.click();seen.add(kind);await wait(4);
    ok(cap.me.on&&cap.pilot.kind===kind&&body(kind).length&&b.getAttribute('aria-pressed')==='true','Button failed '+kind);
  }
  // Observe the draw that is already happening. Occlusion queries bracket
  // only this pilot's contiguous body range, with its native depth state.
  const labels=['near','far','bounce','eye','motion'];
  const count=v=>({calls:v.length,triangles:v.reduce((s,a)=>s+a[0]/3*a[1],0)});
  function snap(cam,t,kind,query){
    const ce=GPUCommandEncoder.prototype,pe=GPURenderPassEncoder.prototype;
    const begin=ce.beginRenderPass,end=pe.end,index=pe.drawIndexed;
    const streams=Object.fromEntries(labels.map(k=>[k,[]])),info=new WeakMap();
    let cascades=0,queried=0;
    function finish(p,a){
      if(a?.open){p.endOcclusionQuery();a.open=false;a.closed=true}
    }
    try{
      ce.beginRenderPass=function(desc){
        const n=desc.colorAttachments.length;
        let label='motion';
        if(desc.depthStencilAttachment){
          if(n===0)label=cascades++?'far':'near';
          if(n===2)label='bounce';
          if(n===3)label='eye';
        }
        const q=query?['near','eye'].indexOf(label):-1;
        const p=begin.call(this,q<0?desc:{...desc,occlusionQuerySet:query});
        info.set(p,{label,q});return p;
      };
      pe.drawIndexed=function(indices,instances=1,first=0,base=0,start=0){
        const a=info.get(this);
        if(a){
          streams[a.label].push([indices,instances,first,base,start]);
          if(a.q>=0){
            const d=byIndex.get(start);
            if(d&&name(d)===kind&&d.live>0){
              ok(!a.closed,'Discontinuous body '+kind);
              if(!a.open){this.beginOcclusionQuery(a.q);a.open=true;queried++}
            }else finish(this,a);
          }
        }
        return index.apply(this,arguments);
      };
      pe.end=function(){finish(this,info.get(this));return end.apply(this,arguments)};
      draw.call(E,cam,t);
    }finally{ce.beginRenderPass=begin;pe.end=end;pe.drawIndexed=index}
    ok(!query||queried===2,'Missing query '+kind);
    const costs=Object.fromEntries(labels.map(k=>[k,count(streams[k])]));
    for(const [key,value] of [['calls',E.batches],['triangles',E.tris]]){
      const sum=labels.slice(0,4).reduce((s,k)=>s+costs[k][key],0);
      ok(Math.abs(sum-value)<.1,'HUD mismatch '+key+' '+sum+' vs '+value);
    }
    return {streams,costs:{...costs,hud:{calls:E.batches,triangles:E.tris}}};
  }
  async function resolve(query){
    const bytes=16;
    const read=dev.createBuffer({size:bytes,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
    const dst=dev.createBuffer({size:bytes,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC});
    try{
      const enc=dev.createCommandEncoder();
      enc.resolveQuerySet(query,0,2,dst,0);enc.copyBufferToBuffer(dst,0,read,0,bytes);
      dev.queue.submit([enc.finish()]);await read.mapAsync(GPUMapMode.READ);
      const [near,eye]=new BigUint64Array(read.getMappedRange());
      return {near:!!near,eye:!!eye};
    }finally{read.destroy();dst.destroy()}
  }
  function state(kind){
    const cold=active.filter(d=>!seen.has(name(d)));
    for(const d of cold)ok(d.live===undefined&&d.back===undefined&&!latest.has(d.first),'Unexpected write '+d.mesh);
    const groups=guard?.inspect().groups;
    if(trial){
      ok(guard.enabled&&!guard.invalid,'Unexpected fallback '+guard.invalid);
      for(const g of groups){
        ok(g.eligible===!seen.has(g.kind),'Wrong eligibility '+g.kind);
        ok(g.end-g.head===active.filter(d=>name(d)===g.kind).length,'Count changed '+g.kind);
        if(g.eligible)ok(!g.writes&&!g.reason,'Retired vehicle eligible');
        if(kind===g.kind)ok(g.writes>0,'No pilot upload '+kind);
      }
    }
    return new Set(cold.map(d=>d.first));
  }
  function compare(before,after,cold,k){
    const saved={};
    for(const label of labels){
      const ref=before.streams[label],actual=after.streams[label];
      const removed=ref.filter(a=>cold.has(a[4]));
      const retained=ref.filter(a=>!cold.has(a[4]));
      const expected=label==='motion'?!!E.fx:!!ref.length;
      ok(removed.length===(expected?cold.size:0)&&new Set(removed.map(a=>a[4])).size===removed.length,
        k+' unverified suppression count '+label+' '+removed.length+' expected '+(expected?cold.size:0));
      ok(removed.every(a=>a[1]===1&&a[0]>0),'Mixed or empty omission');
      ok(retained.length===actual.length&&retained.every((a,i)=>a.every((v,j)=>v===actual[i][j])),
        k+' changed retained draw '+label);
      saved[label]=count(removed);
    }
    saved.hud={calls:before.costs.hud.calls-after.costs.hud.calls,triangles:before.costs.hud.triangles-after.costs.hud.triangles};
    return saved;
  }
  function verify(frame,rows,tag){
    const wanted=new Set(rows.map(d=>d.first)),stats={};
    ok(wanted.size>0,tag+' no active rows');
    for(const k of labels){
      if(!frame.streams[k].length&&(k==='bounce'||k==='far'))continue;
      const calls=frame.streams[k].filter(a=>wanted.has(a[4]));
      ok(calls.length===wanted.size&&new Set(calls.map(a=>a[4])).size===wanted.size&&
        calls.every(a=>a[1]===1)&&count(calls).triangles>0,tag+' missing draws '+k);
      stats[k]=count(calls);
    }
    for(const d of rows)ok(latest.has(d.first)&&latest.get(d.first)[1]>-800,tag+' missing transform '+d.mesh);
    return stats;
  }
  async function paired(kind,cam,{photo=false,damage=false}={}){
    await E.idle();
    if(photo||damage)cam=cap.lens();
    const t=clock,d=cap.pilot.d;
    ok(Number.isFinite(t)&&cap.me.on&&cap.pilot.kind===kind,'Idle pilot '+kind);
    const cold=state(kind),query=photo?dev.createQuerySet({type:'occlusion',count:2}):null;
    const record={kind,t,eye:[...cam.eye],focus:[...cam.focus],xyz:[d.x,d.y,d.z],inner:E.inner,eligibleRows:cold.size};
    const take=(on,q)=>{
      if(guard)guard.enabled=on;
      // The uncounted frame changes the far-cascade tag and bounce cell.
      // The next two submissions use the exact target and time, with and
      // without a refresh. Traffic and vehicle writes do not advance.
      draw.call(E,{...cam,focus:cam.focus.map((v,i)=>v+(i?0:8000))},t);
      const fresh=snap(cam,t,kind,q),cached=snap(cam,t,kind);
      ok(fresh.costs.far.calls&&!cached.costs.far.calls,'Shadow cache did not alternate');
      return {fresh,cached};
    };
    try{
      const before=take(false,trial?null:query),after=trial?take(true,query):before;
      for(const k of ['fresh','cached']){
        const r=record[k]={without:before[k].costs};
        if(trial){r.with=after[k].costs;r.saved=compare(before[k],after[k],cold,k)}
        r.body=verify(after[k],body(kind),kind);
      }
      if(kind==='rover'||kind==='dash'){
        record.loose=[];
        for(let i=0;i<5;i++)record.loose.push(verify(after.fresh,body('loose'+i),'prop '+i));
      }
      if(damage){
        const harm=cap.pilot.harm,gone=harm.hurts.parts.flatMap((p,i)=>p.gone?[i]:[]);
        record.damage={gone,scraps:harm.scraps.map(s=>[...s.p])};
        ok(gone.length&&harm.scraps.length,'No detached debris');
        if(guard){
          const g=guard.inspect().groups.find(g=>g.kind===kind);
          const loose=body(kind).filter(d=>gone.includes(g.parts[d.first-g.head]));
          record.damage.draws=verify(after.fresh,loose,'debris');
          record.damage.parts=loose.map(d=>({mesh:d.mesh,xyz:latest.get(d.first)}));
        }
      }
      for(const a of after.fresh.streams.eye){
        const row=byIndex.get(a[4]);if(row)ok(row.live!==0,'Submitted hidden '+row.mesh);
      }
      if(query)record.accepted=await resolve(query);
      ok(!E.errs?.length,'GPU validation error '+E.errs);
      state(kind);return record;
    }finally{query?.destroy()}
  }
  async function at(name){
    ok(cap.go(name,true),'No view '+name);
    await wait(4);const camera=structuredClone(cap.lens());
    await click('scout');
    // Two rapid Space presses across restarts would toggle motors off.
    const delay=360-(performance.now()-lastLift);
    if(delay>0)await new Promise(resolve=>setTimeout(resolve,delay));
    const y=cap.pilot.d.y;
    lastLift=performance.now();key('Space',true);
    try{for(let f=0;f<140&&cap.pilot.d.y<y+.8;f++)await wait(1)}
    finally{key('Space',false)}
    const d=cap.pilot.d;
    ok(!d.off&&!d.landed&&d.y>y+.25,'Scout failed to climb at '+name);
    const row=await paired('scout',camera);
    row.altitudeGain=row.xyz[1]-y;row.home=[...cap.me.home.p];
    ok(row.altitudeGain>.25&&!d.off&&!d.landed,'Scout returned to ground');
    E.cut();return row;
  }
  async function switchTo(k){
    if(k==='scout'){ok(cap.go('gate',true),'No gate');await wait(2)}
    await click(k);
    const r=await paired(k,cap.lens(),{photo:true});await wait(3);return r;
  }
  async function impact(){
    const h=cap.pilot.harm;
    for(let i=0;i<3&&!h.scraps.length;i++)h.injure(44,[1,0,0],false,[-40,0,0]);
    await wait(2);return paired('scout',cap.lens(),{damage:true});
  }
  async function repair(){
    key('KeyP',true);key('KeyP',false);await wait(3);
    const h=cap.pilot.harm;
    ok(!h.scraps.length&&!h.hurts.parts.some(p=>p.gone),'Repair failed');
    return paired('scout',cap.lens());
  }
  async function complete(){
    cap.walk(false);await wait(3);await E.idle();
    ok(!cap.me.on&&active.every(d=>d.live===0),'Unhidden rows after exit');
    const r=guard?.inspect();
    ok(!trial||r.groups.every(g=>!g.eligible&&g.reason&&g.writes>0),'Retired spans became eligible');
    return {allRetired:seen.size,groups:r?.groups,errors:E.errs};
  }
  function restore(success){
    key('Space',false);key('KeyP',false);
    if(guard)guard.enabled=success;
    E.draw=draw;E.size=size;E.moveMany=many;E.move=move;
    cap.walk(false);delete window.__idleCheck;
    return true;
  }
  window.__idleCheck={at,switchTo,impact,repair,complete,restore};
  E.draw=function(cam,t){clock=t;return draw.apply(this,arguments)};
  E.moveMany=function(i,a){tap(i,a);return many.apply(this,arguments)};
  E.move=function(i,a){tap(i,a);return move.apply(this,arguments)};
  E.size=()=>size.call(E,1920,1080,1);E.size();
  return {kinds,groups:guard?.inspect().groups,mode:trial?'trial':'control',size:E.inner,models:active.length};
}

export async function idleFleet({ev,S,out,trial}){
  assert.equal(typeof trial,'boolean');
  const file=join(out,'idle-fleet.json');
  const state={trial,shots:{},vehicles:{},pass:false};
  const save=()=>writeFileSync(file,JSON.stringify(state,null,2)+'\n');
  const call=async expr=>{
    const v=await ev(expr);
    if(v==null||typeof v==='string')throw Error(String(v).slice(0,1200));
    return v;
  };
  const capture=async k=>{
    const {data}=await S('Page.captureScreenshot',{format:'jpeg',quality:88});
    assert(data?.length>5000);
    writeFileSync(join(out,'idle-'+k+'.jpg'),Buffer.from(data,'base64'));
  };
  try{
    state.start=await call('('+installIdleFleet.toString()+')('+trial+')');
    assert.deepEqual(state.start.size,[1920,1080]);
    for(const name of ['neon','gate']){
      const row=state.shots[name]=await call('__idleCheck.at('+JSON.stringify(name)+')');
      console.log('Wall Scout',name,JSON.stringify(['cached','fresh'].map(k=>[k,row[k].without.hud,row[k].with?.hud])));
      save();
    }
    for(const k of state.start.kinds){
      const r=state.vehicles[k]=await call('__idleCheck.switchTo('+JSON.stringify(k)+')');
      await capture(k);save();
      assert(r.accepted.near&&r.accepted.eye,k+' did not pass the native eye and shadow depth tests');
      if(k==='scout'){
        state.impact=await call('__idleCheck.impact()');await capture('impact');save();
        state.repair=await call('__idleCheck.repair()');save();
      }
    }
    state.stop=await call('__idleCheck.complete()');assert.equal(state.stop.allRetired,12);
    assert.deepEqual(state.stop.errors,[]);
    state.pass=true;console.log('12 vehicles and near shadows, damage, repair, loose props, exit',file);
  }catch(e){state.error=String(e);throw e}
  finally{
    save();
    await ev('window.__idleCheck?.restore('+state.pass+');if(window.__idleFleet&&!'+state.pass+')__idleFleet.enabled=false;true');
  }
  return state;
}
