import { marketWindow } from './shopfit.js';
// Canopy: a green, stacked megacity on the City's own streets. The market boulevard fills one whole block and looks at the towers.
import { buildSquare as city } from './dense.js'; import { CX, CZ, LEVEL } from './flat.js'; import { fit } from '../blocks.js'; import { holds } from '../fabric.js';
import { MATS } from './future-look.js'; import { futureKit } from './future-kit.js'; import { plaza } from './future-plaza.js'; import { mega, block } from './future-mega.js';
export const HERO = [CX - 87, CZ + 322], SEED = 5;
export function canopy() {
  let axis = null; const fill = ctx => { const { K, Q, B } = kit, r = fit(ctx.lot); let a = r.a + Math.PI / 2; if (Math.cos(a) < 0) a += Math.PI; const f = Q.frame(r.x, r.z, a); axis = { x: r.x, z: r.z, a, W: r.W, L: r.L, f };
    // u: metres right of the axis. v: metres ahead, from the camera's end (0) to the far end (L).
    plaza({ ...ctx, K, Q, B, a, W: r.W, L: r.L, Y: ctx.y, F: (mesh, u, y, v, w, h, d, mat, col, o) => f(mesh, u, ctx.y + y, r.L / 2 - v, w, h, d, mat, col, o), at: (u, v) => f.at(u, r.L / 2 - v), sub: (u, v, turn) => Q.frame(...f.at(u, r.L / 2 - v), a + turn) }); }, kit = {};
  const w = city(SEED, { mats: MATS, lit: true, tall: true, leaf: size => size < 3 ? 520 : size < 6 ? 1000 : 3000, block, kit: (K, Q, base) => { Object.assign(kit, { K, Q }); return kit.B = futureKit(K, Q, base, [], marketWindow); }, held: c => holds(c.p, ...HERO) ? { use: 'market', fill } : null, extra: ctx => { mega({ ...ctx, axis }); ctx.places.unshift(['Market boulevard', axis.x, axis.z]); } });
  const p = axis.f.at(0, axis.L / 2 - 4), yaw = axis.a * 180 / Math.PI, m = axis.f.at(12, axis.L / 2 - 46), b = axis.f.at(0, axis.L / 2 - 200); w.axis = axis;
  w.knobs = { crowd: 1, style: 1, haze: 2.5 };
  // humid, bright air: the sun stands high on the right of the boulevard and far towers fade into blue
  // the haze lies in the streets: climbing out of it clears the view
  w.air = (S, T, eye, k) => { const h = Math.min(1, Math.max(0, (eye[1] - 60) / 260)), out = Math.min(1, Math.max(0, (Math.hypot(eye[0] - CX, eye[2] - CZ) - 560) / 500)), up = Math.max(h, out); if (T.fog > .3) S.fog = T.fog + (.16 - T.fog) * up * (2 - up); };
  w.moods = { day: { sun: 7.4, sunAngle: 62, sunHeight: 44, sky: 2.1, fog: 1.7, fogHeight: 420, fogNoise: .35, exposure: .62, bloom: .09, windows: .25 }, dawn: { sunAngle: 75, sky: 1.6, fog: .15, fogHeight: 380, exposure: .6 } };
  w.shots = { poster: { x: p[0], y: LEVEL + 4, z: p[1], dist: 0, yaw, pitch: -21, fov: 62, mood: 'day' }, market: { x: m[0], y: LEVEL + 7, z: m[1], dist: 0, yaw: yaw + 24, pitch: 1, fov: 58, mood: 'day' }, bridge: { x: b[0], y: LEVEL + 3, z: b[1], dist: 0, yaw: yaw + 180, pitch: -12, fov: 62, mood: 'day' }, skyline: { x: CX, y: 120, z: CZ, dist: 1500, yaw: yaw + 20, pitch: 12, fov: 42, mood: 'dawn' }, evening: { x: p[0], y: LEVEL + 5, z: p[1], dist: 0, yaw, pitch: -14, fov: 62, mood: 'night' }, above: { x: CX, y: 20, z: CZ, dist: 1500, yaw: 180, pitch: 70, fov: 42, mood: 'day' } };
  return w;
}
