// node chunk/look.mjs town /tmp/pictures [seed=7] [rain=on|off] [size=1600x900] poster desk
// Use pages=/tmp/staged to reuse an existing page, or nobuild to reuse one in out.
// geometry gives explicit offline, unlit PNGs for machines without Chrome/WebGPU.
// Add fixed=1 to passes=1 for fixed-size, non-timing diagnostic captures.
// Custom view: name,x,y,z,dist,yaw,pitch,fov[,day|dawn|night]
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import {mapRequest} from '../../maia/diagnostic.mjs';
import { readFileSync, createReadStream, writeFileSync, mkdirSync, realpathSync, existsSync } from 'node:fs';

import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import {diagnosticFrames} from './audit/diagnostic-frames.mjs';
const here = dirname(fileURLToPath(import.meta.url));
const [biome, out, ...rest] = process.argv.slice(2);
const views = rest.filter(a=>!['nobuild','geometry'].includes(a)&&!a.includes('='));
const opt = k => rest.find(a=>a.startsWith(k+'='))?.slice(k.length+1);
const zz = ms => new Promise(r=>setTimeout(r,ms));
function target(name,seed,jobSeed,linen) {
  if(name==='maia')return {page:'maia',path:'maia.html'};
  if (!/^(city|town|suburb|towers|wall|future|under|coast|square|monument|oldtown)$/.test(name)) throw Error('Unknown biome '+name);
  const page = ['town','suburb'].includes(name)?name:'city', query=new URLSearchParams();
  if(page!==name) query.set('biome',name);
  if(seed!=null) {
    if(!Number.isSafeInteger(+seed)||!+seed) throw Error('Expected a non-zero integer seed');
    query.set('seed',seed);
  }
  if(jobSeed!=null){
    if(!/^[123]$/.test(jobSeed))throw Error('Expected a job seed of 1, 2 or 3');
    query.set('jobSeed',jobSeed);
  }
  if(linen!=null){
    const modes=linen.split('+');
    if(name!=='city'||!['old','off'].includes(linen)&&
       (new Set(modes).size!==modes.length||!modes.every(s=>['bench','rail','sign'].includes(s))))
      throw Error('Unknown linen comparison');
    query.set('linen',linen);
  }
  return {page, path:page+'.html'+(query.size?'?'+query:'')};
}
function verify(name,actual) {
  if(name!==actual) throw Error('Wrong page for '+name+': '+actual);
}
// This runs only in the isolated capture page. Preserve the game defaults.
function fixCaptureSize(E,w,h){
  const size=E.size;
  E.size=()=>size.call(E,w,h,1);
  E.size();
}
function checkCapture(info,w,h){
  assert.deepEqual(info.inner,[w,h],'Pass counters at unexpected internal size');
  assert.deepEqual(info.errors,[],'GPU error in capture');
}
if(biome==='--self-test') {
  assert.throws(()=>verify('town','city'),/Wrong page/);
  assert.throws(()=>verify('suburb','town'),/Wrong page/);
  assert.throws(()=>target('bogus'));
  assert.equal(target('town','7').path,'town.html?seed=7');
  assert.equal(target('suburb').path,'suburb.html');
  assert.equal(target('towers','8').path,'city.html?biome=towers&seed=8');
  assert.throws(()=>target('city',8,'4'));
  assert.equal(target('towers',8,'1').path,'city.html?biome=towers&seed=8&jobSeed=1');
  assert.equal(target('city').path,'city.html');
  assert.equal(target('city',8,null,'bench+rail+sign').path,'city.html?seed=8&linen=bench%2Brail%2Bsign');
  assert.throws(()=>target('city',8,null,'old+sign'));
  assert.throws(()=>target('wall',8,null,'rail'));
  const resize=function(w,h,k){this.width=w*k;this.height=h*k};
  const engine={size:resize},test=diagnosticFrames(engine);
  for(let i=0;i<150;i++){
    engine.size(1920,1080,i<60?.8:.6);
    if(engine.frameSample.submit(i*16,2468,12,engine.width,engine.height))engine.frameSample.gpu(9);
  }
  assert.equal(engine.size,resize);
  const stats=await test;
  assert.deepEqual([stats.frames,stats.p95Ms,stats.gpuP95Ms,stats.medianCalls,engine.frameSample],[120,16,9,12,null]);
  const fail=diagnosticFrames(engine);
  for(let i=0;i<31;i++)engine.frameSample.submit(i*16,2468,12,960,540);
  assert((await fail).error);
  assert.equal(engine.size,resize);
  const mock={size(w,h,s){this.inner=[w*s,h*s]},errors:[]};
  fixCaptureSize(mock,1920,1080);
  mock.size(1920,1080,.6);
  checkCapture(mock,1920,1080);
  assert.throws(()=>checkCapture(mock,2560,1440),/internal size/);
  assert.throws(()=>checkCapture({...mock,errors:['test']},1920,1080),/GPU error/);
  console.log('PASS look: two deliberate wrong pages and an unknown biome rejected, four routes verified');
  process.exit(0);
}
const fixedPass=opt('fixed')==='1';
if(fixedPass&&(opt('passes')!=='1'||!['1920x1080','2560x1440'].includes(opt('size'))||rest.includes('geometry')))
  throw Error('fixed=1 requires live passes=1 at 1920x1080 or 2560x1440');
