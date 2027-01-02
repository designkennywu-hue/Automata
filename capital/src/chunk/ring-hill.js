// The lie of two hills. SITE is the tram's hill, north of the ring. CORE is the fountain square at the town's middle, with the small walled hill behind it. Only numbers here, so that the ground, the roads and the buildings all read the same slope.
// Both are written in one pair of numbers, u metres east and v metres north: west of u -43 is the tram's hill, east of it the square. x and z say where each frame lies in the town.
export const SITE = { u0: -93, u1: -43, v0: 2, v1: 121, x: 0, z: -134 }, CORE = { u0: -43, u1: 38, v0: .4, v1: 121, x: 4, z: 36 };
const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, ramp = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
export const ARCH = { at: [-64, -54], half: 2.6, end: 42 };
export const MEWS = { from: 56, to: 106, high: 7, line: [[-25, 56], [-27.5, 68], [-28, 80], [-26, 92], [-23, 104]] };
export const STAIR = { u0: 5, u1: 12, v0: 104.5, v1: 120.5 }; // from the garden down to the lane at the hill's north foot
// Tram platforms. The two short stops have splayed ends following the
// sweep of a 7.4 m car. Keep both the paving and the masonry on this edge.
export const STEP = .28, STOPS = {
  terraces: [-62.65, 5, -55.35, 31],
  square: [-39.9, 3.35, -28.57, 6, [
    [-39.9, 4.13], [-38.95, 3.77], [-37.63, 3.51], [-34, 3.35],
    [-31, 3.35], [-29.65, 3.39], [-28.57, 3.62]
  ]],
  arcade: [-39.1, 53.56, -30, 56, [
    [-39.1, 54.28], [-38.24, 54.01], [-37, 53.73], [-35.4, 53.56],
    [-32, 53.56], [-30, 53.8]
  ]]
};
export const climb = v => MEWS.high * ramp(v, MEWS.from, MEWS.to);
// the plaza's own station: a platform bent round the outside of the tram's loop. Angles from the fountain in radians, then radii in metres
export const HUB = [-4, 31], STATION = { a0: -.74, a1: .36, r0: 16.25, r1: 20 };
const onStation = (u, v) => { const r = Math.hypot(u - HUB[0], v - HUB[1]), a = Math.atan2(v - HUB[1], u - HUB[0]); return r > STATION.r0 && r < STATION.r1 && a > STATION.a0 && a < STATION.a1; };
// how high the paving stands at a place on the hill, or null away from it
export function level(u, v) {
  if (u < SITE.u0 || u > CORE.u1 || v < .4 || v > SITE.v1) return null;
  for (const [a, b, c, d, lip] of Object.values(STOPS)) if (u > a && u < c && v > b && v < d) {
    if (!lip) return STEP;
    for (let i = 1; i < lip.length; i++) {
      const [x, y] = lip[i-1], [X, Y] = lip[i];
      if (u > X) continue;
      if (v > y + (Y-y)*(u-x)/(X-x)) return STEP;
      break;
    }
  }
  if (onStation(u, v)) return STEP;
  if (u < -43) { if (v < 34) return u > -80 && u < -72 ? 5 * ramp(v, 16, 32) : 0; if (v < 44) { if (v < ARCH.end && ARCH.at.some(a => Math.abs(u - a) < ARCH.half)) return 0; return u > -50 && u < -44 ? 5 + 4 * ramp(v, 35.5, 43.5) : 5; } return 9; }
  if (u < -12) return climb(v); if (u < 12) return v < 68 ? 0 : u > STAIR.u0 ? 7 - 7 * ramp(v, STAIR.v0, STAIR.v1) : 7; return v < 84 ? 0 : u > 14 && u < 20 ? 7 * ramp(v, 84, 98) : 7;
}
// the open country round it: grass and roads swell up beside the terraces and die away again
const swell = (u, v) => 6.6 * ease((v - (38 + 60 * ramp(u, -44, 14))) / 55) * (1 - ease((v - 125) / 120)) * ease((u + 215) / 105) * (1 - ease((u - 55) / 95));
const both = (x, z) => { const u = x - CORE.x, v = CORE.z - z; if (u >= CORE.u0 && u <= CORE.u1 && v >= CORE.v0 && v <= CORE.v1) return level(u, v); return x <= SITE.u1 && SITE.z - z >= SITE.v0 ? level(x, SITE.z - z) : null; };
export const rise = (x, z) => both(x, z) ?? swell(x, SITE.z - z);
// the ground net is coarse, so under the terraces it keeps to the swell, always below the paving
export const under = (x, z) => { let y = swell(x, SITE.z - z); for (const [a, b] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5], [5, 5], [-5, 5], [5, -5], [-5, -5]]) { const q = both(x + a, z - b); if (q !== null) y = Math.min(y, q - .35); } return y; };
