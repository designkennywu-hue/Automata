// From capital/ run node chunk/audit/flat-tours.mjs. Use the actual flight
// preview and obstacle response, with an independent light probe in each room.
import assert from 'node:assert/strict';
import {load} from './load.mjs';
const {world:w,W,cameraCollision}=await load('city',8);
const f=w.interiors.find(f=>f.type==='laundry');
const move=cameraCollision(W), tours=f.apartmentTours;
assert.equal(tours.length,8);
assert.equal(new Set(tours.map(t=>t.key)).size,8);
let active, emitted, samples=0;
w.tourState=on=>active=on;
for(const walk of tours){
  const unit=f.property.units.find(u=>u.id===walk.unit);
  const shot=w.shotsExtra[walk.key],start=w.shotsExtra[f.looks.find(l=>l.id==='entryhall').key];
  assert(unit && shot && start);
  const zone=w.lampZones.find(zone=>zone.volume===f.volume&&Math.abs(zone.y-f.y-unit.rise)<.001);
  for(const fps of [24,60]){
    const cam={...start};
    w.preview(f,true,walk.key);
    assert(active);
    let tick=0;
    while(active&&tick++<fps*75)w.advanceVisit(cam,{},1/fps,move);
    assert(!active,'Timeout '+walk.key);
    assert(Math.hypot(cam.x-shot.x,cam.z-shot.z,cam.y-shot.y)<.025,'Did not reach '+walk.key);
    samples+=tick;
  }
  for(const v of [1.01,-5.49,-8.958]){
    const [x,z]=f.at(unit.side==='B'?3.336:-3.336,v);
    w.lamps([x,f.y+unit.rise+1.59,z],(offset,data)=>{
      if(offset+data.byteLength===w.lights.byteLength)emitted=data;
    });
    assert.deepEqual(emitted,zone.lights,walk.key+' floor illumination at '+v);
  }
}
console.log(tours.length,'addresses at 24 and 60 Hz,',samples,'preview steps,',tours.length*3,'floor light checks');
