// Independent test of T-049 at the real traffic offsets, both directions.
// Run from capital with node chunk/audit/verge-motion.mjs. These probes
// use along() and final visible mesh buffers, not the road generator.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const out='/tmp/astra-b17/junction',json=p=>JSON.parse(readFileSync(p));
const spec=json(out+'/paths.json'),{views}=json(join(spec.folder,'model.json'));
const plan=json('research/edge-junction.json'),snapshot=json(join(out,'survey.json'));
const self=fileURLToPath(import.meta.url),mode=process.argv[2];
const save=(p,x)=>writeFileSync(join(spec.folder,p),JSON.stringify(x,null,2)+'\n');
const keys=['junction','vergePlot','bakeryCourt','costumeGate','junctionTurn','meadowCross','streetAir'];
const root=mode==='before'?spec.before:spec.root;
if(!mode){
 for(const stage of ['before','after']){
  execFileSync(process.execPath,[self,stage],{stdio:'inherit'});
 }
 const [a,b]=['before','after'].map(n=>json(join(spec.folder,n+'-motion.json')));
 assert.equal(a.movers,b.movers);assert.equal(a.positions.length,b.positions.length);
 const worst={road:0,feet:0,travel:0,offset:0,residual:0},bad=[];
 let moved=0;
 for(const [i,s] of b.positions.entries()){
  const t=a.positions[i],d=s.y-t.y;
  if(d>.0002)moved++;
  const diffs={road:Math.abs(s.surface-t.surface-d),feet:Math.abs(s.floor-t.floor-d),
    travel:Math.hypot(s.x-t.x,s.z-t.z),offset:Math.abs(s.y-s.surface),residual:Math.abs(s.surface-s.floor)};
  for(const [k,v] of Object.entries(diffs))worst[k]=Math.max(v,worst[k]);
  if(d<-.0002||d>.1502||diffs.road>.002||diffs.travel>.002||diffs.feet>.002)bad.push({i,t,s,diffs});
 }
 const result={samples:b.positions.length,changed:moved,movers:b.movers,worst,exceptions:bad.length,first:bad.slice(0,6),
  before:a.cost,after:b.cost,priorBytes:a.bytes,bytes:b.bytes};
 save('motion.json',result);
 console.log('Paired',result.samples,moved,'moving',result.movers,'maxima',worst,'exceptions',bad.length);
 assert(moved>0);assert(!bad.length,'Inspect motion.json');
 process.exit(0);
}
assert(['before','after'].includes(mode));
process.env.ROOT=root;
const {load}=await import('./load.mjs'),{truth}=await import('./truth.mjs'),{profile}=await import('./view-cost.mjs');
const {along}=await import(pathToFileURL(join(root,'src/roads.js')));
const L=await load('city',8),{world:w,solid,B}=L,V=truth(L);
const positions=[],cost={};
let movers=0;
for(const lane of snapshot.lanes){
 const T=w.traffic.tables[lane.i],vehicles=w.traffic.movers.filter(m=>m.path===lane.i);
 assert.equal(vehicles.length,lane.n);movers+=vehicles.length;
 assert.deepEqual([...new Set(vehicles.map(m=>m.off))],lane.offsets);
 for(const m of plan.mouths){
  const start=m.ramps[0]-.4,end=m.ramps.at(-1)+.4;
  if(start<lane.p[2]||end>lane.p[5])continue;
  const count=Math.ceil((end-start)/.22);
  for(const off of lane.offsets)for(let j=0;j<=count;j++){
   const at=start+(end-start)*(j+.37)/(count+1),p=[];
   along(T,at-lane.p[2],off,Math.sign(off),p);
   const [x,y,z]=p,h=V.ray([x,11.1,z],[0,-1,0],1.7);
   assert(h,'No visible road at '+p);
   const floor=solid.under(B,x,z,10.5);
   positions.push({x,y,z,floor,surface:h.p[1],mesh:h.b.name});
  }
 }
}
assert.equal(movers,75);
const eyes=Object.fromEntries(keys.map(k=>[k,views[k]]));
if(mode==='after')for(const k of keys)assert.deepEqual(w.shotsExtra[k],eyes[k]);
const {bufferBytes:bytes}=profile({...L,world:{...w,shots:eyes,shotsExtra:{}}},'city',{
 breakdown:({view,calls,triangles})=>{cost[view]={calls,triangles};}
});
save(mode+'-motion.json',{cost,bytes,positions,movers});