if(opt('sample')==='1'&&(opt('passes')==='1'||opt('size')!=='1920x1080'||rest.includes('geometry')))
  throw Error('sample=1 needs size=1920x1080 and a separate live run without pass counters');
const idleAllTrial=['idleAll','idleAllGPU','idleAllPilot'].includes(opt('profile'));
const cargoGPU=opt('profile')==='cargoGPU',fleetGPUTrial=opt('profile')==='fleetGPU'||cargoGPU;
if(fleetGPUTrial){
 const good=cargoGPU?biome==='wall'&&views.join(',')==='neon,gate'&&opt('pages')==='/tmp/astra-b23/wall-cargo/pages':
  views.length===1&&opt('pages')==='/tmp/astra-b23/fleet-gpu/'+biome+'/pages'&&
  (biome==='city'?views[0]==='drumCourt-day':biome==='wall'&&['gate','neon'].includes(views[0]));
 if(!good||opt('seed')!=='8'||opt('size')!=='1920x1080'||opt('passes')||opt('sample')||opt('set')||rest.includes('geometry'))
  throw Error('Use the specified B23 GPU trial, lens, seed and size alone');
}
const park=opt('profile')==='park';
const sweep=opt('profile')==='skin';
const nearOnly=opt('profile')==='skinNear';
const flight=opt('profile')==='skinFlight'||nearOnly;
const idle=opt('profile')==='idle';
const idleCity=opt('profile')==='idleCity';
const restCost=opt('profile')==='idleRestCost',restTrial=opt('profile')==='idleRest'||restCost;
if(restTrial){
  const old=biome==='city'?'/tmp/astra-b21/idle-city/trial/pages':'/tmp/astra-b20/idle/trial/pages';
  if(!['city','wall'].includes(biome)||![old,'/tmp/astra-b22/idle/'+biome+'/pages'].includes(opt('pages'))||
    opt('seed')!=='8'||opt('size')!=='1920x1080'||opt('sample')||opt('passes')||
    views.join(',')!==(biome==='city'?'drumCourt-day,dinerLane-day':'neon,gate')||
    (restCost&&!['standing','flight'].includes(opt('leg'))))
    throw Error('Use the matching private City or Wall idle test, seed 8, 1080p, and both reference lenses');
}
if(idleCity&&(biome!=='city'||!/^\/tmp\/astra-b21\/idle-city\/(control|trial)\/pages$/.test(opt('pages'))||
   opt('seed')!=='8'||opt('size')!=='1920x1080'||views.join(',')!=='drumCourt-day,dinerLane-day'||opt('sample')||opt('passes')))
  throw Error('Use the private City fleet pair with 1080p drumCourt-day and dinerLane-day');
