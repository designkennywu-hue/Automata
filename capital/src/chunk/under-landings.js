// Tie shop floors to the winding quay. Locate each opening on the actual
// segment of the quay, then sample both banks before laying the steps.
import { bar } from './under-kit.js';
import { floorAt, air } from './under-cave.js';
const { abs, hypot, max, ceil } = Math;
const metal = [.085, .084, .089], concrete = [.172, .148, .136], timber = [.22, .112, .055];
export function landings(C, bank, path, houses) {
  const segments = path.slice(1).map(([u, v, h], i) => {
    const [x, z, y] = path[i], dx = u - x, dz = v - z, l = hypot(dx, dz);
    return {
      l, along: (a, b) => ((a - x) * dx + (b - z) * dz) / l,
      point: (s, q = 0) => [x + (dx * s + bank * dz * q) / l, z + (dz * s - bank * dx * q) / l, y + (h - y) * s / l]
    };
  });
  const gaps = [], faces = [];
  for (const lot of houses) {
    const [U, V, H] = lot.end;
    let best = null;
    for (const s of segments) {
      const t = s.along(U, V);
      if (t < 2 || t > s.l - 2 || s.join) continue;
      const [u, v, h] = s.point(t, 3.5), d = hypot(u - U, v - V);
      if (d < 1.18 || d > 8 || abs(H - h) > d * .54 || (best && d >= best.d)) continue;
      if (gaps.some(([x, z]) => hypot(x - u, z - v) < 35)) continue;
      // Accept only approaches that face the shop and are clear of the roof
      // and any projecting fold of the cave floor.
      const nx = (U - u) / d, nz = (V - v) / d;
      if (lot.axis[0] * nx + lot.axis[1] * nz < .82) continue;
      let safe = true;
      for (let k = 0; k <= d; k += .6) {
        const a = u + nx * k, b = v + nz * k, y = h + (H - h) * k / d;
        if (floorAt(a, b) > y + .06 || air(a, y + 1.6, b) < 1.1) { safe = false; break; }
      }
      if (safe) best = { s, t, u, v, h, d, nx, nz };
    }
    if (!best) continue;
    const { s, t, u, v, h, d, nx, nz } = best;
    s.join = t;
    gaps.push([u, v]);
    // Finish level with the shop terrace. One extra tread at each end
    // extends under its landing and closes the diagonal seam.
    const n = max(3, 1 + ceil(abs(H - h) / .174)), run = d / n, rot = Math.atan2(nx, -nz);
    for (let j = 0; j < n; j++) {
      const t0 = j ? j * run : -.32, t1 = j + 1 === n ? d + .71 : (j + 1) * run;
      const y = h + (H - h) * j / (n - 1) - .012, a = u + (t0 + t1) * .5 * nx, b = v + (t0 + t1) * .5 * nz;
      C.P('box', a, y - .39, b, 2.6, .39, t1 - t0, 'raw', lot.wood ? timber : concrete, { rot, near: 1700, seed: .45 + j * .012 });
      if (j && j < n - 1) C.P('box', a - nx * (run - .07) / 2, y, b - nz * (run - .07) / 2, 2.43, .014, .054, 'plain', metal, { rot, near: 260, seed: .28 });
    }
    const length = max(1, ceil(d / 1.84));
    for (const q of [-1, 1]) {
      const rail = [];
      for (let j = 0; j <= length; j++) {
        const a = u + nx * d * j / length + q * 1.204 * nz, b = v + nz * d * j / length - q * 1.204 * nx;
        const y = h + (H - h) * j / length;
        C.P('box', a, y - .15, b, .085, 1.24, .085, 'plain', metal, { rot, near: 420, seed: .4 });
        rail.push(C.X(a, y, b));
      }
      bar(faces, rail, -.055, .055, 1.02, 1.1);
      bar(faces, rail, -.034, .034, .53, .58);
    }
    if (!C.views.landing) {
      const [a, b, y] = s.point(t, 0);
      C.views.landing = [a, y + 1.82, b, Math.atan2(-nx, nz) * 180 / Math.PI, -1, 68];
      C.places.push(['Quay steps', a, b]);
    }
  }
  C.flat(bank > 0 ? 'uquayE' : 'uquayW', faces, 'plain', metal);
  const line = [path[0]];
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    if (s.join) for (const k of [-1.58, 0, 1.58]) line.push(s.point(s.join + k));
    line.push(path[i + 1]);
  }
  const end = (u, v) => gaps.some(([a, b]) => hypot(a - u, b - v) < .48);
  return { line, end };
}
