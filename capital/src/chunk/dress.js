// What the shared engine expects of any world: a parked copy of every drone part. Also numbers places that share a name.
import { DRONE } from '../drone-mesh.js'; import { PARTS } from '../models.js';
export function dress(w) {
  if (w.dressed) return w; // it already carries the drones
  const rows = [], draws = [], n0 = w.data.length / 12, park = (mesh, k, size, col, seed) => { draws.push({ mesh, first: n0 + rows.length / 12, count: k }); for (let i = 0; i < k; i++) rows.push(0, -900, 0, 0, ...size, 16, ...col, seed); }, dot = [.01, .01, .01], ink = [0, 0, 0];
  for (const p of PARTS) park(p.name, 1, dot, ink, 1); for (const [n, k] of [['dronegrit', 140], ['dronedot', 60], ['dronering', 1], ['droneskid', 420], ['dronedust', 700]]) park(n, k, dot, ink, 1);
  for (const p of DRONE) park(p.name, p.part === 'rotor' ? 4 : 1, dot, ink, 1); park('dronestreak', 36, [.025, .02, 2.2], [.8, .84, .86], 1.7);
  const data = new Float32Array(w.data.length + rows.length); data.set(w.data); data.set(rows, w.data.length); w.data = data; w.draws.push(...draws);
  const all = {}, at = {}; for (const p of w.places || []) all[p[0]] = (all[p[0]] || 0) + 1; for (const p of w.places || []) if (all[p[0]] > 1) { const k = p[0]; at[k] = (at[k] || 0) + 1; p[0] = k + ' ' + at[k]; }
  return w;
}
