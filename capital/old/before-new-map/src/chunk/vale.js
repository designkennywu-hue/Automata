// The ground under the suburbs: a wide, gently rolling valley in front of a wall of snowy mountains, with bare hills to the sides.
export * from '../land.js';
export const CX = 0, CZ = 6800, HALF = [980, 830];
const sm = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, h2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = sm(x - i), v = sm(z - j); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
const ridge = (x, z) => 1 - Math.abs(2 * noise(x, z) - 1);
export function height(x, z) {
  const u = x - CX, v = z - CZ, side = sm((Math.abs(u) - 70) / 260), roll = (noise(x / 420 + 5, z / 420) - .5) * 20 * side + (noise(3.3, z / 520 + 2) - .5) * 14;
  const back = sm((v - 1500) / 2900), wx = x + 260 * noise(x / 900, z / 900), peak = back * (520 * ridge(wx / 3100 + .35, z / 3400) + 760 * ridge(wx / 1500 + 7, z / 1900) ** 1.5 + 300 * ridge(x / 620, z / 700 + 3) ** 1.3 + 110 * ridge(x / 260 + 9, z / 280) + 260 * back);
  const flank = sm((Math.abs(u) - 1500) / 2600) * sm((v + 3800) / 2600), hills = flank * (150 + 420 * noise(x / 1100 + 2, z / 1300) ** 1.4 + 120 * ridge(x / 520, z / 480)), rise = 42 * sm((v + 900) / 2600);
  return 14 + rise + roll + peak + hills * (1 - back * .6);
}
export function terrain(V, I) {
  const axis = c => { const a = []; let v = -6480; while (v <= 6480) { a.push(c + v); v += Math.abs(v + (v < 0 ? 1 : 0)) < 1500 ? 20 : 60; } return a; }, xs = axis(CX), zs = axis(CZ), base = V.length / 6, first = I.length, w = xs.length, e = 14;
  for (const z of zs) for (const x of xs) { const k = Math.abs(x - CX) < HALF[0] - 30 && Math.abs(z - CZ) < HALF[1] - 30 ? 1.6 : 0, nx = height(x - e, z) - height(x + e, z), nz = height(x, z - e) - height(x, z + e), l = Math.hypot(nx, 2 * e, nz); V.push(x, height(x, z) - k, z, nx / l, 2 * e / l, nz / l); }
  for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < w; i++) { const a = base + j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } return { first, count: I.length - first };
}
