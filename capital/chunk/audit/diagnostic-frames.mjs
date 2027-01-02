// Runs in the look.mjs capture page without modifying the normal renderer.
// A headless diagnostic never supplies the visible-play acceptance numbers.
export function diagnosticFrames(E){
  if(E.frameSample)return Promise.reject(Error('A frame sampler is already active'));
  return new Promise(resolve=>{
    const size=E.size,frames=[],triangles=[],calls=[],gpu=[];
    let prev,n=0,resolution;
    const q=(a,p)=>a.length?+a.slice().sort((a,b)=>a-b)[Math.ceil(a.length*p)-1].toFixed(3):null;
    function end(error){
      E.frameSample=null;E.size=size;clearTimeout(timeout);
      resolve({kind:'headless only',error,frames:frames.length,medianMs:q(frames,.5),p95Ms:q(frames,.95),
        medianTriangles:q(triangles,.5),medianCalls:q(calls,.5),gpuCount:gpu.length,gpuP95Ms:q(gpu,.95),
        resolution,errors:E.errs?.length||0});
    }
    const timeout=setTimeout(()=>end('Frame sample timed out'),55000);
    // main.fit() calls E.size on every frame with its adaptive scale.
    // Hold the internal render target only during this measurement.
    E.size=()=>size.call(E,1920,1080,1);
    try{E.size()}catch(e){end(e.message);return}
    E.frameSample={
      submit(t,tr,dc,w,h){
        resolution=[w,h];
        const dt=t-prev;prev=t;
        if(++n<=30)return false;
        if(w!==1920||h!==1080||!(dt>0)){end('Unexpected resolution or clock');return false}
        frames.push(dt);triangles.push(tr);calls.push(dc);
        if(frames.length===120){end(null);return false}
        return true;
      },
      gpu(ms){if(Number.isFinite(ms)&&ms>0)gpu.push(ms)}
    };
  });
}
