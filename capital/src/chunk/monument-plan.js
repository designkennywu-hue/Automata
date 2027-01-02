// The Monument city's plan, in metres, after Seoul's Gangnam: a wide river across the north, a tributary down the east side, a stream that joins it from the south west,
// wide avenues round superblocks, and hills to the south. u: east of the axis, v: north, both from the middle of the great square. No imports: the ground itself reads this file.
export const CORE_U = [-590, -380, -165, 165, 380, 590], CORE_V = [-480, -300, -105, 95, 290, 440, 610];
export const LOW = -7, WATER = -9, BED = -13; // heights below the streets: the river parks, the water's surface, its floor
// ---- the edges of the land, street line by street line. Everything between them lies LOW and holds water.
export const SOUTH_BANK = [[-3200, -900], [-2100, -20], [-1600, 360], [-1250, 590], [-900, 770], [-590, 860], [-380, 905], [-165, 935], [165, 935], [380, 905], [590, 860], [980, 770]];
export const EAST_BANK = [[1190, 770], [1600, 740], [2050, 850], [2600, 1130], [3400, 1650]];
export const NORTH_BANK = [[-3200, -200], [-2100, 640], [-1600, 960], [-1250, 1160], [-900, 1320], [-590, 1410], [-165, 1480], [165, 1480], [590, 1420], [980, 1350], [1190, 1330], [1600, 1320], [2050, 1430], [2600, 1700], [3400, 2200]];
export const TRIB_W = [[980, 770], [975, 440], [950, 95], [945, -105], [985, -480], [1060, -860]], TRIB_E = [[1190, 770], [1185, 440], [1160, 95], [1155, -105], [1195, -480], [1270, -860], [1370, -1250], [1520, -1750], [1800, -2600]], TRIB_S = [[1130, -985], [1238, -1500], [1310, -1750], [1590, -2600]];
export const STREAM_N = [[1060, -860], [590, -1010], [165, -1115], [-165, -1175], [-590, -1240], [-900, -1280], [-1250, -1345], [-1800, -1430], [-3000, -1500]], STREAM_S = [[1130, -985], [590, -1118], [165, -1222], [-165, -1282], [-590, -1347], [-900, -1388], [-1250, -1452], [-1800, -1540], [-3000, -1610]];
const at = (P, k, i) => { let a = 0; while (a < P.length - 2 && (P[a + 1][i] - k) * Math.sign(P.at(-1)[i] - P[0][i]) < 0) a++; const p = P[a], q = P[a + 1], t = (k - p[i]) / (q[i] - p[i]); return p[1 - i] + (q[1 - i] - p[1 - i]) * t; };
const SOUTH = [...SOUTH_BANK, ...EAST_BANK]; export const southBank = u => at(SOUTH, u, 0), northBank = u => at(NORTH_BANK, u, 0), tribWest = v => v > -985 ? at([...TRIB_W, TRIB_S[0]], v, 1) : at(TRIB_S, v, 1), tribEast = v => at(TRIB_E, v, 1), streamNorth = u => at(STREAM_N, u, 0), streamSouth = u => at(STREAM_S, u, 0);
// ---- the water inside it, with softly bending shores
const sm = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const soft = (f, r) => k => { let s = 0; for (let i = -3; i <= 3; i++) s += f(k + i * r / 3); return s / 7; }, sb = soft(southBank, 170), nb = soft(northBank, 170), tw = soft(tribWest, 110), te = soft(tribEast, 110), yn = soft(streamNorth, 110), ys = soft(streamSouth, 110);
export const RIVER = { south: u => sb(u) + 128 + 9 * Math.sin(u / 210), north: u => nb(u) - 104 - 8 * Math.sin(u / 260 + 1) }; // v of the two shores
export const TRIB = { west: v => tw(v) + 78 + 7 * Math.sin(v / 90), east: v => te(v) - 68 - 8 * Math.sin(v / 120 + 2), top: 800 }; // u of its shores
export const STREAM = { mid: u => (yn(u) + ys(u)) / 2 + 9 * Math.sin(u / 85), half: u => 8 + 2.5 * Math.sin(u / 47), end: 1120 }; // it bends about in a green valley
export const wet = (u, v) => { const r = Math.min(v - RIVER.south(u), RIVER.north(u) - v), t = v < TRIB.top + 200 ? Math.min(u - TRIB.west(v), TRIB.east(v) - u) : -99, s = u < STREAM.end + 40 ? STREAM.half(u) - Math.abs(v - STREAM.mid(u)) : -99; return Math.max(r, t, s); }; // metres inside the water, less than 0 on land
// ---- how far inside the low ground a point is, measured from the street line; 0 or less on the city's own level
const RIMS = [[...SOUTH_BANK, ...TRIB_W.slice(1), ...STREAM_N.slice(1)], [...STREAM_S.slice().reverse(), ...TRIB_S.slice(1)], [...EAST_BANK.slice().reverse(), ...TRIB_E.slice(1)], NORTH_BANK].flatMap(P => P.slice(1).map((q, i) => { const p = P[i], d = [q[0] - p[0], q[1] - p[1]]; return [p, d, d[0] ** 2 + d[1] ** 2]; }));
export function inside(u, v) { const r = v > southBank(u) && v < northBank(u), t = v < 800 && u > tribWest(v) && u < tribEast(v), s = u < 1130 && v < streamNorth(u) && v > streamSouth(u) || u > 1050 && u < 1140 && v < -855 && v > -990; let m = 1e9; for (const [p, d, l] of RIMS) { const k = Math.min(1, Math.max(0, ((u - p[0]) * d[0] + (v - p[1]) * d[1]) / l)), e = Math.hypot(u - p[0] - d[0] * k, v - p[1] - d[1] * k); if (e < m) m = e; } return r || t || s ? m : -m; }
// height above the streets: level by the kerb, a green slope from 17 to 40 m in, the park at its foot, and the water's floor. Hills rise in the south.
export const hills = (u, v) => { const d = -1720 - v - 60 * Math.sin(u / 300); if (d < 0) return 0; const k = sm(d / 900); return k * (95 + 70 * Math.sin(u / 340 + 1) + 45 * Math.sin(u / 150 + v / 260) + 150 * sm((d - 500) / 1500)) + 10 * k * Math.sin(u / 60) * Math.sin(v / 70); };
// ---- the lane quarters stand on hills of their own. Each climbs from the level of its avenues to a crest that lies to one side, so one face is long and gentle and the other steep. RISE: how high it wants to go
export const RISE = { w1: 15, w3: 15, x3: 18, x5: 16, s1: 17, s3: 13, t2: 34, t5: 11, e3: 19, j3: 34, j7: 15, h4: 32, shore5: 9, cornerWN: 8, cornerWS: 8, cornerEN: 6, cornerES: 6 };
let knolls = null; const sow = (n, k) => { let h = k * 97 + 13; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 99991; return h / 99991; };
function rises() { const quads = [...NEW.filter(b => RISE[b.name]).map(b => [b.name, b.p]), ['cornerWN', Q(-590, -380, 440, 610)], ['cornerWS', Q(-590, -380, -480, -300)], ['cornerEN', Q(380, 590, 440, 610)], ['cornerES', Q(380, 590, -480, -300)]]; return quads.map(([name, p]) => { const E = p.map((a, i) => { const b = p[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, n: [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], r: 0 }; }), far = (e, q) => (q[0] - e.a[0]) * e.n[0] + (q[1] - e.a[1]) * e.n[1], cx = p.reduce((s, q) => s + q[0], 0) / 4, cy = p.reduce((s, q) => s + q[1], 0) / 4; for (const e of E) if (far(e, [cx, cy]) < 0) e.n = [-e.n[0], -e.n[1]];
  let short = 1e9; for (let i = 0; i < 2; i++) { const D = Math.min(far(E[i], p[(i + 2) % 4]), far(E[i], p[(i + 3) % 4])) - 62, c = sow(name, i) < .5 ? .36 : .64; E[i].r = D * c; E[i + 2].r = D * (1 - c); short = Math.min(short, E[i].r, E[i + 2].r); }
  return { E, x0: Math.min(...p.map(q => q[0])), x1: Math.max(...p.map(q => q[0])), y0: Math.min(...p.map(q => q[1])), y1: Math.max(...p.map(q => q[1])), h: Math.min(RISE[name], short * (RISE[name] > 30 ? .33 : .27)), k: sow(name, 5) * 6 }; }); }
