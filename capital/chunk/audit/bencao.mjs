// From capital/ run node chunk/audit/bencao.mjs
// Surveyed City block on map 8. These are continuous out-and-back trips
// with the low machine and a clearance camera. No interaction is inferred.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,distance,points} from './walk-access.mjs';

const scene=await load('city',8),{world:w}=scene;
const f=w.interiors.find(q=>q.type==='herbalist');
const lane=w.interiors.find(q=>q.type==='laundry'&&q.property.id===w.linenCourt);
const home=w.interiors.find(q=>q.keys.includes('pilotflat'));
const tea=w.interiors.find(q=>q.type==='tea');
const pad=w.infrastructure.find(q=>q.id==='city-8-charge');
assert(f&&lane&&home&&tea&&w.breakfastShop&&pad,'Missing a surveyed address');
assert(distance(lane.local(f.x,f.z),[-10.213,11.8])<.02,'Recheck Bencao frontage');
assert.equal(f.flights.length,2);
// Reject a missing divider even if both paths happen to be unobstructed.
// Sample the roof along the covered approach between the two tenancies.
const solid=(q,x,z,a,b)=>scene.W.solid(...q.at(x,z),q.y+a,q.y+b);
for(let z=-10.8;z<-2.72;z+=.22)
  assert(solid(f,-1.452,z,1.68,1.76),'Private stair exposed beside shop at '+z);
for(const x of [-2.222,.1])for(const q of [-.48,0,.48])
  assert(!solid(f,x+q,-2.647,.14,2.14),'Doorway obstructed near '+(x+q));
for(let u=-10;u<3.46;u+=.12)
  assert(solid(lane,u,4.53,2.78,3.65),'Missing cover on the approach at '+u);
const {test,finish}=access(scene,f,[home,lane,tea]);
const shop=path=>points(f,path),street=path=>points(lane,path);
const main=shop(f.route),returns=shop(f.alternate),privateWay=shop(f.upperRoute);
const floor=f.y+f.upperFloor;
for(const [role,route,target,radius] of [
  ['balcony',privateWay,floor,.3],
  ['sealed returns',returns,f.y+1.23,1.5],
  ['pink-paper packing',main,f.y+.94,1.6]
]){
  const p=f.property.fixtures.find(q=>q.role===role);
  assert(p&&distance(route.at(-1),[p.x,p.z])<radius&&Math.abs(p.y-target)<.02,
    'Check registered stop by '+role);
}
const toRoom=privateWay.slice(0,-1);
test('Private stair to balcony',privateWay,{to:floor});
for(const [name,x] of [['double bedroom',-2.57],['single bedroom',2.41]]){
  test('Street to '+name,[...toRoom,...shop([[.15,-10.684],[x,-10.684]])],{to:floor});
}
test('Private stair to washroom threshold',[...toRoom,f.at(.15,-11.892)],{to:floor});
test('Arcade to packing table',main);
test('Arcade to sealed returns',returns);

// The front gap beside the baskets leads directly behind the scale. The
// back gap leads past the open drawer to the next bay before turning.
// Keep the machine off the toe-kick when it rotates inside the aisle.
const stop=(role,x)=>{
  const p=f.property.fixtures.find(q=>q.role===role);
  assert(p,'Missing '+role);
  const [u,v]=f.local(p.x,p.z);
  assert(u>x&&u-x<1.31&&p.y>f.y&&p.y<f.y+1.64,'Check aisle beside '+role);
  return f.at(x,v);
};
const counter=[...main.slice(0,3),f.at(.1,-6.18),stop('beam scale',.73)];
const drawers=[...main.slice(0,3),...shop([[.1,-4.692],[3.01,-4.692]]),
  stop('numbered herb drawers',3.01)];
const behind=[...main.slice(0,-1),...shop([[.1,-10.858],[3.01,-10.803],[3.01,-7.41]])];
test('Arcade to numbered drawers',drawers,{maxRise:.05});
test('Past packing table to back of counter',behind,{maxRise:.05});
const {workstation,centre,sill}=home.unitStops;
const hall=[...points(home,[workstation,centre,sill]),...street([[-10,-5.9],[-10,.71],[-10,4.53]])];
test('Camellia workstation to counter',[...hall,...counter],{from:home.y});
test('Camellia workstation to drawers',[...hall,...drawers],{from:home.y,maxRise:.05});

// The covered walk leads to separate laundry and residential doors.
// Include the stair turn and the visit to apartment 2A on the long run.
const unit=lane.property.units.find(q=>q.level===2&&q.side==='A');
assert(unit&&distance(lane.local(...unit.door),[-3.336,1.451])<.03,'Check apartment 2A');
const arcade=street([[-3.312,4.53],[.867,4.53]]);
const stairs=street([[.867,2.464],[.867,-2.647],[-.867,-2.647],[-.867,2.464],[-3.336,2.464]]);
const laundry=street([[3.45,4.53],[3.45,-9.13],[2.039,-9.13],[2.039,-5.89],[.79,-5.89]]);
test('Camellia via arcade to 2A',[...hall,...arcade,...stairs],{from:home.y,to:lane.y+unit.rise});
test('Camellia via arcade to laundry',[...hall,...arcade,...laundry],{from:home.y,to:lane.y});
test('2A via arcade to returns',[...stairs.slice().reverse(),...arcade.slice().reverse(),hall.at(-1),...returns],
  {from:lane.y+unit.rise});
test('Studio via sorter and 2A to shop drawers',[
  ...hall,...arcade,...laundry,...laundry.slice(0,-1).reverse(),arcade.at(-1),
  ...stairs,...stairs.slice(0,-1).reverse(),...arcade.slice().reverse(),hall.at(-1),
  ...counter,counter.at(-2),...behind.slice(4)
],{from:home.y});
test('Sorter via arcade to counter',[...laundry.slice().reverse(),...arcade.slice().reverse(),hall.at(-1),...counter],
  {from:lane.y});

// Public market connections follow the street centre, passing the
// scooter stands on the carriageway side. No shortcut between buildings.
const outside=counter.slice().reverse();
const [gate]=lane.local(...tea.at(...tea.route[0]));
test('Herbalist to tea sorting',[...outside,lane.at(gate,7.5),...points(tea)],{to:tea.y});
test('Herbalist to tea room',[...outside,lane.at(gate,7.5),...points(tea,tea.upperRoute)],{to:tea.y+tea.upperFloor});
test('Herbalist to griddle',[...outside,...points(tea,[[4.839,10.83],[4.839,7.628]])],{to:tea.y});
const police=[[pad.x,pad.z],...street([[77.5,68.5],[77.5,43.5],[66.5,43.5],[66.5,7.5]])];
test('Station charger to Bencao returns',[...police,...returns],{pad});
const links=w.districtTours.filter(t=>t.origin.startsWith('bencao')||t.target.startsWith('bencao'));
assert.equal(links.length,3);
for(const {name,track} of links){
  test(name,track.map(([x,z])=>[x,z]),{from:track[0][2],to:track.at(-1)[2]});
}
finish();
