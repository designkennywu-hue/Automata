// The Monument: a colossal cloaked guardian with no face, on a stepped plinth like a small citadel. The figure is sculpted as a distance field and turned into one smooth mesh when the page loads.
import { lay, MESH, VERT, INDEX } from '../meshes.js';
const { PI, sin, cos, abs, min, max, hypot, atan2, floor, ceil, round, sqrt, exp } = Math;
const sm = (a, b, x) => { let t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }, sat = x => x < 0 ? 0 : x > 1 ? 1 : x;
const smin = (a, b, k) => { const h = k - abs(a - b); return (a < b ? a : b) - (h > 0 ? h * h / (4 * k) : 0); }, smax = (a, b, k) => -smin(-a, -b, k);
const dice = s => (a = 1, b) => { s = (s * 16807) % 2147483647; const v = s / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
// a smooth curve through a table of [y, value]
const curve = T => y => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const p = T[max(0, i - 1)], a = T[i], b = T[i + 1], q = T[min(T.length - 1, i + 2)], h = b[0] - a[0], t = sat((y - a[0]) / h), m0 = (b[1] - p[1]) / (b[0] - p[0]) * h, m1 = (q[1] - a[1]) / (q[0] - a[0]) * h, t2 = t * t, t3 = t2 * t; return a[1] * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + b[1] * (3 * t2 - 2 * t3) + m1 * (t3 - t2); };

// ---- cloth. A garment is a chart of radii: how far it stands from the middle at each angle (0 = front) and height.
function garment(nT, y0, y1, nY, base) {
  const R = new Float32Array((nT + 1) * nY), S = new Float32Array((nT + 1) * nY), W = nT + 1, dT = 2 * PI / nT, dY = (y1 - y0) / (nY - 1);
  for (let j = 0; j < nY; j++) { const y = y0 + j * dY, f = base(y); for (let i = 0; i < nT; i++) R[j * W + i] = f(i * dT - PI); }
  const G = { R, y: j => y0 + j * dY,
    // one crease: deep in the middle, round towards the ridges beside it, one flank steeper than the other
    crease(th, lo, hi, dep, wid, lean = 0) { for (let j = 0; j < nY; j++) { const y = y0 + j * dY, a = dep(y); if (y < lo || y > hi || a < .02) continue; const w = wid(y), c = th(y), wl = w * (1 + lean), wr = w * (1 - lean), i0 = floor((c - wl + PI) / dT), i1 = ceil((c + wr + PI) / dT); for (let i = i0; i <= i1; i++) { const u = i * dT - PI - c, q = sqrt((u < 0 ? u / wl : u / wr) ** 2 + .02) - .02; if (q < 1) R[j * W + ((i % nT) + nT) % nT] -= a * (1 - q) ** 1.7 * (1 + .7 * q); } } },
    each(fn) { for (let j = 0; j < nY; j++) for (let i = 0; i < nT; i++) { const k = j * W + i; R[k] = fn(R[k], i * dT - PI, y0 + j * dY); } },
    // close the seam at the back and note how steep the cloth is, so distances stay true
    done() { for (let j = 0; j < nY; j++) R[j * W + nT] = R[j * W]; for (let j = 0; j < nY; j++) for (let i = 0; i < W; i++) { const r = R[j * W + i], a = R[j * W + (i + 1) % nT], b = R[j * W + (i - 1 + nT) % nT], u = R[min(nY - 1, j + 1) * W + i], d = R[max(0, j - 1) * W + i], gt = (a - b) / (2 * dT) / max(1, r), gy = (u - d) / (2 * dY); S[j * W + i] = 1 / sqrt(1 + min(9, gt * gt) + min(12, gy * gy)); } return G; },
    d(r, th, y) { let v = (y - y0) / dY; v = v < 0 ? 0 : v > nY - 1.001 ? nY - 1.001 : v; const u = (th + PI) / dT, i = min(nT - 1, u | 0), j = v | 0, a = u - i, b = v - j, k = j * W + i, w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b; return (r - (R[k] * w0 + R[k + 1] * w1 + R[k + W] * w2 + R[k + W + 1] * w3)) * (S[k] * w0 + S[k + 1] * w1 + S[k + W] * w2 + S[k + W + 1] * w3); } };
  return G;
}
const oval = (a, b, n) => th => (abs(sin(th) / a) ** n + abs(cos(th) / b) ** n) ** (-1 / n);

