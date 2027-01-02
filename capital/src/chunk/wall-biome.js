// The Garrison: one structure on three levels. In front a low, crowded city; the wall, thick as a district, with an airfield for a roof and an armory inside; behind it a valley city down on the real ground, between building districts split by canyons.
// It is built in its own frame so it can stand along the Capital's Garrison cliff later: u metres along the wall, y metres above its foot, v metres out from its front line.
import { outskirts } from './wall-outskirts.js';
import { buildSquare as city } from './dense.js'; import { CX, LEVEL, WZ, DEEP } from './flat.js'; import { MATS } from './wall-look.js'; import * as SIZES from './wall-size.js';
import { arms, SIZE } from './wall-arms.js'; import { face } from './wall-face.js'; import { deck } from './wall-deck.js'; import { hall } from './wall-hall.js'; import { foot } from './wall-foot.js'; import { cars, paint } from './monument-cars.js';
import { lowTown, valley } from './wall-low.js'; import { strip, gate } from './wall-slum.js'; import { masses, horizon } from './wall-mass.js'; import { ring, dome, fort } from './wall-marks.js'; import { back, bay } from './wall-back.js'; import { inner } from './wall-ways.js';
const { L, H, TOE, HALL, BAY, AV, ST, DOME, GATE } = SIZES; export { L, H, TOE, HALL };
const SEED = 11, INSIDE = [['fog', .25], ['exposure', .9]], at = (u, v) => [CX + u, WZ + v];
// ARMS: at u, reaching v out, road at y, leg = its radius. PIERS: two stacked decks on one great leg close to the wall. WATCH: a lone tower standing in the city.
export const ARMS = [{ u: -220, v: 230, y: 60, leg: 11 }, { u: 230, v: 230, y: 54, leg: 11 }, { u: -680, v: 200, y: 130, leg: 11 }, { u: 470, v: 240, y: 104, leg: 11 }], PIERS = [{ u: -110, v: 56, leg: 12 }, { u: -480, v: 56, leg: 12 }, { u: 600, v: 56, leg: 12 }], WATCH = { u: 130, v: 170, leg: 16 };
// the lower city's blocks: every one a rectangle, except the dome's, which takes the space of four
function grid() { const cells = [], own = (u, v) => u >= DOME.u0 && u < DOME.u1 && v >= DOME.v0 && v < DOME.v1; for (let i = 0; i + 1 < AV.length; i++) for (let j = 0; j + 1 < ST.length; j++) { let [a, b, c, d] = [AV[i], AV[i + 1], ST[j], ST[j + 1]]; if (own(a, c)) { if (a !== DOME.u0 || c !== DOME.v0) continue; b = DOME.u1; d = DOME.v1; } cells.push([at(a, c), at(b, c), at(b, d), at(a, d)]); }
  // one fast road runs along the city behind the gate, one comes straight in and enters the wall; the railway enters beside it
  return { cells, hub: at(AV[3], ST[5]), routes: [[at(AV[0], ST[5]), 'hub', at(AV.at(-1), ST[5])], [at(AV[3], ST[0]), 'hub', at(AV[3], ST.at(-1))]], lines: { a: [at(-2100, ST[5]), at(2100, ST[5])], b: [at(AV[3], 12), at(AV[3], 2100)], rail: Array.from({ length: 105 }, (_, i) => at(356 + 5 * Math.sin(i / 9), 12 + i * 20)) } }; }
