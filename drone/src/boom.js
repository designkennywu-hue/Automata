// The camera behind a vehicle: a ball is pushed back from it and stops where it would touch something, so the picture never cuts into a wall.
// Thin things (poles, tree trunks, railings) do not stop it: it would jump every time one passed by.
import { close, nearest, soil } from './solid.js';
const UP = [0, 1, 0], on = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const FLOOR = .14; // a floor may come this near: the camera often glides low over it
// the nearest solid thing to p within most, as [distance, way out, thing]
function touch(B, p, most, skip) { let m = most, n = UP, hit = null; for (const b of close(B, p[0], p[2])) { if (b.gone || b.cliff || skip?.has(b)) continue;
    const x = Math.max(b.x0 - p[0], p[0] - b.x1, 0), y = Math.max(b.y0 - p[1], p[1] - b.y1, 0), z = Math.max(b.z0 - p[2], p[2] - b.z1, 0); if (x * x + y * y + z * z >= Math.max(m, 0) ** 2 && (x || y || z)) continue; const [d, e] = nearest(b, p); if (d < m) { m = d; n = e; hit = b; } } return [m, n, hit]; }
// does the thing touched at c end a little way to both sides, with nothing just behind it?
function thin(B, c, n, b, skip) { const w = Math.max(b.x1 - b.x0, b.z1 - b.z0), pole = w < .7 || w < 1.1 && b.y1 - b.y0 > 2 * w, but = pole ? new Set(skip).add(b) : skip, free = (d, k, r) => touch(B, on(c, d, k), r, but)[0] >= r;
  if (!free(n, -.7, .25) || !free(n, -1.1, .25)) return false; const a = unit(cross(n, Math.abs(n[1]) < .9 ? UP : [1, 0, 0])), e = cross(n, a), sides = d => free(d, .8, .45) && free(d, -.8, .45); if (!sides(a) && !sides(e)) return false; if (pole) skip.add(b); return true; }
const buried = (B, p) => B.land ? p[1] < B.land(p[0], p[2]) : p[1] < 0;
// how far a ball of radius r gets from o along d
function sweep(B, o, d, far, r) { const skip = new Set(), ground = !buried(B, o), low = Math.min(r, FLOOR), least = Math.max(r, far / 64);
  // room left at a point: 0 or less is a touch
  const room = t => { const p = on(o, d, t); if (ground) { if (buried(B, p)) return [-1]; const g = soil(B, p)[0]; if (g < low) return [g - low]; } for (let i = 0; i < 12; i++) { const [m, n, b] = touch(B, p, 1.6, skip), k = m - (n[1] > .7 ? low : r); if (!b || k >= 0) return [k]; if (!thin(B, on(p, n, -m), n, b, skip)) return [k]; if (!skip.has(b)) return [0, true]; } return [0, true]; };
  let was = 0, t = 0; for (;;) { const [k] = room(t); if (k < 0) { if (!t) return 0; let hi = t; for (let i = 0; i < 6; i++) { const q = (was + hi) / 2; room(q)[0] < 0 ? hi = q : was = q; } return was; } if (t >= far) return far; was = t; t = Math.min(far, t + Math.max(least, k)); } }
// how much room there is round a point, up to most
export const clearance = (B, p, most) => { const d = Math.min(most, touch(B, p, most)[0]); return buried(B, p) ? d : Math.min(d, soil(B, p)[0]); };
// body: the vehicle's middle. pivot: the point above it the camera turns round, itself kept out of ceilings and walls. d: the way back, far: how far back it wants to be, r: the ball
export function boom(B, body, pivot, d, far, r) { const v = pivot.map((e, i) => e - body[i]), l = Math.hypot(...v), c = clearance(B, body, r); let p = pivot; if (l > 1e-3 && c > .04) { const u = v.map(e => e / l); p = on(body, u, sweep(B, body, u, l, Math.max(.04, Math.min(.2, c * .8)))); }
  return { p, t: sweep(B, p, d, far, Math.max(.05, Math.min(r, clearance(B, p, r) * .9))) }; }