// ---- field to mesh: look at it in coarse blocks, refine only those near the surface, then one point per cell pulled onto the surface
function sculpt(name, f, [x0, y0, z0, x1, y1, z1], [hx, hy, hz], S, ao, o = [0, 0, 0], slack = 1.5, ease = 0) {
  const B = 4, bx = ceil((x1 - x0) / hx / B), by = ceil((y1 - y0) / hy / B), bz = ceil((z1 - z0) / hz / B), nx = bx * B + 1, ny = by * B + 1, nz = bz * B + 1, G = new Float32Array(nx * ny * nz).fill(1e9), at = new Int32Array(nx * ny * nz), sx = 1, sy = nx, sz = nx * ny, near = hypot(hx, hy, hz) * B / 2 * slack + .3 * min(hx, 1), on = [];
  for (let k = 0; k < bz; k++) for (let j = 0; j < by; j++) for (let i = 0; i < bx; i++) { if (abs(f(x0 + (i + .5) * B * hx, y0 + (j + .5) * B * hy, z0 + (k + .5) * B * hz)) > near) continue; on.push(i * B, j * B, k * B); for (let c = 0; c <= B; c++) for (let b = 0; b <= B; b++) { let q = i * B + (j * B + b) * sy + (k * B + c) * sz; for (let a = 0; a <= B; a++, q++) if (G[q] === 1e9) G[q] = f(x0 + (i * B + a) * hx, y0 + (j * B + b) * hy, z0 + (k * B + c) * hz); } }
  const first = INDEX.length, base = VERT.length / 6 - 1, C = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz], E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7], v = new Float64Array(8), P = [], e = hx * .22; let n = 0;
  for (let t = 0; t < on.length; t += 3) for (let c = 0; c < B; c++) for (let b = 0; b < B; b++) for (let a = 0; a < B; a++) {
    const i = on[t] + a, j = on[t + 1] + b, k = on[t + 2] + c, q = i + j * sy + k * sz; let m = 0; for (let w = 0; w < 8; w++) { v[w] = G[q + C[w]]; if (v[w] < 0) m |= 1 << w; } if (m === 0 || m === 255) continue;
    let X = 0, Y = 0, Z = 0, g = 0; for (let w = 0; w < 24; w += 2) { const A = E[w], D = E[w + 1]; if (v[A] < 0 === v[D] < 0) continue; const s = v[A] / (v[A] - v[D]); X += (A & 1) + s * ((D & 1) - (A & 1)); Y += (A >> 1 & 1) + s * ((D >> 1 & 1) - (A >> 1 & 1)); Z += (A >> 2) + s * ((D >> 2) - (A >> 2)); g++; }
    X = x0 + (i + X / g) * hx; Y = y0 + (j + Y / g) * hy; Z = z0 + (k + Z / g) * hz;
    const p = f(X + e, Y - e, Z - e), r = f(X - e, Y - e, Z + e), s = f(X - e, Y + e, Z - e), u = f(X + e, Y + e, Z + e), gx = p - r - s + u, gy = s + u - p - r, gz = r + u - p - s, l = hypot(gx, gy, gz) || 1, d = max(-.4 * hx, min(.4 * hx, (p + r + s + u) / l * e));
    at[q] = ++n; P.push(i, j, k); const a1 = gx / l, b1 = gy / l, c1 = gz / l;
    // deep places see less sky: lean their surface direction down, so folds stay dark in flat light
    const o1 = 1 - f(X + a1 * ao, Y + b1 * ao, Z + c1 * ao) / ao, o2 = 1 - f(X + a1 * ao * .3, Y + b1 * ao * .3, Z + c1 * ao * .3) / (ao * .3), k1 = b1 - 1.5 * sat(.65 * o1 + .5 * o2 - .12), m1 = hypot(a1, k1, c1); VERT.push((X - a1 * d - o[0]) / S, (Y - b1 * d - o[1]) / S, (Z - c1 * d - o[2]) / S, a1 / m1, k1 / m1, c1 / m1); }
  const dist = (a, b) => (VERT[a * 6] - VERT[b * 6]) ** 2 + (VERT[a * 6 + 1] - VERT[b * 6 + 1]) ** 2 + (VERT[a * 6 + 2] - VERT[b * 6 + 2]) ** 2, face = (a, b, c, d) => { if (!a || !b || !c || !d) { return; } a += base; b += base; c += base; d += base; dist(a, c) < dist(b, d) ? INDEX.push(a, b, c, a, c, d) : INDEX.push(a, b, d, b, c, d); };
  for (let t = 0; t < P.length; t += 3) { const i = P[t], j = P[t + 1], k = P[t + 2], q = i + j * sy + k * sz, s = G[q] < 0; if (j && k && s !== G[q + sx] < 0) { const a = at[q - sy - sz], b = at[q - sz], c = at[q], d = at[q - sy]; s ? face(a, b, c, d) : face(a, d, c, b); } if (i && k && s !== G[q + sy] < 0) { const a = at[q - sx - sz], b = at[q - sx], c = at[q], d = at[q - sz]; s ? face(a, b, c, d) : face(a, d, c, b); } if (i && j && s !== G[q + sz] < 0) { const a = at[q - sx - sy], b = at[q - sy], c = at[q], d = at[q - sx]; s ? face(a, b, c, d) : face(a, d, c, b); } }
  // ease every point and its direction towards its neighbours, so narrow folds run clean instead of beading
  for (let pass = 0; pass < ease; pass++) { const v0 = base + 1, A = new Float64Array(n * 7); for (let t = first; t < INDEX.length; t += 3) for (let c = 0; c < 3; c++) { const a = (INDEX[t + c] - v0) * 7, b = INDEX[t + (c + 1) % 3] * 6; for (let k = 0; k < 6; k++) A[a + k] += VERT[b + k]; A[a + 6]++; } for (let i = 0; i < n; i++) { const w = A[i * 7 + 6], q = (v0 + i) * 6; if (!w) continue; for (let k = 0; k < 3; k++) VERT[q + k] += .45 * (A[i * 7 + k] / w - VERT[q + k]); let l = 0; for (let k = 3; k < 6; k++) { VERT[q + k] += .6 * (A[i * 7 + k] / w - VERT[q + k]); l += VERT[q + k] ** 2; } l = sqrt(l) || 1; for (let k = 3; k < 6; k++) VERT[q + k] /= l; } }
  MESH[name] = { first, count: INDEX.length - first };
}

