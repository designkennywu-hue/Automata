import assert from 'node:assert/strict';
import * as T from 'three';
import { buildChamber, chamberBounds, FAR, HEIGHT, WIDTH, keepCameraInside } from './src/chamber.js';
import { create, step, TUNE } from './src/sim.js';
import { createStrike, glide } from './src/strike.js';
import { field } from './src/crawl.js';

const mesh = buildChamber(), boxes = chamberBounds(), half = WIDTH / 2;
assert.ok(FAR > Math.hypot(WIDTH, WIDTH, HEIGHT));
assert.ok(mesh.receiveShadow && !mesh.castShadow && !mesh.material.fog);
assert.equal(boxes.length, 5);
const origin = new T.Vector3(0, HEIGHT / 2, 0);
const camera = new T.PerspectiveCamera(107, 3, .05, FAR);
TUNE.top = HEIGHT;
for (const [axis, sign] of [[0, -1], [0, 1], [2, -1], [2, 1], [1, 1], [1, -1]]) {
  const outward = new T.Vector3().setComponent(axis, sign);
  const distance = axis === 1 ? HEIGHT / 2 : half;
  const ray = new T.Raycaster(origin, outward);
  assert.equal(ray.intersectObject(mesh)[0].distance, distance);
  const start = origin.clone().addScaledVector(outward, distance - 1.1);
  assert.ok(Math.abs(field(boxes, start.toArray()).near - 1.1) < 1e-6);
  const s = create(...start.toArray());
  s.landed = false;
  const velocity = outward.clone().multiplyScalar(28);
  [s.vx, s.vy, s.vz] = velocity.toArray();
  const j = createStrike(start.toArray(), outward.clone().multiplyScalar(280).toArray(), 0, false);
  j.f = outward.toArray();
  if (axis === 1) j.u = [1, 0, 0];
  for (let i = 0; i < 12; i++) {
    step(s, {f:0, r:0, up:0, look:0, sport:true}, boxes, 1/120, i/120);
    glide(j, {look:0, tilt:0, boost:false}, boxes, 1/120);
    for (const [x,y,z] of [[s.x,s.y,s.z],j.p]) {
      assert.ok(Math.abs(x) < half && Math.abs(z) < half && y > 0 && y < HEIGHT);
    }
  }
  camera.position.copy(start).addScaledVector(outward, 14);
  camera.lookAt(origin);
  keepCameraInside(camera);
  camera.updateMatrixWorld();
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    const p = new T.Vector3(x,y,-1).unproject(camera);
    assert.ok(Math.abs(p.x) < half && Math.abs(p.z) < half && p.y > 0 && p.y < HEIGHT);
  }
}
console.log('Chamber geometry, crawler contacts, flight bounds and camera clearance passed.');