const rails=opt('profile')==='rails';
const railPair=opt('profile')==='railControl'||rails;
if(railPair&&!rails&&(biome!=='wall'||opt('pages')!=='/tmp/astra-b21/stack/control/pages'||
   opt('seed')!=='8'||opt('size')!=='1920x1080'||opt('sample')!=='1'||opt('passes')))
  throw Error('Use the private Wall rail control at 1080p, seed 8, sample=1');
if(rails&&(biome!=='wall'||!/^\/tmp\/astra-b21\/stack\/(one|all)\/pages$/.test(opt('pages'))||
   opt('seed')!=='8'||opt('size')!=='1920x1080'||opt('sample')!=='1'||opt('passes')))
  throw Error('Use the private Wall rail page at 1080p, seed 8, sample=1');
const skinCost=opt('profile')==='skinCost',movingCost=opt('leg')==='flight';
if(skinCost&&(biome!=='wall'||opt('pages')!=='/tmp/astra-b18/skin/trial/pages'||
   opt('seed')!=='8'||opt('size')!=='1920x1080'||opt('sample')||opt('passes')||
   !['standing','flight'].includes(opt('leg'))||views.join(',')!==(movingCost?'gate':'gate,neon')))
  throw Error('Wall cost requires the B18 trial and either standing gate neon, or flight gate');
if(idle&&(biome!=='wall'||!/^\/tmp\/astra-b20\/idle\/(control|trial)\/pages$/.test(opt('pages'))||
  opt('seed')!=='8'||opt('size')!=='1920x1080'||views.join(',')!=='neon,gate'||opt('sample')||opt('passes')))
  throw Error('Idle fleet requires the staged Wall pair and separate 1080p neon,gate runs');
const audioStudy=opt('profile')==='driveSound',ward=opt('profile')==='ward';
if(ward&&(biome!=='city'||opt('pages')!=='/tmp/astra-b26/ledger/pages'||opt('seed')!=='8'||
   opt('size')!=='1920x1080'||views.join(',')!=='schoolair,lnKitchen-day'||!((opt('sample')==='1'&&!opt('passes'))||(opt('passes')==='1'&&!opt('sample')))))
  throw Error('Use the T-082 joined page pair in separate timing and count runs');
const ledger=ward&&opt('passes')==='1'||opt('profile')==='passage'&&opt('passes')==='1';
if(ledger&&!ward&&(biome!=='city'||opt('pages')!=='/tmp/astra-b20/link/after'||opt('seed')!=='8'||
   opt('size')!=='1920x1080'||views.join(',')!=='drumCourt-day,dinerLane-day'))
  throw Error('Use the T-052 passage pair for mesh attribution');
if(flight&&(biome!=='wall'||opt('pages')!=='/tmp/astra-b18/skin/trial/pages'||
   opt('seed')!=='8'||opt('size')!=='1920x1080'||views.join(',')!=='gate'||opt('sample')))
  throw Error('Flight requires the staged Wall trial and a separate 1080p gate run');
if(sweep&&(biome!=='wall'||opt('sample')!=='1'||opt('seed')!=='8'||
   !/^\/tmp\/astra-b18\/skin\/(control|trial)\/pages$/.test(opt('pages'))||
   views.join(',')!=='gate,exchangeGate,neon,neon'))throw Error('Use the staged Wall pair for the skin sweep');
const wallRanges=opt('profile')==='wall';
if(wallRanges&&(biome!=='wall'||opt('passes')!=='1'||opt('seed')!=='8'||!opt('pages')||
  opt('size')!=='1920x1080'||!views.every(q=>['gate','neon','exchangeGate'].includes(q))))
  throw Error('Wall attribution needs staged Wall 8 at 1080p, passes=1, gate/neon/exchangeGate');
if(park&&(biome!=='monument'||opt('sample')!=='1'||opt('seed')!=='8'||!opt('pages')||
          !views.every(q=>q==='fountain'||q==='pondfront')))throw Error('Use node chunk/audit/park-look.mjs');
