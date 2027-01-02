// How a body crumples, with no graphics in it. A coarse frame of points joined by beams fills the vehicle. In a crash it is driven into the thing it hit:
// beams push back, stay bent once strained past their limit, and pack solid when crushed short, which hands the load to the next ones in. Soft ends
// give first, the cabin and engine hold. The detailed model is then dragged along by the frame. Everything is in the vehicle's own axes, whole and level.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), HOLD = { core: .10, engine: .22, battery: .22, drive: .22, wheel: .6, leg: .7, wing: .9, nose: 1.15 }, YIELD = .035, MASH = .40;
// verts: flat list of the model's points
export function createFrame(rig, verts) { const g = framing(rig, verts); let s; while (!(s = g.next()).done); return s.value; }
export function* framing(rig, verts) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < verts.length; i++) { const k = i % 3, v = verts[i]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; } for (let k = 0; k < 3; k++) { lo[k] -= 1e-3; hi[k] += 1e-3; }
  const ext = hi.map((h, k) => h - lo[k]), long = Math.max(...ext), n = ext.map(e => clamp(Math.round(e / long * 9), 2, 9)), h = ext.map((e, k) => e / n[k]), N = n.map(e => e + 1), id = (x, y, z) => x + N[0] * (y + N[1] * z), T = N[0] * N[1] * N[2], full = new Uint8Array(n[0] * n[1] * n[2]);
  for (let i = 0; i < verts.length; i += 3) { const c = [0, 1, 2].map(k => Math.min(n[k] - 1, Math.floor((verts[i + k] - lo[k]) / h[k]))); full[c[0] + n[0] * (c[1] + n[1] * c[2])] = 1; }
  yield; const o = new Float64Array(T * 3), used = new Uint8Array(T), give = new Float64Array(T), seen = new Set(), A = [], B = []; for (let z = 0; z < N[2]; z++) for (let y = 0; y < N[1]; y++) for (let x = 0; x < N[0]; x++) o.set([lo[0] + x * h[0], lo[1] + y * h[1], lo[2] + z * h[2]], id(x, y, z) * 3);
  for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) { if (!full[x + n[0] * (y + n[1] * z)]) continue; const c = []; for (let k = 0; k < 8; k++) c.push(id(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2))); for (const a of c) used[a] = 1; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const a = Math.min(c[i], c[j]), b = Math.max(c[i], c[j]), key = a * T + b; if (!seen.has(key)) { seen.add(key); A.push(a); B.push(b); } } }
  yield; for (let i = 0; i < T; i++) { if (i % 60 === 59) yield; let g = 1; for (const [, type, at, r] of rig.parts) { const l = Math.hypot(...[0, 1, 2].map(k => (o[i * 3 + k] - at[k]) / Math.max(r[k], h[k] * .6))); if (l < 1.1 && HOLD[type]) g = Math.min(g, HOLD[type]); if (type === 'nose' && l < 1.1 && g === 1) g = HOLD.nose; } give[i] = g; }
  const long0 = Float64Array.from(A, (a, i) => Math.hypot(o[a * 3] - o[B[i] * 3], o[a * 3 + 1] - o[B[i] * 3 + 1], o[a * 3 + 2] - o[B[i] * 3 + 2])); const F = { rig, lo, h, n, N, T, o, used, give, A, B, long0, rest: long0.slice(), p: o.slice(), pack: new Float64Array(T), size: Math.min(2.4, long * .55), long, count: used.reduce((a, b) => a + b, 0), hit: 0, strong: 0 };
  // how strong its beams are: driven flat into a wall at the speed that breaks things outright, it should lose about a sixth of its length
  yield; const q = crush(F, rig.tough[1], [0, 0, -1], null, .5); F.strong = 1 / Math.max(1e-6, q.work); straighten(F); return F; }
export function straighten(F) { F.p.set(F.o); F.rest.set(F.long0); F.pack.fill(0); F.hit = 0; }

// metal easing back: left[i] is how much of the bend near part i stays. fade keeps that per point, for the marks on the paint
export function ease(F, left) { const { p, o, T, used, rest, long0, A, B, pack } = F, f = F.fade ||= new Float64Array(T); for (let i = 0; i < T; i++) { f[i] = 1; if (!used[i]) continue; let a = 0, w = 0; F.rig.parts.forEach(([, , at, r], j) => { const l = Math.hypot(...[0, 1, 2].map(k => (o[i * 3 + k] - at[k]) / Math.max(r[k], F.h[k] * .6))), e = Math.exp(-3 * Math.max(0, l - .6)) + 1e-9; a += e * left[j]; w += e; }); f[i] = a / w; for (let q = i * 3; q < i * 3 + 3; q++) p[q] = o[q] + (p[q] - o[q]) * f[i]; pack[i] *= f[i]; }
  for (let i = 0; i < A.length; i++) rest[i] = long0[i] + (rest[i] - long0[i]) * (f[A[i]] + f[B[i]]) / 2; }
