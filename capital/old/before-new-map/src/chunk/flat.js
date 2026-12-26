// The ground under the dense city: low, level land beside the canal. The city makes its own levels.
export * from '../land.js';
export const CX = 0, CZ = 6800, LEVEL = 10;
const sm = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export function height(x, z) { const r = Math.hypot(x - CX, z - CZ); return LEVEL + 90 * sm((r - 2300) / 3500) * (.5 + .5 * Math.sin(x / 700 + 1.3 * Math.sin(z / 900))); }
export function terrain(V, I) { const axis = c => { const a = []; for (let v = -6500; v <= 6500; v += Math.abs(v) < 1300 ? 100 : 130) a.push(c + v); return a; }, xs = axis(CX), zs = axis(CZ), base = V.length / 6, first = I.length, w = xs.length; for (const z of zs) for (const x of xs) V.push(x, height(x, z) - (Math.hypot(x - CX, z - CZ) < 760 ? .7 : 0), z, 0, 1, 0); for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < w; i++) { const a = base + j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } return { first, count: I.length - first }; }