const portalTest=opt('profile')==='portalFlight'?await import('./audit/garrison/portal-flight.mjs'):null;
if(portalTest)portalTest.check({biome,opt,views});
const paperMove=opt('profile')==='paperFlight';
if(paperMove&&(!fixedPass||biome!=='city'||opt('size')!=='1920x1080'||opt('seed')!=='8'||opt('sample')||
  opt('rain')!=='off'||!['/tmp/astra-b30/lamps/evening-','/tmp/astra-b31/kiln/shop-','/tmp/astra-b36/kiln/shop-'].some(p=>opt('pages')?.startsWith(p))||views.length!==1))
 throw Error('Use the private City street, one c09 eye, dry fixed 1080p only');
if(opt('profile')==='arcadeLimit')throw Error('T-089 parked. The offline inventory did not match the live page.');
const plantLimit=opt('profile')==='plantLimit';
if(plantLimit&&(biome!=='city'||opt('sample')!=='1'||opt('size')!=='1920x1080'||opt('seed')!=='8'||
 opt('pages')!=='/tmp/astra-b29/plant/pages'||opt('rain')!=='off'||views.join(',')!=='schoolair'))
 throw Error('T-089 requires the private City 8 schoolair page at dry fixed 1080p');
const leafPair=['leafFlight','leafTiming'].includes(opt('profile'))?await import('./audit/paper-pair-live.mjs'):null;
if(leafPair)leafPair.validatePair({profile:opt('profile'),biome,views,opt,fixedPass});
const lampTest=['lampCheck','lampTiming'].includes(opt('profile'))?await import('./audit/paper-bank-live.mjs'):null;
const lampHash=lampTest?.check({biome,opt,views,rest});
const frameSampler=lampTest?lampTest.sampleBank:leafPair?leafPair.samplePair:plantLimit?(await import('./audit/plant-sample.mjs')).samplePlants:park?(await import('./audit/park-sample.mjs')).samplePark:diagnosticFrames;
if(opt('linen')!=null&&opt('pages')!=='/tmp/astra-b21/linen/pages')throw Error('Use the 8A comparison page');
const route=target(biome,opt('seed'),opt('jobSeed'),opt('linen'));
if (!out || !views.length) throw Error('Expected an output directory and at least one view');
for(const view of views) {
  const [name,...args]=view.split(',');
  if(!/^[a-z0-9_-]+$/i.test(name) || ![0,7,8].includes(args.length) ||
     args.slice(0,7).some(v=>!v||!Number.isFinite(+v)) || (args[7]&&!/^(day|dawn|night)$/.test(args[7]))) throw Error('Invalid view '+view);
}
mkdirSync(out,{recursive:true});
if(rest.includes('geometry')) {
  if(opt('jobSeed'))process.env.BIOME_JOB_SEED=opt('jobSeed');
  if(opt('rain')||opt('set')||views.some(v=>v.split(',').length>8))throw Error('Weather and lighting require WebGPU');
  execFileSync(process.execPath,[join(here,'audit/geometry.mjs'),biome,out,...views,...rest.filter(s=>/^(size|seed|range|near)=/.test(s))],{stdio:'inherit'});
  process.exit(0);
}
const pages=opt('pages')||(biome==='maia'?join(here,'../../maia'):out);
if(realpathSync(pages)===realpathSync(here)) throw Error('Use a separate test directory, never the live pages');
if(biome!=='maia'&&!rest.includes('nobuild')&&!opt('pages')){
  const dest=join(pages,route.page+'.html');
  if(existsSync(dest)&&realpathSync(dest)!==join(realpathSync(pages),route.page+'.html'))throw Error('Refusing to build over a symlink');
  execFileSync(process.execPath,[join(here,'build.mjs'),route.page,pages],{stdio:'inherit'});
}
if(biome==='maia'&&process.env.MAIA_VISIBLE){
  await (await import('../../maia/visible.mjs')).visible(pages,out,{views,size:(opt('size')||'1600x900').split('x').map(Number)});
  process.exit(process.exitCode||0);
}
const pagePath=join(pages,route.page+'.html');
const srv=createServer((q,r)=>{
  if(biome==='maia'&&mapRequest(q,r,pages,'look'))return;
  if(q.url.split('?')[0]!=='/'+route.page+'.html')return r.writeHead(404).end();
  r.setHeader('content-type','text/html'); createReadStream(pagePath).on('error',()=>r.destroy()).pipe(r);
});
await new Promise((resolve,reject)=>{srv.once('error',reject);srv.listen(0,'127.0.0.1',resolve)});
import {browserRun} from './browser-run.mjs';
const [W,H]=(opt('size')||'1080x1400').split('x').map(Number);
const {ws,end}=await browserRun(srv,'look',[
  ...(audioStudy?['--autoplay-policy=no-user-gesture-required','--mute-audio']:[]),
  `--window-size=${W},${H}`],
  idleAllTrial||opt('profile')==='wallEffects'?240000:fleetGPUTrial?180000:
  park||sweep||flight||idle||idleCity||restTrial||railPair||skinCost?360000:150000);
