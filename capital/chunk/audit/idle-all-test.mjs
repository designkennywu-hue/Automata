// B24. Exercise the exact staged initializer on original model rows and
// native drawRanges in each preview. Separate processes limit peak memory.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {hold,ids,src,read,save,json,digest} from './idle-city-base.mjs';
import {seeds,peaks,root,candidate} from './idle-all-stage.mjs';
import {parkUnusedVehicles} from './idle-all-init.mjs';
import {cameras} from './audit-cameras.mjs';
hold();
const [which,mode]=process.argv.slice(2),dir=root+'/plain/capital',manifest=json(root+'/stage.json');
assert.equal(digest(candidate),manifest.builds.plain.engine);
const actual=read(candidate),start=actual.indexOf('function parkUnusedVehicles(');
assert.equal(actual.slice(start,start+parkUnusedVehicles.toString().length),parkUnusedVehicles.toString());
const invoke=actual.split('\n').find(t=>t.includes("get('idleRest')"));
const setup=new Function('world','draws','parkedParts','location',parkUnusedVehicles.toString()+'\n'+invoke);
const prepare=(world,draws,parts,on)=>setup(world,draws,parts,{search:'?biome=wall&seed=8'+(on?'':'&idleRest=off')});
function units(){
 const fresh=()=>{
  const parts=[...ids,'loose0','stand'].map(kind=>({kind,name:'drone-'+kind+'-0'}));
  const draws=parts.map(({name},i)=>({first:i,mesh:name,count:1}));
  const data=new Float32Array(draws.flatMap(()=>[0,-900,0,0,.01,.01,.01,16,0,0,0,1]));
  return {world:{draws,data},draws:draws.slice(),parts};
 };
 const cases=[
  x=>x.draws.pop(),x=>x.parts.pop(),x=>x.draws.reverse(),x=>x.world.draws.pop(),
  x=>x.draws[0]={...x.draws[0]},x=>x.draws[8].mesh=x.draws[7].mesh,
  x=>x.draws[2].first++,x=>x.draws[8].first=5,x=>x.draws[0].first=-1,
  x=>x.draws[1].count=2,x=>x.draws[4].r=1,x=>x.draws[5].mover=true,
  x=>x.draws.at(-1).back=0,x=>x.draws.at(-3).live=1,x=>x.draws[5].room={},
  x=>x.world.data[2]=.01,x=>x.world.data[7]=0,x=>x.world.data[10]=1,
  x=>x.world.data=x.world.data.slice(1),x=>Object.freeze(x.draws.at(-3)),
  x=>x.parts[4].kind='other',x=>x.draws.push({...x.draws[0]}),
  x=>{x.parts[4].kind='new';x.draws[4].mesh=x.parts[4].name='drone-new-0'}
 ];
 for(const corrupt of cases){
  const x=fresh();corrupt(x);const copy=structuredClone(x);
  prepare(x.world,x.draws,x.parts,true);assert.deepEqual(x,copy);
 }
 const x=fresh(),ref=structuredClone(x);
 prepare(x.world,x.draws,x.parts,false);assert.deepEqual(x,ref);
 prepare(x.world,x.draws,x.parts,true);assert(x.draws.every((d,i)=>i<12?d.live===0&&d.back===0:!('live'in d||'back'in d)));
 x.draws[3].live=1;const used=structuredClone(x);
 prepare(x.world,x.draws,x.parts,true);assert.deepEqual(x,used);
 return cases.length;
}
if(which==='--survey'||which==='--controllers'){
 const pilot=which==='--controllers',data={fallback:units(),biomes:{}};
 for(const k of pilot?['city','wall','square']:Object.keys(seeds)){
   hold();
   execFileSync(process.execPath,[process.argv[1],k,pilot?'pilot':'inventory'],{stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
   data.biomes[k]=json(root+'/'+k+'-'+(pilot?'pilot':'inventory')+'.json');
 }
 save(root+'/'+(pilot?'controllers':'survey')+'.json',data);
 console.log(data.fallback,'corrupted fixtures, off and used rows unchanged.');
 process.exit(0);
}
assert(which in seeds);
const biome=which,seed=seeds[biome],peak=peaks[biome];
process.env.ROOT=dir;process.env.TMPDIR=root;
const file=root+'/load-'+biome+'.mjs';
const loader=read(src+'/chunk/audit/load.mjs')
 .replace("from '../../src/chunk/future-look.js'","from '"+dir+"/src/chunk/future-look.js'")
 .replace("const here = join(dirname(fileURLToPath(import.meta.url)), '../..')","const here = "+JSON.stringify(dir))
 .replace('export { canopyMesh }', "export { createFleet,FLEET } from './fleet.js'; export { PARTS,MODEL } from './models.js'; export { drawRanges } from './draw-ranges.js'; export { canopyMesh }");
writeFileSync(file,loader);
await import('./passage-dom.mjs');
Object.assign(navigator,{getGamepads:()=>[]});globalThis.window=globalThis;
const {load}=await import(file);
const {world:w,W,MESH,PARTS,VERT,INDEX,createFleet,FLEET,drawRanges,dropSpot}=await load(biome,seed);
const draws=drawRanges(w,MESH,VERT,INDEX,true),models=draws.filter(d=>d.mesh.startsWith('drone-'));
const shots=cameras(w,biome),owned=models.filter(d=>ids.includes(d.mesh.split('-')[1])),other=models.filter(d=>!owned.includes(d));
const groups=ids.map(kind=>{
 const m=owned.filter(d=>d.mesh.startsWith('drone-'+kind+'-'));
 const parts=PARTS.filter(t=>t.kind===kind);
 assert(m.length===parts.length&&m.length);
 return {kind,head:m[0].first,end:m.at(-1).first+1,parts:parts.map(p=>p.part)};
});
assert.deepEqual(FLEET.map(a=>a[0]).toSorted(),ids.toSorted());
const original=structuredClone(models),check=()=>assert.deepEqual(models,original);
prepare(w,draws,PARTS,false);check();
const n=12*owned.at(-1).first+7,before=w.data[n];
w.data[n]=0;prepare(w,draws,PARTS,true);check();w.data[n]=before;
prepare(w,draws,PARTS,true);
assert(owned.every(d=>d.live===0&&d.back===0),'Initializer fallback at '+biome);
assert(other.every(d=>!('live'in d||'back'in d)));
assert.equal(owned.length,632);assert.equal(other.length,62);assert(shots[peak],peak);
const totals=rows=>({calls:2*rows.length,triangles:2*rows.reduce((sum,d)=>sum+MESH[d.mesh].count/3,0)});
const expected={parkedSavings:totals(owned),scoutSavingsEstimate:totals(owned.filter(d=>!d.mesh.startsWith('drone-scout-')))};
const probes=Object.entries(shots).filter(([,s])=>s.dist===0&&s.y<24&&s.y>=10).map(([name,s])=>[name,[s.x,s.y,s.z],s.yaw,s.pitch]);
const info={biome,seed,models:models.length,owned:owned.length,other:other.length,first:models[0].first,
  dataBytes:w.data.byteLength,peak,pose:shots[peak],expected,groups,probes};
console.log(biome,peak,info.pose.mood,owned.length,info.first,other.length);
if(mode==='inventory')save(root+'/'+biome+'-inventory.json',info);
else if(mode==='drive'||mode==='baseline'){
 if(mode==='baseline'){for(const d of owned){delete d.live;delete d.back}check();prepare(w,draws,PARTS,false);check()}
 const {drive}=await import('./idle-all-drive.mjs');
 drive({biome,W,MESH,models,shots,createFleet,w,dropSpot});
}else if(mode==='pilot'){
 const {pilotTest}=await import('./idle-all-pilot.mjs');
 const result=await pilotTest({biome,W,MESH,models,shots,createFleet,w,dropSpot,ids,assert,groups,expected});
 save(root+'/'+biome+'-pilot.json',result);
}else throw Error('Expected --survey or --controllers');
