// Exercise the real local menu and map over an isolated QA origin. No career
// on the normal menu port is read or written. Run from the repository root.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const port=+process.env.CHECK_PORT||8877,host='127.0.0.1:'+port,token=randomUUID();
const out=process.argv[2] || 'capital/chunk/shots/maia/B72/menu';
mkdirSync(out,{recursive:true});
const server=createServer(async(req,res)=>{
 const path=req.url;
 if(req.headers.host!==host)return res.writeHead(403).end();
 res.setHeader('cache-control','no-store');
 res.setHeader('Cross-Origin-Opener-Policy','same-origin');
 res.setHeader('Cross-Origin-Embedder-Policy','require-corp');
 if(path==='/check'||path==='/impact'){
  res.setHeader('content-type','text/html;charset=utf-8');
  return res.end('<!doctype html><title>Maia • Return trips</title><style>body{margin:0;font:16px system-ui;background:#15272f;color:#fff}header{padding:10px}button{padding:9px 20px}iframe{width:1536px;height:916px;border:none;transform-origin:0 0;display:block}</style><header><button>Check deployment</button> &nbsp; <span>Separate test save</span></header><iframe title="Automata"></iframe><script>('+check+')("'+token+'")</script>');
 }
 if(req.method==='POST'&&req.headers.origin==='http://'+host&&req.headers['x-session']===token){
  if(!/^\/(home|loading|arrival|garage|unavailable|range|crash|after|parts)\.jpg$|^\/(trips|impact)\.json$/.test(path))return res.writeHead(404).end();
  let len=0;const buf=[];for await(const b of req){if((len+=b.length)>4e6)return res.writeHead(413).end();buf.push(b)}
  writeFileSync(join(out,path.slice(1)),Buffer.concat(buf));console.log(path,len);return res.end();
 }
 if(!['/','/maia/','/maia/world.bin.gz','/drone/','/drone/?course=1','/drone/?space=garage'].includes(path))return res.writeHead(404).end();
 try{
  const up=await fetch('http://127.0.0.1:'+(+process.env.PORT||8801)+path);
  res.writeHead(up.status,{'content-type':up.headers.get('content-type')||'text/plain'});
  res.end(Buffer.from(await up.arrayBuffer()));
 }catch{res.writeHead(503).end()}
});
server.listen(port,'127.0.0.1',()=>console.log('http://'+host+'/check'));

