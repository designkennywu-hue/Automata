// Keeps the drone out of the city. free(x, y, z): is there room for it here?
import { TUNE } from '../../drone/src/sim.js';
const R = .85, UP = .3, DOWN = .33, RING = [[0, 0], ...Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6) * R, Math.sin(i * Math.PI / 6) * R]), ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * R * .5, Math.sin(i * Math.PI / 3) * R * .5])];
export const EDGE = { x: 1490, z: [5565, 7290] };
export function keepOut(W) {
  const open = W.open || ((x, z) => Math.abs(x) < EDGE.x && z > EDGE.z[0] && z < EDGE.z[1]), free = (x, y, z) => open(x, z) && RING.every(([a, b]) => !W.solid(x + a, z + b, y - DOWN, y + UP));
  const under = (x, y, z) => { let g = -999; for (const [a, b] of RING) g = Math.max(g, W.floor(x + a, z + b, y - DOWN, .001)); return g; };
  const shut = (d, a, b, c) => !free(d.x + a, d.y + b, d.z + c) && (free(d.x, d.y, d.z) || !open(d.x + a, d.z + c)); // already inside something: let it out
  const hull = (d, [x, y, z]) => { const dx = d.x - x, dy = d.y - y, dz = d.z - z, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) / .15)), knock = (k, v) => { d.hit = Math.max(d.hit, Math.abs(d[k])); d[k] *= -TUNE.bounce; d.hold = null; const c = Math.cos(d.yaw), s = Math.sin(d.yaw), nx = k === 'vx' ? -Math.sign(v) : 0, nz = k === 'vz' ? -Math.sign(v) : 0; d.vp -= (nx * s + nz * c) * Math.abs(v) * .35; d.vr -= (nx * c - nz * s) * Math.abs(v) * .35; }; let mx = dx / n, mz = dz / n, my = dy / n; d.x = x; d.y = y; d.z = z;
    for (let i = 0; i < n; i++) { if (mx && shut(d, mx, 0, 0)) { knock('vx', d.vx); mx = 0; } d.x += mx; if (mz && shut(d, 0, 0, mz)) { knock('vz', d.vz); mz = 0; } d.z += mz; if (my && shut(d, 0, my, 0)) { if (my > 0) d.vy = Math.min(d.vy, 0); my = 0; } d.y += my; }
    d.ground = under(d.x, d.y, d.z); if (d.ground + TUNE.clear > d.y && !free(d.x, d.ground + TUNE.clear, d.z)) d.ground = d.y - TUNE.clear; };
  hull.free = free; hull.under = under; return hull; }
