// The Under City's measurements, shared by every part of it, its ground and its light.
// u metres east, v metres north (deeper into the cave), y metres above the water. World: x = CX+u, z = CZ-v, y = LEVEL+y.
import { sm, lerp } from './under-base.js';
const { PI, sin, cos, exp, abs, max, min, hypot, atan2 } = Math;
export const WATER = 0;
// ---- the cave: a dark outer chamber, a mouth, one colossal hall, an inner chamber, and a tall torn opening that daylight pours through
const HALL = [[-1330, 60, 60], [-1290, 180, 190], [-1080, 330, 400], [-900, 345, 420], [-745, 215, 270], [-560, 320, 410], [-420, 285, 345], [-290, 205, 235], [-150, 245, 215], [-10, 178, 205], [60, 300, 300], [200, 350, 400], [430, 385, 480], [690, 352, 425], [900, 400, 485], [1085, 290, 415], [1180, 270, 420], [1300, 262, 430], [1420, 200, 385], [1455, 60, 90]];
// half width at the floor and height of the vault at v
export const hall = v => { let i = 0; while (i < HALL.length - 2 && HALL[i + 1][0] < v) i++; const [a, w, h] = HALL[i], [b, x, k] = HALL[i + 1], t = sm(a, b, v); return { a: lerp(w, x, t), h: lerp(h, k, t) }; };
// the pointed section of the vault: how high the bare rock is over (u, v), before folds and ledges
export const vault = (u, v) => { const { a, h } = hall(v), t = abs(u) / a; return t >= 1 ? 0 : h * (1 - t ** 1.8) ** (1 / 1.9); };
export const TEAR = { u: 22, v0: 1405, v1: 1500, half: 92, y0: 24, y1: 340 }; // the great arch at the north end, open to the sea outside
// smaller arches beside it: [u, half width, foot, crown]
export const ARCHES = [[178, 44, 52, 246], [-108, 25, 78, 205]];
// ---- the outside: the top of the mountain over the cave, and the sea cliff at its north end
export const SOUTH = -1330, SEA = 1486, crown = (u, v) => hall(min(max(v, -1250), 1395)).h + 66 + 16 * sin(u / 130 + 1) * cos(v / 170) + 9 * sin(u / 47 + v / 61), cliff = (u, y) => SEA + 13 * sin(u / 57 + 1.3) + 9 * sin(u / 23 + y / 90) - max(y, 0) * .05 + 95 * sin(u / 520) * sm(480, 1000, abs(u));
// ---- domes that break through the roof to the sky: [u, v, radius of the opening]
export const DOMES = [[-6, 176, 58], [22, 398, 50], [-26, 622, 40], [-30, 806, 54], [46, 930, 34], [-8, 1166, 62], [40, 1318, 36], [6, -470, 62], [-70, -610, 40], [20, -900, 78], [-110, -1075, 44], [150, -1010, 34]].map(([u, v, r]) => ({ u, v, r, top: crown(u, v), foot: vault(u, v) * .80 }));
export const inDome = (u, v, m = 0) => DOMES.some(d => hypot(u - d.u, v - d.v) < d.r * 1.35 + m);
// ---- the water: a pool inside the mouth, then a canal that winds north between the terraces and ends at the lock
export const POOL = { v0: -1270, v1: 300 }, LOCK = 1072;
export const mid = v => 58 * sin((v - 330) / 185) * sm(300, 470, v) * (1 - sm(930, 1080, v)) - 78 * sin((v + 250) / 175) * (1 - sm(-430, -250, v)) * sm(-1290, -1150, v);
export const half = v => 18 + 44 * exp(-(((v - 645) / 108) ** 2)) + 100 * (1 - sm(215, 350, v)) - 86 * (1 - sm(-400, -230, v)) + 62 * exp(-(((v + 905) / 105) ** 2)) + 26 * exp(-(((v + 510) / 70) ** 2));
// ---- the terraces: seven levels each side. One level is: promenade, a row of buildings, a narrow back alley, and rooms cut into the wall of the next level.
export const LEVELS = { '-1': [5, 24, 43, 63, 84, 107, 132], 1: [5, 24, 41, 62, 86, 108, 131] };
export const PROM = 9, ROW = 11, ALLEY = 4.5, STEP = PROM + ROW + ALLEY, TOP = 6;
export const level = (q, k) => LEVELS[q][k], from = (q, k) => 300 + 15 * k + (q > 0 ? 22 : 0), TO = 1060;
// a place on side q (-1 west, 1 east) at v, o metres back from the water's edge. a: the turn that makes a frame's front (-z) face the canal, its x running along the street.
export const facing = (fu, fv) => atan2(-fu, fv);
export function spot(q, v, o = 0) { const e = .5, c = (mid(v + e) - mid(v - e)) / (2 * e), l = hypot(1, c), O = half(v) + o, pu = mid(v) + q * O / l, pv = v - q * O * c / l;
  const w = (half(v + e) - half(v - e)) / (2 * e), tu = c + q * w, tl = hypot(tu, 1); return { u: pu, v: pv, a: facing(-q / tl, q * tu / tl) }; }
