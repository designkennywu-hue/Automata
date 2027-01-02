// Smoother cars for the Monument district: one drawn-out skin with wheel arches, a glasshouse and round tyres. They take the place of the City's blocky ones on this page only.
import { lay } from '../meshes.js';
const lerp = (T, z) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < z) i++; const [a, u] = T[i], [b, v] = T[i + 1], t = Math.min(1, Math.max(0, (z - a) / (b - a))), k = t * t * (3 - 2 * t); return u + (v - u) * k; };
// along the car, nose at -.5: height of the shoulder line and of the roof, half width at the waist and at the roof
const SHOULDER = [[-.5, .50], [-.44, .56], [-.22, .62], [.1, .645], [.38, .66], [.47, .64], [.5, .60]], ROOF = [[-.5, .51], [-.45, .575], [-.23, .66], [-.04, .97], [.10, 1], [.24, .975], [.42, .70], [.48, .665], [.5, .61]], WAIST = [[-.5, .39], [-.46, .455], [-.36, .49], [0, .5], [.36, .49], [.46, .46], [.5, .40]], HEAD = [[-.5, .34], [-.23, .43], [-.04, .355], [.24, .35], [.42, .42], [.5, .36]], WHEELS = [-.315, .31];
export function cars() {
  const R = .098, zs = [-.5, -.46, ...WHEELS.flatMap(c => [-1.02, -.94, -.7, -.35, 0, .35, .7, .94, 1.02].map(k => c + k * R)), -.12, -.04, .06, .14, .45, .5].sort((a, b) => a - b), N = zs.length - 1, sill = z => { let y = .165; for (const c of WHEELS) { const d = Math.abs(z - c) / R; if (d < 1) y = Math.max(y, .19 + .30 * Math.sqrt(1 - d * d)); } return y; };
  // one half of the section, from the sill up and over to the middle of the roof
  const half = z => { const s = lerp(SHOULDER, z), r = Math.max(lerp(ROOF, z), s + .008), w = lerp(WAIST, z), h = Math.min(lerp(HEAD, z), w - .02), y = Math.min(sill(z), s - .08), k = r - s; return [[w * .965, y], [w, y + (s - y) * .45], [w * .992, s - .045], [w * .955, s], [h + (w * .955 - h) * .30, s + k * .62], [h, s + k * .86], [h * .84, s + k * .97], [h * .45, r - .004 * k], [0, r]]; };
  const ring = zs.map(z => { const p = half(z); return [...p.map(([x, y]) => [-x, y, z]), ...p.slice(0, -1).reverse().map(([x, y]) => [x, y, z])]; }), M = ring[0].length, S = [1.85, 1.5, 4.5];
  const norm = ring.map((r, i) => r.map((p, j) => { const a = ring[Math.max(0, i - 1)][j], b = ring[Math.min(N, i + 1)][j], c = r[Math.max(0, j - 1)], d = r[Math.min(M - 1, j + 1)], u = b.map((v, k) => (v - a[k]) * S[k]), w = d.map((v, k) => (v - c[k]) * S[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]].map((v, k) => v * S[k]), l = Math.hypot(...n) || 1; return n.map(v => v / l); }));
  const out = norm[N >> 1][M >> 1][1] < 0 ? -1 : 1, F = [], face = (P, N) => F.push(out > 0 ? { P, N } : { P, N: N.map(n => n.map(v => -v)) }); for (let i = 0; i < N; i++) for (let j = 0; j + 1 < M; j++) face([ring[i][j], ring[i][j + 1], ring[i + 1][j + 1], ring[i + 1][j]], [norm[i][j], norm[i][j + 1], norm[i + 1][j + 1], norm[i + 1][j]]);
  for (const [i, d] of [[0, -1], [N, 1]]) { const r = ring[i], n = [0, 0, d]; for (let j = 0; j < M >> 1; j++) F.push({ P: [r[j], r[j + 1], r[M - 2 - j], r[M - 1 - j]], N: [n, n, n, n] }); }
  // a dark inner wall behind the arches
  for (const e of [-1, 1]) F.push({ P: [[e * .33, .16, -.48], [e * .33, .16, .48], [e * .33, .52, .48], [e * .33, .52, -.48]], N: Array(4).fill([e, 0, 0]) });
  // underside, and round tyres that sit inside the arches
  F.push({ P: [[-.46, .17, -.49], [.46, .17, -.49], [.46, .17, .49], [-.46, .17, .49]], N: Array(4).fill([0, -1, 0]) });
  for (const e of [-1, 1]) for (const c of WHEELS) { const rz = .078, ry = .235, x0 = e * .30, x1 = e * .485, K = 10, p = i => [Math.cos(i / K * 2 * Math.PI), Math.sin(i / K * 2 * Math.PI)]; for (let i = 0; i < K; i++) { const a = p(i), b = p(i + 1), P = (x, q) => [x, ry + q[1] * ry, c + q[0] * rz]; F.push({ P: [P(x0, a), P(x0, b), P(x1, b), P(x1, a)], N: [[0, a[1], a[0]], [0, b[1], b[0]], [0, b[1], b[0]], [0, a[1], a[0]]] }); F.push({ P: [[x1, ry, c], P(x1, a), P(x1, b), P(x1, b)], N: Array(4).fill([e, 0, 0]) }); } }
  // wind every face so that it is seen from the side its surface points to
  for (const q of F) { const [a, b, c, d] = q.P, u = [0, 1, 2].map(k => c[k] - a[k]), w = [0, 1, 2].map(k => d[k] - b[k]), g = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (g[0] * q.N[0][0] + g[1] * q.N[0][1] + g[2] * q.N[0][2] < 0) { q.P = [a, d, c, b]; q.N = [q.N[0], q.N[3], q.N[2], q.N[1]]; } }
  lay('car', F);
}
// wet paint in a grey town: dark blues, greys and black, with a few dull taxis
export const paint = (col, r) => { const l = (col[0] + col[1] + col[2]) / 3, taxi = col[0] > col[2] * 4 && col[1] > col[2] * 4; return taxi ? [.20, .135, .025] : r < .55 ? [l * .34 + .008, l * .37 + .010, l * .40 + .012] : col.map(v => (v * .3 + l * .3) * .7); };
