// From capital, node chunk/audit/kipos.mjs. Both machines follow actual
// contact geometry, including the exit and the return to the home desk.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
const scene=await load('coast',8),{world:w}=scene;
const find=k=>w.interiors.find(f=>f.keys.includes(k));
const f=find('kpdoor'),home=find('tideway'),market=find('thalassa'),kitchen=find('almyra');
assert(f&&home&&market&&kitchen&&w.kipos);
assert(home.property.neighbours.some(t=>t.id===f.property.id));
assert.equal(f.property.use,'Pier provisions');
for(const role of ['seasonal-produce','olive-oil','quay-oranges','quay-beets','weigh pan','order ticket',
  'packed orders','chilled drinks','milk cartons','delivery shutter','cold store threshold','taverna reserve','cold store drain']){
  assert(f.property.fixtures.some(t=>t.role===role),role);
}
const {test,finish}=access(scene,f,[home,market,kitchen]);
const aisle=points(f).slice(0,5),at=(u,v)=>f.at(u,v);
const ground={maxRise:.134};
test('Retail to wrapping bench',points(f),ground);
test('Till',points(f,f.customer),ground);
test('Produce',[...aisle,at(-1.659,1.78)],ground);
test('Dairy',[...aisle,at(1.629,1.78)],ground);
test('Oranges and greens',[at(0,8.09),at(0,6.63),at(-1.733,6.63)],ground);
test('Delivery shutter to reserve',points(f,f.freightRoute),ground);
test('Working apron to cold store',[at(6.35,8.09),...points(f,f.freightRoute)],ground);
for(const id of ['kptill','kpcold','kppack']){
  const {name,track}=w.districtTours.find(t=>t.target===id);
  test(name,track.map(([x,z])=>[x,z]),{from:track[0][2],to:track.at(-1)[2]});
}
finish();
