// The taxi's movement and its fares, with no graphics in it. Heavy and soft on its springs, steered by all four wheels: the back pair turns against the
// front when slow, for very tight corners, and with it when fast, to stay steady. It drives itself; you are the one telling it where to go.
import { beginRide, finishRide } from './suspension.js'; import { nose, beam, flat } from './dash.js'; import { under, close, bar } from './solid.js';
import { GRAVITY, pull, effort, share } from './world.js';
export const TAXI = { speed: 20, fast: 36, reverse: 8, push: 9.5, fastPush: 14, brake: 22, grip: 16, lock: .46, ride: .62, step: .34, wheel: .53, mass: 1500, tall: 1.25, near: 3.4 };
export const AXLE = [[-.92, -1.42], [.92, -1.42], [-.92, 1.42], [.92, 1.42]], DOOR = [1.45, -.20], SEAT = [.40, .80, .02];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (r, dt) => 1 - Math.exp(-r * dt), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a + (b - a) * k;
export const onTaxi = (c, [x, y, z]) => { const [X, Z] = flat(c, x, z); return [X, c.p[1] - TAXI.ride + y, Z]; }; // y counts from the floor
const local = (c, p) => { const x = p[0] - c.p[0], z = p[2] - c.p[2], C = Math.cos(c.yaw), S = Math.sin(c.yaw); return [x * C - z * S, x * S + z * C]; };
export const createTaxi = (p = [0, TAXI.ride, 0], v = [0, 0, 0], yaw = 0) => { const c = { p: [...p], v: [...v], yaw, w: 0, u: 0, s: 0, stick: 0, steer: [0, 0], pitch: 0, roll: 0, pv: 0, rv: 0, grip: false, floor: p[1] - TAXI.ride, rush: 0, brake: 0, slip: 0, bump: 0, hit: 0, lid: 0, open: false, home: [p[0], p[1] - TAXI.ride, p[2]], stage: 'call', stop: null, who: null, left: null, stars: 5, far: 0, clock: 0, fare: 0, money: 0, done: 0, event: '', legs: null };
  c.legs = AXLE.map(([x, z]) => { const [X, Z] = flat(c, x, z); return { foot: [X, p[1] - TAXI.ride, Z], spin: 0, slip: 0 }; }); return c; };

