// The carved parts of the cove: the headland's inner walls, the arch to the sea, the west front with its bays and balcony, the great buttress, the ring overhead.
import { sculpt, slab, rod, mouth, hoop, drum, ball, noise3, smooth, clamp, lerp } from './cove-sdf.js';
import { WEST, EAST, inRock, natural, DECK, UPPER, MOUTH, V0 } from './cove-plan.js';
const { min, max, abs, hypot, sin, cos, atan2, exp, floor, PI } = Math;
export const RING = { u: 20.6, v: 91, R: 23.9, y: 49.6 };
// a stretch of wall seen square on: s metres along it, n metres out from it towards the water
export const front = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], o = [d[1], -d[0]]; return { l, d, o, t: -atan2(d[1], d[0]), at: (s, n = 0) => [a[0] + d[0] * s + o[0] * n, a[1] + d[1] * s + o[1] * n] }; };
export const MAIN = front([-22, 31], [-10, 48]), FAR = front([7, 107], [15.4, 118.6]), SIDE = front([45.2, 116.5], [54.5, 107.4]);
export const BOARD = { s: 14.35, y: 13, w: 11.95, h: 14.75, n: -1.15 };
const dice = s => (a = 1, b) => { s = (s * 16807) % 2147483647; const r = s / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
// where the wall is living rock (1) and where it is poured and panelled (0)
export const wild = (u, y, v) => { const east = smooth(-2, 6, u - (WEST(v) + EAST(v)) / 2), n = noise3(u / 15, y / 11, v / 15) + .45 * noise3(u / 5, y / 4, v / 5); return clamp(smooth(-.15, .30, n - .18 + .34 * east * smooth(90, 40, v) - .3 * smooth(100, 130, v)) + .25 * smooth(6, 0, y)); };
const crag = (u, y, v, k) => { const r = 1.5 * noise3(u / 8, y / 11, v / 8) + .75 * noise3(u / 3.3, y / 4.6, v / 3.3) + .3 * noise3(u / 1.3, y / 1.5, v / 1.3), bed = y / 3.6 + .5 * noise3(u / 9, 2, v / 9), l = bed - floor(bed); return k * (r * .8 + .42 * (l < .86 ? l : (1 - l) * 6) - .2); };
export function forms(P) {
  const place = p => P.world(p[0], p[1], p[2]), turn = n => [n[0], n[1], -n[2]], own = f => ({ place: p => { const q = f.at(p[0], -p[2]); return P.world(q[0], p[1], q[1]); }, turn: n => { const a = f.d[0] * n[0] - f.o[0] * n[2], b = f.d[1] * n[0] - f.o[1] * n[2]; return [a, n[1], -b]; } }), done = {};
  const put = (name, o, mat, col, kind) => { done[name] = sculpt('cove' + name, { place, turn, ...o }); P.flat('cove' + name, mat, col, kind, done[name]); };
  // ---- the walls of the inlet
  { const lo = [-46, -4, V0 - 16], G = .7, nu = 172, nv = 330, R = new Float32Array(nu * nv), T = new Float32Array(nu * nv); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = lo[0] + i * G, v = lo[2] + j * G; R[j * nu + i] = inRock(u, v); T[j * nu + i] = natural(u, v); }
    const read = (A, u, v) => { const x = clamp((u - lo[0]) / G, 0, nu - 1.001), y = clamp((v - lo[2]) / G, 0, nv - 1.001), i = floor(x), j = floor(y), a = x - i, b = y - j, k = j * nu + i; return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + nu] * (1 - a) + A[k + nu + 1] * a) * b; };
    const base = (u, y, v) => { const r = read(R, u, v); if (r < -14) return -r; if (r > 9) return max(-r, y - read(T, u, v) + (r - 9) * .16); const lean = 1.4 * exp(-max(y, 0) / 2) + 3.4 * smooth(16, 44, y) * (.5 + .5 * noise3(u / 19, 3, v / 19)) - 1.8 * smooth(4, 14, y) * smooth(30, 16, y) * smooth(-.2, .5, noise3(u / 13 + 7, 1, v / 13)); return max(-r - lean, y - read(T, u, v)); };
    const top = (u, v) => max(read(T, u, v), smooth(134, 142, v) * (58 - ((v - MOUTH) / 5.5) ** 2 - ((u - 42) / 15) ** 2 + 2.6 * noise3(u / 9, 1, v / 9) + 1.2 * noise3(u / 3, 5, v / 3))), F = FAR, S = SIDE, M = MAIN, w = (f, s, n) => f.at(s, n), ops = [];
    // room for the west front, which is carved finer
    { const [x, z] = w(M, 8.6, -1); ops.push([slab(x, 2, z, 30, 46, 9, .3, M.t), 'cut', 0]); }
    { const [x, z] = w(M, 14.9, -5); ops.push([slab(x, 2.8, z, 13, 6.4, 10, .3, M.t), 'cut', 0]); }
    // the far west wall: a hooded billboard, dark louvres under it, a cave at the quay
    { const [x, z] = w(F, 7, -1.5), h = w(F, 7, .8), l = w(F, 7, .4), c = w(F, 8, -2.5); ops.push([slab(x, 15.2, z, 14.4, 17.2, 5.4, .5, F.t), 'cut', .5], [slab(h[0], 32.2, h[1], 17, 4.6, 6.4, .9, F.t), 'add', .8], [slab(l[0], 9.6, l[1], 25, 5.4, 5.2, 1.3, F.t), 'add', .9], [mouth(c[0], 2.6, c[1], 15, 6.4, 15, F.t, 4.6), 'cut', .8]); for (const y of [10.8, 12.2, 13.5]) { const g = w(F, 7, 3); ops.push([slab(g[0], y, g[1], 23, .55, 1.6, .12, F.t), 'cut', .1]); } for (const s of [-3.5, 17.6]) { const q = w(F, s, .6); ops.push([slab(q[0], 14, q[1], 3, 34, 4.2, .8, F.t, .6), 'add', 1.2]); } }
    // the east wall's own board, further round
    { const [x, z] = w(S, 6.4, -1.5), h = w(S, 6.4, .8); ops.push([slab(x, 14.6, z, 11.6, 17.4, 5.4, .5, S.t), 'cut', .5], [slab(h[0], 32, h[1], 14, 3.6, 5.6, .8, S.t), 'add', .8], [slab(h[0], 10.6, h[1], 14, 3, 5, .8, S.t), 'add', .9]); }
    // the arch that closes the cove, and the way through it to the sea
    ops.push([slab(42, 43, MOUTH, 46, 18, 17, 2, 0, 0), 'add', 3], [slab(33, 40, MOUTH - 5, 10, 13, 12, 1.4, .1), 'add', 2.4], [slab(53, 37, MOUTH - 4, 9, 14, 12, 1.6, -.2), 'add', 2.6], [mouth(42.2, -6, MOUTH, 21.4, 55.6, 40, .06, 7), 'cut', 2]);
    ops.push([drum(RING.u, 44.4, RING.v, RING.R + 2.6, 40, .6), 'cut', 1.4]); // open sky inside and above the ring
    // bays and pilasters down both walls, so that neither reads as a plain cliff
    const r = dice(9187); for (const [q, v0, v1] of [[-1, 62, 100], [-1, -40, 20], [1, -38, 100], [1, 122, 140], [-1, 124, 138]]) for (let v = v0; v < v1; v += r(7, 12)) { const e = q < 0 ? WEST : EAST, x = e(v), dv = (e(v + 2) - e(v - 2)) / 4, t = -atan2(1, dv), k = r(); const y = r(9, 30);
      if (k < .42) ops.push([slab(x + q * .4, r(5, 12), v, r(2.4, 4.6), r(26, 48), r(3, 5), .8, t, r(0, 1)), 'add', 1.6]); else if (k < .72) ops.push([mouth(x, y, v, r(3, 6.5), r(3, 6), r(6, 9), t, r(.6, 2.4)), 'cut', .5]); else ops.push([slab(x - q * .4, y, v, r(5, 10), r(2.2, 5), r(3.4, 5), .7, t), 'add', .7], [slab(x - q * 2.4, y + .9, v, r(4, 8), .7, 1.4, .1, t), 'cut', .1]); }
    for (const [u, v, a, b, y] of [[31, 62, 4, 2.4, 60], [22.5, 37, 3.6, 1.8, 58], [40, 84, 3.4, 2.6, 56], [18, 25, 2.6, 1.6, 60]]) ops.push([rod([u + 1.5, 0, v], [u - .5, y, v + 1], a, b), 'add', 2.6]);
    put('walls', { cell: .56, lo, hi: [74, 66, 172], base, ops, rough: (u, y, v, d) => max(crag(u, y, v, .25 + .75 * wild(u, y, v)) - .1, y - top(u, v) - d), tag: p => 1 + .9 * max(wild(...p), smooth(4, 1, top(p[0], p[2]) - p[1])) }, 'field', [.5, .5, .5], 1); }
  // ---- the west front, in its own frame: x along, z into the wall
  { const r = dice(431), ops = [], add = (s, k = .15) => ops.push([s, 'add', k]), cut = (s, k = .12) => ops.push([s, 'cut', k]);
    cut(mouth(-.4, DECK, 0, 10, 4.5, 7.6, 0, 1.5), .3); cut(mouth(14.9, DECK, 0, 10.8, 5, 13, 0, 2.6), .35); // the shuttered bay and the hangar
    add(slab(7.2, 2.4, -.1, 3.6, 5.9, 1.4, .3), .3); cut(mouth(7.2, DECK, 0, 2.1, 2.1, 5, 0, .2), .08); cut(mouth(7.2, 5.9, -.8, 2.3, 1.9, 1.2, 0, 1.15), .06); // the lift hall between them
    for (const s of [-6, 20.9]) add(slab(s, 2, -.3, 1.7, 7, 1.8, .4, 0, .5), .4);
    cut(slab(8.2, UPPER, -.3, 26.4, 3.5, 5.4, .3), .3); cut(mouth(3.4, UPPER, 2, 8, 2.9, 6, 0, 1.3), .1); add(slab(8, 7.75, -1.6, 29.6, .95, 4.6, .3), .5); for (let s = -5; s < 22; s += 4.4) add(slab(s, 7.1, -.9, .8, 1.1, 2.4, .2), .3); // the balcony
    cut(slab(BOARD.s, BOARD.y - .7, .4, BOARD.w + 2.2, BOARD.h + 1.8, 4.2, .3), .3); add(slab(BOARD.s - .4, 29.1, -.7, BOARD.w + 2.6, 2.6, 2.8, .4), .3); // the great board's alcove and its sign beam
    add(slab(22.2, 26.6, -.9, 3.6, 10, 3.6, .5), .3); cut(slab(22.2, 28.2, -2.8, 2.4, 3, .8, .2), .1); add(slab(20.6, 38.5, -.8, 5.4, 6, 4, .8), .5); add(slab(3.4, 33, -1, 9, 3.2, 4, .8), .5); add(slab(9.5, 37.5, -.6, 13, 4, 3.4, .6), .5);
    add(rod([-4.5, 12.5, 1], [5.4, 23, 1.2], 1.5, 1.1), .8); add(slab(-3.2, 12, -.3, 6.4, 4.2, 2.2, .5), .5); cut(slab(-3.2, 13.2, -1.7, 4.6, .8, 1.2, .1), .06); cut(slab(-3.2, 14.6, -1.7, 4.6, .8, 1.2, .1), .06); add(slab(3.9, 13, .2, 2.4, 20, 2.6, .5, 0, .4), .5);
    for (const y of [12.55, 32.4, 36.9]) cut(slab(8, y, -.2, 30, .22, .9, .05), .04);
    // small boxes, slots and plates by the hundred, kept off the openings
    const busy = (s, y) => (abs(s - BOARD.s) < 7.8 && y > 11.8 && y < 29) || y < 8.8 || (y < 12.4), W = 200; for (let i = 0; i < W; i++) { const s = r(-6, 22), y = r(9, 44), w = r(.4, 2.6), h = r(.3, 1.8); if (busy(s, y)) continue; r() < .55 ? add(slab(s, y, r(-.2, .2), w, h, r(.5, 1.3), .08), .05) : cut(slab(s, y, -.1, w * .7, h * .6, r(.6, 1.6), .06), .04); }
    for (let i = 0; i < 40; i++) { const s = r(-6, 22); add(slab(s, 7.75 + r(.05, .4), -3.95, r(.3, 1.6), r(.2, .45), .5, .05), .03); }
    const o = own(MAIN); put('front', { cell: .2, lo: [-7.4, 2.4, -5.2], hi: [23.8, 46, 6.6], base: (x, y, z) => max(-z + .25 * noise3(x / 6, y / 7, 1) - .5 * smooth(30, 44, y), z - 6, abs(x - 8.2) - 15.4, y - 45.4, 2 - y), ops, rough: (x, y, z) => .05 * noise3(x / 1.4, y / 1.4, z / 1.4) + .09 * noise3(x / 4, y / 6, z / 4), tag: () => 1, ...o }, 'field', [.5, .5, .5], 1.35); }
  // ---- the buttress in the middle of the picture, and the hanging rock at its left edge
  { const ops = [[slab(-6, 2, 53.6, 5.4, 62, 7.4, 1.8, .12, 3.4), 'add', 0], [slab(-3.7, 20, 51.8, 2.6, 44, 3.2, .7, .12), 'add', 1.1], [slab(-8.6, 8, 50.5, 2.2, 22, 2.4, .6, .3), 'add', 1], [mouth(-3.4, 2.6, 50.4, 3.2, 4.2, 7, -.5, 1.6), 'cut', .4], [slab(-5.8, 12.4, 49.6, 1.7, 3.8, 1.6, .2, .12), 'cut', .1], [slab(-7.6, 24, 49.4, 2, 7, 1.4, .2, .12), 'cut', .1], [slab(-2.6, 30, 49.9, 1.2, 5, 1.6, .2, .12), 'cut', .1], [slab(-6, 35, 53.6, 7.4, 2.6, 9.2, .6, .12), 'add', .8]];
    put('buttress', { cell: .27, lo: [-14, 2, 44], hi: [3.6, 66, 62], base: null, ops, rough: (u, y, v) => crag(u, y, v, .30) + .05, tag: p => 1.25 + .3 * noise3(p[0] / 3, p[1] / 5, p[2] / 3) }, 'field', [.5, .5, .5], 1); }
  { const ops = [[rod([-22, 62, 24], [-19.4, 25, 23], 5, 3), 'add', 0], [rod([-19.4, 25, 23], [-15.5, 8.4, 22.6], 2.7, .7), 'add', 1.6], [rod([-21.4, 40, 25.6], [-19.6, 14, 25.4], 2.2, .5), 'add', 1]];
    put('hang', { cell: .27, lo: [-26, 7, 14], hi: [-11, 60, 31], base: null, ops, rough: (u, y, v) => crag(u, y, v, .5), tag: () => 1.85 }, 'field', [.5, .5, .5], 1); }
  // ---- the dark machine tower at the right edge
  { const r = dice(77), ops = [[slab(15.4, 1, 16.6, 8.4, 62, 7.6, .7, .1, .8), 'add', 0], [slab(12.4, 19, 13.8, 3.4, 9, 3.6, .5, .1), 'add', .3], [slab(12.2, 8, 13.6, 2.6, 5, 3, .4, .1), 'add', .3], [slab(12.6, 31, 14, 4, 11, 4, .6, .1), 'add', .3], [slab(11.4, 15.4, 17, 1.6, 2.4, 5, .2, .1), 'cut', .1]]; for (let i = 0; i < 150; i++) { const y = r(4, 48), a = r() < .5, s = r() < .5 ? 'add' : 'cut'; ops.push([slab(a ? 11.3 : r(11.4, 18), y, a ? r(13, 20) : 12.8, a ? r(.4, .9) : r(.4, 1.8), r(.3, 2), a ? r(.4, 1.8) : r(.4, .9), .06, .1), s, .04]); }
    put('tower', { cell: .2, lo: [9, .6, 9.4], hi: [20.6, 50, 22], base: null, ops, rough: (u, y, v) => .05 * noise3(u / 1.5, y / 1.5, v / 1.5), tag: () => 1.05 }, 'field', [.5, .5, .5], 1.15); }
  // ---- the ring: painted steel in bands, with housings hung from it and struts into the rock
  { const { u, v, R, y } = RING, ops = [[hoop(u, y, v, R, 4.6, 3.6, .7), 'add', 0], [hoop(u, y - 2.2, v, R - 1.3, 2.2, 1.6, .5), 'add', .3], [hoop(u, y + 2.3, v, R + .7, 2.4, 1.6, .4), 'add', .3], [hoop(u, y + .5, v, R - 2.4, .7, .5, .1), 'cut', .06], [hoop(u, y - .7, v, R - 2.4, .5, .3, .1), 'cut', .06], [hoop(u, y - 3, v, R + .4, .5, .8, .1), 'cut', .06]], r = dice(55);
    for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI + .06, c = cos(a), s = sin(a); ops.push([slab(u + c * (R - 2.1), y - 2.2, v + s * (R - 2.1), i % 3 ? .5 : 1.5, i % 3 ? 3.6 : 4.8, i % 3 ? .9 : 1.2, .12, -a + PI / 2), 'add', .1]); if (r() < .5) ops.push([slab(u + c * R, y - 4.3, v + s * R, r(1.6, 4), 1.8, r(1.4, 3), .3, -a + PI / 2), 'add', .25]); }
    for (const [a, b, c, w, h, d, t] of [[33, 41.5, 118, 17, 3.6, 8, .5], [25, 43, 116, 8, 3, 6, -.1], [8, 43.5, 109, 13, 3.4, 9, -.9], [-1, 45, 96, 8, 3.6, 7, -1.2], [44, 44, 104, 8, 3.2, 8, .9], [40.4, 38, 121, 3.6, 5, 3.4, .2], [27.8, 38.4, 119, 2.6, 4.4, 2.6, .1]]) ops.push([slab(a, b, c, w, h, d, .5, t), 'add', .3]);
    for (const [a, b] of [[[36, 45, 114], [48, 44, 128]], [[24, 45, 115], [22, 43, 130]], [[2, 46, 104], [6, 40, 116]], [[42, 46, 100], [51, 42, 108]], [[-1, 48, 82], [-9, 47, 80]], [[42, 48, 82], [40, 46, 78]]]) ops.push([rod(a, b, .9, 1.3), 'add', .4]);
    put('ring', { cell: .3, lo: [-14, 36, 60], hi: [54, 54, 134], base: null, ops, tag: () => 1 }, 'field', [.035, .23, .27], 7); }
  return done;
}
