// Read only the fixed B11 mass data and the address surveys. This does
// not infer live doors from a position inside a building envelope.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {area,rect,sub,dot,distance,edges,intersect} from './campus-west-mesh.mjs';
const read=f=>JSON.parse(readFileSync(f,'utf8')),root='/tmp/astra-b11/campus';
const path=fileURLToPath(new URL('../../research/',import.meta.url));
const {blocks,total}=read(path+'campus-density.json'),{leases}=read(path+'campus-register.json');
const state=read(root+'/after/capital/src/chunk/campus-mass.json');
const footprint=state.draws.flatMap(d=>{
  const [x,y,z,a,w,h,l]=state.data.slice(d.first*12,d.first*12+7);
  if(y>10.001||d.mesh.startsWith('land'))return [];
  const p=d.mesh==='box'?rect(-w/2,w/2,-l/2,l/2).map(([u,v])=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]):
    state.volumes[d.mesh].p.map(([u,,v])=>[x+u,z+v]);
  return [{p,copy:d.first}];
});
const anchors=blocks.flatMap(b=>b.doors.map(({id,p,use,host})=>{
  const ref=leases.filter(t=>t.lease===id);assert.equal(ref.length,1);assert(distance(p,ref[0].point)<.0001);
  const margin=q=>Math.min(...edges(q).map(e=>dot(sub(p,e.a),e.in)));
  const hit=footprint.filter(q=>margin(q.p)>-1e-7);assert.equal(hit.length,1,id);
  return {site:b.id,lease:id,use,p,former:ref[0].plot,volume:b.buildings[host].label,copy:hit[0].copy,
    distanceToFace:Math.max(0,margin(hit[0].p)),onFace:margin(hit[0].p)<.0001};
}));
assert.equal(new Set(anchors.map(q=>q.lease)).size,13);
// A deliberately conservative sensitivity check. Count none of the volume in
// the first 4.10 m of all five hall buildings, even where back walls remain.
const stage=blocks[0].buildings.find(q=>q.label==='Stage'),stageM3=stage.h*area(stage.p);
const openM3=blocks.find(q=>q.id===10).buildings.reduce((n,t)=>n+4.10*area(t.p),0);
const lowerBound=total.newM3-stageM3-openM3;
console.log(anchors.map(q=>[q.site,q.volume,q.distanceToFace.toFixed(4)]));
console.log({stageM3,openM3,lowerBound,old:total.oldM3});
writeFileSync(root+'/anchors.json',JSON.stringify({anchors,total,stageM3,openM3,lowerBound},null,2)+'\n');
