// B36 paper shop. Browser timing and browser counts use separate commands.
// Standalone self-test has no page, GPU, fixture file or live dependencies.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {json,digest} from './idle-city-base.mjs';
export const modes=['0','5','12','24','48','visible'];
const ground=process.argv.some(s=>s==='--ground'||s.startsWith('pages=/tmp/astra-b40/bank/trial-'));
const file=ground?'/tmp/astra-b40/bank/built.json':'/tmp/astra-b39/bank/built.json';
const control='d7c77956d32fff268f41aad4fcb016283145e9acf87f0a70bb1a235563ca3e1e';
function ticket(){
 const b=json(file);
 assert.equal(b.control,control);assert.equal(digest(b.pages+'/city.html'),b.hash);
 assert.equal(b.term,'paper20-night,177.02692386413236,11.82,6807.0789186118245,0,86.7234,-5,58,night');
 assert.equal(b.targets.length,12);
 return b;
}
const views=b=>(ground?['0','visible']:modes).map(k=>b.term.replace('paper20-night','bank-'+k+'-night'));
export function check({biome,opt,views:angles,rest}){
 const b=ticket(),timed=opt('profile')==='lampTiming';
 assert.equal(biome,'city');assert.equal(opt('pages'),b.pages);
 const opts={size:'1920x1080',rain:'off',seed:'8',pages:b.pages,
 ...timed?{profile:'lampTiming',sample:'1',bank:opt('bank')}:{profile:'lampCheck',passes:'1',fixed:'1'}};
 if(timed)assert(modes.slice(1).includes(opts.bank));
 const terms=timed?[b.term]:views(b);
 assert.deepEqual(angles,terms);
 assert.deepEqual(rest.toSorted(),[...Object.entries(opts).map(([k,v])=>k+'='+v),...terms].sort());
 return b.hash;
}
export async function select(ev,name){
 const mode=name.split('-')[1];
 assert(modes.includes(mode));
 assert.equal(await ev('(__cap.E.setLampMode('+JSON.stringify(mode)+'),__cap.E.lampBank.mode)'),mode);
}
export async function inventory(ev,name){
 const result=await ev('(()=>{const {world:w,E:e}=__cap,b=e.lampBank;return {mode:b.mode,active:b.last,prefix:w.lights.length/12,bytes:b.full.byteLength,uploads:b.uploads,night:document.querySelector("#hour").textContent.toLowerCase(),dry:document.querySelector("#rain").textContent.trim().toLowerCase()}})()');
 const key=name.split('-')[1];
 assert.equal(result.mode,key);assert.equal(result.prefix,225);
 assert.equal(result.night,'night');assert.equal(result.dry,'rain: off');
 assert.equal(result.active,225+(key==='visible'?12:Number(key)));
 assert.equal(result.bytes,273*48);
 return result;
}
// Stringified into the page. Every returned GPU value is a first-to-last
// timestamp difference provided by engine.js. Never add pass durations.
export async function sampleBank(E,key){
 const bank=E.lampBank,resize=E.size,fixed=E.profileFixed,blocks=[];
 if(!bank||!E.hasTimestamps||E.frameSample||bank.mode!=='0'||!['5','12','24','48','visible'].includes(key))throw Error('Invalid T-094 sampler setup');
 const count=key==='visible'?12:Number(key);
 const check=()=>{if(document.querySelector('#hour').textContent.toLowerCase()!=='night'||
  document.querySelector('#rain').textContent.trim().toLowerCase()!=='rain: off'||
  E.errs.length||E.inner[0]!==1920||E.inner[1]!==1080)throw Error('T-094 scene changed')};
 const stats=a=>{
  const sorted=a.toSorted((x,y)=>x-y),p=x=>sorted[Math.ceil(x*a.length)-1];
  return {n:a.length,median:p(.5),p95:p(.95),thirdWorst:sorted.at(-3),worst:sorted.at(-1)};
 };
 try{
  E.profileFixed=true;E.size=()=>resize.call(E,1920,1080,1);E.size();check();
  for(const mode of ['0',key,'0']){
   E.setLampMode(mode);
   const uploads=bank.uploads,active=225+(mode==='0'?0:count),frame=[],cpu=[],gpu=[],calls=[],triangles=[],spikes=[],wide=[],bounce=[];
   let tick=0,last,closed=false;
   await new Promise((resolve,reject)=>{
    function end(err){
     if(closed)return;
     closed=true;clearTimeout(timer);E.frameSample=null;
     if(err)reject(err);else resolve();
    }
    const timer=setTimeout(()=>end(Error('T-094 block timeout')),39000);
    E.frameSample={
     submit(now,tr,dc,w,h,draw,redo,again){
      const dt=now-last;last=now;
      if(++tick<=90)return false;
      if(bank.mode!==mode||bank.uploads!==uploads||bank.last!==active||w!==1920||h!==1080||E.errs.length||
       !(draw>0&&dt>0&&tr>0&&dc>0)){end(Error('Invalid bank, dimensions, draw or device'));return false}
      frame.push(dt);cpu.push(draw);calls.push(dc);triangles.push(tr);
      if(redo)wide.push(frame.length);if(again)bounce.push(frame.length);
      if(dt>20)spikes.push([frame.length,dt,draw,!!redo,!!again]);
      if(frame.length===420){end();return false}
      return true;
     },
     gpu(ms){if(!closed&&Number.isFinite(ms)&&ms>0&&ms<1000)gpu.push(ms)}
    };
   });
   check();
   if(gpu.length<105)throw Error('Too few whole-GPU readings');
   blocks.push({mode,active,uploads,frame:stats(frame),cpu:stats(cpu),gpu:stats(gpu),calls:stats(calls),triangles:stats(triangles),wide,bounce,spikes});
  }
  const [a,b,c]=blocks;
  const compare=k=>{
   const spread=Math.abs(a[k].median-c[k].median),delta=b[k].median-(a[k].median+c[k].median)/2;
   return {spread,delta,perLight:delta/count};
  };
  return {kind:'T-094',key,count,frames:1260,warmup:90,resolution:[1920,1080],adaptive:false,errors:E.errs.length,
   blocks,cpu:compare('cpu'),gpu:compare('gpu'),frame:compare('frame'),calls:compare('calls'),triangles:compare('triangles')};
 }finally{
  E.frameSample=null;E.size=resize;E.profileFixed=fixed;E.setLampMode('0');
 }
}
async function fixture(key,fault){
 const size=()=>{},bank={mode:'0',uploads:0};
 const E={size,hasTimestamps:true,lampBank:bank,errs:[],inner:[1920,1080],setLampMode(k){
  if((k==='visible')!==(bank.mode==='visible'))bank.uploads++;
  bank.mode=k;bank.last=225+(k==='visible'?12:Number(k));
 }};
 const pending=sampleBank(E,key);
 for(let block=0;block<3&&E.frameSample;block++){
  assert.equal(bank.mode,block===1?key:'0');
  if(fault==='count')bank.last++;
  for(let i=0;i<510&&E.frameSample;i++){
   const s=E.frameSample;
   if(s.submit(i*16,100,12,1920,fault==='size'?720:1080,3,false,false)&&fault!=='gpu')s.gpu([8,10,9][block]);
  }
  await Promise.resolve();
 }
 if(fault)await assert.rejects(pending);
 else{
  const r=await pending;
  assert.equal(r.frames,1260);assert.equal(r.gpu.delta,1.5);assert.equal(r.gpu.spread,1);
  assert.deepEqual(r.blocks.map(t=>t.mode),['0',key,'0']);
  assert(r.blocks.every(t=>t.gpu.n===419&&t.cpu.n===420));
 }
 assert.equal(bank.mode,'0');assert.equal(E.frameSample,null);assert.equal(E.size,size);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.includes('--self-test')){
  globalThis.document={querySelector:k=>({textContent:k==='#hour'?'Night':'Rain: off'})};
  for(const key of modes.slice(1))await fixture(key);
  for(const fault of ['size','count','gpu'])await fixture('visible',fault);
  console.log('Sampler fixtures only. All five sequences restore baseline. Wrong sizes, counts and missing GPU spans rejected.');
 }else{
  const b=ticket(),folder=ground?'chunk/shots/city/B40/':'chunk/shots/city/B39/',base='pages='+b.pages+' size=1920x1080 seed=8 rain=off ';
  for(const mode of modes){
   const args=mode==='0'?'profile=lampCheck fixed=1 passes=1 '+views(b).join(' '):'profile=lampTiming sample=1 bank='+mode+' '+b.term;
   const rest=(base+args).split(' '),opt=k=>rest.find(t=>t.startsWith(k+'='))?.slice(k.length+1);
   check({biome:'city',opt,views:rest.filter(s=>!s.includes('=')),rest});
   console.log('node chunk/look.mjs city '+join(folder,'bank-'+mode)+' '+base+args);
  }
 }
}
