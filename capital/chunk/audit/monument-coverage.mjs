// node chunk/audit/monument-coverage.mjs > /tmp/monument.json
// Compare pre-LOD static submissions against a full-detail 1080p depth buffer.
// A visible instance can contribute one pixel. This is NOT a GPU timing.
import {load} from './load.mjs';
import {profile} from './view-cost.mjs';
import assert from 'node:assert/strict';
const L=await load('monument',8),w=L.world;
process.argv.splice(2,Infinity,'monument','/tmp/astra-b5/depth','fountain','range=4600','size=1920x1080','seed=8');
const {render,instance,views,world}=await import('./geometry.mjs');
assert.equal(w.copies,world.copies);
const submitted=new Map(),covered=new Map(),projected=new Map();
const frames=profile({...L,world:{...w,shots:{fountain:views.fountain},shotsExtra:{}}},'monument',{
  breakdown:({costs})=>{for(const [k,v] of costs)submitted.set(k,v)}
});
const touches=new Uint8Array(w.copies),pixels=new Uint32Array(w.copies);
render(views.fountain,(_,id)=>{touches[id]=1});
for(const id of instance)if(id>=0)pixels[id]++;
for(const d of w.draws){
  if(d.mover||d.mesh.startsWith('drone'))continue;
  let t=0,v=0,n=0;
  for(let i=d.first;i<d.first+d.count;i++){t+=touches[i];v+=pixels[i]?1:0;n+=pixels[i]}
  const a=covered.get(d.mesh)??{projected:0,visible:0,pixels:0};
  a.projected+=t;a.visible+=v;a.pixels+=n;covered.set(d.mesh,a);
}
const rows=[...submitted].sort((a,b)=>b[1]-a[1]).map(([mesh,triangles])=>({mesh,triangles,...covered.get(mesh)}));
const park=rows.filter(d=>/^monpark(slim)?(leaf|wood)\d$/.test(d.mesh));
const total=k=>park.reduce((a,r)=>a+r[k],0);
console.log(JSON.stringify({view:frames.maxTriangles.view,width:1920,height:1080,source:'Static unmodified main pass. Projected and visible counts use full-detail triangle coverage in the offline renderer.',triangles:frames.maxTriangles.triangles,calls:frames.maxTriangles.calls,trees:Object.fromEntries(['triangles','projected','visible','pixels'].map(k=>[k,total(k)])),top:rows.slice(0,20),park},null,2));
