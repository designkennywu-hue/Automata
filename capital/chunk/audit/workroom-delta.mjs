// From capital: node chunk/audit/workroom-delta.mjs [--overlap-only | --trace] [rays=10245]
// One copy of current sources. Toggle only the final City workroom call.
import assert from 'node:assert/strict';
import {cpSync,mkdirSync,mkdtempSync,readFileSync,rmSync,symlinkSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {audit} from './overlap.mjs';
const here=fileURLToPath(new URL('../../',import.meta.url));
const scratch=mkdtempSync(join(tmpdir(),'workroom-delta-')),root=join(scratch,'capital');
const originalRoot=process.env.ROOT;
const round=n=>+n.toFixed(4);
const rays=Number(process.argv.find(a=>a.startsWith('rays='))?.slice(5)??12000);
assert(Number.isSafeInteger(rays)&&rays>0);
const source=join(here,'chunk/audit/solid-b8.mjs');
let runner=source;
// Preserve the exact seeded sample count on hosts where the stock 15 s
// limit truncates the walk and changes every subsequent random draw.
function installTrace(){
  for(const file of ['load.mjs','truth.mjs'])symlinkSync(join(here,'chunk/audit',file),join(scratch,file));
  const original=readFileSync(source,'utf8');
  const before='e.through++;';
  assert.equal(original.split(before).length,2,'Review vehicle recorder');
  const probe=original.replace('performance.now() - t0 < 15000','performance.now() - t0 < 90000')
    .replace('go(c, s); if (!c.climb)','go(c, s); const raw=[...c.p]; if (!c.climb)')
    .replace(before,before+` console.log('contact',JSON.stringify({kind,run:i,tick:k,start:h.p,mesh:x.b.name,
      prev:was,raw,final:c.p,at:x.p,normal:x.n,travel:l,hit:x.t,overrun:l-x.t,
      collision:solid.ray(B,was,m.map(v=>v/l),l)?.t}));`);
  runner=join(scratch,'solid-trace.mjs');
  writeFileSync(runner,probe);
}
async function survey(label){
  const {load}=await import('./load.mjs?workroom-'+label);
  const L=await load('city',8,{jobSeed:null}),w=L.world,D=w.data;
  const room=w.threadLane?.workroom,flat=w.interiors.find(f=>f.property?.id===w.threadLane.shop);
  assert.equal(!!room,label==='integrated','Workroom selector in '+label);
  const {counts,samples,coverage}=await audit(L,{all:true});
  const flags=[];
  for(const [type,items] of Object.entries(samples))for(const item of items){
    const key=JSON.stringify([type,item.kind,item.mesh,item.at,item.other?.kind,item.other?.mesh,item.other?.at,item.metres]);
    const details=p=>{
      const {at:[x,y,z],id}=p;
      const [u,v]=flat.local(x,z);
      return {...p,row:typeof id==='number'?Array.from(D.slice(id*12,id*12+12),round):null,
        flat:[u,y-flat.y-flat.upperFloor,v].map(round),
        ...(room?{workroom:[...room.local(x,z),y-room.y].map(round)}:{})};
    };
    flags.push({type,key,metres:item.metres,object:details(item),other:item.other&&details(item.other)});
  }
  const hash=createHash('sha256');
  let fastway=0;
  for(const d of w.draws)if(d.mesh==='fastway'){
    fastway+=d.count;
    hash.update(D.subarray(12*d.first,12*(d.first+d.count)));
  }
  const mesh=L.MESH.fastway;
  assert(fastway&&mesh.count);
  const points=new Float32Array(mesh.count*3);
  for(let i=0;i<mesh.count;i++){
    const p=L.INDEX[mesh.first+i]*6;
    points.set(L.VERT.slice(p,p+3),3*i);
  }
  hash.update(points);
  const nearFlat=flags.filter(({object,other})=>[object,other].some(p=>
    p&&Math.hypot(p.flat[0],p.flat[2])<20)).map(({key})=>JSON.parse(key));
  const {stackExamples,...checked}=coverage;
  return {copies:w.copies,places:w.places,room:room&&[room.x,room.y,room.z],counts,checked,nearFlat,
    fastway,triangles:mesh.count/3,fastwayHash:hash.digest('hex'),flags};
}
function difference(a,b){
  const pending=new Map();
  for(const f of b)pending.set(f.key,(pending.get(f.key)||0)+1);
  return a.filter(f=>{
    if(!pending.get(f.key))return true;
    pending.set(f.key,pending.get(f.key)-1);
    return false;
  }).map(({key,...f})=>f);
}
function solid(label){
  const env={...process.env,ROOT:root};
  delete env.BIOME_JOB_SEED;
  const result=spawnSync(process.execPath,[runner,'city',String(rays),'40','12'],
    {cwd:here,encoding:'utf8',env});
  if(result.error)throw result.error;
  console.log(label,result.stdout.trim());
  assert.equal(result.status,0,result.stderr||result.stdout);
  assert(result.stdout.includes(' '+rays+' lines,')&&result.stdout.includes('40 drones 480 s'),
    'Wall-clock cap shortened the survey. Use --trace for matched ray counts.');
  assert.equal((result.stdout.match(/ 12 runs,/g)||[]).length,4,'Missing vehicle runs');
  return result.stdout;
}
try{
  symlinkSync(join(here,'../drone'),join(scratch,'drone'),'dir');
  mkdirSync(join(root,'chunk'),{recursive:true});
  for(const dir of ['chunk/library','node_modules'])symlinkSync(join(here,dir),join(root,dir),'dir');
  cpSync(join(here,'chunk/drones.mjs'),join(root,'chunk/drones.mjs'));
  cpSync(join(here,'src'),join(root,'src'),{recursive:true});
  const file=join(root,'src/chunk/interiors.js'),original=readFileSync(file,'utf8');
  console.log('Workroom source',createHash('sha256').update(readFileSync(join(root,'src/chunk/thread-workroom.js'))).digest('hex'));
  const call="if(name==='city')threadWorkroom(world);";
  assert.equal(original.split(call).length,2,'Review the workroom selector');
  const control=original.replace(call,'');
  process.env.ROOT=root;
  writeFileSync(file,control);
  const before=await survey('control');
  writeFileSync(file,original);
  const now=await survey('integrated');
  const added=difference(now.flags,before.flags),removed=difference(before.flags,now.flags);
  for(const {flags,places,...s} of [before,now])console.log(JSON.stringify({...s,places:places.length}));
  console.log(JSON.stringify({added,removed},null,1));
  assert.deepEqual(now.places,before.places,'Random drop anchors changed');
  assert.equal(now.fastwayHash,before.fastwayHash,'Expressway placements changed');
  if(!process.argv.includes('--overlap-only')){
    if(process.argv.includes('--trace'))installTrace();
    writeFileSync(file,control);
    const left=solid('control');
    writeFileSync(file,original);
    const right=solid('integrated');
    if(runner!==source)assert.deepEqual(right.match(/^contact .+$/gm),left.match(/^contact .+$/gm),
      'Vehicle contact traces changed');
  }
  assert.equal(added.length,0,'Review the added overlap flags above');
}finally{
  if(originalRoot===undefined)delete process.env.ROOT;
  else process.env.ROOT=originalRoot;
  rmSync(scratch,{recursive:true,force:true});
}
