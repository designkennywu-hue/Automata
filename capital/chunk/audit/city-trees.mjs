import {load} from './load.mjs';
import {holds} from '../../src/fabric.js';
import assert from 'node:assert/strict';
const seed=+(process.argv[2]||8);
const {world:w}=await load('city',seed);
const homes=w.T.P.flatMap(c=>c.housing||[]);
const gardens=w.log.gardenLots||[];
let trees=0,bad=[];
for(const d of w.draws){
 if(!['pine','leaf'].includes(d.mesh))continue;
 for(let i=d.first;i<d.first+d.count;i++){
  const [x,y,z]=w.data.subarray(i*12,i*12+3);
  if(y>11)continue;
  trees++;
  if(homes.some(p=>holds(p,x,z))&&!gardens.some(([u,v,l,b,a])=>{
    const dx=x-u,dz=z-v;
    return Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<l/2&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<b/2;
  }))bad.push([x,z]);
 }
}
console.log({seed,trees,plots:homes.length,gardens:gardens.length,invalid:bad.length,examples:bad.slice(0,3)});
assert.ok(trees>0&&homes.length>0&&bad.length===0);