// ---- the guardian, in metres: x to the viewer's right, y up from the hem, z towards the tunnel. 112 m to the tip of the crown.
const ARMS = [{ q: -1, S: [-14.2, 79, -.5], E: [-19.8, 62.5, -2], W: [-21.6, 46.5, 1.6] }, { q: 1, S: [14.2, 79.5, -.5], E: [20.2, 63, -2.6], W: [24.6, 50.5, 4.6] }];
function guardian() {
  const r = dice(77123), tie = (a, b) => y => a + (b - a) * y;
  // the long coat: narrow at the waist, wide and heavy at the hem, where it spills on to the stone
  const ca = curve([[-2, 25.4], [0, 25], [3, 23.2], [9, 21.4], [22, 18.6], [40, 16], [58, 13.9], [70, 14.8], [80, 14.5], [86, 9], [92, 5]]), cb = curve([[-2, 21], [0, 20.6], [3, 19.1], [9, 17.4], [22, 14.9], [40, 12.8], [58, 10.8], [70, 10.6], [80, 9.6], [86, 6.6], [92, 4.4]]);
  const coat = garment(760, -2, 92, 210, y => { const o = oval(ca(y), cb(y), 2.25), knee = 1.7 * exp(-(((y - 33) / 13) ** 2)), pool = max(0, 1 - max(0, y) / 4) ** 2; return th => o(th) + knee * exp(-(((th - .62) / .42) ** 2)) + pool * (.8 * sin(th * 7 + 1) + .4 * sin(th * 15 + 2.2)) + 1.1 * sm(34, 4, y) + .9 * sin(th + .7) * sm(30, 0, y); });
  // main folds hang from the shoulders and the belt; more of them open up further down, so the cloth seems to branch
  let th = .40; const main = []; while (th < 2 * PI - .5) { const g = r(.24, .40); main.push([th, g]); th += g; } main.forEach(([a0, g], i) => { const a = a0 > PI ? a0 - 2 * PI : a0, k = i % 5, from = k === 2 ? r(30, 40) : k === 4 ? r(48, 58) : 90, deep = r(3.1, 4.5), w = g * r(.50, .60), f = r(6.28), dr = r(-.07, .07), low = r(3, 9); coat.crease(y => a + dr * ((y / 60) ** 2) + .02 * sin(y * .10 + f) + .010 * sin(y * .31 + f * 2), -2, from, y => deep * sm(from, from - 30, y) * (1 - .42 * sm(18, 74, y)) * (.72 + .28 * sm(0, low, y)), y => w * (1 - .30 * sm(10, 66, y)) * (1 + .2 * sm(10, 0, y)), r(-.4, .4));
    // a thinner fold tucked beside it, starting lower
    if (r() < .75) { const b = a + g * r(.35, .6), t = r(16, 44), h = r(1.2, 2.2); coat.crease(y => b + .015 * sin(y * .14 + f), -2, t, y => h * sm(t, t - 14, y) * (.5 + .5 * sm(0, low, y)), y => g * .24, r(-.4, .4)); } });
  // smaller pulls and wrinkles between them
  for (let i = 0; i < 70; i++) { const a = r(-PI, PI), y = r(4, 74), l = r(8, 22), s = r(-.012, .012), d = r(.35, .75), w = r(.03, .055); coat.crease(q => a + s * (q - y), y - l / 2, y + l / 2, q => d * (1 - ((q - y) / l * 2) ** 2), () => w, r(-.3, .3)); }
  // cloth buckling where it meets the ground
  for (let i = 0; i < 16; i++) { const a = r(-PI, PI), y = r(1.8, 4.5), t = r(.06, .16) * (r() < .5 ? -1 : 1); for (let k = -5; k <= 5; k++) coat.crease(() => a + k * .02, y + t * k - 1.1, y + t * k + 1.1, q => .22 * (1 - ((q - y - t * k) / 1.1) ** 2) * (1 - abs(k) / 6), () => .04); }
  // the opening down the front, and the broad embroidered border along it
  const gap = curve([[-2, 9.4], [0, 9], [20, 6.6], [40, 5], [58, 4.2], [70, 3.4], [92, 1]]), gx = y => .9 * sin(y * .05) - 1.2 * sm(40, 0, y);
  coat.each((R, a, y) => { if (abs(a) > 1.2) return R; const u = abs(R * sin(a) - gx(y)) - gap(y); return R + .55 * sm(-.4, .1, u) * sm(2.5, 2.2, u) + .2 * sm(.5, .7, u) * sm(1.7, 1.5, u); }); coat.done();
  // the robe underneath: close pleats, a wide belt, and a long stole that falls from it
  const under = garment(720, -2, 92, 190, y => { const o = oval(ca(y) - 2.6, cb(y) - 1.9, 2.3); return th => o(th) + .35; }); { let a = -.95; while (a < .95) { const a0 = a, f = r(6.28), d = r(1.1, 1.8); under.crease(y => a0 * (1 - .28 * sm(10, 58, y)) + .012 * sin(y * .16 + f), -2, 57.5, y => d * sm(57.5, 50, y), y => .088 * (1 - .25 * sm(10, 55, y)), r(-.3, .3)); a += r(.11, .17); } for (let k = -7; k <= 7; k++) under.crease(y => k * .085 * (1 - .3 * sm(64, 84, y)), 62.5, 90, y => .85 * sm(62.5, 68, y), () => .05); }
  under.each((R, a, y) => { if (abs(a) > 1.3) return R; const x = R * sin(a), b = sm(57, 57.5, y) * sm(63, 62.4, y), belt = b * (1 + .3 * sm(58.2, 58.5, y) * sm(61.8, 61.4, y)), w = 2.3 + (58 - y) * .022, u = abs(x + .5) - w, s = sm(.12, -.12, u) * sm(9, 9.4, y) * sm(58, 57.5, y); return (s > 0 ? R + s * (1.05 - R + (cb(y) - 1.9) / max(.5, cos(a) ** .6)) : R) + s * (.3 * sm(-.75, -.6, u) + .45 * exp(-(((x + .5) / .5) ** 2)) + .3 * sm(-1.0, -1.15, u) * sm(20, 19.6, y) * sm(.1, .3, sin(y * 1.6))) + belt; }); under.done();
  // the mantle: two short capes over very broad shoulders, folds spreading from the collar
  const ma = curve([[56, 24.6], [62, 24.2], [68, 23.4], [74, 22.2], [79, 20], [83, 16.6], [86, 12.4], [88.5, 8.8], [92, 6]]), mb = curve([[56, 15.6], [62, 15.2], [68, 14.4], [74, 13.4], [79, 12], [83, 10], [86, 8.2], [88.5, 6.6], [92, 5]]);
  const cape = garment(720, 54, 92, 130, y => { const o = oval(ma(y), mb(y), 2.35); return a => o(a); }), tier = garment(720, 54, 92, 130, y => { const o = oval(ma(y) + 1.1, mb(y) + 1.1, 2.35); return a => o(a) + .3; });
  for (const [G, step, dp] of [[cape, .21, 2.6], [tier, .25, 2.1]]) { let a = .16; while (a < 2 * PI - .1) { const c = a, d = r(.7, 1) * dp, f = r(6.28), top = r(83, 90), w = r(.10, .14) * step / .2; G.crease(y => (c > PI ? c - 2 * PI : c) + .02 * sin(y * .2 + f), 54, top, y => d * sm(top, G === tier ? 74 : 66, y), y => w * (1 - .25 * sm(66, 88, y)), r(-.4, .4)); a += step * r(.75, 1.35); } for (let i = 0; i < 24; i++) { const a = r(-PI, PI), y = r(64, 82), d = r(.2, .45), k = r(-.03, .03); G.crease(q => a + (q - y) * k, y - 6, y + 6, q => d * (1 - ((q - y) / 6) ** 2), () => .04); } }
  const hemLow = a => 62.4 + 2.6 * cos(2 * a + .15) + .9 * cos(a) + .5 * sin(a * 7 + 1) + .3 * sin(a * 13), hemTop = a => 73.6 + 1.3 * cos(2 * a) - .8 * cos(a) + .35 * sin(a * 8 + 2) + .2 * sin(a * 15);
  const trim = (G, hem, w) => G.each((R, a, y) => { const u = y - hem(a); return R + .34 * sm(w + .3, w, u) + .18 * sm(.5, .7, u) * sm(w - .4, w - .6, u) * sm(-.3, .3, sin(a * 60)); });
  trim(cape, hemLow, 2); trim(tier, hemTop, 1.5); cape.done(); tier.done();
  // sleeves: slack rings of cloth at the elbow, pleats that open towards a wide hanging cuff
  const sleeve = A => { const V = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L1 = hypot(...V(A.S, A.E)), U = V(A.S, A.E).map(v => v / L1), L0 = hypot(...V(A.E, A.W)), D = V(A.E, A.W).map(v => v / L0), L2 = L0 + 2.4, nx = D[2], nz = -D[0], nl = hypot(nx, nz) || 1, N = [nx / nl, 0, nz / nl], M = [D[1] * N[2], D[2] * N[0] - D[0] * N[2], -D[1] * N[0]], q = A.q, cx = D[0], cy = D[1] - .1, cz = D[2] - .42, cl = hypot(cx, cy, cz);
    return (x, y, z) => { let X = x - A.S[0], Y = y - A.S[1], Z = z - A.S[2], s = X * U[0] + Y * U[1] + Z * U[2]; s = s < 0 ? 0 : s > L1 ? L1 : s; const p = hypot(X - U[0] * s, Y - U[1] * s, Z - U[2] * s) - (5.3 - .7 * s / L1); X = x - A.E[0]; Y = y - A.E[1]; Z = z - A.E[2]; let t = X * D[0] + Y * D[1] + Z * D[2]; const T = t < 0 ? 0 : t > L2 + 3 ? L2 + 3 : t, k = T / L2, ex = X - D[0] * T, ey = Y - D[1] * T, ez = Z - D[2] * T, rad = hypot(ex, ey, ez), R = 4.4 + 2.3 * k * k; let d = rad - R; if (min(p, d) > 3.5) return min(p, d);
      const g = atan2(ex * N[0] + ez * N[2], ex * M[0] + ey * M[1] + ez * M[2]), l = T + s - L1, near = exp(-l * l / 46), w = sin(l * .72 + 1.9 * cos(g - q) + .7 * sin(g * 2 + 1 + q)), hv = .55 + .45 * cos(g + 1.2 * q); d = smin(p, d, 2.5) + 1.05 * near * hv * (1 - abs(w)) ** 1.6 - .2 * near; const pl = abs(sin(g * 3.5 + 1.2 * k + q + .5 * sin(g * 2))); const fd = 1.5 * k * (1 - pl) ** 1.8; d += fd; d -= .4 * sm(L2 - 2.1, L2 - 1.8, t + .42 * ez);
      const cut = (X * cx + Y * cy + Z * cz) / cl - L2 * .93; d = smax(d, cut, .5); return smax(d, -max(rad - R + 1.15 + fd, L2 - 7 - t), .4); }; }, SL = ARMS.map(sleeve);
  // the collar: rolls of heavy cloth, lower at the front
  const roll = (x, y, z, a, b, h, t, n, f) => { const g = atan2(x / a, z / b), k = hypot(x / a, z / b), m = hypot(x, z) / max(.01, k), yy = y - h + .11 * z - .35 * sin(g * 2 + f), tt = t * (1 + .10 * sin(g * n + f) + .05 * sin(g * n * 2.3)); return (hypot((k - 1) * m, yy * 1.12) - tt) * .86; };
  return (x, y, z) => {
    // the pose: weight on one leg, shoulders turned a little and one lower than the other
    const t = sm(30, 80, y); x -= 1.3 * sin(y * .04); const a = .075 * t, X = x - a * z, Z = z + a * x, Y = y + .035 * x * t, r = hypot(X, Z), th = atan2(X, Z); let d = 1e3;
    if (Y < 92) { d = coat.d(r, th, Y); if (Z > 0) d = smax(d, (gap(Y) - abs(X - gx(Y))) * .93, .5); if (Z > 0 && abs(X) < 16) d = min(d, under.d(r, th, Y)); d = max(d, Y - 90); }
    if (Y > 38 && Y < 88 && abs(X) > 7) d = smin(d, SL[X < 0 ? 0 : 1](X, Y, Z), .5);
    if (Y > 54) { const v = max(0, 87.5 - Y), open = Z > 0 ? .35 + v * .1 + v * v * .004 - abs(X + .4) : -9; let c = smax(cape.d(r, th, Y), (hemLow(th) - Y) * .9, .5); c = min(c, smax(tier.d(r, th, Y), (hemTop(th) - Y) * .9, .5)); d = min(d, max(smax(c, open, .5), Y - 91)); }
    if (Y > 78) { let c = roll(X, Y, Z, 9.6, 7.6, 86.4, 2.15, 5, 1); c = smin(c, roll(X, Y, Z - .3, 8.2, 7.2, 89, 1.8, 7, 2.4), .35); c = smin(c, roll(X, Y, Z - .5, 6.9, 6.8, 91.3, 1.45, 6, 4), .35); d = smin(d, c, .5); }
    return max(d, -1.4 - y); };
}
// the head: a smooth closed helm bowed under a hood, with a ring of spikes and no features but a keel and a brow
const HOOD = curve([[-8, 5], [-5, 6.6], [-2, 6.9], [1, 6.3], [4, 5.95], [8, 5.9], [11, 5.1], [13, 3.5], [14.4, 1.2], [15, .2]]);
const HEAD = .92; // its size
function head(x, y, z) {
  { x -= .1; y -= 90.8; z -= .4; const c = .966, s = .259, y1 = y * c + z * s, z1 = z * c - y * s; y = y1 * .9994 + x * .035; x = x * .9994 - y1 * .035; const c2 = .9925, s2 = -.122; const x2 = x * c2 - z1 * s2; z = z1 * c2 + x * s2; x = x2; }
  // helm: one smooth plate, narrowing to the chin, drawn to an edge down the middle
  const ax = abs(x), low = sat((7 - y) / 7), k = 1 - .30 * low * low, e = hypot(x / (4.7 * k), (y - 6.8) / 7.2, (z - .35 - .3 * low) / 4.9), front = sm(1, 4, z); let d = (e - 1) * 4.7 * k;
  d -= front * (.5 * exp(-ax * 1.3) + .3 * sm(3, 0, ax)); d += front * .16 * exp(-(((ax - 1.9 - (y - 2) * .16) / .22) ** 2)); // two fine seams beside the edge
  // hood: thick cloth that falls from the crown over the back of the head and spreads into the collar
  const Z = z + .45 + .12 * max(0, 2 - y), a = atan2(x, -Z), pl = abs(sin(a * 4 + .5 * sin(a * 3) + .10 * y)), dn = sat((9 - y) / 9), q = hypot(x / .97, Z / 1.20), R = HOOD(y) + .5 * dn; let h = (q - R + 1.15 * dn * (1 - pl) ** 1.6) * (y > 10 ? .62 : .8); h = max(h, y - 14.6);
  const op = (hypot(x / (3.9 - .5 * low), (y - 4.6) / 7.2) - 1) * 4; h = smax(h, z > -1.5 ? -op : -9, .8); h = min(h, max(h - 9, 0) + 9); if (z > 0) h = max(h, 1.5 - y); d = smin(d, h, .1);
  // a rolled edge round the face
  if (z > -1.5) d = min(d, max((hypot(op - .25, (q - R - .05) * .9) - .55 * sm(.6, 4.5, y)) * .9, 1.5 - y)); d = min(d, max(hypot(x, z - .4) - 4.3, y - 2.6));
  // crown: a plain band and thirteen spikes, the tallest over the brow
  { const Y = y - 11 - .15 * z, m = hypot(x / 5.35, (z + .4) / 6.45), rr = m * 5.5, a = atan2(x, z + .4), n = 13, i = round(a / (2 * PI) * n), b = a - i / n * 2 * PI; d = min(d, smax(abs(rr - 5.5) - .45, abs(Y) - .75, .2)); d = min(d, smax(abs(rr - 5.7) - .45, abs(abs(Y) - .7) - .16, .1)); const H = [12.4, 4, 6.4, 3.4, 5, 3.2, 4.2][abs(i)], u = sat((Y - .3) / H), wd = .84 * (1 - u) + .12; d = min(d, max((hypot(b * 5.5, (rr - 5.5 + .5 * u) * 1.1) - wd) * .85, .3 - Y, Y - H - .1)); }
  return d;
}
// a gauntlet: flared cuff, plated back and jointed fingers. Built hanging down from the wrist, thumb towards +x, palm towards +z
function gauntlet(curl, spread) {
  const F = []; const seg = (a, b, r0, r1) => F.push([...a, b[0] - a[0], b[1] - a[1], b[2] - a[2], r0, r1]);
  [[1.75, 5.1, 1], [.6, 5.6, 1.06], [-.6, 5.3, 1], [-1.7, 4.5, .86]].forEach(([x, l, k], i) => { let p = [x, -5.3 + (i === 3 ? .4 : 0) - (i === 0 ? -.2 : 0), 0], a = .12 + curl * (.8 + i * .16), s = (1.5 - i) * spread; [.45, .31, .27].forEach((f, j) => { const L = l * f, q = [p[0] + sin(s) * L * cos(a), p[1] - cos(a) * L * cos(s), p[2] + sin(a) * L]; seg(p, q, [.84, .74, .64][j] * k, [.70, .60, .34][j] * k); p = q; a += curl * (1.15 - .2 * j) + .08; }); });
  { let p = [1.7, -1.6, .5]; for (const [dx, dy, dz, r0, r1] of [[1.35, -1.5, .55, 1.1, .9], [.55, -1.75, .5, .85, .72], [.05, -1.6, .5, .68, .34]]) { const q = [p[0] + dx, p[1] + dy, p[2] + dz]; seg(p, q, r0, r1); p = q; } }
  return (x, y, z) => { // palm: a rounded slab, thicker at the thumb
    const px = max(0, abs(x) - (1.55 + .12 * -y / 2)), py = max(0, abs(y + 2.9) - 2.1), pz = max(0, abs(z - .06 * x) - .35); let d = hypot(px, py, pz) - .85; for (const [ax, ay, az, bx, by, bz, r0, r1] of F) { const X = x - ax, Y = y - ay, Z = z - az, t = sat((X * bx + Y * by + Z * bz) / (bx * bx + by * by + bz * bz)), k = hypot(X - bx * t, Y - by * t, Z - bz * t); let e = k - r0 - (r1 - r0) * t; e -= .07 * sm(.3, .16, t); d = smin(d, e, .22); }
    // plates on the back of the hand
    d = min(d, max(hypot(max(0, abs(x) - 1.5), max(0, abs(y + 2.7) - 1.7), z + .75) - .72 - .12 * sm(-.2, .2, sin(y * 3)), -z - 1.7));
    // wrist and cuff
    const r = hypot(x * .94, z * 1.12), c = sm(-.4, 5.5, y); d = smin(d, max(r - 1.65 - 1.35 * c - .16 * sm(-.3, .3, sin(y * 2.6)), -1 - y, y - 9), .35); return d; };
}
// turn a hanging hand so its fingers point along D and its palm faces N, and mesh it about the wrist
function hold(name, f, q, D, N) { const u = v => { const l = hypot(...v); return v.map(c => c / l); }, y = u(D).map(c => -c), k = N[0] * y[0] + N[1] * y[1] + N[2] * y[2], z = u(N.map((c, i) => c - y[i] * k)), x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]]; sculpt(name, (a, b, c) => f(q * (a * x[0] + b * x[1] + c * x[2]), a * y[0] + b * y[1] + c * y[2], a * z[0] + b * z[1] + c * z[2]), [-9, -13, -7, 9, 10, 9], [.27, .27, .27], 26, 1.2, [0, -13, 0]); }
// the clasp that holds the mantle: a boss in a ring of worn rays
const clasp = (x, y, z) => { const q = z * .92 - y * .39, Y = y * .92 + z * .39, r = hypot(x, Y), ray = abs(sin(atan2(x, Y) * 9)); return smin(smax(r - 2.7, abs(q) - .7 - .3 * sm(2.05, 2.2, r) + (r > 1 ? .22 * (1 - ray) * sm(2.1, 1.9, r) : 0), .25), hypot(x, Y, (q - .5) * 1.3) - 1, .12) * .9; };
// where a point of the unposed body ends up once the figure stands as it does
const pose = (x, y, z) => { let a = x, b = y, c = z; for (let i = 0; i < 6; i++) { const t = sm(30, 80, b), g = .075 * t, X = a - 1.3 * sin(b * .04); a += x - (X - g * c); c += z - (c + g * X); b += y - (b + .035 * X * t); } return [a, b, c]; };
// a mourner for the niches, 10 m tall: a hooded cloak with nothing inside the hood
function mourner(seed) {
  const r = dice(seed), a = curve([[-1, 2.75], [0, 2.6], [1, 2.25], [4, 1.95], [6.4, 1.9], [7.6, 1.7], [8.3, 1.05], [10.4, .6]]), b = curve([[-1, 2.3], [0, 2.1], [1, 1.75], [4, 1.5], [6.4, 1.45], [7.6, 1.2], [8.3, .85], [10.4, .6]]), G = garment(200, -1, 10.4, 80, y => { const o = oval(a(y), b(y), 2.2); return o; }); let th = -PI; while (th < PI - .15) { const c = th, top = r() < .5 ? 8.2 : r(3, 6.4), d = r(.2, .38), dr = r(-.03, .03); G.crease(y => c + dr * y, -1, top, y => d * sm(top, top - 3, y), y => .17 - .008 * y, r(-.4, .4)); th += r(.24, .42); } G.done(); const staff = r() < .5, bow = r(.25, .5);
  return (x, y, z) => { let d = G.d(hypot(x, z), atan2(x, z), y); const Z = z - bow * max(0, y - 7.6) * .8 - .1; let h = (hypot(x / .98, (y - 8.9) / 1.22, (Z + .1) / 1.12) - 1) * 1; h = smax(h, -((hypot(x / .55, (y - 8.72) / .85) - 1) * .6 + (Z < .15 ? 9 : 0)), .12); h = min(h, hypot(x, y - 8.8, Z + .15) - .78); d = smin(d, h, .3); // sleeves folded together
    const s = hypot(max(0, abs(x) - .75), (y - 5.7 - .12 * abs(x)) / 1.05, z - 1.35 + .28 * x * x) - .55 - .06 * abs(sin(x * 5)); d = smin(d, s, .3); const q = abs(x) - 1.1; d = smin(d, hypot(q + (y - 5.7) * -.12, max(0, abs(y - 4.9) - .5), z - 1.1) - .42, .35); if (staff) d = min(d, max(hypot(x - .1, z - 2.0) - .14, y - 9.6)); return max(d, -.6 - y); };
}

