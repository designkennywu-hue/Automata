// Read the finished T-040 and accepted T-038 draw lists directly.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {area,edges,dot,sub,ext,apart,rect,intersect} from './campus-west-mesh.mjs';
const out='/tmp/astra-b14/shops',json=f=>JSON.parse(readFileSync(f,'utf8'));
const {source,changes,asphalt}=json(out+'/join.json');
const prior=json(source+'/capital/src/chunk/campus-mass.json'),locations=json(source+'/locations.json');
const final=json(out+'/after/capital/src/chunk/campus-mass.json'),{leases}=json('research/campus-register.json');
const moved=new Set(changes.modified);
assert.equal(asphalt.first,5110);
assert.deepEqual(prior.ground,final.ground);
assert.deepEqual(prior.volumes,final.volumes);
for(const [name,faces] of Object.entries(prior.rails))assert.deepEqual(final.rails[name],faces);
for(const [name,view] of Object.entries(prior.views))assert.deepEqual(final.views[name],view);
assert.deepEqual(final.lights.slice(0,prior.lights.length),prior.lights);
const row=(q,k)=>q.data.slice(12*k,12*k+12);
let kept=0;
for(const [k,d] of prior.draws.entries())if(!moved.has(k)){
  assert.deepEqual(final.draws[k],d);
  assert.deepEqual(row(final,k),row(prior,k));
  kept++;
}
const section=(p,l,h,i)=>({p:area(p)>0?p:p.slice().reverse(),lim:ext(p),l,h,i});
function pieces(q){
  const all=[];
  for(const {mesh,first:i} of q.draws){
    const [x,y,z,a,w,h,d]=row(q,i);
    const move=([u,v])=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v];
    const t=q.volumes[mesh];
    if(t){
      const pts=t.p.map(([u,,v])=>[x+u,z+v]);
      all.push(section(pts,y+Math.min(...t.p.map(p=>p[3])),y+Math.max(...t.p.map(p=>p[1])),i));
    }else if(mesh==='box'){
      all.push(section(rect(-w/2,w/2,-d/2,d/2).map(move),y,y+h,i));
    }else if(mesh.startsWith('lease')){
      const p=q.rails[mesh][0].P;
      all.push(section(p.map(([u,,v])=>move([u,v])),y,y+Math.max(...p.map(q=>q[1])),i));
    }
  }
  return all;
}
const base=pieces(prior),placed=pieces(final);
const changed=placed.filter(x=>moved.has(x.i)||x.i>=changes.base);
const touches=(a,p)=>a.lim.every(([l,r],i)=>p[i]>=l-1e-6&&p[i]<=r+1e-6)&&
  edges(a.p).every(e=>dot(sub(p,e.a),e.in)>=-1e-6);
const occupancy=(list,p)=>list.filter(q=>q.l<=10.001&&q.h>10.01&&touches(q,p)).map(q=>q.i);
const differences=[],fittings=[],overlap=[];
for(const q of leases){
  const before=occupancy(base,q.point),after=occupancy(placed,q.point);
  if(JSON.stringify(before)!==JSON.stringify(after))differences.push({plot:q.plot,id:q.lease,before,after});
  const lim=ext(q.bay),hits=changed.filter(t=>t.l<=10.001&&!apart(lim,t.lim)&&Math.abs(area(intersect(q.bay,t.p)))>1e-5);
  if(hits.length)fittings.push({plot:q.plot,parts:hits.map(t=>t.i)});
}
for(const r of locations.addresses)assert.deepEqual(occupancy(placed,r.at),occupancy(base,r.at));
for(const a of changed)for(const b of placed){
  if(a.i===b.i||apart(a.lim,b.lim)||Math.min(a.h,b.h)-Math.max(a.l,b.l)<1e-5)continue;
  const m2=Math.abs(area(intersect(a.p,b.p)));
  if(m2>1e-5)overlap.push([a.i,b.i,m2]);
}
const result={kept,asphalt,leases:leases.length,anchors:locations.addresses.length,components:locations.components,
  inheritedFittings:locations.fittings,changed:changed.length,differences,fittings,overlap};
writeFileSync(out+'/locations.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result).slice(0,1200));
assert.equal(leases.length,117);
assert.equal(leases.length,locations.leases);
assert.deepEqual(locations.conflicts,[]);
assert.deepEqual(locations.differences,[]);
assert.deepEqual(overlap,[]);
assert.deepEqual(differences.map(t=>t.plot).sort(),[1710,1812]);
assert(fittings.every(t=>[1710,1812].includes(t.plot)));
