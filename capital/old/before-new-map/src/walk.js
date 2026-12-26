// Moving on foot. The same rules drive the person on screen and the route checker, so a route that passes the check can be walked.
import { holds } from './fabric.js'; import { TRENCH } from './district.js';
export const BODY = { radius: .35, height: 1.8, step: .45, walk: 5, run: 9, jump: 5.2, gravity: 14, reach: 1.0 };
export const FLAT = new Set(['box', 'cyl', 'gable', 'taper', 'rake', 'cone', 'dome', 'hull', 'flare', 'disc', 'ring', 'frust', 'splay', 'octa', 'car', 'coach']), C = 12;
export function footing(world) {
  const grid = new Map(), put = (x0, x1, z0, z1, s) => { for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const k = i * 100003 + j; grid.has(k) ? grid.get(k).push(s) : grid.set(k, [s]); } };
  for (const [m, x, y, z, a, w, h, d] of world.solids) { if (m !== 'stair' && !FLAT.has(m)) continue; const k = m === 'cone' ? .25 : m === 'cyl' || m === 'dome' || m === 'octa' ? .9 : 1, hw = w * k / 2, hd = d * k / 2; if ((hw < .16 && hd < .16 && h > 2.5) || h < .02 || m === 'ring' || m === 'disc') continue; const c = Math.cos(a), s = Math.sin(a), ex = Math.abs(hw * c) + Math.abs(hd * s) + .5, ez = Math.abs(hw * s) + Math.abs(hd * c) + .5; put(x - ex, x + ex, z - ez, z + ez, { x, y, z, c, s, hw, hd, h, ramp: m === 'stair' }); }
  for (const { poly, y0, y1 } of [...world.plan.streets, ...world.plan.kerbs]) { const xs = poly.map(p => p[0]), zs = poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); if (poly.length < 3 || x1 < -1500 || x0 > 1500 || z1 < 5560 || z0 > 7300) continue; put(Math.max(x0, -1520), Math.min(x1, 1520), Math.max(z0, 5540), Math.min(z1, 7320), { poly, y: y0, h: y1 - y0 }); }
  const plate = (x, z) => z < 5600 && z > 3000 ? (Math.abs(x) < 33 ? 1 : -320) : Math.abs(z - TRENCH.z) < TRENCH.half && Math.abs(x) < TRENCH.x ? TRENCH.y : 0;
  // every solid thing at a point, as [bottom, top]
  function column(x, z, f) { f(-999, plate(x, z)); for (const q of grid.get(Math.floor(x / C) * 100003 + Math.floor(z / C)) || []) { if (q.poly) { if (holds(q.poly, x, z)) f(q.y, q.y + q.h); continue; } const dx = x - q.x, dz = z - q.z, u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c; if (Math.abs(u) <= q.hw && Math.abs(v) <= q.hd) f(q.y, q.y + (q.ramp ? q.h * Math.min(1, (u + q.hw) / (2 * q.hw) + .012) : q.h)); } }
  const floor = (x, z, y, up = BODY.step) => { let best = -999; column(x, z, (a, b) => { if (b <= y + up && b > best) best = b; }); return best; };
  const blocked = (x, z, y) => { let hit = false; column(x, z, (a, b) => { if (b > y + BODY.step + .01 && a < y + BODY.height) hit = true; }); return hit; };
  const RING = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * BODY.radius, Math.sin(i * Math.PI / 4) * BODY.radius]);
  const fits = (x, z, y) => !blocked(x, z, y) && RING.every(([a, b]) => !blocked(x + a, z + b, y));
  const solid = (x, z, y0, y1) => { let hit = false; column(x, z, (a, b) => { if (b > y0 && a < y1) hit = true; }); return hit; };
  return { floor, blocked, fits, solid, plate };
}
// One step of time for a body: {x, y, z, vy}. (mx, mz) is the direction asked for.
export function stride(W, p, mx, mz, speed, dt, jump) { const l = Math.hypot(mx, mz), grounded = p.y - W.floor(p.x, p.z, p.y) < .06; if (grounded && jump) p.vy = BODY.jump; const n = Math.max(1, Math.ceil(speed * dt / .15));
  if (l > .01) for (let i = 0; i < n; i++) { const dx = mx / l * speed * dt / n, dz = mz / l * speed * dt / n; for (const [a, b] of [[dx, dz], [dx, 0], [0, dz]]) { const f = grounded && p.vy <= 0 ? Math.max(W.floor(p.x + a, p.z + b, p.y), p.y - 1.2) : p.y; if (W.fits(p.x + a, p.z + b, Math.max(f, p.vy > 0 ? p.y : f))) { p.x += a; p.z += b; if (grounded && p.vy <= 0 && f > p.y - .5) p.y = Math.max(f, W.floor(p.x, p.z, p.y)); break; } } }
  const g = W.floor(p.x, p.z, p.y); if (p.y > g + .02 || p.vy > 0) { p.vy -= BODY.gravity * dt; p.y += p.vy * dt; if (p.y <= g) { p.y = g; p.vy = 0; } } else { p.y = g; p.vy = 0; } return p; }
