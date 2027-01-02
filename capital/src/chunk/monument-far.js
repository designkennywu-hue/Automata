// Plain far versions of the heavy plants: every so many leaves are kept and drawn larger, so a crown keeps its size and its gaps. The engine shows a shape's '~' version in the distance and when it casts a shadow.
import { lay, MESH, VERT, INDEX } from '../meshes.js';
export function thin(name, target = 170) {
  const M = MESH[name], n = M.count / 3; if (MESH[name + '~'] || n < target * 1.8) return !!MESH[name + '~']; const k = n / target, s = Math.min(2.6, Math.sqrt(k) * .92), F = [];
  for (let t = 0; t < target; t++) { const i = M.first + Math.floor((t + (t * .618) % 1 * .8) * k) * 3, V = [0, 1, 2].map(q => { const v = INDEX[i + q] * 6; return VERT.slice(v, v + 6); }), c = [0, 1, 2].map(a => (V[0][a] + V[1][a] + V[2][a]) / 3), P = V.map(v => [0, 1, 2].map(a => { const x = c[a] + (v[a] - c[a]) * s; return a === 1 ? Math.min(1, Math.max(0, x)) : Math.min(.5, Math.max(-.5, x)); })), N = V.map(v => v.slice(3)); F.push({ P: [P[0], P[1], P[2], P[2]], N: [N[0], N[1], N[2], N[2]] }); }
  lay(name + '~', F); return true;
}
