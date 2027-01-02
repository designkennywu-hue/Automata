import {connectCity,exposed} from './city-access.js';
// Fast roads, for any city. A junction is a list of moves (leave this road, join that one); each move becomes a smooth line; each line finds its own height.
// If a move cannot be made within the allowed slope and headroom it is simply not built.
const PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const FAST = { way: { half: 12.6, grade: .045, lanes: 3 }, ramp: { half: 3.9, grade: .078 }, ring: { half: 5.4, r: 58 }, road: { half: 6.2, grade: .06 }, rail: { half: 5.2, grade: .03 }, clear: 7.3 };
export function highways({ access,rnd, height, lines: want, most = 8, on = () => true, lot = () => false, corner: isCorner = () => false }) {
  const lines = [], marks = new Map(), C = FAST.clear;
  // ---- a line: evenly spaced points that know their direction and distance
  const even = (p, step) => { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + dist(p[i], p[i - 1])); const L = s.at(-1), n = Math.max(2, Math.round(L / step)), o = []; let k = 0; for (let i = 0; i <= n; i++) { const u = L * i / n; while (k < s.length - 2 && s[k + 1] < u) k++; const t = (u - s[k]) / Math.max(1e-6, s[k + 1] - s[k]); o.push([p[k][0] + (p[k + 1][0] - p[k][0]) * t, p[k][1] + (p[k + 1][1] - p[k][1]) * t]); } return o; };
  function line(name, kind, xz, half, o = {}) { const n = xz.length, closed = !!o.closed, t = xz.map((_, i) => { const a = xz[i ? i - 1 : closed ? n - 2 : 0], b = xz[i < n - 1 ? i + 1 : closed ? 1 : n - 1], l = dist(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }), s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + dist(xz[i], xz[i - 1])); const L = { name, kind, xz, t, s, half, len: s.at(-1), y: null, pins: new Map(), ...o }; lines.push(L); return L; }
  const find = (L, s) => { s = L.closed ? ((s % L.len) + L.len) % L.len : clamp(s, 0, L.len); let a = 0, b = L.s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L.s[m] <= s ? a = m : b = m; } return [a, b, (s - L.s[a]) / (L.s[b] - L.s[a] || 1)]; };
  const at = (L, s, off = 0) => { const [a, b, t] = find(L, s), x = L.xz[a][0] + (L.xz[b][0] - L.xz[a][0]) * t, z = L.xz[a][1] + (L.xz[b][1] - L.xz[a][1]) * t, tx = L.t[a][0] + (L.t[b][0] - L.t[a][0]) * t, tz = L.t[a][1] + (L.t[b][1] - L.t[a][1]) * t, l = Math.hypot(tx, tz) || 1; return [x - tz / l * off, z + tx / l * off]; };
  const high = (L, s) => { const [a, b, t] = find(L, s); return L.y[a] + (L.y[b] - L.y[a]) * t; };
  // where on a line is this point? distance along, and how far to its right
  const project = (L, p) => { let best = 1e18, s = 0, off = 0; for (let i = 0; i + 1 < L.xz.length; i++) { const a = L.xz[i], b = L.xz[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz || 1, t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / q, 0, 1), ex = p[0] - a[0] - dx * t, ez = p[1] - a[1] - dz * t, d = ex * ex + ez * ez; if (d < best) { best = d; s = L.s[i] + Math.sqrt(q) * t; off = Math.sqrt(d) * Math.sign(ez * dx - ex * dz || 1); } } return { s, off, end: !L.closed && (s <= .01 || s >= L.len - .01) }; };

  const smooth = (p, n) => { for (let q = 0; q < n; q++) p = p.map((v, i) => i && i < p.length - 1 ? [0, 1].map(k => (p[i - 1][k] + 2 * v[k] + p[i + 1][k]) / 4) : v); return p; };
  const M = line('Expressway', 'way', smooth(even(want.a, 8), 150), FAST.way.half), B = line('Cross expressway', 'way', smooth(even(want.b, 8), 150), FAST.way.half), rail = line('Railway', 'rail', smooth(even(want.rail, 8), 60), FAST.rail.half);

  // ---- crossings, and which kind of junction each becomes. No kind is used twice while another is unused.
  const cross = (A, B) => { const o = []; for (let i = 0; i + 1 < A.xz.length; i++) for (let j = 0; j + 1 < B.xz.length; j++) { const p = A.xz[i], q = B.xz[j]; if (Math.abs(p[0] - q[0]) > 24 || Math.abs(p[1] - q[1]) > 24) continue; const p2 = A.xz[i + 1], q2 = B.xz[j + 1], r = [p2[0] - p[0], p2[1] - p[1]], w = [q2[0] - q[0], q2[1] - q[1]], d = r[0] * w[1] - r[1] * w[0]; if (Math.abs(d) < 1e-6) continue; const t = ((q[0] - p[0]) * w[1] - (q[1] - p[1]) * w[0]) / d, u = ((q[0] - p[0]) * r[1] - (q[1] - p[1]) * r[0]) / d; if (t >= 0 && t < 1 && u >= 0 && u < 1) o.push({ a: A.s[i] + t * dist(p, p2), b: B.s[j] + u * dist(q, q2), p: [p[0] + r[0] * t, p[1] + r[1] * t], sign: Math.sign(d), sin: Math.abs(d) / dist(p, p2) / dist(q, q2) }); } return o; };
  const X = cross(M, B).slice(0, 1).map(c => ({ ...c, B, sigma: c.sign, kind: want.kind }));

  // ---- heights. need = how high each point has to be; the line then keeps to its grade and never dips below.
  const ground = (L, i, pad = 1) => { let h = -1e9; for (const o of [-L.half - 2, 0, L.half + 2]) for (const w of [-5, 5]) { const [tx, tz] = L.t[i], [x, z] = L.xz[i]; h = Math.max(h, height(x - tz * o + tx * w, z + tx * o + tz * w)); } return h + pad; };
  const over = (L, need, O, gap = C, pad = 3) => L.xz.forEach((p, i) => { const q = project(O, p); if (!q.end && Math.abs(q.off) < L.half + O.half + pad) need[i] = Math.max(need[i], high(O, q.s) + gap); });
  function rise(L, need, grade, pins) { const n = need.length, y = need.slice(), step = i => L.s[i] - L.s[i - 1]; if (pins) for (const [i, v] of pins) y[i] = v; for (let i = 1; i < n; i++) y[i] = Math.max(y[i], y[i - 1] - grade * step(i)); for (let i = n - 2; i >= 0; i--) y[i] = Math.max(y[i], y[i + 1] - grade * step(i + 1)); if (pins) for (const [i, v] of pins) y[i] = v; for (let q = 0; q < (pins ? 5 : 40); q++) { const o = y.slice(); for (let i = 1; i < n - 1; i++) if (!pins?.has(i)) y[i] = (o[i - 1] + 2 * o[i] + o[i + 1]) / 4; } return L.y = y; }
  const flat = (L, up) => L.xz.map((_, i) => ground(L, i, up)); rise(rail, flat(rail, 7.6), FAST.rail.grade);
  { const need = flat(M, 9.6); over(M, need, rail, C + .8, 4); for (const x of X) { const top = Math.max(...need.filter((_, i) => Math.abs(M.s[i] - x.a) < 60)); M.s.forEach((s, i) => { if (Math.abs(s - x.a) < (x.kind === 'stack' ? 440 : 60)) need[i] = Math.max(need[i], top); }); } rise(M, need, FAST.way.grade); }
  { const need = flat(B, 9.6); over(B, need, rail, C + .8, 4); over(B, need, M, C + .5, 4); for (const x of X) { const up = high(M, x.a) + (x.kind === 'ring' ? 2 * C + 1 : C + .5); B.s.forEach((s, i) => { if (Math.abs(s - x.b) < (x.kind === 'ring' ? FAST.ring.r + 12 : 440)) need[i] = Math.max(need[i], up); }); } rise(B, need, FAST.way.grade); }

  const dropped = [], fits = (L, g) => { for (let i = 1; i < L.y.length; i++) if (Math.abs(L.y[i] - L.y[i - 1]) > g * (L.s[i] - L.s[i - 1])) { L.why = 'grade ' + ((L.y[i] - L.y[i - 1]) / (L.s[i] - L.s[i - 1])).toFixed(2) + ' at ' + i + '/' + L.y.length + ' y ' + L.y[i].toFixed(1) + ' held ' + [...L.pins.keys()].sort((a, b) => a - b).filter((v, k, z) => z[k - 1] !== v - 1 || z[k + 1] !== v + 1).map(k => k + ':' + L.pins.get(k).toFixed(1)); return false; } for (const O of lines) { if (O === L || !O.y) continue; for (let i = 0; i < L.xz.length; i++) { const q = project(O, L.xz[i]); if (q.end || Math.abs(q.off) > O.half + L.half - .5) continue; const d = Math.abs(high(O, q.s) - L.y[i]); if (d > .4 && d < 6.7) { L.why = 'headroom ' + d.toFixed(1) + ' at ' + i + '/' + L.y.length + ' ' + O.name + ' y ' + high(O, q.s).toFixed(1); return false; } } } return true; };
  // ---- one move of a junction: slide off one road, swing over, slide on to the other
  const bez = (a, b, c, d) => Array.from({ length: 41 }, (_, i) => { const t = i / 40, u = 1 - t; return [0, 1].map(k => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]); });
  function move(name, from, to, middle, o = {}) { const h = FAST.ramp.half, slide = (e, out) => { const run = e.run ?? 64, p = []; for (let u = 0; u <= run; u += 8) { const k = ease(out ? u / run : 1 - u / run), off = e.L.half - h - .3 + k * (2 * h + .6); p.push(at(e.L, e.s + e.dir * u, e.dir * off)); } return p; }, a = slide(from, true), b = slide(to, false); let p = even([...a, ...middle(a.at(-1), b[0], from, to), ...b], 7); const n = p.length; for (let q = 0; q < 14; q++) p = p.map((v, i) => i < 7 || i > n - 8 ? v : [0, 1].map(k => (p[i - 1][k] + 2 * v[k] + p[i + 1][k]) / 4));
    if (o.via) { const c = o.around, want = o.via.r, e = p.map(v => dist(v, c)), m = e.indexOf(Math.min(...e)); p = p.map((v, i) => { const k = (want - e[m]) * Math.exp(-(((i - m) / 11) ** 2)) * Math.min(1, Math.max(0, Math.min(i, n - 1 - i) - 9) / 10), g = Math.max(e[i], 1); return [v[0] + (v[0] - c[0]) / g * k, v[1] + (v[1] - c[1]) / g * k]; }); for (let q = 0; q < 8; q++) p = p.map((v, i) => i < 9 || i > n - 10 ? v : [0, 1].map(k => (p[i - 1][k] + 2 * v[k] + p[i + 1][k]) / 4)); }
    // a ramp keeps clear beside the road it has just left (or is about to join) until it has had room to climb
    const free = o.free ?? 16, keep = () => { for (const [e, back] of [[from, false], [to, true]]) { const side = back ? n - 9 : 8, sg = Math.sign(project(e.L, p[side]).off) || 1; for (let k = 8; k < free + 8; k++) { const i = back ? n - 1 - k : k; if (i < 1 || i > n - 2) continue; const q = project(e.L, p[i]), min = (e.L.half + h + .5) * (k < free || o.via ? 1 : 1 - (k - free) / 8); if (!q.end && q.off * sg < min) p[i] = at(e.L, q.s, sg * min); } } }; for (let r = 0; r < 4; r++) { keep(); for (let q = 0; q < 3; q++) p = p.map((v, i) => i < 9 || i > n - 10 ? v : [0, 1].map(k => (p[i - 1][k] + 2 * v[k] + p[i + 1][k]) / 4)); } keep();
    const L = line(name, 'ramp', p, h, { from: from.L, to: to.L, oneway: true, via: o.via }), touch = (O, lo, hi) => { const on = i => Math.abs(project(O, p[i]).off) < O.half + h + .45, set = i => L.pins.set(i, high(O, project(O, p[i]).s)); if (O === from.L) for (let i = 0; i < 11 && on(i); i++) set(i); else if (O === to.L) for (let i = n - 1; i > n - 12 && on(i); i--) set(i); else for (let i = lo; i <= hi; i++) if (on(i)) set(i); }; touch(from.L, 0, n >> 2); touch(to.L, n - (n >> 2), n); if (o.via) touch(o.via, n >> 3, n - (n >> 3));
    const known = [...L.pins.keys()].sort((x, y) => x - y), need = p.map((_, i) => ground(L, i, .45)); for (let k = 0; k + 1 < known.length; k++) { const i0 = known[k], i1 = known[k + 1]; for (let i = i0 + 1; i < i1; i++) need[i] = Math.max(need[i], L.pins.get(i0) + (L.pins.get(i1) - L.pins.get(i0)) * ((i - i0) / (i1 - i0) * .7 + .3 * ease((i - i0) / (i1 - i0)))); } for (const O of o.over || []) { p.forEach((v, i) => { if (L.pins.has(i)) return; const q = project(O, v), own = O === from.L || O === to.L; if (!q.end && Math.abs(q.off) < h + O.half + (own ? -.35 : 2)) need[i] = Math.max(need[i], high(O, q.s) + C + .35); }); } rise(L, need, FAST.ramp.grade, L.pins); return fits(L, .092) ? L : (lines.splice(lines.indexOf(L), 1), dropped.push(name + ': ' + L.why), null); }
  for (const x of X) { const { B, a, b, sigma, p: O } = x, W = (u, v) => { const m = at(M, a + u, v), r = at(B, b + sigma * v, -sigma * u), k = u * u / (u * u + v * v + 1e-6); return [m[0] * k + r[0] * (1 - k), m[1] * k + r[1] * (1 - k)]; }, m = (u, dir, run) => ({ L: M, s: a + u, dir, run }), r = (v, dir, run) => ({ L: B, s: b + sigma * v, dir: dir * sigma, run }), w = B.half, h = M.half, q = FAST.ramp.half;
    // curves are drawn in the junction's own bent grid (along the expressway, along the road), so they follow both roads as those curve
    const draw = p => (s, e) => { const w0 = W(...p[0]), w1 = W(...p.at(-1)), n = p.length - 1, d = [0]; for (let i = 1; i <= n; i++) d.push(d[i - 1] + dist(p[i], p[i - 1])); return p.map((v, i) => { const t = d[i] / d[n], c = W(...v); return [0, 1].map(j => c[j] + (s[j] - w0[j]) * (1 - t) + (e[j] - w1[j]) * t); }).slice(1, -1); }, oh = h + q + .3, ow = w + q + .3;
    const corner = (u, v, k, z = .62, wide = 0) => { const A = [-u * k, oh * k], D = [-ow * k, v * k]; return bez(A, [(-u + u * z) * k, (oh - wide) * k], [-ow * k, v * (1 - z) * k], D); }, back = (v, u, k, z = .62) => bez([ow * k, v * k], [ow * k, v * (1 - z) * k], [u * (1 - z) * k, oh * k], [u * k, oh * k]);
    x.lines = []; const add = (...z) => { const L = move(...z); if (L) x.lines.push(L); return L; };
    if (x.kind === 'ring') { const rr = FAST.ring.r, n = 48, y = high(M, a) + C + .4; const ring = line('Ring', 'ring', Array.from({ length: n + 1 }, (_, i) => { const g = i / n * 2 * PI; return [O[0] + Math.cos(g) * rr, O[1] + Math.sin(g) * rr]; }), FAST.ring.half, { closed: true, oneway: true, r: rr + FAST.ring.half + 1.2 }); ring.y = ring.xz.map(() => y); x.ring = ring; x.lines.push(ring);
      const c = (rr + FAST.ring.half + 1.2) * Math.SQRT1_2, touch = (A, D, C, dA, dD, dC) => { const a = dist(A, C) * .4, b = dist(D, C) * .4; return [...bez(A, [A[0] + dA[0] * a, A[1] + dA[1] * a], [C[0] - dC[0] * a, C[1] - dC[1] * a], C), ...bez(C, [C[0] + dC[0] * b, C[1] + dC[1] * b], [D[0] - dD[0] * b, D[1] - dD[1] * b], D).slice(1)]; }, g = Math.SQRT1_2;
      for (const k of [1, -1]) { add('Off ramp', m(-364 * k, k), r(300 * k, k), draw(touch([-300 * k, oh * k], [-ow * k, 300 * k], [-c * k, c * k], [k, 0], [0, k], [g * k, g * k])), { via: ring, around: O, free: 40, over: [rail] }); add('On ramp', r(364 * k, -k), m(300 * k, k), draw(touch([ow * k, 300 * k], [300 * k, oh * k], [c * k, c * k], [0, -k], [k, 0], [g * k, -g * k])), { via: ring, around: O, free: 34, over: [rail] }); } }
    if (x.kind === 'stack') { for (const k of [1, -1]) { add('Off ramp', m(-215 * k, k), r(150 * k, k), draw(corner(151, 150, k)), { over: [rail] }); add('On ramp', r(215 * k, -k), m(150 * k, k), draw(back(151, 150, k)), { over: [rail] }); }
      const z = (a, c1, c2, d) => draw(bez(a, c1, c2, d)); const kk = rnd() < .5 ? 1 : -1;
      add('Flyover', m(-470 * kk, kk), r(-400 * kk, -kk), z([-406 * kk, oh * kk], [-215 * kk, 50 * kk], [66 * kk, -130 * kk], [ow * kk, -400 * kk]), { free: 27, over: [M, B, rail, ...x.lines] }); add('High flyover', r(-520 * kk, kk), m(400 * kk, kk), z([-ow * kk, -456 * kk], [-70 * kk, -190 * kk], [110 * kk, 34 * kk], [400 * kk, oh * kk]), { free: 27, over: [M, B, rail, ...x.lines] }); } }
  // ---- ramps down to the street: beside the deck, wherever the street is wide enough and no crossing is in the way
  const drops = access ? connectCity(access,{M,B,lines,line,at,high,project,height,even}) : []; if(!access) for (const L of [M, B]) for (const dir of [1, -1]) { let last = -1e9; for (let u = 200; u < L.len - 200; u += 24) { if (u - last < 330 || drops.length >= most) continue; const s0 = dir > 0 ? u : L.len - u, o = L.half + FAST.ramp.half + .3, hgt = high(L, s0) - height(...at(L, s0)), len = Math.ceil((hgt / .066 + 96) / 7) * 7, p = []; for (let v = 0; v <= len; v += 7) p.push(at(L, s0 + dir * v, dir * (L.half - FAST.ramp.half - .3 + ease(v / 64) * (2 * FAST.ramp.half + .6)))); if (s0 + dir * len < 0 || s0 + dir * len > L.len || p.some(([x, z], i) => !on(x, z) || lot(x, z, 4.2) || i > p.length * .35 && isCorner(x, z)) || Math.abs(s0 + dir * len / 2 - (L === M ? X[0]?.a : X[0]?.b)) < 330 + len / 2) continue;
      const R = line('Street ramp', 'ramp', p, FAST.ramp.half, { from: L, to: L, oneway: true, drop: true }), n = p.length; p.forEach((v, i) => { const q = project(L, v); if (Math.abs(q.off) < L.half + R.half + .1 && i < 12) R.pins.set(i, high(L, q.s)); }); for (let i = n - 4; i < n; i++) R.pins.set(i, height(...p[i]) + .02); const k = Math.max(...[...R.pins.keys()].filter(i => i < n / 2)), y0 = R.pins.get(k), need = p.map((v, i) => i <= k || i >= n - 4 ? 0 : y0 + (height(...p[n - 1]) - y0) * (i - k) / (n - 4 - k)); rise(R, need, .09, R.pins); if (fits(R, .092)) { drops.push(R); last = u; } else lines.splice(lines.indexOf(R), 1); } }
  // ---- keep-clear map
  const G = 40, cell = (x, z) => Math.floor(x / G) * 10007 + Math.floor(z / G); for (const L of lines) L.xz.forEach(([x, z], i) => { const k = cell(x, z); marks.has(k) ? marks.get(k).push([L, i]) : marks.set(k, [[L, i]]); });
  const around = (x, z) => { const o = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = marks.get((Math.floor(x / G) + i) * 10007 + Math.floor(z / G) + j); if (k) o.push(...k); } return o; }, near = (x, z, m) => around(x, z).some(([L, i]) => dist(L.xz[i], [x, z]) < L.half + m);
  return { lines, M, B, rail, X, drops, dropped, at, high, project, around, near, height };
}

