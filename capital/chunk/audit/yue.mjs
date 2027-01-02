// From capital run node chunk/audit/yue.mjs. Physical access only, City 8.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,distance,points} from './walk-access.mjs';

const scene=await load('city',8),{world:w,W}=scene;
const f=w.interiors.find(s=>s.type==='pastry');
const lane=w.interiors.find(s=>s.property.id===w.linenCourt);
const home=w.interiors.find(s=>s.keys.includes('pilotflat'));
const shop=w.interiors.find(s=>s.type==='herbalist');
assert(f&&home&&shop&&lane,'Missing the surveyed quartet');
const id=f.property.id;
assert.equal(w.properties.filter(s=>s.id===id).length,1,'Duplicate pastry tenant');
assert.equal(w.retail.find(s=>s.id===id)?.interior,id,'Street address detached from the shop');
// Track the actual wheel and seat extents, independent of the route probes.
// All three seat boards run parallel to the curb. The scooter pair is parked
// square to them, with a cart route 3.30 m from the shop floor edge.
const tyres=[],boards=[],D=w.data;
for(const batch of w.draws){
  if(!['inLaneWheel','box'].includes(batch.mesh))continue;
  for(let i=12*batch.first;i<12*(batch.first+batch.count);i+=12){
    if(Math.abs(D[i]-f.x)>5||Math.abs(D[i+2]-f.z)>5)continue;
    const [u,v]=f.local(D[i],D[i+2]),r=D[i+6]/2;
    if(batch.mesh==='inLaneWheel'&&r>.2&&u>-.2&&u<2.2&&v>0&&v<2.6)tyres.push([v-r,v+r]);
    if(Math.abs(u-1.017)<.01&&Math.abs(D[i+1]-f.y-.442)<.01&&Math.abs(D[i+4]-1.782)<.01)boards.push(v+r);
  }
}
assert.equal(boards.length,3,'Missing bench boards');
assert.equal(tyres.length,4,'Missing front scooter pair');
const kneeGap=Math.min(...tyres.map(t=>t[0]))-Math.max(...boards);
const laneGap=3.3-Math.max(...tyres.map(t=>t[1]));
console.log('Bench to tyres',kneeGap.toFixed(3),'m, tyres to lane centre',laneGap.toFixed(3),'m');
assert(kneeGap>.64&&laneGap>1.26,'Scooters crowd either the bench or the lane');
const {test,finish}=access(scene,f,[shop]);
const solid=(x,z,y)=>W.solid(...f.at(x,z),f.y+y-.013,f.y+y+.013);
for(const x of [-2.214,-1.468,-.758]){
  for(const z of [-.919,-5.72])for(const h of [.151,1.572,2.061])assert(!solid(x,z,h),'Obstructed pastry door '+[x,z,h]);
}
for(const x of [.15,.85,1.787,2.328]){
  assert(solid(x,-.936,1.676),'No street glazing '+x);
  assert(solid(x,-5.72,1.676),'No kitchen glazing '+x);
}
for(const role of ['pineapple samples','pressed cakes','carved cake moulds','pastry register','pastry moulds','planetary mixer','three-deck oven','cooling rack','wash station']){
  const target=f.property.fixtures.find(t=>t.role===role);
  assert(target,role);
  const [x,z]=f.local(target.x,target.z);
  assert(Math.abs(x)<2.9&&z> -14.88&&z<-.98&&target.y-f.y>0&&target.y-f.y<2.22,role);
}
const main=points(f),turn=points(f,f.alternate);
const at=(x,z)=>f.at(x,z),work=main.slice(0,-1);
const sales=main.slice(0,2);
test('Window samples',[...sales,at(-1.468,-2.257)],{maxRise:.12});
test('Mould cabinet',[...sales,at(-1.468,-3.144)],{maxRise:.12});
test('Hand press',work,{maxRise:.12});
test('Deck oven aisle',main,{maxRise:.12});
test('Rack and return',turn,{maxRise:.12});
test('Oven controls',[...main,at(.591,-10.248)],{maxRise:.12});
test('Tray rack',[...main,at(-1.468,-11.782),at(.824,-11.782)],{maxRise:.12});
test('Sink',[...turn,at(.571,-12.947)],{maxRise:.12});
const block=w.districtTours.filter(s=>s.origin.startsWith('yue')||s.target.startsWith('yue'));
assert.equal(block.length,5);
for(const {name,track} of block){
  test(name,track.map(([x,z])=>[x,z]),{from:track[0][2],to:track.at(-1)[2]});
}
const gate=lane.local(...main[0])[0];
test('Shop counter to parcel bench',[...main.slice(0,4).reverse(),lane.at(gate,7.5),...points(shop)],{to:shop.y});
const pad=w.infrastructure.find(t=>t.id==='city-8-charge');
assert(pad);
test('Charger to rinse aisle',[[pad.x,pad.z],...points(lane,[[77.5,68.5],[77.5,43.5],[66.5,43.5],[66.5,7.5],[gate,7.5]]),...turn.slice(1)],{pad});
finish();

