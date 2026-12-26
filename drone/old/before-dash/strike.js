// Strike drone flight, with no graphics in it. A flying wing: it glides on real lift and drag, and a rear booster gives short bursts of thrust.
// You point the view; it banks and pulls to follow. Too slow and it stalls: the nose drops until it has speed again.
import { add, mul, dot, len, unit, cross } from './crawl.js';
export const STRIKE = { gravity: 12, lift: .19, stall: .3, drag: .0009, brake: .012, thrust: 26, load: 55, burn: 5, refill: 8, radius: 1, belly: .42, rub: .55, start: 28 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (r, dt) => 1 - Math.exp(-r * dt), UP = [0, 1, 0], perp = (a, n) => add(a, n, -dot(a, n));
const spin = (v, w, dt) => { const a = len(w) * dt; if (a < 1e-9) return v; const k = unit(w); return add(add(mul(v, Math.cos(a)), cross(k, v), Math.sin(a)), k, dot(k, v) * (1 - Math.cos(a))); };
export const createStrike = (p = [0, STRIKE.belly, 0], v = [0, 0, 0], yaw = 0, landed = true) => ({ p: [...p], v: [...v], f: [-Math.sin(yaw), 0, -Math.cos(yaw)], u: UP, w: [0, 0, 0], fuel: 1, wait: 0, fire: 0, landed, launch: false, slide: false, stalled: false, stun: 0, hit: 0, g: 1, alpha: 0 });
export const side = s => cross(s.f, s.u);
// input: {look, tilt, boost, brake}. boxes as in the other drones
export function glide(s, i, boxes, dt, gust = [0, 0, 0]) {
  const K = STRIKE, G = K.gravity; s.hit = 0; s.stun = Math.max(0, s.stun - dt);
  const burn = i.boost && s.fuel > 0 && !s.empty; if (burn) { s.fuel = Math.max(0, s.fuel - dt / K.burn); s.wait = .5; if (!s.fuel) s.empty = true; } else { s.wait -= dt; if (s.wait < 0) s.fuel = Math.min(1, s.fuel + dt / K.refill); } if (s.empty && (s.fuel > .2 || !i.boost && s.fuel > .02)) s.empty = false; s.fire += ((burn ? 1 : 0) - s.fire) * ease(burn ? 14 : 7, dt);
  if (s.landed) { s.v = [0, 0, 0]; s.g = 1; if (!burn) return s; s.landed = false; s.launch = true; } if (s.slide && burn) s.launch = true; if (s.launch) { s.slide = false; if (!burn) s.launch = false; }
  let V = len(s.v); const r = side(s), t = s.launch ? clamp(i.tilt, .65, 1.1) : i.tilt, want = [-Math.sin(i.look) * Math.cos(t), Math.sin(t), -Math.cos(i.look) * Math.cos(t)]; if (s.launch && V > 24 && s.f[1] > .3) s.launch = false;
  const way = V > .5 ? mul(s.v, 1 / V) : s.f; let hold = clamp(V / 22, .12, 1); if (burn) hold = Math.max(hold, .75);
  // steer: the push needed to swing the flight path to where you look, and the lean and nose angle that give it
  let nose = want, top = UP; if (V > 12 && !s.launch) { let A = add(mul(perp(want, way), V * 3), perp(UP, way), G); if (dot(want, way) < -.8) A = add(A, r, 30); const h = unit(cross(way, UP)), e = Math.abs(dot(want, h)); A = add(A, h, -dot(A, h) * .07 / (e + .07)); /* small errors need no lean */ const lift = unit(cross(h, way)), n = dot(A, lift); if (Math.abs(way[1]) < .95 && n < 5) A = add(A, lift, 5 - n); A = perp(A, way); const l = len(A); top = l > .1 ? mul(A, 1 / l) : s.u; const a = clamp(Math.min(l, K.load) / (K.lift * V * V), 0, .27); nose = add(mul(way, Math.cos(a)), top, Math.sin(a)); }
  if (s.slide) { nose = unit([s.f[0] + want[0] * .02, 0, s.f[2] + want[2] * .02]); top = UP; hold = 1; }
  let turn = mul(cross(s.f, nose), 6 * hold); const tu = perp(top, s.f); if (len(tu) > .05) turn = add(turn, s.f, clamp(Math.atan2(dot(cross(s.u, tu), s.f), dot(s.u, tu)) * 6, -4.5, 4.5) * hold); turn = add(turn, cross(s.f, way), (1 - hold) * 2.4); if (s.stun) turn = mul(s.w, .97);
  s.w = add(s.w, add(turn, s.w, -1), ease(9, dt)); s.f = unit(spin(s.f, s.w, dt)); s.u = unit(perp(spin(s.u, s.w, dt), s.f));
  // the air: lift grows with speed and nose angle, until the wing stalls
  let a = [0, -G, 0]; if (V > .5) { const R = side(s), al = s.alpha = Math.atan2(-dot(s.v, s.u), dot(s.v, s.f)), m = Math.abs(al), c = Math.sign(al) * (m < K.stall ? m : Math.max(.08, K.stall - (m - K.stall) * 1.1)), q = V * V, L = clamp(K.lift * q * c, -K.load, K.load); s.stalled = m > K.stall && !s.slide && !s.launch; s.g = L / G;
    a = add(a, unit(cross(R, way)), L); a = add(a, way, -(K.drag * q + .03 * Math.max(0, V - 60) ** 2 + .05 * q * Math.sin(m) ** 3 + Math.abs(L) * Math.sin(m) * .15 + (i.brake ? K.brake * q : 0))); a = add(a, R, -dot(s.v, R) * Math.min(V * .07, 8)); a = add(a, gust, .12); }
  a = add(a, s.f, K.thrust * s.fire); s.v = add(s.v, a, dt); s.p = add(s.p, s.v, dt);
  for (const b of boxes) { const q = [clamp(s.p[0], b.x0, b.x1), clamp(s.p[1], b.y0, b.y1), clamp(s.p[2], b.z0, b.z1)]; let e = add(s.p, q, -1), d = len(e), n; if (d >= K.radius) continue;
    if (d > 1e-6) n = mul(e, 1 / d); else { const o = [[s.p[0] - b.x0, [-1, 0, 0]], [b.x1 - s.p[0], [1, 0, 0]], [b.y1 - s.p[1], UP], [s.p[2] - b.z0, [0, 0, -1]], [b.z1 - s.p[2], [0, 0, 1]]].sort((x, y) => x[0] - y[0])[0]; n = o[1]; d = -o[0]; }
    if (n[1] > .9) { rest(s, b.y1, dt, burn, true); continue; } s.p = add(s.p, n, K.radius - d); const k = dot(s.v, n); if (k < 0) { s.hit = Math.max(s.hit, -k); s.v = mul(add(s.v, n, -k * 1.4), .75); if (-k > 6) { s.stun = .45; s.w = add(s.w, add(mul(s.f, 4 * Math.sign(dot(n, side(s)) || 1)), cross(s.f, n), 3)); } } }
  if (s.p[1] < K.belly) rest(s, 0, dt, burn); else if (s.p[1] > K.belly + .15 && !boxes.some(b => s.p[1] - b.y1 < 1.1 && s.p[1] > b.y1 && s.p[0] > b.x0 && s.p[0] < b.x1 && s.p[2] > b.z0 && s.p[2] < b.z1)) s.slide = false;
  if (s.p[1] > 260) s.v[1] = Math.min(s.v[1], 0); return s; }
// belly on a flat surface: skid along it, or bounce off if it came in too hard
function rest(s, y, dt, burn) { const K = STRIKE, over = s.p[1] - y - K.belly; if (over > 0) return; s.p[1] = y + K.belly; const k = -s.v[1]; if (k > 0) { if (k > 1.5) s.hit = Math.max(s.hit, k); if (k > 14) { s.v = [s.v[0] * .6, k * .3, s.v[2] * .6]; s.stun = .4; s.f = unit([s.f[0], Math.max(s.f[1], .05), s.f[2]]); return; } s.v[1] = 0; }
  if (s.launch) return; s.slide = true; const l = Math.hypot(s.v[0], s.v[2]), n = Math.max(0, l - K.rub * K.gravity * dt); s.v[0] *= n / (l || 1); s.v[2] *= n / (l || 1); if (n < .5 && !burn && s.u[1] > .97) { s.landed = true; s.slide = false; s.w = [0, 0, 0]; } }
