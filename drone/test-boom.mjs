// The camera's ball: stops at walls and ceilings, lets poles by.   node drone/test-boom.mjs
import assert from 'node:assert/strict'; import { boom, clearance } from './src/boom.js';
const box = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 }), go = (B, d = [0, 0, 1], far = 5, p = [0, 1, 0]) => boom(B, p, [p[0], p[1] + .5, p[2]], d, far, .4);
assert.equal(go([]).t, 5); const wall = box(-9, 9, 0, 6, 3, 3.2);
assert.ok(Math.abs(go([wall]).t - 2.6) < .05, 'wall'); { const a = Math.SQRT1_2, h = go([wall], [a, 0, a]), z = h.p[2] + h.t * a; assert.ok(Math.abs(z - 2.6) < .05, 'slanted wall ' + z); }
assert.ok(go([box(.2, .6, 0, 6, 2, 9)]).t < 2.2, 'side of a block'); // a line would slip past it
assert.ok(go([box(-.1, .1, 0, 6, 2, 9)]).t < 1.8, 'end of a long thin wall');
for (const B of [[box(-.1, .1, 0, 6, 3, 3.2)], [{ ...box(-.5, .5, 0, 6, 2.5, 3.5), cx: 0, cz: 3, c: 1, s: 0, hw: .5, hd: .5, round: true }], [box(-9, 9, 1.4, 1.5, 3, 3.1)]]) assert.equal(go(B).t, 5, 'thin');
assert.ok(Math.abs(go([box(-.1, .1, 0, 6, 1.5, 1.7), wall]).t - 2.6) < .4, 'wall behind a pole');
assert.ok(go(Array.from({ length: 18 }, (_, i) => box(i - 9, i - 8, 0, 6, 3, 3.3))).t < 2.7, 'wall made of narrow pieces');
{ const h = go([box(-9, 9, 1.3, 1.6, -9, 9)]); assert.ok(h.p[1] < 1.3, 'the point it turns round stays under a low ceiling'); }
{ const h = go([], [0, -.6, .8]); assert.ok(h.p[1] - h.t * .6 > .1, 'floor'); }
{ const land = (x, z) => z > 3 ? 8 : 0, h = go({ list: () => [], land }); assert.ok(h.t < 3.01 && h.t > 2, 'cliff ' + h.t); }
assert.equal(clearance([wall], [0, 1, 2.9], .4).toFixed(2), '0.10'); console.log('Camera ball passed.');
