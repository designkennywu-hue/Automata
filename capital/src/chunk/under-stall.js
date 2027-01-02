import {tableShapes} from './market-tables.js';
// Street things for the night-market crossing, each shape made once, in metres: scooter, rider, umbrella, claw machine, traffic light, utility box.
import { lay } from '../meshes.js'; import { box, tube, quad } from './under-base.js';
const { PI, sin, cos } = Math; let made = false;
export function stallShapes() {
  if (made) return; made = true; const mk = (n, f) => { const F = []; f(F); lay('cx' + n, F); };
  const wheel = (F, z) => tube(F, [[-.055, .24, z], [.055, .24, z]], .24, 10), cone = (F, r, y0, y1, n = 8) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, m = (a + b) / 2, A = [sin(a) * r, y0, cos(a) * r], B = [sin(b) * r, y0, cos(b) * r], T = [0, y1, 0]; quad(F, [A, B, T, T], [sin(m), 1.2, cos(m)]); quad(F, [A, B, T, T], [-sin(m), -1.2, -cos(m)]); const d = p => [p[0], p[1] - .22, p[2]]; quad(F, [A, B, d(B), d(A)], [sin(m), 0, cos(m)]); quad(F, [A, B, d(B), d(A)], [-sin(m), 0, -cos(m)]); } };
  // front of a scooter towards -z
  mk('scoot', F => { box(F, -.17, .28, .02, .17, .74, .72); box(F, -.15, .74, -.02, .15, .84, .66); box(F, -.16, .24, -.38, .16, .32, .05); box(F, -.21, .30, -.46, .21, .95, -.36); tube(F, [[0, .24, -.62], [0, .7, -.46], [0, 1.04, -.38]], .045, 5); tube(F, [[-.32, 1.06, -.30], [.32, 1.06, -.30]], .025, 5); box(F, -.12, .30, .72, .12, .62, .84); });
  mk('tyre', F => { wheel(F, -.62); wheel(F, .52); });
  mk('scootlit', F => { box(F, -.08, .84, -.50, .08, .96, -.46); }); mk('scoottail', F => box(F, -.10, .60, .84, .10, .67, .87));
  mk('rider', F => { box(F, -.19, .84, -.02, .19, 1.42, .28); for (const q of [-1, 1]) { tube(F, [[q * .22, 1.36, .12], [q * .30, 1.12, -.08], [q * .27, 1.08, -.30]], .055, 5); tube(F, [[q * .13, .88, .16], [q * .16, .82, -.28], [q * .14, .32, -.24]], .075, 5); } }); mk('helmet', F => tube(F, [[0, 1.42, .10], [0, 1.50, .08], [0, 1.62, .07], [0, 1.72, .08], [0, 1.76, .08]], t => .15 * Math.sqrt(Math.max(.02, 1 - (t * 1.9 - .9) ** 2)) + .01, 8));
  mk('umb', F => cone(F, 1.5, 2.25, 2.85));
  tableShapes(mk);
  // a claw machine: .9 wide, 1.95 tall, window towards -z
  mk('claw', F => { box(F, -.45, 0, -.42, .45, .78, .42); box(F, -.45, 1.62, -.42, .45, 1.95, .42); box(F, -.45, .78, .36, .45, 1.62, .42); for (const x of [-.45, .40]) box(F, x, .78, -.42, x + .05, 1.62, -.37); box(F, -.2, .8, -.52, .2, .86, -.42); tube(F, [[0, 1.62, 0], [0, 1.35, 0]], .02, 4); box(F, -.09, 1.26, -.09, .09, 1.35, .09); });
  mk('clawlit', F => { box(F, -.40, .80, .30, .40, 1.60, .35); box(F, -.42, 1.68, -.45, .42, 1.90, -.42); box(F, -.40, .06, -.44, -.34, .72, -.42); box(F, .34, .06, -.44, .40, .72, -.42); });
  mk('toys', F => { for (let i = 0; i < 16; i++) { const x = -.34 + (i % 4) * .22, z = -.30 + Math.floor(i / 4) * .17, y = .80 + (i * 7 % 5) * .035; box(F, x - .08, y, z - .07, x + .08, y + .17, z + .07); } });
  // a signal on a bent mast: arm reaches 5 m towards -z
  mk('mast', F => { tube(F, [[0, 0, 0], [0, 5.6, 0], [0, 6.1, -.5], [0, 6.2, -5]], .08, 6); box(F, -.55, 5.75, -5.2, .75, 6.15, -4.85); box(F, -.2, 2.2, -.32, .2, 3.3, -.1); box(F, -.2, 0, -.2, .2, .9, .2); });
}
