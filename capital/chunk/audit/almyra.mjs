// From capital, node chunk/audit/almyra.mjs. Survey the terrace and
// market routes with the low machine and the standing inspection camera.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';

const scene=await load('coast',8),{world:w,W}=scene;
const find=k=>w.interiors.find(f=>f.keys.includes(k));
const f=find('almyra'),home=find('tideway'),market=find('thalassa');
assert(f&&home&&market&&w.almyra);
assert(home.property.neighbours.some(t=>t.id===f.property.id));
for(const role of ['fish delivery','meze plates','linen and dishes','wash bowls','charcoal grates','seafood pass']){
  assert(f.property.fixtures.some(t=>t.role===role),role);
}
const {test,finish}=access(scene,f,[home,market]);
const table=points(f,f.dining),route=points(f),cold=points(f,f.freightRoute),at=(u,v)=>f.at(u,v);
const terrace=route.slice(0,4),kitchen=route.slice(0,7),counter=points(market).reverse();
const skiff=[...points(market,market.pierRoute).reverse(),...counter];
const desk=points(home,home.upperRoute).reverse();
const pad=w.infrastructure.find(t=>t.id==='coast-1-locker');
test('Front door to the grill',route,{maxRise:.135});
test('Market entrance to cold counter',cold,{maxRise:.135});
test('Meze plates',table.slice(0,-1),{maxRise:.135});
test('Dinner table',table,{maxRise:.135});
test('Hatch',[...terrace,at(-.487,-.943),at(.712,-.943)],{maxRise:.135});
test('Dishes to wash station',[...table.slice(3).reverse(),...kitchen.slice(4),at(5.169,-1.064),at(4.173,-1.161)],{maxRise:.135});
test('Linen cabinet',[...terrace,at(-.487,-.465),at(-4.308,-.465)],{maxRise:.135});
test('Ice store to taverna delivery',[...counter,...cold],{from:market.y,maxRise:.135});
test('Net loft to serving aisle',[...points(home).reverse(),...table],{from:home.y,maxRise:.135});
test('Tideway desk to dinner terrace',[...desk,[-574.86,6968.914],...table],{from:home.y+home.upperFloor});
test('Skiff landing to fish grill',[...skiff,...route],{from:10.72});
test('Parcel locker to cookhouse',[[pad.x,pad.z],[-574.86,6973.32],...cold],{pad});
finish();

