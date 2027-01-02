// The plan of the Coastal City round the cove: districts, streets, water, lots. Pure maths, u east and v north like cove-plan.js, so the ground, the map and the builders all read the same plan.
import { clamp, lerp, smooth, noise3 } from './cove-math.js';
const { min, max, abs, hypot, sin, cos, PI, floor, atan2, round } = Math;
const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1)); return [hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t), t]; };
export const away = (u, v, L) => { let d = 1e9; for (let i = 1; i < L.length; i++) d = min(d, seg([u, v], L[i - 1], L[i])[0]); return d; };
export const inside = (u, v, P) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && u < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
// a smooth line through a few points
const curve = (L, step = 8, closed) => { const o = [], n = L.length, at = i => closed ? L[(i + n) % n] : L[clamp(i, 0, n - 1)]; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = max(1, round(hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let j = 0; j < m; j++) { const t = j / m; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } } o.push(closed ? L[0] : L[n - 1]); return o; };
// ---- water cut into the plain: the canal behind the beach hotels, and the harbour basin
export const CANAL = { p: curve([[318, 190], [306, 60], [318, -60], [380, -150], [520, -212], [670, -262], [800, -268]], 12), w: 34, bank: 3.2 };
export const HARBOUR = { u0: -900, u1: -430, v: -196, deck: 2.8, piers: [-838, -750, -662, -574, -486].map((u, i) => ({ u, w: i % 2 ? 26 : 20, v1: [-70, -48, -62, -40, -84][i] })), mole: [[-424, 10], [-470, 96], [-560, 142]], light: [-566, 146] };
// how the plain is worked to make room for them; called by natural() in cove-plan.js
export function shape(u, v, y) {
  if (u > 90 && u < 1010 && v > -480) { const d = away(u, v, CANAL.p) - CANAL.w / 2; if (d < 190) { if (y > CANAL.bank) y = min(y, CANAL.bank + max(0, d - 26) * .075 + smooth(80, 190, d) ** 2 * 900); if (d < 0) y = min(y, -3.6); else if (d < 26 && v < 150 && y > .4) y = CANAL.bank; } }
  if (u > HARBOUR.u0 - 200 && u < HARBOUR.u1 + 200 && v > -420) { const d = hypot(max(HARBOUR.u0 - u, 0, u - HARBOUR.u1), max(HARBOUR.v - v, 0)); if (d <= 0) y = min(y, -5); else if (y > HARBOUR.deck) y = min(y, HARBOUR.deck + max(0, d - 46) * .06 + smooth(110, 200, d) ** 2 * 200); else if (d < 46 && v < HARBOUR.v + 1) y = HARBOUR.deck; }
  return y;
}
// where the land mesh drops away behind a quay wall, and how wide the deck over the drop is
export const DECKW = 25, SEAWARD = 150;
export function quayGap(u, v) { let d = 1e9; if (u > 200 && u < 900 && v > -360 && v < SEAWARD) d = away(u, v, CANAL.p) - CANAL.w / 2; if (u > HARBOUR.u0 - 60 && u < HARBOUR.u1 + 60 && v > -260 && v < 48) d = min(d, hypot(max(HARBOUR.u0 - u, 0, u - HARBOUR.u1), max(HARBOUR.v - v, 0))); return d; }
// ---- the main roads. They bound the districts
const W = { avenue: 46, main: 20, street: 11, lane: 7, alley: 3.6 };
const R = (name, w, L, o = {}) => ({ name, w, p: curve(L, 10, o.closed), kind: o.kind || (w > 30 ? 'avenue' : 'main'), ...o });
export const CRATER = [980, -760], CITADEL = [-92, -968], ring = (r, a) => [CRATER[0] + cos(a) * r, CRATER[1] + sin(a) * r / 1.12];
const ringLine = (r, a, b, n = 26) => Array.from({ length: n + 1 }, (_, i) => ring(r, lerp(a, b, i / n)));
export const J = { a: [-72, -172], b: [-66, -478], c: [-96, -798], hw: [-968, -246], hm: [-532, -242], mw: [-934, -566], mm: [-462, -506], sw: [-1012, -862], sm: [-520, -792], ne: [226, -166], me: [232, -452], se: [262, -836], pe: [452, -430] };
export const ROADS = [
  R('Grand Avenue', W.avenue, [J.a, [-60, -320], J.b, [-84, -640], J.c, [-94, -884]]),
  R('Coast Road', W.main, [[-1130, -262], J.hw, [-740, -250], J.hm, [-360, -196], [-210, -160], J.a, [70, -176], J.ne]),
  R('Middle Road', W.main, [[-1150, -596], J.mw, [-700, -552], J.mm, [-280, -478], J.b, [90, -470], J.me, [350, -444], J.pe]),
  R('South Road', W.main, [[-1180, -900], J.sw, [-760, -818], J.sm, [-290, -812], J.c, [90, -806], J.se, [330, -880], [400, -980], [470, -1100]]),
  R('Works Street', 16, [J.hw, [-962, -400], J.mw, [-990, -710], J.sw]), R('Harbour Street', 16, [J.hm, [-508, -380], J.mm, [-478, -650], J.sm]), R('East Street', 16, [J.ne, [226, -310], J.me, [244, -640], J.se]),
  R('Canal Road', 16, [J.ne, [330, -186], [440, -232], [560, -276], [680, -318], [790, -322]]), R('Crater Road', 16, [[790, -322], ...ringLine(562, 1.9, .62, 14)]), R('Crater West', 14, [[790, -322], [660, -352], J.pe, [396, -560], [380, -720], J.se]),
  R('Beach Road', 18, [J.ne, [258, -110], [282, -58], [350, -30], [430, -56], [540, -108], [680, -166], [830, -166], [990, -142], [1160, -152], [1330, -190], [1500, -262]]),
];
// bridges carry these over the canal
export const BRIDGES = [{ road: 'Beach Road' }, { name: 'Palm Bridge', p: [[404, -52], [446, -230]], w: 12 }, { name: 'Crater Bridge', p: [[636, -152], [596, -290]], w: 12 }];
ROADS.push(R('Rim Walk', 5, Array.from({ length: 48 }, (_, i) => ring(434, i / 48 * 2 * PI)), { closed: true, kind: 'trail' }), R('Rim Stair', 5, [[664, -352], [700, -400], [690, -440], [668, -470]], { kind: 'trail' }));
for (const b of BRIDGES) if (b.p) ROADS.push(R(b.name, b.w, b.p, { bridge: true, kind: 'main' }));
// ---- the districts. a: the turn of its streets; long, deep: size of a block; wob: how crooked; lots come from STYLES
const D = (name, style, poly, a, long, deep, o = {}) => ({ name, style, poly, a, long, deep, wob: 0, street: W.street, lane: W.lane, ...o });
export const DISTRICTS = [
  D('Harbour', 'dock', [J.hw, J.hm, J.mm, J.mw], .03, 110, 62),
  D('Old Market', 'market', [J.hm, [-360, -196], [-210, -160], J.a, J.b, J.mm], .20, 62, 40, { wob: 9, street: 8, lane: 5 }),
  D('Grand Avenue', 'avenue', [J.a, J.ne, J.me, J.b], -.04, 84, 50),
  D('Citadel', 'citadel', [J.mm, J.b, J.c, J.sm], -.24, 76, 46, { wob: 7 }), D('Citadel', 'citadel', [J.b, J.me, J.se, J.c], .20, 76, 46, { wob: 6 }),
  D('Low Town', 'low', [J.mw, J.mm, J.sm, J.sw], .36, 70, 36, { street: 9, lane: 6, wob: 6 }),
  D('White Domes', 'white', [J.me, J.pe, [396, -560], [380, -720], J.se], 0, 60, 44, { round: [236, -640], street: 8, lane: 6 }), D('White Domes', 'white', [J.ne, [330, -186], [440, -232], [560, -276], [680, -318], [790, -322], [660, -352], J.pe, J.me], -.34, 64, 44, { wob: 7, street: 8, lane: 6 }),
  D('Canal Strip', 'strip', [[350, -30], [404, 62], [470, 20], [540, -34], [640, -88], [780, -104], [940, -92], [1160, -92], [1330, -140], [1330, -190], [1160, -152], [990, -142], [830, -166], [680, -166], [540, -108], [430, -56]], -.45, 90, 60, { spine: true }), D('Canal Strip', 'strip', [[350, -30], [430, -56], [540, -108], [680, -166], [830, -166], [860, -250], [800, -248], [670, -242], [520, -190], [400, -132], [345, -70]], -.40, 80, 42, { spine: true }),
  D('Crater Foot', 'hill', [[830, -166], [990, -142], [1160, -152], [1330, -190], [1420, -300], [1290, -330], [1100, -262], [980, -248], [870, -262]], -.06, 70, 38),
  D('Hill Rows', 'hill', [J.sm, J.sw, [-1010, -1010], [-820, -1180], [-640, -1120], [-470, -1240], [-330, -1180], [-210, -1040], [-180, -880], [-110, -806]], .10, 84, 44, { contour: true }), D('Hill Rows', 'hill', [J.c, J.se, [330, -880], [420, -1010], [360, -1170], [200, -1240], [60, -1160], [0, -1040], [-10, -880]], -.12, 84, 44, { contour: true }),
];
// ---- the landmarks: where each stands, how much ground it keeps clear, and which way it faces (rot: 0 looks north)
export const LANDMARKS = [
  { id: 'citadel', name: 'The Citadel', at: CITADEL, r: 74, y: 27 }, { id: 'gate', name: 'Citadel Gate', at: [-94, -860], r: 30 },
  { id: 'mushroom', name: 'Mushroom Tower', at: [-8, -338], r: 26 }, { id: 'obelisk', name: 'Panel Tower', at: [-136, -566], r: 26 }, { id: 'arena', name: 'Ring Hall', at: [62, -616], r: 46 },
  { id: 'dome', name: 'Great Dome Hall', at: [-286, -338], r: 52 }, { id: 'lookout', name: 'Market Lookout', at: [-424, -286], r: 13 },
  { id: 'lighthouse', name: 'Harbour Light', at: HARBOUR.light, r: 16, y: 3.4 }, { id: 'customs', name: 'Customs House', at: [-706, -286], r: 34 },
  { id: 'pavilion', name: 'White Pavilion', at: [318, -640], r: 44 }, { id: 'baths', name: 'Canal Baths', at: [480, -330], r: 40 }, { id: 'hotel', name: 'Beach Crescent', at: [642, -124], r: 42 },
  { id: 'cistern', name: 'Low Town Cistern', at: [-736, -664], r: 30 }, { id: 'eye', name: 'Crater Eye', at: ring(432, 2.35), r: 34 },
].map(l => ({ rot: 0, ...l }));
// open squares: [u, v, radius, name]
const FACING = { citadel: PI, gate: PI, mushroom: -PI / 2, obelisk: PI / 2, arena: -PI / 2, customs: PI, pavilion: PI, baths: PI, cistern: PI, eye: -2.36 }; for (const l of LANDMARKS) l.rot = FACING[l.id] || 0;
export const SQUARES = [[...J.a, 46, 'Sea Gate Square'], [...J.b, 44, 'Middle Square'], [-286, -412, 30, 'Dome Square'], [-430, -400, 17, 'Well Court'], [-640, -372, 24, 'Rope Yard'], [-742, -604, 26, 'Cistern Green'], [120, -320, 26, 'Fig Court'], [318, -572, 30, 'Palm Pool'], [...J.c, 40, 'Gate Square'], [-330, -640, 24, 'Kiln Court'], [160, -720, 22, 'Lantern Court'], [560, -246, 18, 'Canal Steps']];
export const PARKS = [{ name: 'Canal Park', poly: [[345, -200], [440, -246], [560, -290], [560, -330], [440, -300], [340, -240]] }];
// ---- what may be built where: [id, frontage, depth, height, how common]. Every id is a model called 'bd' + style + id
export const STYLES = {
  dock: [['A', 34, 26, 13, 3], ['B', 24, 22, 10, 3], ['C', 16, 20, 15, 3], ['D', 14, 14, 9, 3]],
  market: [['A', 11, 11, 7, 4], ['B', 14, 12, 10, 4], ['C', 9, 10, 6, 5], ['D', 16, 14, 13, 2], ['E', 12, 13, 9, 3], ['F', 8, 9, 12, 1]],
  avenue: [['A', 26, 20, 19, 3], ['B', 20, 18, 25, 3], ['C', 30, 22, 14, 2], ['D', 16, 18, 31, 2], ['E', 22, 20, 17, 3]],
  citadel: [['A', 18, 17, 15, 3], ['B', 15, 16, 20, 3], ['C', 22, 18, 12, 3], ['D', 12, 14, 26, 1], ['E', 16, 15, 11, 3]],
  low: [['A', 10, 11, 7, 4], ['B', 13, 11, 10, 4], ['C', 9, 11, 13, 2], ['D', 16, 12, 7, 3], ['E', 11, 12, 9, 4]],
  white: [['A', 14, 14, 9, 4], ['B', 18, 16, 11, 3], ['C', 11, 11, 7, 5], ['D', 13, 13, 18, 1], ['E', 22, 17, 8, 2]],
  strip: [['A', 32, 20, 34, 3], ['B', 24, 20, 48, 2], ['C', 28, 22, 22, 3], ['D', 18, 16, 14, 4]],
  hill: [['A', 11, 11, 8, 4], ['B', 14, 11, 7, 4], ['C', 10, 12, 11, 3], ['D', 17, 12, 9, 2]],
};
const GAP = { dock: 5, market: .5, avenue: 1.6, citadel: 1.2, low: .5, white: 3.2, strip: 9, hill: 3 };
const dice = s => (a = 1, b) => { s = (s * 16807) % 2147483647; const r = s / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
let made;
// natural is handed in, because the ground itself reads this file
export function city(natural) {
  if (made) return made; const r = dice(90211), streets = ROADS.map(q => ({ ...q })), lots = [];
  const near = L => { let k = 0; const o = []; for (const p of L) if (!o.length || hypot(p[0] - o.at(-1)[0], p[1] - o.at(-1)[1]) > .01) o.push(p); return o; };
  const spur = (u, v) => v < -870 && noise3(u / 150 + 2, 2.2, v / 420) > .34 - smooth(-880, -1240, v) * .42; const wet = (u, v) => natural(u, v) < 1.6, blocked = (u, v, k = 0) => LANDMARKS.some(l => hypot(l.at[0] - u, l.at[1] - v) < l.r + k);
  // the pieces of a line that lie in a district
  const cut = (L, d, w, kind) => { let part = []; const out = [], end = () => { if (part.length > 2) out.push({ name: d.name, kind, w, p: part, d }); part = []; }; for (const p of L) inside(p[0], p[1], d.poly) && !wet(...p) && !(d.contour && spur(...p)) && !blocked(p[0], p[1], -2) ? part.push(p) : end(); end(); streets.push(...out); return out; };
  for (const d of DISTRICTS) { const cu = d.poly.reduce((s, p) => s + p[0], 0) / d.poly.length, cv = d.poly.reduce((s, p) => s + p[1], 0) / d.poly.length, c = cos(d.a), s = sin(d.a), bend = (x, y) => { let u = cu + x * c - y * s, v = cv + x * s + y * c; if (d.wob) { u += d.wob * noise3(u / 90, 1.3, v / 90) * 1.6; v += d.wob * noise3(u / 90, 7.7, v / 90) * 1.6; } if (d.contour) v += 26 * noise3(u / 170, 4, v / 300); return [u, v]; };
    if (d.spine) { for (const w of lines(-700, 700, d.long, r, .2)) cut(Array.from({ length: 80 }, (_, i) => bend(w, -400 + i * 10)), d, d.lane, 'lane'); continue; }
    if (d.round) { const [ou, ov] = d.round, P = (q, a) => [ou + cos(a) * q, ov + sin(a) * q]; let k = 0; for (let q = 56; q < 520; q += d.deep) { cut(Array.from({ length: 100 }, (_, i) => P(q, -PI / 2 - .4 + i / 99 * (PI + .8))), d, k++ % 2 ? d.lane : d.street, 'street'); for (let a = -PI / 2 + r(.4); a < PI / 2 + .3; a += d.long / q * r(.85, 1.3)) cut(Array.from({ length: 16 }, (_, i) => P(q + i / 15 * d.deep, a + .1 * i / 15)), d, d.lane, 'lane'); } continue; }
    const mains = lines(-900, 900, d.deep, r, .12); for (let i = 0; i < mains.length; i++) { cut(Array.from({ length: 226 }, (_, k) => bend(-900 + k * 8, mains[i])), d, i % 2 ? d.lane : d.street, 'street'); if (i) for (const w of lines(-900, 900, d.long, r, .25)) if (r() < .86) cut(Array.from({ length: 13 }, (_, k) => bend(w + r(-.3, .3), lerp(mains[i - 1], mains[i], k / 12))), d, r() < .3 ? W.alley : d.lane, 'lane'); }
  }
  // ---- lots, set along every street with their fronts to it. A lot is refused where it meets a street, water, a square or another lot
  const cell = 24, grid = new Map(), G = (u, v) => floor(u / cell) + ',' + floor(v / cell), put = (m, k, x) => { const a = m.get(k); a ? a.push(x) : m.set(k, [x]); }, ways = new Map(); for (const s of streets) for (let i = 1; i < s.p.length; i++) { const a = s.p[i - 1], b = s.p[i]; const e = s.w / 2 + 14; for (let x = floor((min(a[0], b[0]) - e) / cell); x <= floor((max(a[0], b[0]) + e) / cell); x++) for (let y = floor((min(a[1], b[1]) - e) / cell); y <= floor((max(a[1], b[1]) + e) / cell); y++) put(ways, x + ',' + y, [a, b, s.w / 2, s]); }
  const corners = (l, e = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [l.u + l.t[0] * i * (l.w / 2 + e) + l.n[0] * j * (l.d / 2 + e), l.v + l.t[1] * i * (l.w / 2 + e) + l.n[1] * j * (l.d / 2 + e)]), hit = (A, B) => { for (const l of [A, B]) for (const x of [l.t, l.n]) { const f = q => { let lo = 1e9, hi = -1e9; for (const c of q.c) { const k = c[0] * x[0] + c[1] * x[1]; lo = min(lo, k); hi = max(hi, k); } return [lo, hi]; }, a = f(A), b = f(B); if (a[1] < b[0] + .3 || b[1] < a[0] + .3) return false; } return true; };
  const free = l => { l.c = corners(l); const pts = [...l.c, [l.u, l.v], ...[0, 1, 2, 3].map(i => [(l.c[i][0] + l.c[(i + 1) % 4][0]) / 2, (l.c[i][1] + l.c[(i + 1) % 4][1]) / 2])]; let lo = 1e9, hi = -1e9; for (const p of pts) { const y = natural(...p); lo = min(lo, y); hi = max(hi, y); if (y < 2 || blocked(p[0], p[1]) || SQUARES.some(q => hypot(q[0] - p[0], q[1] - p[1]) < q[2]) || PARKS.some(q => inside(p[0], p[1], q.poly)) || (ways.get(G(...p)) || []).some(([a, b, w]) => seg(p, a, b)[0] < w + .2)) return false; } if (hi - lo > (l.style === 'hill' ? 8 : 5) || hypot(l.u - 16, l.v - 45) < 214) return false; l.lo = lo; l.y = hi; const gu = floor(l.u / cell), gv = floor(l.v / cell); for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (const o of grid.get((gu + x) + ',' + (gv + y)) || []) if (hypot(o.u - l.u, o.v - l.v) < 48 && hit(l, o)) return false; put(grid, G(l.u, l.v), l); return true; };
  const zone = (u, v) => DISTRICTS.find(d => inside(u, v, d.poly)), choose = (S, room) => { const A = S.filter(a => a[1] <= room), t = r(A.reduce((s, a) => s + a[4], 0)); let k = 0; return A.find(a => (k += a[4]) >= t); };
  const line = (s, side) => { const L = [0]; for (let i = 1; i < s.p.length; i++) L.push(L[i - 1] + hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1])); const at = q => { let i = 1; while (i < L.length - 1 && L[i] < q) i++; const a = s.p[i - 1], b = s.p[i], t = (q - L[i - 1]) / (L[i] - L[i - 1] || 1), l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return { u: lerp(a[0], b[0], t), v: lerp(a[1], b[1], t), t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; };
    for (let q = 2; q < L.at(-1) - 6;) { const e0 = at(q), n0 = [-e0.t[1] * side, e0.t[0] * side], z = zone(e0.u + n0[0] * (s.w / 2 + 8), e0.v + n0[1] * (s.w / 2 + 8)); if (!z || z.contour && spur(e0.u, e0.v)) { q += 6; continue; } const style = s.kind === 'avenue' ? 'avenue' : z.style, S = STYLES[style]; let done = false; for (let k = 0; k < 4 && !done; k++) { const m = choose(S, k > 1 ? min(...S.map(a => a[1])) + 2 : 99); const [id, w, d, h] = m, e = at(q + w / 2), n = [-e.t[1] * side, e.t[0] * side], back = s.w / 2 + .5 + d / 2 + (style === 'white' || style === 'strip' ? r(1, 3) : r(.6)); const l = { style, id, w, d, h, u: e.u + n[0] * back, v: e.v + n[1] * back, t: e.t, n, area: z.name, on: s.kind }; if (free(l)) { l.rot = atan2(-n[0], n[1]) ; l.seed = r(); lots.push(l); q += w + GAP[style] * r(.5, 1.6) + (r() < .07 ? 5 : 0); done = true; } } if (!done) q += 3; } };
  for (const kind of ['avenue', 'main', 'street', 'lane']) for (const s of streets) if (s.kind === kind && !(s.bridge)) for (const side of [1, -1]) line(s, side);
  const lotAt = (u, v, k = 0) => { const x = floor(u / cell), y = floor(v / cell); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const l of grid.get((x + i) + ',' + (y + j)) || []) if (abs((u - l.u) * l.t[0] + (v - l.v) * l.t[1]) < l.w / 2 + k && abs((u - l.u) * l.n[0] + (v - l.v) * l.n[1]) < l.d / 2 + k) return l; };
  const wayAt = (u, v, k = 0) => (ways.get(G(u, v)) || []).some(([a, b, w]) => seg([u, v], a, b)[0] < w + k);
  const crossAt = (u, v, k, but) => (ways.get(G(u, v)) || []).some(([a, b, w, s]) => s !== but && w > 3 && seg([u, v], a, b)[0] < w + k);
  return made = { streets, lots, crossAt, lotAt, wayAt, zone, blocked };
}
function lines(a, b, step, r, j) { const o = []; for (let x = a + r(step); x < b; x += step * r(1 - j, 1 + j)) o.push(x); return o; }