// ---- stonework, also in metres: a plan (corners as [x, z], anticlockwise seen from above) swept up a moulded profile of [outwards, y]
const flat = (a, b, c) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hypot(...n) || 1; return n.map(v => v / l); };
const quad = (F, a, b, c, d, N) => F.push({ P: [a, b, c, d], N: N || Array(4).fill(flat(a, b, c)[0] || flat(a, b, c)[1] || flat(a, b, c)[2] ? flat(a, b, c) : flat(a, c, d)) });
const make = (name, F, S) => lay(name, F.map(({ P, N }) => { const Q = P.map(p => p.map(v => v / S)); if (P[2] === P[3]) Q[3] = Q[2]; return { P: Q, N }; }));
const outset = (plan, k) => plan.map((p, i) => { const a = plan[(i + plan.length - 1) % plan.length], c = plan[(i + 1) % plan.length], e = (u, v) => { const l = hypot(v[0] - u[0], v[1] - u[1]); return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }, m = e(a, p), n = e(p, c), s = 1 + m[0] * n[0] + m[1] * n[1]; return [p[0] + (m[0] + n[0]) / s * k, p[1] + (m[1] + n[1]) / s * k]; });
function sweep(F, plan, prof, cap = true) { const L = prof.map(([o, y]) => outset(plan, o).map(p => [p[0], y, p[1]])), n = plan.length; for (let j = 0; j + 1 < L.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; quad(F, L[j][i], L[j][k], L[j + 1][k], L[j + 1][i]); } if (cap) { const T = L.at(-1), y = T[0][1], cx = T.reduce((a, p) => a + p[0], 0) / n, cz = T.reduce((a, p) => a + p[2], 0) / n; for (let i = 0; i < n; i++) { const k = (i + 1) % n; F.push({ P: [[cx, y, cz], T[i], T[k], T[k]], N: Array(4).fill([0, 1, 0]) }); } } }
// a block with cut corners; ribs = piers standing out of its four sides: [middle, half width, how far]
const block = (a, b, c, fr = [], sd = []) => { const out = [], side = (p, q, L) => { const l = hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-t[1], t[0]], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], at = (s, o) => [m[0] + t[0] * s + n[0] * o, m[1] + t[1] * s + n[1] * o]; out.push(p); for (const [s, w, o] of L) out.push(at(s - w, 0), at(s - w, o), at(s + w, o), at(s + w, 0)); out.push(q); }; side([-a + c, b], [a - c, b], fr); side([a, b - c], [a, -b + c], sd); side([a - c, -b], [-a + c, -b], fr); side([-a, -b + c], [-a, b - c], sd); return out; };
// a wall panel with a deep arched niche, facing +z, its foot at y = 0 and its face at z = 0
function niche(F, T, w, h, aw, sp, dep) { const q = (...p) => quad(F, ...p.map(T)), R = aw / 2, n = 12, A = i => { const a = PI - i / n * PI; return [cos(a) * R, sp + sin(a) * R]; }; q([-w / 2, 0, 0], [-R, 0, 0], [-R, sp, 0], [-w / 2, sp, 0]); q([R, 0, 0], [w / 2, 0, 0], [w / 2, sp, 0], [R, sp, 0]); for (let i = 0; i < n; i++) { const a = A(i), b = A(i + 1), X = j => j <= 0 ? -w / 2 : j >= n ? w / 2 : a0(j), a0 = j => -w / 2 + w * j / n, Y = h; q([a[0], a[1], 0], [b[0], b[1], 0], [X(i + 1), Y, 0], [X(i), Y, 0]); q([a[0], a[1], -dep], [b[0], b[1], -dep], [b[0], b[1], 0], [a[0], a[1], 0]); q([a[0], 0, -dep], [b[0], 0, -dep], [b[0], b[1], -dep], [a[0], a[1], -dep]); // a raised rim round the arch
    const o = (p, k) => [p[0] * k, sp + (p[1] - sp) * k], c = o(a, 1.16), d = o(b, 1.16); q([a[0], a[1], .35], [b[0], b[1], .35], [d[0], d[1], .35], [c[0], c[1], .35]); q([c[0], c[1], .35], [d[0], d[1], .35], [d[0], d[1], 0], [c[0], c[1], 0]); q([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], .35], [a[0], a[1], .35]); }
  q([-w / 2, sp, 0], [-R, sp, 0], [-w / 2, h, 0], [-w / 2, h, 0]); q([R, sp, 0], [w / 2, sp, 0], [w / 2, h, 0], [w / 2, h, 0]); q([-R, 0, -dep], [-R, 0, 0], [-R, sp, 0], [-R, sp, -dep].slice()); q([R, 0, 0], [R, 0, -dep], [R, sp, -dep], [R, sp, 0]); }
