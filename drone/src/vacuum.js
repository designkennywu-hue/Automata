// Vacuum bot movement, with no graphics in it. A round body on two drive wheels, so it turns on the spot. It sucks up the dust it drives over,
// can clean the floor by itself in rows, and finds its own way back into its dock.
import { under, close, bar, keepOff } from './solid.js';

import { GRAVITY, SMALL, pull, effort, share } from './world.js';
export const VACUUM = { radius: .6 * SMALL, height: .37 * SMALL, speed: 3, turbo: 8.5, reverse: 1.75, tidy: 3.25, push: 16, turboPush: 22, brake: 26, turn: 3.6,
  gravity: GRAVITY, mass: 45, hop: 5.7, step: .17, reach: .72 * SMALL, turboReach: 1.25 * SMALL, lane: 1.05 * SMALL, field: 11 * SMALL };
export const DOCK = { w: 1.3 * SMALL, d: .8 * SMALL, h: 1.75 * SMALL, sit: .42 * SMALL }; // sit: how far the middle of the bot stands in front of the dock
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (r, dt) => 1 - Math.exp(-r * dt), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const nose = a => [-Math.sin(a), -Math.cos(a)], beam = a => [Math.cos(a), -Math.sin(a)];
// a place on the bot, in the numbers of its first drawing
const RIM = [[0, 0], [0, -.5], [0, .5], [-.5, 0], [.5, 0], [-.36, -.36], [.36, -.36], [-.36, .36], [.36, .36]];
// how a stiff thing leans over three heights in a row: across a dip it bridges the ends, over a hump it tips to the side its weight is on
const lean = (a, m, b, half) => Math.atan(m > (a + b) / 2 + .004 ? (Math.abs(a - m) < Math.abs(m - b) ? a - m : m - b) / half : (a - b) / (2 * half));
export const at = (c, q) => { const [x, y, z] = q.map(e => e * SMALL); return [c.p[0] + x * Math.cos(c.yaw) + z * Math.sin(c.yaw), c.p[1] + y, c.p[2] + z * Math.cos(c.yaw) - x * Math.sin(c.yaw)]; };

// p is the floor under the bot. The dock's own point is the middle of its front, on the floor; it faces the way the bot drives out
export const dockAt = (p, yaw) => { const n = nose(yaw); return { p: [p[0] - n[0] * DOCK.sit, p[1], p[2] - n[1] * DOCK.sit], yaw }; };
function dockBox(D) { const n = nose(D.yaw), cx = D.p[0] - n[0] * DOCK.d / 2, cz = D.p[2] - n[1] * DOCK.d / 2, r = Math.hypot(DOCK.w, DOCK.d) / 2;
  return { cx, cz, c: Math.cos(D.yaw), s: Math.sin(D.yaw), hw: DOCK.w / 2, hd: DOCK.d / 2, x0: cx - r, x1: cx + r, z0: cz - r, z1: cz + r, y0: D.p[1], y1: D.p[1] + DOCK.h }; }
export function createVacuum(p = [0, 0, 0], { v = [0, 0, 0], yaw = 0, dock = null } = {}) {
  const docked = !dock, home = dock || dockAt(p, yaw);
  return { p: [...p], v: docked ? [0, 0, 0] : [...v], yaw, w: 0, u: docked ? 0 : v[0] * nose(yaw)[0] + v[2] * nose(yaw)[1], pitch: 0, roll: 0, grip: docked, floor: p[1],
    mode: docked ? 'docked' : 'drive', phase: '', turbo: 0, suck: 0, press: 0, bump: 0, hit: 0, back: 0, away: 1, brush: 0, spin: [0, 0], scan: 0,
    dock: home, box: dockBox(home), dust: [], left: 0, total: 0, bin: 0, empty: 0, ate: 0, route: [], stuck: 0, misses: 0, last: -1 };
}

