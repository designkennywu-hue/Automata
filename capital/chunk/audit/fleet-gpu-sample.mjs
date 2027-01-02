// Serialized into one fresh, isolated page by look.mjs. Capture both
// browser callbacks and actual submissions. No screenshot or buffer map
// inside a block. Milliseconds everywhere except relative pass nanoseconds.
export async function sampleFleet({biome,view,cargo,kinds}){
 const cap=window.__cap,E=cap.E,mask=window.__cargoTrial;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 check(window.__BIOME__===biome&&!cap.me.on&&E.fleetProbe===23&&!E.frameSample,'Expected fresh B23 page');
 check(cargo===!!mask&&!mask?.invalid,'Wrong cargo page');
 const rows=cap.world.draws.filter(d=>d.mesh.startsWith('drone-')&&kinds.includes(d.mesh.split('-')[1]));
 check(rows.length===680&&rows.every(d=>d.count===1&&(cargo?d.live===undefined&&d.back===undefined:d.live===0&&d.back===0)),'Vehicle allocation changed');
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms)),now=()=>performance.now();
 const space=down=>document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:'Space',bubbles:true}));
 const raf=window.requestAnimationFrame,size=E.size,gpu=E.hasTimestamps;
 const stride=96,capacity=10000,bytes=stride*8;
 const buffer=gpu?E.dev.createBuffer({size:bytes*capacity,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}):null;
 const result={version:23,biome,view,cargo,gpu,patterns:[],blocks:[]},patterns=new Map();
 let block=null,tick=null,clock=null,issue=null,current=null,index=0,cold=rows,sink=0;
 const flip=on=>{
   if(cargo){mask.enabled=on;return}
   for(const d of cold){
     check(!d.live&&!d.back,'Occupied vehicle');
     d.live=d.back=on?0:undefined;
   }
 };
 // This local integer loop only measures effective single-thread throughput.
 // Never run it in a measured window or interpret its output as a clock rate.
 function speed(){
   const samples=[];
   for(let i=0;i<4;i++){
     let v=123456789;const t=now();
     for(let j=0;j<1500000;j++)v=(Math.imul(v,1664525)+1013904223)|0;
     samples.push(now()-t);sink=(sink+v)|0;
   }
   return samples.slice(1);
 }
 const observer={
   fleet23(enc,qs,qb,marks,cam){
     if(!block)return;
     if(current||index>=capacity||marks.length>48){issue='Probe overflow';return}
     const label=marks.join(' ');
     if(!patterns.has(label)){patterns.set(label,result.patterns.length);result.patterns.push(marks)}
     if(gpu){
       enc.resolveQuerySet(qs,0,marks.length*2,qb,0);
       enc.copyBufferToBuffer(qb,0,buffer,index*bytes,marks.length*16);
     }
     current={i:index++,pattern:patterns.get(label),eye:[...cam.eye]};
   },
   submit(t,tr,calls,w,h){
     if(!block)return false;
     const p=cap.pilot?.d;
     if(!current||!Number.isFinite(clock)||!Number.isFinite(tick)||clock>t||w!==1920||h!==1080||
       cap.me.on!==block.flight||block.flight&&(cap.pilot.kind!=='scout'||p.off||p.landed)){
       issue='Missing probe, bad dimensions, callback or grounded Scout';return false;
     }
     if(cargo&&(mask.invalid||mask.enabled!==block.on||!Number.isSafeInteger(mask.saved)||
       (block.on?mask.saved<=0:mask.saved!==0)))issue='Unverified cargo toggle';
     const r=current;current=null;
     r.raf=tick;r.submit=t;r.cpu=t-clock;r.calls=calls;r.triangles=tr;
     if(block.flight)r.xyz=[p.x,p.y,p.z];
     if(cargo){r.masked=mask.saved;if(Number.isFinite(mask.maskedCalls))r.maskedCalls=mask.maskedCalls}
     block.rows.push(r);
     return false;
   },gpu(){}
 };
 try{
   E.size=()=>size.call(E,1920,1080,1);E.size();
   E.frameSample=observer;
   window.requestAnimationFrame=cb=>raf.call(window,t=>{
     const old=tick,previous=clock;tick=t;clock=now();
     try{return cb(t)}finally{clock=previous;tick=old}
   });
   check(cap.go(view,true),'Absent camera '+view);
   speed();
   for(const on of [false,true]){flip(on);await wait(700)}
   for(const flight of cargo?[false]:[false,true]){
     cold=flight?rows.filter(d=>!d.mesh.startsWith('drone-scout-')):rows;
     check(cold.length===(flight?641:680),'Unexpected Scout span');
     // AB BA BA AB. Each mode occurs equally early and late. Singles are
     // timed by elapsed wall time, with transition frames excluded.
     for(const on of [false,true,true,false,true,false,false,true]){
       await E.idle();
       const calibration=speed();
       if(flight){
         check(cap.go(view,true),'Lost camera');
         document.querySelector('#drones button[value="scout"]').click();
         await wait(200);space(true);
       }
       flip(on);
       await wait(flight?800:200);
       check(!mask?.invalid&&!E.errs.length,'Renderer failed between blocks');
       if(!cargo)check(cold.every(d=>d.live===(on?0:undefined)&&d.live===d.back),'Unexpected hidden owner state');
       const b=block={flight,on,calibration,rows:[],start:now()};
       if(flight)b.home=[...cap.me.home.p];
       await wait(2200);
       b.duration=now()-b.start;block=null;
       if(flight){space(false);cap.walk(false)}
       result.blocks.push(b);
       check(!issue&&!current&&!E.errs.length,issue||E.errs[0]||'Unmatched capture');
     }
   }
   result.sink=sink;
   await E.idle();
   if(gpu){
     await buffer.mapAsync(GPUMapMode.READ,0,index*bytes);
     const raw=new BigUint64Array(buffer.getMappedRange(0,index*bytes));
     for(const b of result.blocks)for(const r of b.rows){
       const offset=r.i*stride,start=raw[offset];
       r.ns=Array.from(raw.subarray(offset,offset+result.patterns[r.pattern].length*2),x=>Number(x-start));
     }
     buffer.unmap();
   }
   check(!E.errs.length,'GPU validation '+E.errs[0]);
   return result;
 }finally{
   block=null;E.frameSample=null;E.size=size;window.requestAnimationFrame=raf;
   if(!cargo){space(false);cap.walk(false);for(const d of cold)if(!d.live&&!d.back)d.live=d.back=0}
   else mask.enabled=false;
   buffer?.destroy();
 }
}
