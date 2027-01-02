// Drone flight, with no graphics in it. Metres and seconds; y is up; heading 0 looks along -z.
// It flies like a camera drone: the sticks ask for a speed, the drone leans to reach it, and letting go makes it brake and hold its place.
import { GRAVITY } from './world.js';
export const TUNE = {
  normal: { speed: 14, lean: 35, climb: 6, sink: 5 }, sport: { speed: 28, lean: 48, climb: 10, sink: 8 },
  grip: 2.0,      // how hard it chases the asked speed
  drag: .2,      // air resistance, and so how much the wind pushes
  tiltRate: 9, tiltDamp: .72, // how quickly it leans, and how much it overshoots
  yawRate: 170, wind: 3.5, gust: .6, radius: .85, clear: .5, bounce: .35, top: 220,
  fall: GRAVITY }; // how fast it drops with the power off
const G = 9.81, R = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (r, dt) => 1 - Math.exp(-r * dt), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
export const create = (x = 0, y = TUNE.clear, z = 0) => ({ x, y, z, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, roll: 0, vp: 0, vr: 0, ground: 0, yawV: 0, landed: true, power: 0, hold: null, wind: [0, 0, 0], hit: 0 });
export function windAt(x, y, z, t) { const g = 1 + TUNE.gust * (Math.sin(t * .8 + x * .02) * .6 + Math.sin(t * 1.9 + z * .03 + 1) * .4), a = .6 + .3 * Math.sin(t * .11), k = TUNE.wind * g * Math.min(1, .25 + y / 25); return [Math.sin(a) * k, Math.sin(t * 1.3 + x * .05) * .5 * g * Math.min(1, y / 10), Math.cos(a) * k]; }
// sticks: {f, r, up} from -1 to 1, look: the heading they are relative to, sport: true or false. boxes: {x0,x1,y0,y1,z0,z1}, or a function (d, from) that keeps d out of things and sets d.ground
export function step(d, s, boxes, dt, t) {
  const m = s.sport ? TUNE.sport : TUNE.normal, drag = Math.min(TUNE.drag, .55 * G * Math.tan(m.lean * R) / m.speed), /* so any speed you ask for can be reached */ w = d.wind = windAt(d.x, d.y, d.z, t); d.hit = 0;
  if (d.off) { // no power: it drops, tumbles a little, and lies where it falls
    d.power *= Math.exp(-dt * 5); d.hold = null; d.yawV *= Math.exp(-dt); const down = d.landed ? 10 : .4; d.vp -= d.vp * down * dt; d.vr -= d.vr * down * dt; if (d.landed) { d.vx = d.vy = d.vz = 0; for (const k of ['pitch', 'roll']) d[k] *= Math.exp(-dt * 10); return d; }
    d.vx -= (d.vx - w[0]) * drag * dt; d.vz -= (d.vz - w[2]) * drag * dt; d.vy = Math.min(d.vy, 0) - TUNE.fall * dt; d.vy = Math.max(d.vy, -110); d.pitch = clamp(d.pitch + d.vp * dt, -1.2, 1.2); d.roll = clamp(d.roll + d.vr * dt, -1.2, 1.2); d.yaw += d.yawV * dt;
    const from = [d.x, d.y, d.z]; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (typeof boxes === 'function') boxes(d, from);
    if (d.y <= d.ground + TUNE.clear + .01) { d.y = Math.max(d.y, d.ground + TUNE.clear); d.hit = Math.max(d.hit, -d.vy); d.vy = 0; d.vx *= .5; d.vz *= .5; d.vp *= -.4; d.vr *= -.4; if (!d.vy) d.landed = true; } return d; }
  if (d.landed) { d.power += ((s.up > 0 ? 1 : .22) - d.power) * ease(4, dt); d.vx = d.vy = d.vz = 0; for (const k of ['pitch', 'roll', 'vp', 'vr']) d[k] *= Math.exp(-dt * 10); if (s.up > 0 && d.power > .7 && !(s.air?.lack > .5)) { d.landed = false; d.vy = .5; } return d; }
  const sy = Math.sin(s.look), cy = Math.cos(s.look), l = Math.max(1, Math.hypot(s.f, s.r)), idle = Math.hypot(s.f, s.r) < .05; let tx = (-sy * s.f + cy * s.r) / l * m.speed, tz = (-cy * s.f - sy * s.r) / l * m.speed;
  const lack = s.air?.lack ?? 0; if (!idle || lack > .3 || s.air?.blind) d.hold = null; else if (!d.hold && Math.hypot(d.vx, d.vz) < 1.2) d.hold = [d.x + d.vx * .3, d.z + d.vz * .3]; if (idle && d.hold) { tx = clamp((d.hold[0] - d.x) * .9, -2, 2); tz = clamp((d.hold[1] - d.z) * .9, -2, 2); }
  if (idle && s.air?.blind) { tx = w[0] * .8; tz = w[2] * .8; } // without its camera it cannot see that it is drifting
  // the push it wants, limited by how far it may lean; it knows its own drag but not the wind's
  let ax = (tx - d.vx) * TUNE.grip + d.vx * drag, az = (tz - d.vz) * TUNE.grip + d.vz * drag; const most = G * Math.tan(m.lean * R), a = Math.hypot(ax, az); if (a > most) { ax *= most / a; az *= most / a; } if (lack) { ax *= 1 - .7 * lack; az *= 1 - .7 * lack; }
  const c = Math.cos(d.yaw), n = Math.sin(d.yaw), tip = s.air?.tip ?? [0, 0], wantP = -Math.atan((-ax * n - az * c) / G) + tip[1] * .42, wantR = -Math.atan((ax * c - az * n) / G) - tip[0] * .42, W = TUNE.tiltRate;
  d.vp += ((wantP - d.pitch) * W * W - d.vp * 2 * TUNE.tiltDamp * W) * dt; d.vr += ((wantR - d.roll) * W * W - d.vr * 2 * TUNE.tiltDamp * W) * dt; d.pitch += d.vp * dt; d.roll += d.vr * dt;
  // what the lean really gives
  const f = G * Math.tan(clamp(-d.pitch, -1.1, 1.1)), r = G * Math.tan(clamp(-d.roll, -1.1, 1.1)); d.vx += (-n * f + c * r - (d.vx - w[0]) * drag) * dt; d.vz += (-c * f - n * r - (d.vz - w[2]) * drag) * dt;
  const wantY = (s.up > 0 ? s.up * m.climb * (1 - lack) : s.up * m.sink) - (s.up > 0 ? 7.2 - s.up * 4.4 : 7.2) * lack - (s.cut ? 4 : 0), ay = clamp((wantY - d.vy) * 4, -9, d.vy < -12 ? 70 : 14); d.vy += (ay + w[1]) * dt; if (d.y > TUNE.top) d.vy = Math.min(d.vy, 0);
  const turnTo = clamp(turn(s.look - d.yaw) * 7, -TUNE.yawRate * R, TUNE.yawRate * R) * (1 - lack) + (s.air?.spin ?? 0) * 6; d.yawV += (turnTo - d.yawV) * ease(12, dt); d.yaw += d.yawV * dt;
  d.power += (clamp(.55 + ay * .03 + Math.hypot(f, r) * .025, .35, 1) - d.power) * ease(10, dt);
  const from = [d.x, d.y, d.z]; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
  if (typeof boxes === 'function') boxes(d, from); else for (const b of boxes) { const px = clamp(d.x, b.x0, b.x1), py = clamp(d.y, b.y0, b.y1), pz = clamp(d.z, b.z0, b.z1); let nx = d.x - px, ny = d.y - py, nz = d.z - pz, q = Math.hypot(nx, ny, nz); if (q >= TUNE.radius) continue;
    if (q < 1e-6) { const o = [[d.x - b.x0, -1, 0, 0], [b.x1 - d.x, 1, 0, 0], [b.y1 - d.y, 0, 1, 0], [d.z - b.z0, 0, 0, -1], [b.z1 - d.z, 0, 0, 1]].sort((i, j) => i[0] - j[0])[0]; [, nx, ny, nz] = o; q = 1; d.x += nx * (o[0] + TUNE.radius); d.y += ny * (o[0] + TUNE.radius); d.z += nz * (o[0] + TUNE.radius); }
    else { nx /= q; ny /= q; nz /= q; d.x += nx * (TUNE.radius - q); d.y += ny * (TUNE.radius - q); d.z += nz * (TUNE.radius - q); }
    const v = d.vx * nx + d.vy * ny + d.vz * nz; if (v < 0) { const k = v * (1 + TUNE.bounce); d.vx -= k * nx; d.vy -= k * ny; d.vz -= k * nz; d.hit = Math.max(d.hit, -v); d.vp += (nx * n + nz * c) * v * .35; d.vr += (nx * c - nz * n) * v * .35; d.hold = null; } }
  if (d.y < d.ground + TUNE.clear) { d.y = d.ground + TUNE.clear; const v = -d.vy; d.vy = 0; if (lack > .5) { d.vx *= .8; d.vz *= .8; } if (v > 0 && (s.up < 0 || lack > .5) && Math.hypot(d.vx, d.vz) < 3) { d.landed = true; d.hold = null; } }
  return d; }
