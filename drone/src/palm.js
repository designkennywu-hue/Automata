// The palm drone: a toy quadcopter that fits in a hand. No graphics. Metres and seconds, y up, front is -z.
// Light and quick: it leans to move, brakes and hovers when you let go, bounces off walls on its guards, and flips.
import { close, faces, under, soil, block } from './solid.js';
import { GRAVITY } from './world.js';
export const PALM = { normal: { speed: 8, lean: 34, climb: 4, sink: 3.5 }, sport: { speed: 18, lean: 56, climb: 8, sink: 7 }, grip: 3.4, drag: .25, tilt: 17, damp: .62, yaw: 6.5, radius: .17, clear: .036, bounce: .55, flip: .46, pop: 2.6, top: 220, fall: GRAVITY }; // fall: how fast it drops with the power off
const G = 9.81, R = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (r, dt) => 1 - Math.exp(-r * dt), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const createPalm = (p = [0, PALM.clear, 0], v = [0, 0, 0], yaw = 0, landed = true) => ({ p: [...p], v: [...v], yaw, w: 0, pitch: 0, roll: 0, vp: 0, vr: 0, landed, power: landed ? 0 : .6, floor: 0, hold: null, flip: 0, axis: [1, 0], hit: 0, event: '', t: 0 });
// cut the engine, or start it again. Without power it drops, tumbling a little
export function power(c, on) { c.off = !on; c.hold = null; if (!on && !c.landed) { c.vp += (Math.random() - .5) * 5; c.vr += (Math.random() - .5) * 5; c.w += (Math.random() - .5) * 4; } }
// sticks: {f, r, up, look, sport, flip: one press}
export function flyPalm(c, s, B, dt) {
  c.hit = 0; c.event = ''; c.t += dt; const m = s.sport ? PALM.sport : PALM.normal, floor = c.floor = under(B, c.p[0], c.p[2], c.p[1] + .1);
  if (c.landed) { const go = s.up > 0 && !c.off, whole = !(s.air?.lack > .5); c.power += ((go ? 1 : 0) - c.power) * ease(go ? 7 : 5, dt); c.v = [0, 0, 0]; for (const k of ['pitch', 'roll', 'vp', 'vr', 'w']) c[k] *= Math.exp(-dt * 14); if (c.p[1] > floor + PALM.clear + .03) c.landed = false; else if (go && whole && c.power > .7) { c.landed = false; c.v[1] = 1.6; c.event = 'up'; } return c; }
  if (c.off) { const was = [...c.p]; c.power *= Math.exp(-dt * 6); c.hold = null; c.flip = c.flip && c.flip + dt / PALM.flip < 1 ? c.flip + dt / PALM.flip : 0; c.v[0] -= c.v[0] * .35 * dt; c.v[2] -= c.v[2] * .35 * dt; c.v[1] = Math.max(-45, c.v[1] - PALM.fall * dt); c.pitch = clamp(c.pitch + c.vp * dt, -1.3, 1.3); c.roll = clamp(c.roll + c.vr * dt, -1.3, 1.3); c.yaw += c.w * dt; return crash(c, s, B, dt, was); }
  const sy = Math.sin(s.look), cy = Math.cos(s.look), l = Math.max(1, Math.hypot(s.f, s.r)), idle = Math.hypot(s.f, s.r) < .05, speed = Math.hypot(c.v[0], c.v[2]);
  let tx = (-sy * s.f + cy * s.r) / l * m.speed, tz = (-cy * s.f - sy * s.r) / l * m.speed;
  // let go and it holds its place, drifting a hand's width like a toy does
  const lack = s.air?.lack ?? 0; if (!idle || lack > .3 || s.air?.blind) c.hold = null; else if (!c.hold && speed < 1) c.hold = [c.p[0] + c.v[0] * .2, c.p[2] + c.v[2] * .2];
  if (idle && c.hold) { tx = clamp((c.hold[0] + Math.sin(c.t * 1.3) * .035 - c.p[0]) * 2.2, -2, 2); tz = clamp((c.hold[1] + Math.sin(c.t * .9 + 1) * .035 - c.p[2]) * 2.2, -2, 2); }
  if (idle && s.air?.blind) { tx = Math.sin(c.t * .5) * .9; tz = Math.cos(c.t * .37) * .9; } // without its camera it cannot see that it is drifting
  // a flip: a pop upward, then a full turn the way the stick points, forwards if it is still
  if (s.flip && !c.flip && !lack && c.p[1] > floor + .25) { const h = c.yaw - s.look, f = idle ? 1 : s.f / l, r = idle ? 0 : s.r / l, ff = f * Math.cos(h) - r * Math.sin(h), rr = r * Math.cos(h) + f * Math.sin(h), q = Math.hypot(ff, rr) || 1; c.axis = [-ff / q, -rr / q]; c.flip = 1e-6; c.v[1] = Math.max(c.v[1], 0) + PALM.pop; c.event = 'flip'; }
  if (c.flip) { c.flip += dt / PALM.flip; if (c.flip >= 1) { c.flip = 0; c.event = 'level'; } }
  const loose = c.flip ? .15 : 1, cap = G * Math.tan(m.lean * R); let ax = (tx - c.v[0]) * PALM.grip + c.v[0] * PALM.drag, az = (tz - c.v[2]) * PALM.grip + c.v[2] * PALM.drag; const a = Math.hypot(ax, az); if (a > cap) { ax *= cap / a; az *= cap / a; } if (lack) { ax *= 1 - .7 * lack; az *= 1 - .7 * lack; }
  const C = Math.cos(c.yaw), N = Math.sin(c.yaw), tip = s.air?.tip ?? [0, 0], wp = -Math.atan((-ax * N - az * C) / G) + tip[1] * .42, wr = -Math.atan((ax * C - az * N) / G) - tip[0] * .42, W = PALM.tilt;
  c.vp += ((wp - c.pitch) * W * W - c.vp * 2 * PALM.damp * W) * dt; c.vr += ((wr - c.roll) * W * W - c.vr * 2 * PALM.damp * W) * dt; c.pitch = clamp(c.pitch + c.vp * dt, -1.2, 1.2); c.roll = clamp(c.roll + c.vr * dt, -1.2, 1.2);
  const f = G * Math.tan(-c.pitch) * loose, r = G * Math.tan(-c.roll) * loose, was = [...c.p]; c.v[0] += (-N * f + C * r - c.v[0] * PALM.drag) * dt; c.v[2] += (-C * f - N * r - c.v[2] * PALM.drag) * dt;
  const low = c.p[1] - floor - PALM.clear, want = lack > .3 ? (s.up > 0 ? s.up * m.climb * (1 - lack) - 1.2 * lack : -3.6 * lack) : s.up > 0 ? s.up * m.climb : s.up < 0 ? s.up * (low < .5 ? Math.max(.5, m.sink * low * 1.6) / 1 : m.sink) : Math.sin(c.t * 2.1) * .03 + (low < .22 && !c.flip ? .5 : 0), ay = c.flip ? -G * .8 : clamp((want - c.v[1]) * 7, -14, c.v[1] < -6 ? 48 : 20);
  c.v[1] += ay * dt; if (c.p[1] > PALM.top) c.v[1] = Math.min(0, c.v[1]);
  c.w += (clamp(wrap(s.look - c.yaw) * 9, -PALM.yaw, PALM.yaw) * (1 - lack) + (s.air?.spin ?? 0) * 11 - c.w) * ease(16, dt); c.yaw += c.w * dt; c.power += (clamp(.55 + ay * .025 + Math.hypot(f, r) * .02 + (c.flip ? .5 : 0), .35, 1) - c.power) * ease(14, dt);
  return crash(c, s, B, dt, was); }