export function bulwark() {
  cars(); let gates = [], street; const kit = {}, taken = (u, v, m) => v < TOE + 6 + m || [...ARMS, WATCH].some(a => Math.hypot(u - a.u, v - a.v) < a.leg + m + 3);
  const mid = c => [c.m[0] - CX, c.m[1] - WZ], frame = ctx => { const { Q } = kit, f = Q.frame(CX, WZ, 0), sub = (u, v, turn = 0) => Q.frame(...at(u, v), turn); return { ...SIZES, ...ctx, ...kit, SIZE, ARMS, PIERS, WATCH, Y: LEVEL, at, sub, F: (mesh, u, y, v, ...r) => f(mesh, u, LEVEL + y, v, ...r), blocked: (u, v, r = 0) => taken(u, v, r) || !!ctx.D?.H?.near(...at(u, v), r) }; };
  // a block's own piece: its kerb-free rectangle, and which of the kinds it gets
  const cell = make => ({ use: 'slabs', fill: ctx => { const us = ctx.lot.map(p => p[0] - CX), vs = ctx.lot.map(p => p[1] - WZ); make(frame({ ...ctx, u0: Math.min(...us), u1: Math.max(...us), v0: Math.min(...vs), v1: Math.max(...vs), y0: ctx.y - LEVEL, clear: (u, v, r) => ctx.free(...at(u, v), r) && !taken(u, v, r) })); } });
  const w = city(SEED, { packTiles:true, mats: MATS, lit: true, tall: true, w: 1040, d: 600, grid: grid(), edge: WZ + 12, leaf: s => s < 3 ? 420 : s < 6 ? 800 : 2400,
    kit: (K, Q, base) => { Object.assign(kit, { K, Q, B: base }); kit.A = arms(K, Q); Q.tree = () => { }; return base; },
    tint: (c, mat) => ['glow', 'road', 'water', 'slab', 'shanty', 'armor', 'clutter'].includes(mat) ? c : c.map((v, i) => (v * .4 + (c[0] + c[1] + c[2]) / 3 * .6) * [.52, .52, .52][i]),
    bare: x => Math.abs(x - CX) < 60,
    block: (x, z, m) => taken(x - CX, z - WZ, m),
    held: c => { const [u, v] = mid(c); if (u > AV.at(-2) && v > ST.at(-2)) return null; return cell(Math.hypot(u - DOME.u, v - DOME.v) < 60 ? ctx => { dome(ctx); lowTown(ctx); } : Math.abs(u) < 180 && v > GATE.v0 && v < GATE.v1 ? ctx => { if (u < 0) gate(ctx); } : Math.abs(u) < 180 && v < GATE.v0 ? strip : lowTown); },
    extra: ({ K, Q, B, D, T, places }) => {
      street = D.onStreet; for (const m of D.movers) if (m.mesh === 'car' || m.mesh === 'coach') m.col = paint(m.col, K.rnd());
      // where the fast lines run into the wall: [u, height of the road, half width]
      for (const l of D.H.lines) for (const i of [0, l.xz.length - 1]) { const [x, z] = l.xz[i]; if (z < WZ + 40) { const j = i ? i - 1 : 1; gates.push({ u: x - CX, y: l.y[i] - LEVEL, half: l.half, a: Math.atan2(l.xz[j][0] - x, l.xz[j][1] - z), kind: l.kind }); } }
      const ctx = frame({ D, T, gates, places });
      foot(ctx); face(ctx); deck(ctx); hall(ctx); ends(ctx); outskirts(ctx); back(ctx); bay(ctx); valley(ctx); masses(ctx); ring(ctx); fort(ctx); horizon(ctx); inner(ctx);
      places.unshift(['The Wall', ...at(0, 40)], ['Armory', ...at(0, -120)], ['Airfield', ...at(0, -100)], ['Hangar', ...at(0, -340)], ['Valley city', ...at(0, -800)], ['The Ring', ...at(0, -1250)], ['Radar fortress', ...at(SIZES.FORT.u, SIZES.FORT.v)], ['The Dome', ...at(DOME.u, DOME.v)], ['Slum gate', ...at(0, 765)]);
    } });
  // At this scale the distant deck and the bounced-light grid can
  // briefly share earlier projections during changes of hour or rain.
  w.staggerSun=true;
  w.gates = gates; w.street = street; w.knobs = { crowd: 1, style: 1, haze: 1.6 };
  // indoors the eye opens up and the mist stays outside (the roof itself is in wall-look.js)
  w.air = (S, T, eye, k) => { const u = Math.abs(eye[0] - CX), y = eye[1] - LEVEL - HALL.y, v = eye[2] - WZ, s = t => Math.min(1, Math.max(0, t)), q = v < BAY.v0 + 6 ? (y > -6 && y < BAY.h + 2 ? s((BAY.half + 4 - u) / 10) * s((v - BAY.v1) / 60) : 0) : y > -6 && y < HALL.h + 4 ? s((HALL.half + 6 - u) / 20) * s((-v - 6) / 50)  : 0; w.indoors = q; for (const [n, x] of INSIDE) S[n] = T[n] + (x - T[n]) * q; };
  // a pale, dusty day with the sun raking along the wall; at dawn it stands behind the valley and the far city melts into light
  w.moods = { day: { sun: 4.8, sunAngle: 76, sunHeight: 32, clear: 0, sky: 1.8, fog: .9, fogHeight: 300, fogNoise: .6, exposure: .62, bloom: .12, windows: .8 }, dawn: { sun: 5.4, sunAngle: 142, sunHeight: 20, clear: 0, sky: 1.5, fog: .62, fogHeight: 300, exposure: .74, bloom: .14, windows: 1.3 }, night: { fog: .4, fogHeight: 260, sky: .85, exposure: 1.45, windows: 2.2 } };
  const tallPage = globalThis.innerHeight > globalThis.innerWidth * 1.1;
  // u, y and v are the spot looked at (or stood on, when dist is 0); yaw 0 looks from the city at the wall and on down the valley
  const shot = (u, y, v, yaw, pitch, fov, mood = 'day', dist = 0) => ({ x: CX + u, y: LEVEL + y, z: WZ + v, dist, yaw, pitch, fov, mood });
  w.shots = { poster: shot(0, 335, -180, 0, 9, tallPage ? 66 : 54, 'dawn'), wall: tallPage ? shot(205, 364, 157, 69, 25, 58) : shot(212, 366, 154, 62, 18, 50), rim: shot(0, 335, -180, 30, 8, 60), fortress: shot(635, 335, -820, 8, 38, 45, 'day', 330), canyon: shot(-912, 140, -310, 0, -3, 60), hangar: shot(-40, 80, -240, -4, 4, 70), opening: shot(0, 190, -760, 180, 4, 60), railway: shot(-62, 58, -700, -14, 5, 62), station: shot(184, 17, -1008, 0, 0, 60), tunnel: shot(-382, 16.5, -130, 0, 1, 66), valley: shot(-150, 70, -640, -6, 12, 62), armory: shot(-318, 118, -98, -90, 5, 60), airfield: shot(0, H, -160, 35, 22, 50, 'day', 1100),
    gate: shot(0, 4, 970, 0, -14, 64), street: shot(5, 3, 140, 180, -14, 64), dome: shot(-520, 120, 800, 25, 8, 50, 'day', 190), front: shot(-60, 110, 1200, 2, 4, 60), neon: shot(0, 4, 940, 0, -14, 64, 'night'), above: shot(0, 90, 40, 0, 45, 42, 'day', 2700) };
  return w;
}
// past both ends the wall goes on as older, blind building: tall slabs of many depths, cut by deep slots, stepped at the foot, with works and stacks on their roofs
function ends({ K, F }) { const { rnd, pick } = K, tone = () => { const k = rnd(.8, 1.12); return pick([[.23, .226, .215], [.17, .172, .172], [.27, .262, .245], [.13, .134, .138]]).map(v => v * k); };
  for (const q of [-1, 1]) for (let u = L / 2, i = 0; u < 2750; i++) { const w = rnd(38, 104), m = q * (u + w / 2), top = H * rnd(.80, 1.02), out = rnd(4, 46), c = tone(), gap = i % 3 === 2 ? rnd(8, 16) : 1.5; F('box', m, 0, -DEEP / 2 - 6, w + gap, H - 6, DEEP + 2, 'slab', [.10, .10, .10]); F('box', m, 0, out / 2 - 40, w, top, out + 80, 'slab', c);
    // upper volume leaning out on brackets, ribs, a long slot, ledges with machines
    if (rnd() < .6) { const y = top * rnd(.45, .7), h = (top - y) * rnd(.6, .95), k = rnd(.4, .8); F('box', m + rnd(-.1, .1) * w, y, out + 5, w * k, h, 14, 'slab', tone()); for (const e of [-1, 1]) F('box', m + e * w * k * .3, y - 9, out + 3, 3, 9, 9, 'raw', c.map(v => v * .5)); }
    const n = 1 + (rnd(3) | 0); for (let j = 0; j < n; j++) { const x = m + rnd(-.36, .36) * w; F('box', x, rnd(10, 60), out + .2, rnd(3, 8), top * rnd(.4, .75), 1.2, 'plain', [.02, .021, .023]); F('box', x + rnd(5, 9), 0, out + 1.4, 2.2, top * rnd(.5, .96), 3.2, 'raw', c.map(v => v * .7)); }
    for (let j = 0; j < 4; j++) { const y = rnd(20, top * .9), l = w * rnd(.3, .9); F('box', m + rnd(-.1, .1) * w, y, out + 3, l, 2, 7, 'raw', c.map(v => v * .75)); for (let k = 0; k < 3; k++) F('box', m + rnd(-.4, .4) * l, y + 2, out + 3.4, rnd(4, 11), rnd(3, 8), 5, 'armor', [.09, .092, .095]); }
    for (let j = 0, d = out; j < 3; j++) { const e = rnd(14, 30); F('box', m + rnd(-.2, .2) * w, 0, d + e / 2 - 1, w * rnd(.4, 1), rnd(14, 90) / (j + 1), e + 2, pick(['slab', 'armor']), tone()); d += e; }
    F('box', m, top, -48, w * .9, rnd(3, 8), 60, 'raw', c); for (let j = 0; j < 5; j++) F('box', m + rnd(-.4, .4) * w, H - 7, rnd(-240, -70), rnd(14, 34), rnd(12, 34), rnd(14, 36), pick(['slab', 'armor', 'raw']), tone()); if (rnd() < .5) F('cyl', m + rnd(-.3, .3) * w, top, rnd(-40, -10), 7, rnd(24, 60), 7, 'raw', c); u += w; } }
