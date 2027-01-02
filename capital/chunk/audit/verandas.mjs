// From capital, node chunk/audit/verandas.mjs [8 21 47]
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
for(const seed of process.argv.slice(2).map(Number).concat(process.argv.length>2?[]:[8,21,47])){
  const scene=await load('oldtown',seed),w=scene.world,f=w.verandas;
  assert(f?.property.housing&&f.flights.length===2);
  const {test,finish}=access(scene,f);
  const D=f.volume.d,L=f.volume.w,U=f.upperFloor;
  console.log('Old Town',seed,L,D,U,'copies',w.copies);
  for(const tour of w.districtTours.filter(t=>t.origin.startsWith('cv'))){
    test(tour.name,tour.track.map(([x,z])=>[x,z]),{from:tour.track[0][2],to:tour.track.at(-1)[2]});
  }
  test('Door to living room',points(f));
  test('Door to sink',points(f,f.alternate));
  test('Door to studio',points(f,f.streetRoute),{to:f.y+U});
  test('Door to stair cupboard',points(f,[[0,1.104],[0,-2.3],[.683,-3.447]]));
  test('Door to wash room',points(f,[...f.streetRoute.slice(0,12),[2.33,-4.127],[2.33,-D+1.313],[3.14,1.313-D]]),{to:f.y+U});
  const landing=f.streetRoute.slice(0,11);
  test('Front door to wardrobe',points(f,[...landing,[-1.9,-2.9],[-1.9,2.30-D],[-2.94,2.30-D]]),{to:f.y+U});
  test('Landing to the balcony',points(f,[[.61,-2.9],[-1.9,-2.9],[-.253*L,-2.08],[-.253*L,-.65]]),{from:f.y+U,to:f.y+U});
  test('Studio to the cell rack',points(f,[[L/2-1.883,-.205*D],[L/2-1.883,-2.93],[L/2-1.55,-.411*D]]),{from:f.y+U,to:f.y+U});
  finish();
}
