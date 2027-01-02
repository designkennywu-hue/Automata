// B12. Read only the isolated city inputs and survey. No page reads.
// Check the polygons actually emitted by the trial including the two
// market halls at site 43. World x,z coordinates, nominal (pre-Float32) metres.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {area,cross,intersect,rect,dot,sub,pairs,distance} from './campus-west-mesh.mjs';
const root='/tmp/astra-b12/campus',read=p=>JSON.parse(readFileSync(p)),m=k=>read(root+'/'+k+'/capital/src/chunk/campus-mass.json');
const before=m('before'),after=m('after'),play=m('play'),c=read(root+'/checks.json');
const {leases}=read(fileURLToPath(new URL('../../research/campus-register.json',import.meta.url)));
assert.deepEqual(before.views,after.views);
assert.deepEqual(before.ground,after.ground);
assert.deepEqual({...play,views:after.views},after);
assert.deepEqual({...after.views,poster:c.play.poster},play.views);
function solids(s){
  const out=[];
  for(const d of s.draws){
    if(d.mesh.startsWith('landCampus_'))continue;
    const [x,y,z,a,w,h,l]=s.data.slice(d.first*12,d.first*12+7);
    const p=d.mesh==='box'?rect(-w/2,w/2,-l/2,l/2).map(([u,v])=>
      [x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]):
      s.volumes[d.mesh].p.map(([u,,v])=>[u+x,v+z]);
    assert(area(p)>0);
    const top=d.mesh==='box'?h:s.volumes[d.mesh].p.reduce((y,q)=>Math.max(y,q[1]),0);
    out.push({copy:d.first,p,y:y-10,h:y-10+top});
  }
  return out;
}
const old=solids(before),now=solids(after),newWork=now.slice(-c.after.placed);
const overlap=(a,b)=>Math.abs(area(intersect(a,b)));
const oldGround=old.filter(t=>t.y<.001),newGround=now.filter(t=>t.y<.001);
let maxChange=0;
const tally=(list,q)=>list.reduce((n,t)=>n+overlap(t.p,q.bay),0);
for(const q of leases){
  const diff=Math.abs(tally(oldGround,q)-tally(newGround,q));
  assert(diff<1e-5,q.lease);
  maxChange=Math.max(maxChange,diff);
  for(const t of newWork)if(t.y<.001)assert(overlap(t.p,q.bay)<1e-5,q.lease);
}
// Check all new journey lines, including the radio portal. Each segment of
// the chain and each solid edge is exact in plan. The Prowl replay checks
// the paths for intersection in addition to this segment distance check.
function pointLine(p,a,b){
  const v=sub(b,a),t=Math.max(0,Math.min(1,dot(v,sub(p,a))/dot(v,v)));
  return distance(p,[a[0]+t*v[0],a[1]+t*v[1]]);
}
function margin(k){
  let least=Infinity,copy;
  for(const [a,b] of pairs(c.paths[k]))for(const t of now)if(t.y<2.85&&t.h>.06){
    for(const [u,v] of pairs([...t.p,t.p[0]])){
      const side=(p,q,r)=>cross(sub(q,p),sub(r,p));
      const crosses=side(a,b,u)*side(a,b,v)<0&&side(u,v,a)*side(u,v,b)<0;
      const d=crosses?0:Math.min(pointLine(a,u,v),pointLine(b,u,v),pointLine(u,a,b),pointLine(v,a,b));
      if(d<least){least=d;copy=t.copy;}
    }
  }
  assert(least>.42,k);
  return {least,copy};
}
const bearings=[];
for(const q of newWork)if(q.y>1e-6){
  let support=0;
  for(const t of now)if(Math.abs(q.y-t.h)<1e-6)support+=overlap(q.p,t.p);
  assert(support>1e-5,q.copy+' unsupported');
  bearings.push({copy:q.copy,m2:support});
}
console.log(JSON.stringify({leases:leases.length,maxChange,additions:newWork.length,
  aboveGround:bearings.length,minBearing:Math.min(...bearings.map(q=>q.m2)),
  margin:Object.fromEntries(c.extra.map(k=>[k,margin(k)]))},null,2));
