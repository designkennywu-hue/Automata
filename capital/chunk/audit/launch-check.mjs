// Offline preflight for private button starts. Use live play.mjs for the
// actual key, motion, footstep, audio and rendering verdict. From capital:
// node chunk/audit/launch-check.mjs /tmp/astra-b22/linen-rooms city leafalley
// Add --linen to try approaches along the actual street in both directions.
import assert from 'node:assert/strict';
import {resolve,join} from 'node:path';
import {writeFileSync,mkdtempSync,symlinkSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {hold,src,ids,save,read,replaceOnce} from './idle-city-base.mjs';
import {cameras} from './audit-cameras.mjs';
const [dir,biome,...requested]=process.argv.slice(2);
hold();
const site=resolve(dir),root=join(site,'capital');
assert(site.startsWith('/tmp/astra-')&&existsSync(root+'/src/fleet.js'));
const trace=requested.includes('--series')?await import('./launch-series.mjs'):null;
const out=mkdtempSync('/tmp/astra-playcheck-');
symlinkSync(src+'/node_modules',out+'/node_modules','dir');
console.log('Results in',out);
process.env.ROOT=root;process.env.TMPDIR=out;
const loader=read(src+'/chunk/audit/load.mjs')
 .replace("from '../../src/chunk/future-look.js'","from '"+root+"/src/chunk/future-look.js'")
 .replace("const here = join(dirname(fileURLToPath(import.meta.url)), '../..')","const here = "+JSON.stringify(root))
 .replace('export { canopyMesh }', "export { createFleet,FLEET } from './fleet.js'; export { canopyMesh }");
writeFileSync(out+'/load.mjs',loader);
await import('./passage-dom.mjs');
Object.assign(navigator,{getGamepads:()=>[]});globalThis.window=globalThis;
const {load}=await import(out+'/load.mjs');
const {world:w,W,createFleet,FLEET,dropSpot}=await load(biome,8);
const shots=cameras(w,biome);
const play=read(src+'/chunk/play.mjs'),buttons=field=>{
 const val=play.match(new RegExp('const '+field+' = (\\{[^}]+\\})[,;]'));
 assert(val,field);
 return runInNewContext('('+val[1]+')',{},{timeout:100});
};
const keys=buttons('DRIVE'),boost=buttons('BOOST');
const pilots=Object.keys(keys);
assert.equal(pilots.length,12);assert.deepEqual(pilots.toSorted(),FLEET.map(([id])=>id).toSorted());
const source=read(src+'/chunk/audit/idle-city-test.mjs');
const stub=source.slice(source.indexOf('globalThis.GPUCommandEncoder='),source.indexOf('const start=(new Function'));
const body=replaceOnce(stub,"globalThis.__BIOME__='city';","globalThis.__BIOME__="+JSON.stringify(biome)+";");
function controls(){
 const install=new Function('W','T','MESH','models','shots','createFleet','w','dropSpot','ids','assert',body);
 install(W,undefined,{},[],shots,createFleet,w,dropSpot,ids,assert);
 const c=globalThis.__cap;c.E.draw=()=>{};
 return c;
}
const advance=n=>{for(let j=0;j<n;j++)requestAnimationFrame(()=>{})};
const press=(code,type='keydown')=>document.body.dispatchEvent({code,type});
const point=p=>[p.x,p.y,p.z];
function trial(eye,kind){
 const c=controls();c.go(eye);
 document.querySelector('#drones button[value="'+kind+'"]').click();
 advance(34);
 const {pilot}=c;
 const start=point(pilot.d),home=c.me.home.p;
 const log=trace&&['taxi','delivery'].includes(kind)?trace.sampler(W,pilot,kind,start):null;
 let prev=start,path=0,low=0;
 for(const key of keys[kind])press(key.replace('!',''));
 for(let j=0;j<11;j++){
   if(log)for(let i=1;i<=12;i++){advance(1);log.sample((j*12+i)/48)}
   else advance(12);
   const now=point(pilot.d),[x,y,z]=now;
   if(!now.every(Number.isFinite)||y<W.floor(x,z,y+.5)-1)low++;
   path+=Math.hypot(...now.map((t,i)=>t-prev[i]));prev=now;
 }
 press(boost[kind]);advance(43);press(boost[kind],'keyup');
 for(const k of keys[kind])if(!k.endsWith('!'))press(k,'keyup');
 const min=['delivery','vacuum'].includes(kind)?4:8;
 const ok=pilot.kind===kind&&c.me.on&&low===0&&path>min;
 c.walk(false);
 return {kind,start,home,end:prev,path,low,min,ok,series:log?.ticks};
}
const check=(name,list=pilots)=>{
 hold();assert(shots[name],name);
 const runs=list.map(k=>trial(name,k));
 const bad=runs.filter(t=>!t.ok);
 console.log(name,list.length,'failed',bad.map(t=>[t.kind,+t.path.toFixed(2),t.low]));
 return {name,view:shots[name],runs,ok:!bad.length};
};
const report={site,biome,mode:'48 Hz CPU only, no sounds, real controllers, independent starts',named:[],candidates:[]};
for(const k of requested.filter(n=>!n.startsWith('--')))report.named.push(check(k));
if(requested.includes('--linen-clear')){
 const f=w.linenEntry,points=JSON.parse(read('/tmp/astra-b28/linen-points.json'));
 const options=points.filter(p=>p.straight>=15.5&&p.taxi>=15.5&&p.vac>=15.5&&p.d<27);
 // Look for the stair mouth and the approach to it from eye height.
 for(const p of options){
  let clear=0;
  for(const [u,v] of [[1.09,14.8],[1.09,16],[1.09,17.07],[4,17.07]]){
   let free=true;
   for(let k=1;k<=320;k++){
    const t=k/320,[x,z]=f.at(p.u+(u-p.u)*t,p.v+(v-p.v)*t);
    const h=p.view.y+(11.55-p.view.y)*t;
    if(W.solid(x,z,h-.08,h+.08)){free=false;break}
   }
   if(free)clear++;
  }
  p.visible=clear;
 }
 const top=options.sort((a,b)=>b.visible-a.visible||b.rank-a.rank);
 report.screen=top.slice(0,20);
 console.log('Clear positions',options.length,'best approach rays',top[0]?.visible);
 const used=[];
 for(const p of top){
  if(used.some(t=>Math.hypot(t.u-p.u,t.v-p.v)<2&&Math.abs(t.angle-p.angle)<5))continue;
  const key='clear'+used.length;used.push(p);shots[key]=p.view;
  const run=check(key);
  report.candidates.push({...run,placement:p});
  if(run.ok&&run.runs.every(t=>t.path>t.min+1)||used.length===6)break;
 }
 assert(report.candidates.some(t=>t.ok),'No valid Linen Street start');
}
if(requested.includes('--angle')){
 assert(biome==='city'&&shots.lnStreet);
 // Use the same point on the road. Screen the slowest vehicles before
 // the full 12-way test. Keep the original thresholds in all runs.
 const shifts=[0,-6,-8,-9,-10,-11,-12,-13,-14,-15,-16,-18,-20];
 const margin=r=>Math.min(...r.runs.map(t=>t.path-t.min));
 report.screen=[];
 for(const shift of shifts){
  const key='adjust'+shift;
  shots[key]={...shots.lnStreet,yaw:shots.lnStreet.yaw+shift};
  const sample=check(key,['vacuum','delivery','taxi','car']);
  report.screen.push(sample);
 }
 for(const row of report.screen.filter(r=>r.ok).sort((a,b)=>margin(b)-margin(a)).slice(0,4)){
   const run=check(row.name);
   report.candidates.push(run);
   if(run.ok&&margin(run)>1)break;
 }
 report.candidates.sort((a,b)=>margin(b)-margin(a));
 const best=report.candidates.find(r=>r.ok);
 assert(best,'No usable launch from this point');
 console.log('Best tested heading',best.view.yaw,'smallest margin',margin(best));
}
if(requested.includes('--linen')){
 const f=w.linenEntry;assert(f);
 const shortlist=[];
 // Keep the camera on the apartment access road. Test the entire length
 // of the visible vehicle, then check the first 12 m ahead and 3 m behind.
 for(const v of [17.07,...Array.from({length:31},(_,j)=>14+j*.5)])for(const u of [-5.65,1.09,8.55,14,...Array.from({length:31},(_,j)=>j*2-26)])for(const side of [1,-1]){
   const [x,z]=f.at(u,v),floor=W.floor(x,z,f.y+.55);
   if(Math.abs(floor-f.y)>.23)continue;
   let clear=0;
   for(let d=-3;d<=32;d+=.5){
     if([-1.02,-.51,0,.51,1.02].some(offset=>{
       const [X,Z]=f.at(u+d*side,v+offset),y=W.floor(X,Z,floor+.5);
       return !Number.isFinite(y)||Math.abs(y-floor)>.15||W.solid(X,Z,floor+.20,floor+2.05);
     }))break;
     clear=d;
   }
   if(clear<12)continue;
   const name='street'+shortlist.length;
   shots[name]={x,z,y:floor+1.67,dist:0,yaw:(f.a-side*Math.PI/2)*180/Math.PI,pitch:0,fov:70,mood:'day'};
   shortlist.push({name,u,v,side,clear,rank:Math.min(19,clear)-Math.hypot(u+5.65,v-17.07)*.55});
 }
 report.shortlist=shortlist.sort((a,b)=>b.rank-a.rank);
 for(const {name} of report.shortlist.slice(0,20)){
   const run=check(name);report.candidates.push(run);
   if(run.ok)break;
 }
}
save(out+'/summary.json',report);
trace?.write(site,report);
const candidates=report.candidates.filter(r=>r.ok);
if(requested.includes('--linen'))console.log('Usable approaches',candidates.map(r=>r.view));
if(report.named.some(r=>!r.ok)||requested.includes('--linen')&&!candidates.length)process.exitCode=1;
