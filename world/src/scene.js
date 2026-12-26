// The place itself. Every position is written in drawing pixels (1199 x 1192, as on the reference) and projected onto the terrain.
import * as THREE from 'three';
import * as K from './kit.js';
const { S, SINP, COSP, CX, CY, MAT, rnd, pick, hex, mix, sstep, noise, blob, box, beam, crown, stroke, tuft, polyDist, areaDist, smooth, newId } = K;
export const at = (px, py, h = 0) => ({ x: (px - CX) / S, z: ((py - CY) / S + h * COSP) / SINP }); // page point at a known height
const table = (rows, x) => { if (x <= rows[0][0]) return rows[0][1]; for (let i = 1; i < rows.length; i++) if (x <= rows[i][0]) { const a = rows[i - 1], b = rows[i]; return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return rows[rows.length - 1][1]; };
const line = (pts, h) => pts.map(([x, y]) => [(x - CX) / S, at(x, y, h).z]);

// ---- land: a lower meadow, an upper meadow behind the boulder ridge, and a cliff at the top left ----
const LOW = 0, UP = 2.2, TOP = 5.2;
const ridge = line([[-900, 430], [0, 425], [130, 440], [200, 470], [330, 500], [430, 565], [520, 640], [620, 715], [720, 735], [820, 715], [1000, 690], [2200, 690]], 0);
const cliff = line([[-900, 330], [0, 325], [170, 285], [260, 230], [340, 170], [420, 110], [470, 20], [520, -200], [2200, -900]], UP);
const steep = [[-3, 1], [1, 1.2], [4, 3], [9, 7], [30, 8]];
const river = smooth([[250, -160, 16, 5.3], [262, -40, 16, 5.3], [245, 20, 15, 5.3], [232, 66, 14, 5.2], [231, 104, 14, 4.4], [262, 132, 19, 4.3], [272, 160, 18, 4.1], [244, 205, 20, 3.4], [198, 238, 25, 3.1], [193, 272, 25, 2.4], [212, 291, 27, 2.3], [172, 322, 17, 2.25], [151, 343, 15, 2.1], [148, 440, 17, .05], [158, 482, 36, -.02], [160, 520, 40, -.05], [152, 600, 42, -.08], [142, 680, 41, -.1], [162, 750, 34, -.1], [190, 800, 30, -.1], [240, 850, 32, -.1], [310, 885, 36, -.12], [392, 935, 40, -.14], [440, 975, 46, -.15], [520, 1003, 50, -.16], [640, 1040, 58, -.18], [760, 1078, 74, -.2], [880, 1110, 92, -.2], [1000, 1140, 100, -.2], [1120, 1172, 104, -.2], [1300, 1225, 112, -.2], [1800, 1360, 130, -.2], [2400, 1480, 130, -.2]].map(([x, y, w, h]) => ({ ...at(x, y, h), w: w / S, h })), 5);
const steps = [[676, 752, 0], [690, 712, .55], [676, 668, 1.15], [655, 612, 1.75], [662, 576, 2.2], [700, 562, 2.2]].map(([x, y, h]) => ({ ...at(x, y, h), w: .42, h }));
const soil = line([[225, 1052], [445, 1235], [240, 1390], [-240, 1290]], 0), cropTop = [[130, 966], [-60, 812], [-460, 1000], [-250, 1180]].map(([x, y]) => at(x, y, .95)), crop = cropTop.map(p => [p.x, p.z]);
const bar = { ...at(905, 1163, -.2), a: 2.6, b: 1.55, r: .52 };
export function base(x, z) { const w = table(steep, x); return UP * sstep(0, 1, (table(ridge, x) - z) / w) + (TOP - UP) * sstep(0, 1, (table(cliff, x) - z) / 1.0) + (noise(x * .3, z * .3) - .5) * .22; }
export function height(x, z) { let h = base(x, z); const [s, sh] = polyDist(x, z, steps); h = mix(sh, h, sstep(0, 1.5, s)); const [d, rh] = polyDist(x, z, river); return mix(rh - mix(.12, .3, sstep(-6, 0, x)), h, sstep(-.1, .24, d)); }
const X0 = -31, X1 = 31, Z0 = -34, Z1 = 32, STEP = .1, NX = Math.round((X1 - X0) / STEP) + 1, NZ = Math.round((Z1 - Z0) / STEP) + 1; let HM;
export function ground(x, z) { const u = K.clamp((x - X0) / STEP, 0, NX - 1.001), v = K.clamp((z - Z0) / STEP, 0, NZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j; return mix(mix(HM[j * NX + i], HM[j * NX + i + 1], a), mix(HM[j * NX + NX + i], HM[j * NX + NX + i + 1], a), b); }
export function drop(px, py) { for (let h = 7; h > -1.5; h -= .03) { const p = at(px, py, h); if (ground(p.x, p.z) >= h) return { ...p, y: h }; } return { ...at(px, py), y: 0 }; }
let path = [], path2 = [], stones = []; export const obstacles = stones;
export const pathDist = (x, z) => Math.min(polyDist(x, z, path)[0], polyDist(x, z, path2)[0]);
export const stairDist = (x, z) => polyDist(x, z, steps)[0];
export const wet = (x, z) => polyDist(x, z, river)[0];

export function buildScene(engine) {
  K.setSeed(20); const B = new K.Buf(700000), L = new K.Buf(200000), T = new K.Buf(100000);
  HM = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) HM[j * NX + i] = height(X0 + i * STEP, Z0 + j * STEP);
  const onLand = r => r.map(([x, y, w]) => { const p = drop(x, y); return { x: p.x, z: p.z, w: w / S, h: 0 }; });
  path2 = smooth(onLand([[-700, 1470, 24], [-300, 1262, 24], [0, 1106, 23], [160, 1024, 22], [300, 962, 21], [340, 940, 19]]), 4).concat([]); const low = onLand([[455, 880, 17], [520, 838, 20], [600, 787, 22], [650, 762, 23], [692, 742, 24]]);
  path = smooth(onLand([[692, 566, 14], [730, 556, 15], [800, 526, 17], [870, 494, 18], [920, 462, 17], [943, 425, 17], [940, 370, 16], [922, 315, 17], [885, 262, 14], [852, 215, 14], [834, 178, 16], [850, 142, 18], [905, 120, 19], [970, 104, 19], [1020, 76, 19], [1090, 34, 18], [1199, -6, 18], [1500, -90, 18], [2100, -260, 18]]), 5);
  const lowS = smooth(low, 4), dPath = (x, z) => Math.min(polyDist(x, z, path)[0], polyDist(x, z, path2)[0], polyDist(x, z, lowS)[0]); path2.push(...[]);
  const dBar = (x, z) => { const c = Math.cos(bar.r), s = Math.sin(bar.r), a = ((x - bar.x) * c + (z - bar.z) * s) / bar.a, b = (-(x - bar.x) * s + (z - bar.z) * c) / bar.b; return (Math.hypot(a, b) - 1) * 1.7; };
  // terrain mesh + distance map the shader paints from
  const n = [0, 1, 0], earth = [1, 1, 1], half = new Uint16Array(NX * NZ * 4), F = THREE.DataUtils.toHalfFloat, sdf = new Float32Array(NX * NZ * 4);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = X0 + i * STEP, z = Z0 + j * STEP, q = (a, b) => HM[K.clamp(b, 0, NZ - 1) * NX + K.clamp(a, 0, NX - 1)], gx = (q(i + 1, j) - q(i - 1, j)) / (2 * STEP), gz = (q(i, j + 1) - q(i, j - 1)) / (2 * STEP), l = Math.hypot(gx, 1, gz);
    const ba = dBar(x, z); let y = q(i, j); if (ba < .2) y = Math.max(y, mix(-.12, y, sstep(-.35, .2, ba))); B.vert([x, y, z], [-gx / l, 1 / l, -gz / l], earth, MAT.GROUND, 1); const k = (j * NX + i) * 4; [dPath(x, z), polyDist(x, z, river)[0], areaDist(x, z, soil), ba].forEach((v, c) => { sdf[k + c] = v; half[k + c] = F(K.clamp(v, -20, 20)); });
  }
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; B.tri(a, a + NX, a + 1); B.tri(a + 1, a + NX, a + NX + 1); }
  const tex = new THREE.DataTexture(half, NX, NZ, THREE.RGBAFormat, THREE.HalfFloatType); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true; engine.u.uSdf.value = tex; engine.u.uSdfBox.value.set(X0 - STEP / 2, Z0 - STEP / 2, NX * STEP, NZ * STEP);
  const D = (x, z) => { const i = K.clamp(Math.round((x - X0) / STEP), 0, NX - 1), j = K.clamp(Math.round((z - Z0) / STEP), 0, NZ - 1), k = (j * NX + i) * 4; return [sdf[k], sdf[k + 1], sdf[k + 2], sdf[k + 3]]; };

  // ---- rocks: [cx, cy, rx, ry, options]. g = page y of the ground under it (for stacked or raised stones) ----
  const rockCol = ['#c8b99d', '#c3b498', '#ccbda2', '#bfb197'].map(hex);
  const rock = (cx, cy, rx, ry, o = {}) => {
    const a = rx / S, H = ry / S, b = Math.max(.42 * H, Math.sqrt(Math.max(0, H * H - (a * .8 * SINP) ** 2)) / COSP), c = Math.sqrt(Math.max(.05 * H * H, H * H - (b * COSP) ** 2)) / SINP;
    const p = drop(cx, o.g ?? cy + b * .5 * COSP * S), y = (p.z * SINP - (cy - CY) / S) / COSP; if (a > .25) stones.push([p.x, p.z, Math.max(a, c) * .8]);
    blob(B, [p.x, y, p.z], [a * 1.0, b * 1.02, c], { detail: a > 1 ? 22 : a > .5 ? 14 : 8, col: pick(rockCol), extra: o.crack ?? .42, yaw: 0, tilt: o.tilt ?? rnd(-.1, .1), rough: o.rough ?? .12, box: o.box ?? 2.4 });
    if (!o.dry && a > .25) for (let i = 0; i < a * 9; i++) { const t = rnd(-.2, Math.PI + .2), x = p.x + Math.cos(t) * a * rnd(.93, 1.1), z = p.z + Math.sin(t) * c * rnd(.9, 1.12), d = D(x, z); if (d[1] > .3 && Math.abs(ground(x, z) - p.y) < .5) tuft(T, [x, ground(x, z), z], rnd(.09, .22), rnd() < .5 ? 2 : 3, .032); }
  };
  const C = { crack: .62, rough: .1 };
  // cliff top, left of the stream
  [[5, 20, 40, 62], [60, 70, 90, 60], [140, 28, 108, 92, { g: 108 }], [420, 45, 60, 110, { g: 178, ...C }], [340, 20, 92, 75, { g: 158 }], [312, 85, 70, 57, { g: 160 }], [50, 175, 66, 42, C], [0, 215, 60, 60, C], [194, 152, 65, 50, { g: 215 }], [85, 226, 58, 38, C], [155, 233, 46, 38, C], [20, 285, 62, 42, C], [115, 297, 74, 40, { box: 2.8 }], [100, 372, 60, 52, { g: 425, ...C }], [40, 375, 62, 55, { g: 428, ...C }], [-30, 360, 70, 70, C], [118, 410, 28, 34, C],
    [217, 212, 18, 12], [281, 206, 25, 15], [318, 156, 28, 17], [304, 136, 19, 11], [290, 246, 73, 42], [345, 285, 50, 46, C], [403, 248, 28, 17], [434, 242, 14, 12]].forEach(r => rock(...r));
  // cliff face, right of the fall
  [[262, 425, 74, 58, { g: 480, ...C }], [325, 372, 50, 48, { g: 420, ...C }], [364, 412, 50, 36, C], [390, 300, 58, 62, C], [446, 340, 62, 56, C], [255, 334, 92, 52, { g: 385, box: 2.7 }], [195, 395, 26, 48, C], [330, 455, 52, 32, C], [400, 462, 46, 30, C], [488, 272, 56, 62, C], [510, 335, 44, 50, C]].forEach(r => rock(...r));
  // the great stack
  [[645, 368, 124, 58, { g: 395 }], [648, 318, 124, 56, { g: 392 }], [647, 262, 124, 56, { g: 388 }], [640, 236, 108, 44, { g: 380 }], [655, 197, 73, 41, { g: 372, tilt: 0 }]].forEach(([a, b, c, d, o]) => rock(a, b, c, d, { rough: .1, box: 2.7, crack: .5, ...o }));
  [[852, 385, 46, 28], [885, 361, 26, 17], [872, 450, 48, 31, C], [815, 456, 44, 28, C], [742, 446, 66, 40], [765, 406, 68, 46, { g: 440 }], [957, 376, 17, 17], [974, 421, 22, 13], [968, 440, 20, 14], [1003, 476, 58, 43], [1068, 502, 24, 19], [1026, 519, 33, 28]].forEach(r => rock(...r));
  // ridge and steps
  [[430, 470, 22, 20], [396, 507, 47, 39], [440, 566, 38, 26], [495, 514, 64, 50], [570, 516, 31, 18], [645, 574, 36, 25], [538, 588, 78, 64], [631, 632, 21, 20], [569, 670, 52, 36], [643, 681, 25, 30], [629, 711, 26, 24], [703, 577, 16, 9], [722, 606, 52, 34], [731, 655, 38, 33], [751, 711, 53, 40], [766, 753, 20, 16], [598, 622, 26, 34], [790, 640, 24, 18], [696, 738, 13, 8]].forEach(r => rock(...r));
  // stream edges
  [[86, 489, 23, 16], [101, 430, 22, 15], [126, 453, 23, 21], [106, 526, 20, 13], [143, 534, 18, 17], [92, 550, 18, 10], [96, 612, 19, 12], [22, 625, 32, 23], [65, 661, 41, 39], [100, 726, 25, 16], [117, 745, 31, 18], [181, 424, 18, 16], [186, 456, 20, 11], [216, 476, 31, 18], [250, 516, 44, 33], [323, 491, 27, 20], [218, 546, 20, 14], [333, 516, 9, 7], [195, 581, 18, 11], [186, 632, 21, 14], [185, 656, 17, 11], [190, 686, 29, 18], [207, 736, 23, 17], [363, 579, 29, 20], [314, 643, 35, 29], [340, 656, 14, 14],
    [364, 871, 28, 14], [286, 910, 23, 18], [304, 914, 16, 15], [444, 940, 25, 21], [491, 943, 25, 18], [444, 817, 15, 7], [595, 852, 18, 9], [615, 993, 44, 37], [660, 1020, 19, 14], [646, 1106, 30, 14], [488, 1023, 14, 8], [580, 1056, 18, 9], [900, 901, 56, 51], [972, 906, 30, 30], [1042, 786, 36, 31], [1185, 768, 40, 36], [1182, 832, 45, 30], [1168, 908, 36, 23], [957, 1051, 24, 14], [921, 1057, 11, 6], [852, 1139, 13, 7, { g: 1143 }], [782, 64, 30, 24], [1028, 158, 18, 12]].forEach(r => rock(...r));
  for (let i = 0; i < 64; i++) { const k = 48 + i * 1.5 | 0, q = river[Math.min(river.length - 1, k)], s = i % 2 ? 1 : -1; if (q.h > 0 || q.x > -5.6) continue; const x = CX + (q.x + s * (q.w + rnd(-.12, .16))) * S, y = CY + (q.z * SINP - q.h * COSP) * S + rnd(-8, 8), r = rnd(8, 19); rock(x, y, r * 1.2, r * .85, { dry: 1 }); }
  for (let i = 0; i < 12; i++) { const x = rnd(120, 200), y = rnd(500, 780), p = drop(x, y); if (D(p.x, p.z)[1] < -.1) blob(B, [p.x, p.y + .08, p.z], [rnd(.12, .26), .05, rnd(.08, .15)], { detail: 4, col: hex('#5f9a86'), extra: 0 }); }

  // ---- built things ----
  const pt = (px, py, dy = 0) => { const p = drop(px, py); return [p.x, p.y + dy, p.z]; };
  for (let i = 0; i <= 10; i++) { const t = i / 10, u = t * 4, k = Math.min(3, u | 0), a = steps[k], b = steps[k + 1], f = u - k, x = mix(a.x, b.x, f), z = mix(a.z, b.z, f), y = mix(a.h, b.h, f); box(B, [x, y + .02, z], [.4 + rnd(-.05, .05), rnd(-.02, .02), rnd(-.05, .05)], [0, .1, 0], [rnd(-.04, .04), 0, .2], hex(pick(['#b9ab90', '#b0a288', '#bfb196'])), MAT.PLAIN); }
  function wall(pts, h) { // dry stone: rough courses, then coping stones set on edge
    const W = pts.map(([x, y]) => drop(x, y)); const len = W.slice(1).map((p, i) => Math.hypot(p.x - W[i].x, p.z - W[i].z)), all = len.reduce((a, b) => a + b, 0), get = d => { let i = 0; while (i < len.length - 1 && d > len[i]) d -= len[i++]; const a = W[i], b = W[i + 1], t = d / len[i]; return { x: mix(a.x, b.x, t), z: mix(a.z, b.z, t), yaw: Math.atan2(-(b.z - a.z), b.x - a.x) }; };
    const c = 5, ch = h / c; for (let k = 0; k < c; k++) for (let d = rnd(.2); d < all;) { const w = rnd(.2, .5), p = get(Math.min(all, d + w / 2)), y = ground(p.x, p.z); blob(B, [p.x, y + ch * (k + .5) + rnd(-.02, .02), p.z], [w / 2 + .015, ch / 2 + .02, .24 - k * .015], { box: 4.5, detail: 4, rough: .1, yaw: p.yaw + rnd(-.05, .05), col: pick(rockCol), extra: .08 }); d += w; }
    for (let d = 0; d < all;) { const w = rnd(.2, .3), p = get(Math.min(all, d + w / 2)), y = ground(p.x, p.z); blob(B, [p.x, y + h + .1, p.z], [w / 2 + .02, rnd(.17, .23), .27], { box: 2.8, detail: 5, rough: .1, yaw: p.yaw, col: pick(rockCol), extra: .1 }); d += w; }
    for (let d = 0; d < all; d += rnd(.12, .4)) { const p = get(d), z = p.z + .28; stones.push([p.x, p.z, .3]); tuft(T, [p.x, ground(p.x, z), z], rnd(.1, .2), 3); }
  }
  wall([[560, -86], [690, 6], [770, 58], [850, 86], [922, 97]], .78); wall([[1004, 140], [1080, 172], [1199, 226], [1400, 322], [1900, 560]], .92);
  for (const [x, y, h, w] of [[925, 98, 1.75, .3], [998, 141, 1.35, .28]]) { const p = drop(x, y); blob(B, [p.x, p.y + h / 2, p.z], [w, h / 2, .26], { box: 5, detail: 10, rough: .09, extra: .3, tilt: .03 }); stones.push([p.x, p.z, .35]); }
  const gateC = hex('#8a4a2a'), g0 = pt(949, 97), g1 = pt(1012, 112); for (const h of [.18, .42, .66, .92]) beam(B, [g0[0], g0[1] + h, g0[2]], [g1[0], g1[1] + h, g1[2]], .045, .075, gateC); beam(B, [g0[0], g0[1] + .15, g0[2] + .04], [g1[0], g1[1] + .92, g1[2] + .04], .035, .05, gateC); for (const [p, h] of [[g0, 1.2], [g1, 1.05]]) beam(B, p, [p[0], p[1] + h, p[2]], .06, .06, hex('#5a3524')); { const m = g0.map((v, i) => (v + g1[i]) / 2); beam(B, [m[0], m[1] + .15, m[2]], [m[0], m[1] + .95, m[2]], .035, .05, gateC); }
  // bridge
  { const a = at(352, 913, .55), b = at(428, 876, .55), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, half = .62; const N2 = 13, y = t => .5 + .16 * Math.sin(t * Math.PI);
    for (let i = 0; i < N2; i++) { const t = (i + .5) / N2, w = l / N2 / 2 * .96, y0 = y(t - .02), y1 = y(t + .02), s = (y1 - y0) / (.04 * l); box(B, [a.x + dx * t, y(t), a.z + dz * t], [-uz * (half + rnd(.04)), 0, ux * (half + rnd(.04))], [0, .04, 0], [ux * w, s * w, uz * w], hex(pick(['#c07c42', '#b87238', '#c98a4e'])), MAT.WOOD); }
    for (const s of [-1, 1]) { const o = [-uz * half * .8 * s, 0, ux * half * .8 * s]; beam(B, [a.x + o[0], .36, a.z + o[2]], [b.x + o[0], .36, b.z + o[2]], .07, .1, hex('#8a5530')); }
    const slab = (t, h, hw, c) => box(B, [a.x + dx * t, h, a.z + dz * t], [-uz * hw, 0, ux * hw], [0, .09, 0], [ux * .2, 0, uz * .2], c, MAT.PLAIN);
    for (const [e, sg] of [[0, -1], [1, 1]]) { for (let i = 0; i < 5; i++) slab(e + sg * (.05 + i * .115), .42 - i * .1, .66 + i * .05, hex(pick(['#b9ae98', '#a9a08d', '#c4b69c'])));
      for (let r = 0; r < 4; r++) for (let j = -3; j <= 3; j++) { const t = e + sg * (.05 + (r % 2) * .06), q = j / 3 * .62; blob(B, [a.x + dx * t - uz * q, .3 - r * .16, a.z + dz * t + ux * q], [.13, .09, .13], { box: 4, detail: 3, yaw: Math.atan2(-uz, ux), col: pick(rockCol), extra: 0 }); } } }
  // signpost
  { const p = pt(271, 950), w = hex('#7a4a30'); beam(B, p, [p[0], p[1] + 2.72, p[2]], .055, .055, w); beam(B, [p[0] - .3, p[1] + 2.42, p[2] + .12], [p[0] + .46, p[1] + 2.66, p[2] - .3], .035, .085, w); beam(B, [p[0] - .36, p[1] + 2.52, p[2] - .1], [p[0] + .2, p[1] + 2.4, p[2] + .25], .035, .08, w); }
  // sheep
  for (const [x, y, f] of [[1064, 242, 1], [1079, 316, -1], [1130, 306, 1]]) { const p = pt(x, y), id = newId(), wool = hex('#f3efdc'), dk = hex('#3a3733'); blob(B, [p[0], p[1] + .3, p[2]], [.36, .23, .21], { detail: 8, rough: .16, freq: 2.6, col: wool, mat: MAT.PLAIN, id }); blob(B, [p[0] - .38 * f, p[1] + .3, p[2] + .06], [.1, .1, .08], { detail: 4, col: dk, mat: MAT.PLAIN }); for (const q of [-.2, .2]) for (const r of [-.08, .1]) beam(B, [p[0] + q, p[1], p[2] + r], [p[0] + q, p[1] + .16, p[2] + r], .025, .025, dk, MAT.PLAIN); }
  // standing crop
  { const id = newId(), c = hex('#b3cb3a'), y = .8, o = B.nv; for (const p of cropTop) B.vert([p.x, y, p.z], [0, 1, 0], c, MAT.CROP, id); B.tri(o, o + 1, o + 2); B.tri(o, o + 2, o + 3); cropTop.forEach((p, i) => { const q = cropTop[(i + 1) % 4], l = Math.hypot(q.x - p.x, q.z - p.z); let nx = -(q.z - p.z) / l, nz = (q.x - p.x) / l; const mx = (p.x + q.x) / 2 - (cropTop[0].x + cropTop[2].x) / 2, mz = (p.z + q.z) / 2 - (cropTop[0].z + cropTop[2].z) / 2; if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; } const k = B.nv; for (const [r, h] of [[p, -.2], [q, -.2], [q, y], [p, y]]) B.vert([r.x, h, r.z], [nx, 0, nz], c, MAT.CROP, id); B.tri(k, k + 1, k + 2); B.tri(k, k + 2, k + 3);
      for (let d = 0; d < l; d += .1) { const t = d / l; stroke(T, [mix(p.x, q.x, t) + nx * .03, y - .02, mix(p.z, q.z, t) + nz * .03], rnd(-.05, .05), rnd(.05, .14), .03, 0, undefined, 1); } }); }

  // ---- plants ----
  const P = { sun: hex('#a3ad1f'), olive: hex('#93a01d'), dark: hex('#4c9143'), deep: hex('#3a7f49'), lime: hex('#b9cc34') }, bark = hex('#5a3a26');
  const tree = (cx, cy, rx, ry, gx, gy, o = {}) => { // round, several lobes
    const p = drop(gx, gy), a = rx / S, b = ry / S / .93, y = (p.z * SINP - (cy - CY) / S) / COSP, x = (cx - CX) / S, l = []; stones.push([p.x, p.z, .25]);
    if (o.cone) { const n = 5; for (let i = 0; i < n; i++) { const t = i / (n - 1), r = a * mix(1, .16, t ** .85); l.push([[x + rnd(-.04, .04), y + b * mix(-.72, .86, t), p.z], [r, b * mix(.34, .2, t), r]]); } }
    else { l.push([[x, y, p.z], [a * .78, b * .8, a * .74]]); const n = o.n ?? 8; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + rnd(.5), v = rnd(-.55, .5), q = Math.sqrt(1 - v * v) * .5; l.push([[x + Math.cos(t) * a * q, y + v * b * .85, p.z + Math.sin(t) * a * q], [a * .5, b * .42, a * .5]]); } l.push([[x, y + b * .58, p.z], [a * .45, b * .4, a * .45]]); }
    crown(L, B, l, { pal: o.pal ?? pick([P.sun, P.olive]), size: o.size ?? .15, dens: .8 }); const top = y - b * .3; beam(B, [p.x, p.y - .1, p.z], [mix(p.x, x, .8), Math.max(top, p.y + .2), p.z], .08 + a * .035, .08 + a * .035, bark); for (const s of [-1, 1]) if (!o.cone) beam(B, [p.x, p.y + (top - p.y) * .55, p.z], [x + s * a * .4, top + .15, p.z + .05], .04, .04, bark);
  };
  const bush = (cx, cy, rx, ry, pal, o = {}) => { const a = rx / S, b = ry / S / .95, p = drop(cx, cy + ry * .75), y = (p.z * SINP - (cy - CY) / S) / COSP, l = [[[p.x, y, p.z], [a * .8, b * .85, a * .66]]]; for (let i = 0; i < 5; i++) { const t = i * 1.257 + rnd(.6); l.push([[p.x + Math.cos(t) * a * .5, y + rnd(-.25, .4) * b, p.z + Math.sin(t) * a * .4], [a * .5, b * .5, a * .45]]); } crown(L, B, l, { pal, size: o.size ?? .17, dens: o.dens ?? .8, speck: o.speck ?? 0 }); };
  tree(108, 105, 50, 52, 116, 190, { n: 9, size: .14 }); tree(424, 142, 42, 46, 410, 208, { size: .14 }); tree(804, 322, 38, 41, 806, 366); tree(118, 828, 62, 72, 115, 915, { n: 11 }); tree(868, 648, 37, 74, 868, 720, { cone: 1 }); tree(916, 664, 19, 42, 916, 706, { cone: 1 }); tree(965, 694, 52, 58, 965, 772, { n: 10 }); tree(1085, 682, 33, 58, 1085, 740, { cone: 1 }); tree(1112, 780, 58, 62, 1112, 868, { n: 11 });
  tree(1166, 500, 40, 40, 1168, 565); tree(1146, 566, 42, 42, 1150, 625); tree(1178, 620, 42, 42, 1180, 690); tree(1200, 695, 36, 50, 1200, 755, { cone: 1 });
  [[826, 691, 26, 28, P.sun], [790, 663, 17, 16, P.lime], [20, 757, 44, 27, P.sun], [235, 926, 36, 27, P.lime], [386, 323, 14, 12, P.lime], [478, 1112, 42, 34, P.sun], [500, 1140, 48, 36, P.sun], [556, 1168, 48, 40, P.sun], [735, 1195, 40, 16, P.sun], [890, 952, 21, 17, P.lime], [934, 786, 18, 16, P.lime], [942, 812, 22, 19, P.lime], [980, 428, 14, 9, P.lime]].forEach(([a, b, c, d, p]) => bush(a, b, c, d, p, { speck: 1, size: .13 }));
  [[42, 808, 48, 36], [185, 888, 44, 32], [370, 1028, 46, 28], [420, 1062, 46, 32], [448, 1088, 36, 28], [610, 1192, 40, 24], [1062, 616, 45, 27], [1030, 678, 30, 26], [1132, 640, 34, 46], [1042, 736, 52, 34], [1135, 700, 30, 40], [905, 735, 30, 33], [888, 778, 28, 32], [884, 820, 30, 34], [908, 850, 34, 28], [935, 846, 30, 30], [1062, 996, 36, 30], [1105, 1024, 46, 34], [1158, 1034, 46, 34], [1200, 1050, 44, 34], [520, 368, 24, 19], [661, 438, 20, 19], [263, 474, 16, 14], [920, 961, 17, 15], [977, 950, 19, 15]].forEach(([a, b, c, d]) => bush(a, b, c, d, pick([P.dark, P.dark, P.deep]), { size: .27, dens: 1.5 }));
  // fronds: palms by the stream, ferns, reeds
  const frond = (px, py, n, r, pal, up = .5) => { const p = drop(px, py), id = newId(); for (let i = 0; i < n; i++) { const t = i / n * 6.283 + rnd(.4), dx = Math.cos(t) * r, dy = Math.sin(t) * r * .6 + r * up; stroke(T, [p.x, p.y + .3, p.z + .1], dx, dy, .034, -Math.sign(dx) * r * .22); for (let k = 2; k < 7; k++) { const q = k / 7; for (const s of [-1, 1]) { const o0 = L.nv, bx = dx * q, by = dy * q - q * q * r * .16, lx = r * .42 * (1.1 - q * .6), a = Math.atan2(dy, dx) + s * .95, ex = Math.cos(a) * lx, ey = Math.sin(a) * lx, wx = -Math.sin(a) * lx * .3, wy = Math.cos(a) * lx * .3, nn = [s * .5 - .3, .7, .4], nl = Math.hypot(...nn); for (const [ox, oy] of [[bx, by], [bx + ex * .5 + wx, by + ey * .5 + wy], [bx + ex, by + ey], [bx + ex * .5 - wx, by + ey * .5 - wy]]) L.vert([p.x, p.y + .3, p.z + .1], nn.map(v => v / nl), pal, MAT.LEAF, id, .5, .3, ox, oy); L.tri(o0, o0 + 1, o0 + 2); L.tri(o0, o0 + 2, o0 + 3); } } } };
  frond(66, 392, 9, 1.25, P.deep, .3); frond(60, 588, 9, 1.2, P.deep, .4); frond(784, 890, 8, .5, P.lime, .3); frond(262, 1050, 7, .45, P.lime, .3); frond(1012, 620, 6, .5, P.dark, .3);
  const green = hex('#4c5a1e'); for (const [x, y, n, s] of [[330, 545, 7, .8], [400, 632, 9, .95], [440, 640, 6, .6], [302, 560, 5, .6], [712, 942, 7, .55], [640, 965, 6, .6], [815, 902, 6, .5], [828, 880, 4, .7], [1020, 968, 9, .7], [1035, 985, 7, .7], [932, 1012, 5, .55], [1060, 590, 5, .4], [505, 800, 4, .4], [670, 1000, 5, .5]]) { const p = drop(x, y); for (let i = 0; i < n; i++) { const t = i / (n - 1) - .5; stroke(T, [p.x + t * s * .7 + rnd(-.05, .05), p.y, p.z + rnd(-.1, .1)], t * s * rnd(.6, 1.4), s * rnd(.55, 1), .04, t * s * .5, pick([green, undefined])); } }

  // ---- pen ticks: sparse on open meadow, thick along every edge ----
  for (let i = 0; i < 9000; i++) { const x = rnd(X0, X1), z = rnd(-24, 27), d = D(x, z), y = ground(x, z); if (d[0] < .12 || d[1] < .35 || d[2] < .1 || areaDist(x, z, crop) < .1) continue; if (noise(x * .9, z * 1.4, 5) < .54) continue; if (rnd() < .5) stroke(T, [x, y, z], rnd(-.1, .1), rnd(.02, .08), .032, 0); else { const n = 2 + (rnd(4) | 0); for (let k = 0; k < n; k++) { const t = k - (n - 1) / 2; stroke(T, [x + t * .085 + rnd(-.02, .02), y, z + rnd(-.05, .05)], t * .025 + rnd(-.03, .03), rnd(.07, .15), .032, rnd(-.03, .03)); } } }
  const edge = (pts, w, gap, size, both = true) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l; for (let d = 0; d < l; d += rnd(gap * .4, gap * 1.6)) for (const s of both ? [-1, 1] : [1]) { const t = d / l, q = mix(a.w, b.w, t) + w + rnd(-.08, .1), x = mix(a.x, b.x, t) + nx * q * s, z = mix(a.z, b.z, t) + nz * q * s, e = D(x, z); if (Math.abs(x) > 30 || e[1] < .2 || noise(x * 1.3, z * 1.3, 9) < .3) continue; tuft(T, [x, ground(x, z), z], rnd(size * .5, size * 1.3), 1 + (rnd(3) | 0), .032, .9); } } };
  edge(path, .02, .13, .13); edge(path2, .02, .11, .15); edge(lowS, .02, .13, .13); edge(river, .36, .2, .13); { const q = soil.concat([soil[0]]).map(p => ({ x: p[0], z: p[1], w: 0 })); edge(q, .03, .16, .14); const r = cropTop.concat([cropTop[0]]).map(p => ({ x: p.x, z: p.z, w: 0 })); edge(r, .1, .12, .16); }
  for (let i = 0; i < 150; i++) { const x = rnd(-14, -3), z = rnd(15, 28); if (areaDist(x, z, soil) < -.2) tuft(T, [x, ground(x, z), z], rnd(.05, .11), 2, .035, 1.4, rnd() < .4 ? hex('#7d9a2c') : undefined); }

  // ---- beyond the page: the same kit keeps going, so wide windows and panning have something to show ----
  for (let i = 0; i < 260; i++) { const x = rnd(-29, 29), z = rnd(-30, 28), y = ground(x, z), px = CX + x * S, py = CY + (z * SINP - y * COSP) * S; if (px > -70 && px < 1270 && py > -90 && py < 1290) continue; const d = D(x, z); if (d[0] < 1 || d[1] < .8 || d[2] < .5 || areaDist(x, z, crop) < 1) continue; const k = rnd(), cx = px, r = rnd(24, 58); if (k < .4) rock(cx, py - r * .4, r * 1.1, r * .8); else if (k < .7) tree(cx, py - r * 1.5, r, r * 1.1, cx, py, { cone: rnd() < .3 }); else bush(cx, py, r, r * .7, pick([P.dark, P.deep, P.sun]), { size: .2 }); }
  engine.scene.add(B.mesh(engine.mat), L.mesh(engine.mat)); engine.strokes = T.mesh(engine.mat); engine.scene.add(engine.strokes);
  return { verts: B.nv + L.nv + T.nv, low: lowS };
}

