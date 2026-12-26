// Generators. Everything becomes vertices in one of three buffers: solid, leaves (camera-facing scallops), strokes (pen ticks).
import * as THREE from 'three';
export const S = 47, SINP = Math.sin(35 * Math.PI / 180), COSP = Math.cos(35 * Math.PI / 180), CX = 600, CY = 596; // drawing pixels per unit, camera pitch
export const MAT = { GROUND: 0, ROCK: 1, LEAF: 2, INK: 3, PLAIN: 4, WOOD: 5, CROP: 6 };
let seed = 7; export const setSeed = s => { seed = s; };
export const rnd = (a = 1, b) => { seed = (seed * 1664525 + 1013904223) >>> 0; const r = ((seed ^ (seed >>> 15)) >>> 0) / 4294967296; return b === undefined ? r * a : a + r * (b - a); };
export const pick = a => a[Math.floor(rnd(a.length))];
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const H = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y, z = 0) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w);
  const l = k => mix(mix(H(i, j, k), H(i + 1, j, k), u), mix(H(i, j + 1, k), H(i + 1, j + 1, k), u), v); return mix(l(k), l(k + 1), w);
}

export class Buf {
  constructor(n = 60000) { this.nv = 0; this.ni = 0; this.v = new Float32Array(n * 17); this.i = new Uint32Array(n * 3); }
  vert(p, n, col, mat, id, r = 0, extra = 0, ox = 0, oy = 0, u = 0, v = 0) {
    if ((this.nv + 1) * 17 > this.v.length) { const a = new Float32Array(this.v.length * 2); a.set(this.v); this.v = a; }
    this.v.set([p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2], mat, id, r, extra, ox, oy, u, v], this.nv * 17); return this.nv++;
  }
  tri(a, b, c) { if (this.ni + 3 > this.i.length) { const q = new Uint32Array(this.i.length * 2); q.set(this.i); this.i = q; } this.i[this.ni++] = a; this.i[this.ni++] = b; this.i[this.ni++] = c; }
  thin(from) { for (let i = from; i < this.nv; i++) this.v[i * 17 + 12] = 2; } // rails, rods and wires: keep their own colour, only a hairline outline
  mesh(material) {
    const g = new THREE.BufferGeometry(), b = new THREE.InterleavedBuffer(this.v.slice(0, this.nv * 17), 17);
    [['position', 3, 0], ['normal', 3, 3], ['aCol', 3, 6], ['aMeta', 4, 9], ['aCard', 4, 13]].forEach(([n, s, o]) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, s, o)));
    g.setIndex(new THREE.BufferAttribute(this.i.slice(0, this.ni), 1)); const m = new THREE.Mesh(g, material); m.frustumCulled = false; return m;
  }
}
let ids = 10; export const newId = () => (ids = ids >= 2040 ? 10 : ids + 1);

const ico = {}; // shared indexed spheres
function sphere(d) {
  if (ico[d]) return ico[d]; const p = new THREE.IcosahedronGeometry(1, d).attributes.position, map = new Map(), v = [], t = [];
  for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], k = q.map(x => Math.round(x * 1e4)).join(); if (!map.has(k)) { map.set(k, v.length); v.push(q); } t.push(map.get(k)); }
  return ico[d] = { v, t };
}
// Boulder / pebble / cut stone: a boxy ellipsoid pushed about by noise.
export function blob(B, c, r, o = {}) {
  const { box = 2.35, rough = .13, freq = 1.25, detail = 12, yaw = 0, tilt = 0, col = hex('#c8b99d'), mat = MAT.ROCK, id = newId(), extra = 0 } = o, s = sphere(detail), sd = rnd(100), cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt), P = [];
  for (const [x, y, z] of s.v) {
    const k = (Math.abs(x) ** box + Math.abs(y) ** box + Math.abs(z) ** box) ** (-1 / box);
    const f = 1 + rough * 2 * (noise(x * freq + sd, y * freq + 9, z * freq + sd) - .5) + rough * .5 * (noise(x * 3.2 + sd, y * 3.2, z * 3.2) - .5);
    let a = x * k * f * r[0], b = y * k * f * r[1], d = z * k * f * r[2]; [a, b] = [a * ct - b * st, a * st + b * ct]; P.push([c[0] + a * cy + d * sy, c[1] + b, c[2] - a * sy + d * cy]);
  }
  const N = P.map(() => [0, 0, 0]);
  for (let i = 0; i < s.t.length; i += 3) { const [a, b, d] = [s.t[i], s.t[i + 1], s.t[i + 2]], A = P[a], E = P[b], D = P[d], u = [E[0] - A[0], E[1] - A[1], E[2] - A[2]], w = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const q of [a, b, d]) for (let j = 0; j < 3; j++) N[q][j] += n[j]; }
  const o0 = B.nv, r0 = rnd(); P.forEach((p, i) => { const l = Math.hypot(...N[i]) || 1; B.vert(p, N[i].map(v => v / l), col, mat, id, r0, extra); });
  for (let i = 0; i < s.t.length; i += 3) B.tri(o0 + s.t[i], o0 + s.t[i + 1], o0 + s.t[i + 2]); return id;
}
// Box with its own axes: ax, ay, az are half-size vectors.
export function box(B, c, ax, ay, az, col, mat = MAT.PLAIN, id = newId(), extra = 1) {
  const r = rnd(), cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (const [n, u, v] of [[ax, ay, az], [ay, az, ax], [az, ax, ay]]) for (const s of [1, -1]) {
    let m = cr(u, v); const l = Math.hypot(...m) * Math.sign(m[0] * n[0] + m[1] * n[1] + m[2] * n[2]) * s; m = m.map(q => q / l); const o = B.nv;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.vert([0, 1, 2].map(k => c[k] + n[k] * s + u[k] * i + v[k] * j), m, col, mat, id, r, extra, 0, 0, i, j);
    B.tri(o, o + 1, o + 2); B.tri(o, o + 2, o + 3);
  }
  return id;
}
export const beam = (B, a, b, w, h, col, mat = MAT.WOOD, id) => { const d = [0, 1, 2].map(i => (b[i] - a[i]) / 2), l = Math.hypot(...d), q = Math.hypot(d[0], d[2]), side = q < 1e-4 ? [w, 0, 0] : [-d[2] / q * w, 0, d[0] / q * w]; let up = [d[1] * side[2] - d[2] * side[1], d[2] * side[0] - d[0] * side[2], d[0] * side[1] - d[1] * side[0]]; const m = Math.hypot(...up) || 1; up = up.map(v => v / m * h); return box(B, a.map((v, i) => v + d[i]), d, up, side, col, mat, id); };

