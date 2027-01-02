import { terrain } from './land.js'; import { DRONE } from './drone-mesh.js'; import { PARTS, SPARE } from './models.js';
// Unit shapes: 1 x 1 footprint centred on x and z, standing from y = 0 to 1.
const V = [], I = [], M = {};
function mesh(name, f) { const i0 = I.length, base = V.length / 6; f((a, b, c, d, n) => { const k = V.length / 6; for (const p of d ? [a, b, c, d] : [a, b, c]) V.push(...p, ...(n ? n(p) : normal(a, b, c))); I.push(k, k + 1, k + 2); if (d) I.push(k, k + 2, k + 3); }); M[name] = { first: i0, count: I.length - i0 }; }
const normal = (a, b, c) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; return n.map(v => v / l); };
const box = (q, x0, y0, z0, x1, y1, z1) => { q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); };
mesh('box', q => box(q, -.5, 0, -.5, .5, 1, .5));
const ring = (n, r, y) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * Math.PI; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
const tube = (n, r0, r1, smooth) => q => { const A = ring(n, r0, 0), B = ring(n, r1, 1); for (let i = 0; i < n; i++) { const sl = r0 - r1; r1 > 0 ? q(A[i], A[i + 1], B[i + 1], B[i], smooth && (p => { const l = Math.hypot(p[0], p[2]) || 1, k = Math.hypot(1, sl); return [p[0] / l / k, sl / k, p[2] / l / k]; })) : q(A[i], A[i + 1], [0, 1, 0]); if (r1 > 0) q(B[i], B[i + 1], [0, 1, 0]); } };
mesh('cyl', tube(28, .5, .5, true)); mesh('cone', tube(20, .5, 0)); mesh('taper', tube(4, Math.SQRT1_2, .5)); mesh('spire', tube(8, .54, 0)); mesh('hull', tube(6, .5, .28));
mesh('gable', q => { q([-.5, 0, .5], [.5, 0, .5], [.5, 1, 0], [-.5, 1, 0]); q([.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, 0], [.5, 1, 0]); q([.5, 0, .5], [.5, 0, -.5], [.5, 1, 0]); q([-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, 0]); });
// Upright ring, flat in z.
mesh('ring', q => { const n = 64, m = 10, r = .044, P = (i, j) => { const a = i / n * 2 * Math.PI, b = j / m * 2 * Math.PI, k = .456 + Math.cos(b) * r; return [Math.sin(a) * k, .5 + Math.cos(a) * k, Math.sin(b) * .5]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const N = p => { const l = Math.hypot(p[0], p[1] - .5), c = (l - .456) / r, s = p[2] * 2; return [p[0] / l * c, (p[1] - .5) / l * c, s]; }; q(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), N); } });
// A foot that sweeps out of a wall: vertical at the top, reaching forward (+x) to a blunt toe.
mesh('flare', q => { const n = 14, S = Array.from({ length: n + 1 }, (_, i) => { const y = .075 + .925 * i / n; return [-.5 + Math.pow(1 - (y - .075) / .925, 2.5), y]; }); S.unshift([.5, 0]); for (let i = 0; i + 1 < S.length; i++) { const [a, b] = [S[i], S[i + 1]]; q([a[0], a[1], .5], [a[0], a[1], -.5], [b[0], b[1], -.5], [b[0], b[1], .5]); q([-.5, a[1], .5], [a[0], a[1], .5], [b[0], b[1], .5], [-.5, b[1], .5]); q([a[0], a[1], -.5], [-.5, a[1], -.5], [-.5, b[1], -.5], [b[0], b[1], -.5]); } q([-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, .5], [-.5, 1, -.5]); });
// A pylon: upright at the back, raked at the front.
mesh('rake', q => { const t = -.12; q([.5, 0, .5], [.5, 0, -.5], [t, 1, -.5], [t, 1, .5]); q([-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, .5], [-.5, 1, -.5]); q([-.5, 0, .5], [.5, 0, .5], [t, 1, .5], [-.5, 1, .5]); q([.5, 0, -.5], [-.5, 0, -.5], [-.5, 1, -.5], [t, 1, -.5]); q([-.5, 1, .5], [t, 1, .5], [t, 1, -.5], [-.5, 1, -.5]); });
mesh('dome', q => { const n = 16, m = 6, P = (i, j) => { const a = i / n * 2 * Math.PI, b = j / m * Math.PI / 2; return [Math.sin(a) * Math.cos(b) * .5, Math.sin(b), Math.cos(a) * Math.cos(b) * .5]; }, N = p => { const v = [p[0] * 2, p[1], p[2] * 2], l = Math.hypot(...v) || 1; return v.map(e => e / l); }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) q(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), N); });
mesh('disc', q => { const n = 48, P = (i, z) => { const a = i / n * 2 * Math.PI; return [Math.sin(a) * .5, .5 + Math.cos(a) * .5, z]; }; for (let i = 0; i < n; i++) { q([0, .5, .5], P(i + 1, .5), P(i, .5)); q([0, .5, -.5], P(i, -.5), P(i + 1, -.5)); q(P(i, .5), P(i + 1, .5), P(i + 1, -.5), P(i, -.5)); } });
mesh('cloth', q => { const n = 5, m = 22; for (const s of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i / n - .5, b = (i + 1) / n - .5, c = j / m, d = (j + 1) / m; s > 0 ? q([a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0]) : q([b, c, 0], [a, c, 0], [a, d, 0], [b, d, 0]); } });
M.walker = M.glider = { first: 0, count: 0 }; // gone, but the neighbourhood pages (src/chunk) still list them
mesh('dronestreak', q => box(q, -.5, 0, -.5, .5, 1, .5));
// The other drones, straight from the prototype's models, then their dust, aiming dots, landing ring, tyre marks and light trails
for (const p of PARTS) { const i0 = I.length, k = V.length / 6; for (const v of p.v) V.push(v); for (const i of p.i) I.push(k + i); M[p.name] = { first: i0, count: I.length - i0 }; p.v = p.i = null; }
const ball = (n, m) => q => { const P = (i, j) => { const a = i / n * 2 * Math.PI, b = j / m * Math.PI; return [Math.sin(a) * Math.sin(b) * .5, .5 - Math.cos(b) * .5, Math.cos(a) * Math.sin(b) * .5]; }; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) q(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), p => { const l = Math.hypot(p[0], p[1] - .5, p[2]) || 1; return [p[0] / l, (p[1] - .5) / l, p[2] / l]; }); };
mesh('dronegrit', ball(5, 3)); mesh('dronedot', ball(10, 6)); mesh('dronedust', ball(5, 4)); mesh('droneskid', q => box(q, -.11, -.008, -.5, .11, .008, .5)); mesh('dronering', q => { const A = ring(40, .62, 0), B = ring(40, .74, 0); for (let i = 0; i < 40; i++) { q(B[i], B[i + 1], A[i + 1], A[i]); q(A[i], A[i + 1], B[i + 1], B[i]); } });
// The drone, baked from the prototype's model by bake-drone.mjs
for (const p of DRONE) { const i0 = I.length, k = V.length / 6, raw = Uint8Array.from(atob(p.data), c => c.charCodeAt(0)), n = p.verts, v = new Int16Array(raw.buffer, 0, n * 6); for (let i = 0; i < n * 6; i++) V.push(v[i] / (i % 6 < 3 ? 25000 : 32000)); for (const i of new Uint16Array(raw.buffer, n * 12)) I.push(k + i); M[p.name] = { first: i0, count: I.length - i0 }; }
mesh('person', q => { const loop = (n, cx, cz, rx, rz, y) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.28319; return [cx + Math.sin(a) * rx, y, cz + Math.cos(a) * rz]; }), loft = (n, S) => { for (let k = 0; k + 1 < S.length; k++) { const [a, b] = [S[k], S[k + 1]], A = loop(n, ...a), B = loop(n, ...b); for (let i = 0; i < n; i++) q(A[i], A[i + 1], B[i + 1], B[i], p => { const s = Math.abs(p[1] - a[4]) < 1e-6 ? a : b, nx = (p[0] - s[0]) / (s[2] || .01) ** 2, nz = (p[2] - s[1]) / (s[3] || .01) ** 2, l = Math.hypot(nx, nz) || 1, t = Math.max(-1, Math.min(1, (a[2] - b[2]) / Math.max(b[4] - a[4], .01) * .3)); return [nx / l * (1 - Math.abs(t)), t, nz / l * (1 - Math.abs(t))]; }); } };
  loft(7, [[-.18, 0, .15, .26, 0], [-.18, 0, .17, .3, .47]]); loft(7, [[.18, 0, .15, .26, 0], [.18, 0, .17, .3, .47]]); loft(10, [[0, 0, .33, .40, .40], [0, 0, .36, .42, .62], [0, 0, .40, .42, .77], [0, 0, .33, .36, .825], [0, 0, .12, .2, .85], [0, 0, .10, .18, .87]]); loft(9, [[0, .02, .10, .18, .862], [0, .02, .155, .29, .895], [0, .02, .17, .33, .935], [0, .02, .14, .27, .98], [0, .02, .02, .03, 1]]);
  for (const s of [-1, 1]) loft(6, [[s * .47, 0, .035, .08, .44], [s * .475, 0, .06, .14, .47], [s * .47, 0, .06, .16, .53], [s * .485, 0, .075, .2, .68], [s * .48, 0, .07, .2, .81]]); });