// a value kept per point, read anywhere in the body
export function sample(F, list, x, y, z) { const { lo, h, n, N } = F, X = clamp((x - lo[0]) / h[0], 0, n[0] - 1e-6), Y = clamp((y - lo[1]) / h[1], 0, n[1] - 1e-6), Z = clamp((z - lo[2]) / h[2], 0, n[2] - 1e-6), i = X | 0, j = Y | 0, k = Z | 0, a = X - i, b = Y - j, c = Z - k, base = i + N[0] * (j + N[1] * k); let q = 0; for (let m = 0; m < 8; m++) q += list[base + (m & 1) + (m & 2 ? N[0] : 0) + (m & 4 ? N[0] * N[1] : 0)] * (m & 1 ? a : 1 - a) * (m & 2 ? b : 1 - b) * (m & 4 ? c : 1 - c); return q; }

// one pass over the beams. Gives the work that went into bending them for good
function relax(F, bend) { const { A, B, p, rest, long0, give } = F; let W = 0; for (let i = 0; i < A.length; i++) { const a = A[i] * 3, b = B[i] * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], l = Math.hypot(x, y, z) || 1e-6, ga = give[A[i]], gb = give[B[i]]; let e = (l - rest[i]) / long0[i];
    if (bend && Math.abs(e) > YIELD) { const was = rest[i], hard = 2 - (ga + gb) * .5; /* the more it has bent, the harder it gets */ rest[i] = clamp(was + Math.sign(e) * (Math.abs(e) - YIELD) * long0[i] * .5, long0[i] * MASH, long0[i] * 1.3); const d = Math.abs(rest[i] - was) / long0[i]; W += d * hard * (1 + 2.5 * Math.abs(1 - rest[i] / long0[i])); }
    const k = (l - rest[i]) / l * .5, s = ga + gb; const q = 2 * k / s * .8, u = q * ga, v = q * gb; p[a] += x * u; p[a + 1] += y * u; p[a + 2] += z * u; p[b] -= x * v; p[b + 1] -= y * v; p[b + 2] -= z * v; }
  return W / A.length; }
function anchor(F, k) { const { p, o, give, T, used } = F; for (let i = 0; i < T; i++) { if (!used[i] || give[i] > .3) continue; const g = k * (give[i] < .15 ? 1 : .5); for (let q = i * 3; q < i * 3 + 3; q++) p[q] += (o[q] - p[q]) * g; } }

// sheet does not kink at single points: each point is drawn towards what its neighbours did
function soften(F) { const { A, B, p, o, T } = F, D = new Float64Array(T * 3), C = new Float64Array(T); for (let i = 0; i < A.length; i++) for (const [a, b] of [[A[i], B[i]], [B[i], A[i]]]) { for (let k = 0; k < 3; k++) D[a * 3 + k] += p[b * 3 + k] - o[b * 3 + k]; C[a]++; } for (let i = 0; i < T; i++) if (C[i]) for (let k = 0; k < 3; k++) p[i * 3 + k] = o[i * 3 + k] + (p[i * 3 + k] - o[i * 3 + k]) * .55 + D[i * 3 + k] / C[i] * .45; }

