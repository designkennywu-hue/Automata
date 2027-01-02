// What every vehicle shares: one gravity, the pull of a hill, and what a bump costs. No graphics.
export const GRAVITY = 18; // m/s2. A little under twice the real thing, the same for all, so jumps and drops feel crisp and nothing falls faster than its neighbour
// how big the Prowl, the Vacuum and the Delivery bot are next to their first drawings, which stood too large in shops and rooms. Their models keep the first drawing's
// numbers and are scaled; their movement, parts and cameras multiply lengths by this. Gravity and what they can step over stay as they were
export const SMALL = .6;
// the same for the Crawl. Its speeds and leaps stay as they were
export const CRAWL_SIZE = .49;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// speed lost along the nose in dt on a slope (radians, up is positive)
export const pull = (slope, dt) => GRAVITY * Math.sin(slope) * dt;
// how much of its top speed an engine manages on that slope: less uphill, a little more down
export const effort = slope => clamp(1 - .8 * Math.sin(slope), .55, 1.15);
// two things meet, closing at k along the line between them: how much speed each takes, heavier ones less. e: how springy
export const share = (k, M, m, e = .25) => { const J = (1 + e) * k / (1 / M + 1 / m); return [J / M, J / m]; };
// a vehicle at p that moved by v dt meets loose things. Both are pushed, by weight. flat: it stands on the ground, so only sideways
export function shove(props, p, v, r, M, dt, flat) {
  let hit = 0; const d = v.map(e => e * dt), l2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  for (const o of props) { if (o.held || o.gone) continue; const R = r + o.r, q = [0, 1, 2].map(i => o.p[i] - p[i]); /* the closest it came on the way here */ const t = l2 ? clamp(-(q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / l2, 0, 1) : 0, e = q.map((x, i) => x + d[i] * t); if (Math.abs(e[1]) > R) continue; if (flat) e[1] = 0; const l = Math.hypot(...e); if (l >= R || l < 1e-5) continue;
    const n = e.map(x => x / l), k = (v[0] - o.v[0]) * n[0] + (v[1] - o.v[1]) * n[1] + (v[2] - o.v[2]) * n[2], deep = Math.min(R - l, .15), w = M / (M + o.m); for (let i = 0; i < 3; i++) { o.p[i] += n[i] * deep * w; p[i] -= n[i] * deep * (1 - w); } o.rest = 0; if (k <= 0) continue;
    const [a, b] = share(k, M, o.m); for (let i = 0; i < 3; i++) { v[i] -= n[i] * a; o.v[i] += n[i] * b; } o.v[1] += Math.min(3, b * .12); o.w[0] += n[2] * Math.min(12, b); o.w[2] -= n[0] * Math.min(12, b); hit = Math.max(hit, a); }
  return hit; }
