// T-097. All modes are locked to one camera list and two private page hashes.
// Pictures and timing are separate runs. Invoke from capital, after staging.
import {json,src,digest,save} from './idle-city-base.mjs';
import {installSurvey} from './skin-sweep.mjs';
import {path,verifyPiers} from './paper-flight.mjs';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const base=json('/tmp/astra-b30/lamps/built.json'),pair=json('/tmp/astra-b33/leaves/built.json');
const wetRun=process.argv.some(s=>s.startsWith('pages=/tmp/astra-b37/leaves/'));
const triple=wetRun?json('/tmp/astra-b37/leaves/built.json'):null;
if(wetRun){
 assert.equal(digest(triple.pages+'/city.html'),triple.hash);
 const ticket=json(src+'/chunk/shots/city/B37/boot.json');
 assert.equal(triple.control,pair.control);
 assert.deepEqual(ticket.terms,pair.terms);
 assert.equal(triple.hash,ticket.hash);
}
const log=src+'/chunk/shots/city/B33';
assert.equal(digest(base.pages+'/city.html'),pair.control);
assert.equal(digest(pair.pages+'/city.html'),pair.hash);
assert.deepEqual(pair.terms,json(log+'/boot.json').terms);
assert.equal(pair.hash,json(log+'/boot.json').hash);
function route(){
 const steps=path().slice(80,241).reverse();
 assert.equal(steps.length,161);
 for(const [i,k] of [[0,3],[20,2],[120,1],[160,0]]){
  const [,x,y,z]=pair.terms[k].split(',');
  assert(Math.hypot(steps[i].x-x,steps[i].y-y,steps[i].z-z)<1e-6);
 }
 return steps;
}
export async function approach({ev,S,out,pages}){
 const steps=route(),clearance=verifyPiers(steps),shots=[],rows=[];
 const start=a=>ev('__sweep.start('+JSON.stringify(a)+')');
 assert.equal(await ev('('+installSurvey.toString()+')(false)'),true);
 try{
  const warm=await start(Array(35).fill(steps[0]));
  assert.equal(warm.length,35);
  for(let i=0;i<steps.length;i+=10){
   const part=steps.slice(rows.length,i+1),batch=await start(part);
   assert.deepEqual(batch.map(b=>b[0]),part.map(p=>p.s));
   rows.push(...batch);
   const info=await ev('({sky:document.querySelector("#hour").textContent.toLowerCase(),inner:Array.from(__cap.E.inner),errors:Array.from(__cap.E.errs)})');
   assert.deepEqual(info,{sky:'day',inner:[1920,1080],errors:[]});
   const file='step-'+String(i).padStart(3,'0')+'.jpg',r=await S('Page.captureScreenshot',{format:'jpeg',quality:91});
   assert(r.data?.length>5000);
   writeFileSync(join(out,file),Buffer.from(r.data,'base64'));
   shots.push({file,pose:steps[i],...info});
  }
  assert.equal(rows.length,161);
  save(join(out,'approach.json'),{hash:digest(pages+'/city.html'),clearance,shots,frames:rows.map(([s,draws,triangles])=>({s,draws,triangles}))});
 }finally{await ev('__sweep.restore()')}
}
// Called in the capture page. Keep all state local for Function.toString().
export async function samplePair(E,rain=null,triple=false){
 const switches=E.paperPair,resize=E.size,old=E.profileFixed,blocks=[];
 if(!switches?.turn||!switches.glint||E.frameSample||!E.hasTimestamps)throw Error('T-097 requires both switches and timestamps');
 if(triple&&switches.wet!==true)throw Error('Missing leaf reflection control');
 const weather=()=>!rain||document.querySelector('#rain')?.textContent?.trim().toLowerCase()==='rain: '+rain;
 if(!weather())throw Error('Weather mismatch');
 const flip=on=>{switches.turn=switches.glint=on;if(triple)switches.wet=on};
 const stats=values=>{
  const a=values.toSorted((x,y)=>x-y),p=t=>a[Math.ceil(t*a.length)-1];
  return {n:a.length,median:p(.5),p95:p(.95),thirdWorst:a.at(-3),worst:p(1)};
 };
 try{
  E.profileFixed=true;
  E.size=()=>resize.call(E,1920,1080,1);
  E.size();
  for(const on of [false,true,false]){
   flip(on);
   const frame=[],cpu=[],gpu=[],calls=[],triangles=[],spikes=[],wide=[],capture=[];
   let prev,tick=0;
   await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>end(Error('Leaf sample timed out')),38000);
    const end=err=>{clearTimeout(timeout);E.frameSample=null;if(err)reject(err);else resolve()};
    E.frameSample={
     submit(now,tr,dc,w,h,draw,redo,lookAgain){
      const dt=now-prev;prev=now;
      if(++tick<=60)return false;
      if(w!==1920||h!==1080||!(draw>0&&dt>0&&tr>0&&dc>0)||E.errs?.length||switches.turn!==on||switches.glint!==on||(triple&&switches.wet!==on)){
       end(Error('Invalid size, switches, timing or GPU state'));return false;
      }
      frame.push(dt);cpu.push(draw);calls.push(dc);triangles.push(tr);
      if(redo)wide.push(frame.length);
      if(lookAgain)capture.push(frame.length);
      if(dt>20)spikes.push([frame.length,dt,draw,!!redo,!!lookAgain]);
      if(frame.length===120){end();return false}
      return true;
     },
     gpu(ms){if(Number.isFinite(ms)&&ms>0)gpu.push(ms)}
    };
   });
   if(!weather())throw Error('Weather changed during sampling');
   if(gpu.length<30)throw Error('Insufficient whole-GPU samples');
   blocks.push({on,frame:stats(frame),cpu:stats(cpu),gpu:stats(gpu),calls:stats(calls),triangles:stats(triangles),wide,capture,spikes});
  }
  const [a,b,c]=blocks;
  const compare=k=>({spread:Math.abs(a[k].median-c[k].median),delta:b[k].median-(a[k].median+c[k].median)/2});
  return {rain,triple,kind:'T-100 full-span diagnostic',frames:360,perBlock:120,warmup:60,errors:E.errs?.length||0,resolution:[1920,1080],
    blocks,cpu:compare('cpu'),gpu:compare('gpu'),frame:compare('frame'),calls:compare('calls'),triangles:compare('triangles')};
 }finally{
  flip(true);E.frameSample=null;E.size=resize;E.profileFixed=old;
 }
}
async function fixture(fault,three=false){
 const size=()=>{},E={hasTimestamps:true,frameSample:null,paperPair:{turn:true,glint:true,...three?{wet:true}:{}},size};
 const pending=samplePair(E,null,three);
 for(let j=0;j<3&&E.frameSample;j++){
  assert.equal(E.paperPair.glint,j===1);
  if(three)assert.equal(E.paperPair.wet,j===1);
  for(let i=0;i<180&&E.frameSample;i++){
   const s=E.frameSample;
   if(s.submit(16*i,2,1,fault==='size'?900:1920,1080,2,false,false)&&fault!=='gpu')s.gpu(1);
  }
  await Promise.resolve();
 }
 if(fault)await assert.rejects(pending);
 else{
  const r=await pending;
  assert.deepEqual(r.blocks.map(b=>b.on),[false,true,false]);
  assert(r.blocks.every(b=>b.cpu.n===120&&b.gpu.n===119));
 }
 assert(E.paperPair.glint&&E.paperPair.turn);
 if(three)assert(E.paperPair.wet);
 assert.equal(E.size,size);assert.equal(E.frameSample,null);
}
// Hook into look.mjs directly. Refuse unrelated pages, poses, mutable
// settings, reduced dimensions, simultaneous counters and timing.
export function validatePair({profile,biome,views,opt,fixedPass}){
 assert(['leafFlight','leafTiming'].includes(profile));
 const moving=profile==='leafFlight',control=opt('pages')===base.pages;
 assert.equal(biome,'city');
 assert(!wetRun||!moving);
 assert.equal(opt('pages'),wetRun?triple.pages:moving&&control?base.pages:pair.pages);
 assert.equal(opt('size'),'1920x1080');assert.equal(opt('seed'),'8');
 assert((wetRun?['off','on']:['off']).includes(opt('rain')));assert(!opt('set')&&!opt('linen')&&!opt('jobSeed'));
 assert.equal(fixedPass,moving);
 if(moving)assert(opt('passes')==='1'&&!opt('sample'));
 else assert(!opt('passes')&&opt('sample')==='1');
 assert.deepEqual(views,[pair.terms[moving?3:0]]);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 assert.equal(process.argv[2],'--check');
 for(const f of [null,'gpu','size'])for(const switches of [false,true])await fixture(f,switches);
 if(wetRun){
  for(const rain of ['off','on']){
   const opts={profile:'leafTiming',pages:triple.pages,seed:'8',size:'1920x1080',rain,sample:'1'};
   const views=[triple.terms[0]],test={profile:opts.profile,biome:'city',views,opt:k=>opts[k],fixedPass:false};
   validatePair(test);
   assert.throws(()=>validatePair({...test,opt:k=>k==='rain'?'unknown':opts[k]}));
   console.log('node chunk/look.mjs city chunk/shots/city/B37/timing-'+rain,Object.entries(opts).map(([k,v])=>k+'='+v).join(' '),...views);
  }
 }else for(const [tag,p] of [['move-control',base],['move-new',pair],['timing',pair]]){
  const moving=tag!=='timing',profile=moving?'leafFlight':'leafTiming';
  const opts={profile,pages:p.pages,seed:'8',size:'1920x1080',rain:'off',...moving?{passes:'1',fixed:'1'}:{sample:'1'}};
  const test={profile,biome:'city',views:[pair.terms[moving?3:0]],opt:k=>opts[k],fixedPass:moving};
  validatePair(test);
  assert.throws(()=>validatePair({...test,views:['other']}));
  assert.throws(()=>validatePair({...test,opt:k=>k==='pages'?base.root:opts[k]}));
  console.log('node chunk/look.mjs city chunk/shots/city/B34/'+tag,Object.entries(opts).map(([k,v])=>k+'='+v).join(' '),...test.views);
 }
 console.log('Verified switches, pose, teardown, size and clock checks.',verifyPiers(route()));
}
