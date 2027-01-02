// Physical access from Folio to Pond Optics and back. This measures
// route continuity only. The courier's actual pickup remains gameplay.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';

const scene=await load('monument',8),{world}=scene;
const home=world.interiors.find(q=>q.keys.includes('folio'));
const shop=world.interiors.find(q=>q.type==='optics');
assert(home&&shop&&home.property.neighbours.some(n=>n.id===shop.property.id));
const origin=home.route.slice().reverse().map(q=>shop.local(...home.at(...q)));
const {local,route}=shop;
const paths={
  counter:[...origin,local(-74.647,6781.8),local(-84.77,6781.8),...route],
  courier:[...origin,local(-68,6783.19),local(-68,6804.25),[2.12,-5.534]],
  repair:[...origin,local(-74.647,6781.8),local(-84.77,6781.8),
    ...route.slice(0,-1),[0,-1.824],[-1.511,-1.824]]
};
for(const [id,stops] of Object.entries(paths)){
  const {offset,turnHeight}=roundTrip(scene,shop,stops,home.y);
  assert(Math.abs(turnHeight-shop.y)<.245,'Missed '+id);
  console.log(id,'returned within',offset.toFixed(3),'m');
}