function check(token){
 const frame=document.querySelector('iframe'),start=document.querySelector('button'),step=t=>document.querySelector('span').textContent=t;
 const fit=()=>frame.style.transform='scale('+Math.min(1,innerWidth/1536,(innerHeight-62)/916)+')';
 fit();onresize=fit;
 const ms=n=>new Promise(r=>setTimeout(r,n));
 const until=async(f,what,limit=65000)=>{
  const t=performance.now();while(!f()){if(performance.now()-t>limit)throw Error(what);await ms(35)}
 };
 const w=()=>frame.contentWindow,el=q=>frame.contentDocument.querySelector(q),app=()=>w().__ui;
 const save=async(n,b)=>{const r=await fetch('/'+n,{method:'POST',headers:{'x-session':token},body:b});if(!r.ok)throw Error('Save '+n)};
 const press=(win,code,key)=>{for(const evt of ['keydown','keyup'])win.dispatchEvent(new win.KeyboardEvent(evt,{code,key,bubbles:true}))};
 const assert=(b,why)=>{if(!b)throw Error(why)};
 const load=async()=>{
  frame.src='/';
  await until(()=>app()?.loaded,'Home load');
  await ms(400);
 };
 const snap=async(label,game=false)=>{
  const a=w(),size=[a.innerWidth,a.innerHeight];
  const canvas=document.createElement('canvas');[canvas.width,canvas.height]=size;
  const ctx=canvas.getContext('2d');
  if(!game){
   if(label!=='loading')app().stage.snap(app().C.s.drone,240,179);
   await new Promise(ok=>a.requestAnimationFrame(ok));
   const b=a.document.body.cloneNode(true);
   b.querySelectorAll('iframe,script').forEach(q=>q.remove());
   for(const [i,copy]of [...b.querySelectorAll('[data-bit] canvas')].entries()){
    const live=a.document.querySelectorAll('[data-bit] canvas')[i];
    const part=document.createElement('img');part.src=live.toDataURL();
    part.style.cssText='display:block;width:100%;height:100%;object-fit:contain';copy.replaceWith(part);
   }
   const im=b.querySelector('#hero');
   if(label==='loading')im.remove();
   else{
    const still=document.createElement('img');still.id='hero';still.src=el('#hero').toDataURL();still.style.cssText=im.style.cssText;
    im.replaceWith(still);
   }
   const style=document.createElement('style');
   style.textContent=a.document.querySelector('style').textContent+' *{transition:none!important;animation:none!important}';
   b.prepend(style);
   const markup=new XMLSerializer().serializeToString(b);
   const img=new Image();
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+size[0]+'" height="'+size[1]+'"><foreignObject width="100%" height="100%">'+markup+'</foreignObject></svg>');
   await img.decode();ctx.drawImage(img,0,0);
  }else{
   const f=el('#range iframe'),g=f.contentWindow;
   await new Promise(ok=>g.requestAnimationFrame(()=>{ctx.drawImage(g.document.querySelector('canvas'),0,0,...size);ok()}));
  }
  await save(label+'.jpg',await new Promise(r=>canvas.toBlob(r,'image/jpeg',.94)));
 };
 const evidence={trips:[],method:'Separate loopback origin, real menu and map. Controlled damage, P and Escape. DOM plates include live canvas. Arrival captured directly from WebGPU.'};
 const crash=location.pathname==='/impact';
 const record=async()=>save(crash?'impact.json':'trips.json',JSON.stringify(evidence,null,2));
 const heap=()=>Math.round(performance.memory.usedJSHeapSize/1048576);
 const refs=[];
 const run=async(k,i)=>{
  const {C,ui,use,draw}=app();
  use(k);
  const before=C.damage(k).parts.map(p=>({...p,hurt:0,gone:false}));
  before[0].hurt=.21;
  C.came(k,before);draw();
  await ms(150);
  const row={k,before:heap(),part:before[0].name};
  evidence.trips.push(row);
  el('#home [data-do=depart]').click();
  if(i===0){
   await until(()=>el('#opening progress').value>0||ui.sent||!ui.away,'Loading progress');
   if(!ui.sent&&ui.away)await snap('loading');
  }
  await until(()=>ui.sent||!ui.away,'Deploy '+k);
  assert(ui.sent,'Failed to launch '+k+' '+el('#say').textContent);
  const g=el('#range iframe').contentWindow,city=g.maia;
  const actual=city.readDamage(),part=actual.find(p=>p.name===row.part);
  assert(g.__cap.pilot.kind===k&&part?.hurt===.21,'Damage on arrival '+k+' '+JSON.stringify(actual));
  row.arrived=part.hurt;row.count=actual.length;
  refs.push(new WeakRef(g.__cap.world));
  const dev=g.__cap.E.dev,world=g.__cap.world,release=dev.destroy.bind(dev);
  let frees=0;dev.destroy=()=>{frees++;return release()};
  await ms(400);
  if(!i)await snap('arrival',true);
  row.open=heap();
  city.setDamage([{name:row.part,hurt:.44,gone:false}]);
  press(g,'KeyP','p');
  row.afterP=city.readDamage().find(p=>p.name===row.part).hurt;
  assert(row.afterP===.44,'Repair changed the career balance');
  press(g,'Escape','Escape');
  await until(()=>!ui.away,'Escape');
  assert(ui.page==='home'&&!el('#range iframe'),'Frame still attached');
  await ms(200);
  row.returned=C.damage(k).parts.find(p=>p.name===row.part).hurt;
  assert(row.returned===.44,'Return damage '+row.returned);
  row.disposed=!city.ready&&!city.pick;row.destroyed=frees;row.cleared=!world.inventory&&!world.data;row.detached=true;
  assert(row.disposed&&row.destroyed===1&&row.cleared,'GPU cleanup');
 };
 async function impact(){
  const {C,ui,draw,use}=app();use('car');C.came('car',[]);draw();await ms(400);
  step('Driving Vector GT from the station');
  el('#home [data-do=depart]').click();
  await until(()=>ui.sent||!ui.away,'Deploy');assert(ui.sent,'No vehicle');
  const g=el('#range iframe').contentWindow,city=g.maia;
  const key=(code,up=false)=>g.dispatchEvent(new g.KeyboardEvent(up?'keyup':'keydown',{code,bubbles:true}));
  evidence.method='Vector GT from the normal launch, keyboard inputs only. No damage assignment during play.';
  evidence.before=city.readDamage();evidence.inputs=[];evidence.path=[];
  const started=performance.now();
  function hold(code,up=false){evidence.inputs.push([Math.round(performance.now()-started),code,up?'up':'down']);key(code,up)}
  hold('KeyW');hold('KeyF');
  let turned=false;
  for(let j=0;j<100;j++){
   await ms(100);
   const d=g.__cap.pilot.d;
   evidence.path.push([Math.round(performance.now()-started),d.x,d.y,d.z,d.vx,d.vz]);
   if(city.readDamage().some(p=>p.hurt>.04))break;
   if(!turned&&Math.hypot(d.x-705.238,d.z-1126.155)>42){hold('KeyD');turned=true}
  }
  hold('KeyW',true);hold('KeyF',true);if(turned)hold('KeyD',true);
  await ms(220);evidence.impact=city.readDamage();
  await snap('crash',true);press(g,'Escape','Escape');
  await until(()=>!ui.away,'Escape');
  evidence.home=C.damage('car').parts.map(({name,hurt,gone})=>({name,hurt,gone}));
  await ms(650);await snap('after');
  step('Confirming damage after reload');
  frame.src='about:blank';await until(()=>!app(),'Unload');await load();
  const saved=app().C.damage('car').parts;
  evidence.reload=saved.map(({name,hurt,gone})=>({name,hurt,gone}));
  el('[data-page-to=garage]').click();await ms(1200);
  const panels=[...w().document.querySelectorAll('[data-bit] canvas')];
  evidence.parts=panels.map(c=>({id:c.parentElement.dataset.bit,pixels:c.getContext('2d').getImageData(0,0,c.width,c.height).data.filter((a,i)=>i%4===3&&a>16).length}));
  await snap('parts');
  const hit=evidence.impact.filter(p=>p.hurt>.04);
  assert(hit.length>0&&hit.every(p=>saved.some(q=>p.name===q.name&&(Math.abs(q.hurt-p.hurt)<.05||q.gone))),'No matching impact damage at home');
  assert(panels.length>0&&evidence.parts.every(r=>r.pixels>0),'Empty part pictures');
  evidence.ok=true;
 }
 start.onclick=async()=>{
  start.disabled=true;
  try{
   assert(!localStorage.getItem('automata.career.1')||localStorage.getItem('maia-qa')===token,'Test origin already in use');
   localStorage.setItem('maia-qa',token);
   step('Opening test Home');await load();app().C.set({sound:false});
   if(crash)return await impact();
   await snap('home');
   const kinds=Object.keys(app().C.s.own);kinds.sort((a,b)=>Number(b==='prowl')-Number(a==='prowl'));
   assert(kinds.length===12,'Fleet count');
   for(const [i,k]of kinds.entries()){
    step('Return '+(i+1)+' of 12 · '+k);
    await run(k,i);await ms(460);
    const r=evidence.trips[i];r.after=heap();r.reachable=refs.filter(o=>o.deref()).length;await record();
   }
   step('Checking a reload');
   const prior=app();frame.src='about:blank';await until(()=>app()!==prior,'Unload Home');await load();
   for(const r of evidence.trips)assert(app().C.damage(r.k).parts.find(p=>p.name===r.part).hurt===.44,'Reload '+r.k);
   evidence.reload=true;
   el('[data-page-to=garage]').click();await ms(850);await snap('garage');
   step('Checking Test drive');el('#garage [data-do=test]').click();
   await until(()=>w().document.body.classList.contains('inside')||!app().ui.away,'Test drive');
   assert(app().ui.away,'Open floor unavailable');
   press(el('#drive iframe').contentWindow,'Escape','Escape');await until(()=>!app().ui.away,'End drive');
   evidence.openFloor=true;await ms(400);
   if(el('#garage [data-do=course]')){
   step('Checking the test range');el('#garage [data-do=course]').click();
   await until(()=>app().ui.sent||!app().ui.away,'Test range');
   assert(app().ui.sent&&el('#range iframe').contentWindow.__drone,'Range unavailable');
   press(el('#range iframe').contentWindow,'Escape','Escape');await until(()=>!app().ui.away,'Range return');
   evidence.range=app().ui.page==='garage';
   }else{
    const response=await fetch('/drone/?course=1');evidence.range=response.ok;evidence.course='direct route, no Garage link';
   }
   el('[data-page-to=home]').click();
   step('Checking an unavailable map');
   const create=w().document.createElement.bind(w().document);
   w().document.createElement=(tag,...args)=>{
    const item=create(tag,...args);
    if(tag==='iframe')Object.defineProperty(item,'src',{set(){this.setAttribute('src','/missing-map')}});
    return item;
   };
   el('#home [data-do=depart]').click();await until(()=>!app().ui.away,'Failed deployment recovery');
   evidence.failure=el('#say').textContent;
   assert(app().ui.page==='home'&&evidence.failure.includes('Maia'),'Failure message');await ms(310);
   await snap('unavailable');
   step('Checking memory after return');
   if(performance.measureUserAgentSpecificMemory){
    const last=await Promise.race([performance.measureUserAgentSpecificMemory().catch(()=>null),ms(45000)]);
    if(last)evidence.memoryAfterBytes=last.bytes;
   }
   evidence.reachable=refs.filter(r=>r.deref()).length;evidence.endHeap=heap();
   evidence.ok=evidence.range&&evidence.reload;
  }catch(e){evidence.error=String(e.stack);evidence.ok=false}
  finally{
   if(localStorage.getItem('maia-qa')===token){localStorage.removeItem('automata.career.1');localStorage.removeItem('maia-qa')}
   await record();step(evidence.ok?'All trips complete':'Failed · '+evidence.error);start.disabled=false;
  }
 };
}