// ---- dust: loose clumps on the floor in front of the dock
export function scatter(c, boxes, count = 1500, rnd = Math.random) {
  const n = nose(c.dock.yaw), F = VACUUM.field, mid = [c.dock.p[0] + n[0] * (F + 1), c.dock.p[2] + n[1] * (F + 1)], y = c.dock.p[1], clumps = Array.from({ length: 26 }, () => [(rnd() - .5) * 2 * F, (rnd() - .5) * 2 * F, (.5 + rnd() * 1.8) * SMALL]);
  c.dust = []; for (let i = 0; i < count; i++) { let a, b; if (rnd() < .72) { const k = clumps[i % clumps.length], r = k[2] * Math.sqrt(-2 * Math.log(1 - rnd() * .95)) * .5, t = rnd() * 6.283; a = k[0] + r * Math.cos(t); b = k[1] + r * Math.sin(t); } else { a = (rnd() - .5) * 2 * F; b = (rnd() - .5) * 2 * F; }
    const x = mid[0] + clamp(a, -F, F), z = mid[1] + clamp(b, -F, F), g = under(boxes, x, z, y + .5); if (Math.abs(g - y) > .3 || close(boxes, x, z).some(b => bar(b, x, z, VACUUM.radius, g + VACUUM.step, g + .3))) continue;
    c.dust.push({ p: [x, g, z], v: 0, s: .007 + rnd() ** 3 * .017, a: rnd() * 6.283, tone: rnd(), gone: false }); }
  c.left = c.total = c.dust.length; }
function suck(c, dt) { const P = VACUUM, on = c.mode !== 'docked' && c.grip && !c.jam, R = P.reach + (P.turboReach - P.reach) * c.turbo; c.suck += ((on ? 1 : 0) - c.suck) * ease(6, dt); c.ate = 0; if (!on) return;
  const m = at(c, [0, 0, -.12]); for (const q of c.dust) { if (q.gone) continue; const x = m[0] - q.p[0], z = m[2] - q.p[2], l = Math.hypot(x, z); if (l > R || Math.abs(q.p[1] - c.p[1]) > .3) { q.v = 0; continue; }
    q.v = Math.min(9, q.v + (30 + 40 * c.turbo) * dt); const k = Math.min(l, (q.v + Math.abs(c.u)) * dt); q.p[0] += x / (l || 1) * k; q.p[2] += z / (l || 1) * k; q.a += 14 * dt; if (l - k < .22 * SMALL) { q.gone = true; c.left--; c.bin++; c.ate++; } } }

// ---- driving itself: each returns {f, r, top}
const steer = (c, x, z, top) => { const dx = x - c.p[0], dz = z - c.p[2], l = Math.hypot(dx, dz), e = wrap(Math.atan2(-dx, -dz) - c.yaw); return { l, r: clamp(-e * 2.6, -1, 1), f: Math.abs(e) > .7 ? 0 : clamp(l * 1.6 / SMALL, .12, 1) * (1 - Math.abs(e)), top }; };
export function rows(c) { // straight lanes over whatever dust is left, turning round at the end of each
  const Y = c.dock.yaw, n = nose(Y), b = beam(Y), L = VACUUM.lane, lanes = new Map(); for (const q of c.dust) { if (q.gone) continue; const x = q.p[0] - c.dock.p[0], z = q.p[2] - c.dock.p[2], a = x * b[0] + z * b[1], f = x * n[0] + z * n[1], k = Math.round(a / L), l = lanes.get(k) || [1e9, -1e9]; l[0] = Math.min(l[0], f); l[1] = Math.max(l[1], f); lanes.set(k, l); }
  const out = [], keys = [...lanes.keys()].sort((p, q) => p - q), here = (c.p[0] - c.dock.p[0]) * b[0] + (c.p[2] - c.dock.p[2]) * b[1]; if (keys.length && Math.abs(keys.at(-1) * L - here) < Math.abs(keys[0] * L - here)) keys.reverse();
  keys.forEach((k, i) => { const [lo, hi] = lanes.get(k), ends = [Math.max(1.3 * SMALL, lo), Math.max(1.3 * SMALL, hi)]; if (i % 2) ends.reverse(); for (const f of ends) out.push([c.dock.p[0] + b[0] * k * L + n[0] * f, c.dock.p[2] + b[1] * k * L + n[1] * f]); }); return out; }
