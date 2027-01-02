import assert from 'node:assert/strict';
import { createCar, driveCar, RIDE, CRUISE, OVERDRIVE } from './src/car.js';
import { buildCar, poseCar } from './src/car-model.js';
import { WIDTH, chamberBounds } from './src/chamber.js';
import { at } from './src/prowl.js';

const dt = 1/120, boxes = chamberBounds(), half = WIDTH/2;
function run(c,seconds,f=0,r=0,slide=false,sport=false) {
  for(let i=0;i<Math.round(seconds/dt);i++) {
    driveCar(c,{f,r,slide,sport},boxes,[],dt);
    assert.ok([...c.p,...c.v,c.rpm,c.yaw,c.angle,c.steer].every(Number.isFinite));
    assert.ok(Math.max(Math.abs(c.p[0]),Math.abs(c.p[2])) < half);
  }
}
const speed = c => Math.hypot(c.v[0],c.v[2])*3.6;
for(const sport of [false,true]) {
  const c=createCar([0,RIDE,half-63]);
  const times=[],gears=new Set();
  // Cover a standing start, sustained governed speed and a full stop in
  // one length of the chamber, without using a wall to decelerate.
  const target = sport ? OVERDRIVE : CRUISE;
  for(let i=1;i<=120*5.2;i++) {
    run(c,dt,1,0,false,sport);
    gears.add(c.gear);
    assert.ok(c.bump===0 && speed(c)<=target*3.6+.01);
    if(speed(c)>=(times.length+1)*100) times.push(i*dt);
  }
  assert.equal(times.length,sport ? 7 : 5);
  assert.ok(times[0] < (sport ? .55 : .78));
  assert.ok(times[2] < (sport ? 1.65 : 2.35));
  assert.equal(gears.size,sport ? 7 : 6); // Seventh is reserved for overdrive.
  assert.ok(Math.abs(c.u-target)<.05 && Math.abs(c.p[0])<.01);
  assert.ok(sport ? c.fuel<.45 : c.fuel===1);
  console.log('0–'+times.length+'00 km/h, 100 km/h intervals, boost '+sport,times.map(t=>t.toFixed(2)));
  const start=c.p[2];
  for(let i=0;i<360 && speed(c)>.5;i++) {
    run(c,dt,-1);
    assert.equal(c.bump,0);
  }
  assert.ok(speed(c)<.5 && start-c.p[2] < 200);
  console.log('Stop from',target*3.6,'km/h:',(start-c.p[2]).toFixed(1),'m');
}
const stop=createCar([0,RIDE,0],[0,0,-100/3.6]);
for(let i=0;i<250 && speed(stop)>.5;i++) run(stop,dt,-1);
assert.ok(speed(stop)<.5 && -stop.p[2] < 7);
console.log('100 km/h braking distance:',(-stop.p[2]).toFixed(1),'m');
run(stop,1,-1);
assert.ok(stop.u < -4);
for(const sign of [-1,1]) {
  const c=createCar();
  run(c,1,1);
  run(c,.3,1,sign);
  assert.ok(sign*c.p[0]>.2 && c.yaw*sign<-.1 && Math.abs(c.angle)<.1);
  run(c,.2,1,sign,true);
  run(c,.35,1,sign);
  const angle=-sign*c.angle*180/Math.PI;
  assert.ok(angle>25 && angle<48 && c.slip>.7 && speed(c)>100);
  console.log('Controlled slide:',angle.toFixed(1),'degrees');
  run(c,.3,1,-sign);
  run(c,.8,1);
  assert.ok(Math.abs(c.angle)<.035 && Math.abs(c.w)<.1 && c.slip<.05);
  const fast=createCar([0,RIDE,0],[0,0,-OVERDRIVE]);
  run(fast,2,1,sign,false,true);
  assert.ok(-sign*fast.yaw>1.1 && sign*fast.p[0]>160 && speed(fast)>700);
  assert.ok(Math.abs(fast.angle)<.12 && Math.abs(fast.steer)<.08);
}
const airborne=createCar([0,boxes.top-.55,0],[0,14,0]);
run(airborne,8);
assert.ok(airborne.grip && Math.abs(airborne.p[1]-RIDE)<.01 && Math.abs(airborne.p[0])<.01);
const wall=createCar([0,RIDE,-half+10],[0,0,-OVERDRIVE]);
run(wall,.2,1);
assert.ok(wall.v[2]>0 && wall.p[2]>-half+2.4);
const model=buildCar(),car=createCar();
run(car,2,1);
run(car,.15,-1,1);
poseCar(model,car);
model.root.updateMatrixWorld();
assert.ok(at(car,[0,.52,-1.09]).every(Number.isFinite));
assert.ok(model.wing.rotation.x<-.5 && model.stop.emissiveIntensity>3);
assert.equal(model.wheels.length,4);
model.root.traverse(o=>{
  assert.ok(o.matrixWorld.elements.every(Number.isFinite));
  if(o.isMesh) for(const a of Object.values(o.geometry.attributes)) assert.ok(a.array.every(Number.isFinite));
});
console.log('All car checks passed.');