// ---- turning lines into concrete
import { barrier } from '../barriers.js';
import { viaductSection, overhead, pierFootprints } from './highway-section.js';
export const deckLift = L => L.merge ? .03 : L.kind === 'ramp' ? .07 : L.kind === 'ring' ? .1 : .03;
export function pave(H, { clearFoot,urban=false, barriers=[], landingRoads, landingLevel, reservePier, flip, face, put, frame, rnd, Q, pier = () => true, sound = () => false }) { const height = H.height;
  if (urban) H.feet = pierFootprints();
  const ink = [.06, .064, .07], steel = [.40, .41, .41], raw = [.37, .355, .33]; H.lines.forEach((L, id) => { const n = L.xz.length, h = L.half, P = (i, off, dy = 0) => {
      if(L.flare)off*=L.flare[i]/h;
      if(L.taper?.has(i)){
        const edge=-L.merge.side*h;
        off=edge+(off-edge)*L.taper.get(i);
      }
      return [L.xz[i][0] - L.t[i][1] * off, L.y[i] + dy, L.xz[i][1] + L.t[i][0] * off]; }, lift = deckLift(L), deep = L.kind === 'way' ? 1.9 : 1.45, g = L.xz.map(p => height(...p)), up = i => L.y[i] - g[i] > 3.4, two = (nm, a, b, c, d) => { face(nm, a, b, c, d); face(nm, d, c, b, a); };
    const rim=H.screws && (L===H.E || L===H.W);
    // Haunch the girder above a lower slip. The bearings keep their full
    // depth outside the crossing envelope.
    const haunch=rim && L.xz.map(([x,z],i)=>{
      let thickness=.86;
      for(const [other,j] of H.around(x,z)){
        const delta=L.y[i]-other.y[j];
        if(other===L||delta<5||delta>11)continue;
        const [u,v]=other.xz[j], gap=Math.hypot(x-u,z-v)-other.half-h;
        thickness=Math.min(thickness,.28+.58*Math.max(0,gap-3)/18);
      }
      return thickness;
    });
    // no wall where another road lies alongside
    const joined = (i,q) => {
      if(L.merge && L.taper.has(i))return q===-L.merge.side;
      if(L.openings?.some(a=>a.side===q&&i>=a.first&&i<=a.last))return true;
      const [x,y,z]=P(i,q*h);
      // At the foot of a ramp the street may belong to the district
      // builder. Test the parapet itself against same-height driving lanes.
      if(landingRoads && L.kind==='ramp' && landingRoads.overlaps(x,z,0,.8,.8,.5,y-.65,y+.65))return true;
      return H.around(x,z).some(([O,j])=>{
        if(O.merge?.host===L || L.merge?.host===O || O===L || O.kind==='rail' || !O.xz[j+1]) return false;
        const [u,v]=O.xz[j], dx=O.xz[j+1][0]-u, dz=O.xz[j+1][1]-v;
        const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
        return Math.abs(O.y[j]+(O.y[j+1]-O.y[j])*t-y)<.65 &&
          Math.hypot(x-u-dx*t,z-v-dz*t)<O.half+.55;
      });
    }, open = [-1, 1].map(q => L.xz.map((_, i) => L.kind !== 'rail' && joined(i, q)));
    const whole=P;
    const section = urban && viaductSection(L, deep, P, face, frame, H.feet);
    const slab = section ? section.slab : deep;
    // Blend pinned ramp ends between the street surface and junction markings.
    const top=k=>L.inline ? .07-.062*(1-ease((L.y[k]-g[k]-.02)/.32)) : L.kind==='ramp' && L.drop && landingLevel!=null
      ? lift-.088*(1-ease((L.y[k]-landingLevel-.06)/.35)) : lift;
    for (let i = 0; i + 1 < n; i++) { const j = i + 1, s = [L.s[i], L.s[j]]; const inkAt=(k,side)=>L.kind==='ramp' && open[side][k] ? 0 : 1;
      flip('fast' + L.kind, P(i, -h, top(i)), P(j, -h, top(j)), P(j, h, top(j)), P(i, h, top(i)), [[-h, inkAt(i,0), s[0]], [-h, inkAt(j,0), s[1]], [h, inkAt(j,1), s[1]], [h, inkAt(i,1), s[0]]]); const air = up(i) || up(j);
      if (air && section) section.soffit(i,j);
      else if (air) { const [a, b, c, d] = [P(i, -h, -deep), P(j, -h, -deep), P(j, h, -deep), P(i, h, -deep)]; face('deck', a, b, c, d);
        // Two longitudinal box girders, continuous through every bend. Stay
        // inside the structural depth where a crossing needs the full clearance.
        if(rim)for(const side of [-1,1]){
          const beam=(k,edge)=>P(k,side*6.6+edge*1.8,-deep-haunch[k]);
          for(const e of [-1,1])two('steel',P(i,side*6.6+e*2.2,-deep),P(j,side*6.6+e*2.2,-deep),beam(j,e),beam(i,e));
          face('deck',beam(i,-1),beam(j,-1),beam(j,1),beam(i,1));
        }
      }
      for (const q of [-1, 1]) { const k = (q + 1) / 2, shut = L.openings?.some(a=>a.side===q&&i>=a.first-1&&j<=a.last+1) ? !L.openings.some(a=>a.side===q&&i>=a.first&&j<=a.last) : L.merge && L.taper.has(j) ? !(L.taper.has(i)&&q===-L.merge.side) : !open[k][i] && !open[k][j];
        // tangent × up points toward positive offset. Reverse only the left
        // wall, or the outer fascia and parapet disappear when viewed below.
        const S = (a,b,c,d) => q < 0 ? face('deck',b,a,d,c) : face('deck',a,b,c,d);
        if (air) S(P(i,q*h,-slab),P(j,q*h,-slab),P(j,q*h,top(j)),P(i,q*h,top(i)));
        else if (L.drop) S(P(i, q * h, g[i] - L.y[i] - .4), P(j, q * h, g[j] - L.y[j] - .4), P(j, q * h, top(j)), P(i, q * h, top(i))); else if (shut) { const w = v => 2 + 2 * Math.max(0, L.y[v] - g[v]), V = v => { const p = P(v, q * (h + w(v))); p[1] = Math.min(height(p[0], p[2]) - .3, L.y[v]); return p; }; flip('verge', P(i, q * h, top(i)), P(j, q * h, top(j)), V(j), V(i)); }
        if(L.kind==='rail' && !air)continue;
        const intervals=clearFoot && L.kind!=='rail'
          ? exposed(H,L,P(i,q*h),P(j,q*h)) : shut?[[0,1]]:[];
        for(const [lo,hi] of intervals){
        const P=(index,off,dy=0)=>{
          const t=index===i?lo:hi;
          if(t===0 || t===1)return whole(index,off,dy);
          const a=whole(i,off,dy),b=whole(j,off,dy);
          return a.map((v,k)=>v+(b[k]-v)*t);
        };
        const shortened=lo>0 || hi<1;
        const screen=L.kind!=='rail' && sound(L,i,q) && (!clearFoot ||
          (air && !shortened && !open[k][i] && !open[k][j] && !open[k][i-1] && !open[k][j+1]));
        if(air || screen || L.kind!=='road' || L.y[i]-g[i]>1.6) {
          const edge=q*(h-(air?.18:.15));
          barrier(barriers,P(i,edge),P(j,edge),air?.36:.24,screen?3.9:air||L.host?1.05:.78);
        }
        if (air || clearFoot && L.host) {
          const e = h-.36, lip = section ? h-.24 : e;
          S(P(i,q*h,top(i)),P(j,q*h,top(j)),P(j,q*h,1.05),P(i,q*h,1.05));
          S(P(j,q*e,top(j)),P(i,q*e,top(i)),P(i,q*lip,1.05),P(j,q*lip,1.05));
          flip('deck',P(i,q*h,1.05),P(j,q*h,1.05),P(j,q*lip,1.05),P(i,q*lip,1.05));
          if (section && !L.closed) {
            if(!shortened)section.joint(i,q);
            // Close the visible cut ends at merges; leave the driveable gap.
            const cap = (k,dir) => {
              const a=P(k,q*h,top(k)), b=P(k,q*h,1.05), c=P(k,q*lip,1.05), d=P(k,q*e,top(k));
              if (q===dir) face('deck',d,c,b,a);
              else face('deck',a,b,c,d);
            };
            if (lo>0 || !i || open[k][i-1]) cap(i,-1);
            if (hi<1 || j===n-1 || open[k][j+1]) cap(j,1);
          }
        } else if (L.kind !== 'road' || L.y[i] - g[i] > 1.6) { two('steel', P(i, q * (h - .15), .45), P(j, q * (h - .15), .45), P(j, q * (h - .15), .78), P(i, q * (h - .15), .78)); if (i % 1 === 0) { const p = P(i, q * (h - .05)); put('box', p[0], p[1], p[2], .12, .75, .12, 'plain', steel); } }
        // sound walls face the town
        if(screen){
          const off=q*(h-.2), p=P(i,off), post=[.095,.125,.135];
          const band=(mat,a,b)=>two(mat,P(i,off,a),P(j,off,a),P(j,off,b),P(i,off,b));
          // Break up the acoustic wall at the panel joints. The last bays
          // step down toward the ramp opening for a clear sight line.
          const end=urban && (open[k][i-1] || open[k][j+1] || !sound(L,j,q));
          const cap=end?2.46:3.9;
          band('panel',1,1.71);
          band('steel',1.71,1.8);
          band('panel',1.8,cap-.12);
          band('steel',cap-.12,cap);
          put('box',p[0],p[1]+.9,p[2],.17,cap-.83,.17,'plain',post);
          if(urban){
            const len=Math.hypot(L.xz[j][0]-L.xz[i][0],L.xz[j][1]-L.xz[i][1]);
            const count=Math.max(1,Math.ceil(len/3.5)), b=P(j,off);
            for(let m=1;m<=count;m++){
              if(m===count && !end && j<n-1)continue;
              const t=m/count;
              put('box',p[0]+(b[0]-p[0])*t,p[1]+(b[1]-p[1])*t+.96,p[2]+(b[2]-p[2])*t,.12,cap-.91,.12,'plain',post,{seed:.42});
            }
          }
        } }
      }
      if (L.kind === 'way') {
        barrier(barriers,P(i,0),P(j,0),1.8,.8);
        for (const q of [-1, 1]) two('deck', P(i, q * .95, 0), P(j, q * .95, 0), P(j, q * .82, .8), P(i, q * .82, .8)); const t = 1.12 + .16 * Math.sin(i * 2.3), t2 = 1.12 + .16 * Math.sin(j * 2.3); flip('hedge', P(i, -.6, t), P(j, -.6, t2), P(j, .6, t2), P(i, .6, t)); for (const q of [-1, 1]) two('hedge', P(i, q * .82, .75), P(j, q * .82, .75), P(j, q * .6, t2), P(i, q * .6, t)); } }
    // hatched noses where a ramp parts from its road
    if (L.kind === 'ramp') for (const O of new Set([L.from, L.to, L.via])) { if (!O || O===L.street) continue; const v = L.xz.map((p, i) => { const q = H.project(O, p), g = Math.abs(q.off) - O.half - h; return { ...q, g, ok: !q.end && Math.abs(H.high(O, q.s) - L.y[i]) < 1.3 && g < 5 }; }); for (let i = 0; i + 1 < n; i++) { const a = v[i], b = v[i + 1]; if (!a.ok || !b.ok || (a.g < .02 && b.g < .02) || Math.abs(a.s - b.s) > 30) continue; const q = Math.sign(a.off), side = z => { const p = L.xz[z], c = H.at(O, v[z].s), l = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1, m = Math.min(h, l); return [p[0] + (c[0] - p[0]) / l * (m - .1), L.y[z] + .06, p[1] + (c[1] - p[1]) / l * (m - .1)]; }, edge = z => { const e = H.at(O, v[z].s, q * (O.half - .1)); return [e[0], H.high(O, v[z].s) + .06, e[1]]; }; flip('gore', edge(i), edge(i + 1), side(i + 1), side(i), [[0, Math.max(.1,a.g), a.s], [0, Math.max(.1,b.g), b.s], [Math.max(.1,b.g), Math.max(.1,b.g), b.s], [Math.max(.1,a.g), Math.max(.1,a.g), a.s]]); } }
    // Shared ramp forks need one striped nose between the two wheel paths.
    // Pair once, restrict to the same deck and stop before the slabs part.
    if(L.kind==='ramp') for(const O of H.lines.slice(0,id)){
      if(O.kind!=='ramp' || !((L.from && L.from===O.from)||(L.to && L.to===O.to))) continue;
      let last;
      for(let i=0;i<n;i++){
        const q=H.project(O,L.xz[i]), d=Math.abs(q.off), y=H.high(O,q.s);
        if(q.end || d<4.45 || d>h+O.half+.05 || Math.abs(y-L.y[i])>.18){last=null;continue;}
        const dir=Math.sign(q.off),w=d-4.25;
        const at=o=>{
          const [x,z]=H.at(O,q.s,dir*o);
          return [x,Math.max(y,L.y[i])+.104,z];
        };
        const a=at(2.125), b=at(d-2.125), s=L.s[i];
        if(last && last.dir===dir && q.s>last.q && q.s-last.q<12)
          flip('gore',last.a,a,b,last.b,[[0,last.w,last.s],[0,w,s],[w,w,s],[last.w,last.w,last.s]]);
        last={a,b,s,w,q:q.s,dir};
      }
    }
    // piers stand wherever the deck is high and nothing runs below; they shuffle along until they find such a spot
    // A spiral is carried on radial brackets from its central cage.
    // Vertical piers here would spear every turn underneath.
    const highBridge=rim;
    const spiral=H.screws && L.kind==='road' && L.from && L.to;
    const gap = highBridge ? 104 : L.kind === 'way' ? 34 : 28; if(!spiral) for (let s = gap / 2; s < L.len - 6; s += gap) { for (const d of highBridge?[0,10,-10,20,-20,32,-32,42,-42]:[0, 6, -6, 11, -11, 16, -16]) { const c = H.at(L, s + d), y = H.high(L, s + d), b = height(...c), hgt = y - deep - b; if (hgt < 1.6) break; const w = highBridge ? 9.6 : L.kind === 'way' ? h * .5 : 1.2; if (!pier(c[0], c[1], w)) continue; if (H.around(...c).some(([O, j]) => O !== L && O.y[j] < y - 1 && Math.hypot(O.xz[j][0] - c[0], O.xz[j][1] - c[1]) < O.half + w + 1.6)) continue; if (L.kind === 'ramp' && H.around(...c).some(([O, j]) => O !== L && O.kind !== 'ramp' && Math.abs(O.y[j] - y) < 1 && Math.hypot(O.xz[j][0] - c[0], O.xz[j][1] - c[1]) < O.half + 1)) break; const q = H.at(L, s + d + 2), f = frame(c[0], c[1], Math.atan2(-(q[1] - c[1]), q[0] - c[0])); let shafts;
      if(clearFoot){
        if(L.kind==='way'){
          shafts=[];
          for(const z of [-4,4,0,-7.5,7.5,-2.5,2.5,-9,9]){
            const [x,z0]=f.at(0,z);
            if(shafts.some(v=>Math.abs(v-z)<5.1) || !clearFoot(x,z0,2.48) || H.feet.occupied(x,z0,2.48)) continue;
            shafts.push(z);
            if(shafts.length===2)break;
          }
          if(!shafts.length)continue;
        } else if(!clearFoot(...c,1.8)||H.feet.occupied(...c,1.8))continue;
      }
      if(!highBridge && H.screws)reservePier?.(f,L.kind==='way'?4.2:2.8,L.kind==='way'?h*1.4:3.4);
      if(highBridge && hgt>=22) {
        reservePier?.(f,8,18);
        // Paired shafts on a common plinth with a bearing shelf and ties.
        f('box',0,b-2,0,8,9,18,'raw',raw);
        for(const side of [-1,1]) {
          f('box',0,b+7,side*5.7,5,hgt-13,5.6,'raw',raw);
          f('box',0,b+7,side*8.55,2.5,hgt-13,.18,'ribs',[.21,.23,.235]);
        }
        const stages=Math.max(2,Math.ceil((hgt-14)/48));
        for(let t=1;t<stages;t++){
          const base=b+7+(hgt-14)*t/stages;
          f('box',0,base,0,4,3,7,'stone',steel,{seed:.7});
          if(t%2===1){
            f('box',0,base+3,0,6,.54,17.8,'ribs',ink,{seed:.1});
            f('box',0,base+3.54,0,4.8,2.8,6.4,'ribbon',[.17,.22,.235],{seed:.44});
            f('box',0,base+6.34,0,5,.22,6.6,'raw',steel,{seed:.6});
          }
        }
        f('splay',0,y-deep-7.9,0,6,6,22,'raw',raw);
        f('box',0,y-deep-1.9,0,6,.64,23,'stone',steel);
        for(const side of [-1,1]) {
          f('box',0,y-deep-1.26,side*6.6,4,.55,3.6,'ribs',ink);
          f('box',0,b+6,side*5.7,6.4,2.2,6.7,'stone',steel);
        }
      } else if (section && L.kind==='way') section.support(f,y,b,raw,shafts);
      else if (L.kind === 'way') { for (const e of [-1, 1]) f('box', 0, b - 3, e * h * .46, 2.3, hgt + 1.7, 4.4, 'raw', raw); f('box', 0, y - deep - 1.5, 0, 2.7, 1.55, h * 1.8, 'raw', raw); } else { if (urban) H.feet.add(...c,1.67); f('box', 0, b - 3, 0, 1.9, hgt + 1.8, 2.6, 'raw', raw); f('splay', 0, y - deep - 1.7, 0, 2.1, 1.75, h * 1.7, 'raw', raw); } if (!H.screws && hgt > 6 && L.kind !== 'rail') for (const e of [-1, 1]) if (rnd() < .6) { const p = H.at(L, s + d, e * (h * .5)); if (!H.near(p[0], p[1], -h + 3) && (!clearFoot||clearFoot(...p,1.75))) put('leaf', p[0], b - .5, p[1], 3.4, 2.2, 3.4, 'leaf', [.07, .10, .04]); } break; } }
    // tall lamps, signs, and wires over the rails
    if (L.kind === 'rail') {
      const wire = L.xz.map((_,i) => section ? Math.max(4.27,overhead(H,L,P(i,0),3.1,5.65)-.15) : 5.5);
      for (let i=2; i<n-2; i+=5) {
        const f=frame(...L.xz[i],Math.atan2(-L.t[i][1],L.t[i][0])), y=L.y[i];
        const crown=section ? Math.max(4.9,overhead(H,L,P(i,0),h,6.6)) : 6.6;
        for (const q of [-1,1]) f('box',0,y,q*(h-.3),.28,crown,.28,'plain',steel);
        f('box',0,y+crown-.4,0,.28,.4,h*2-.6,'plain',steel);
        // Suspend the wires from the gantry instead of leaving a gap beneath it.
        if (section) {
          wire[i]=Math.min(wire[i],crown-.55);
          for (const q of [-2.35,2.35]) f('box',0,y+wire[i],q,.115,crown-.36-wire[i],.115,'plain',ink,{seed:.24});
        }
      }
      const last = 2+Math.floor((n-5)/5)*5, step=section ? 1 : 5;
      for (const q of [-2.35,2.35]) for (let i=2; i<last; i+=step) {
        const j=i+step;
        two('steel',P(i,q,wire[i]),P(j,q,wire[j]),P(j,q,wire[j]+.06),P(i,q,wire[i]+.06));
      }
      return;
    }
    const every=L.kind==='road' || L.kind==='way' ? 5 : 6;
    for (let i=3,k=0; i<n-3; i+=every,k++) {
      const q=L.kind==='way' ? (k%2 ? 1 : -1) : 1;
      if (open[(q+1)/2][i]) continue;
      const f=frame(...L.xz[i],Math.atan2(-L.t[i][1],L.t[i][0])), y=L.y[i], z=q*(h+(up(i)?-.2:.5));
      const arm = section ? overhead(H,L,P(i,z-q*1.3),1.64,9.54)-.14 : 9.4;
      const foot = section && !up(i) ? g[i]-y-.15 : -.5;
      f('box',0,y+foot,z,.2,arm+.1-foot,.2,'plain',steel);
      f('box',0,y+arm,z-q*1.3,.2,.14,2.8,'plain',steel);
      f('box',0,y+arm-.12,z-q*2.3,.5,.12,1,'glow',[1,.80,.55],{seed:6});
    }
    if(clearFoot && L.kind==='way'){
      // Advance signs sit upstream from each actual diverge. A single
      // median mast keeps both the shoulder and the full exit throat clear.
      const sites=[];
      for(const ramp of H.lines){
        if(ramp.kind!=='ramp'||ramp.from!==L)continue;
        const start=H.project(L,ramp.xz[0]), d=Math.sign(start.off);
        const position=start.s-d*74;
        if(sites.some(s=>Math.abs(position-s)<48))continue;
        const i=L.s.findIndex(v=>v>=position);
        if(i<1||i>=n-1||overhead(H,L,P(i,d*h*.5),h*.52,9)<8.8)continue;
        sites.push(L.s[i]);
        const f=frame(...L.xz[i],Math.atan2(-L.t[i][1],L.t[i][0])), y=L.y[i];
        const fixed={seed:.42}, green=[.018,.112,.083], white=[.74,.78,.7], zinc=[.25,.28,.285];
        const part=(x,up,z,w,b,l,col)=>f('box',d*x,y+up,d*z,w,b,l,'plain',col,fixed);
        part(0,0,0,.58,7.67,.58,zinc);
        part(0,.82,0,.85,.51,.85,steel);
        part(0,7.25,6.12,.42,.4,12.4,zinc);
        part(0,6.59,1.08,.36,.68,2.02,zinc);
        part(0,6.45,6.12,.2,.16,12.1,zinc);
        for(const z of [3.82,9.39]){
          part(-.32,5.91,z,.17,2.5,5.29,green);
          for(const dy of [6,8.27])part(-.425,dy,z,.045,.048,5.09,white);
          for(const side of [-1,1])part(-.425,6,z+side*2.53,.045,2.3,.048,white);
          // Lane arrows, with the shoulder-side arrow pointing out.
          const exit=z>6;
          const marker=(a,b,c,e,r)=>{
            const len=Math.hypot(c-a,e-b);
            const pt=(u,v)=>{const [x,Z]=f.at(-.46*d,d*(z+u));return [x,y+7.14+v,Z]};
            const u=(b-e)*r/len,v=(c-a)*r/len;
            two('steel',pt(a-u,b-v),pt(a+u,b+v),pt(c+u,e+v),pt(c-u,e-v));
          };
          const arrow=(a,b,c,e)=>{const k=exit?.7071:1,t=exit?.7071:0;
            marker(k*a+t*b,k*b-t*a,k*c+t*e,k*e-t*c,.112);};
          arrow(0,-.75,0,.72);
          for(const sign of [-1,1])arrow(0,.72,sign*.53,.17);
          if(exit)part(-.33,5.66,z,.18,.25,5.29,[.79,.43,.026]);
        }
      }
      return;
    }
    if (L.kind === 'way') for (const x of H.X) for (const d of [-1, 1]) { const s = (L === H.M ? x.a : x.b) - d * (x.kind === 'stack' ? 540 : 340), i = L.s.findIndex(v => v > s); if (i < 2 || i > n - 3) continue; const f = frame(L.xz[i][0], L.xz[i][1], Math.atan2(-L.t[i][1], L.t[i][0])), y = L.y[i]; if(urban){
        // Median cantilever. No column at a split or on the outside lane.
        if(overhead(H,L,P(i,d*h*.5),h*.52,9)<8.6)continue;
        f('box',0,y,0,.62,7.65,.62,'plain',steel);
        f('box',0,y+.85,0,.88,.46,.88,'raw',raw);
        f('box',0,y+6.62,d*.95,.46,.55,2.1,'plain',steel,{seed:.5});
      }else for (const q of [0,d]) f('box',0,y,q*(h-.3),.45,7.6,.45,'plain',steel); f('box', 0, y + 7.1, d * h / 2, .5, .5, h, 'plain', steel); for (const e of [.32, .74]) { f('box', -d * .35, y + 5.9, d * h * e, .16, 2.5, 4.4, 'plain', [.03, .13, .09]); f('box', -d * .44, y + 7.2, d * h * e, .04, .22, 3.2, 'plain', [.6, .6, .56]); f('box', -d * .44, y + 6.6, d * h * e, .04, .22, 2.2, 'plain', [.6, .6, .56]); } } });
}