// ---- fares
const level = (boxes, x, y, z, R) => ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => Math.abs(under(boxes, x + a * R, z + b * R, y + .5) - y) > .12) && !close(boxes, x, z).some(b => bar(b, x, z, R, y + .15, y + 2));
export function nextStop(c, boxes, rnd = Math.random) { const y0 = c.home[1]; for (let i = 0; i < 200; i++) { const a = rnd() * 6.283, r = 25 + rnd() * (i < 100 ? 60 : 15), x = c.home[0] + Math.sin(a) * r, z = c.home[2] + Math.cos(a) * r, y = under(boxes, x, z, y0 + .6); if (Math.abs(y - y0) > .5 || Math.hypot(x - c.p[0], z - c.p[2]) < 25 || !level(boxes, x, y, z, 3)) continue; return c.stop = [x, y, z]; } return c.stop = [...c.home]; }
function call(c, boxes, rnd) { const s = nextStop(c, boxes, rnd), a = rnd() * 6.283; c.stage = 'call'; c.who = { p: [s[0] + Math.sin(a) * 2.2, s[1], s[2] + Math.cos(a) * 2.2], yaw: a, mode: 'wait', t: 0, walk: 0, go: 0, look: Math.floor(rnd() * 5) }; }
const stroll = (o, x, z, v, dt) => { const a = x - o.p[0], b = z - o.p[2], l = Math.hypot(a, b), k = Math.min(l, v * dt); if (l > 1e-4) { o.p[0] += a / l * k; o.p[2] += b / l * k; o.yaw += wrap(Math.atan2(-a, -b) - o.yaw) * ease(12, dt); } o.walk += k; o.go = 1; return l - k; };
const isAt = c => c.stop && c.grip && Math.abs(c.u) < .6 && Math.hypot(c.stop[0] - c.p[0], c.stop[2] - c.p[2]) < TAXI.near && Math.abs(c.p[1] - TAXI.ride - c.stop[1]) < 1;
function fares(c, boxes, dt, rnd) {
  if (!c.stop) call(c, boxes, rnd); const o = c.who, g = c.left; o.go = 0; c.clock += dt;
  if (g) { g.t += dt; g.go = 0; if (g.t > .3 && g.t < 5) { const x = g.p[0] - Math.sin(g.away) * 2, z = g.p[2] - Math.cos(g.away) * 2; if (level(boxes, x, g.p[1], z, .4)) stroll(g, x, z, 1.5, dt); } if (g.t > 5.5) c.left = null; }
  if (c.stage === 'call') { const [x, z] = local(c, o.p), e = [x - clamp(x, -1.15, 1.15), z - clamp(z, -2.1, 2.2)], l = Math.hypot(...e); // whoever waits steps back from a car that comes too close, and turns to watch it
    o.yaw += wrap(Math.atan2(o.p[0] - c.p[0], o.p[2] - c.p[2]) - o.yaw) * ease(5, dt); if (l < .45) { const s = x < 0 ? -1 : 1, [X, Z] = flat(c, s * 1.65, z), q = Math.hypot(X - o.p[0], Z - o.p[2]), k = Math.min(1, (4 + Math.abs(c.u) * 1.5) * dt / (q || 1)); o.p[0] += (X - o.p[0]) * k; o.p[2] += (Z - o.p[2]) * k; o.walk += q * k; o.go = 1; }
    if (isAt(c) && !c.topless) { c.stage = 'board'; c.clock = 0; c.event = 'open'; } }
  else if (c.stage === 'board') {
    if (o.mode === 'wait' && c.lid > .35) { const [x, z] = local(c, o.p), s = x < 0 ? -1 : 1, clear = Math.abs(x) > 1.35, [X, Z] = flat(c, s * DOOR[0], clear ? DOOR[1] : z); if (stroll(o, X, Z, 3.4, dt) < .05 && clear || c.clock > 6) { o.mode = 'in'; o.t = 0; o.side = s; } }
    else if (o.mode === 'in') { o.t = Math.min(1, o.t + dt / .6); if (o.t === 1) { o.mode = 'sit'; c.event = 'load'; } }
    else if (o.mode === 'sit' && c.lid < .06) { const was = [...c.p]; c.stage = 'ride'; c.clock = 0; c.stars = 5; nextStop(c, boxes, rnd); c.far = Math.hypot(c.stop[0] - was[0], c.stop[2] - was[2]); c.event = 'shut'; } }
  else if (c.stage === 'ride') { if (c.bump > 1.2) c.stars = Math.max(1, c.stars - .2 - c.bump * .05); if (c.hit > 5) c.stars = Math.max(1, c.stars - c.hit * .04); c.stars = Math.max(1, c.stars - Math.max(0, c.slip - .4) * .25 * dt);
    if (isAt(c)) { const good = c.stars / 5, quick = c.clock < 4 + c.far / 9; c.fare = Math.round(4 + c.far * .18 + (good > .7 ? 6 * good : 0) + (quick ? 5 : 0)); c.quick = quick; c.stage = 'leave'; c.clock = 0; c.event = 'open'; } }
  else if (c.stage === 'leave') {
    if (o.mode === 'sit' && c.lid > .6) { const free = s => { const [X, Z] = flat(c, s * 1.6, DOOR[1]); return level(boxes, X, c.floor, Z, .35); }; o.side = free(1) || !free(-1) ? 1 : -1; o.mode = 'out'; o.t = 1; }
    else if (o.mode === 'out') { o.t = Math.max(0, o.t - dt / .6); if (!o.t) { c.money += c.fare; c.done++; c.event = 'paid'; o.mode = 'gone'; const [X, Z] = flat(c, o.side * DOOR[0], DOOR[1]); c.left = { p: [X, under(boxes, X, Z, c.floor + .5), Z], yaw: c.yaw - o.side * Math.PI / 2, away: c.yaw - o.side * Math.PI / 2, mode: 'wait', t: 0, walk: 0, go: 0, look: o.look }; } }
    else if (o.mode === 'gone' && c.lid < .06) { call(c, boxes, rnd); c.clock = 0; c.event = 'shut'; } }
  const wide = c.stage === 'board' && o.mode !== 'sit' || c.stage === 'leave' && o.mode !== 'gone' || c.open && Math.abs(c.u) < 2; if (!wide && Math.abs(c.u) >= 2) c.open = false; c.lid += clamp((wide ? 1 : 0) - c.lid, -dt / .55, dt / .5);
}

