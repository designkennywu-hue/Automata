// One cold-start allowance after the adapter/device negotiation. Do not
// restart the clock for each successive group of shaders or pipelines.
// Native compilation cannot be cancelled. Reject the waiting JS work too,
// so late completions cannot resume the remaining stages on a dead device.
export async function startPipelines(dev,show,setup,{budget=90000,host=globalThis}={}){
  const pending=new Set();
  let stage='Preparing graphics',failure,done=false,released=false,finish,reject;
  const stop=new Promise((resolve,fail)=>{finish=resolve;reject=fail});
  function cancel(reason){
    if(done||failure)return;
    const names=[...pending].join(', ');
    failure=Error(reason+' during '+stage+(names?' ('+names+')':'')+'. Reload to retry.');
    reject(failure);
  }
  // The library reloads persisted pages on pageshow. Always release
  // the old device here, including during history navigation.
  function leave(){
    cancel('Page closed');
    host.removeEventListener('pagehide',leave);
    if(!released){released=true; dev.destroy()}
  }
  function phase(text){
    if(failure)throw failure;
    stage=text; show(text);
  }
  async function wait(name,work){
    if(failure)throw failure;
    pending.add(name);
    try{return await Promise.race([work,stop])}
    finally{pending.delete(name)}
  }
  function render(desc){
    return wait((desc.label||desc.vertex.module.label||'render')+' pipeline',dev.createRenderPipelineAsync(desc));
  }
  function compute(desc){
    return wait((desc.label||desc.compute.module.label||'compute')+' pipeline',dev.createComputePipelineAsync(desc));
  }
  const timer=host.setTimeout(()=>cancel('WebGPU timed out after '+Math.round(budget/1000)+' s'),budget);
  host.addEventListener('pagehide',leave);
  dev.lost.then(info=>cancel('WebGPU device lost'+(info.message?' ('+info.message+')':'')));
  try{
    return await Promise.race([stop,Promise.resolve().then(()=>setup({phase,wait,render,compute}))]);
  }catch(error){
    // Sibling promises must stop even when a different shader returned
    // genuine WGSL diagnostics. Let the caller display the original error.
    if(!failure){failure=error; reject(error)}
    leave();
    throw error;
  }finally{
    done=true;
    // Settle the losing race handlers as well, releasing startup resources.
    finish();
    host.clearTimeout(timer);
  }
}
