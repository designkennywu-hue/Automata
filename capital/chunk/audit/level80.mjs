// From capital run node chunk/audit/level80.mjs
import {strict as assert} from 'node:assert';
import {access,points,distance} from './walk-access.mjs';
import {load} from './load.mjs';
const scene=await load('towers',8),{world:w}=scene;
const f=w.interiors.find(t=>t.type==='home'),F=w.level80.site;
const {test,finish}=access(scene,f),options={from:F.y,to:F.y,maxRise:.126};
const fixture=role=>{
  const target=f.property.fixtures.find(t=>t.role===role);
  assert(target,role);
  return target;
};
const lift=fixture('passenger lift sill');
assert(distance(f.at(13.242,7.592),[lift.x,lift.z])<.001);
assert(Math.abs(F.y-w.skyBay.base-80*3.82)<.001);
assert.equal(Object.keys(w.shotsExtra).filter(k=>k.startsWith('lv')).length,30);
for(const {name,track,origin,target} of w.districtTours.filter(t=>t.origin.startsWith('lv'))){
  const route=track.map(([x,z])=>[x,z]);
  for(const [key,p] of [[origin,route[0]],[target,route.at(-1)]]){
    const shot=w.shotsExtra[key];
    assert(distance(p,[shot.x,shot.z])<.002,name+' missed '+key);
  }
  test(name,route,options);
}
for(const [role,route] of [
  ['lift call panel',[[-35.15,-23],[-35.15,-31.46],[-33.317,-31.496]]],
  ['locker-scanner',[[-22.614,-14.41],[-18.06,-14.41],[-18.06,-15.32]]],
  ['thermal-printer',[[-18.06,-15.32],[-18.06,-14.41],[-14.842,-14.41],[-14.842,-15.1]]],
  ['housekeeping-cart',[[-14.842,-15.1],[-14.842,-14.41],[-13.604,-14.41],[-13.604,-15.278]]],
  ['linen washer',[[-5.84,-12.989],[-5.84,-10.483],[-6.842,-9.658],[-8.241,-9.658]]],
  ['folding table',[[-8.241,-9.658],[-6.416,-9.658],[-5.253,-8.44],[-3.61,-8.21]]],
  ['private parcel shelf',[[-5.84,-8.425],[-3.86,-8.425],[-2.951,-7.693]]],
  ['skyline ledge',[[2.95,-16.032],[2.95,-19.84],[4.483,-19.84]]]
]){
  const path=points(F,route),{x,z}=fixture(role);
  assert(distance(path.at(-1),[x,z])<1.35,role);
  test(role,path,options);
}
finish();