const spin = (cx, cy, cz, a, c = cos(a), s = sin(a)) => p => [cx + p[0] * c + p[2] * s, cy + p[1], cz - p[0] * s + p[2] * c];
// a flat shape [z, y] given thickness along x: buttresses and stair cheeks
function slab(F, T, side, t) { const pts = [side[0], ...side.slice(1).reverse()], n = pts.length, L = pts.map(p => T([-t / 2, p[1], p[0]])), R = pts.map(p => T([t / 2, p[1], p[0]])); for (let i = 1; i + 1 < n; i++) { F.push({ P: [R[0], R[i], R[i + 1], R[i + 1]], N: Array(4).fill(flat(R[0], R[i], R[i + 1])) }, { P: [L[0], L[i + 1], L[i], L[i]], N: Array(4).fill(flat(L[0], L[i + 1], L[i])) }); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(F, L[i], L[j], R[j], R[i]); } }
// part of a turned ring: profile of [radius, y] from angle a to b
function lathe(F, prof, a, b, n, ends) { const at = (p, g) => [sin(g) * p[0], p[1], cos(g) * p[0]]; for (let i = 0; i < n; i++) { const g = a + (b - a) * i / n, h = a + (b - a) * (i + 1) / n; for (let j = 0; j + 1 < prof.length; j++) { const p = prof[j], q = prof[j + 1], dr = q[0] - p[0], dy = q[1] - p[1], l = hypot(dr, dy), N = k => [sin(k) * dy / l, -dr / l, cos(k) * dy / l]; quad(F, at(p, g), at(p, h), at(q, h), at(q, g), [N(g), N(h), N(h), N(g)]); } } if (ends) for (const [g, s] of [[a, 1], [b, -1]]) for (let j = 1; j + 1 < prof.length; j++) { const P = [at(prof[0], g), at(prof[j], g), at(prof[j + 1], g)]; if (s < 0) P.reverse(); P.push(P[2]); F.push({ P, N: Array(4).fill(flat(...P)) }); } }