function clean(c) { const done = !c.route.length && c.last === c.left; /* a whole pass picked nothing up: what is left can't be reached */ if (!c.left || done) { c.last = -1; c.mode = 'home'; c.phase = ''; return pilotHome(c); } if (!c.route.length) { c.route = rows(c); c.last = c.left; } const g = c.route[0], s = steer(c, g[0], g[1], VACUUM.tidy); if (s.l < .3 * SMALL) { c.route.shift(); c.stuck = 0; } return s; }
function pilotHome(c) { const D = c.dock, n = nose(D.yaw), b = beam(D.yaw), x = c.p[0] - D.p[0], z = c.p[2] - D.p[2], a = x * b[0] + z * b[1], f = x * n[0] + z * n[1], spot = (q, w) => [D.p[0] + b[0] * q + n[0] * w, D.p[2] + b[1] * q + n[1] * w];
  if (!c.phase) { if (f < SMALL) { const g = spot((a < 0 ? -1 : 1) * 1.9 * SMALL, 1.35 * SMALL), s = steer(c, ...g, VACUUM.tidy); return s; } const g = spot(0, 1.8 * SMALL), s = steer(c, ...g, VACUUM.tidy); if (s.l < .14 * SMALL) c.phase = 'turn'; return s; }
  const e = wrap(D.yaw - c.yaw); if (c.phase === 'turn') { if (Math.abs(e) < .015 && Math.abs(c.w) < .15) c.phase = 'back'; return { f: 0, r: clamp(-e * 3, -1, 1), top: 1 }; }
  if (f <= DOCK.sit + .01) { c.mode = 'docked'; c.phase = ''; c.p = [D.p[0] + n[0] * DOCK.sit, D.p[1], D.p[2] + n[1] * DOCK.sit]; c.yaw = D.yaw; c.v = [0, 0, 0]; c.u = c.w = 0; c.empty = c.bin ? 1.8 : 0; return { f: 0, r: 0, top: 1 }; }
  return { f: -clamp((f - DOCK.sit) * 1.4 / SMALL, .12, .45), r: clamp(-(e + a * .9 / SMALL) * 3, -1, 1), top: 1, ease: a }; }

