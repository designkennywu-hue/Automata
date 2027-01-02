// node chunk/audit/flight-workshop.mjs
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';

const scene=await load('square',8),{world:w,W}=scene,f=w.flightWorkshop;
assert(f&&w.museum&&w.centralPost);
assert.equal(w.properties.filter(p=>p.id===f.property.id).length,1);
assert.equal(f.lights.length,48);
for(const role of ['threshold','freight door','suspended glider','propeller cradle','wing tracing','mount reception',
  'flight records','wing cradle','mount fitting vice','mount drill','tagged armatures','engine cowl transit cradle',
  'padded transfer trolley','crate height comparator'])
  assert(f.property.fixtures.some(p=>p.role===role),role);
const {test,finish}=access(scene,f);
test('Study',points(f));
test('Rear of the exhibit bench',points(f,f.alternate));
test('Packing',points(f,f.freightRoute));
test('Drawing table',points(f,[[0,10.134],[0,5.08],[1.6,5.08]]));
test('Glider aisle',points(f,[[0,10.134],[0,.49],[8.51,.49],[9.2,-2.746]]));
test('Case to bench transfer',points(f,[...f.freightRoute,[-8.56,-5.78],[.38,-5.78]]));
const links=w.districtTours.filter(l=>l.target.startsWith('fw'));
assert.equal(links.length,2);
for(const l of links)test(l.name,l.track.map(([x,z])=>[x,z]),{from:l.track[0][2]});
finish();

let samples=0,step=0;
for(const [u,half] of [[0,1.016],[-8.6,1.65]]){
  for(let i=-10;i<=10;i++){
    let prev;
    for(let j=-24;j<=24;j++){
      const v=8.971+j*.046,x=u+half*i/10;
      const h=W.floor(...f.at(x,v),.18,.19);
      assert(h>.01&&h<.114,'surface '+[x,v,h]);
      if(prev!==undefined)step=Math.max(step,Math.abs(h-prev));
      prev=h;samples++;
    }
  }
}
assert(step<.034,'sill step '+step);
for(const h of [1.18,1.64,2.1]){
  const solid=u=>!!W.solid(...f.at(u,8.726),f.y+h-.011,f.y+h+.011);
  for(const u of [-11.751,2.86,8.6])assert(solid(u),'missing glass at '+[u,h]);
  for(const u of [0,-8.6])assert(!solid(u),'blocked door at '+[u,h]);
}
console.log(samples,'surface samples, peak step',step.toFixed(4),'m, 15 facade checks');
