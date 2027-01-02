// From capital run node chunk/audit/crew-yard.mjs [seed].
// Physical access on the static deck, using the same paths as District routes.
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
import {truth} from './truth.mjs';

const seed=Number(process.argv[2]??8),scene=await load('wall',seed),{world:w,W}=scene;
const room=key=>w.interiors.find(t=>t.keys.includes(key));
const f=room('yarddoor'),mess=room('messdoor'),bay=room('baydoor'),home=room('watchhouse');
assert(f&&mess&&bay&&home,'Missing one of the linked Garrison addresses');
const {test,finish}=access(scene,f,[mess]);
assert.equal(f.looks.find(l=>l.id==='receiving')?.key,'yardscale');
assert.equal(new Set(f.property.fixtures.map(p=>p.role)).size,f.property.fixtures.length);
for(const role of ['threshold','intake door','chilled lockers','packed trays','label printer','seal bench',
  'check scale','pallet jack','meal carrier','dry goods','empty trolley park','meal drop'])
  assert(f.property.fixtures.some(p=>p.role===role),role);
let n=0;
for(const t of w.districtTours){
  if(!t.origin.startsWith('yard')&&!t.target.startsWith('yard'))continue;
  const start=t.track[0][2],end=t.track.at(-1)[2];
  test(t.name,t.track.map(([x,z])=>[x,z]),{from:start,to:end});n++;
}
assert.equal(n,4);
assert(w.districtTours.some(t=>t.origin==='yardpack'&&t.target==='rscbench'));
const charge=w.infrastructure.find(p=>p.role==='charge');
const turn=[[371.6,6273.55],[371.6,6289.54],[371.6,6294.35]];
test('Charging stand to the lockers',[[charge.x,charge.z],[charge.x,6273.55],...turn,[364,6294.35],
  ...points(f,f.route.slice(0,5))],{pad:charge});
test('Rack park to receiving',[[375.3,6294.35],[371.6,6294.35],[357.57,6294.35],
  ...points(f,f.freightRoute)],{from:329.941});
test('Dry stores to outbound ramp',points(f,[[4.19,-1.122],[2.585,-1.46],[.148,-1.429],
  [-2.859,-1.414],[-3,.163],[-3,3.994],[-3,6.823]]),{to:329.941});
finish();

// Check below the raised floor and across the *width* of each bridge.
// The open interval between them serves as a negative control.
let samples=0;
for(let i=0;i<=165;i++)for(let j=0;j<=90;j++){
  const [x,z]=f.at(-6.6+i*.08,3.45-j*.08);
  assert(W.floor(x,z,329.98,.018)>=329.81,'Missing slab below '+[x,z]);samples++;
}
for(const cx of [364,371.6]){
  for(let i=-14;i<=14;i++)for(let j=-32;j<=32;j++){
    const x=cx+i*.09,z=6292.8+j*.04;
    const h=W.floor(x,z,330,.125);
    assert(h>329.86&&h<330.109,'Bad plate level '+[x,h,z]);samples++;
  }
}
assert(W.floor(368,6292.81,330,.1)<329.5,'Unexpected infill beyond crossing');
console.log('Seed',seed,samples,'support samples and gap control');

// Inspect the real triangles at the paired hatches and the packing line.
const model=truth(scene,[],true);
function check(key,x,y,z,expect){
  const p=w.shotsExtra[key],vec=[x-p.x,y-p.y,z-p.z],d=Math.hypot(...vec);
  const hit=model.ray([p.x,p.y,p.z],vec.map(v=>v/d),d+.34);
  assert(hit&&expect.test(hit.b.name)&&Math.abs(hit.t-d)<.273,
    key+' saw '+hit?.b.name+' at '+hit?.t+' m instead of '+expect+' near '+d);
  console.log(key,hit.b.name,hit.t.toFixed(3)+' m');
}
check('yardcase',365.042,331.329,6288.865,/^crw/);
check('yardlid',361.42,331.24,6303.778,/^crw/);
check('yardmark',360.57,332.421,6297.195,/^crw/);
check('yardexit',365.042,331.329,6288.865,/^crw/);
