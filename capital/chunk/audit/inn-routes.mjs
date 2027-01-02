// From capital/ run node chunk/audit/inn-routes.mjs
// Access only. Prowl walks both directions under its own control. A separate
// 1.65 m sightline follows the floor to catch low beams over its route.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,distance,points} from './walk-access.mjs';

const scene=await load('oldtown',8),{world:w}=scene;
const inn=w.interiors.find(f=>f.type==='inn');
const pad=w.infrastructure.find(p=>p.id==='oldtown-1-locker');
assert(inn && pad?.machines.includes('prowl'),'Missing inn or pottery locker');
assert.equal(w.interiors[pad.site]?.type,'pottery','Locker moved to another address');
assert.equal(inn.flights.length,6);
assert.equal(inn.apartmentTours.length,3);
const {test,finish}=access(scene,inn);

// Surveyed public route in world X,Z. Head north from the locker, ascend
// the lower terrace and cross to the east stair. The diagonal reduces the
// number of risers simultaneously under Prowl on this steeper flight.
const hill=[[pad.x,pad.z],[-77.15,6649.3],[-77.15,6632.8],[-77.15,6626.79],
  [-72.26,6626.79],[-70.68,6628.19],[-52.03,6628.19],[-51.34,6630.85],
  [-50.38,6631.22],[-48.75,6631.16],[-45.15,6626.57],[-48.76,6621.75],[-48.76,6619.08]];
const front=route=>[...hill,[-70,6619.08],...points(inn,route)];

test('Breakfast room to scullery',front(inn.route),{pad});
test('West lane to pantry',[...hill,[-76.23,6619.08],[-76.23,6610.79],
  [-74.15,6610.79],[-70.4,6610.83]],{pad});
for(const [i,floor] of [3.4,6.4,9.4].entries()){
  const {key,route}=inn.apartmentTours[i];
  assert(distance(route.at(-1),[-1.201,2.145,floor])<.02,'Recheck room stop at '+key);
  test(key,front(route),{pad,to:inn.y+floor});
}
finish();
