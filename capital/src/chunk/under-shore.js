// The pool at the cave's mouth: water, sand banks, red orb lanterns, and a smugglers' hamlet on stilts.
import { lay, MESH } from '../meshes.js'; import { quad, box, tube, skin } from './under-base.js'; import { mid, half, LOCK, PALETTE as L } from './under-plan.js'; import { floorAt, air, shoreE, PALE } from './under-cave.js';
const { PI, sin, cos, abs, min, max, hypot, floor, atan2 } = Math, ORB = [1, .17, .05], IRON = [.045, .045, .055], WOOD = [.13, .085, .06];
// a lump: a ball in sections, pushed in and out by f(direction)
const ball = (F, n, m, f) => { const G = Array.from({ length: m + 1 }, (_, i) => { const b = i / m * PI; return Array.from({ length: n }, (_, j) => { const a = j / n * 2 * PI, d = [sin(b) * cos(a), -cos(b), sin(b) * sin(a)], r = f(d); return [d[0] * r, d[1] * r, d[2] * r]; }); }); skin(F, G, G.map(() => [0, 0, 0])); };
let made = false;
function shapes() {
  if (made) return; made = true; const mk = (n, f) => { const F = []; f(F); lay('us' + n, F); };
  mk('orb', F => ball(F, 14, 8, () => .5)); mk('orb~', F => ball(F, 7, 4, () => .5));
  for (const k of [0, 1, 2]) mk('stone' + k, F => { const P = Array.from({ length: 9 }, (_, i) => { const y = 1 - 2 * (i + .5) / 9, a = i * 2.4 + k * 1.7, q = Math.sqrt(1 - y * y); return [cos(a) * q, y, sin(a) * q, .36 + .10 * abs(sin(i * 5.1 + k * 3))]; }); ball(F, 15, 9, d => { let r = .55; for (const [x, y, z, h] of P) { const t = d[0] * x + d[1] * y + d[2] * z; if (t > .2) r = min(r, h / t); } return r; }); });
  // a standing stone like a folded leaf
  mk('leaf', F => { const H = [[0, .30, .16, 0], [.15, .42, .20, .0], [.4, .46, .18, .03], [.65, .34, .13, .09], [.85, .17, .07, .17], [1, .01, .01, .26]]; skin(F, H.map(([y, a, b, l]) => Array.from({ length: 12 }, (_, j) => { const t = j / 12 * 2 * PI, c = cos(t), s = sin(t); return [c * a + l, y, s * b * (1 - .55 * abs(c)) - .10 * c * c]; })), H.map(h => [h[3], h[0], 0])); });
  mk('boat', F => { const H = [[-.5, .02, .62, .95], [-.40, .20, .28, .80], [-.15, .40, .06, .66], [.2, .44, .04, .64], [.44, .34, .12, .72], [.5, .30, .2, .76]]; skin(F, H.map(([z, w, a, b]) => [[-w, b, z], [-w * .92, (a + b) / 2, z], [-w * .5, a, z], [w * .5, a, z], [w * .92, (a + b) / 2, z], [w, b, z], [w * .8, b - .06, z], [w * .5, a + .16, z], [-w * .5, a + .16, z], [-w * .8, b - .06, z]]), H.map(([z, , a, b]) => [0, (a + b) / 2 - .05, z])); box(F, -.36, .50, -.05, .36, .55, .03); box(F, -.36, .52, .26, .36, .57, .34); });
}
export function shore(C) {
  shapes(); const { rnd, pick, jit, P } = C, far = { near: 4200 }, bedY = (u, v) => floorAt(u, v);
  const sill = LOCK + 3.6;
  P('box', 0, -.6, (sill - 1310) / 2, 760, .62, sill + 1310, 'water', [.02, .10, .12], far);
  const orb = (u, y, v, d, k = 1) => { P('usorb', u, y, v, d, d, d, 'glow', ORB, { seed: 2.6 * k, near: 2600 }); C.light(u, y, v, 13 + d * 5, ORB, .42 * k * min(1.6, d)); };
  const stem = (u, v, h, d) => { const y = bedY(u, v); P('box', u, y - .3, v, .13, h + .3, .13, 'plain', IRON, { near: 700 }); orb(u, y + h + d * .4, v, d); };
  // ---- red orbs, on the water, on stems, and adrift in the air
  for (let i = 0; i < 26; i++) { const v = rnd(-95, 235), u = mid(v) + rnd(-.86, .86) * half(v); orb(u, .35, v, rnd(.7, 1.5)); }
  for (let i = 0; i < 26; i++) { const v = rnd(-40, 285), q = rnd() < .5 ? -1 : 1, u = mid(v) + q * (half(v) + rnd(-10, 34)); if (air(u, bedY(u, v) + 4, v) > 2) stem(u, v, rnd(2.4, 7), rnd(.8, 1.7)); }
  for (let i = 0; i < 24; i++) { const v = rnd(20, 420), u = rnd(-190, 190), y = rnd(24, 120); if (air(u, y, v) > 8) orb(u, y, v, rnd(1.2, 3), 1); }
  // ---- dark leaf stones in the near water, rocks and pebbles on the banks
  for (const [u, v, h, a] of [[34, -62, 11, .5], [46, -56, 14.5, .9], [27, -54, 6, -.6], [58, -66, 7, 2.6], [-58, -70, 6, 2.4], [-66, -60, 9.5, 2.8], [-50, -52, 4.5, 0], [12, -30, 5, .2], [84, -44, 12, 1.1], [-92, -34, 12, 2.2], [96, -8, 9, .3], [-28, 6, 4, 1], [70, 30, 7, .4], [-74, 40, 6, 2.7]]) for (const [m, k, t] of [[0, 1, 0], [h * .26, .55, .9]]) P('usleaf', u + m, -1.5, v - m * .3, h * k * .72, h * k + 1.5, h * k * .72, 'rock', [.03, .07, .08], { rot: a + t, near: 2600 });
  for (let i = 0; i < 230; i++) { const v = -190 + 480 * rnd(), q = rnd() < .5 ? -1 : 1, e = rnd(-16, 60) * rnd(.3, 1), u = mid(v) + q * (half(v) + e); if (abs(e - 16) < 6) continue; const y = bedY(u, v), s = e < 10 ? rnd(.8, 5.5) : rnd(.6, 3.4); if (y < -4 || air(u, y + 2, v) < .5) continue; P('usstone' + floor(rnd(3)), u, max(y, -1) + s * .22, v, s * rnd(1, 1.7), s, s * rnd(.8, 1.3), 'plain', jit(pick([[.10, .085, .11], [.085, .10, .12], [.22, .13, .075], [.15, .14, .14], [.33, .25, .17]]), .2), { rot: rnd(6.28), near: s > 2 ? 1600 : 600 }); }
  // ---- the hamlet: shacks on stilts out over the shallows, joined by jetties
  const ROOF = [[.16, .06, .05], [.07, .10, .12], [.13, .10, .08], [.05, .12, .11]], NEON = [L.pink, L.cyan, L.amber, L.red, L.teal], deck = 2.6;
  const shack = (q, v, out) => { const u = mid(v) + q * (half(v) - out), a = (q > 0 ? PI / 2 : -PI / 2) + rnd(-.25, .25), f = C.at(u, v, a), w = rnd(5, 8.5), d = rnd(4.5, 6.5), n = rnd() < .4 ? 2 : 1, h = 2.9 * n + .3, c = pick(NEON); for (const x of [-w / 2 - 1, 0, w / 2 + 1]) for (const z of [-d / 2 - 2, d / 2]) f('box', x, -7, z, .28, deck + 7, .28, 'plain', WOOD, { near: 700 }); f('box', 0, deck - .25, -1, w + 2.6, .25, d + 3.4, 'plain', WOOD, { near: 1400 }); f('box', 0, deck, 0, w, h, d, 'shanty', jit(pick([[.20, .14, .11], [.13, .16, .17], [.22, .17, .10]]), .2), { near: 3000 }); if (n > 1) { f('box', w * .2, deck + 3, -d / 2 - .8, w * .6, .16, 1.7, 'plain', WOOD); f('frail', w * .2, deck + 3.1, -d / 2 - 1.55, w * .6, .95, .1, 'plain', IRON); }
    f('gable', 0, deck + h, 0, w + 1.6, rnd(1.2, 2.2), d + 1.8, 'raw', pick(ROOF), { near: 3000 }); f('box', -w * .22, deck + .1, -d / 2 - .04, 1.5, 2.2, .1, 'glow', L.gold, { seed: 1.1, near: 1200 }); f('box', w * .24, deck + .9, -d / 2 - .04, w * .34, 1.1, .1, 'glow', L.amber, { seed: 1.4, near: 1600 }); f('fgrid', w * .24, deck + .9, -d / 2 - .1, w * .34, 1.1, .08, 'plain', IRON); f('fawn', w * .1, deck + 2.1, -d / 2 - 1, w * .8, .9, 2, 'plain', jit(pick([[.30, .04, .05], [.05, .16, .16], [.32, .16, .03]]), .2));
    if (rnd() < .75) { f('box', -w / 2 - .5, deck + .8, -d / 2 - .5, .16, 2.8, .7, 'shopSign', c, { seed: floor(rnd(16)), near: 900 }); f.light(-w / 2, deck + 2, -d / 2 - 1.5, 14, c, .7); } f.light(0, deck + 1.5, -d / 2 - 1.6, 13, L.amber, .7); f('fmast', w * .3, deck + h + .8, d * .1, 1.2, rnd(2, 4), 1.2, 'plain', IRON); for (let i = 0; i < 3; i++) f('box', rnd(-w / 2, w / 2), deck, -d / 2 - rnd(1.6, 2.2), rnd(.5, 1), rnd(.4, 1), rnd(.5, .8), 'plain', jit(WOOD, .3)); f.person(rnd(-1.5, 1.5), deck, -d / 2 - 1.4);
    f('box', 0, deck - .2, d / 2 + (out + 9) / 2, 2.2, .2, out + 11, 'plain', WOOD, { near: 900 }); };
  const ROWS = [[-1, [42, 54, 66, 80, 93, 106, 119, 196, 209]], [1, [18, 32, 44, 104, 117, 130, 143, 157, 170, 186]]];
  for (const [q, vs] of ROWS) { for (const v of vs) shack(q, v, rnd(9, 20)); for (const [a, b] of q < 0 ? [[40, 121], [194, 211]] : [[16, 46], [102, 188]]) { const o = half(80) - 4; P('box', mid(80) + q * o, deck - .22, (a + b) / 2, 3, .22, b - a + 6, 'plain', WOOD, { near: 1600 }); for (let v = a; v <= b; v += 7) { P('box', q * (o - 1.4), -6, v, .24, deck + 7.1, .24, 'plain', WOOD, { near: 600 }); if (rnd() < .5) orb(q * (o - 1.4), deck + 1.4, v, .5, .8); }
      // a ramp of boards down to the sand
      const m = (a + b) / 2, e = q * (half(m) + 8), y = bedY(e, m); for (let i = 0; i < 6; i++) { const t = (i + .5) / 6; P('box', q * (half(m) - 3 + t * 13), lerpY(deck, bedY(q * (half(m) + 10), m), t) - .2, m, 2.4, .2, 3, 'plain', WOOD, { near: 600 }); } } }
  // boats drawn up and riding on the water
  for (let i = 0; i < 24; i++) { const v = rnd(-60, 220), q = rnd() < .5 ? -1 : 1, u = q * (half(v) - rnd(6, 46)), l = rnd(5, 9); const a = rnd(6.28); P('usboat', u, -.35, v, l * .36, l * .22, l, 'plain', jit(pick([[.16, .09, .06], [.07, .13, .14], [.24, .07, .05], [.12, .12, .13]]), .2), { rot: a, near: 1300 }); if (rnd() < .6) { P('box', u, .4, v, .08, 2, .08, 'plain', IRON); orb(u, 2.6, v, .55, .9); } if (rnd() < .5) C.person(u, .3, v); }
  // ---- the walk from the mouth to the first promenades: lamps and people along the sand
  for (const q of [-1, 1]) { for (let v = -14, i = 0; v < 292; v += 26, i++) { const o = half(v) + 21, u = mid(v) + q * o; C.lamp(u, bedY(u, v), v, q > 0 ? PI / 2 : -PI / 2, .8, i % 3 ? [1, .72, .42] : L.pink); } for (let i = 0; i < 26; i++) { const v = rnd(-5, 296), u = mid(v) + q * (half(v) + rnd(11, 19)); if (air(u, bedY(u, v) + 2, v) > 1) C.person(u, bedY(u, v), v); } }
  C.places.push(['Stilt hamlet', -112, 82], ['Smugglers jetty', 112, 145]);
  C.views.pool = [6, 9, 90, 4, -12, 66]; C.views.hamlet = [-62, 7, 38, 58, 2, 64]; C.views.mouth = [0, 34, -236, 0, 7, 66];
}
const lerpY = (a, b, t) => a + (b - a) * t;
