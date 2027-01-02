// From capital run node chunk/audit/alder-court.mjs.
// Geometry and render-command checks only. No graphics device is created.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {points,access} from './walk-access.mjs';
import {shopGlass} from '../../src/chunk/shop-glass.js';
import {HEAD} from '../../src/shaders.js';
const scene=await load('suburb'),{world:w,W}=scene,f=w.interiors.find(f=>f.alder);
assert(f?.vault&&f.type==='mall');
const {test,finish}=access(scene,f);
for(const [name,route] of Object.entries(f.serviceRoutes)){
  test(name,points(f,route),{from:f.y+(route[0][2]??0),to:f.y});
}
test('Upper gallery',points(f,f.upperRoute),{to:f.y+f.upperFloor});
for(const [name,route] of Object.entries(f.shopWalk)){
  test(name,points(f,[...f.upperRoute,...route]),{to:f.y+f.upperFloor,maxRise:f.upperFloor+.06});
}
test('Front to trolley',points(f,f.freightRoute),{from:W.floor(...f.at(...f.freightRoute[0]),f.y,.2)});
for(const q of [-1,1]){
  const v=q>0?9.443:6.315,x=q*11.895;
  const p=[[0,4.224],[0,v],[x,v],[x,-30.038]];
  test(q===1?'Window walk':'Street side',points(f,p),
    {from:W.floor(...f.at(...p[0]),f.y,.2),to:W.floor(...f.at(...p.at(-1)),f.y+.8,.2)});
}
const wing=f.volume.alder;
let samples=0;
for(let z=wing.rear+.109;z<wing.front-.11;z+=.096){
  for(let x=f.volume.w/2+.025;x<wing.right-.033;x+=.088){
    // Only check the subgrade here. The window ledge carries real furniture.
    assert(W.ground(...f.at(x,z))<f.y-.17,'Parking surface enters shop');
    samples++;
  }
}
const {vertices:v}=w.atrialGlass;
assert.equal(v.length%48,0);
const panes=v.length/48;
// 65 vault and ground-floor lights, 2 reading room views, 6 pastry
// panes, 20 lift lights and 5 guards at the openings in the upper deck.
assert.equal(panes,65+2+6+20+5);
assert(v.every(Number.isFinite));
for(let i=0;i<v.length;i+=8)assert(Math.abs(Math.hypot(v[i+4],v[i+5],v[i+6])-1)<.00001);
for(let i=0;i<f.vault.pieces;i++){
  const k=i*3*48;
  const [X,Y,Z]=[0,1,2].map(j=>(v[k+j]+v[k+16+j])*.5);
  assert(Math.abs(W.floor(X,Z,Y,.008)-Y)<.003,'Missing inclined glass '+i);
  const [x,z]=f.local(X,Z);
  assert(Math.abs(z-f.volume.center)<.21&&Math.abs(x)<f.vault.half);
}
// Compare the actual lines emitted for the weather shader to the glass
// triangles. Every panel has a different projected width along the arch.
const rain=w.shelterLight('fn rainExposure(p:vec3f)->f32{ return 1.; }');
assert(!/NaN|undefined/.test(rain));
const planes=Array.from(rain.matchAll(/topV=min\(topV,([.\d]+) \+ uV\*\(([-.\d]+)\)/g),
  ([,b,m])=>[Number(m),Number(b)]);
assert.equal(planes.length*2,f.vault.pieces);
const sheltered=(x,y,z)=>Math.abs(x)<=f.vault.half&&z>=f.vault.rear&&z<=f.vault.front&&
  y<Math.min(...planes.map(([m,b])=>m*Math.abs(x)+b));
assert(!sheltered(0,1.5,f.vault.front+.01)&&!sheltered(0,1.5,f.vault.rear-.01));
assert(!sheltered(f.vault.half+.01,1.5,0));
let probes=0;
for(let i=0;i<f.vault.pieces;i++){
  const k=i*3*48;
  for(const t of [.05,.25,.5,.75,.95]){
    const [X,Y,Z]=[0,1,2].map(j=>v[k+j]*(1-t)+v[k+16+j]*t);
    const [x,z]=f.local(X,Z);
    assert(sheltered(x,Y-f.y-.003,z),'Rain under glass on panel '+i);
    assert(!sheltered(x,Y-f.y+.003,z),'Shelter extends above panel '+i);
    probes+=2;
  }
}
console.log(probes,'weather samples across',f.vault.pieces,'roof facets and three exposed edges');
const solid=(x,z,y)=>W.solid(...f.at(x,z),f.y+y,f.y+y+.04);
assert(!solid(0,3.516,1.211)&&solid(1.991,3.516,1.211)&&solid(.392,3.516,5.19));
assert(solid(wing.right+.077,-1.133,1.55));
assert(!solid(0,-10.288,8.805),'Host slab occludes vault');
assert(!solid(-5.76,f.volume.back,1.35),'Goods opening blocked');
const Y=f.upperFloor;
assert(solid(-11.432,1,Y+1.23),'Missing west window');
assert(!solid(-8.772,-1.694,Y+1.56),'Shared entrance blocked');
assert(solid(-4.119,-3.1,Y+.8),'Missing gallery guard');
for(let i=-110;i<=110;i++){
  const h=W.floor(...f.at(-f.volume.w/2+i*.001,-1.694),f.y+Y,.16);
  assert(Math.abs(h-f.y-Y)<.014,'Discontinuous threshold at the old wall');
}
// A move within the same zone deliberately reuses the previous upload.
let selected;
function lights(key){
  const {x,y,z}=w.shotsExtra[key];
  w.lamps([x,y,z],(offset,data)=>{
    if(offset===w.lights.byteLength-data.byteLength)selected=data.slice(0,48);
  });
  assert(selected?.length===48,'Missing lamps at '+key);
  return selected;
}
const upper=lights('alderpages');
assert.deepEqual(lights('alderpastry'),upper);
assert.notDeepEqual(lights('alderbridge'),upper);
assert.notDeepEqual(upper,f.lights);
const fields=['1W3','1W4'].map(id=>f.tenants.find(t=>t.id===id));
assert(fields[0].sharedCounter===fields[1].id&&fields[1].sharedCounter===fields[0].id);
// Check the small overlay submission separately from the opaque instance audit.
globalThis.GPUBufferUsage={STORAGE:128};
const shopping=w.shopPanes[0],sheets=shopping.vertices;
assert.equal(sheets.length,48*6,'Two panes beside Freshway entry and four bakery panes');
const buffers=[v,sheets];
let compiled,desc,drawn=0,opened=0;
const device={createRenderPipelineAsync:d=>(desc=d)};
const pass=await shopGlass(w,device,(_,code)=>(compiled=code),(a,use)=>{
  assert.equal(a,buffers.shift());assert.equal(use,128);return a;
},(_,entries)=>entries,{},HEAD,'rgba16float','depth32float');
assert(compiled.startsWith(HEAD)&&compiled.includes('fn vs(')&&compiled.includes('fn fs('));
assert.equal(desc.depthStencil.depthWriteEnabled,false);
assert.equal(desc.depthStencil.depthCompare,'greater');
const enc={beginRenderPass(p){
  assert(p.depthStencilAttachment.depthReadOnly);
  opened++;
  return {setPipeline(){},setBindGroup(){},draw(n){drawn+=n;},end(){}};
}};
const {x,y,z}=w.atrialGlass;
pass(enc,{},[x+200,y,z]);assert.equal(opened,0);
assert.equal(buffers.length,0);
pass(enc,{},[x+79,y,z]);assert.equal(opened,1);assert.equal(drawn,panes*6);
pass(enc,{},[shopping.x-70,shopping.y,shopping.z]);
assert.equal(opened,2);assert.equal(drawn,panes*6+sheets.length/8);
pass(enc,{},[(x+shopping.x)*.5,y,z]);
assert.equal(opened,3);assert.equal(drawn,2*(panes*6+sheets.length/8));
console.log({samples,panes,shop:sheets.length/48,trianglesPerCombinedView:drawn/6,bytes:v.byteLength+sheets.byteLength,passes:opened});
finish();
