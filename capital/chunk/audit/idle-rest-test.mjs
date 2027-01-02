// Native model and controller CPU rehearsal using the T-054 mock encoder.
// Neither depth responses nor samples in this process establish GPU results.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {hold,src,ids,save,read,json,replaceOnce} from './idle-city-base.mjs';
import {startParked} from './idle-rest-init.mjs';
import {base,restHook,names} from './idle-rest-live.mjs';
import {parkedFleet} from './idle-fleet-ranges.mjs';
import {validateAngle} from './idle-city-live.mjs';
import {cameras} from './audit-cameras.mjs';
const biomes=['city','wall','town','suburb','square','oldtown','towers','monument','coast','under','future'];
const biome=process.argv[2],guarded=process.argv.includes('--guard');
function units(){
 const mk=()=>{const parts=ids.map(kind=>({kind,name:'drone-'+kind+'-0'}));
  const draws=parts.map((p,i)=>({mesh:p.name,count:1,first:i}));
  const data=new Float32Array(draws.flatMap(()=>[0,-900,0,0,.01,.01,.01,16,0,0,0,1]));
  return {draws,parts,data};
 };
 for(const corrupt of [
   f=>f.draws[0].live=1,f=>f.draws[3].back=0,f=>f.draws[2].count=2,
   f=>f.parts.pop(),f=>f.draws[1].first=0,f=>f.draws[1].mesh=f.draws[0].mesh,
   f=>f.data[8]=1,f=>f.data[1]=-899,f=>f.draws[5].r=1,f=>f.draws.pop()
 ]){
   const f=mk();corrupt(f);const before=structuredClone(f);
   assert.equal(startParked(f,f.draws,f.parts,ids),0);assert.deepEqual(f,before);
 }
 const f=mk();assert.equal(startParked(f,f.draws,f.parts,ids),12);
 assert(f.draws.every(d=>d.live===0&&d.back===0));
 f.draws[0].live=1;assert.equal(startParked(f,f.draws,f.parts,ids),0);assert.equal(f.draws[0].live,1);
}
units();hold();
if(biome==='--survey'){
 const result={};
 for(const key of biomes){
   hold();
   execFileSync(process.execPath,[fileURLToPath(import.meta.url),key,'--inventory'],{stdio:'inherit'});
   result[key]=json(base+'/inventory-'+key+'.json');
 }
 save(base+'/inventory.json',result);process.exit(0);
}
assert(biomes.includes(biome));
const site=base+'/'+(biome==='wall'?'wall':'city');
process.env.ROOT=site+'/capital';process.env.TMPDIR=base;
const moduleAt=base+'/loader-'+biome+'.mjs';
const loader=read(src+'/chunk/audit/load.mjs')
 .replace("from '../../src/chunk/future-look.js'","from '"+site+"/capital/src/chunk/future-look.js'")
 .replace("const here = join(dirname(fileURLToPath(import.meta.url)), '../..')","const here = "+JSON.stringify(site+'/capital'))
 .replace('export { canopyMesh }', "export { createFleet,FLEET } from './fleet.js'; export { PARTS,MODEL } from './models.js'; export { drawRanges } from './draw-ranges.js'; export { canopyMesh }");
