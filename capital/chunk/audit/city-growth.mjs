import assert from 'node:assert/strict';
import {load} from './load.mjs';
const seed=Number(process.argv[2]||8);
const {world:{T,copies},W,B,solid}=await load('city',seed);
const added=T.P.slice(T.originalBlocks);
assert.ok(added.length>0);
const expansion=new Set([...T.E.values()].filter(e=>e.expansion).flatMap(e=>e.cells));
const land=[0,0];
for(const c of T.P){
  const area=c.p.reduce((sum,[x,z],i)=>{const [u,v]=c.p[(i+1)%c.n];return sum+(x*v-z*u)/2},0);
  assert.ok(area>0);
  land[+expansion.has(c.k)]+=area;
}
assert.ok(Math.abs(land[1]/land[0]-1)<.001);
console.log('original and added hectares',land.map(a=>a/10000));
const seen=new Set([T.hub]);
for(const i of seen)for(const e of T.at[i])seen.add(e.a===i?e.b:e.a);
assert.equal(seen.size,T.used.length);
let samples=0;
for(const e of T.E.values()){
  assert.ok(e.cells.length<=2);
  if(!e.cells.some(k=>k>=T.originalBlocks))continue;
  const a=T.V[e.a],b=T.V[e.b],dx=(b.x-a.x)/e.l,dz=(b.z-a.z)/e.l;
  for(let s=5;s<e.l-5;s+=4)for(const d of e.kind==="main"?[-16.5,-13.2,-9.9,9.9,13.2,16.5]:[-8.6,-5.3,-2,2,5.3,8.6]){
    const x=a.x+dx*s-dz*d,z=a.z+dz*s+dx*d,y=T.V[e.a].y+(T.V[e.b].y-T.V[e.a].y)*s/e.l;
    assert.ok(!W.solid(x,z,y+.55,y+3.55),'lane blocked at '+[x,z]);
    assert.ok(Math.abs(solid.under(B,x,z,y+.45)-y)<.24,'uneven road at '+[x,z]);
    samples++;
  }
}
console.log({seed,blocks:T.P.length,copies,samples,plots:added.map(c=>c.blocks?.length)});