const TOP = 1.45; let built = null;
function carve() {
  if (built) return built; const t0 = performance.now(), n0 = INDEX.length;
  const g = guardian(); sculpt('mstbody', g, [-29, -1.8, -23, 31, 93.5, 25], [.56, .74, .56], 112, 4.5, [0, 0, 0], 2.2, 2);
  sculpt('msthead', (x, y, z) => HEAD * head(x / HEAD, 90 + (y - 90) / HEAD, z / HEAD), [-12, 84.4, -13, 12, 113.5, 12], [.3, .3, .3], 32, 2, [0, 85, 0], 2);
  // hands: the right one hangs with its palm to the thigh, the left is held out a little and open
  hold('msthand0', gauntlet(.30, .05), -1, [-.10, -1, .16], [1, 0, .25]); hold('msthand1', gauntlet(.16, .12), 1, [.30, -.86, .42], [-.45, .3, .85]);
  sculpt('mstclasp', clasp, [-3.4, -3.4, -2.4, 3.4, 3.4, 2.8], [.17, .17, .17], 8, .7, [0, -3.4, 0]);
  for (let i = 0; i < 3; i++) sculpt('mstmourn' + i, mourner(911 + i * 77), [-3.4, -.8, -3, 3.4, 10.6, 3.4], [.28, .32, .28], 11, 1);
  const fig = performance.now() - t0;
  stones(); built = { ms: performance.now() - t0, fig, tris: (INDEX.length - n0) / 3 }; if (globalThis.process?.env?.MST) console.log(built); return built;
}
function stones() {
  // the lowest and widest storey: leaning walls, buttresses, a heavy string course
  let F = []; const low = block(35, 31, 9, [[-21, 1.5, 2.2], [-13, 1.5, 2.2], [13, 1.5, 2.2], [21, 1.5, 2.2]], [[-15, 1.5, 2.2], [-5, 1.5, 2.2], [5, 1.5, 2.2], [15, 1.5, 2.2]]);
  sweep(F, block(37, 33, 9.6), [[3.4, 0], [3.4, 1.5], [2.9, 2], [2.2, 2.2], [0, 2.3]]); sweep(F, low, [[2, 2.2], [1.9, 2.4], [.7, 10.6], [1.5, 11.2], [1.7, 11.3], [1.7, 12.3], [1.1, 12.6], [.3, 12.7], [.3, 13.7], [-.4, 14]]); make('mstlow', F, 100);
  // second storey: a plain core behind arched niches, piers between them, and the band above
  F = []; sweep(F, block(27.4, 23.4, 4), [[0, 13], [0, 27]], false); const P = [];
  for (const [cx, cz, a, list] of [[0, 27, 0, [-18, -9, 0, 9, 18]], [0, -27, PI, [-18, -9, 0, 9, 18]], [31, 0, PI / 2, [-13.5, -4.5, 4.5, 13.5]], [-31, 0, -PI / 2, [-13.5, -4.5, 4.5, 13.5]]]) for (const s of list) { const T0 = spin(cx, 14, cz, a), T = p => T0([p[0] + s, p[1], p[2]]); niche(F, T, 9, 12.6, 5.6, 6.6, 3.2); }
  for (const [a, b] of [[27, 25], [-27, 25], [27, -25], [-27, -25]]) { const T = p => [a + p[0] * 1, 14 + p[1], b + p[2]]; const q = [[-4.6, 4.1], [4.1, 4.1], [4.1, -4.1], [-4.6, -4.1]].map(([x, z]) => [a + x * Math.sign(a), b + z * Math.sign(b)]); if (a * b < 0) q.reverse(); sweep(F, q, [[.6, 13.5], [.6, 15.2], [.2, 15.6], [-.5, 25.4], [-.1, 25.8], [-.1, 26.6]]); }
  for (const [n, z, w, turn] of [[4, 27, 9, 0], [4, 27, 9, PI], [3, 31, 9, PI / 2], [3, 31, 9, -PI / 2]]) for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2) * w; slab(F, (T => p => T([p[0] + s, p[1], p[2]]))(spin(0, 14, 0, turn)), [[z - .5, 0], [z + 2, 0], [z + 2, 1.4], [z + 1.6, 1.7], [z + .9, 10.6], [z + .3, 12.4], [z - .5, 12.4]], 1.9); }
  sweep(F, block(31, 27, 3), [[-1, 26.4], [1.4, 26.6], [1.8, 27.2], [1.8, 28.2], [.9, 28.8], [.2, 29], [-1.6, 30], [-4, 30.2]]); make('mstmid', F, 100);
  // the shaft: tall slots between piers
  F = []; const slots = (n, w, p) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * w, w * p, 1.5]); sweep(F, block(24, 20, 4, slots(6, 6.2, .3), slots(5, 6.2, .3)), [[1, 29.6], [1, 30.8], [.6, 31.3], [.4, 31.4], [-.3, 38.6]]);
  sweep(F, block(25.2, 21.2, 4, slots(22, 1.9, .29).map(v => [v[0], v[1], .55]), slots(18, 1.9, .29).map(v => [v[0], v[1], .55])), [[-.25, 36.3], [.05, 36.5], [.1, 38.7]], false);
  // the great cornice the figure stands on
  sweep(F, block(26.4, 22.4, 5), [[-1, 38.3], [.6, 38.6], [1, 39.4], [2.4, 40.4], [2.8, 40.6], [2.8, 42.4], [2.3, 42.8], [1.4, 43], [1.2, 43.5], [-1.2, 44], [-2, 44]]); make('mstshaft', F, 100);
  // corner towers and the gate
  F = []; const oct = (r, x = 0, z = 0) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * 2 * PI; return [x + sin(a) * r, z + cos(a) * r]; }); sweep(F, oct(5), [[1, 0], [1, 2], [.4, 2.6], [-.6, 14.6], [.3, 15.4], [.5, 15.6], [.5, 16.8], [-.3, 17], [-1.4, 17.2], [-1.8, 22], [-1.2, 22.6], [-1.2, 23.4], [-2.4, 23.8], [-2.6, 27], [-2.2, 27.3], [-2.2, 28], [-3.2, 28.5], [-3.9, 34], [-4.6, 36]]); make('msttower', F, 40);
  F = []; const gate = [[-8.6, -5], [-8.6, 3.2], [-5, 3.2], [-5, 3.21], [5, 3.21], [5, 3.2], [8.6, 3.2], [8.6, -5]].filter((_, i) => i !== 3 && i !== 4); { const T = p => [p[0], p[1], p[2] + 4.2]; niche(F, T, 11, 15, 6.4, 8.6, 4.2); for (const q of [-1, 1]) { const x = q * 7, pl = [[x - 1.9, 5.4], [x + 1.9, 5.4], [x + 1.9, -5], [x - 1.9, -5]]; sweep(F, pl, [[.6, 0], [.6, 5.6], [.1, 6.2], [-.4, 14], [.2, 14.6], [.2, 15.4], [-.3, 15.8], [-.3, 17.6], [-1.8, 20.2]]); } sweep(F, [[-5.4, 4.6], [5.4, 4.6], [5.4, -5], [-5.4, -5]], [[-.3, 14.4], [.5, 14.8], [.5, 16], [0, 16.4], [-1.2, 18.4], [-4, 19.6]]); for (const r of [3.6, 4.4]) for (let i = 0; i < 12; i++) { const a = i / 12 * PI, b = (i + 1) / 12 * PI, p = (g, k, z) => [cos(g) * k, 8.6 + sin(g) * k, z], z = 4.2 + (r > 4 ? .9 : .5); quad(F, p(a, r, z), p(a, r + .55, z), p(b, r + .55, z), p(b, r, z)); quad(F, p(a, r + .55, z), p(a, r + .55, 4.2), p(b, r + .55, 4.2), p(b, r + .55, z)); quad(F, p(a, r, 4.2), p(a, r, z), p(b, r, z), p(b, r, 4.2)); } } make('mstgate', F, 40);
  // great leaning buttresses that tie the storeys together
  F = []; slab(F, p => p, [[-7, 0], [3, 0], [3, 1.6], [2.2, 2.4], [1.2, 9], [.6, 9.6], [-1.6, 14.6], [-2, 15.6], [-5, 21.6], [-7, 23]], 2.2); make('mstfin', F, 50);
  // the round terrace: eight broad steps, and the wide stair up to the gate between its cheeks
  F = []; const pr = []; for (let i = 0; i < 8; i++) { const r = 58 - i * .62; pr.push([r, .1 + i * .16], [r, .1 + (i + 1) * .16 + .01]); } pr.push([1, TOP]); lathe(F, pr, 0, 2 * PI, 120); make('mstround', F, 120);
  F = []; const n = 30, H = 5.2, z1 = 11.4; for (let i = 0; i < n; i++) { const y = H * i / n, Y = H * (i + 1) / n, z = z1 * (1 - i / n), Z = z1 * (1 - (i + 1) / n); quad(F, [-6.4, y, z], [6.4, y, z], [6.4, Y, z], [-6.4, Y, z]); quad(F, [-6.4, Y, z], [6.4, Y, z], [6.4, Y, Z], [-6.4, Y, Z]); } for (const x of [-7.3, 7.3]) slab(F, p => [p[0] + x, p[1], p[2]], [[-1, 0], [13.4, 0], [13.4, 1.7], [9.4, 1.7], [9.4, 3.5], [5.2, 3.5], [5.2, 5.3], [1.4, 5.3], [1.4, 7], [-1, 7]], 1.8); make('mststair', F, 40);
  // a low curved wall with a coping and a seat
  F = []; lathe(F, [[51.6, 0], [51.6, 1], [51.75, 1.05], [51.75, 1.3], [50.7, 1.36], [50.7, 1.05], [50.85, 1], [50.85, .5], [50.1, .48], [50.1, .36], [50.3, .3], [50.3, 0]], -.27, .27, 18, true); make('mstwall', F.map(f => ({ N: f.N, P: f.P.map(p => [p[0], p[1], p[2] - 50]) })), 40);
}
export function statue(ctx) {
  carve(); const { F, sub, at, K, Y, STATUE: S } = ctx, { rnd, pick } = K, f = sub(S.u, S.v), y0 = Y + .1, base = y0 + 1.35, FIG = [.085, .095, .10], A = [.225, .24, .25], B = [.19, .205, .215], DK = [.17, .18, .19], dim = [1, .78, .52];
  const put = (name, s, x, y, z, mat, c, o) => f(name, x, y, z, s, s, s, mat, c, o), foot = Y + S.plinth;
  put('mstbody', 112, 0, foot, 0, 'figure', FIG, { seed: .37 }); const neck = pose(0, 90, .6); put('msthead', 32, neck[0], foot + neck[1] - 5, neck[2], 'figure', FIG, { seed: .37 });
  const pin = pose(-.4, 82.8, 12.3); put('mstclasp', 8, pin[0], foot + pin[1] - 3.4, pin[2], 'figure', FIG, { seed: .37 });
  ARMS.forEach((A, i) => { const [x, y, z] = pose(...A.W); put('msthand' + i, 26, x, foot + y - 13, z, 'figure', FIG, { seed: .37 }); });
  // the stones of the plinth, storey on storey
  put('mstround', 120, 0, Y, 0, 'stone', A); put('mstlow', 100, 0, y0 + TOP - .1, 0, 'stone', B, { seed: .2 }); put('mstmid', 100, 0, Y + 1.35, 0, 'stone', A, { seed: .6 }); put('mstshaft', 100, 0, Y, 0, 'stone', B, { seed: .4 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) put('msttower', 40, a * 32, base - .1, b * 28, 'stone', A, { seed: .5 + a * .2 + b * .1 });
  for (const b of [0, 1]) for (const x of [-13.5, 13.5]) put('mstfin', 50, x, Y + 15.3, b ? -28 : 28, 'stone', B, { turn: b * PI }); for (const a of [-1, 1]) for (const z of [-9, 9]) put('mstfin', 50, a * 32, Y + 15.3, z, 'stone', B, { turn: a * PI / 2 });
  // mourners in the niches, each lit faintly from the floor
  let i = 0; for (const [cx, cz, a, list] of [[0, 27, 0, [-18, -9, 0, 9, 18]], [0, -27, PI, [-18, -9, 0, 9, 18]], [31, 0, PI / 2, [-13.5, -4.5, 4.5, 13.5]], [-31, 0, -PI / 2, [-13.5, -4.5, 4.5, 13.5]]]) for (const u of list) { const T = spin(cx, 0, cz, a), p = T([u, 0, -1.7]), q = T([u, 0, -.35]); put('mstmourn' + i++ % 3, 11 * rnd(.80, .86), p[0], Y + 15.75, p[2], 'figure', [.10, .11, .115], { turn: a + rnd(-.16, .16), seed: rnd() }); f('box', p[0], Y + 15.3, p[2], 3.8, .5, 3.8, 'stone', DK, { turn: a }); f('box', q[0], Y + 15.36, q[2], 2.6, .12, .3, 'glow', dim, { seed: .5, turn: a }); }
  // the gate: stairs up to a dark door with a thread of light round it
  const G = base - .1, sill = G + 5.2; f('box', 0, G, 33, 18.4, 5.2, 9.4, 'stone', B); put('mstgate', 40, 0, sill, 32, 'stone', A); put('mststair', 40, 0, G, 37.6, 'stone', A);
  f('box', 0, sill, 32.35, 5.6, 9.6, .5, 'armor', [.13, .14, .15]); for (const q of [-1, 1]) { f('box', q * 1.42, sill, 32.7, 2.5, 8.6, .3, 'armor', DK); f('box', q * 2.95, sill, 32.75, .12, 8.4, .12, 'glow', dim, { seed: 1.2 }); f('box', q * 7.3, G + 7, 39.6, 1, .3, 1, 'armor', DK); f('box', q * 7.3, G + 7.3, 39.6, .6, .9, .6, 'glow', dim, { seed: 1.5 }); f('box', q * 7.3, G + 8.2, 39.6, .9, .16, .9, 'armor', DK); f('box', q * 5.4, G + 2.6, 43.4, .06, .08, 11, 'plain', DK); }
  // the terrace: curved walls with a seat, bollards round the foot of the steps, floodlights that wash the stone
  const on = (a, r0) => [sin(a) * r0, cos(a) * r0]; for (const a of [.75, 1.98, 2.56, -.75, -1.98, -2.56]) { const [x, z] = on(a, 50); put('mstwall', 40, x, base - .1, z, 'stone', A, { turn: a }); }
  for (let k = 0; k < 84; k++) { const [x, z] = on((k + .5) / 84 * 2 * PI, 60); f('cyl', x, Y, z, .42, .95, .42, 'armor', DK); if (k % 3 === 0) f('cyl', x, Y + .74, z, .46, .07, .46, 'glow', dim, { seed: .9 }); }
  for (const a of [.42, .95, 1.5, 2.2, 2.9, -.42, -.95, -1.5, -2.2, -2.9]) { const [x, z] = on(a, 47.6); f('box', x, base, z, 1.9, .3, 1, 'armor', DK, { turn: a }); f('box', x, base + .3, z, 1.6, .5, .7, 'armor', DK, { turn: a }); f('box', x, base + .8, z, 1.3, .06, .45, 'glow', dim, { seed: 1.1, turn: a }); }
  const lamp = (x, y, z, r, c, k, soft) => { const [X, Z] = at(S.u + x, S.v - z); K.light(X, y, Z, r, c, k, { soft }); }; lamp(-32, foot + 8, 46, 125, [1, .91, .80], 4000, 24); lamp(34, foot + 4, 44, 120, [.92, .95, 1], 2300, 24); lamp(0, G + 10, 43, 46, [1, .76, .5], 160, 10); lamp(0, G + 8, -46, 60, [.85, .92, 1], 160, 10);
  // people climbing the stair, sitting, looking up
  const calm = () => { for (;;) { const s = rnd(1.02, 1.98); if (s * 62 % 1 > .36 && s * 44 % 1 > .36) return s; } }, rows = [], who = (x, y, z, a) => { const [X, Z] = at(S.u + x, S.v - z), k = rnd(.93, 1.06); rows.push([X, y, Z, a, .58 * k, 1.78 * k, .4 * k, 22, ...pick([[.05, .055, .065], [.08, .085, .095], [.11, .10, .09], [.06, .075, .09], [.08, .055, .05], [.13, .135, .14]]), calm()]); };
  for (let k = 0; k < 9; k++) { const n = 1 + (rnd(28) | 0); who(rnd(-5, 5), G + 5.2 * n / 30, 37.6 + 11.4 * (1 - (n - .5) / 30), pick([0, PI]) + rnd(-.3, .3)); } for (let k = 0; k < 60; k++) { const a = rnd(-PI, PI) * pick([.3, .6, 1]), [x, z] = on(a, rnd(46.5, 49)); if (abs(x) < 9 && z > 0) continue; who(x, base - .1, z, a + PI + rnd(-.9, .9)); }
  { const [X, Z] = at(S.u, S.v); K.folk(X, Y + 3, Z, 56, rows); }
}