writeFileSync(moduleAt,loader);
await import(src+'/chunk/audit/passage-dom.mjs');
Object.assign(navigator,{getGamepads:()=>[]});globalThis.window=globalThis;
const {load}=await import(moduleAt);
const seed=['town','suburb'].includes(biome)?7:8;
const {world:w,W,MESH,PARTS,VERT,INDEX,createFleet,FLEET,drawRanges,dropSpot}=await load(biome,seed);
const draws=drawRanges(w,MESH,VERT,INDEX,true),models=draws.filter(d=>d.mesh.startsWith('drone-'));
const owned=models.filter(d=>ids.includes(d.mesh.split('-')[1])),shots=cameras(w,biome);
assert.deepEqual(FLEET.map(a=>a[0]).sort(),ids.slice().sort());
const groups=ids.map(kind=>{
 const m=owned.filter(d=>d.mesh.startsWith('drone-'+kind+'-'));
 const parts=PARTS.filter(p=>p.kind===kind);
 assert(m.length&&m.length===parts.length);
 m.forEach((d,i)=>assert(d.first===m[0].first+i&&d.mesh===parts[i].name));
 return {kind,head:m[0].first,end:m.at(-1).first+1,parts:parts.map(p=>p.part)};
});
const T=globalThis.__idleFleet=guarded?parkedFleet(w,draws,PARTS,MESH,ids):undefined;
if(!guarded){
 assert.equal(startParked(w,draws,PARTS,ids),owned.length,biome);
 assert(owned.every(d=>d.live===0&&d.back===0));
 assert(models.filter(d=>!owned.includes(d)).every(d=>d.live===undefined&&d.back===undefined));
}
const totals=rows=>({calls:2*rows.length,triangles:2*rows.reduce((sum,d)=>sum+MESH[d.mesh].count/3,0)});
const expected={parkedSavings:totals(owned),scoutSavingsEstimate:totals(owned.filter(d=>!d.mesh.startsWith('drone-scout-')))};
const ref=json(src+'/chunk/shots/'+biome+'/B1/cost.json');
const info={biome,seed,models:models.length,owned:owned.length,peak:ref.maxTriangles.view,callPeak:ref.maxCalls.view};
console.log(info);
if(process.argv.includes('--inventory')){
 save(base+'/inventory-'+biome+'.json',info);process.exit(0);
}
assert(['city','wall'].includes(biome));
const source=read(import.meta.dirname+'/idle-city-test.mjs');
const stub=source.slice(source.indexOf('globalThis.GPUCommandEncoder='),source.indexOf('const start=(new Function'));
const hook=restHook(biome,guarded,groups);
const install=replaceOnce(stub,"globalThis.__BIOME__='city';","globalThis.__BIOME__="+JSON.stringify(biome)+";");
new Function('W','T','MESH','models','shots','createFleet','w','dropSpot','ids','assert',install)(
 W,T,MESH,models,shots,createFleet,w,dropSpot,ids,assert);
if(process.argv.includes('--flight-test')){
 const c=globalThis.__cap,rate=48;
 c.E.draw=()=>{}; // This check concerns pilot clearance only.
 c.go(biome==='wall'?'gate':'passageRun-day');c.walk(true);
 const pause=seconds=>{for(let n=0;n<Math.round(seconds*rate);n++)requestAnimationFrame(()=>{})};
 const tap=(code,n)=>{document.body.dispatchEvent({code,type:'keydown'});pause(n);document.body.dispatchEvent({code,type:'keyup'})};
 pause(.9);tap('Space',3);pause(2.2);
 const take=()=>{const {x,y,z,off,landed}=c.pilot.d;assert(!off&&!landed,'Scout grounded');return [x,y,z]};
 const begin=take(),span=[];
 for(let leg=0;leg<8;leg++){
   const path=[take()];
   for(const k of ['KeyA','KeyD','KeyD','KeyA']){tap(k,1.4);path.push(take());pause(.65);path.push(take())}
   span.push(Math.hypot(...[0,1,2].map(i=>Math.max(...path.map(a=>a[i]))-Math.min(...path.map(a=>a[i])))));
 }
 const result={begin,span,end:take(),rate};console.log(result);
 save(base+'/'+biome+'/flight-test.json',result);assert(span.every(x=>x>=3),'Travel too short');
 process.exit(0);
}
const start=new Function('return '+hook)()(true);
const result={...info,visits:[],switches:[],warning:'CPU rehearsal only. Simulated buttons, paint, draws and depth.'};
async function visits(phase){
 for(const k of names(biome)){
   const r=await __idleCheck[phase==='scout'?'at':'parked'](k);
   validateAngle(r,phase,{...expected,pose:shots[k]},true);
   result.visits.push({phase,k,cold:r.eligibleRows,home:r.home,gain:r.altitudeGain});
 }
}
try{
 await visits('parked');await visits('scout');
 for(const k of ids){
    const row=await __idleCheck.switchTo(k);
    assert(row.accepted.eye&&row.accepted.near,'No simulated body '+k);
    result.switches.push({kind:k,cold:row.eligibleRows,xyz:row.xyz,props:row.loose?.length});
    if(k==='scout'){
      const hit=await __idleCheck.impact();
      result.gone=hit.damage.gone;result.scraps=hit.damage.scraps.length;result.detached=hit.damage.parts.length;
      assert(result.detached>0);
      await __idleCheck.repair();
    }
 }
 result.retired=(await __idleCheck.complete()).allRetired;assert.equal(result.retired,12);
 await visits('retired');
}finally{__idleCheck.restore(false)}
const path=base+'/'+biome+'/cpu-';
save(path+(guarded?'guard':'rest')+'.json',result);
if(guarded)assert.deepEqual(json(path+'guard.json'),json(path+'rest.json'));
console.log(biome,start.mode,result.retired,result.detached,result.visits.map(r=>r.cold));
