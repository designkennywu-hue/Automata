// The lie of the land for the Coastal City. u runs east, v north, y up from the sea, all in metres. The cove is a bent inlet in a headland; the sea is north.
import { clamp, lerp, smooth, noise3 } from './cove-math.js'; import { shape, quayGap, city, SQUARES, LANDMARKS } from './cove-city.js';
const { min, max, abs, hypot, sin, cos, exp, sqrt } = Math;
// a smooth reading of a table of [v, value]
const table = T => v => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) { const a = T[max(0, i - 2)], b = T[i - 1], c = T[i], d = T[min(T.length - 1, i + 1)], t = (v - b[0]) / (c[0] - b[0]), m = (c[1] - a[1]) / (c[0] - a[0] || 1) * (c[0] - b[0]), n = (d[1] - b[1]) / (d[0] - b[0] || 1) * (c[0] - b[0]), s = t * t, q = s * t; return (2 * q - 3 * s + 1) * b[1] + (q - 2 * s + t) * m + (3 * s - 2 * q) * c[1] + (q - s) * n; } return T.at(-1)[1]; };
// the foot of the west wall and the east wall, and the two edges of the water between them
export const WEST = table([[-62, -20], [-40, -27], [-10, -29], [14, -25], [26, -25.5], [31, -22], [48, -10], [60, -9], [80, -5], [98, 1], [108, 7], [118, 15], [130, 24], [142, 31], [158, 32], [172, 24], [190, 2]]);
export const EAST = table([[-62, 4], [-40, 11], [-10, 14], [12, 13], [26, 15.5], [33, 18.2], [44, 23.5], [60, 28.5], [80, 36], [98, 44.5], [112, 52], [124, 56], [140, 53.5], [152, 52.5], [164, 56], [176, 68], [190, 92]]);
export const QUAY = table([[-62, -10], [-40, -17], [-10, -20], [10, -20], [27, -14.7], [35.6, -9.4], [47, -3.3], [59, 2.8], [72, 5.6], [86, 9.6], [100, 15], [115, 21.5], [130, 28.5], [142, 32.5], [158, 33], [172, 25], [190, 3]]);
export const SHORE = table([[-62, -4], [-40, -1], [-10, -1.5], [10, 0], [26, 4.6], [33, 9.2], [44, 15], [50, 16.2], [56, 15.6], [65, 18.6], [77, 26.4], [90, 32.5], [110, 41.5], [124, 47], [132, 50], [150, 52], [164, 55.5], [176, 67], [190, 91]]);
export const DECK = 3.1, UPPER = 8.7, MOUTH = 151, SEA = 168, V0 = -46;
export const middle = v => (WEST(v) + EAST(v)) / 2, half = v => (EAST(v) - WEST(v)) / 2;
// how far a point stands inside the rock; negative in the open cove. The inlet closes at its south end
export const inRock = (u, v) => { const s = max(WEST(v) - u, u - EAST(v)) * .86, e = (V0 - v); return e > -14 ? sqrt(max(s, 0) ** 2 + max(e, 0) ** 2) + min(max(s, e), 0) : s; };
// the natural country round it: a headland, a coast of beaches, a plain, and an old crater inland
const coast = u => SEA + 9 * sin(u / 41) + 26 * sin(u / 173 + .8) - 210 * smooth(170, 760, u) - 300 * smooth(-150, -900, u) - 260 * smooth(900, 2400, abs(u)) - 34 * exp(-(((u - 44) / 62) ** 2));
export const seaward = (u, v) => v - coast(u);
export function natural(u, v) {
  const s = -seaward(u, v), n = noise3(u / 140, 1.5, v / 140) * .6 + noise3(u / 47, 4.5, v / 47) * .28 * smooth(1500, 700, hypot(u, v)) + noise3(u / 15, 7.5, v / 15) * .1 * smooth(460, 260, hypot(u, v)), beach = s < 0 ? max(-7, s * .05) : 2.6 * smooth(0, 60, s) + max(0, s - 60) * .012, head = exp(-(hypot((u - 16) / 215, (v - 45) / 190) ** 3));
  let y = beach + smooth(20, 160, s) * (2.5 + 4 * n) + head * smooth(-3, 9, s + 5 * n) * (57 + 7 * n);
  const cu = u - 980, cv = v + 760, r = hypot(cu, cv * 1.12) * (1 + .05 * n), rim = exp(-(((r - 430) / 95) ** 2)) * (150 + 46 * sin(Math.atan2(cv, cu) * 1 + 2.4) + 22 * n), slope = smooth(900, 430, r) * 34; y += smooth(30, 260, s) * (r < 430 ? max(rim, 26) : rim + slope * .5);
  y -= head * smooth(8, 40, s) * 11 * (1 - abs(noise3(u / 62 + 3, 8, v / 62))) ** 3 - head * 3; y += smooth(900, 3400, s) * (300 + 170 * noise3(u / 900, 2.5, v / 700) + 60 * n); return shape(u, v, y);
}
// the bed of the cove: a deep, straight western side against the quay, and sand shelving up to the east wall
export const bed = (u, v) => { const q = u - QUAY(v), s = SHORE(v) - u, sand = s < 0 ? min(1.5, -s * .115) + .05 * noise3(u / 3, 0, v / 3) : -s * .105 - .012 * s * s, west = -min(3.6, 1.2 + max(q, 0) * .7); return s < 0 ? sand : max(sand, west) - smooth(120, 175, v) * 2.5; };
export const open = (u, v) => inRock(u, v) < 0;
// what lies underfoot, for things that fly and drive; they ride on the water
// Read the same two triangles as net(). On steep banks the continuous
// hill can differ by several metres from the chords between grid points.
// The drone's ground lookup only searches two metres above its estimate.
let terrain;
function cellIndex(axis, x) {
  let lo = 0, hi = axis.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (axis[mid] <= x) lo = mid;
    else hi = mid;
  }
  return lo;
}
function surface(u, v) {
  const { us, vs, heights } = terrain;
  const i = cellIndex(us, u), j = cellIndex(vs, v), w = us.length, a = j * w + i;
  const x = (u - us[i]) / (us[i + 1] - us[i]), z = (v - vs[j]) / (vs[j + 1] - vs[j]);
  return x + z <= 1
    ? heights[a] * (1 - x - z) + heights[a + 1] * x + heights[a + w] * z
    : heights[a + w + 1] * (x + z - 1) + heights[a + 1] * (1 - z) + heights[a + w] * (1 - x);
}
export function level(u, v) {
  if (v > V0 - 12 && v < SEA + 14 && inRock(u, v) < 5) {
    // The sculpted walls and vaults supply their own contact surfaces.
    // Extending the underlying hill up to the nominal waterline blocks
    // the recessed shops and puts an invisible wall across the sea arch.
    const floor = u < QUAY(v) - .1 && v < MOUTH + 6 ? DECK : max(0, bed(u, v));
    return terrain ? max(floor, surface(u, v)) : floor;
  }
  const y = natural(u, v);
  if (terrain && abs(u) < 6300 && abs(v) < 6300) {
    const drawn = surface(u, v);
    if (drawn > y + 1.5 || (drawn > 0 && v > V0 - 18 && v < SEA + 30 && inRock(u, v) < 18)) return drawn;
  }
  return max(0, y);
}
// the land sits a little lower under paving, so it never shows through
const paved = (u, v) => city(natural).wayAt(u, v, 9) || SQUARES.some(q => hypot(q[0] - u, q[1] - v) < q[2] + 9) || LANDMARKS.some(l => hypot(l.at[0] - u, l.at[1] - v) < l.r + 14);
// one mesh for all the ground outside: fine by the cove, coarse far off, and sunk where the carved rock stands
export function net(V, I, X, Y, Z) { const axis = c => { const a = [0]; for (let v = 0, s; v < 6400; v += s) { s = v < 150 ? 3 : v < 1200 ? 8 : v < 1700 ? 25 : 130; a.push(v + s); } return [...a.slice(1).map(q => c - q).reverse(), ...a.map(q => c + q)]; }, us = axis(14), vs = axis(60), w = us.length, base = V.length / 6, first = I.length;
  for (const v of vs) for (const u of us) { const deep = v > V0 - 20 && v < 200 && inRock(u, v) < (u < 0 && v > 24 && v < 62 ? 13 : 5), gap9 = quayGap(u, v), y = deep ? -9 : gap9 > 0 && gap9 < 12 ? -5 : natural(u, v) - (v < -80 && abs(u) < 1600 && v > -1400 && paved(u, v) ? .5 : 0), e = 2, a = (natural(u + e, v) - natural(u - e, v)) / 2 / e, b = (natural(u, v + e) - natural(u, v - e)) / 2 / e, l = hypot(a, 1, b); V.push(X + u, Y + y - (inRock(u, v) < 24 && v < 210 ? .35 : 0), Z - v, -a / l, 1 / l, b / l); }
  const heights = new Float32Array(w * vs.length);
  for (let k = 0; k < heights.length; ++k) heights[k] = V[6 * (base + k) + 1] - Y;
  terrain = { us, vs, heights };
  for (let j = 0; j + 1 < vs.length; j++) for (let i = 0; i + 1 < w; i++) { const a = base + j * w + i; I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } return { first, count: I.length - first }; }
