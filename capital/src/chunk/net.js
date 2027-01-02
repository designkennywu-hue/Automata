import {gradeCurve} from './grade.js';
// The fast roads of the finished map: their lines are given, so all that is left is to find heights that let each one pass over or under the others.
import {atRim,attachRim,rimSlips} from './boundaries.js';
const PI = Math.PI, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const HALF = { way: 12.6, ramp: 3.9, ring: 5.4, road: 6.2, rail: 5.2 }, CLEAR = 7.7;
export const even = (p, step) => { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + dist(p[i], p[i - 1])); const L = s.at(-1), n = Math.max(2, Math.round(L / step)), o = []; let k = 0; for (let i = 0; i <= n; i++) { const u = L * i / n; while (k < s.length - 2 && s[k + 1] < u) k++; const t = (u - s[k]) / Math.max(1e-6, s[k + 1] - s[k]); o.push([p[k][0] + (p[k + 1][0] - p[k][0]) * t, p[k][1] + (p[k + 1][1] - p[k][1]) * t]); } return o; };
const smooth = (p, n) => { for (let q = 0; q < n; q++) p = p.map((v, i) => i && i < p.length - 1 ? [0, 1].map(k => (p[i - 1][k] + 2 * v[k] + p[i + 1][k]) / 4) : v); return p; };
export function net({ fast, ramps, junctions, level, canal, sky }) {
  const lines = [], log = [], height = () => level;
  function path(xz, o) { const n = xz.length, closed = !!o.closed, t = xz.map((_, i) => { const a = xz[i ? i - 1 : closed ? n - 2 : 0], b = xz[i < n - 1 ? i + 1 : closed ? 1 : n - 1], l = dist(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }), s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + dist(xz[i], xz[i - 1])); return {xz,t,s,len:s.at(-1)}; }
  function line(name, kind, xz, o = {}) { const L = { name, kind, ...path(xz,o), half: HALF[kind], y: null, ...o }; lines.push(L); return L; }
  const find = (L, s) => { s = L.closed ? ((s % L.len) + L.len) % L.len : clamp(s, 0, L.len); let a = 0, b = L.s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L.s[m] <= s ? a = m : b = m; } return [a, b, (s - L.s[a]) / (L.s[b] - L.s[a] || 1)]; };
  const at = (L, s, off = 0) => { const [a, b, t] = find(L, s), x = L.xz[a][0] + (L.xz[b][0] - L.xz[a][0]) * t, z = L.xz[a][1] + (L.xz[b][1] - L.xz[a][1]) * t, tx = L.t[a][0] + (L.t[b][0] - L.t[a][0]) * t, tz = L.t[a][1] + (L.t[b][1] - L.t[a][1]) * t, l = Math.hypot(tx, tz) || 1; return [x - tz / l * off, z + tx / l * off]; };
  const high = (L, s) => { const [a, b, t] = find(L, s); return L.y[a] + (L.y[b] - L.y[a]) * t; };
  const project = (L, p) => { let best = 1e18, s = 0, off = 0; for (let i = 0; i + 1 < L.xz.length; i++) { const a = L.xz[i], b = L.xz[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz || 1, t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / q, 0, 1), ex = p[0] - a[0] - dx * t, ez = p[1] - a[1] - dz * t, d = ex * ex + ez * ez; if (d < best) { best = d; s = L.s[i] + Math.sqrt(q) * t; off = Math.sqrt(d) * Math.sign(ez * dx - ex * dz || 1); } } return { s, off, end: !L.closed && (s <= .01 || s >= L.len - .01) }; };
  function rise(L, need, grade, pins) { const n = need.length, y = need.slice(), step = i => L.s[i] - L.s[i - 1], fix = () => { if (pins) for (const [i, v] of pins) y[i] = v; }; fix(); for (let i = 1; i < n; i++) y[i] = Math.max(y[i], y[i - 1] - grade * step(i)); for (let i = n - 2; i >= 0; i--) y[i] = Math.max(y[i], y[i + 1] - grade * step(i + 1)); fix(); for (let q = 0; q < (pins ? 8 : 40); q++) { const o = y.slice(); for (let i = 1; i < n - 1; i++) if (!pins?.has(i)) y[i] = (o[i - 1] + 2 * o[i] + o[i + 1]) / 4; } return L.y = y; }
  const over = (L, need, O, gap = CLEAR + .5, pad = 5) => L.xz.forEach((p, i) => { const q = project(O, p); if (!q.end && Math.abs(q.off) < L.half + O.half + pad) need[i] = Math.max(need[i], high(O, q.s) + gap); });
  const get = n => { const f = fast.find(q => q[0] === n); const p = []; for (let i = 0; i < f[2].length; i += 2) p.push([f[2][i], f[2][i + 1]]);
    if(f[1]==='way')for(const i of [0,p.length-1]){
      const seam=atRim(...p[i]);
      if(seam)p[i]=[seam.xyz[0],seam.xyz[2]];
    }
    return p; };
  const rail = line('Canal line', 'rail', smooth(even(get('Canal line'), 8), 30)), M = line('Canal expressway', 'way', smooth(even(get('Canal expressway'), 8), 40)), B = line('Canal loop', 'way', smooth(even(get('Canal loop'), 8), 40)), E = line('Eastern highway', 'way', smooth(even(get('Eastern highway'), 8), 40)), W = line('Western highway', 'way', smooth(even(get('Western highway'), 8), 40));
  rail.y = rail.xz.map(() => level + 8); for (const L of [E, W]) { // the high roads leave the rim at its own height, sink towards the middle of the canyon and climb out again
    const end = p => atRim(...p)?.xyz[1] ?? sky, a = end(L.xz[0]), b = end(L.xz.at(-1)); L.y = L.s.map(s => Math.max(sky, a - .047 * s, b - .047 * (L.len - s))); for (let q = 0; q < 160; q++) { const o = L.y.slice(); for (let i = 1; i + 1 < o.length; i++) L.y[i] = (o[i - 1] + 2 * o[i] + o[i + 1]) / 4; } attachRim(L,"canal"); Object.assign(L,path(L.xz,L),{t:L.t}); gradeCurve(L,.058,[1,L.y.length-2]); }
  const J = junctions.find(j => j.k === 'great'), jr = J.r, near = (L, i) => dist(L.xz[i], [J.x, J.z]) < jr + 24;
  { const need = M.xz.map(() => level + 9.6); over(M, need, rail); rise(M, need, .045); }
  const jm = high(M, project(M, [J.x, J.z]).s), ring = line('Ring', 'ring', Array.from({ length: 65 }, (_, i) => [J.x + Math.cos(i / 32 * PI) * jr, J.z + Math.sin(i / 32 * PI) * jr]), { closed: true, oneway: true }); ring.y = ring.xz.map(() => jm + CLEAR + .5);
  { const need = B.xz.map((_, i) => near(B, i) ? jm + 2 * CLEAR + 1.4 : level + 9.6); over(B, need, rail); over(B, need, M); rise(B, need, .045); }
  // ---- ramps: each end is held by the road it lies against, or by the street
  for (const [k, f] of ramps) { let p = []; for (let i = 0; i < f.length; i += 2) p.push([f[i], f[i + 1]]); if (k === 'ring') continue; p = even(p, 7); const n = p.length, L = line({ on: 'On ramp', off: 'Off ramp' }[k] || 'Ramp', 'ramp', p, { oneway: true }), ends = [0, 1].map(e => { const q = e ? n - 1 : 0; let b = null; for (const O of [M, B, ring]) { const r = project(O, p[q]), d = Math.abs(r.off) - O.half - L.half; if (!r.end && d < 5 && (!b || d < b[1])) b = [O, d]; } return b?.[0] || null; }); if ((k === 'on' || k === 'off') && ends[0] && ends[1]) { const o = [0, n - 1].map((q, e) => Math.abs(project(ends[e], p[q]).off)); ends[o[0] > o[1] ? 0 : 1] = null; } const pins = new Map();
    for (const e of [0, 1]) { const O = ends[e]; for (let j = 0; j < (O ? n * .36 : 4); j++) { const i = e ? n - 1 - j : j; if (!O) { pins.set(i, level + .06); continue; } const q = project(O, p[i]); if (j && Math.abs(q.off) > O.half + L.half + .6) break; pins.set(i, high(O, q.s)); } }
    if (!ends[0] && !ends[1]) { lines.pop(); log.push(k + ' touches nothing'); continue; } L.from = ends[0]; L.to = ends[1]; L.drop = !ends[0] || !ends[1]; const ks = [...pins.keys()].sort((a, b) => a - b), need = p.map(() => level); for (let q = 0; q + 1 < ks.length; q++) { const a = ks[q], b = ks[q + 1]; for (let i = a; i <= b; i++) { const t = (i - a) / (b - a || 1); need[i] = pins.get(a) + (pins.get(b) - pins.get(a)) * (.75 * t + .25 * ease(t)); } }
    for (const O of [rail, M, B, ring]) if (O !== ends[0] && O !== ends[1]) p.forEach((v, i) => { const q = project(O, v); if (pins.has(i) || q.end || Math.abs(q.off) > O.half + L.half + 2) return; const h = high(O, q.s); if (need[i] > h - CLEAR + .6) need[i] = Math.max(need[i], h + CLEAR + .4); });
    rise(L, need, .08, pins);
    // At a shallow fork the ramp may still share the shoulder after its
    // pinned section. Peel it away before the two slabs diverge vertically.
    if(L.drop) {
      const parent=L.from||L.to;
      const shifted=p.map((point,i)=>{
        const q=project(parent,point), gap=parent.half+L.half-Math.abs(q.off);
        if(q.end || gap<-.8 || gap>2 || pins.has(i)) return point;
        const delta= Math.abs(high(parent,q.s)-L.y[i]);
        const push=(gap+.8)*ease(delta/.7);
        return at(parent,q.s,q.off+Math.sign(q.off)*push);
      });
      Object.assign(L,path(shifted,L));
    }
    // Hold the shared pavement. A free street landing only needs one flat approach segment.
    const locks=[...pins.keys()].filter(i=>i<n/2?ends[0]||i<=1:ends[1]||i>=n-2);
    gradeCurve(L,.0797,locks);
    let g = 0; for (let i = 1; i < n; i++) g = Math.max(g, Math.abs(L.y[i] - L.y[i - 1]) / (L.s[i] - L.s[i - 1])); L.steep = g; if (g > .17) { lines.splice(lines.indexOf(L), 1); log.push(k + ' too steep ' + g.toFixed(2) + ' at ' + p[n >> 1].map(Math.round)); } }
  // ---- the great screws: the only way up from the canyon road to the high viaducts
  const screws = []; for (const S of [E, W]) { const R = 66, h = HALF.road, wantM = R + M.half + h + .6, wantS = R + S.half + h + .6; let best = null; for (const side of [-1, 1]) for (let i = 0; i < M.xz.length; i++) { const C = at(M, M.s[i], side * wantM); if (dist(C, S.xz[S.xz.length >> 1]) > 900) continue; const q = project(S, C), e = Math.abs(Math.abs(q.off) - wantS); if (e > 6) continue; const room = Math.abs(C[1] - canal(C[0])) - (e * 2); if (!best || room > best.room) best = { room, C, side, s: M.s[i], q }; } if (!best) { log.push('no screw at ' + S.name); continue; }
    const { C, side, s, q } = best, dir = Math.sign(q.off * side) || 1, v = find(M, s), tM = M.t[v[0]].map(a => a * dir), P0 = at(M, s, side * (M.half + h + .6)), r0 = [P0[0] - C[0], P0[1] - C[1]], turn = Math.sign(r0[0] * tM[1] - r0[1] * tM[0]), P1 = at(S, q.s, Math.sign(q.off) * (S.half + h + .6)), a0 = Math.atan2(r0[1], r0[0]); let a1 = Math.atan2(P1[1] - C[1], P1[0] - C[0]), da = ((a1 - a0) * turn % (2 * PI) + 2 * PI) % (2 * PI); const y0 = high(M, s), climb = high(S, q.s) - y0; while (climb / (da * R) > .072) da += 2 * PI; const slide = (L, u0, dd, sg, back) => Array.from({ length: 12 }, (_, i) => { const u = i / 11, k = ease(back ? 1 - u : u); return at(L, u0 + dd * (back ? u : u - 1) * 84, sg * (L.half - h + k * (2 * h + .6))); }), tv = [-Math.sin(a0 + da * turn) * turn, Math.cos(a0 + da * turn) * turn], ts = S.t[find(S, q.s)[0]], d2 = Math.sign(tv[0] * ts[0] + tv[1] * ts[1]) || 1;
    const n = Math.round(da * R / 7), arc = Array.from({ length: n - 1 }, (_, i) => { const a = a0 + da * turn * (i + 1) / n, w = R + (Math.hypot(P1[0] - C[0], P1[1] - C[1]) - R) * (i + 1) / n; return [C[0] + Math.cos(a) * w, C[1] + Math.sin(a) * w]; }), A = slide(M, s, dir, side, false), Z = slide(S, q.s, d2, Math.sign(q.off), true), p = [...A, ...arc, ...Z], L = line(S.name === 'Eastern highway' ? 'East screw' : 'West screw', 'road', p, { from: M, to: S }); const i0 = 11, i1 = p.length - 12; L.y = p.map((_, i) => i <= i0 ? high(M, project(M, p[i]).s) : i >= i1 ? high(S, project(S, p[i]).s) : y0 + climb * (i - i0) / (i1 - i0)); for (let k = 0; k < 6; k++) L.y = L.y.map((v, i, o) => i > 8 && i < o.length - 9 ? (o[i - 1] + 2 * v + o[i + 1]) / 4 : v); screws.push([...C, R, L.y[0], L.y.at(-1)]); }
  const X = [{ kind: 'ring', a: project(M, [J.x, J.z]).s, b: project(B, [J.x, J.z]).s, p: [J.x, J.z] }];
  rimSlips({line,E,W,project,at,high});
  for(const l of lines)if(l.merge)gradeCurve(l,.079,[1,l.y.length-2]);
  const G = 40, marks = new Map(), cell = (x, z) => Math.floor(x / G) * 10007 + Math.floor(z / G); for (const L of lines) L.xz.forEach(([x, z], i) => { const k = cell(x, z); marks.has(k) ? marks.get(k).push([L, i]) : marks.set(k, [[L, i]]); });
  const around = (x, z) => { const o = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = marks.get((Math.floor(x / G) + i) * 10007 + Math.floor(z / G) + j); if (k) o.push(...k); } return o; }, close = (x, z, m) => around(x, z).some(([L, i]) => L.y[i] < level + 60 && dist(L.xz[i], [x, z]) < L.half + m);
  // headroom: every place where two roads pass too close to drive under
  const tight = []; for (const L of lines) for (const O of lines) { if (O === L || L.kind !== 'ramp' || O === L.from || O === L.to || O.kind === 'ramp') continue; L.xz.forEach((p, i) => { const q = project(O, p); if (!q.end && Math.abs(q.off) < O.half + L.half - 1) { const d = Math.abs(high(O, q.s) - L.y[i]); if (d < 5.5) tight.push([L.name, O.name, ...p.map(Math.round), +d.toFixed(1)]); } }); }
  return { lines, M, B, E, W, rail, ring, X, drops: [], at, high, project, around, near: close, height, screws, log, tight };
}