let id = 0; const wait = new Map(), said = []; ws.onmessage = m => { const d = JSON.parse(m.data);
 if(biome==='maia'&&d.method==='Network.requestWillBeSent'&&d.params.type==='Fetch')console.log('Fetching',d.params.requestId,d.params.request.url);
 if(biome==='maia'&&['Network.loadingFailed','Audits.issueAdded','Log.entryAdded'].includes(d.method)&&d.params.entry?.source!=='rendering')
   console.log(d.method,JSON.stringify(d.params));
 if (d.method === 'Runtime.exceptionThrown') said.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') said.push(d.params.args.map(a => a.value || a.description).join(' ')); wait.get(d.id)?.(d.result); wait.delete(d.id); };
const S = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), ev = async e => { const r = await S('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); return r?.exceptionDetails ? 'ERR ' + (r.exceptionDetails.exception?.description || '') : r?.result?.value; };
await S('Page.enable');
if(biome==='maia')for(const domain of ['Network','Log','Audits'])await S(domain+'.enable');
if(audioStudy)await S('Page.addScriptToEvaluateOnNewDocument',{source:(await import('./audit/drive-sound-live.mjs')).meter()});
await S('Runtime.enable'); await S('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); await S('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/${route.path}` });
const t0 = Date.now(); while (Date.now() - t0 < 60000 && !said.length && !(await ev('!!(window.__cap&&__cap.E)')) && !/Could not start/.test(await ev('document.querySelector("#wait")?.textContent') || '')) await zz(300); if (!(await ev('!!(window.__cap&&__cap.E)'))) { console.log('page did not start', said.slice(0, 4), await ev('document.querySelector("#wait")?.textContent')); await end(1); }
try { verify(biome,await ev("window.__MAIA__?'maia':window.__BIOME__")); } catch(e) { console.error(e.message); await end(1); }
if(biome==='maia')console.log('Maia map',await ev('window.maia.source'));
if(biome==='maia' && opt('drive')){
  const names=opt('drive').split(',');
  for(const name of names){
    if(!/^(tour|motor[0-3]|car[0-9]+|rover[0-9]+|galleryBot|upperBot|fortSteps)$/.test(name))throw Error('Unknown Maia run');
    const guides=/(?:^|\/)maia\/B74\//.test(out)?'chunk/shots/maia/B74/guides':'chunk/shots/maia/B73/guides';
    const job=JSON.parse(readFileSync(join(guides,name+'.json'),'utf8'));
    const result=await ev('__cap.testDrive('+JSON.stringify(job)+')');
    if(!result||result.name!==name)throw Error('No vehicle trace '+name+' '+String(result));
    writeFileSync(join(out,name+'.json'),JSON.stringify(result));
    const {trace,...summary}=result;console.log('drive',JSON.stringify(summary));
  }
  await end(said.length?1:0);
}
if(opt('starts')){
  const names=opt('starts').split(',');
  const buttons=await ev("Array.from(document.querySelectorAll('#views button'),b=>b.dataset.s)");
  if(!Array.isArray(buttons)||names.some(k=>!buttons.includes(k)||buttons.indexOf(k)!==buttons.lastIndexOf(k))){
    console.error('Missing or ambiguous launch button',names);await end(1);
  }
  const slots=Object.fromEntries(names.map(k=>[k,buttons.indexOf(k)]));
  console.log('Live play.mjs starts',JSON.stringify(slots));
  writeFileSync(join(out,'starts.json'),JSON.stringify({biome,slots,buttons},null,2)+'\n');
}
if(audioStudy)try{
  const {driveSound}=await import('./audit/drive-sound-live.mjs');
  await driveSound({ev,pages,views,out,biome});await end(said.length?1:0);
}catch(e){console.error(e);await end(1);}
if(ward&&ledger||opt('profile')==='passage'){
  // Read the opened page before the first camera change. Keep this out of
  // the timing loop. If the inventory differs, keep the photos for diagnosis.
  const record=await ev(`(()=>{
    const w=__cap.world, parts=w.draws.filter(d=>d.mesh.startsWith('drone-'));
    const views=Array.from(document.querySelectorAll('#views button'),b=>b.dataset.s);
    return {copies:w.copies,draws:w.draws.length,start:w.passageTrial?.start,
      launch:views.indexOf('passageRun-day'),views,
      ...(${ledger}?{
        parkedRows:parts.map(d=>[d.mesh,d.first,d.count,...w.data.slice(d.first*12,d.first*12+7),...(${ward}?[d.live,d.back]:[])]),
        poses:Object.fromEntries((${ward}?['schoolair','lnKitchen-day']:['drumCourt-day','dinerLane-day']).map(k=>[k,w.shotsExtra?.[k]??w.shots?.[k]]))
      }:{}),
      parkedRecords:parts.length,first:Math.min(...parts.map(d=>d.first)),
      grit:w.draws.find(d=>d.mesh==='dronegrit')?.first,
      groups:[...new Set(parts.map(d=>d.mesh.split('-')[1]))]};
  })()`);
  writeFileSync(join(out,'inventory.json'),JSON.stringify(record,null,2)+'\n');
  console.log('Passage inventory',JSON.stringify({...record,parkedRows:record.parkedRows?.length}));
}
if(opt('passes')==='1'){
  // Install on the actual page in its main world, after creation of WebGPU.
  if(fixedPass){
    const setup=await ev('('+fixCaptureSize.toString()+')(__cap.E,'+W+','+H+');true');
    assert.equal(setup,true,'Could not fix the capture size');
  }
  // No dependence on the timing of a future navigation or target attachment.
  const {passCounts}=await import('./audit/pass-counts.mjs');
  const result=await ev('('+passCounts.toString()+')(window,'+(wallRanges||ledger)+'); typeof window.readPassCounts');
  if(result!=='function'){console.error('Pass counter did not install',result);await end(1)}
}
await zz(1500); await ev('document.body.classList.add("bare","nokeys");for(const s of ["#shots","#finder","#help","#keys","#bar","#info"])document.querySelector(s)?.style.setProperty("display","none");1');
if (opt('rain')) await ev(`{const b=document.querySelector("#rain");if(b&&b.textContent.toLowerCase()!=="rain: ${opt('rain')}")b.click();1}`);
for (const v of views) { const q = v.split(','); if(q.length<8){if(await ev(`__cap.go(${JSON.stringify(q[0])},true)`)!==true){console.error('Unknown camera',q[0]);await end(1);}} else { const [, x, y, z, dist, yaw, pitch, fov, hour] = q; if (hour) for (let i = 0; i < 3 && (await ev('document.querySelector("#hour").textContent')).toLowerCase() !== hour; i++) await ev('document.querySelector("#hour").click()'); await ev(`{const o=${JSON.stringify({ x: +x, y: +y, z: +z, dist: +dist, yaw: +yaw, pitch: +pitch, fov: +fov })};Object.assign(__cap.goal,o);Object.assign(__cap.cam,o);__cap.E.cut();1}`); }
  for (const kv of (opt('set') || '').split('/').filter(Boolean)) { const [k, v] = kv.split(':'); await ev(`{const c=__cap.command({do:'set',k:'${k}',v:${+v}});1}`); }
  if(lampTest&&fixedPass)try{
    await lampTest.select(ev,q[0]);
  }catch(e){console.error(e);await end(1)}
  await zz(1300);
  if(opt('passes')==='1'){
    // Discard every transition frame. The following sample starts at the
    // settled view. This is for pass attribution only, never frame timing.
    await ev('readPassCounts()');
    await zz(750);
    const stats=await ev('readPassCounts()');
    if(!stats?.last){console.error('Invalid GPU pass sample',stats);await end(1)}
    if(fixedPass){
      const info=await ev('({inner:Array.from(__cap.E.inner),errors:Array.from(__cap.E.errs),copies:__cap.world.copies,ranges:__cap.world.draws.length,portal:__cap.world.portal})');
      checkCapture(info,W,H);
      if(lampTest)try{
        info.lampBank=await lampTest.inventory(ev,q[0]);info.hash=lampHash;
        console.log('Verified lamp inventory',info.lampBank);
      }catch(e){console.error(e);await end(1)}
      if(info.portal?.byMesh){
        assert.equal(info.portal.leftovers,0,'Stray gate parts');
        assert(info.portal.byMesh.evLouvre>0&&info.portal.removed>7000,'Unexpected live gate offsets');
        console.log('Live gate inventory',JSON.stringify(info.portal));
      }
      Object.assign(stats,info,{adaptive:false});
    }
    writeFileSync(join(out,q[0]+'.passes.json'),JSON.stringify({biome,view:q[0],...stats},null,2)+'\n');
    console.log(q[0],JSON.stringify(wallRanges||ledger?{samples:stats.samples,engine:stats.engine,peak:stats.peak.totals}:stats.last));
  }
  if(opt('sample')==='1'){
    if(sweep&&pages.includes('/trial/'))await ev('window.__skinTrial.reset()');
    const extras=lampTest?','+JSON.stringify(opt('bank')):leafPair?','+JSON.stringify(opt('rain'))+','+opt('pages').startsWith('/tmp/astra-b37/leaves/'):'';
    const stats=await ev('('+frameSampler.toString()+')(__cap.E'+extras+')');
    const expectedFrames=lampTest?1260:(plantLimit||leafPair)?360:120;
    if(!stats||stats.error||stats.errors||stats.frames!==expectedFrames){console.error('Invalid diagnostic',stats);await end(1)}
    if(lampTest)stats.hash=lampHash;
    if(ward)stats.passEstimates=await ev('({...__cap.E.steps})');
    writeFileSync(join(out,q[0]+(park?'.profile.json':'.timing.json')),JSON.stringify({biome,view:q[0],...stats},null,2)+'\n');
    if(rails){
      const record=await ev(`(()=>{
        const r=window.__farRails;
        if(!r?.enabled||r.invalid)return {invalid:r?.invalid||'No rail study'};
        const {saved,copies,tested,rangeCount,eye,bytes,active}=r;
        return {saved,copies,tested,rangeCount,eye:Array.from(eye),bytes,active};
      })()`);
      writeFileSync(join(out,q[0]+'.rails.json'),JSON.stringify(record)+'\n');
      const single=pages.includes('/one/');
      if(!record?.active||!record.saved||single&&(record.copies!==1||record.tested!==1)){
        console.error('Bad far detail selection',record);await end(1);
      }
    }
    if(sweep&&pages.includes('/trial/')){
      const frames=await ev('window.__skinTrial.frames.slice(-120)');
      if(frames?.length!==120||!Array.isArray(frames)||frames.some(f=>!f.enabled||!Number.isFinite(f.ms))){
        console.error('Missing Wall samples');await end(1);
      }
      writeFileSync(join(out,q[0]+'.decision.json'),JSON.stringify(frames)+'\n');
    }
    console.log(q[0],JSON.stringify(park?{clock:stats.timestampQuery,cpu:stats.passes.cpuMs,
      api:stats.draws.indexedApi,gpu:stats.passes.gpu?.ms??null}:stats));
  }
  writeFileSync(join(out, q[0] + '.jpg'), Buffer.from((await S('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).data, 'base64')); console.log(join(out, q[0] + '.jpg'), await ev('document.querySelector("#info")?.textContent ?? ""')); }
if(leafPair&&opt('profile')==='leafFlight')try{
  await leafPair.approach({ev,S,out,pages});
}catch(e){console.error(e);await end(1);}
if(portalTest)try{
  await portalTest.capture({ev,S,out,pages});
}catch(e){console.error(e);await end(1);}
if(paperMove)try{
  const {paperFlight}=await import('./audit/paper-flight.mjs');
  await paperFlight({ev,S,out,pages,name:views[0]});
}catch(e){console.error(e);await end(1);}
if(railPair)try{
  const {checkApproach}=await import('./audit/stack-sweep.mjs');
  await checkApproach({ev,S,out,trial:rails,all:pages.includes('/all/')});
}catch(e){console.error(e);await end(1);}
if(skinCost)try{
  const {timedSkin}=await import('./audit/skin-cost.mjs');
  await timedSkin({ev,out,moving:movingCost});
}catch(e){console.error(e);await end(1);}
if(opt('profile')==='wallEffects')try{
  const {wallEffects}=await import('./audit/wall-effects-live.mjs');
  await wallEffects({ev,S,out,biome,pages,views});
}catch(e){console.error(e);await end(1);}
if(idleAllTrial)try{
  const {idleAll}=await import('./audit/idle-all-live.mjs');
  await idleAll({ev,S,out,biome,pages,views,profile:opt('profile')});
}catch(e){console.error(e);await end(1);}
if(fleetGPUTrial)try{
  const {fleetGPU}=await import('./audit/fleet-gpu-live.mjs');
  await fleetGPU({ev,out,biome,pages,views,cargo:cargoGPU});
}catch(e){console.error(e);await end(1);}
if(restTrial)try{
  const {idleRest}=await import('./audit/idle-rest-live.mjs');
  await idleRest({ev,S,out,biome,pages,cost:restCost,moving:opt('leg')==='flight'});
}catch(e){console.error(e);await end(1);}
if(idleCity)try{
  const {idleCity}=await import('./audit/idle-city-live.mjs');
  await idleCity({ev,S,out,trial:pages.includes('/trial/')});
}catch(e){console.error(e);await end(1);}
if(idle)try{
  const {idleFleet}=await import('./audit/idle-fleet-live.mjs');
  await idleFleet({ev,S,out,trial:pages.includes('/trial/')});
}catch(e){console.error(e);await end(1);}
if(flight)try{
  const {recordFlight}=await import('./audit/skin-flight.mjs');
  await recordFlight({ev,S,out,nearOnly});
}catch(e){console.error(e);await end(1);}
if(sweep)try{
  const {wallSweep}=await import('./audit/skin-sweep.mjs');
  await wallSweep({ev,S,out,trial:pages.includes('/trial/')});
}catch(e){console.error(e);await end(1);}
console.log('copies', await ev('__cap.world.copies'), 'triangles', await ev('Math.round(__cap.E.tris)'), 'axis', await ev('JSON.stringify(__cap.world.axis&&{x:__cap.world.axis.x,z:__cap.world.axis.z,a:__cap.world.axis.a,W:__cap.world.axis.W,L:__cap.world.axis.L})')); const errs = said.concat(JSON.parse(await ev('JSON.stringify((__cap.E.errs||[]).slice(0,4).map(String))') || '[]')); console.log(errs.length ? 'ERRORS ' + errs.slice(0, 5).join('\n') : 'no errors'); await end(errs.length?1:0);
