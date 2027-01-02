import assert from 'node:assert/strict';
import { createValkyrie, flyValkyrie, VALKYRIE } from './src/valkyrie.js';
import { Scene } from 'three';
import { buildObstacles, starts, startFor } from './src/obstacles.js';
import { floorAt } from './src/solid.js';
import { chamberBounds, HEIGHT, WIDTH } from './src/chamber.js';

const boxes = chamberBounds();
function run(jet, seconds, controls, fps = 60, world = boxes) {
  for (let i=0; i<seconds*fps; i++) {
    flyValkyrie(jet, {look:0, tilt:0, power:false, brake:false, ...controls}, world, 1/fps);
    assert.ok(jet.speed<=VALKYRIE.fast+1e-6);
    assert.ok([...jet.p,...jet.v,jet.roll,jet.yaw,jet.pitch].every(Number.isFinite));
  }
}
for (const fps of [30,60,120]) {
  const jet = createValkyrie();
  run(jet, 1, {}, fps);
  assert.ok(jet.landed && jet.speed < .01);
  run(jet, 1.5, {power:true}, fps);
  assert.ok(!jet.landed && jet.p[1]>3 && jet.p[2]<-20);
  run(jet, .6, {power:true,look:.9}, fps);
  assert.ok(Math.abs(jet.roll) > .1 && Math.abs(jet.yaw) > .05);
  run(jet, 10, {brake:true}, fps);
  assert.ok(jet.landed && jet.speed<1 && jet.p[1]<1);
}
console.log('Valkyrie takeoff, turning, and landing passed');

const course=chamberBounds();
buildObstacles(new Scene(),course);
for(const zone of Object.keys(starts)) for(const boost of [false,true]){
  const [x,z]=startFor(zone,'valkyrie');
  const jet=createValkyrie([x,floorAt(course,x,z)+VALKYRIE.belly,z]);
  jet.fast=boost;
  for(let i=0;i<135;i++){
    run(jet,1/60,{power:true},60,course);
    assert.equal(jet.hit,0,`${zone} launch collision, boost ${boost}`);
  }
  assert.ok(jet.p[2]<z-120 && jet.p[1]>floorAt(course,jet.p[0],jet.p[2])+5);
}
console.log('Normal and boosted departures cleared all five obstacle zones.');

const sprint=createValkyrie([0,.65,460]);
sprint.fast=true;
run(sprint,3.1,{power:true});
assert.ok(Math.abs(sprint.speed-VALKYRIE.fast)<.001);
run(sprint,1,{power:true,tilt:1});
assert.ok(sprint.p[1]>60);

// A narrow post only intercepts the outer wing, outside the fuselage.
const post={x0:3.4,x1:3.6,z0:-10.04,z1:-10,y0:0,y1:32};
const wing=createValkyrie([0,20,0],0,[0,0,-245],false);
run(wing,.05,{power:true},20,[...boxes,post]);
assert.ok(wing.hit>120 && wing.p[2]>-12.1);
const wall=createValkyrie([0,30,10-WIDTH/2],0,[0,0,-245],false);
run(wall,.05,{power:true},20);
assert.ok(wall.hit>200 && wall.p[2]>=4.56-WIDTH/2);
const roof=createValkyrie([0,HEIGHT-8,0],0,[0,0,-190],false);
run(roof,.6,{power:true,tilt:1});
assert.ok(roof.p[1]+4.33*Math.sin(roof.pitch)+.24<=HEIGHT+.001);
console.log('Boost limit, wing contact, wall and ceiling checks passed.');
