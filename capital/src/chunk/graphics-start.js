// A timed-out WebGPU request cannot be cancelled. Keep a late result
// eligible during fallback, then release any device that lost the race.
// https://developer.mozilla.org/en-US/docs/Web/API/GPUAdapter/requestDevice
export async function openGraphics(gpu,phase,{delay=12000,requiredBytes=0,storage=0}={}){
  if(!gpu)throw Error('This browser has no WebGPU.');
  let closed=false,granted;
  async function acquire(fallback){
    const ad=await gpu.requestAdapter(fallback?{}:{powerPreference:'high-performance'});
    if(closed)return;
    if(!ad)throw Error('No graphics adapter available.');
    if(!fallback)phase('Opening the graphics device');
    const timing=!fallback&&ad.features.has('timestamp-query');
    // The second attempt asks only for limits above baseline that the
    // actual mesh and storage buffers require, rounded up to whole MiB.
    const extra={},mib=2**20,buffer=Math.max(requiredBytes,storage);
    if(buffer>256*mib)extra.maxBufferSize=Math.ceil(buffer/mib)*mib;
    if(storage>128*mib)extra.maxStorageBufferBindingSize=Math.ceil(storage/mib)*mib;
    const dev=await ad.requestDevice(fallback?(Object.keys(extra).length?{requiredLimits:extra}:{}):{
      requiredFeatures:timing?['timestamp-query']:[],
      requiredLimits:{
        maxStorageBufferBindingSize:Math.min(ad.limits.maxStorageBufferBindingSize,1<<30),
        maxBufferSize:Math.min(ad.limits.maxBufferSize,1<<30)
      }
    });
    if(closed||granted){dev.destroy();return}
    return granted={dev,timing};
  }
  let timer;
  const timeout=()=>new Promise(resolve=>{timer=setTimeout(resolve,delay)});
  try{
    phase('Connecting to WebGPU');
    const first=acquire(false);
    const result=await Promise.race([first.catch(()=>null),timeout()]);
    clearTimeout(timer);
    if(result)return result;
    phase('Retrying without GPU timestamps');
    const attempts=Promise.any([first,acquire(true)]);
    const recovered=await Promise.race([attempts,timeout()]).catch(e=>{
      throw Error(e.errors?.at(-1)?.message||e.message);
    });
    if(!recovered)throw Error('WebGPU did not respond. Reload the page or reopen the browser to retry.');
    return recovered;
  }finally{closed=true;clearTimeout(timer)}
}
