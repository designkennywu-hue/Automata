// Check the Square's two passages, handoff and vertical approach.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points,distance} from './walk-access.mjs';
const scene=await load('square'),{world:w,W}=scene;
const f=w.folioHome,c=w.interiors.find(p=>p.keys.includes('linden'));
const path=target=>w.districtTours.find(t=>t.target===target).track.map(([x,z])=>[x,z]);
const press=path('pressdrop'),steps=path('folios'),east=path('proofdrop');
assert(distance(press.at(-1),steps[0])<.001);
const {test,finish}=access(scene,f);
test('Civic Press to proof desk',steps,{from:c.y});
test('Chargers to custodian',[...press,...steps.slice(1)],{from:c.y});
test('Café to proof locker',east,{from:c.y,to:c.y,maxRise:.065});
test('Galley',points(f),{maxRise:.046});
test('Reading seat',points(f,[[.827,.804],[-.811,.804],[-.819,1.205]]),{maxRise:.046});
test('Archive cradle',points(f,[[.821,.804],[2.074,.804],[2.222,1.324]]),{maxRise:.046});
const charging=path('rinse'),link=charging.findIndex(([x,z])=>distance([x,z],east[0])<.002);
assert(link>0);
test('Chargers to the handoff',[...charging.slice(0,link),...east],{from:c.y,to:c.y,maxRise:.121});
let probes=0;
for(const x of [-4.18,-3.842,-3.51,-3.133,-2.889])for(let j=0;j<=102;j++){
  const h=W.floor(...f.at(x,2.838+j*.005),f.y+.05,.125);
  assert(Math.abs(h-f.y)<.022,'Broken sill at '+[x,j,h]);
  probes++;
}
console.log(probes,'approach floor samples');
assert(w.atrialGlass.vertices.every(Number.isFinite));
assert(w.districtTours.find(t=>t.target==='folios').origin==='pressdrop');
let selected;
for(const k of ['folios','keeperbed','keepergalley','keeperbath','sightline','proofdrop','lindenhall']){
  const {x,y,z}=w.shotsExtra[k];
  w.lamps([x,y,z],(offset,data)=>{if(offset===w.lights.byteLength-data.byteLength)selected=data;});
  assert(selected&&selected.every(Number.isFinite),k+' no local lights');
  if(k==='lindenhall'||k==='proofdrop')assert.notDeepEqual(selected.slice(0,48),f.lights);
  else assert.deepEqual(selected.slice(0,48),f.lights);
}
finish();