export const lip = (q, k, v) => spot(q, v, k * STEP); // the front edge of level k
// ---- the night-market crossing at the north end, one flat quarter after the Feng Chia streets in Taichung
export const CROSS = { u0: -205, u1: 205, v0: 1078, v1: 1400, y: 24 };
// ---- standing in the widened canal: two round podium towers and the stage of light between them
export const ISLES = [{ v: 566, r: 13, h: 110 }, { v: 724, r: 14, h: 100 }].map(i => ({ ...i, u: mid(i.v) })), STAGE = { u: mid(645), v: 645, r: 15, y: 43 };
// ---- roads and footbridges that cross the gorge. [side, level, v] to [side, level, v]; bow pushes the middle north. Roads climb one level per crossing.
const LINES = [
  ['road', 10, -1, 0, 345, 1, 1, 510, 0], ['road', 10, 1, 1, 770, -1, 2, 905, 0], ['road', 10, -1, 2, 850, 1, 3, 985, 0], ['road', 10, 1, 3, 940, -1, 4, 800, 0], ['road', 10, -1, 4, 760, 1, 5, 880, 14], ['road', 11, 1, 5, 610, -1, 6, 470, 0],
  ['foot', 4.5, -1, 1, 440, 1, 1, 440, 0], ['foot', 4.5, -1, 0, 830, 1, 0, 845, 0], ['foot', 5, -1, 2, 640, 1, 2, 652, 0], ['foot', 4.5, -1, 3, 532, 1, 3, 520, 0], ['foot', 4.5, -1, 3, 420, 1, 3, 436, 0], ['foot', 4.5, -1, 4, 1010, 1, 4, 1022, -8], ['foot', 4.5, -1, 5, 700, 1, 5, 716, 12], ['foot', 6, -1, 6, 900, 1, 6, 985, 0], ['foot', 5, -1, 5, 380, 1, 5, 400, -10]];
// A straight grade would bury one lane under the curved upper promenade.
// Ease into the pavement with zero slope at the seam and match the grade
// and height of the main run at the other end of the transition.
function grade(t) {
  const k = .15;
  if (t > 1 - k) return 1 - grade(1 - t);
  if (t >= k) return t;
  const s = t / k;
  return t * s * (2 - s);
}
export const SPANS = LINES.map(([kind, w, q0, k0, v0, q1, k1, v1, bow], id) => {
  const a = lip(q0, k0, v0), b = lip(q1, k1, v1), y0 = level(q0, k0), y1 = level(q1, k1), n = 40, P = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    P.push([lerp(a.u, b.u, t), lerp(a.v, b.v, t) + bow * sin(PI * t), lerp(y0, y1, kind === 'road' ? grade(t) : t)]);
  }
  return { id, kind, w, P, q0, k0, v0, q1, k1, v1 };
});
// Does a box standing at (u, v), turned a, get in the way of a crossing? Takes its size and its bottom and top.
export function clash(u, v, w, d, a, y0, y1, gap = 1) { const c = cos(a), s = sin(a); for (const S of SPANS) { const r = S.w / 2 + gap; for (const p of S.P) { const x = p[0] - u, z = v - p[1], lx = x * c - z * s, lz = x * s + z * c; if (abs(lx) < w / 2 + r && abs(lz) < d / 2 + r && y1 > p[2] - 2.6 && y0 < p[2] + 5.5) return S; } } return null; }
// How high it may rise before it meets one
export function room(u, v, w, d, a, y0, y1) { let top = y1; for (let i = 0; i < 4; i++) { let low = Infinity; const c = cos(a), s = sin(a); for (const S of SPANS) { const r = S.w / 2 + 1; for (const p of S.P) { const x = p[0] - u, z = v - p[1], lx = x * c - z * s, lz = x * s + z * c; if (abs(lx) < w / 2 + r && abs(lz) < d / 2 + r && top > p[2] - 2.6 && y0 < p[2] + 5.5) low = min(low, p[2] - 2.6); } } if (low === Infinity) break; top = low; } return top; }
// where a crossing lands on this promenade: keep a gap of its width clear there. Returns [v, half width] pairs.
// short level footbridges from the podium towers: [level, v], both sides
export const ISLE_LINKS = [[1, 566], [3, 566], [4, 566], [1, 724], [2, 724], [4, 724]];
export const landings = (q, k) => [...SPANS.flatMap(S => [...(S.q0 === q && S.k0 === k ? [[S.v0, S.w / 2 + 1]] : []), ...(S.q1 === q && S.k1 === k ? [[S.v1, S.w / 2 + 1]] : [])]), ...ISLE_LINKS.filter(l => l[0] === k).map(l => [l[1], 3])];
export const PALETTE = { pink: [1, .13, .48], magenta: [.95, .10, .85], violet: [.45, .16, 1], cyan: [.10, .85, 1], teal: [.05, .95, .68], amber: [1, .56, .18], gold: [1, .74, .32], red: [1, .09, .07], orange: [1, .32, .06], green: [.25, 1, .25], white: [.86, .93, 1] };