// drive it into something. speed in m/s, s: the side that struck (unit), gap(x, y, z): how far a point is from the obstacle, or none for a flat wall.
// Gives where it was struck, how deep it went, and how wide
export function crush(F, speed, s, gap, cap = 1) {
  const { p, o, used, T, long } = F, [soft, hard] = F.rig.tough, l0 = Math.hypot(...s) || 1; s = s.map(e => e / l0); const R = Math.max(...F.h) * .58, /* as thick as the spaces between points, so a thin post cannot slip through */ dx = long * .011, E0 = (speed * speed - soft * soft * .55) / (hard * hard); if (E0 <= 0) return null;
  let far = -1e9; for (let i = 0; i < T; i++) if (used[i]) far = Math.max(far, p[i * 3] * s[0] + p[i * 3 + 1] * s[1] + p[i * 3 + 2] * s[2]); const wall = (x, y, z) => far - (x * s[0] + y * s[1] + z * s[2]);
  const least = (g, t) => { let m = 1e9; for (let i = 0; i < T; i++) if (used[i]) m = Math.min(m, g(p[i * 3] + s[0] * t, p[i * 3 + 1] + s[1] * t, p[i * 3 + 2] + s[2] * t)); return m; };
  let t = 0; if (gap) { let found = false; for (t = -.35 * long; t < .35 * long;) { const m = least(gap, t) - R; if (m < 0) { found = true; break; } t += Math.max(long * .02, m); } if (!found) gap = null; } if (!gap) { gap = wall; t = -R; }
  let E = Math.min(E0, 2), deep = 0; const where = [0, 0, 0], touched = new Set(), clear = new Float64Array(T); let steps = 0, work = 0;
  while (E > 1e-4 && deep < long * .32 * cap && steps++ < 60) { const go = dx * clamp(Math.sqrt(E) * 1.6, .35, 1.4); t += go; deep += go; let W = 0;
    for (let k = 0; k < 4; k++) { for (let i = 0; i < T; i++) { if (!used[i]) continue; if (clear[i] > 0) { clear[i] -= go; continue; } /* still too far off to touch */ const a = i * 3; let g = gap(p[a] + s[0] * t, p[a + 1] + s[1] * t, p[a + 2] + s[2] * t); if (g >= R) { clear[i] = g - R - go * 2; continue; } touched.add(i); const push = Math.min(R - g, go * 1.5); p[a] -= s[0] * push; p[a + 1] -= s[1] * push; p[a + 2] -= s[2] * push; } W += relax(F, true); anchor(F, .35); }
    W += go / long * .02; work += W; E -= W * F.strong; }
  for (let k = 0; k < 14; k++) { relax(F, false); anchor(F, .25); } // it springs back a little, and what is bent stays bent
  soften(F); const most = long * .2; for (let i = 0; i < T * 3; i += 3) { const x = p[i] - o[i], y = p[i + 1] - o[i + 1], z = p[i + 2] - o[i + 2], l = Math.hypot(x, y, z); if (l > most) { const k = most / l; p[i] = o[i] + x * k; p[i + 1] = o[i + 1] + y * k; p[i + 2] = o[i + 2] + z * k; } }
  F.pack.fill(0); const c = new Float64Array(T); for (let i = 0; i < F.A.length; i++) { const e = Math.abs(F.rest[i] / F.long0[i] - 1); for (const a of [F.A[i], F.B[i]]) { F.pack[a] += e; c[a]++; } } for (let i = 0; i < T; i++) if (c[i]) F.pack[i] = Math.min(1, F.pack[i] / c[i] * 5);
  for (const i of touched) for (let k = 0; k < 3; k++) where[k] += o[i * 3 + k] / touched.size; F.hit++; return { where, deep, wide: touched.size / F.count, work }; }

// how far a point of the body has moved, and how crumpled it is there: out = [x, y, z, crumple]
export function moved(F, x, y, z, out) { const { lo, h, n, N, p, o, pack } = F, X = clamp((x - lo[0]) / h[0], 0, n[0] - 1e-6), Y = clamp((y - lo[1]) / h[1], 0, n[1] - 1e-6), Z = clamp((z - lo[2]) / h[2], 0, n[2] - 1e-6), i = X | 0, j = Y | 0, k = Z | 0, a = X - i, b = Y - j, c = Z - k; let u = 0, v = 0, w = 0, q = 0; const base = i + N[0] * (j + N[1] * k);
  for (let m = 0; m < 8; m++) { const f = (m & 1 ? a : 1 - a) * (m & 2 ? b : 1 - b) * (m & 4 ? c : 1 - c); if (!f) continue; const e = base + (m & 1) + (m & 2 ? N[0] : 0) + (m & 4 ? N[0] * N[1] : 0), t = e * 3; u += (p[t] - o[t]) * f; v += (p[t + 1] - o[t + 1]) * f; w += (p[t + 2] - o[t + 2]) * f; q += pack[e] * f; } out[0] = u; out[1] = v; out[2] = w; out[3] = q; return out; }
// how one part sits now: pushed by shift, and turned by turn (small angles about x, y, z)
export function settle(F, at, r) { const g = k => { const a = [...at], b = [...at], u = [0, 0, 0, 0], v = [0, 0, 0, 0], e = Math.max(r[k] * .8, F.h[k] * .4); a[k] -= e; b[k] += e; moved(F, ...a, u); moved(F, ...b, v); return [0, 1, 2].map(i => (v[i] - u[i]) / (2 * e)); }, [X, Y, Z] = [g(0), g(1), g(2)], shift = moved(F, ...at, [0, 0, 0, 0]); return { shift: shift.slice(0, 3), turn: [(Y[2] - Z[1]) / 2, (Z[0] - X[2]) / 2, (X[1] - Y[0]) / 2].map(e => clamp(e, -.35, .35)), pack: shift[3] }; }