// sticks: {f, r, turbo, hop, clean: one press, home: one press}
export function drive(c, s, boxes, props, dt) {
  const P = VACUUM; c.hit = c.bump = 0; c.sprung = false; c.press *= Math.exp(-dt * 12); c.scan += dt * 9; c.brush += dt * (3 + 16 * c.suck + 12 * c.turbo);
  const hands = Math.abs(s.f) > .1 || Math.abs(s.r) > .1; if (s.clean) { c.mode = c.mode === 'clean' ? 'drive' : c.mode === 'docked' ? 'leave' : 'clean'; c.then = 'clean'; c.last = -1; c.route = []; c.back = c.stuck = 0; } if (s.home && c.mode !== 'docked') { c.mode = c.mode === 'home' ? 'drive' : 'home'; c.phase = ''; c.back = c.stuck = 0; }
  if (c.mode === 'docked') { c.empty = Math.max(0, c.empty - dt); if (!c.empty) c.bin = 0; suck(c, dt); if (!(s.f > .1)) return c; c.mode = 'leave'; c.then = 'drive'; }
  if (hands && (c.mode === 'clean' || c.mode === 'home')) { c.mode = 'drive'; c.phase = ''; }
  let f = clamp(s.f, -1, 1), r = clamp(s.r, -1, 1), fast = !!s.turbo && f > .1, top = f < 0 ? P.reverse : fast ? P.turbo : P.speed;
  if (c.mode === 'leave') { const n = nose(c.dock.yaw), far = (c.p[0] - c.dock.p[0]) * n[0] + (c.p[2] - c.dock.p[2]) * n[1]; f = Math.max(.5, f); r = 0; fast = false; top = P.speed; if (far > P.radius + .12 * SMALL) { c.mode = c.then || 'drive'; c.route = []; } }
  else if (c.mode === 'clean' || c.mode === 'home') { let a = c.mode === 'clean' ? clean(c) : pilotHome(c); if (c.mode === 'docked') return c; c.stuck = Math.abs(c.u) < .25 && Math.abs(c.w) < .3 && c.phase === '' ? c.stuck + dt : 0; if (c.back > 0) { c.back -= dt; a = c.back > .5 ? { f: -1, r: c.away, top: 1.75 } : { f: 1, r: c.away * .25, top: 1.5 }; } else if (c.stuck > 1.2) { c.stuck = 0; c.back = 1.1; c.away = -c.away; } ({ f, r } = a); top = a.top; }
  c.turbo += ((fast ? 1 : 0) - c.turbo) * ease(6, dt);
  // ---- wheels: they push along the nose and hold sideways; the body turns about its middle
  const N = nose(c.yaw), B = beam(c.yaw); let u = c.v[0] * N[0] + c.v[2] * N[1], z = c.v[0] * B[0] + c.v[2] * B[1]; const was = u;
  if (c.grip) { u -= pull(c.grade || 0, dt); const aim = f * top * effort((c.grade || 0) * Math.sign(f)), slow = Math.abs(aim) < Math.abs(u) || aim * u < 0, most = (slow ? P.brake : fast ? P.turboPush : P.push) * dt; u += clamp(aim - u, -most, most); z *= Math.exp(-dt * (fast ? 7 : 16)); c.w += (-r * P.turn * (1 - .45 * clamp(Math.abs(u) / P.turbo, 0, 1)) - c.w) * ease(14, dt); if (s.hop && !c.held) { c.v[1] = P.hop; c.grip = false; c.sprung = true; } } else c.w += (-r * 2.4 - c.w) * ease(3, dt);
  c.held = !!s.hop; c.yaw = wrap(c.yaw + c.w * dt); { const n = nose(c.yaw), b = beam(c.yaw); if (c.grip) { c.v[0] = n[0] * u + b[0] * z; c.v[2] = n[1] * u + b[1] * z; } }
  if (c.phase === 'back') { const b = beam(c.dock.yaw), a = (c.p[0] - c.dock.p[0]) * b[0] + (c.p[2] - c.dock.p[2]) * b[1], k = a * ease(4, dt); c.p[0] -= b[0] * k; c.p[2] -= b[1] * k; }
  if (!c.grip) c.v[1] -= P.gravity * dt; for (let i = 0; i < 3; i++) c.p[i] += c.v[i] * dt;
  // ---- the floor under it: the middle and eight points of the rim. It is a stiff disc, so it leans on what holds it up and no edge may sink in
  const reachUp = c.p[1] + P.step, tp = Math.tan(c.pitch), tr = Math.tan(c.roll), h = RIM.map(([x, q]) => { const g = at(c, [x, 0, q]); return under(boxes, g[0], g[2], reachUp + (c.grip ? clamp((x * tr - q * tp) * SMALL, 0, .2) : 0)); }), slack = .09 + Math.hypot(c.v[0], c.v[2]) * dt, half = .5 * SMALL;
  const [mid, front, rear, left, right] = h, squat = clamp((u - was) / dt * .0035, -.07, .07), pTo = clamp(lean(front, mid, rear, half), -.6, .6), rTo = clamp(lean(right, mid, left, half), -.6, .6); c.top = Math.max(...h);
  c.pitch += ((c.grip ? pTo + squat : clamp(c.v[1] * .04, -.3, .3)) - c.pitch) * ease(c.grip ? 24 : 4, dt); c.roll += ((c.grip ? rTo : 0) - c.roll) * ease(24, dt);
  { const a = front - mid, b = mid - rear; c.grade = c.grip && a * b > 0 ? Math.atan(Math.sign(a) * Math.min(Math.abs(a), Math.abs(b)) / half) : 0; } // only a real slope pulls it back, a kerb does not
  const tilt = Math.tan(c.grip ? Math.min(Math.abs(c.pitch), Math.abs(pTo)) * Math.sign(pTo) : c.pitch), side = Math.tan(c.roll), floor = c.floor = Math.max(...h.map((g, i) => g - (RIM[i][0] * side - RIM[i][1] * tilt) * SMALL));
  if (c.grip) { const d = floor - c.p[1]; if (d < -slack) { c.grip = false; c.v[1] = Math.min(0, c.rise || 0); } else { c.rise = clamp(d / dt, -3, 3); c.p[1] += Math.abs(d) <= .03 ? d : d * ease(d > 0 ? 45 : 28, dt); c.v[1] = 0; } } else if (c.p[1] <= floor && c.v[1] <= 0) { c.hit = -c.v[1]; c.p[1] = floor; c.v[1] = 0; c.rise = 0; c.grip = true; }
  if (c.grip) c.bump = Math.max(c.bump, keepOff(boxes, c, RIM.slice(1).map(([x, q]) => { const g = at(c, [x, 0, q]); return [g[0], g[2], Math.max(reachUp + clamp((x * tr - q * tp) * SMALL, 0, .2), c.p[1] + P.step)]; }), c.p[1] + P.height + .1));
  // ---- walls and the dock push back on the bumper
  const free = c.mode === 'leave' || c.phase === 'back', near = close(boxes, c.p[0], c.p[2]); for (const b of free ? near : [...near, c.box]) { const w = bar(b, c.p[0], c.p[2], P.radius, c.grip ? Math.max(c.p[1], c.top) + P.step : c.p[1] + .04, c.p[1] + P.height); if (!w) continue; const m = w.n, k = c.v[0] * m[0] + c.v[2] * m[2], deep = Math.min(w.deep, .15); c.p[0] += m[0] * deep; c.p[2] += m[2] * deep; if (k < 0) { c.bump = Math.max(c.bump, -k); const e = k < -1.5 ? 1.32 : 1; c.v[0] -= m[0] * k * e; c.v[2] -= m[2] * k * e; const n = nose(c.yaw); if (n[0] * m[0] + n[1] * m[2] < -.3) c.press = Math.min(1, c.press + .35 - k * .15); if ((c.mode === 'clean' || c.mode === 'home') && -k > .4 && c.back <= 0) { c.back = 1.1; const q = beam(c.yaw); c.away = q[0] * m[0] + q[1] * m[2] > 0 ? 1 : -1; if (c.mode === 'clean' && ++c.misses > 2) { c.route.shift(); c.misses = 0; } } } }
  // ---- loose things are nudged along
  for (const o of props) { if (o.held) continue; const x = o.p[0] - c.p[0], q = o.p[2] - c.p[2], l = Math.hypot(x, q); if (l > P.radius + o.r || l < 1e-4 || o.p[1] - o.r > c.p[1] + P.height) continue; const k = (c.v[0] - o.v[0]) * x / l + (c.v[2] - o.v[2]) * q / l; if (k > .2) { const [a, b] = share(k, P.mass, o.m, 0); c.v[0] -= x / l * a; c.v[2] -= q / l * a; o.v[0] += x / l * b; o.v[2] += q / l * b; o.rest = 0; } else { const e = Math.min(.05, P.radius + o.r - l), w = P.mass / (P.mass + o.m); o.p[0] += x / l * e * w; o.p[2] += q / l * e * w; c.p[0] -= x / l * e * (1 - w); c.p[2] -= q / l * e * (1 - w); o.rest = 0; } }
  const n = nose(c.yaw), b = beam(c.yaw); c.u = c.v[0] * n[0] + c.v[2] * n[1]; c.s = c.v[0] * b[0] + c.v[2] * b[1]; for (const i of [0, 1]) c.spin[i] += (c.u + (i ? 1 : -1) * c.w * .42 * SMALL) / (.13 * SMALL) * dt; suck(c, dt); return c; }
