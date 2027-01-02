// Reconstruct every new grouped section rather than relying on the inherited
// lease metadata of a test world. Check all registered points at street level.
import {area,edges,dot,sub,ext,apart,rect,intersect} from './campus-west-mesh.mjs';
import assert from 'node:assert/strict';
import {data,json,write,out as b13,base,old} from './campus-join-model.mjs';
const restored=process.argv.includes('--b14'),out=restored?'/tmp/astra-b14':b13;
const prior=json(base+'/src/chunk/campus-mass.json');
const joined=json(out+(restored?'/control':'/join')+'/capital/src/chunk/campus-mass.json');
const final=json(out+'/arcade/capital/src/chunk/campus-mass.json');
const check=json(out+'/arcade/verify.json');
const {leases}=data('research/campus-register.json');
const builds=spec=>{
  const all=[];
  for(const d of spec.draws){
    const [x,y,z,a,b,h,l]=spec.data.slice(d.first*12,d.first*12+7);
    const v=spec.volumes[d.mesh];
    if(y>10.001||(!v&&d.mesh!=='box')||(!v&&y+h<=10.01))continue;
    const p=v?v.p.map(([u,,v])=>[u+x,v+z]):
      rect(-b/2,b/2,-l/2,l/2).map(([u,v])=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v]);
    all.push({p,lim:ext(p),copy:d.first});
  }
  return all;
};
const earlier=builds(prior),control=builds(joined),kit=[];
for(const {mesh,first} of final.draws.slice(joined.draws.length)){
  if(mesh.startsWith('landCampus_'))continue;
  if(restored&&mesh==='box'){
    const [x,y,z,a,w,h,d,material]=final.data.slice(first*12,first*12+8);
    assert.equal(material,66);
    assert(y>10.3&&h===3.5&&d===.136&&w>=3);
    const p=rect(-w/2,w/2,-d/2,d/2).map(([u,v])=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v]);
    kit.push({p,lim:ext(p),mesh,k:first,Y:y-10,H:y-10+h});
    continue;
  }
  const F=final.rails[mesh],i=first*12,[x,y,z,a]=final.data.slice(i,i+4);
  assert(a===0&&F.length%6===0);
  for(let k=0;k<F.length;k+=6){
    const p=F[k].P.map(([u,,v])=>[x+u,z+v]),Y=F[k].P[0][1]+y-10,H=F[k+1].P[0][1]+y-10;
    assert(Y>-.00001&&H>Y&&area(p)>.00001);
    kit.push({p,lim:ext(p),mesh,k,Y,H});
  }
}
const ground=kit.filter(t=>t.Y<.001);
const count=(p,list)=>list.filter(q=>q.lim.every(([a,b],i)=>p[i]>a-1e-7&&p[i]<b+1e-7)&&edges(q.p).every(e=>dot(sub(p,e.a),e.in)>=-1e-7)).length;
const oldPoints=old.controls.tenants.map(q=>{
  const initial=count(q.p,earlier),site=count(q.p,control),fixtures=count(q.p,ground);
  assert.deepEqual([initial,site,fixtures],[1,1,0],q.id);
  return {id:q.id,site:q.site,at:q.p};
});
const differences=[],conflicts=[],fittings=[];
for(const q of leases){
  const p=q.point,before=count(p,earlier),joined=count(p,control),fixtures=count(p,ground);
  if(before!==joined)differences.push({lease:q.lease,plot:q.plot,before,joined});
  if(fixtures)conflicts.push(q.lease);
  const lim=ext(q.bay),hits=ground.filter(t=>!apart(lim,t.lim)&&Math.abs(area(intersect(q.bay,t.p)))>.00001);
  if(hits.length)fittings.push({plot:q.plot,count:hits.length,m2:hits.reduce((n,t)=>n+Math.abs(area(intersect(q.bay,t.p))),0)});
}
assert.equal(kit.length,check.kit.proof.supported);
assert(!check.illumination.some(t=>!t.path||!t.above||t.path<.06));
const report={addresses:oldPoints,leases:leases.length,components:kit.length,ground:ground.length,differences,conflicts,fittings};
console.log({leases:leases.length,anchors:oldPoints.length,components:kit.length,ground:ground.length,differences,conflicts,fittings});
write(out+'/arcade/locations.json',report);
assert(!conflicts.length);
