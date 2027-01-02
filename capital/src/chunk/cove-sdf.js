// A small sculpting tool: solids are described by their distance to any point, melted together or carved out of each other, then skinned.
// It gives the cove its worn, poured, rounded concrete, and its boats, boulders and people their soft bodies.
import { VERT, INDEX, MESH } from '../meshes.js';
import { clamp, lerp, smooth, noise3 } from './cove-math.js'; export { clamp, lerp, smooth, noise3 };
const { min, max, abs, hypot, sqrt, floor, ceil, sin, cos } = Math;
export const melt = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; }, carve = (a, b, k) => -melt(-a, b, k);
// ---- solids. Each is { f(x, y, z), lo, hi }: its distance, and the box it sits in
const wrap = (f, lo, hi) => ({ f, lo, hi });
export const ball = (x, y, z, r, s = [1, 1, 1]) => wrap((a, b, c) => { const p = (a - x) / s[0], q = (b - y) / s[1], t = (c - z) / s[2]; return (hypot(p, q, t) - r) * min(...s); }, [x - r * s[0], y - r * s[1], z - r * s[2]], [x + r * s[0], y + r * s[1], z + r * s[2]]);
// a rod from a to b, ra thick at one end and rb at the other
export const rod = (a, b, ra, rb = ra) => { const d = b.map((v, i) => v - a[i]), L = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1, r = max(ra, rb); return wrap((x, y, z) => { const p = x - a[0], q = y - a[1], s = z - a[2], t = clamp((p * d[0] + q * d[1] + s * d[2]) / L); return hypot(p - d[0] * t, q - d[1] * t, s - d[2] * t) - (ra + (rb - ra) * t); }, a.map((v, i) => min(v, b[i]) - r), a.map((v, i) => max(v, b[i]) + r)); };
// a block with rounded edges, turned about the upright by t. w, h, d are full sizes; y is its foot. grow widens it towards the foot
export const slab = (x, y, z, w, h, d, r = .2, t = 0, grow = 0) => { const c = cos(t), s = sin(t), R = hypot(w, d) / 2 + abs(grow); return wrap((a, b, e) => { const p = a - x, q = e - z, k = grow * (1 - clamp((b - y) / h)) ** 2, u = abs(p * c - q * s) - w / 2 - k + r, v = abs(p * s + q * c) - d / 2 - k + r, m = abs(b - y - h / 2) - h / 2 + r; return hypot(max(u, 0), max(v, 0), max(m, 0)) + min(max(u, v, m), 0) - r; }, [x - R, y, z - R], [x + R, y + h, z + R]); };
// an upright opening with a round or softened head, cut through along its depth. Turned like a slab
export const mouth = (x, y, z, w, h, d, t = 0, round = w / 2) => { const c = cos(t), s = sin(t), R = hypot(w, d) / 2, r = min(round, w / 2, h); return wrap((a, b, e) => { const p = a - x, q = e - z, u = abs(p * c - q * s), v = abs(p * s + q * c) - d / 2, m = b - y, i = u - w / 2 + r, j = m - h + r, g = max(i > 0 && j > 0 ? hypot(i, j) - r : max(i, j) - r, -m); return hypot(max(g, 0), max(v, 0)) + min(max(g, v), 0); }, [x - R, y, z - R], [x + R, y + h, z + R]); };
// a flat ring lying level
export const hoop = (x, y, z, R, w, h, r = .3) => wrap((a, b, c) => { const p = abs(hypot(a - x, c - z) - R) - w / 2 + r, q = abs(b - y) - h / 2 + r; return hypot(max(p, 0), max(q, 0)) + min(max(p, q), 0) - r; }, [x - R - w, y - h / 2, z - R - w], [x + R + w, y + h / 2, z + R + w]);
export const drum = (x, y, z, R, h, r = .2, R2 = R) => wrap((a, b, c) => { const t = clamp((b - y) / h), p = hypot(a - x, c - z) - lerp(R, R2, t) + r, q = abs(b - y - h / 2) - h / 2 + r; return hypot(max(p, 0), max(q, 0)) + min(max(p, q), 0) - r; }, [x - max(R, R2), y, z - max(R, R2)], [x + max(R, R2), y + h, z + max(R, R2)]);
// ---- the skin. base is a distance everywhere (or null); ops are [solid, 'add' | 'cut', softness]. rough(x, y, z, d) moves the finished surface.
// out(p, n) may change a finished point; tag(p, n) gives the length its direction is sent with, which is how the shader learns what it is made of.
export function sculpt(name, { cell, lo, hi, base, ops = [], rough, tag, place = p => p, turn = n => n }) {
  const B = 8, S = cell * B, nb = lo.map((v, i) => ceil((hi[i] - v) / S)), n = nb.map(v => v * B + 1), seen = new Map(), verts = new Map(), first = INDEX.length, top = VERT.length / 6; let made = 0;
  const run = (L, x, y, z) => { let d = base ? base(x, y, z) : 1e3; for (const [s, how, k] of L) { const e = s.f(x, y, z); d = how === 'add' ? k ? melt(d, e, k) : min(d, e) : k ? carve(d, e, k) : max(d, -e); } return d; };
  const full = (L, x, y, z) => { const d = run(L, x, y, z); return rough && abs(d) < 3.2 ? d + rough(x, y, z, d) : d; };
  const key = (i, j, k) => (k * n[1] + j) * n[0] + i, W = B + 1, F = new Float32Array(W * W * W), O = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const blocks = []; for (let c = 0; c < nb[2]; c++) for (let b = 0; b < nb[1]; b++) for (let a = 0; a < nb[0]; a++) {
    const o = [lo[0] + a * S, lo[1] + b * S, lo[2] + c * S], L = ops.filter(([s, , k]) => { const m = (k || 0) + cell * 2 + 1.2; return s.lo[0] - m < o[0] + S && s.hi[0] + m > o[0] && s.lo[1] - m < o[1] + S && s.hi[1] + m > o[1] && s.lo[2] - m < o[2] + S && s.hi[2] + m > o[2]; });
    if (!base && !L.length) continue; if (abs(run(L, o[0] + S / 2, o[1] + S / 2, o[2] + S / 2)) > S * .87 * 1.35 + (rough ? 2.2 : 0)) continue; blocks.push([a, b, c, o, L]);
  }
  const cells = [];
  for (const [a, b, c, o, L] of blocks) {
    let neg = 0; for (let k = 0, q = 0; k < W; k++) for (let j = 0; j < W; j++) for (let i = 0; i < W; i++, q++) { const d = full(L, o[0] + i * cell, o[1] + j * cell, o[2] + k * cell); F[q] = d; if (d < 0) neg++; } if (!neg || neg === W * W * W) continue;
    const e = cell * .25, slope = (x, y, z) => { const g = [full(L, x + e, y, z) - full(L, x - e, y, z), full(L, x, y + e, z) - full(L, x, y - e, z), full(L, x, y, z + e) - full(L, x, y, z - e)], l = hypot(...g) || 1; return g.map(v => v / l); };
    for (let k = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) { const q = (k * W + j) * W + i, C = [F[q], F[q + 1], F[q + W], F[q + W + 1], F[q + W * W], F[q + W * W + 1], F[q + W * W + W], F[q + W * W + W + 1]]; let m = 0; for (let t = 0; t < 8; t++) if (C[t] < 0) m |= 1 << t; if (!m || m === 255) continue;
      let s = [0, 0, 0], w = 0; for (let t = 0; t < 8; t++) for (let r = 0; r < 3; r++) if (!(t >> r & 1)) { const u = t | 1 << r; if ((C[t] < 0) !== (C[u] < 0)) { const g = C[t] / (C[t] - C[u]); for (let h = 0; h < 3; h++) s[h] += (t >> h & 1) + (h === r ? g : 0); w++; } }
      let p = s.map((v, h) => o[h] + ([i, j, k][h] + v / w) * cell); const N0 = slope(...p), d = full(L, ...p); p = p.map((v, h) => v - N0[h] * clamp(d, -cell * .4, cell * .4)); const N = slope(...p), g = tag ? tag(p, N) : 1, P = place(p), T = turn(N), id = key(a * B + i, b * B + j, c * B + k); verts.set(id, VERT.length / 6); VERT.push(P[0], P[1], P[2], T[0] * g, T[1] * g, T[2] * g); made++; cells.push([a * B + i, b * B + j, c * B + k, m, id]); }
  }
  // each grid edge that crosses the surface joins the four cells round it
  const flip = (() => { const t = [turn([1, 0, 0]), turn([0, 1, 0]), turn([0, 0, 1])]; return t[0][0] * (t[1][1] * t[2][2] - t[1][2] * t[2][1]) - t[0][1] * (t[1][0] * t[2][2] - t[1][2] * t[2][0]) + t[0][2] * (t[1][0] * t[2][1] - t[1][1] * t[2][0]) < 0; })();
  for (const [i, j, k, m] of cells) { const c0 = m & 1; for (let r = 0; r < 3; r++) if (c0 !== (m >> (1 << r) & 1)) { const [u, v] = [[1, 2], [2, 0], [0, 1]][r], at = (x, y) => { const q = [i, j, k]; q[u] -= x; q[v] -= y; return q[u] < 0 || q[v] < 0 ? undefined : verts.get(key(...q)); }, A = at(1, 1), D = at(0, 1), C = at(0, 0), E = at(1, 0); if (A === undefined || D === undefined || C === undefined || E === undefined) continue; (c0 ? true : false) !== flip ? INDEX.push(A, D, C, A, C, E) : INDEX.push(A, C, D, A, E, C); } }
  MESH[name] = { first, count: INDEX.length - first }; let q0 = [1e9, 1e9, 1e9], q1 = [-1e9, -1e9, -1e9]; for (let i = top; i < VERT.length / 6; i++) for (let h = 0; h < 3; h++) { const v = VERT[i * 6 + h]; if (v < q0[h]) q0[h] = v; if (v > q1[h]) q1[h] = v; }
  return { verts: made, tris: (INDEX.length - first) / 3, lo: q0, hi: q1 };
}
