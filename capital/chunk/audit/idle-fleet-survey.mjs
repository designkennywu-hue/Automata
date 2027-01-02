// Diagnostic process only. Keep the game's original movement, damage,
// draws, geometry and material baking. The CPU paint mask stands in for
// text rendered on an HTML canvas, so live counts must be obtained on GPU.
import assert from 'node:assert/strict';
import {writeFileSync,existsSync,symlinkSync} from 'node:fs';
import {join} from 'node:path';
import {dir,src,control,ids,hold,copy,read,save} from './idle-fleet-base.mjs';
hold();
if(!existsSync(control))copy(control);
if(!existsSync(join(dir,'node_modules')))symlinkSync(join(src,'node_modules'),join(dir,'node_modules'),'dir');
process.env.ROOT=control+'/capital';process.env.TMPDIR=dir;
const moduleAt=dir+'/inventory.mjs';
const loader=read(src+'/chunk/audit/load.mjs')
  .replace("from '../../src/chunk/future-look.js'","from '"+control+"/capital/src/chunk/future-look.js'")
  .replace("const here = join(dirname(fileURLToPath(import.meta.url)), '../..')","const here = "+JSON.stringify(control+'/capital'))
  .replace('export { canopyMesh }', "export { createFleet,FLEET } from './fleet.js'; export { PARTS,MODEL } from './models.js'; export { drawRanges } from './draw-ranges.js'; export { canopyMesh }");
writeFileSync(moduleAt,loader);
await import(src+'/chunk/audit/passage-dom.mjs');
Object.assign(navigator,{getGamepads:()=>[]});
globalThis.window=globalThis;
const {load}=await import(moduleAt);
const {world:w,W,MESH,MODEL,PARTS,VERT,INDEX,createFleet,FLEET,drawRanges,dropSpot}=await load('wall',8);
const draws=drawRanges(w,MESH,VERT,INDEX,true);
const modelDraws=draws.filter(d=>d.mesh.startsWith('drone-'));
const group=k=>modelDraws.filter(d=>d.mesh.startsWith('drone-'+k+'-'));
const names=FLEET.map(t=>t[0]);
assert.deepEqual(names.slice().sort(),ids.slice().sort());
assert(PARTS.length===modelDraws.length);
const parked=new Float32Array([0,-900,0,0,.01,.01,.01,16,0,0,0,1]);
const ranges={};
for(const k of Object.keys(MODEL)){
 const rows=group(k);
 assert(rows.length>0);
 const head=rows[0].first;
 for(const [i,d] of rows.entries()){
   assert(w.draws.includes(d)&&d.count===1&&d.first===head+i&&d.live===undefined&&d.back===undefined);
   assert.equal(d.mesh,MODEL[k].parts[i].name);
   assert.deepEqual(w.data.slice(12*d.first,12*d.first+12),parked);
 }
 ranges[k]={head,end:head+rows.length,count:rows.length,triangles:rows.reduce((n,d)=>n+MESH[d.mesh].count/3,0)};
}
console.log('CPU paint-mask inventory',PARTS.length,names);
const armed=process.argv.includes('--trial');
const T=armed?(await import('./idle-fleet-ranges.mjs')).parkedFleet(w,draws,PARTS,MESH,ids):null;
let frame=0,pilot=null;
const writes=[],skins=[],stages=[],instance=w.data.slice(),touched=new Set();
const E={
 cut(){},move(i,r){this.moveMany(i,new Float32Array(r))},
 moveMany(i,a){
   instance.set(a,i*12);
   const end=i+Math.ceil(a.length/12);
   T?.write(i,a.length);
   if(i<modelDraws.at(-1).first+1&&end>modelDraws[0].first){
     writes.push({frame,i,end});
     for(let j=i;j<end;j++)touched.add(j);
   }
 },
 skin(v,i,at,parts){T?.skin(parts);skins.push({frame,fine:!!v,count:parts.length})},
 reskin(){}
};
function record(tag){
 T?.begin(pilot?.kind);
 const visible={},skips=[],initialized=[],untouched=[];
 for(const [k,r] of Object.entries(ranges)){
   const ds=group(k),rows=ds.filter(d=>d.live>0);
   if(rows.length)visible[k]=rows.length;
   if(ds.some(d=>d.live!==undefined))initialized.push(k);
   if(ds.every(d=>d.live===undefined&&!touched.has(d.first)))untouched.push(k);
   const hidden=ds.filter(d=>T?.skip(d));
   if(hidden.length){assert.equal(hidden.length,ds.length);skips.push(k)}
   if(T)assert.equal(hidden.length>0,ids.includes(k)&&untouched.includes(k)&&k!==pilot?.kind,tag+' '+k);
   for(const d of rows){
     assert(touched.has(d.first));
     assert(!T?.skip(d));
   }
 }
 if(T)for(const d of draws)if(!d.mesh.startsWith('drone-'))assert(!T.skip(d));
 const effect=draws.filter(d=>/^drone(grit|dot|dust|ring|skid)$/.test(d.mesh));
 const row={tag,visible,initialized,skips,untouched,effect:effect.map(d=>d.live??null),writes:writes.length,skins:skins.length};
 stages.push(row);console.log(tag,JSON.stringify(visible),skips.length);
 frame++;return row;
}
record('parked');
pilot=createFleet({world:w,W,E,keys:new Set(),canvas:{}});
assert(record('fleet created').effect.every(x=>x===0));
const {cameras}=await import(src+'/chunk/audit/audit-cameras.mjs');
const cam=cameras(w,'wall').neon;
const h=dropSpot({W,land:W.ground,cam,eye:[cam.x,cam.y,cam.z]});
pilot.start(h.p,h.yaw);
const advance=()=>{for(let i=0;i<3;i++)pilot.advance(1/120,1+frame+i/120)};
advance();
assert(record('launch').visible.scout);
for(let i=0;i<3&&!pilot.harm.scraps.length;i++)pilot.harm.injure(44,[1,0,0],false,[-40,0,0]);
advance();
const damage=pilot.harm.hurts.parts.map((p,i)=>({id:i,gone:p.gone,hurt:p.hurt}));
const gone=damage.filter(p=>p.gone).map(p=>p.id);
const broken=MODEL.scout.parts.filter(b=>gone.includes(b.part)).map(b=>w.draws.find(d=>d.mesh===b.name)).filter(d=>d.live);
const impact=record('damage');
assert(impact.visible.scout&&gone.length&&broken.length&&pilot.harm.scraps.length);
const loose=broken.map(d=>({name:d.mesh,position:Array.from(instance.slice(12*d.first,12*d.first+3))}));
pilot.press('KeyP');advance();
assert(record('repair').visible.scout&&!pilot.harm.scraps.length);
for(const k of ids.slice(1)){
 pilot.pick(k);advance();
 assert.equal(pilot.kind,k);
 const stage=record(k);
 assert(stage.visible[k]);
 if(k==='rover')for(let j=0;j<5;j++)assert(stage.visible['loose'+j]);
}
pilot.stop();assert(!Object.keys(record('stop').visible).length);
if(T)assert(!T.invalid);
save(join(dir,(armed?'guarded':'survey')+(process.argv.includes('--verify')?'-repeat':'')+'.json'),{source:control,paint:'CPU uniform alpha only',names,ranges,stages,damage,loose,writes,skins});
