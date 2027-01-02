// Run three windows in one isolated browser. The engine reports the span
// between the first and last timestamp, never a sum of individual passes.
export async function samplePlants(E){
 if(E.plantLimit!==29||E.frameSample||E.omitPlants||!E.hasTimestamps)throw Error('Expected private T-089 page with GPU timestamps');
 const resize=E.size,old=E.profileFixed,blocks=[];
 const stats=values=>{
  const a=values.toSorted((x,y)=>x-y),p=t=>a[Math.ceil(t*a.length)-1];
  return {n:a.length,median:p(.5),p95:p(.95),worst:p(1)};
 };
 try{
  E.profileFixed=true;
  E.size=()=>resize.call(E,1920,1080,1);
  E.size();
  for(const omit of [false,true,false]){
   E.omitPlants=omit;
   const frame=[],cpu=[],gpu=[],calls=[],triangles=[];
   let prev,tick=0;
   await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>end(Error('T-089 sample timed out')),42000);
    const end=err=>{clearTimeout(timeout);E.frameSample=null;if(err)reject(err);else resolve()};
    E.frameSample={
     submit(now,tr,dc,w,h,draw){
      const dt=now-prev;prev=now;
      if(++tick<=60)return false;
      if(w!==1920||h!==1080||!(draw>0&&dt>0&&tr>0&&dc>0)||E.errs?.length){
       end(Error('Invalid internal size, timing or GPU state'));return false;
      }
      frame.push(dt);cpu.push(draw);calls.push(dc);triangles.push(tr);
      if(frame.length===120){end();return false}
      return true;
     },
     gpu(ms){if(Number.isFinite(ms)&&ms>0)gpu.push(ms)}
    };
   });
   if(gpu.length<30)throw Error('Insufficient whole-GPU samples');
   blocks.push({omit,frame:stats(frame),cpu:stats(cpu),gpu:stats(gpu),calls:stats(calls),triangles:stats(triangles)});
  }
  const [a,b,c]=blocks;
  const compare=k=>({spread:Math.abs(a[k].median-c[k].median),saving:Math.min(a[k].median,c[k].median)-b[k].median});
  if(compare('calls').saving<600)throw Error('Unexpected planting coverage at schoolair');
  const cpu=compare('cpu'),gpu=compare('gpu');
  return {kind:'planting upper bound only',frames:360,perBlock:120,warmup:60,errors:E.errs?.length||0,resolution:[1920,1080],blocks,cpu,gpu,
   conclusion:cpu.saving>1+cpu.spread?'Request packing plan review':'Park packing'};
 }finally{
  E.omitPlants=false;E.frameSample=null;E.size=resize;E.profileFixed=old;
 }
}
