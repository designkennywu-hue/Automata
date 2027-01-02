// The ground under the test neighbourhood: a hillside running down to a river. One smooth function; everything else asks it.
import { cut, round } from '../fabric.js'; import { theTown, now } from './town.js';
export * from '../land.js';
export const CX = 0, CZ = 6800, RIVER = 505, N = [.6, .8];
const h2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }, sm = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = sm(x - i), v = sm(z - j); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
export const toRiver = (x, z) => (x - CX) * N[0] + (z - CZ) * N[1] + 26 * Math.sin(((x - CX) * N[1] - (z - CZ) * N[0]) / 230);
// near a town the land has been worked for centuries: it eases to meet the last street
export const height = (x, z) => raw(x, z) + (now.town ? now.town.lean(x, z) : 0);
// Spread the 13 m bank over three terrain intervals, centred 34 m from
// the river axis. Keep the wooded verge (52 m out) and the bed level.
export function raw(x, z) { const s = toRiver(x, z) - RIVER, r = Math.hypot(x - CX, z - CZ), bank = 15 + 46 * sm(-s / 1000) + 30 * sm((s - 60) / 900), roll = (noise(x / 260 + 3, z / 260) - .5) * 9 * sm((Math.abs(s) - 40) / 200), far = sm((r - 900) / 3200), hills = far * (150 * noise(x / 900, z / 900) + 520 * far * noise(x / 1700 + 7, z / 1700) ** 1.6) * sm((Math.abs(s) - 60) / 700); return bank + roll + hills - 13 * sm((52 - Math.abs(s)) / 36); }
export const outline = (() => { const p = round(CX, CZ, 400, 30), j = p.map(([x, z], i) => { const k = 1 + .10 * Math.sin(i / 30 * 2 * Math.PI * 2 + 1) + .05 * Math.sin(i / 30 * 2 * Math.PI * 3); return [CX + (x - CX) * k, CZ + (z - CZ) * k]; }); let o = [...j].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), half = l => { const h = []; for (const q of l) { while (h.length > 1 && cr(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } return h.slice(0, -1); }; o = [...half(o), ...half([...o].reverse())]; return cut(o, CX + N[0] * 415, CZ + N[1] * 415, -N[0], -N[1]); })();
const dip = (x, z) => Math.hypot(x - CX, z - CZ) > 520 ? 0 : 11 * (1 - sm((now.town.away(x, z) - 7) / 13)); // the land lies lower where the town covers it
// Mesh creation precedes buildSquare. Use its requested street network for
// both the cut under the town and the slopes at the edge of the settlement.
export function terrain(V, I) { theTown(+new URLSearchParams(globalThis.location?.search).get('seed') || 7); const axis = c => { const a = []; let v = -6500; while (v < 6500) { a.push(c + v); const d = Math.abs(v); v += d < 1150 ? 12 : d < 1900 ? 34 : 130; } return a; }, xs = axis(CX), zs = axis(CZ), base = V.length / 6, first = I.length, w = xs.length; for (const z of zs) for (const x of xs) { const e = 6, nx = height(x - e, z) - height(x + e, z), nz = height(x, z - e) - height(x, z + e), l = Math.hypot(nx, 2 * e, nz); V.push(x, height(x, z) - dip(x, z), z, nx / l, 2 * e / l, nz / l); } for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < w; i++) { const a = base + j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } return { first, count: I.length - first }; }
