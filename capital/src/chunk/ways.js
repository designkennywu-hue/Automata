// Fast roads, bridges and rails whose lines and heights are both given: the small set of questions pave() asks about them.
import {atRim,attachRim,feedRim} from './boundaries.js';
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function ways(list, height) { // list: { name, kind, half, pts: [[x, y, z]] }
  const lines = []; for (let { name, kind, half, pts } of list) { if(kind==='way'){
      pts=pts.slice();
      for(const i of [0,pts.length-1]){
        const seam=atRim(pts[i][0],pts[i][2]);
        if(seam)pts[i]=seam.xyz;
      }
    }
    const s0 = [0]; for (let i = 1; i < pts.length; i++) s0.push(s0[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2])); const len = s0.at(-1); if (len < 12) continue; const n = Math.max(2, Math.round(len / 9)), xz = [], y = []; let k = 0; for (let i = 0; i <= n; i++) { const u = len * i / n; while (k < s0.length - 2 && s0[k + 1] < u) k++; const t = (u - s0[k]) / Math.max(1e-6, s0[k + 1] - s0[k]), a = pts[k], b = pts[k + 1]; xz.push([a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t]); y.push(a[1] + (b[1] - a[1]) * t); }
    for (let q = 0; q < 3; q++) for (let i = n - 1; i > 0; i--) y[i] = (y[i - 1] + 2 * y[i] + y[i + 1]) / 4; const t = xz.map((_, i) => { const a = xz[Math.max(0, i - 1)], b = xz[Math.min(n, i + 1)], l = dist(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }), s = xz.map((_, i) => len * i / n); lines.push({ name, kind, half, xz, y, t, s, len, id: lines.length }); attachRim(lines.at(-1),"world"); }
  // The end normals of a shared station must be identical even if
  // the two approaches were resampled at different intervals.
  for(const ramp of lines.filter(l=>l.kind==='ramp'))for(const way of lines.filter(l=>l.kind==='way')){
    for(const i of [0,ramp.xz.length-1])for(const j of [0,way.xz.length-1]){
      if(dist(ramp.xz[i],way.xz[j])>.001||Math.abs(ramp.y[i]-way.y[j])>.001)continue;
      const sign=(!i===!j)?-1:1;
      ramp.t[i]=way.t[j].map(v=>sign*v);
      ramp.y[i]=way.y[j]-.04;
      ramp.flare=ramp.s.map(s=>{
        const t=Math.min(1,Math.abs(s-ramp.s[i])/90);
        return ramp.half+(way.half-ramp.half)*(1-t*t*(3-2*t));
      });
    }
  }
  const find = (L, s) => { const n = L.s.length - 1, v = clamp(s, 0, L.len) / L.len * n, i = Math.min(n - 1, Math.floor(v)); return [i, i + 1, v - i]; }, at = (L, s, off = 0) => { const [a, b, t] = find(L, s), x = L.xz[a][0] + (L.xz[b][0] - L.xz[a][0]) * t, z = L.xz[a][1] + (L.xz[b][1] - L.xz[a][1]) * t; const dx=L.t[a][0]*(1-t)+L.t[b][0]*t,dz=L.t[a][1]*(1-t)+L.t[b][1]*t,n=Math.hypot(dx,dz)||1;
    return [x-dz*off/n,z+dx*off/n]; }, high = (L, s) => { const [a, b, t] = find(L, s); return L.y[a] + (L.y[b] - L.y[a]) * t; };
  const project = (L, p) => { let best = 1e18, s = 0, off = 0; for (let i = 0; i + 1 < L.xz.length; i++) { const a = L.xz[i], b = L.xz[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz || 1, t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / q, 0, 1), ex = p[0] - a[0] - dx * t, ez = p[1] - a[1] - dz * t, d = ex * ex + ez * ez; if (d < best) { best = d; s = L.s[i] + Math.sqrt(q) * t; off = Math.sqrt(d) * Math.sign(ez * dx - ex * dz || 1); } } return { s, off, end: s <= .01 || s >= L.len - .01 }; };
  feedRim(lines,at,high,project);
  const G = 40, marks = new Map(), cell = (x, z) => Math.floor(x / G) * 10007 + Math.floor(z / G); for (const L of lines) L.xz.forEach(([x, z], i) => { const k = cell(x, z); marks.has(k) ? marks.get(k).push([L, i]) : marks.set(k, [[L, i]]); }); const around = (x, z) => { const o = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = marks.get((Math.floor(x / G) + i) * 10007 + Math.floor(z / G) + j); if (k) o.push(...k); } return o; };
  for (const L of lines) if (L.kind === 'ramp') for (const [e, k] of [[0, 'from'], [L.xz.length - 1, 'to']]) for (const [O, i] of around(...L.xz[e])) if (O.kind === 'way' && Math.abs(O.y[i] - L.y[e]) < 3 && dist(O.xz[i], L.xz[e]) < O.half + L.half + 7) L[k] = O;
  // near(): is this spot under or on something fast that hangs lower than `room` metres?
  return { lines, X: [], M: null, at, high, project, around, height, near: (x, z, m = 0, room = 16) => around(x, z).some(([L, i]) => L.y[i] - height(x, z) < room && dist(L.xz[i], [x, z]) < L.half + m) };
}
