// Keeps track of the soft things around a drone (smoke, sparks, ribbons, jets, vapour cone) and hands them to the engine each picture. How they look is in rush.js.
import { BITS, JETS, KIND } from './rush.js';
const PUFFS = 170, SPARKS = 90, soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function createVapour() {
  const bits = new Float32Array(BITS * 16), puffs = Array.from({ length: PUFFS }, () => ({ t: 0 })), sparks = Array.from({ length: SPARKS }, () => ({ t: 0 })), out = { n: 0, bits, jets: [] }; let pi = 0, si = 0, n = 0, clock = 0;
  const put = (a, ra, b, rb, col, k, kind, seed = 0, age = 0, k2 = k) => { if (n >= BITS) return; bits.set([a[0], a[1], a[2], ra, b[0], b[1], b[2], rb, col[0], col[1], col[2], k, kind, seed, age, k2], n++ * 16); }, Z = [0, 0, 0];
  return { out,
    // size at birth, size at the end, seconds, thickness, colour, how fast it rises
    puff(p, v, s, big, life, k, col = [.86, .87, .90], up = .5) { const q = puffs[pi = (pi + 1) % PUFFS]; q.p = [...p]; q.v = [...v]; q.s = s; q.big = big; q.life = q.t = life * (.75 + Math.random() * .5); q.k = k; q.col = col; q.up = up; q.seed = Math.random() * 40; },
    spark(p, v, col = [9, 4.2, 1.2]) { const q = sparks[si = (si + 1) % SPARKS]; q.p = [...p]; q.v = [...v]; q.life = q.t = .25 + Math.random() * .5; q.col = col; q.y = p[1] - .6; },
    clear() { for (const q of puffs) q.t = 0; for (const q of sparks) q.t = 0; out.n = 0; out.jets = []; },
    // jets: {p, d, r, l, power, col}; ribbons: lists of {q: [points], k} newest first; cone: {p, f, r, k}
    send(dt, eye, fwd, wind, jets, ribbons, cone) { n = 0; clock += dt; out.jets = [];
      const deep = q => (q.p[0] - eye[0]) * fwd[0] + (q.p[1] - eye[1]) * fwd[1] + (q.p[2] - eye[2]) * fwd[2]; for (const q of puffs) if (q.t > 0) { q.t -= dt; const e = Math.exp(-dt * 2.4); for (let i = 0; i < 3; i++) { q.v[i] = wind[i] * .5 + (q.v[i] - wind[i] * .5) * e; q.p[i] += q.v[i] * dt; } q.p[1] += q.up * dt; q.z = deep(q); }
      for (const q of puffs.filter(q => q.t > 0 && q.z > 0).sort((a, b) => b.z - a.z)) { const a = 1 - q.t / q.life; put(q.p, q.s + (q.big - q.s) * (1 - (1 - a) ** 2.2), Z, 0, q.col, q.k * soft(0, .06, a) * (1 - a) ** 1.4, KIND.smoke, q.seed, a); }
      if (cone && cone.k > .01) put(cone.p, cone.r, cone.f, 0, [1, 1, 1], cone.k, KIND.cone);
      for (const R of ribbons) for (let i = 0; i + 1 < R.pts.length; i++) { const a = R.pts[i], b = R.pts[i + 1]; if (a.k < .01 && b.k < .01) continue; for (let e = 0; e < a.q.length; e++) put(a.q[e], a.r, b.q[e], b.r, R.col, a.k, R.glow ? KIND.spark : KIND.ribbon, 0, 0, b.k); }
      for (const q of sparks) if (q.t > 0) { q.t -= dt; q.v[1] -= 14 * dt; for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt; if (q.p[1] < q.y) { q.p[1] = q.y; q.v[1] = Math.abs(q.v[1]) * .4; } const l = .022, k = q.t / q.life; put(q.p, .012, [q.p[0] - q.v[0] * l, q.p[1] - q.v[1] * l, q.p[2] - q.v[2] * l], .004, q.col, k, KIND.spark, 0, 0, 0); }
      for (const j of jets) { if (j.power < .02 || out.jets.length >= JETS) continue; const b = j.p.map((v, i) => v + j.d[i] * j.l); put(j.p, j.r, b, j.r, j.col, j.power, KIND.jet, j.seed); out.jets.push([...j.p, j.r, ...b, j.power, ...j.col, 0]); const g = j.p.map((v, i) => v + j.d[i] * j.l * .08); put(g, j.r, [1, 0, 0], j.r * 9, j.col, j.power * 1.1, KIND.glare); put(g, j.r, [2.4, 0, 0], j.r * 9, j.col, j.power * .8, KIND.glare); }
      out.n = n; return out; } }; }
