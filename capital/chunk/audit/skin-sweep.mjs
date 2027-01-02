// B18 private T-051 controls only. Runs after the uninstrumented 1080p readings.
// Match both paths at sub-metre intervals. Replay all discarded draws against
// the finished opaque eye pass, separately from the photographed runs.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

export function paths(){
  const {bridge}=JSON.parse(readFileSync(new URL('../../research/wall-exchange.json',import.meta.url)));
  const h=new Map(bridge.points.map(([x,v,y])=>{assert.equal(v,bridge.v);return [x,y]}));
  const deck=x=>{const f=Math.floor(x);return h.get(f)+(x-f)*(h.get(f+1)-h.get(f))};
  const segment=(label,size,fn)=>Array.from({length:size*4+1},(_,i)=>{
    const s=i/4,[x,y,z,yaw,pitch]=fn(s);
    return {x,y,z,yaw,pitch,fov:64,dist:0,label,s};
  });
  return [
    segment('gate',150,s=>[0,14,6360+970-s,0,-14]),
    segment('bridge',200,s=>[100-s,10+deck(100-s)+1.75,6360+bridge.v,90,0])
  ];
}
// All objects below are local to the disposable headless review tab. No
// patched GPU methods are installed during timing or the photographed pass.
export function installSurvey(trial,rails=false,tracePasses=false){
  const cap=window.__cap,{E}=cap,skin=rails?window.__farRails:window.__skinTrial;
  if(!!skin!==trial||skin?.invalid||(trial&&(rails?!(skin.rangeCount>0):skin.coreCount!==973)))throw Error('Unexpected trial state '+skin?.invalid);
  const size=E.size,draw=E.draw,dev=E.dev;
  const check=(b,s)=>{if(!b)throw Error(s)};
  E.size=()=>size.call(E,1920,1080,1);
  E.size();
  let active=false,probe=false,query,idx=0,total=0,oldBegin,oldEnd,pass;
  const c=GPUCommandEncoder.prototype,p=GPURenderPassEncoder.prototype;
  // One extra positive control per frame queries the normal scene. A missing
  // or empty readback is a failed test even if the second counter says zero.
  function arm(n){
    check(skin&&n>0&&n*2<=8192&&!probe,'Bad proof parameters');
    query=dev.createQuerySet({type:'occlusion',count:2*n});
    oldBegin=c.beginRenderPass;oldEnd=p.end;idx=0;total=0;probe=true;
    skin.replay=[];
    c.beginRenderPass=function(desc){
      if(!active||desc.colorAttachments.length!==3||!desc.depthStencilAttachment)
        return oldBegin.apply(this,arguments);
      check(!pass&&idx<n,'Unexpected eye pass');
      pass=oldBegin.call(this,{...desc,occlusionQuerySet:query});
      pass.beginOcclusionQuery(idx*2);
      return pass;
    };
    p.end=function(){
      if(this===pass){
        const a=skin.replay;
        check(a.length%5===0&&a.every(Number.isInteger),'Incomplete replay');
        this.endOcclusionQuery();this.beginOcclusionQuery(idx*2+1);
        for(let i=0;i<a.length;i+=5)this.drawIndexed(a[i],a[i+1],a[i+2],a[i+3],a[i+4]);
        this.endOcclusionQuery();total+=a.length/5;pass=null;idx++;
      }
      return oldEnd.apply(this,arguments);
    };
  }
  async function resolve(){
    check(probe&&idx&&query.count===idx*2,'Unrecorded camera samples');
    c.beginRenderPass=oldBegin;p.end=oldEnd;delete skin.replay;probe=false;
    const bytes=16*idx,read=dev.createBuffer({size:bytes,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
    const dst=dev.createBuffer({size:bytes,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC});
    try{
      const enc=dev.createCommandEncoder();
      enc.resolveQuerySet(query,0,2*idx,dst,0);
      enc.copyBufferToBuffer(dst,0,read,0,bytes);
      dev.queue.submit([enc.finish()]);
      await read.mapAsync(GPUMapMode.READ);
      const counts=new BigUint64Array(read.getMappedRange()),visible=[],empty=[];
      for(let k=0;k<idx;k++){
        if(!counts[k*2])empty.push(k);
        if(counts[k*2+1])visible.push(k);
      }
      return {frames:idx,total,empty,visible};
    }finally{read.destroy();dst.destroy();query.destroy()}
  }
  let pending=null;
  E.draw=function(cam,t){
    if(!pending)return draw.call(E,cam,t);
    const job=pending;
    try{
      const cur=job.poses[job.i++];
      // During a live move, retain the lens that the pilot passed to E.draw.
      // Scripted sweeps still set and independently verify the camera.
      if(!cur.pilot){Object.assign(cap.cam,cur);Object.assign(cap.goal,cur)}
      const lens=cur.pilot?cam:cap.lens(),before=idx;
      if(cur.pilot)check(cap.me.on&&cap.pilot.kind===cur.pilot,'Pilot changed');
      else check(lens.eye.every((x,i)=>Math.abs(x-[cur.x,cur.y,cur.z][i])<1e-4),'Camera displaced');
      if(probe)skin.replay.length=0;
      active=true;
      draw.call(E,lens,t);
      active=false;
      const row=rails&&trial?{enabled:skin.active,eye:skin.eye,skipped:skin.copies,triangles:skin.saved}:skin?.frames.at(-1);
      if(trial)check(row?.enabled&&row.eye.every((v,i)=>v===lens.eye[i]),'Unexpected fallback '+skin.invalid);
      if(probe)check(idx===before+1&&skin.replay.length===row.skipped*5,'Not all skips replayed');
      job.rows.push([cur.s,E.batches,E.tris,row?.skipped||0,row?.triangles||0,row?.ms||0]);
      if(tracePasses)job.rows.at(-1).push(window.readPassCounts().last);
      if(cur.pilot){
        const {x,y,z}=cap.pilot.d;
        job.rows.at(-1).push(t,x,y,z,...lens.eye,...lens.fwd);
      }
      if(job.i===job.poses.length){pending=null;job.resolve(job.rows)}
    }catch(e){active=false;pending=null;job.reject(e)}
  };
  window.__sweep={
    start(poses){
      check(!pending&&poses.length,'Concurrent sweep');
      return new Promise((resolve,reject)=>pending={poses,resolve,reject,i:0,rows:[]});
    },
    arm,resolve,
    restore(){E.size=size;E.draw=draw;return true}
  };
  return true;
}

function batches(route){
  const groups=[];
  for(let i=0;i<route.length;i+=40)groups.push(route.slice(i===0?0:i-39,i+1));
  return groups;
}
function checkProof(result,rows){
  assert.equal(result.frames,rows.length);
  assert.equal(result.total,rows.reduce((t,r)=>t+r[3],0));
  assert.deepEqual(result.empty,[],'Empty control occlusion query');
  assert.deepEqual(result.visible,[],'At least one dropped panel passed the depth test');
}
export async function wallSweep({ev,S,out,trial}){
  const exec=async s=>{
    const value=await ev(s);
    if(typeof value==='string'&&value.startsWith('ERR '))throw Error(value);
    return value;
  };
  const save=(k,x)=>writeFileSync(join(out,k+'.json'),JSON.stringify(x)+'\n');
  assert.equal(await exec('('+installSurvey.toString()+')('+trial+')'),true);
  const start=poses=>exec('__sweep.start('+JSON.stringify(poses)+')');
  const settle=async (base,pose)=>{
    assert.equal(await exec('__cap.go('+JSON.stringify(base)+',true)'),true);
    await exec('__cap.E.cut()');
    await start(Array(16).fill(pose));
  };
  const legs=paths();
  for(const route of legs){
    const key=route[0].label,rows=[];
    await settle(key==='gate'?'gate':'exchangeLink',route[0]);
    for(const group of batches(route)){
      const moved=await start(group);
      assert.equal(moved.length,group.length);
      rows.push(...moved);
      const name=key+'-'+String(group.at(-1).s).padStart(3,'0');
      const image=await S('Page.captureScreenshot',{format:'jpeg',quality:91});
      assert(image?.data?.length>5000);
      writeFileSync(join(out,name+'.jpg'),Buffer.from(image.data,'base64'));
    }
    assert.equal(rows.length,route.length);
    save(key+'.sweep',{route,rows});
    console.log(key,rows.length,'moving frames',batches(route).length,'captures');
  }
  // The validator draws again after measuring. Running this during the
  // photographs or timings would hide the very problem we are looking for.
  if(trial){
    const fixed=[];
    for(const key of ['neon','gate','exchangeGate']){
      assert.equal(await exec('__cap.go('+JSON.stringify(key)+',true)'),true);
      const a=await exec('(({x,y,z,dist,yaw,pitch,fov})=>({x,y,z,dist,yaw,pitch,fov}))(__cap.cam)');
      fixed.push(Array(16).fill({...a,s:0,label:key+'Fixed',base:key}));
    }
    const result=[];
    for(const route of [...legs,...fixed]){
      const key=route[0].label,base=route[0].base||(key==='gate'?'gate':'exchangeLink');
      await settle(base,route[0]);
      await exec('__sweep.arm('+route.length+')');
      const rows=await start(route);
      const proof=await exec('__sweep.resolve()');
      save(key+'.proof',{proof,rows});
      result.push({key,proof});
      console.log(key,proof);
      checkProof(proof,rows);
    }
    assert(result.reduce((n,r)=>n+r.proof.total,0)>0,'No skips measured');
    save('proof',result);
  }
  assert.equal(await exec('__sweep.restore()'),true);
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.equal(process.argv[2],'--self-test');
  const [gate,bridge]=paths();
  assert.deepEqual(gate[0],{x:0,y:14,z:7330,yaw:0,pitch:-14,fov:64,dist:0,label:'gate',s:0});
  assert.equal(gate[120].z,7300);
  assert.equal(bridge[400].x,0);
  assert.equal(bridge[400].y,18.15);
  for(const route of [gate,bridge]){
    assert.deepEqual(batches(route).flat(),route);
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i];
      assert(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<=.251);
    }
    assert(batches(route).every(group=>!(group.at(-1).s%10)));
  }
  const rows=[[0,5000,500000,123]],good={frames:1,total:123,empty:[],visible:[]};
  checkProof(good,rows);
  for(const bad of [{total:122},{empty:[0]},{visible:[0]},{frames:0}])assert.throws(()=>checkProof({...good,...bad},rows));
  console.log('Gate 150 m, bridge 200 m, 1,402 poses and 37 matched images. Four deliberate failures caught.');
}
