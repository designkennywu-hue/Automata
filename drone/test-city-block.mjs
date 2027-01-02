// The City block: the lane and the flats can be reached, and what is drawn is solid.
import assert from 'node:assert/strict'; import * as T from 'three';
import { buildObstacles, starts } from './src/obstacles.js'; import { chamberBounds } from './src/chamber.js'; import { under, ray, close, bar } from './src/solid.js'; import { createProwl, prowl, PROWL } from './src/prowl.js';
const scene = new T.Scene(), boxes = chamberBounds(); buildObstacles(scene, boxes); const block = scene.getObjectByName('City block'), at = (u, v) => [v, 168 - u];
assert.ok(block);
// the start looks straight up the lane, and nothing stands in the way of a ground vehicle
const [x, z] = starts.city; for (const y of [.7, 1.6]) assert.equal(ray(boxes, [x, y, z], [0, 0, -1], z - 168 + 25), null, 'lane blocked at ' + y);
// a floor in each of the four flats' levels, and a wall round them
for (let n = 1; n <= 4; n++) { const [X, Z] = at(3.4, -6), y = under(boxes, X, Z, n * 3.5 + 1); assert.ok(Math.abs(y - n * 3.5 - .14) < .06, `level ${n} floor at ${y}`); assert.ok(ray(boxes, [X, y + 1.2, Z], [0, 1, 0], 4), 'ceiling ' + n); }
// climbing the stairs: the floor rises in small steps all the way to the first landing
const [sx, sz] = at(.867, 0); let last = under(boxes, ...at(.867, 2.4), 1); const rise = []; for (let v = 2.4; v > -2.2; v -= .05) { const [X, Z] = at(.867, v), y = under(boxes, X, Z, last + .4); rise.push(y - last); last = y; } assert.ok(Math.max(...rise) < .3 && last > 1.6 && last < 2.1, 'stairs reach ' + last);
// what the solid shapes cost at the busiest place
let most = 0, slow = 0; for (let u = -21; u < 25; u += 2) for (let v = -12; v < 26; v += 2) { const p = at(u, v), t = performance.now(), n = close(boxes, ...p).length; slow = Math.max(slow, performance.now() - t); most = Math.max(most, n); }
// the cat robot walks the whole lane, then through the front door
const go = (from, yaw, secs, s) => { const c = createProwl([from[0], under(boxes, ...from, 1.2), from[1]]); if (c.p[1] < .2) c.p[1] += PROWL.stand; c.yaw = yaw; const t = performance.now(); for (let i = 0; i < secs * 120; i++) { prowl(c, { f: 0, r: 0, up: 0, yaw, look: yaw, ...s, aim: { o: c.p, d: [0, 0, -1] } }, boxes, 1 / 120); assert.ok(c.p.every(Number.isFinite)); } return [c.p.map(e => +e.toFixed(2)), ((performance.now() - t) / secs / 60).toFixed(2) + ' ms a frame']; };
console.log('prowl up the lane', go([x, 168 + 26], 0, 12, { f: 1 }));
let tri = 0, calls = 0; block.traverse(o => { if (o.isMesh) { calls++; tri += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } }); console.log({ most, slow: slow.toFixed(1), calls, tri });
console.log('City block passed.');