// Foliage: scalloped leaf clumps scattered over lobes, all shading as one round mass.
export function crown(L, B, lobes, o) {
  const { size = .17, pal, dens = 1, id = newId(), speck = 1 } = o;
  for (const [c, r] of lobes) {
    blob(B, c, r.map(v => v * (speck > .5 ? .86 : .8)), { detail: 5, rough: .1, mat: MAT.LEAF, col: pal, id, extra: speck, box: 2 });
    const area = 4 * Math.PI * ((r[0] * r[1] + r[1] * r[2] + r[0] * r[2]) / 3), n = Math.round(area / (size * size) * 1.05 * dens);
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + rnd(.5), q = Math.sqrt(1 - y * y), d = [Math.cos(a) * q, y, Math.sin(a) * q], k = speck > .5 ? rnd(.86, 1.06) : rnd(.8, 1.2), p = [0, 1, 2].map(j => c[j] + d[j] * r[j] * k); let m = d.map((v, j) => v / r[j]); const l = Math.hypot(...m); m = m.map(v => v / l);
      const s = size * rnd(.75, 1.3), R = rnd(), o0 = L.nv; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.vert(p, m, pal, MAT.LEAF, id, R, speck, u * s, v * s, u, v); L.tri(o0, o0 + 1, o0 + 2); L.tri(o0, o0 + 2, o0 + 3);
    }
  }
  return id;
}
// One pen stroke that bends and tapers. x/y are measured on the page, so it always faces the viewer.
export function stroke(K, p, dx, dy, w, bend = 0, col = [.075, .09, .095], id = 1) {
  const o = K.nv, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, n = 4;
  for (let i = 0; i <= n; i++) { const t = i / n, q = w * (1 - t * .75) * .5, b = Math.sin(t * Math.PI * .5) * t * bend, x = dx * t + nx * b, y = dy * t + ny * b; for (const s of [-1, 1]) K.vert(p, [0, 1, 0], col, MAT.INK, id, 0, 0, x + nx * q * s, y + ny * q * s); }
  for (let i = 0; i < n; i++) { const a = o + i * 2; K.tri(a, a + 1, a + 3); K.tri(a, a + 3, a + 2); }
}
export function tuft(K, p, size, n, w = .032, spread = .8, col) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - .5 : 0, q = [p[0] + t * size * 1.1 + rnd(-.03, .03), p[1], p[2] + rnd(-.06, .06)]; stroke(K, q, t * size * spread + rnd(-.04, .04), size * rnd(.5, 1.05), w, rnd(-.12, .12) * size, col); } }

// ---- distance to shapes on the ground ----
export function polyDist(x, z, pts) { // pts: {x,z,w,h}; returns distance beyond the half width, and height there
  let best = 1e9, h = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(x - a.x - dx * t, z - a.z - dz * t) - mix(a.w, b.w, t); if (d < best) { best = d; h = mix(a.h, b.h, t); } } return [best, h];
}
export function areaDist(x, z, p) { let d = 1e9, inside = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[j], b = p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); if (b[1] > z !== a[1] > z && x < (a[0] - b[0]) * (z - b[1]) / (a[1] - b[1]) + b[0]) inside = !inside; } return inside ? -d : d; }
export function smooth(pts, n = 6) { const o = [], k = Object.keys(pts[0]), at = i => pts[clamp(i, 0, pts.length - 1)]; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, q = {}; for (const c of k) { const a = at(i - 1)[c], b = at(i)[c], d = at(i + 1)[c], e = at(i + 2)[c]; q[c] = .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); } o.push(q); } o.push(at(pts.length - 1)); return o; }