// move, and meet what is in the way
function crash(c, s, B, dt, was) { const C = Math.cos(c.yaw), N = Math.sin(c.yaw); for (let i = 0; i < 3; i++) c.p[i] += c.v[i] * dt;
  const b = block(B, was, c.p, c.v); if (b) { c.p = b.p; const k = c.v[0] * b.n[0] + c.v[1] * b.n[1] + c.v[2] * b.n[2]; if (k < 0) c.v = c.v.map((e, i) => e - b.n[i] * k * (1 + PALM.bounce)); c.hit = b.hit; }
  // the ring guards: round it is a flat disc, so floors and ceilings may come closer than walls
  const touch = (d, n) => { const reach = Math.abs(n[1]) > .7 ? PALM.clear : PALM.radius; if (d >= reach) return; const k = c.v[0] * n[0] + c.v[1] * n[1] + c.v[2] * n[2]; for (let i = 0; i < 3; i++) c.p[i] += n[i] * (reach - d); if (k >= 0) return; const up = n[1] > .7, e = up && -k < 1.5 ? 0 : c.off && up ? .32 : PALM.bounce; for (let i = 0; i < 3; i++) c.v[i] -= n[i] * k * (1 + e); c.hit = Math.max(c.hit, -k); c.hold = null;
    if (up && c.off) { c.v[0] *= .6; c.v[2] *= .6; c.vp *= -.5; c.vr *= -.5; if (-k < 1.5) { c.landed = true; c.v = [0, 0, 0]; c.event = 'land'; } } else if (up && (s.up < 0 || s.air?.lack > .5) && -k < 4 && Math.hypot(c.v[0], c.v[2]) < 3 && !c.flip) { c.landed = true; c.v = [0, 0, 0]; c.event = 'land'; } else if (!up) { c.vp += (n[0] * N + n[2] * C) * -k * 1.7; c.vr += (n[0] * C - n[2] * N) * k * 1.7; } };
  for (const o of close(B, c.p[0], c.p[2])) for (const [d, n] of faces(o, c.p, PALM.radius)) touch(d, n); touch(...soil(B, c.p)); return c; }
