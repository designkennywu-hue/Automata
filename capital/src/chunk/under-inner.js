import { landings } from './under-landings.js';
// The inner halls: past the dark chamber the cave runs on another kilometre. A river town on the sand, three rows deep and rising, under more broken domes.
import { spot, mid, half, inDome, PALETTE as L } from './under-plan.js'; import { floorAt, air } from './under-cave.js'; import { lots } from './under-lot.js'; import { ribbon } from './under-span.js';
const { PI, sin, max, min, hypot } = Math, MOOD = [[L.pink, L.cyan, L.violet], [L.amber, L.red, L.orange], [L.teal, L.cyan, L.gold]], FROM = -1165, TO = -395;
export function inner(C) {
  const { rnd, pick } = C, B = lots(C), used = [], banks = { 1: [], [-1]: [] };
  const free = (u, v, r) => used.every(p => hypot(p[0] - u, p[1] - v) > (p[2] + r) * .86);
  // rows of buildings: each one further back stands taller, so the town climbs the banks
  for (const q of [-1, 1]) for (let row = 0; row < 4; row++) for (let v = FROM + row * 9; v < TO;) {
    const w = rnd(9, 15), d = rnd(9, 12), p = spot(q, v, 21 + row * 25), y = floorAt(p.u, p.v), tall = 7 + row * 13, h = tall * rnd(.7, 1.45), a = p.a + rnd(-.05, .05); v += w + (rnd() < .22 ? rnd(5, 9) : 1.4);
    if (y < .6 || y > 26 || !free(p.u, p.v, w * .55)) continue; let room = 200; for (const [x, z] of [[0, 0], [w / 2, d / 2], [-w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]]) for (const k of [3, h * .5, h + 6]) room = min(room, air(p.u + x, y + k, p.v + z)); if (room < 2) continue;
    used.push([p.u, p.v, w * .55]); const f = C.at(p.u, p.v, a), mood = MOOD[(Math.floor((v + 2000) / 170) + row) % 3]; f('box', 0, y - 5, 0, w + 1.6, 5.3, d + 5, 'slab', [.12, .12, .13], { near: 3000 }); B.building(f, w, d, y + .3, y + h, mood, { back: row < 2, side: row > 1 });
    if (!row) banks[q].push({ end: [...f.uv(0, -(d + 5) / 2), y + .3], axis: [Math.sin(a), -Math.cos(a)], wood: w < 12 });
  }
  // the quay streets on both banks, and bridges between them
  for (const q of [-1, 1]) { const line = []; for (let v = FROM - 20; v <= TO + 30; v += 9) { const p = spot(q, v, 7); line.push([p.u, p.v, max(3.4, floorAt(p.u, p.v) + .5)]); } const quay = landings(C, q, line, banks[q]); ribbon(C, quay.line, 7, { ends: [quay.end], light: q > 0 ? L.pink : L.teal, thick: .6, reach: 0 }); for (let v = FROM; v < TO; v += 24) { const p = spot(q, v, 10); C.lamp(p.u, max(3.4, floorAt(p.u, p.v) + .5), p.v, q > 0 ? PI / 2 : -PI / 2, .9, pick([[1, .72, .42], L.pink, [1, .72, .42]])); } for (let i = 0; i < 70; i++) { const p = spot(q, rnd(FROM, TO), rnd(4.5, 9)); C.person(p.u, max(3.4, floorAt(p.u, p.v) + .5), p.v); } }
  [[-1120, 6, 8], [-1000, 7, 26], [-860, 9, 11], [-720, 7, 9], [-620, 8, 30], [-470, 7, 12]].forEach(([v, w, rise], i) => { const a = spot(-1, v, 5), b = spot(1, v + 14, 5), n = 28; ribbon(C, Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [a.u + (b.u - a.u) * t, a.v + (b.v - a.v) * t, 3.5 + rise * sin(PI * t) ** 1.2]; }), w, { light: [L.cyan, L.violet, L.teal, L.amber, L.pink, L.cyan][i], thick: .9, reach: 0 }); });
  // a path through the dark chamber joins the two halves of the cave
  for (const q of [-1, 1]) { const line = []; for (let v = TO + 30; v <= -20; v += 9) { const p = spot(q, v, 9); line.push([p.u, p.v, max(2.6, floorAt(p.u, p.v) + .35)]); } ribbon(C, line, 4.5, { light: L.amber, thick: .4, reach: 0, glow: .8 }); }
  // a landing across the dark water, where drones set out from
  { const top = 2.7, w = 2 * half(-226) + 24; C.P('box', mid(-226), top - .5, -226, w, .5, 13, 'paving', [.14, .13, .12], { near: 3000 }); for (let u = -w / 2 + 6; u < w / 2; u += 12) for (const v of [-231, -221]) C.P('cyl', mid(-226) + u, -8, v, .8, top + 7.6, .8, 'plain', [.08, .07, .07], { near: 900 }); for (const q of [-1, 1]) C.P('box', mid(-226), top - .3, -226 + q * 6.55, w, .12, .1, 'glow', L.amber, { seed: 1.4, near: 2000 }); }
  // red orbs over the river
  for (let i = 0; i < 60; i++) { const v = rnd(FROM, -270), u = mid(v) + rnd(-1, 1) * half(v), y = rnd() < .5 ? .35 : rnd(14, 110), d = rnd(.8, 2.6); if (air(u, y, v) < 6) continue; C.P('usorb', u, y, v, d, d, d, 'glow', [1, .17, .05], { seed: 2.6, near: 2600 }); C.light(u, y, v, 13 + d * 5, [1, .17, .05], .5 * d); }
  C.places.push(['Inner river town', mid(-900), -900], ['The narrows', mid(-745), -745], ['Second hall', mid(-540), -540]);
  C.views.inner = [mid(-1090), 62, -1100, 4, -2, 68]; C.views.river = [mid(-600), 9, -640, 14, 10, 68]; C.views.dome = [mid(-1040), 46, -1040, 10, -40, 84];
}
