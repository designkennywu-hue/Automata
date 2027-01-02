// Crawl drone movement, with no graphics in it. Metres and seconds; y is up.
// It moves like a jumping spider: grips any surface, walks in quick three-leg steps, crouches with its front legs raised to aim,
// leaps in one ballistic arc with its back legs trailing, and lands feet first, skidding until friction stops it.
import { close, faces, soil, ray } from './solid.js'; export { ray };
import { GRAVITY, CRAWL_SIZE as Z } from './world.js';
export const CRAWL = {
  walk: 3.5, run: 7, drive: 21,     // speeds, and how hard the legs push
  gravity: GRAVITY, stick: 34,          // how strongly the feet hold on to a surface
  hold: 1.05, skid: .8,            // friction while gripping, and while sliding
  height: .6 * Z, spring: 260, damp: .42, // ride height, and the leg suspension
  charge: .7, leapMin: 6.5, leapMax: 22, fall: 45 };
const sized = L => L.map(q => q.map(e => e * Z));
export const HIPS = sized([[.24, -.06, -.36], [.33, -.07, .02], [.25, -.05, .36]]), REACH = [.62 * Z, 1.05 * Z];
const HOME = sized([[.80, -.6, -.92], [1.15, -.6, 0], [.86, -.6, .92]]), LIFT = [.42, .92, -.92], FLY = sized([[.50, .22, -1.12], [.92, -.30, .52], [.34, -.42, 1.38]]), LAND = sized([[.74, -.78, -.98], [1.08, -.82, 0], [.82, -.74, .78]]);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (r, dt) => 1 - Math.exp(-r * dt);
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len = a => Math.hypot(a[0], a[1], a[2]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => mul(a, 1 / (len(a) || 1)), mix = (a, b, k) => add(mul(a, 1 - k), b, k), away = (a, b) => len(add(a, b, -1)), flat = (a, n) => add(a, n, -dot(a, n));
const spin = (v, k, a) => add(add(mul(v, Math.cos(a)), cross(k, v), Math.sin(a)), k, dot(k, v) * (1 - Math.cos(a))), UP = [0, 1, 0];
// turn v by the smallest rotation that takes a to b
function carry(v, a, b, spare) { const c = cross(a, b), s = len(c), q = dot(a, b); if (s < 1e-6) return q > 0 ? v : spin(v, spare, Math.PI); return spin(v, mul(c, 1 / s), Math.atan2(s, q)); }

// ---- the world: flat ground at 0 and boxes {x0,x1,y0,y1,z0,z1}
// distance to the nearest surface and the way out of it, rounded off where surfaces meet so it can walk from floor to wall
export function field(boxes, p) {
  const K = .22, all = [soil(boxes, p)]; let most = Math.min(3.1, Math.max(0, all[0][0]) + .8); for (const b of close(boxes, p[0], p[2])) { if (p[0] < b.x0 - 3 || p[0] > b.x1 + 3 || p[1] < b.y0 - 3 || p[1] > b.y1 + 3 || p[2] < b.z0 - 3 || p[2] > b.z1 + 3) continue; for (const e of faces(b, p, most)) if (e[0] <= 3) { all.push(e); most = Math.min(most, Math.max(0, e[0]) + .8); } }
  // surfaces that face the same way count once between them, or a wall built of many pieces would push it off
  const m = Math.min(...all.map(l => l[0])), L = all.filter(l => l[0] < m + 1.4), w = L.map(l => Math.exp((m - l[0]) / K)); let s = 0, n = [0, 0, 0]; L.forEach(([, e], i) => { let same = 0; L.forEach(([, f], j) => { const q = dot(e, f); if (q > .5) { const a = q * q, b = a * a, c = b * b; same += w[j] * c * c; } }); const k = w[i] * w[i] / same; s += k; n = add(n, e, k); }); return { d: m - K * Math.log(s), near: m, n: unit(n) }; }

export function createCrawl(p = [0, CRAWL.height, 0], v = [0, 0, 0], b = [0, 0, -1]) {
  const c = { p: [...p], v: [...v], u: UP, b: unit(flat(b, UP)), n: UP, axis: [1, 0, 0], grip: false, slip: false, h: CRAWL.height, hv: 0, charge: 0, plan: null, guided: false, air: 0, eta: 9, landN: UP, look: 0, land: 0, idle: 0, hit: 0, taps: 0, pitch: 0, pv: 0, raise: [0, 0], pace: 1, boxes: null,
    get x() { return c.p[0]; }, get y() { return c.p[1]; }, get z() { return c.p[2]; }, get vx() { return c.v[0]; }, get vy() { return c.v[1]; }, get vz() { return c.v[2]; } };
  c.legs = [-1, 1].flatMap((side, s) => [0, 1, 2].map(k => ({ side, s, k, group: (k + s) % 2, foot: place(c, HOME[k], side), n: UP, down: false, from: null, t: 1, dur: .1 }))); return c; }
export const right = c => cross(c.b, c.u);
export const place = (c, [x, y, z], side = 1) => add(add(add(c.p, right(c), x * side), c.u, y), c.b, -z);
// which way the sticks point along the surface it is standing on: forward into a wall means up it
export function steer(c, s) { const f = [-Math.sin(s.look), 0, -Math.cos(s.look)], r = [Math.cos(s.look), 0, -Math.sin(s.look)], l = Math.max(1, Math.hypot(s.f, s.r)), w = add(mul(f, s.f / l), r, s.r / l), k = cross(UP, c.n), m = len(k); if (m > .05) c.axis = mul(k, 1 / m); return flat(spin(w, c.axis, Math.acos(clamp(c.n[1], -1, 1))), c.n); }

const touch = (boxes, p, v, air, F = field(boxes, p)) => { const k = dot(v, F.n); return F.d <= CRAWL.height && (k < -.2 || air > .25 && k < .3) ? F : null; };
function arc(boxes, p, v, air = 0) { const G = CRAWL.gravity, dt = 1 / 60, path = [p]; let clear = 0; for (let t = 0; t < 6; t += dt) { p = add(add(p, v, dt), UP, -G * dt * dt / 2); v = add(v, UP, -G * dt); path.push(p); clear -= len(v) * dt; if (clear > 0) continue; const E = field(boxes, p), F = touch(boxes, p, v, air + t, E); clear = Math.min(E.near, 3) - 1; /* nothing to meet until it has flown that far */ if (F) return { path, end: p, n: F.n, t: t + dt }; } return { path, end: null, n: UP, t: 9 }; }
// the leap: aim is {o, d}, a line of sight. Finds the arc that lands where it points, or the best try if that is too far
export function plan(c, boxes, aim) {
  const G = CRAWL.gravity, top = CRAWL.leapMin + (CRAWL.leapMax - CRAWL.leapMin) * c.charge, hit = ray(boxes, aim.o, aim.d, 140);
  if (hit) { const T = add(hit.p, hit.n, CRAWL.height * .95), D = add(T, c.p, -1), best = Math.sqrt(2 * len(D) / G); for (const k of [.8, .9, 1, 1.15, 1.35, 1.6, 2]) { const t = Math.max(.18, best * k), v = add(mul(D, 1 / t), UP, G * t / 2); if (len(v) > top || dot(v, c.n) < -.3) continue; const A = arc(boxes, c.p, v); if (A.end && away(A.end, T) < 1.3) return { v, ...A, sure: true }; } }
  const f = unit([aim.d[0], 0, aim.d[2]]), e = clamp(Math.asin(clamp(aim.d[1], -1, 1)) + .5, -1.2, 1.3); let v = add(mul(f, Math.cos(e) * top), UP, Math.sin(e) * top); const o = dot(v, c.n); if (o < 3) v = add(v, c.n, 3 - o); return { v, ...arc(boxes, c.p, v), sure: false }; }

// sticks: {f, r, look, sport, jump: held, drop, aim: {o, d}}
export function crawl(c, s, boxes, dt) {
  const G = CRAWL.gravity, H = CRAWL.height; c.hit = 0; c.land = Math.max(0, c.land - dt); let nose = 0, ahead = null;
  if (c.grip) {
    if (s.drop) { c.grip = false; c.guided = false; c.charge = 0; c.plan = null; c.air = 0; c.eta = 9; c.v = add(c.v, c.n, 1.5); }
    else if (s.jump && c.land < .12) { c.charge = Math.min(1, c.charge + dt / CRAWL.charge); }
    else if (c.charge > 0) { const P = plan(c, boxes, s.aim); c.v = P.v; c.guided = P.sure; c.eta = P.t; c.landN = P.n; c.grip = c.slip = false; c.air = 0; c.charge = 0; c.plan = null; c.pv += 3; c.idle = 0; } }
  if (c.grip) {
    const F = field(boxes, c.p); c.n = F.n; const n = c.n, g = [0, -G, 0], gn = dot(g, n), pull = flat(g, n), N = Math.max(2, CRAWL.stick - gn); c.v = flat(c.v, n);
    const way = steer(c, s), go = Math.hypot(s.f, s.r) > .05, turning = clamp(dot(c.u, n) * 1.6 - .6, .3, 1), want = mul(way, (s.sport ? CRAWL.run : CRAWL.walk) * turning * (c.charge ? .25 : 1) * c.pace), off = add(want, c.v, -1), gap = len(off);
    if (!c.slip && gap > 5.2) c.slip = true; if (c.slip && gap < .8) c.slip = false;
    let a; if (c.slip) { a = add(mul(off, Math.min(CRAWL.skid * N, gap / dt) / (gap || 1)), pull); } else { const most = Math.min(CRAWL.drive, CRAWL.hold * N - len(pull)); a = mul(off, Math.min(14, Math.max(2, most) / (gap || 1))); }
    c.v = add(c.v, a, dt); nose = clamp(dot(a, c.b) * .006, -.16, .16) + c.charge * .3; const speed = len(c.v); c.idle = speed < .2 && !c.charge ? c.idle + dt : 0;
    // legs as a spring between the body and the surface
    const ride = H * (1 - .42 * c.charge); c.hv += ((ride - c.h) * CRAWL.spring - c.hv * 2 * CRAWL.damp * Math.sqrt(CRAWL.spring)) * dt; c.h = clamp(c.h + c.hv * dt, .3 * Z, .85 * Z); if (c.h === .3 * Z && c.hv < 0) c.hv = 0;
    c.p = add(c.p, c.v, dt); for (let i = 0; i < 3; i++) { const E = field(boxes, c.p); c.p = add(c.p, E.n, c.h - E.d); }
    if (go && speed > .4 && !c.charge) ahead = way; else if (c.charge && s.aim) ahead = flat(s.aim.d, n); turn(c, n, 13, dt);
  } else {
    if (!c.guided) { c.v = add(c.v, add(mul([-Math.sin(s.look), 0, -Math.cos(s.look)], s.f), [Math.cos(s.look), 0, -Math.sin(s.look)], s.r), 6 * dt); const l = len(c.v); if (l > CRAWL.fall) c.v = mul(c.v, CRAWL.fall / l); }
    const from = c.p; c.p = add(add(c.p, c.v, dt), UP, -G * dt * dt / 2); c.v = add(c.v, UP, -G * dt); c.air += dt; c.eta -= dt; if (!c.guided && Math.floor(c.air * 12) !== Math.floor((c.air - dt) * 12)) { const A = arc(boxes, c.p, c.v, c.air); c.eta = A.t; c.landN = A.n; }
    const fast = unit(c.v), level = [c.v[0], 0, c.v[2]], l = len(level); if (c.eta < .38) turn(c, c.landN, 11, dt); else if (l > 1) { const f = unit(add(mul(level, 1 / l), UP, fast[1] * .55)); turn(c, unit(flat(UP, f)), 6, dt); ahead = f; } else turn(c, UP, 4, dt);
    // a hard fall covers more than its own ride height in one step, so look along the way and land where it first meets something
    const gone = add(c.p, from, -1), looks = Math.max(1, Math.ceil(len(gone) / (H * .5))); let F = null; for (let i = 1; i <= looks && !F; i++) { const q = add(from, gone, i / looks); F = touch(boxes, q, c.v, c.air); if (F) c.p = add(q, F.n, Math.max(0, .3 * Z - F.d)); }
    if (F) { const k = dot(c.v, F.n); c.hit = Math.max(.1, -k); c.n = F.n; c.v = flat(c.v, F.n); c.grip = true; c.h = clamp(F.d, .3 * Z, .85 * Z); c.hv = clamp(k * .5, -7, 0); c.land = clamp(.12 + c.hit * .012, .14, .34); c.slip = len(c.v) > 3; c.guided = false; c.charge = 0; c.idle = 0; c.pv -= clamp(c.hit * .16, 0, 2.6); for (const L of c.legs) if (!L.down) { L.from = L.foot; L.t = 0; L.dur = .05; } }
  }
  if (ahead) { const f = flat(ahead, c.u); if (len(f) > .15) { const w = unit(f), q = Math.atan2(dot(cross(c.b, w), c.u), dot(c.b, w)); c.b = spin(c.b, c.u, clamp(q * ease(15, dt), -11 * dt, 11 * dt)); } } c.b = unit(flat(c.b, c.u));
  c.pv += ((nose - c.pitch) * 190 - c.pv * 15) * dt; c.pitch = clamp(c.pitch + c.pv * dt, -.4, .6); return c; }
function turn(c, to, rate, dt) { const u = unit(add(c.u, to, ease(rate, dt) * (dot(c.u, to) < -.98 ? 0 : 1))), t = dot(c.u, to) < -.98 ? spin(c.u, right(c), .06) : u; c.b = carry(c.b, c.u, t, right(c)); c.u = t; }

// ---- the legs, once a picture
function foothold(c, boxes, at, lead) { // out to the side, then down; round the edge if there is nothing below
  const mid = add(c.p, lead), side = add(place(c, [at[0], 0, at[2]], at[3]), c.p, -1), r = len(side), w = mul(side, 1 / r); let q = ray(boxes, c.p, w, r); if (q && dot(q.n, c.u) < .7) return { p: q.p, n: q.n };
  const o = add(mid, side); q = ray(boxes, add(o, c.u, .1 * Z), mul(c.u, -1), 1.25 * Z); if (q) return q; q = ray(boxes, add(o, c.u, -Z), mul(w, -1), r); if (q) return q; const F = field(boxes, o); return { p: add(o, F.n, -F.near), n: F.n }; }
export function limbs(c, boxes, dt, time) {
  const speed = len(c.v), busy = [0, 1].map(g => c.legs.some(L => L.group === g && L.t < 1)), still = !c.slip && c.grip;
  for (const s of [0, 1]) { const probe = c.idle > 1.6 && Math.floor(time / 1.3) % 4 === s ? .75 : 0, up = c.charge > (s ? .28 : .08) ? 1 : c.grip ? probe : 0; c.raise[s] += (up - c.raise[s]) * ease(up > c.raise[s] ? 13 : 20, dt); }
  if (!c.grip) { for (const L of c.legs) { const hip = place(c, HIPS[L.k], L.side); if (L.down && L.k > 0 && c.air < .16 && away(hip, L.foot) < 1.6 * Z) continue; L.down = false; L.t = 1; const q = place(c, c.eta < .3 ? LAND[L.k] : FLY[L.k], L.side); L.foot = add(L.foot, c.v, dt); L.foot = mix(L.foot, q, ease(c.eta < .3 ? 20 : 13, dt)); L.n = c.u; } c.pace = 1; return; }
  const wide = 1 + .14 * (c.land > 0 || c.slip ? 1 : 0) + .06 * c.charge, homes = c.legs.map(L => [HOME[L.k][0] * wide, 0, HOME[L.k][2] * wide, L.side]), dur = clamp(.17 - speed * .011, .062, .17), stray = [0, 0];
  c.legs.forEach((L, i) => { L.up = L.k === 0 ? c.raise[L.s] : 0; if (L.up > .04) { L.down = false; L.t = 1; const wag = Math.sin(time * 13 + L.s * 2.1) * .07 * L.up, q = place(c, mul([LIFT[0] + wag, LIFT[1] * L.up - .5 * (1 - L.up) + wag, LIFT[2]], Z), L.side); L.foot = mix(add(L.foot, c.v, dt), q, ease(18, dt)); return; }
    if (!L.down && L.t >= 1) { L.from = L.foot; L.t = 0; L.dur = .09; } if (L.t < 1) return; L.err = away(L.foot, foothold(c, boxes, homes[i], [0, 0, 0]).p); if (c.slip) { const q = foothold(c, boxes, homes[i], [0, 0, 0]); L.foot = mix(add(L.foot, c.v, dt), q.p, ease(16, dt)); L.n = q.n; return; } stray[L.group] = Math.max(stray[L.group], L.err); if (away(L.foot, place(c, HIPS[L.k], L.side)) > 1.55 * Z) { L.from = L.foot; L.t = 0; L.dur = dur * .8; } });
  if (still) { const g = stray[0] >= stray[1] ? 0 : 1, need = Z * (speed < .3 ? .14 : clamp(speed * .055, .2, .42)); if (!busy[1 - g] && !busy[g] && stray[g] > need) for (const L of c.legs) if (L.group === g && L.down && L.t >= 1 && L.err > .06 * Z) { L.from = L.foot; L.t = 0; L.dur = dur; } }
  let push = 0; c.legs.forEach((L, i) => { if (L.t >= 1) return; L.t = Math.min(1, L.t + dt / L.dur); const q = foothold(c, boxes, homes[i], mul(c.v, L.dur * (1 - L.t) + dur * .5)), e = L.t * L.t * (3 - 2 * L.t); L.from = add(L.from, c.v, dt * .15); L.foot = add(mix(L.from, q.p, e), c.u, Math.sin(Math.PI * L.t) * Z * (.13 + Math.min(.12, speed * .012))); push = Math.max(push, Math.sin(Math.PI * L.t)); if (L.t >= 1) { L.foot = q.p; L.n = q.n; L.down = true; c.taps++; } });
  c.pace += ((speed > .5 ? .86 + .3 * push : 1) - c.pace) * ease(30, dt); }
// two-part leg: where the knee goes, and where the foot can really reach
export function bend(hip, foot, u) { const [a, b] = REACH; let e = add(foot, hip, -1), l = len(e); const m = clamp(l, b - a + .02, a + b - .02); e = mul(e, 1 / (l || 1)); const x = (a * a - b * b + m * m) / (2 * m), y = Math.sqrt(Math.max(0, a * a - x * x)); let k = flat(u, e); k = len(k) > .05 ? unit(k) : unit(flat([.3, .9, .2], e)); return { knee: add(add(hip, e, x), k, y), foot: add(hip, e, m) }; }
