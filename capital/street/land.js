// Flat ground at the street's own height. Everything else about the land stays as in the Capital.
import { LEVEL } from 'street-data';
export * from '../src/land.js';
export function height() { return LEVEL; }
export function terrain(V, I) { const k = V.length / 6, first = I.length; for (const [x, z] of [[-9000, -4000], [9000, -4000], [9000, 11000], [-9000, 11000]]) V.push(x, LEVEL - .02, z, 0, 1, 0); I.push(k, k + 2, k + 1, k, k + 3, k + 2); return { first, count: 6 }; }