// ---- driving. sticks: {f, r, sport: faster, slide: handbrake, lid: one press}
export function driveTaxi(c, s, boxes, props, dt, rnd = Math.random) {
  const P = TAXI, n = nose(c), b = beam(c), held = c.stage === 'board' || c.stage === 'leave', f = held ? 0 : clamp(s.f, -1, 1), ask = clamp(s.r, -1, 1), fast = !!s.sport && f > .1; c.hit = c.bump = 0; c.event = ''; if (s.lid) c.open = !c.open;
  let u = c.v[0] * n[0] + c.v[2] * n[2], z = c.v[0] * b[0] + c.v[2] * b[2]; const was = u, V = Math.abs(u); c.rush += ((fast ? 1 : 0) - c.rush) * ease(5, dt);
  // the ground under each wheel, and soft springs
  const road = beginRide(c, boxes, AXLE, P.ride, P.step), low = c.p[1] - P.ride + P.step, G = road?.ground ?? AXLE.map(([x, q]) => { const [X, Z] = flat(c, x, q); return under(boxes, X, Z, low); }), mid = road?.center ?? under(boxes, c.p[0], c.p[2], low), base = c.floor = road?.center ?? Math.max(mid - .12, (G[0] + G[1] + G[2] + G[3]) / 4), gap = c.p[1] - base - P.ride;
  if (c.grip && gap > .20) c.grip = false; else if (!c.grip && gap < .06 && c.v[1] <= .5) { c.grip = true; c.hit = Math.max(0, -c.v[1]); c.pv -= c.hit * .05; }
  c.v[1] += (c.grip ? clamp(-190 * gap - 17 * c.v[1], -GRAVITY, 130) : -GRAVITY) * dt; c.brake = 0; let lat = 0;
  // the wheel is wound on over a moment, and gives less lock at speed
  c.stick += clamp(ask - c.stick, -dt, dt) * (ask * c.stick <= 0 || Math.abs(ask) < Math.abs(c.stick) ? 7 : 4.5); const lock = P.lock * c.stick / (1 + (V / 13) ** 1.6), back = mix(-.85, .25, clamp((V - 5) / 14, 0, 1)); c.steer[0] = lock; c.steer[1] = lock * back;
  if (c.grip) {
    const grade = road ? road.pitch : 0, top = (f < 0 ? P.reverse : fast ? P.fast : P.speed) * effort(grade * Math.sign(f)); if (f || V > .6) u -= pull(grade, dt);
    if (f && u * f < -.4) { u += Math.sign(f) * Math.min(Math.abs(u), P.brake * Math.abs(f) * dt); c.brake = 1; } else if (f) { const aim = f * top, up = Math.abs(aim) > Math.abs(u); u += clamp(aim - u, -(up ? (fast ? P.fastPush : P.push) : 7) * dt, (up ? (fast ? P.fastPush : P.push) : 7) * dt); } else { u -= Math.sign(u) * Math.min(Math.abs(u), (held ? 14 : 4 + V * .12) * dt); if (held) c.brake = 1; } if (s.slide) { u -= Math.sign(u) * Math.min(Math.abs(u), 7 * dt); c.brake = 1; }
    const loose = s.slide && V > 5, turn = -u * (Math.tan(c.steer[0]) - Math.tan(c.steer[1])) / 2.84 * (loose ? 1.7 : 1), most = P.grip * (loose ? 1.5 : 1) / Math.max(V, 1); c.w += (clamp(turn, -most, most) - c.w) * ease(loose ? 5 : 9, dt); lat = u * c.w;
    // turning swings the nose first; the tyres then drag the rest of it round
    const yaw = c.w * dt, drag = Math.exp(-dt * (loose ? 1.3 : V > 14 ? 7 : 11)), C = Math.cos(yaw), S = Math.sin(yaw), u2 = u * C - z * S; z = (z * C + u * S) * drag; u = u2 + Math.sign(u) * Math.abs(z) * (1 - drag) * .25; }
  else c.w *= Math.exp(-dt * .6);
  c.yaw = wrap(c.yaw + c.w * dt); const N = nose(c), B = beam(c); if (c.grip) { c.v[0] = N[0] * u + B[0] * z; c.v[2] = N[2] * u + B[2] * z; } c.slip += ((c.grip ? clamp((Math.abs(z) - 1.5) / 5, 0, 1) : 0) - c.slip) * ease(12, dt);
  // the body leans back, dives and rolls more than a sports car does
  const slope = c.grip ? Math.atan2((G[0] + G[1] - G[2] - G[3]) / 2, 2.84) : clamp(c.v[1] * .015, -.25, .18), bank = c.grip ? Math.atan2((G[1] + G[3] - G[0] - G[2]) / 2, 1.84) : 0, a = c.grip ? (u - was) / dt : 0; c.pv += ((slope + clamp(a * .0042, -.085, .055) - c.pitch) * 95 - c.pv * 9.5) * dt; c.rv += ((bank + clamp(lat * .0052, -.085, .085) - c.roll) * 95 - c.rv * 9.5) * dt; c.pitch = clamp(c.pitch + c.pv * dt, -.6, .6); c.roll = clamp(c.roll + c.rv * dt, -.6, .6);
  for (let i = 0; i < 3; i++) c.p[i] += c.v[i] * dt; if (c.p[1] < base + P.ride - .22) { c.p[1] = base + P.ride - .22; c.v[1] = Math.max(0, c.v[1]); } if (boxes.top !== undefined && c.p[1] > boxes.top - 1.4) { c.p[1] = boxes.top - 1.4; c.v[1] = Math.min(0, c.v[1]); }
  const next = finishRide(c, boxes, road, AXLE, P.ride, P.step, dt);
  // walls, then loose things
  for (const [q, R] of [[-.95, 1.05], [0, 1.05], [.98, 1.05]]) for (const o of close(boxes, ...flat(c, 0, q))) { if (o.ramp && c.onGrade) continue; const [X, Z] = flat(c, 0, q), h = bar(o, X, Z, R, c.p[1] - P.ride + (c.grip ? P.step : .1), c.p[1] + P.tall); if (!h) continue; const m = h.n, k = c.v[0] * m[0] + c.v[2] * m[2], deep = Math.min(h.deep, .15); c.p[0] += m[0] * deep; c.p[2] += m[2] * deep; if (k < 0) { c.bump = Math.max(c.bump, -k); const e = k < -2 ? 1.18 : 1; c.v[0] -= m[0] * k * e; c.v[2] -= m[2] * k * e; const y = nose(c), arm = -q * (y[2] * m[0] - y[0] * m[2]); c.w = clamp(c.w - arm * k * .10, -2.5, 2.5); if (k < -3) c.pv += k * .03 * Math.sign(-q); } }
  for (const o of props) { if (o.held) continue; const [x, q] = local(c, o.p), X = x - clamp(x, -.75, .75), Q = q - clamp(q, -1.6, 1.7), l = Math.hypot(X, Q), R = .32 + o.r; if (l > R || o.p[1] - o.r > c.p[1] + P.tall) continue; const lx = l < 1e-4 ? 0 : X / l, lz = l < 1e-4 ? -1 : Q / l, C = Math.cos(c.yaw), S = Math.sin(c.yaw), m = [lx * C + lz * S, lz * C - lx * S], k = (c.v[0] - o.v[0]) * m[0] + (c.v[2] - o.v[2]) * m[1]; if (k > .2) { const [d, e] = share(k, P.mass, o.m, .15); c.v[0] -= m[0] * d; c.v[2] -= m[1] * d; o.v[0] += m[0] * e; o.v[2] += m[1] * e; o.v[1] += Math.min(3, e * .15); c.bump = Math.max(c.bump, d * 2); } else { const d = Math.min(R - l, 2 * dt); o.p[0] += m[0] * d; o.p[2] += m[1] * d; } o.rest = 0; }
  const N2 = nose(c), B2 = beam(c); c.u = c.v[0] * N2[0] + c.v[2] * N2[2]; c.s = c.v[0] * B2[0] + c.v[2] * B2[2];
  c.legs.forEach((L, i) => { const [x, q] = AXLE[i], [X, Z] = flat(c, x, q), goal = Math.max(next ? next.ground[i] : under(boxes, X, Z, c.p[1] - P.ride + P.step), c.p[1] - P.ride - .20), y = L.foot[1]; L.foot = [X, next ? goal : y + clamp(goal - y, -9 * dt, (5 + Math.abs(c.u) * .6) * dt), Z]; if (!(s.slide && i > 1)) L.spin = (L.spin + (c.u - x * c.w) / P.wheel * dt) % (Math.PI * 2); L.slip = c.grip ? Math.max(0, Math.abs(c.s) - 1.2) * 1.4 + (s.slide && i > 1 ? Math.abs(c.u) * .5 : 0) : 0; });
  fares(c, boxes, dt, rnd); return c; }
