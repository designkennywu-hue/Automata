// From capital/ run node chunk/audit/mill-room.mjs [8 21 47]
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';

for(const seed of process.argv.length>2?process.argv.slice(2).map(Number):[8,21,47]){
  const scene=await load('oldtown',seed),w=scene.world;
  const shop=w.interiors.find(f=>f.type==='ferragens');
  assert(shop&&shop.freightRoute,'Missing Mill Road repair shop');
  const {test,finish}=access(scene,shop);
  console.log('Old Town',seed);
  for(const [origin,target] of [['millstore','millrepair'],['moinhogate','moinhowet'],['azulfresco','millrepair']]){
    const tour=w.districtTours.find(t=>t.origin===origin&&t.target===target);
    assert(tour,'Missing route from '+origin+' to '+target);
    const route=tour.track.map(([x,z])=>[x,z]);
    test(tour.name,route,{from:tour.track[0][2],to:shop.y});
  }
  // Include the staff side of the wicket. A tempting alternative swing
  // parks it across this gap and leaves the whole drawer bank unreachable.
  test('Service door to stock drawers',points(shop,[
    ...shop.freightRoute.slice(0,-1),[0,-3.328],[0,-4.098],[-2.51,-4.098]]),{from:shop.y+.069});
  test('Customer counter to wash station',points(shop,shop.alternate));
  test('Receiving to ceramic cutter',points(shop,[
    ...shop.freightRoute,[1.914,-6.074],[-2.41,-6.074]]),{from:shop.y+.069});
  finish();
}
