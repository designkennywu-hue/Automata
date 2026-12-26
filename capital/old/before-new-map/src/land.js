import { share, height as valley, tuck, inner } from './valley.js';
// The ground itself. One function answers "how high is it here?" for the terrain, the houses and the camera.
const h2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }, sm = t => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), step = (a, b, v) => sm(clamp((v - a) / (b - a)));
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = sm(x - i), v = sm(z - j); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
const ridge = (x, z) => { let s = 0, a = .55, f = 1, w = 1; for (let i = 0; i < 5; i++) { let n = 1 - Math.abs(noise(x * f + i * 17.3, z * f - i * 9.1) * 2 - 1); n *= n; s += n * a * w; w = clamp(n * 1.7); a *= .5; f *= 2.13; } return s; };
// rock islands left standing in the sunken city: x, z, radius, top
export const MESAS = [[-3650, 4980, 330, 60], [-4700, 3500, 380, 150], [3700, 5240, 350, 110], [5900, 3500, 420, 210]];
// the ravine that cuts the western plateau (middle line and half-width at each z), and the hill beside it
export const RAVINE = { z0: 5380, z1: 8080 }, HILL = [-5990, 6540, 330, 235];
export const ravineAt = z => [-5250 + 130 * Math.sin(z / 390) + 40 * Math.sin(z / 141), z < RAVINE.z0 || z > RAVINE.z1 ? 0 : 150 * (1 - step(7500, 8080, z)) + 14];
export function height(x, z) {
  const jag = (noise(x / 210, 3.3) - .5) * (90 * step(7200, 8400, Math.abs(x)) + 900 * step(8200, 11000, Math.abs(x))), gorge = 1300 - 760 * step(6500, 9800, Math.abs(x)), inside = step(gorge + 30, gorge - 30, Math.abs(z - 4300 + jag)), ax = Math.abs(x);
  // hills under the houses, flat where the great things stand
  const calm = z > 5600 ? step(1700, 2700, ax) : step(620, 1500, ax), north = step(-1300, -3400, z), south = step(6400, 9800, z), roll = noise(x / 900 + 5, z / 900) * .65 + noise(x / 330, z / 330 + 9) * .35;
  let top = calm * (z < 3000 ? step(2700, 1900, z) * step(3300, 6200, ax) : step(5700, 6500, z)) * roll * 230 + north * roll * 320 + south * calm * roll * 260;
  // the gate plain has a land of its own
  const own = share(x, z); if (own > 0) top += (valley(x, z) - top) * own;
  // the ranges: sheer, stepped, closing the city in; lower behind the Gate so it stands against open sky
  const R = Math.hypot(x / 7300, (z - 3200) / 7300), up = step(.96, 1.75, R), open = 1 - .80 * step(5200, 1500, ax) * step(9000, 11500, z) - .86 * step(4600, 1900, ax) * step(-2500, -4200, z); let m = up > 0 ? ridge(x / 3900 + 2.2, z / 3900 + 7.7) * up * 4300 * open + up * 380 * open : 0; const t = m / 620 + (noise(x / 1500, z / 1500 + 4) - .5) * .8, k = Math.floor(t); m = up > 0 ? Math.max(m * .3 + (k + step(.62, .96, t - k)) * 620 * .7, 0) : 0; top += m;
  let floor = -320 + step(260, 620, Math.abs(z - 4320 - 480 * Math.sin(x / 1900))) * step(3140, 3800, ax) * roll * 74; // the middle of the sunken city is level, for the dense town
  for (const [mx, mz, r, y] of MESAS) { const d = Math.hypot(x - mx, z - mz) + (noise(x / 95, z / 95) - .5) * r * .75; if (d < r * 1.7) floor = Math.max(floor, -320 + (y + 320) * (.80 * step(r, r - 45, d) + .20 * step(r * 1.6, r, d))); }
  { const d = Math.hypot(x - HILL[0], z - HILL[1]) / HILL[2]; if (d < 1.25) top += HILL[3] * Math.pow(Math.max(0, 1 - d / 1.25), 1.25); }
  if (x < -4900 && x > -5650 && z > RAVINE.z0 && z < RAVINE.z1 + 60) { const [c, w] = ravineAt(z), d = Math.abs(x - c) + (noise(x / 60, z / 60) - .5) * 44 + (noise(x / 21, z / 21) - .5) * 14, deep = -320 + 330 * Math.pow(Math.max(0, z - 5600) / 2480, 1.35), k = step(w + 20, w - 16, d), ledge = .16 * step(w + 60, w + 12, d); top = top - ledge * 60 + (deep + noise(x / 40, z / 40) * 14 - top) * k; }
  if (ax < 1420 && Math.abs(z - 6500) < 130) return -70; // the rail trench
  return top + (floor - top) * inside;
}
const axis = parts => { const a = []; for (const [from, to, s] of parts) for (let v = from; v < to - 1; v += s) a.push(v); a.push(parts.at(-1)[1]); return a; };
export function terrain(V, I) { // shared corners, so slopes stay smooth and the list stays short
  const xs = axis([[-19000, -13500, 280], [-13500, -7800, 105], [-7800, -6400, 60], [-6400, -5600, 34], [-5600, -4920, 17], [-4920, 7800, 65], [7800, 13500, 105], [13500, 19000, 280]]), zs = axis([[-14000, -9500, 280], [-9500, -3400, 110], [-3400, 2820, 130], [2820, 5800, 45], [5800, 8200, 34], [8200, 9100, 50], [9100, 10000, 130], [10000, 16500, 110], [16500, 24000, 280]]), first = I.length, w = xs.length;
  const sink = (x, z) => { const k = share(x, z); return 3 * (1 - k) + (k > .02 ? Math.max(tuck(x, z), inner(x, z) <= 0 ? .6 : 0) * k : 0); }; // under the paved ground by the Gate the land stays out of sight
  const patch = (xs, zs) => { const base = V.length / 6, w = xs.length, H = zs.map(z => xs.map(x => height(x, z))); zs.forEach((z, j) => xs.forEach((x, i) => { const a = Math.max(i - 1, 0), b = Math.min(i + 1, w - 1), c = Math.max(j - 1, 0), d = Math.min(j + 1, zs.length - 1), nx = -(H[j][b] - H[j][a]) / (xs[b] - xs[a]), nz = -(H[d][i] - H[c][i]) / (zs[d] - zs[c]), l = Math.hypot(nx, 1, nz); V.push(x, H[j][i] - sink(x, z), z, nx / l, 1 / l, nz / l); })); return base; }, quads = (base, w, h, skip) => { for (let j = 0; j + 1 < h; j++) for (let i = 0; i + 1 < w; i++) { if (skip && skip(i, j)) continue; const a = base + j * w + i, b = a + 1, c = a + w, d = c + 1; I.push(a, c, b, b, c, d); } };
  // the plain is drawn finer than the rest: a patch of its own, with a hanging edge where it meets the coarse ground
  const near = (l, v) => l.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a), x0 = near(xs, -4890), x1 = near(xs, 6700), z0 = near(zs, 5640), z1 = near(zs, 10350), fine = (a, b, s) => { const n = Math.round((b - a) / s); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
  quads(patch(xs, zs), w, zs.length, (i, j) => xs[i] >= x0 && xs[i + 1] <= x1 && zs[j] >= z0 && zs[j + 1] <= z1); const fx = fine(x0, x1, 15), fz = fine(z0, z1, 15), fb = patch(fx, fz); quads(fb, fx.length, fz.length);
  { const hang = (i, j, k, l) => { const a = fb + j * fx.length + i, b = fb + l * fx.length + k, n = V.length / 6; for (const q of [a, b]) V.push(V[q * 6], V[q * 6 + 1] - 24, V[q * 6 + 2], V[q * 6 + 3], V[q * 6 + 4], V[q * 6 + 5]); I.push(a, b, n + 1, a, n + 1, n, a, n + 1, b, a, n, n + 1); }; for (let i = 0; i + 1 < fx.length; i++) { hang(i, 0, i + 1, 0); hang(i, fz.length - 1, i + 1, fz.length - 1); } for (let j = 0; j + 1 < fz.length; j++) { hang(0, j, 0, j + 1); hang(fx.length - 1, j, fx.length - 1, j + 1); } } return { first, count: I.length - first };
}
