// Serialized by the look.mjs sampler into the WebGPU page. One
// window has no indexed-call wrappers. The second pays for them explicitly.
export async function samplePark(E,env=globalThis){
  if(E.frameSample||E.parkTimer!==9)throw Error('Expected the B9 profile page and an idle sampler');
  const now=()=>env.performance.now(),N=120,warm=30,stride=96;
  const statistic=a=>{
    if(!a.length||!a.every(Number.isFinite))throw Error('Invalid timing sample');
    const sorted=[...a].sort((x,y)=>x-y),p=q=>sorted[Math.ceil(a.length*q)-1];
    return {mean:a.reduce((x,y)=>x+y)/a.length,median:p(.5),p95:p(.95)};
  };
  const table=(rows,keys)=>Object.fromEntries(keys.map(k=>[k,statistic(rows.map(r=>r[k]))]));
  const totals=(rows,keys)=>keys.reduce((sum,k)=>sum+rows.reduce((n,r)=>n+r[k],0),0);
  const src=E.size;
  let glock;
  // Sweep all timestamp boundaries. Coverage unions repeated passes
  // (especially bloom levels). A shared interval is booked once and
  // is never arbitrarily attributed to either overlapping pass.
  function cover(ranges,key,origin,end){
    const events=new Map([[origin,[]],[end,[]]]);
    const covered={},exclusive={},live=new Map();
    for(const [name,a,b] of ranges){
      const id=key(name);
      covered[id]=exclusive[id]=0;
      for(const [t,d] of [[a,1],[b,-1]]){
        if(!events.has(t))events.set(t,[]);
        events.get(t).push([id,d]);
      }
    }
    const ticks=[...events.keys()].sort((a,b)=>a-b);
    let shared=0,idle=0,previous=ticks[0];
    for(const t of ticks){
      const dt=t-previous;
      if(!live.size)idle+=dt;
      else{
        if(live.size>1)shared+=dt;
        for(const id of live.keys()){
          covered[id]+=dt;
          if(live.size===1)exclusive[id]+=dt;
        }
      }
      for(const [id,d] of events.get(t)){
        const count=(live.get(id)??0)+d;
        if(count)live.set(id,count);else live.delete(id);
      }
      previous=t;
    }
    const envelope=ticks.at(-1)-ticks[0],sum=Object.values(exclusive).reduce((a,b)=>a+b,0);
    if(live.size||sum+shared+idle!==envelope)throw Error('GPU coverage did not close');
    const ms=obj=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,v/1e6]));
    return {envelope:envelope/1e6,union:(envelope-idle)/1e6,shared:shared/1e6,idle:idle/1e6,
      covered:ms(covered),exclusive:ms(exclusive)};
  }
  function averageCoverage(data,level){
    const frames=data.map(g=>g.coverage[level]);
    const avg=fn=>frames.reduce((sum,row)=>sum+fn(row),0)/frames.length;
    const names=[...new Set(frames.flatMap(r=>Object.keys(r.exclusive)))];
    const result={};
    for(const k of ['envelope','union','shared','idle'])result[k]=avg(r=>r[k]);
    for(const k of ['covered','exclusive'])
      result[k]=Object.fromEntries(names.map(name=>[name,avg(r=>r[k][name]??0)]));
    return result;
  }
  function unpack(rows,values){
    const categories={shade1:'shadows',shade2:'shadows',bounce:'indirect',gather:'indirect',
      solids:'geometry',velocity:'motion',mistbits:'motion',glass:'glass',gaps:'screen',
      gapsoft:'screen',mist:'screen',light:'screen',lens:'screen',temporal:'screen',rush:'screen',
      down:'screen',up:'screen',film:'screen'};
    for(const [j,r] of rows.entries()){
      const valuesAt=j*stride,last=valuesAt+r.marks.length*2-1;
      const gpu=r.gpu={span:Number(values[last]-values[valuesAt])/1e6,shadows:0,indirect:0,
        geometry:0,motion:0,glass:0,screen:0,passSum:0,passes:{}};
      if(!(gpu.span>0&&gpu.span<5000))throw Error('Invalid GPU timestamp span at '+j);
      const relative=k=>Number(values[k]-values[valuesAt]);
      const ranges=gpu.intervalsNs=[];
      for(const [i,name] of r.marks.entries()){
        const a=valuesAt+i*2,ms=Number(values[a+1]-values[a])/1e6;
        if(!categories[name]||ms<0||ms>5000)throw Error('Invalid GPU pass '+name+' at '+j);
        ranges.push([name,relative(a),relative(a+1)]);
        gpu.passes[name]=(gpu.passes[name]??0)+ms;
        gpu[categories[name]]+=ms;
        gpu.passSum+=ms;
      }
      gpu.residual=gpu.span-gpu.passSum;
      gpu.coverage={pass:cover(ranges,k=>k,0,relative(last)),group:cover(ranges,k=>categories[k],0,relative(last))};
    }
    const data=rows.map(r=>r.gpu),names=new Set(rows.flatMap(r=>r.marks));
    const byPass={};
    for(const name of names){
      const active=data.filter(g=>name in g.passes).map(g=>g.passes[name]);
      byPass[name]={activeFrames:active.length,activeMs:statistic(active),
        amortizedMeanMs:active.reduce((a,b)=>a+b)/N};
    }
    const groups=['shadows','geometry','screen','indirect','motion','glass'];
    const total=totals(data,['passSum']);
    if(total<=0)throw Error('No positive GPU durations');
    return {frames:rows.length,ms:table(data,[...groups,'span','passSum','residual']),
      coverageMeanMs:{pass:averageCoverage(data,'pass'),group:averageCoverage(data,'group')},
      percentOfTimedPasses:data.some(g=>g.coverage.pass.union+.000001<g.passSum)?null:
        Object.fromEntries(groups.map(k=>[k,100*totals(data,[k])/total])),byPass};
  }
  async function windowOf(indexed){
    const rows=[],gpu=E.hasTimestamps&&!indexed;
    const proto=env.GPURenderPassEncoder.prototype,draw=proto.drawIndexed;
    let buffer,current,block,previous,n=0,timeout,failed;
    const error=message=>{failed??=message;};
    const alarm=new Promise((_,reject)=>{timeout=env.setTimeout(()=>reject(Error('Park frame sample timed out')),60000);});
    try{
      if(gpu)buffer=E.dev.createBuffer({label:'B9 complete pass times',size:stride*8*N,
        usage:env.GPUBufferUsage.COPY_DST|env.GPUBufferUsage.MAP_READ});
      // The empty adjacent timer pair estimates timer quantisation and
      // the cost of reading the clock. Preserve the signed difference.
      if(indexed)proto.drawIndexed=function(){
        if(!block)return Reflect.apply(draw,this,arguments);
        const t0=now();
        const value=Reflect.apply(draw,this,arguments);
        const t1=now(),t2=now();
        block.api+=t1-t0;block.blank+=t2-t1;block.observed++;
        return value;
      };
      const done=new Promise((resolve,reject)=>{
        const observer={
          start(w,h,cam,frame){
            if(current||block)error('Unfinished CPU frame');
            if(n<warm)return;
            current={frame,start:now(),width:w,height:h,eye:Array.from(cam.eye),fwd:Array.from(cam.fwd),
              fov:cam.fov,groups:{},calls:0,triangles:0,api:0,blank:0,drawLoop:0};
          },
          begin(name,triangles,calls){
            if(!current)return;
            if(block||current.groups[name])error('Unexpected solids group '+name);
            block=current.groups[name]={api:0,blank:0,observed:0,triangles,calls,start:now()};
          },
          end(triangles,calls){
            if(!current)return;
            const t=now();
            if(!block){error('Unpaired solids group');return;}
            block.loop=t-block.start;delete block.start;
            block.triangles=triangles-block.triangles;block.calls=calls-block.calls;
            if(indexed&&block.observed!==block.calls)error('Indexed count disagrees with engine');
            current.calls+=block.calls;current.triangles+=block.triangles;
            current.api+=block.api;current.blank+=block.blank;current.drawLoop+=block.loop;
            block=null;
          },
          copy(enc,qs,qb,marks){
            if(!current)return;
            current.marks=marks.slice();
            if(marks.length*2>stride){error('Timestamp capacity exceeded');return;}
            if(gpu){
              enc.resolveQuerySet(qs,0,marks.length*2,qb,0);
              enc.copyBufferToBuffer(qb,0,buffer,rows.length*stride*8,marks.length*16);
            }
            current.finishStart=now();
          },
          queue(){if(current)current.queueStart=now();}
        };
        E.frameSample={park:observer,submit(time,tris,calls,w,h){
          const dt=time-previous;previous=time;
          if(++n<=warm)return false;
          const r=current;
          if(!r||!r.marks||block||!Number.isFinite(r.queueStart)||!Number.isFinite(r.finishStart))
            error('Missing frame hooks');
          else if(w!==1920||h!==1080||r.width!==w||r.height!==h||E.w!==w||E.h!==h||!(dt>0))
            error('Expected a 1920 x 1080 internal target and output');
          else if(r.calls!==calls||Math.abs(r.triangles-tris)>.1||calls<=0||!r.groups.solids||!r.groups.shade1)
            error('Indexed counters did not reconcile');
          else if(r.marks[0]!=='shade1'||r.marks.at(-1)!=='film'||!r.marks.includes('temporal'))
            error('Incomplete render passes');
          else if(rows.length&&r.frame!==rows.at(-1).frame+1)error('Nonconsecutive frames');
          if(failed){E.frameSample=null;reject(Error(failed));return false;}
          r.interval=dt;r.cpu=time-r.start;r.queue=time-r.queueStart;r.finish=r.queueStart-r.finishStart;
          r.adjustedApi=r.api-r.blank;
          delete r.start;delete r.queueStart;delete r.finishStart;
          rows.push(r);current=null;
          if(rows.length===N){E.frameSample=null;resolve();}
          return false;
        }};
        glock=E.frameSample;
      });
      await Promise.race([done,alarm]);
      let times=null;
      if(buffer){
        await Promise.race([buffer.mapAsync(env.GPUMapMode.READ),alarm]);
        const t=new BigUint64Array(buffer.getMappedRange());
        if(t.length!==stride*N)throw Error('Incorrect readback size');
        times=unpack(rows,t);buffer.unmap();
      }
      const effects=['shade1','shade2','bounce','solids'];
      const groups=Object.fromEntries(effects.map(name=>{
        const seen=rows.flatMap(r=>r.groups[name]?[r.groups[name]]:[]);
        return [name,{frames:seen.length,active:seen.length?table(seen,['calls','triangles','loop']):null}];
      }));
      const cpu=table(rows,['interval','cpu','drawLoop','finish','queue']);
      if(indexed)Object.assign(cpu,table(rows,['api','blank','adjustedApi']));
      const api=indexed?{rawMs:cpu.api.mean,emptyMs:cpu.blank.mean,adjustedMs:cpu.adjustedApi.mean,
        adjustedNsPerCall:totals(rows,['adjustedApi'])*1e6/totals(rows,['calls'])}:null;
      const anchor=rows[0],drift=k=>Math.max(...rows.map(r=>Math.hypot(...r[k].map((x,i)=>x-anchor[k][i]))));
      return {frames:rows.length,pose:{eye:anchor.eye,fwd:anchor.fwd,fovRad:anchor.fov,
        eyeDrift:drift('eye'),directionDrift:drift('fwd')},cpuMs:cpu,indexedApi:api,
        submitted:table(rows,['calls','triangles']),groups,gpu:times,rows};
    }finally{
      env.clearTimeout(timeout);
      if(E.frameSample===glock)E.frameSample=null;
      if(indexed&&proto.drawIndexed!==draw)proto.drawIndexed=draw;
      buffer?.destroy();
    }
  }
  try{
    E.size=()=>src.call(E,1920,1080,1);
    E.size();
    const passes=await windowOf(false),draws=await windowOf(true);
    return {kind:'headless profile only',frames:passes.frames,resolution:[1920,1080],
      timestampQuery:!!E.hasTimestamps,errors:E.errs?.length||0,passes,draws};
  }finally{E.size=src;}
}
