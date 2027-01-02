// Detect approach collisions independently of the renderer and screenshots.
import assert from 'node:assert/strict';
import {path,verifyPiers} from './paper-flight.mjs';
import {json,save,digest,hold,src} from './idle-city-base.mjs';
import {truth} from './truth.mjs';
import './passage-dom.mjs';
hold();
const print=process.argv.includes('--print');
const kiln=process.argv.includes('--kiln');
const spec=json(print?'/tmp/astra-b36/kiln/built.json':kiln?'/tmp/astra-b31/kiln/built.json':'/tmp/astra-b30/lamps/built.json');
assert.equal(digest(spec.pages+'/city.html'),spec.hash);
process.env.ROOT=spec.root;
const {load}=await import('./load.mjs'),L=await load('city',8),V=truth(L);
const verify=steps=>{
 let nearest=Infinity,at,mesh,inside=[];
 for(let i=0;i<steps.length-1;i++){
  const a=steps[i],b=steps[i+1],d=[b.x-a.x,b.y-a.y,b.z-a.z],len=Math.hypot(...d);
  const q=V.ray([a.x,a.y,a.z],d.map(x=>x/len),len);
  if(q)inside.push([a.s,q.b.name]);
  for(let j=0;j<=4;j++){
   const eye=[a.x,a.y,a.z].map((v,k)=>v+d[k]*j/4);
   const [gap,t]=V.near(eye);
   if(gap<nearest){nearest=gap;at=a.s+j/16;mesh=t?.name}
  }
 }
 return {nearest,at,mesh,inside};
};
const before=verify(path(true)),after=verify(path()),piers=verifyPiers(path());
console.log({before,after,piers});
assert(before.inside.some(([m])=>m>85&&m<95));
assert.equal(after.inside.length,0);
assert(after.nearest>.45);
save(src+'/chunk/shots/city/'+(print?'B36':kiln?'B31':'B30')+'/clearance.json',{page:spec.hash,before,after,piers});