export function knoll(u, v) { knolls ??= rises(); for (const b of knolls) { if (u < b.x0 || u > b.x1 || v < b.y0 || v > b.y1) continue; let k = b.h; for (const e of b.E) { k *= sm(((u - e.a[0]) * e.n[0] + (v - e.a[1]) * e.n[1] - 31) / e.r); if (k <= 0) break; } if (k <= 0) continue;
  // it rolls a little, and stays low where the railway and the fast road pass over
  return k * (1 + .10 * Math.sin(u / 34 + b.k) * Math.sin(v / 41 + b.k * 2)) * sm((Math.abs(u - 486) - 16) / 60) * sm((Math.abs(u + 380) - 24) / 60); } return 0; }
export function level(u, v) { const k = knoll(u, v); if (k > 0) return k; if (v < -1700) return (inside(u, v) > 0 ? 0 : 1) * hills(u, v) + low(u, v); return low(u, v); }
function low(u, v) { const d = inside(u, v); if (d < 17) return 0; const w = wet(u, v); return LOW * sm((d - 17) / 23) + (BED - LOW) * sm((w + 1) / 9); }
// ---- the blocks. Each: its corners [u, v] going round, and what fills it. The core is the first district; everything else grows round it.
const Q = (u0, u1, v0, v1) => [[u0, v1], [u1, v1], [u1, v0], [u0, v0]], row = (u0, u1, v0, top) => [[u0, top(u0)], [u1, top(u1)], [u1, v0], [u0, v0]], round = n => Math.round(n), sN = u => round(southBank(u)), yN = u => round(streamNorth(u)), yS = u => round(streamSouth(u));
const RIM = { '-1250': -1700, '-900': -1680, '-590': -1650, '-165': -1620, '165': -1590, '590': -1500 };
export const NEW = [
  // north of the core, along the river
  ['shore1', 'homes', row(-590, -380, 610, sN)], ['shore2', 'campus', row(-380, -165, 610, sN)], ['flares', 'flares', row(-165, 165, 610, sN)], ['pool', 'pool', row(165, 380, 610, sN)], ['shore5', 'lanes', row(380, 590, 610, sN)],
  // west: two columns of superblocks
  ['w1', 'lanes', Q(-900, -590, -860, -480)], ['terraces', 'terraces', Q(-900, -590, -480, -105)], ['w3', 'lanes', Q(-900, -590, -105, 95)], ['spire', 'spire', Q(-900, -590, 95, 440)], ['w5', 'homes', row(-900, -590, 440, sN)],
  ['x1', 'homes', Q(-1250, -900, -860, -480)], ['x2', 'campus', Q(-1250, -900, -480, -105)], ['x3', 'lanes', Q(-1250, -900, -105, 95)], ['x4', 'offices', Q(-1250, -900, 95, 440)], ['x5', 'lanes', row(-1250, -900, 440, sN)],
  // south of the core, down to the stream
  ['s1', 'lanes', Q(-590, -165, -860, -480)], ['fountain', 'fountain', Q(-165, 165, -860, -480)], ['s3', 'lanes', Q(165, 590, -860, -480)],
  ...[[-1250, -900, 'homes'], [-900, -590, 'lanes'], [-590, -165, 'campus'], [-165, 165, 'offices'], [165, 590, 'lanes']].map(([a, b, k], i) => ['t' + (i + 1), k, [[a, -860], [b, -860], [b, yN(b)], [a, yN(a)]]]),
  // east of the core, up to the tributary
  ['mall', 'mall', [[590, -105], [945, -105], [985, -480], [590, -480]]], ['e2', 'offices', [[590, 95], [950, 95], [945, -105], [590, -105]]], ['e3', 'lanes', [[590, 440], [975, 440], [950, 95], [590, 95]]], ['e4', 'homes', [[590, 860], [980, 770], [975, 440], [590, 440]]], ['citadel', 'citadel', [[590, -480], [985, -480], [1060, -860], [590, -1010]]],
  // over the tributary
  ['stadium', 'stadium', [[1190, 770], [1600, 740], [1600, 440], [1185, 440]]], ['j1', 'homes', [[1600, 740], [2050, 850], [2050, 440], [1600, 440]]], ['j2', 'homes', [[1185, 440], [1600, 440], [1600, 95], [1160, 95]]], ['j3', 'lanes', Q(1600, 2050, 95, 440)], ['lakeW', 'lake', [[1160, 95], [1600, 95], [1600, -105], [1155, -105]]], ['lakeE', 'lake', Q(1600, 2050, -105, 95)],
  ['needle', 'needle', [[1155, -105], [1600, -105], [1600, -480], [1195, -480]]], ['j6', 'homes', Q(1600, 2050, -480, -105)], ['j7', 'lanes', [[1195, -480], [1600, -480], [1600, -860], [1270, -860]]], ['j8', 'homes', Q(1600, 2050, -860, -480)],
  // over the stream, at the foot of the hills
  ...[[-1250, -900, 'homes'], [-900, -590, 'campus'], [-590, -165, 'homes'], [-165, 165, 'lanes'], [165, 590, 'homes']].map(([a, b, k], i) => ['h' + (i + 1), k, [[a, yS(a)], [b, yS(b)], [b, RIM[b]], [a, RIM[a]]]]), ['h6', 'homes', [[590, -1118], [1130, -985], [1238, -1500], [590, -1500]]]
].map(([name, kind, p]) => ({ name, kind, p }));
export const kindAt = (u, v) => NEW.find(b => b.p.every((a, i) => { const c = b.p[(i + 1) % b.p.length]; return (c[0] - a[0]) * (v - a[1]) - (c[1] - a[1]) * (u - a[0]) < 0; }));
// is this ground part of the built city or the water? Used to keep the giants in the mist off it.
export const taken = (u, v, m = 0) => inside(u, v) > -m || u > -1290 - m && u < 1220 + m && v > -1720 - m && v < southBank(u) || u > 1100 && u < 2090 + m && v > -900 - m && v < southBank(u);
// roads that cross the low ground on bridges. Streets of the grid carry on over the tributary and the stream; four avenues cross the river.
export const CROSSINGS = { trib: [440, 95, -105, -480, -860], stream: [-1250, -900, -590, -165, 165, 590], river: [{ u: -900, name: 'Twin deck bridge' }, { u: 165, name: 'Arch bridge' }, { u: 980, name: 'Mouth bridge' }, { u: 1600, name: 'Harp bridge' }] };
