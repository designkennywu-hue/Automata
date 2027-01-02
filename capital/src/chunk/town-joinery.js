// Town uses a shared courtyard generator. Detail just the stone door
// surrounds and the actual roof pitches it emitted inside each level group.
import { frontage } from './frontage.js';
import { stoop } from './porches.js';

const oak = [.13, .066, .034], teal = [.041, .12, .12], gray = [.123, .122, .11];
const ivory = [.47, .43, .34], iron = [.037, .034, .028], glass = [.035, .05, .065];
const lead = [.185, .192, .205], honey = [.36, .216, .074];

export function joinery(Q, solids, first, ground, floor, trade) {
  const last = solids.length;
  for (let i = first; i < last; i++) {
    const [m, x, Y, z, a, L, H, D, mat] = solids[i];
    const gate = m === 'box' && mat === 'stone' && D === .5 && L >= 1.49 && L <= 2.4 && H >= 2.45 && H <= 3.2;
    const pitched = m === 'gable' && mat === 'tile' && D >= 6 && L >= 7 && H > 3;
    if (!gate && !pitched) continue;
    const f = Q.frame(x, z, a), y = Y - floor;
    const { pick, roll, box, district } = frontage(f);
    const historic = trade === 'old' || trade === 'villas';
    if (gate) {
      const paint = historic ? pick([oak, oak, [.21, .058, .034], teal]) : pick([teal, gray, iron, oak]);
      const w = Math.min(1.46, L - .37), h = Math.min(2.38, H - .24);
      f.g = (u, v) => ground(...f.at(u, v)) + .15 - floor;
      stoop(f, 0, y + .025, -.25, w + .26, .44);
      box(0, y, -.28, w, h, .13, 'wood', paint, 520);
      const panel = roll() < .52;
      for (const side of [-1, 1]) {
        box(side * (w / 2 + .062), y, -.304, .115, h + .086, .16, 'stone', ivory, 520);
        box(side * w * .23, y + .21, -.353, w * .352, .72, .046, 'wood', paint);
        box(side * w * .23, y + 1.19, -.354, w * .352, h - 1.38, .05, 'plain', panel ? glass : paint);
      }
      box(0, y + h + .027, -.312, w + .41, .19, .31, 'stone', ivory, 520);
      box(w * .37, y + .92, -.40, .054, .29, .085, 'brass', honey);
      if (panel) box(0, y + h - .52, -.397, w, .055, .055, 'wood', paint);
      if (district > .25 && H > 2.64) {
        box(0, y + H - .08, -.53, L + .16, .13, 1.05, 'metal', lead, 520);
        for (const s of [-1, 1]) box(s * (w / 2 + .11), y + H - .22, -.51, .092, .15, .8, 'metal', iron);
      } else if (roll() < .7) {
        const u = (roll() < .5 ? 1 : -1) * (w / 2 + .22);
        box(u, y + 1.86, -.34, .22, .38, .23, 'metal', iron);
        box(u, y + 1.91, -.438, .185, .252, .13, 'glow', [1, .61, .24], 175, .75);
      }
      continue;
    }
    // The twin warehouse pattern has two parallel ridges over a single
    // footprint. Match the actual shared valley, even on a rotated plot.
    if (H > D * .64) for (let j = first; j < last; j++) {
      const [mesh, cx, cy, cz, turn, w, h, d] = solids[j];
      if (i === j || mesh !== 'gable' || turn !== a || w !== L || h !== H || d !== D || cy !== Y) continue;
      const across = (cx - x) * Math.sin(a) + (cz - z) * Math.cos(a);
      if (Math.abs(Math.abs(across) - D + .1) > .03 || Math.abs((cx - x) * Math.cos(a) - (cz - z) * Math.sin(a)) > .03) continue;
      const valley = across * .5, loft = across > 0;
      if (loft) box(0, y + .04, valley, L + .13, .164, .19, 'metal', lead, 520);
      for (const end of [-1, 1]) {
        const edge = end * L * .5;
        if (loft) {
          box(edge, y - .28, valley, .38, .41, .43, 'metal', gray);
          box(edge - end * .163, y - .83, valley, .17, .58, .16, 'metal', lead);
          box(edge - end * .218, y - .82, valley, .26, .084, .218, 'metal', iron);
        }
        const z = loft ? 0 : -.045 * D, b = y + H * (loft ? .23 : .34);
        const width = Math.min(loft ? 2.31 : 1.35, D * .28);
        const height = Math.min(loft ? 2.12 : 1.25, H * .31);
        const fit = (out, low, v, dx, dy, dz, mat, col) =>
          box(edge + end * out, b + low, z + v, dx, dy, dz, mat, col);
        fit(.035, 0, 0, .16, height, width, 'wood', oak);
        fit(.13, .096, 0, .064, height - .19, width - .19, 'metal', glass);
        fit(.088, -.083, 0, .44, .134, width + .29, 'stone', ivory);
        fit(.127, height, 0, .47, .131, width + .32, 'metal', lead);
        if (loft) {
          for (const s of [-1, 1]) fit(.171, .08, width * .161 * s, .087, height - .144, .081, 'wood', ivory);
          fit(.171, .58 * height, 0, .08, .079, width - .14, 'wood', ivory);
          // The roof beam and pulley mark the goods door in the attic.
          fit(.498, height + .13, 0, 1.19, .156, .151, 'wood', oak);
          fit(.987, height - .16, 0, .054, .325, .047, 'metal', iron);
          fit(.987, height - .24, 0, .176, .167, .114, 'metal', iron);
        } else {
          for (let k = 0; k < 5; k++) fit(.162, (.132 + k * .16) * height, 0, .164, .078, width - .13, 'wood', gray);
        }
      }
      break;
    }
    // Ridge capping and shadow line under the eave. A roof may already
    // have dormers or a lateral wing, in which case keep its front clear.
    const material = pick([lead, oak, gray]);
    box(0, y + H - .105, 0, L - .16, .17, .21, 'tile', material, 950);
    box(0, y - .17, -.5 * D, L, .17, .19, 'plain', material, 520);
    if (roll() > (historic ? .75 : .38) || H / D > 1.09) continue;
    let occupied = false;
    for (let j = first; j < last; j++) {
      const [n, u, high, v, , , tall] = solids[j];
      if (n !== 'box' || high + tall <= Y + .36) continue;
      if ((u - x) * Math.sin(a) + (v - z) * Math.cos(a) < -D * .13) { occupied = true; break; }
    }
    if (occupied) continue;
    const count = Math.max(1, Math.min(4, Math.floor(L / (4.3 + roll() * 2))));
    const w = Math.min(2.2, L / count * .48), h = Math.min(1.71, H * .44);
    const v = -.5 * D + .09 * D, back = (.18 + h / H) * D * .55;
    const roof = roll() < .45, sash = pick([ivory, ivory, teal, oak, gray]);
    for (let k = 0; k < count; k++) {
      const u = L * ((k + .5) / count - .5), b = y + .17 * H;
      box(u, b, v + back / 2, w, h, back, 'plain', material, 950);
      box(u, b + .12, v - .026, w * .78, h - .26, .1, 'plain', glass, 520);
      box(u, b + .1, v - .09, .08, h - .16, .069, 'plain', sash);
      box(u, b + .06, v - .08, w * .96, .09, .19, 'plain', sash);
      if (roof) {
        f('gable', u, b + h, v + back / 2, back + .42, .63, w + .25, 'tile', lead,
          { seed: roll(), turn: Math.PI / 2, near: 950 });
      } else box(u, b + h, v + back / 2, w + .29, .135, back + .27, 'metal', lead, 950);
    }
  }
}