mesh('dot', q => { const L = (n, S) => { for (let k = 0; k + 1 < S.length; k++) { const [r0, d0, y0] = S[k], [r1, d1, y1] = S[k + 1], P = (i, r, d, y) => { const a = (i + .5) / n * 6.28319; return [Math.sin(a) * r, y, Math.cos(a) * d]; }; for (let i = 0; i < n; i++) q(P(i, r0, d0, y0), P(i + 1, r0, d0, y0), P(i + 1, r1, d1, y1), P(i, r1, d1, y1)); } }; L(5, [[.30, .36, 0], [.47, .42, .76], [.14, .2, .86]]); L(5, [[.13, .24, .864], [.17, .33, .93], [.08, .14, 1]]); for (const s of [-1, 1]) box(q, s * .47 - .05, .5, -.14, s * .47 + .05, .8, .14); });
// A blade of a hull: sections joined from nose (-z) to stern (+z), with a hard shoulder line and a keel.
mesh('blade', q => { const n = 26, S = i => { const k = i / n, z = k - .5, w = .5 * Math.min(1, .03 + 1.02 * Math.pow(k, .82)) * (k > .86 ? 1 - (k - .86) * 1.1 : 1), t = .5 + .34 * Math.pow(k, .7) + (k > .62 ? .10 : 0), b = .5 - .40 * Math.pow(k, .6) * (k > .8 ? 1 - (k - .8) * .9 : 1); return [[0, b, z], [w * .42, b + .03, z], [w, .47, z], [w * .97, .56, z], [w * .46, t, z], [0, t + .02, z], [-w * .46, t, z], [-w * .97, .56, z], [-w, .47, z], [-w * .42, b + .03, z]]; }; let A = S(0); for (let i = 1; i <= n; i++) { const B = S(i); for (let j = 0; j < 10; j++) { const k = (j + 1) % 10; q(A[j], A[k], B[k], B[j]); } A = B; } for (let j = 1; j < 9; j++) q(A[0], A[j], A[j + 1]); });
mesh('speck', q => { const x = .43, z = .4; q([-x, 0, z], [x, 0, z], [x, .97, z], [-x, .97, z]); q([x, 0, -z], [-x, 0, -z], [-x, .97, -z], [x, .97, -z]); q([x, 0, z], [x, 0, -z], [x, .97, -z], [x, .97, z]); q([-x, 0, -z], [-x, 0, z], [-x, .97, z], [-x, .97, -z]); q([-x, .97, z], [x, .97, z], [x, .97, -z], [-x, .97, -z]); });
mesh('clump', q => { const x = .95, z = .8; q([-x, 0, z], [x, 0, z], [x, .97, z], [-x, .97, z]); q([x, 0, -z], [-x, 0, -z], [-x, .97, -z], [x, .97, -z]); q([x, 0, z], [x, 0, -z], [x, .97, -z], [x, .97, z]); q([-x, 0, -z], [-x, 0, z], [-x, .97, z], [-x, .97, -z]); q([-x, .97, z], [x, .97, z], [x, .97, -z], [-x, .97, -z]); });
// The round-headed top of an opening: 1 wide, .5 high, open .8 wide at the foot. Piers go underneath.
mesh('arch', q => { const n = 14, r = .4, P = i => { const a = Math.PI * i / n; return [-Math.cos(a) * r, Math.sin(a) * r]; }, T = i => { const x = P(i)[0]; return [i === 0 ? -.5 : i === n ? .5 : x, .5]; }; for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), c = T(i + 1), d = T(i); q([a[0], a[1], .5], [b[0], b[1], .5], [c[0], c[1], .5], [d[0], d[1], .5]); q([b[0], b[1], -.5], [a[0], a[1], -.5], [d[0], d[1], -.5], [c[0], c[1], -.5]); q([b[0], b[1], .5], [a[0], a[1], .5], [a[0], a[1], -.5], [b[0], b[1], -.5]); }
  for (const s of [-1, 1]) for (const z of [.5, -.5]) { const A = [s * .4, 0, z], B = [s * .5, 0, z], C = [s * .5, .5, z]; (s * z > 0) ? q(A, B, C) : q(A, C, B); } q([-.5, .5, .5], [.5, .5, .5], [.5, .5, -.5], [-.5, .5, -.5]); q([.5, 0, .5], [.5, 0, -.5], [.5, .5, -.5], [.5, .5, .5]); q([-.5, 0, -.5], [-.5, 0, .5], [-.5, .5, .5], [-.5, .5, -.5]); });
