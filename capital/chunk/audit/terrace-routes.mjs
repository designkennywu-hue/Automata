// Static body access in both directions. Tram geometry is swept separately
// with tram-clearance.mjs. This is not a scheduled crossing of a moving car.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';

async function test(seed){
  const scene=await load('oldtown',seed),{world}=scene;
  const byType=t=>world.interiors.find(r=>r.type===t);
  const wine=byType('wine'), kiln=byType('pottery');
  const front=f=>f.route.map(p=>f.at(...p));
  const a=front(wine),b=front(kiln),crossing=6663.46;
  const east=[a[0][0],crossing],west=[b[0][0],crossing];
  const step=[-59.65,crossing],island=[-59.65,6659.94];
  const routes=[
    ['racks to wheel',[...a.slice().reverse(),east,west,...b],wine.y],
    ['island to wine',[island,step,east,...a],10.31],
    ['island to pottery',[island,step,west,...b],10.31],
  ];
  for(const [name,points,y] of routes){
    const route=points.map(p=>wine.local(...p));
    const {offset,rise}=roundTrip(scene,wine,route,y);
    const metres=points.slice(1).reduce((d,[x,z],i)=>d+2*Math.hypot(x-points[i][0],z-points[i][1]),0);
    assert(rise<.47,'Unexpected obstacle on street');
    console.log(seed,name,metres.toFixed(2),'m round trip. Return error',offset.toFixed(3),'m');
  }
}
const seeds=process.argv.slice(2).map(Number);
for (const seed of seeds.length?seeds:[8])await test(seed);
