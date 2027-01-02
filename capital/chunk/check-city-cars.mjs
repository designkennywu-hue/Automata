// Isolated, CPU-only fixture. No City generation, renderer or HTML build.
// node chunk/check-city-cars.mjs
import assert from 'node:assert/strict';
import {cityCars} from '../src/chunk/city-cars.js';
import {GEO} from '../src/shaders.js';
import {rainGeo} from '../src/chunk/rain-look.js';

const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const delta=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const names=[];
cityCars((name,faces)=>{
  names.push(name);
  const touches=new Set(), parts=new Set();
  let triangles=0;
  for(const {P,N} of faces){
    const [a,b,c,d]=P, part=Math.round(Math.hypot(...N[0]));
    parts.add(part);
    for(const [i,[x,y,z]] of P.entries()){
      assert.ok(Number.isFinite(x+y+z));
      assert.ok(Math.abs(Math.hypot(...N[i])-part)<1e-6,'mixed finish on triangle');
      // Mirror pods add at most 7.3 cm per side. Lamps add < 2.2 cm.
      assert.ok(Math.abs(x)<=.54 && Math.abs(z)<=.505 && y>=0 && y<=1,'outside vehicle envelope');
      if(part===3 && y<1e-6)touches.add(Math.sign(x)+','+Math.sign(z));
    }
    // lay() collapses either repeated corner into the single real triangle.
    for(const [p,q,r] of b===c||c===d?[[a,b,d]]:[[a,b,c],[a,c,d]]){
      assert.ok(dot(cross(delta(q,p),delta(r,p)),N[0])>1e-12,'zero area or reversed face');
      triangles++;
    }
  }
  assert.equal(touches.size,4,'all four tyres must touch the local road plane');
  for(const id of [2,3,5,6,7,8]) assert.ok(parts.has(id));
  if(name==='carClose')assert.ok(parts.has(4)&&parts.has(9));
  assert.ok(triangles<=(name==='car'?460:1200),'triangle limit');
  console.log(name,triangles,'triangles, four tyre contacts');
});
assert.deepEqual(names,['car','carClose']);
for(const name of ['city','town']){
  globalThis.__BIOME__=name;
  const wgsl=rainGeo(GEO);
  assert.equal(wgsl.includes('let uvWheel='),name==='city');
}
console.log('City and Town shader substitutions OK');
