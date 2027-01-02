// The Under City's rock: one closed skin round the whole cave, drawn out of a distance field so that folds, ledges, arches and boulders all grow into each other.
import { VERT, INDEX, MESH } from '../meshes.js'; import { sm, lerp } from './under-base.js';
import { ARCHES, hall, mid, half, level, from, TO, TOP, STEP, LOCK, CROSS, TEAR, DOMES, crown, cliff } from './under-plan.js';
const { abs, min, max, hypot, floor, sin, cos, sqrt, PI } = Math;
// smooth value noise from a small table; about 0 to 1
const T = new Float32Array(4096); { let s = 90731; for (let i = 0; i < 4096; i++) { s = s * 16807 % 2147483647; T[i] = s / 2147483647; } }
const h3 = (i, j, k) => T[(i * 73 + j * 1361 + k * 2749) & 4095], ease = t => t * t * (3 - 2 * t);
function N(x, y, z) { const i = floor(x), j = floor(y), k = floor(z), a = ease(x - i), b = ease(y - j), c = ease(z - k), f = (q) => { const p = h3(i, j, q), r = h3(i, j + 1, q); return (p + (h3(i + 1, j, q) - p) * a) * (1 - b) + (r + (h3(i + 1, j + 1, q) - r) * a) * b; }; return f(k) * (1 - c) + f(k + 1) * c; }
const N2 = (x, z) => { const i = floor(x), k = floor(z), a = ease(x - i), c = ease(z - k), p = h3(i, 7, k), q = h3(i, 7, k + 1); return (p + (h3(i + 1, 7, k) - p) * a) * (1 - c) + (q + (h3(i + 1, 7, k + 1) - q) * a) * c; };
// ---- the things that stand in the cave. Pale rounded stones [u, v, half width, height, half depth]; spines from floor to vault [u, v, r]
export const PALE = [[-186, 128, 37, 104, 34], [-98, 178, 14, 33, 13], [-222, 74, 26, 52, 24], [-236, 196, 30, 78, 30], [196, 96, 24, 58, 22], [238, 176, 34, 92, 32], [168, 146, 13, 27, 13], [-128, -52, 15, 24, 14], [226, 252, 22, 50, 24]];
const SPINES = [[-318, 452, 30], [342, 520, 34], [-352, 880, 36], [346, 840, 30], [-268, 262, 28], [292, 236, 30], [-236, 1196, 20], [238, 1262, 22], [-214, -120, 26], [216, -84, 22], [-228, -560, 30], [232, -500, 28], [-262, -905, 34], [250, -870, 30], [196, -1130, 26], [-150, -1190, 22], [-176, -745, 20]];
const DROPS = []; { let s = 51; const r = (a, b) => { s = s * 16807 % 2147483647; return a + (b - a) * s / 2147483647; }; for (let i = 0; i < 74; i++) { const v = i < 14 ? r(-250, 30) : r(40, 1380), { a, h } = hall(v), u = r(-.74, .74) * a, top = h * (1 - (abs(u) / a) ** 1.8) ** .526, len = min(top * .42, r(26, 60) + (r(0, 1) < .22 ? r(30, 90) : 0)); DROPS.push([u, v, r(.13, .24) * len + 4, top + 8, len + 8]); } for (let i = 0; i < 40; i++) { const v = r(-1240, -270), { a, h } = hall(v), u = r(-.74, .74) * a, top = h * (1 - (abs(u) / a) ** 1.8) ** .526, len = min(top * .42, r(26, 60) + (r(0, 1) < .3 ? r(30, 90) : 0)); DROPS.push([u, v, r(.13, .24) * len + 4, top + 8, len + 8]); } }
// ---- the floor, kept as a map: a bed under the water, sand banks round the pool, and shelves cut for the terraces
const STEPF = 6, U0 = -480, V0 = -1380, NU = 161, NV = 519, FLOOR = new Float32Array(NU * NV), CLEAR = new Float32Array(NU * NV);
const back = (u, v) => { const q = u < mid(v) ? -1 : 1; let w = v, O = 0; for (let i = 0; i < 5; i++) { const c = mid(w + .5) - mid(w - .5), l = hypot(1, c); O = q * (u - mid(w)) * l; w = v + q * O * c / l; } return [q, O - half(w), w]; };
export function shoreE(u, v) { return abs(u - mid(v)) - half(v) + (v < 292 ? 26 * (N2(u / 47 + 9, v / 47) - .5) * (1 - sm(250, 292, v)) : 0); }
function bed(u, v) {
  const [q, o, w] = back(u, v); let clear = 0, y;
  const e = max(shoreE(u, v), -1262 - v), bank = 1 + min(e, 110) * .052 + 4.5 * sm(20, 120, e) * N2(u / 60, v / 60) + sm(120, 210, e) * 9;
  y = e > 0 ? lerp(-1.2, bank, sm(0, 16, e)) : max(-8, -1.2 + e * .55);
  if (e > -9 && v < 330) y = lerp(y, e > -2 ? 4.7 : -6, sm(262, 300, v) * (o < 170 ? 1 : 0));
  if (v > LOCK - 4 && v < CROSS.v1 + 20 || v > 1040 && o > 12) { y = 22; clear = 24 + 78; if (abs(u) > CROSS.u1 + 16 || v > CROSS.v1 + 8) clear = 0; }
  if (o > -4 && o < 230 && w > 288 && w < TO + 6) { const k = min(TOP, max(0, floor((o - 16) / STEP))), lv = level(q, k); if (w > from(q, k) + 2) { y = o < 14 ? -4 : lv - 2; if (o < TOP * STEP + 52) clear = level(q, min(TOP, max(0, floor(o / STEP)))) + 66; } else { let j = k; while (j > 0 && w <= from(q, j) + 2) j--; y = o < 14 ? (w > from(q, 0) ? -4 : y) : max(y, 3.5, lerp(3.5, 9, sm(20, 150, o))); clear = level(q, k) + 40; } }
  else if (v > 288 && v < LOCK && o <= -4) y = -8;
  // The 6 m bed grid is resampled into 8 m rock cells. Continue the
  // submerged trench one cell behind the concrete apron. Otherwise the
  // interpolation seals both spillways with a steep triangular bank.
  if (v >= LOCK - 16 && v <= LOCK + 14 && abs(u) <= 36) {
    y = -8;
    clear = CROSS.y + 78;
  }
  // outside: a sill under the arch, a slope down to the harbour shelf, then the sea bed
  if (v > CROSS.v1 + 8) { clear = 0; y = v < 1560 ? lerp(22, 4.2, sm(1486, 1556, v)) : lerp(4.2, -9, sm(1622, 1668, v)); }
  return [y, clear];
}
for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const [y, c] = bed(U0 + i * STEPF, V0 + j * STEPF); FLOOR[j * NU + i] = y; CLEAR[j * NU + i] = c; }
const read = (A, u, v) => { const x = min(NU - 1.001, max(0, (u - U0) / STEPF)), z = min(NV - 1.001, max(0, (v - V0) / STEPF)), i = floor(x), j = floor(z), a = x - i, b = z - j, k = j * NU + i; return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + NU] * (1 - a) + A[k + NU + 1] * a) * b; };
// height of the ground: the bed under water, sand, or the rock below the city's paving
export const floorAt = (u, v) => read(FLOOR, u, v);
// ---- the open space without its folds: metres to the rock, positive in the air
const HA = [], HH = []; for (let v = -1380; v <= 1740; v += 2) { let w = v; if (v > 1176) { const s = 46, t = (v - 1176) / s, i = floor(t); w = 1176 + (i + sm(.72, 1, t - i)) * s; } const q = hall(min(w, 1454)); HA.push(q.a); HH.push(q.h); }
const near = (u, v, m) => ({ pale: PALE.filter(p => abs(p[0] - u) < 3 * p[2] + m && abs(p[1] - v) < 3 * p[4] + m), spines: SPINES.filter(p => abs(p[0] - u) < 130 + m && abs(p[1] - v) < 130 + m), drops: DROPS.filter(p => abs(p[0] - u) < p[2] + 36 + m && abs(p[1] - v) < p[2] + 36 + m), domes: DOMES.filter(o => hypot(o.u - u, o.v - v) < o.r * 2.6 + m) }), ALLOF = { pale: PALE, spines: SPINES, drops: DROPS, domes: DOMES }, off = v => 74 * sm(1190, 1420, v);
const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * .25; };
// L: the drops, spines and stones near this spot; X, H: how far across and up the section it is; f, c: ground and cleared height. All optional: the mesh works them out once per column.
function base(u, y, v, L = ALLOF, X, H, f = floorAt(u, v), c = read(CLEAR, u, v)) {
  const x = min(1558.9, max(0, (v + 1380) / 2)), i = floor(x), t = x - i, a = HA[i] + (HA[i + 1] - HA[i]) * t, h = HH[i] + (HH[i + 1] - HH[i]) * t, Yp = max(y, 0);
  let d = (1 - ((X ?? (abs(u - off(v)) / a) ** 1.8) + (H ?? (Yp / h) ** 1.9)) ** .54) * min(a, h) * .95; d = min(d, v + 1330, 1452 - v);
  // arches: narrow ribs that cross the vault one behind another
  if ((v > 60 || v < -270) && v < 1180 && y > 90) { const up = sm(120, 230, y); for (const [c, w, k] of [[118, 15, 24], [262, 20, 34], [540, 17, 36], [742, 15, 26], [968, 19, 42], [1064, 13, 26], [-305, 17, 34], [-735, 22, 40], [-1010, 15, 28]]) { const e = abs(v - c); if (e < w * 2.4) d -= k * up * (1 - sm(w * .45, w * 1.3, e)); } }
  if (y < 380 && y > -20) for (const [p, q, rx, H, rz] of L.pale) { const x1 = (u - p) / rx, z1 = (v - q) / rz; if (abs(x1) < 3 && abs(z1) < 3) { const yy = y / H, wide = 1 + .22 * (1 - yy); d = min(d, (sqrt((x1 * x1 + z1 * z1) / (wide * wide) + yy * yy) - 1) * min(rx, rz)); } }
  for (const [p, q, r] of L.spines) { const x1 = u - p, z1 = v - q; if (abs(x1) < 130 && abs(z1) < 130) { const f = min(1, Yp / (h * .8)), g = 2 * f - .9; d = min(d, hypot(x1, z1) - r * (.72 + 1.15 * g * g * g * g + (f < .3 ? .5 * (.3 - f) : 0))); } }
  if (y > 60) for (const [p, q, r, top, len] of L.drops) { const f = (top - y) / len; if (f < 1.3) { const x1 = u - p, z1 = v - q; if (abs(x1) < 70 && abs(z1) < 70) d = min(d, hypot(x1, z1) - r * max(0, 1 - f) ** .75 + max(0, f - 1) * len); } }
  // the tear and the bright room behind it
  if (v > 1330) { const ty = (y - TEAR.y0) / (TEAR.y1 - TEAR.y0), w = ty < 0 ? TEAR.half * .86 : ty > 1 ? -(ty - 1) * 90 : TEAR.half * (1 - ty) ** .62 * (.86 + .5 * ty) , lean = 9 * sin(ty * 3.4); d = max(d, min((w - abs(u - TEAR.u - lean)) * .9, v - 1395, 1530 - v)); for (const [c, w, y0, y1] of ARCHES) { const t = (y - y0) / (y1 - y0), e = t < 0 ? w + t * 70 : t > 1 ? (1 - t) * 60 : w * (1 - t) ** .5; d = max(d, min((e - abs(u - c)) * .9, v - 1385, 1530 - v)); } }
  // domes in the roof, each broken through to the sky
  if (y > 60) for (const o of L.domes) { const R = o.r * 1.5, H = (o.top - o.foot) / .745, q = hypot((u - o.u) / R, (v - o.v) / R, (y - o.foot) / H); if (q < 1.7) d = max(d, (1 - q) * R); }
  // open air over the mountain and off its sea cliff
  d = max(d, y - crown(u, v), (v - cliff(u, y)) * .9);
  if (c > 0) d = smax(d, min(c - y, 40), 14);
  return min(d, (y - f) * .95);
}
// Asked very often, so it is read from a 10 m grid worked out once.
const AS = 10, AU = -470, AY = -20, AV = -1380, AN = 95, AM = 66, AK = 312; let AIR = null;
function survey() { AIR = new Float32Array(AN * AM * AK); for (let k = 0; k < AK; k++) for (let i = 0; i < AN; i++) { const u = AU + i * AS, v = AV + k * AS, L = near(u, v, 0), f = floorAt(u, v), c = read(CLEAR, u, v); for (let j = 0; j < AM; j++) AIR[(k * AN + i) * AM + j] = base(u, AY + j * AS, v, L, undefined, undefined, f, c); } }
export function air(u, y, v) { if (!AIR) survey(); const x = min(AN - 1.001, max(0, (u - AU) / AS)), e = min(AM - 1.001, max(0, (y - AY) / AS)), z = min(AK - 1.001, max(0, (v - AV) / AS)), i = x | 0, j = e | 0, k = z | 0, a = x - i, b = e - j, c = z - k, o = (k * AN + i) * AM + j, p = o + AM, q = o + AN * AM, s = q + AM, A = AIR; return ((A[o] * (1 - b) + A[o + 1] * b) * (1 - a) + (A[p] * (1 - b) + A[p + 1] * b) * a) * (1 - c) + ((A[q] * (1 - b) + A[q + 1] * b) * (1 - a) + (A[s] * (1 - b) + A[s + 1] * b) * a) * c; }
// ---- and with them: tall folds down the walls, finer flutes, broken level ledges in the dark outer chamber
function rock(u, y, v, L, X, H, f, c) {
  const d = base(u, y, v, L, X, H, f, c); if (d > 36 || d < -32) return d; const wall = sm(3, 26, y - f) * (c > 0 ? sm(-22, 6, y - c) : 1); if (wall <= 0) return d;
  const front = (1 - sm(20, 78, v)) * sm(-330, -270, v), wx = 26 * N(u / 120, y / 170, v / 120), a = N(u / 41 + wx / 41, y / 420, v / 41), b = N(u / 17 + 5, y / 150, v / 17 + wx / 60), crease = 1 - abs(2 * a - 1);
  let k = 30 * (crease * crease - .32) * (1 - .35 * front) + 8 * (b - .5) + 9 * (N(u / 70, y / 60, v / 70) - .5);
  if (front > 0) { const bed = y / 15 + 1.6 * N(u / 58, .5, v / 58), s = bed - floor(bed), jag = N2(floor(bed) * 7.3 + u / 13, v / 13 + floor(bed) * 3.1); k += front * (17 * (s < .68 ? sm(0, .68, s) * .35 : 1) * (jag > .3 ? jag * 1.25 : .1) - 5); }
  let tame = 1; for (const [p, q, rx, , rz] of L.pale) { const e = hypot((u - p) / rx, (v - q) / rz); if (e < 2.3) tame = min(tame, lerp(rx < 20 ? .08 : .2, 1, sm(1.25, 2.3, e))); } if (v > 1380 && v < 1450 && y < 240) tame = min(tame, .4); for (const o of L.domes) if (hypot(u - o.u, v - o.v) < o.r * 1.7) tame = min(tame, .5); if (y > crown(u, v) - 14) tame = min(tame, .3);
  return d - min(k * wall * tame, max(2, (y - f) * .7)); // never so deep that a ledge breaks off over open ground
}
export function cave(C) {
  const line = (a, b, s) => { const o = []; for (let v = a; v <= b + 1e-6; v += s) o.push(v); return o; }, U = line(-462, 462, 7), Yg = line(-13, 618, 6.5), Vg = [...line(-1350, -350, 8), ...line(-345, 90, 5), ...line(98, 1722, 8)], nu = U.length, ny = Yg.length, nv = Vg.length, D = new Float32Array(nu * ny * nv).fill(-60), B = 4, at = (i, j, k) => (k * ny + j) * nu + i;
  // a coarse look first: only blocks that may hold a surface are worked out properly
  const at4 = (A, n) => A[min(A.length - 1, n + 2)], sec = v => { const x = min(1558.9, max(0, (v + 1380) / 2)), i = floor(x), t = x - i; return [lerp(HA[i], HA[i + 1], t), lerp(HH[i], HH[i + 1], t)]; }, Sv = Vg.map(sec), FC = new Float32Array(nu * nv), CC = new Float32Array(nu * nv), XC = new Float32Array(nu * nv), HC = new Float32Array(ny * nv);
  for (let k = 0; k < nv; k++) { const [a, h] = Sv[k], o = off(Vg[k]); for (let i = 0; i < nu; i++) { const q = k * nu + i; FC[q] = floorAt(U[i], Vg[k]); CC[q] = read(CLEAR, U[i], Vg[k]); XC[q] = (abs(U[i] - o) / a) ** 1.8; } for (let j = 0; j < ny; j++) HC[k * ny + j] = (max(Yg[j], 0) / h) ** 1.9; }
  for (let k = 0; k < nv; k += B) for (let i = 0; i < nu; i += B) { const u0 = at4(U, i), w0 = at4(Vg, k), L = near(u0, w0, 16), f0 = floorAt(u0, w0), c0 = read(CLEAR, u0, w0);
    for (let j = 0; j < ny; j += B) { const d = base(u0, at4(Yg, j), w0, L, undefined, undefined, f0, c0), full = d < 52 && d > -48; if (!full && d < 0) continue;
      for (let c = k; c < min(nv, k + B); c++) for (let b = j; b < min(ny, j + B); b++) for (let a = i; a < min(nu, i + B); a++) { const q = c * nu + a; D[at(a, b, c)] = b === 0 ? -8 : full ? rock(U[a], Yg[b], Vg[c], L, XC[q], HC[c * ny + b], FC[q], CC[q]) : d; } } }
  // surface nets: one point in every cell the surface passes through, joined across the cells round each crossed edge
  const ID = new Int32Array(nu * ny * nv).fill(-1), v0 = VERT.length / 6; let n = 0; const O = [0, 1, nu, nu + 1, nu * ny, nu * ny + 1, nu * ny + nu, nu * ny + nu + 1];
  for (let k = 0; k + 1 < nv; k++) for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nu; i++) { const o = at(i, j, k); let s = 0; for (let q = 0; q < 8; q++) if (D[o + O[q]] > 0) s++; if (!s || s === 8) continue;
    let x = 0, y = 0, z = 0, m = 0; const e = (a, b, ax) => { const p = D[o + O[a]], q = D[o + O[b]]; if (p > 0 === q > 0) return; const t = p / (p - q); x += (a & 1) + (ax === 0 ? t : 0); y += (a >> 1 & 1) + (ax === 1 ? t : 0); z += (a >> 2) + (ax === 2 ? t : 0); m++; };
    e(0, 1, 0); e(2, 3, 0); e(4, 5, 0); e(6, 7, 0); e(0, 2, 1); e(1, 3, 1); e(4, 6, 1); e(5, 7, 1); e(0, 4, 2); e(1, 5, 2); e(2, 6, 2); e(3, 7, 2); x /= m; y /= m; z /= m;
    const c = q => D[o + O[q]], du = U[1] - U[0], dy = Yg[1] - Yg[0], dv = Vg[k + 1] - Vg[k], l2 = (a, b, t) => a + (b - a) * t;
    let gx = l2(l2(c(1) - c(0), c(3) - c(2), y), l2(c(5) - c(4), c(7) - c(6), y), z) / du, gy = l2(l2(c(2) - c(0), c(3) - c(1), x), l2(c(6) - c(4), c(7) - c(5), x), z) / dy, gz = l2(l2(c(4) - c(0), c(5) - c(1), x), l2(c(6) - c(2), c(7) - c(3), x), y) / dv; const l = hypot(gx, gy, gz) || 1;
    ID[o] = n++; VERT.push(C.CX + U[i] + x * du, C.Y + Yg[j] + y * dy, C.CZ - Vg[k] - z * dv, gx / l, gy / l, -gz / l); }
  const tiles = new Map(), quad = (a, b, c, d, i, j, k) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; const key = [i / 33 | 0, j / 42 | 0, k / 28 | 0].join('_'); let t = tiles.get(key); if (!t) tiles.set(key, t = []); const p = q => (v0 + q) * 6, A = p(a), Bq = p(b), Cq = p(c), Dq = p(d), e = (s, r, m) => VERT[s + m] - VERT[r + m], ux = e(Cq, A, 0), uy = e(Cq, A, 1), uz = e(Cq, A, 2), wx = e(Dq, Bq, 0), wy = e(Dq, Bq, 1), wz = e(Dq, Bq, 2), g = (uy * wz - uz * wy) * VERT[A + 3] + (uz * wx - ux * wz) * VERT[A + 4] + (ux * wy - uy * wx) * VERT[A + 5]; a += v0; b += v0; c += v0; d += v0; g > 0 ? t.push(a, b, c, a, c, d) : t.push(a, c, b, a, d, c); };
  const sy = nu, sz = nu * ny; for (let k = 1; k + 1 < nv; k++) for (let j = 1; j + 1 < ny; j++) for (let i = 1; i + 1 < nu; i++) { const o = at(i, j, k), s = D[o] > 0; if (s !== D[o + 1] > 0) quad(ID[o], ID[o - sy], ID[o - sy - sz], ID[o - sz], i, j, k); if (s !== D[o + sy] > 0) quad(ID[o], ID[o - 1], ID[o - 1 - sz], ID[o - sz], i, j, k); if (s !== D[o + sz] > 0) quad(ID[o], ID[o - 1], ID[o - 1 - sy], ID[o - sy], i, j, k); }
  // crumbs that the noise left hanging in the air are dropped: only pieces joined to a large skin stay
  const up = new Int32Array(n).map((_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (const l of tiles.values()) for (let i = 0; i < l.length; i += 3) { const r = root(l[i] - v0); up[root(l[i + 1] - v0)] = r; up[root(l[i + 2] - v0)] = r; }
  const many = new Int32Array(n); for (let i = 0; i < n; i++) many[root(i)]++;
  let tri = 0; for (const [key, all] of tiles) { const list = []; for (let i = 0; i < all.length; i += 3) if (many[root(all[i] - v0)] > 1200) list.push(all[i], all[i + 1], all[i + 2]); if (!list.length) continue; const name = 'urock_' + key, first = INDEX.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of list) { INDEX.push(i); for (let m = 0; m < 3; m++) { const q = VERT[i * 6 + m]; if (q < lo[m]) lo[m] = q; if (q > hi[m]) hi[m] = q; } } MESH[name] = { first, count: list.length }; tri += list.length / 3; const [x, y, z] = lo.map((a, m) => (a + hi[m]) / 2); C.fixed.set(name, { fixed: true, x, y, z, r: hypot(x - lo[0], y - lo[1], z - lo[2]) + 1 }); C.flat(name, null, 'rock', [.35, .34, .32]); }
  C.rock = { triangles: tri, tiles: tiles.size };
}