// A flight of steps climbing towards +x.
mesh('stair', q => { const n = 32; for (let i = 0; i < n; i++) { const x = i / n - .5, w = 1 / n, y0 = i / n, y = (i + 1) / n; q([x, y0, -.5], [x, y0, .5], [x, y, .5], [x, y, -.5]); q([x, y, .5], [x + w, y, .5], [x + w, y, -.5], [x, y, -.5]); q([x, 0, .5], [x + w, 0, .5], [x + w, y, .5], [x, y, .5]); q([x + w, 0, -.5], [x, 0, -.5], [x, y, -.5], [x + w, y, -.5]); } q([.5, 0, .5], [.5, 0, -.5], [.5, 1, -.5], [.5, 1, .5]); });
// Building shapes: a tapered block, its opposite, an eight-sided drum, and a deep round window.
const prism = (q, a, b, y0 = 0, y1 = 1) => { const A = [[-a, y0, -a], [a, y0, -a], [a, y0, a], [-a, y0, a]], B = [[-b, y1, -b], [b, y1, -b], [b, y1, b], [-b, y1, b]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q(A[j], A[i], B[i], B[j]); } q(B[3], B[2], B[1], B[0]); q(A[0], A[1], A[2], A[3]); };
mesh('frust', q => prism(q, .5, .3)); mesh('splay', q => prism(q, .3, .5));
mesh('octa', q => { const P = i => { const a = (i + .5) / 8 * 2 * Math.PI, r = .5 / Math.cos(Math.PI / 8); return [Math.sin(a) * r, Math.cos(a) * r]; }; for (let i = 0; i < 8; i++) { const a = P(i), b = P(i + 1); q([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 1, b[1]], [a[0], 1, a[1]]); q([a[0], 1, a[1]], [b[0], 1, b[1]], [0, 1, 0]); q([b[0], 0, b[1]], [a[0], 0, a[1]], [0, 0, 0]); } });
mesh('portal', q => { const n = 28, S = [[.37, .5], [.40, .5], [.46, .46], [.495, .36], [.5, .2], [.5, -.5], [.37, -.5]], P = (i, [r, z]) => { const a = i / n * 2 * Math.PI; return [Math.sin(a) * r, .5 + Math.cos(a) * r, -z]; }; for (let i = 0; i < n; i++) for (let k = 0; k < S.length; k++) { const a = S[k], b = S[(k + 1) % S.length]; q(P(i, a), P(i, b), P(i + 1, b), P(i + 1, a)); } });
// Things that drive: nose towards -z. The shader paints glass, lamps and tyres by position.
mesh('car', q => { const S = [[-.5, .2, .46], [-.49, .5, .56], [-.2, .5, .62], [-.06, .5, 1], [.26, .5, 1], [.42, .5, .66], [.495, .49, .60], [.5, .2, .46]]; for (let i = 0; i + 1 < S.length; i++) { const [z0, , y0] = S[i], [z1, , y1] = S[i + 1], w0 = y0 > .9 ? .40 : .48, w1 = y1 > .9 ? .40 : .48; q([-w0, y0, z0], [-w1, y1, z1], [w1, y1, z1], [w0, y0, z0]); for (const e of [-1, 1]) { const A = [e * .5, .2, z0], B = [e * .5, .2, z1], C = [e * w1, y1, z1], D = [e * w0, y0, z0]; e > 0 ? q(B, A, D, C) : q(A, B, C, D); } } for (const e of [-1, 1]) for (const z of [-.31, .30]) box(q, e > 0 ? .34 : -.5, 0, z - .075, e > 0 ? .5 : -.34, .42, z + .075); q([-.48, .2, -.5], [-.48, .46, -.5], [.48, .46, -.5], [.48, .2, -.5]); q([.48, .2, .5], [.48, .46, .5], [-.48, .46, .5], [-.48, .2, .5]); });
mesh('coach', q => { box(q, -.5, .10, -.5, .5, 1, .5); for (const e of [-1, 1]) for (const z of [-.36, .32]) box(q, e > 0 ? .3 : -.47, 0, z - .05, e > 0 ? .47 : -.3, .2, z + .05); });
// Trees: a trunk and soft lumps of leaf; or a trunk and three skirts of needles.
mesh('leaf', q => { const t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(p => p.map(c => c / Math.hypot(1, t))), F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]; for (const [x, y, z, r] of [[0, .74, 0, .30], [.21, .60, .08, .25], [-.18, .62, .16, .24], [-.10, .56, -.21, .25], [.14, .50, -.17, .21]]) { const c = [x, y, z], P = i => { const k = r * (.82 + .3 * Math.abs(Math.sin(i * 7.3 + x * 40))); return v[i].map((e, j) => c[j] + e * k * (j === 1 ? .82 : 1)); }; for (const f of F) q(P(f[0]), P(f[1]), P(f[2]), null, p => { const m = [p[0] - x * .5, (p[1] - .52) * 1.1, p[2] - z * .5], l = Math.hypot(...m) || 1; return m.map(e => e / l); }); } box(q, -.035, 0, -.035, .035, .5, .035); });
mesh('pine', q => { box(q, -.04, 0, -.04, .04, .2, .04); for (const [y, h, r, w] of [[.10, .46, .5, 0], [.34, .42, .37, .5], [.60, .40, .23, .2]]) { const A = ring(7, r, y).map((p, i) => { const a = i / 7 * 2 * Math.PI + w, k = r * (i % 7 % 2 ? .84 : 1); return [Math.sin(a) * k, y, Math.cos(a) * k]; }); for (let i = 0; i < 7; i++) q(A[i], A[i + 1], [0, y + h, 0]); } });
// Simpler stand-ins, marked ~, drawn when the real thing is only a few dots tall.
mesh('leaf~', q => { const O = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]]; for (const [x, y, z, r] of [[0, .74, 0, .33], [.21, .60, .08, .28], [-.18, .62, .16, .27], [-.10, .56, -.21, .28], [.14, .50, -.17, .24]]) { const P = p => [x + p[0] * r, y + p[1] * r * .82, z + p[2] * r], N = p => { const m = [p[0] - x * .5, (p[1] - .52) * 1.1, p[2] - z * .5], l = Math.hypot(...m) || 1; return m.map(e => e / l); }; for (let i = 0; i < 4; i++) { const a = P(O[i]), b = P(O[(i + 1) % 4]); q(b, a, P([0, 1, 0]), null, N); q(a, b, P([0, -1, 0]), null, N); } } for (let i = 0; i < 4; i++) { const S = [[-.035, .035], [.035, .035], [.035, -.035], [-.035, -.035]], a = S[i], b = S[(i + 1) % 4]; q([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], .5, b[1]], [a[0], .5, a[1]]); } });
mesh('cyl~', tube(10, .5, .5, true));
mesh('car~', q => { box(q, -.49, .1, -.5, .49, .58, .5); box(q, -.42, .56, -.14, .42, 1, .36); });
{ const t = terrain(V, I); M.land = { first: t.first, count: t.count }; (t.tiles || []).forEach((q, i) => { M['land' + i] = { first: q.first, count: q.count, at: q.at }; }); }
// Faces that carry their own surface directions (for roads, the 'direction' holds how far across and how far along).
// A triangle in a four-corner surface may repeat either B or C after
// winding correction. Skip its zero-area half before uploading the mesh.
export function lay(name, faces) {
  const first=I.length;
  for(const { P, N } of faces) {
    const k=V.length/6;
    const tri=P[1]===P[2] || P[2]===P[3];
    for(let j=0;j<(tri?3:4);j++) {
      const i=tri && j===2 ? 3 : j, p=P[i], n=N[i];
      V.push(p[0],p[1],p[2],n[0],n[1],n[2]);
    }
    I.push(k,k+1,k+2);
    if(!tri) I.push(k,k+2,k+3);
  }
  M[name]={first,count:I.length-first};
}
export function layRaw(name, a, n) {
  const first=I.length;
  for(let q=0;q<n;q+=24) {
    const k=V.length/6;
    const tri=(a[q+12]===a[q+18] && a[q+13]===a[q+19] && a[q+14]===a[q+20]) ||
      (a[q+6]===a[q+12] && a[q+7]===a[q+13] && a[q+8]===a[q+14]);
    for(let j=q;j<q+24;j+=6) {
      if(tri && j===q+12) continue;
      V.push(a[j],a[j+1],a[j+2],a[j+3],a[j+4],a[j+5]);
    }
    I.push(k,k+1,k+2);
    if(!tri) I.push(k,k+2,k+3);
  }
  M[name]={first,count:I.length-first};
}
export function raise(list, name) { for (const part of ['top', 'side']) mesh(name + part, q => { for (const { poly, y0, y1 } of list) { const n = poly.length; if (part === 'top') for (let i = 1; i + 1 < n; i++) q([poly[0][0], y1, poly[0][1]], [poly[i + 1][0], y1, poly[i + 1][1]], [poly[i][0], y1, poly[i][1]]); else for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; q([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]]); } } }); }
// the spare stretch at the end is for the fine skin of the drone in use (models.js)
export const geometry = () => { const v = new Float32Array(V.length + SPARE.points * 6), i = new Uint32Array(I.length + SPARE.corners); v.set(V); i.set(I); return { VERTS: v, INDEX: i, skin: { point: V.length / 6, corner: I.length } }; }, MESH = M, VERT = V, INDEX = I;