// ---- the walker ----
export function buildWalker(engine) {
  const g = new THREE.Group(), part = f => { const b = new K.Buf(3000); f(b); const m = b.mesh(engine.mat); g.add(m); return m; }, red = hex('#c8421c'), blk = hex('#26282c'), skin = hex('#d9a176');
  part(b => { blob(b, [0, 1.13, 0], [.19, .33, .13], { detail: 8, rough: .05, col: red, mat: MAT.PLAIN, box: 3 }); blob(b, [0, 1.15, -.2], [.18, .28, .13], { detail: 8, rough: .05, col: hex('#a83a1a'), mat: MAT.PLAIN, box: 3 }); blob(b, [0, 1.45, -.17], [.17, .07, .1], { detail: 5, col: hex('#6b4a34'), mat: MAT.PLAIN }); blob(b, [0, 1.62, .02], [.11, .13, .11], { detail: 6, rough: 0, col: skin, mat: MAT.PLAIN }); blob(b, [0, 1.68, -.02], [.12, .1, .12], { detail: 6, rough: .05, col: hex('#5a3420'), mat: MAT.PLAIN }); });
  const limb = (x, y, l, w, c, foot) => { const m = part(b => { blob(b, [0, -l / 2, 0], [w, l / 2 + .03, w], { detail: 6, rough: .03, col: c, mat: MAT.PLAIN, box: 3 }); if (foot) blob(b, [0, -l, .06], [.07, .05, .13], { detail: 4, col: blk, mat: MAT.PLAIN }); }); m.position.set(x, y, 0); return m; };
  const legs = [limb(.09, .85, .82, .085, blk, 1), limb(-.09, .85, .82, .085, blk, 1)], arms = [limb(.23, 1.38, .5, .055, red), limb(-.23, 1.38, .5, .055, red)]; engine.scene.add(g); return { g, legs, arms };
}
