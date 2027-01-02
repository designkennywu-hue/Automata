import { frontage } from './frontage.js';
import { roomMeshes } from './room-mesh.js';

const stone = [.285, .272, .25], dark = [.047, .052, .059];
const wood = [.21, .124, .072], leaf = [.065, .098, .048];
const white = [.48, .46, .42], brass = [.32, .205, .078];

// f.g samples the bent lot's surface. The inner landing meets the floor;
// divide the fall to the garden walk into equal, shallow risers.
export function stoop(f, u, y, v, w, lip = .76) {
  const { box } = frontage(f, u);
  const low = f.g(u, v - lip) + .035;
  const count = Math.min(9, Math.max(1, Math.ceil((y - low) / .175)));
  const z = v - lip - .3 * (count - 1);
  const base = f.g(u, z) + .035;
  const lift = Math.max(.01, (y - base) / count);
  for (let j = 0; j < count; j++) {
    const d = j === 0 ? lip : .3;
    const at = j === 0 ? v - lip / 2 : v - lip - .3 * (j - .5);
    const floor = Math.min(base, f.g(u, at), y - j * lift) - .22;
    box(u, floor, at, w, y - j * lift - floor, d, 'stone', stone, 420);
  }
  return z;
}

// An entrance on the projecting cross gable must land on its own face.
// For a wing, stay on the drive side where the raised walk is clear.
export function doorPosition(kind, px, d, w, e, shift) {
  if (kind === 'cross') return [px + shift * .32, -d / 2 - 1.3];
  if (kind === 'wing') return [px + e * (.16 * w + .26 * shift), -d / 2];
  if (kind === 'split') return [px - w * .045 + .48 * shift, -d / 2];
  return [px + shift, -d / 2];
}

export function porch(f, y, door, v, kind, px, w, d, h, e, covered) {
  const { box, pick, roll, district } = frontage(f);
  const traditional = district + roll() - .4 > 0, band = traditional ? pick([white, white, wood]) : pick([dark, wood]);
  const lip = covered ? 2.33 : .83;
  const walk = stoop(f, door, y + .035, v, 1.55, lip);
  for (const q of [-1, 1]) box(door + q * .6, y, v - .088, .115, 2.23, .20, 'plain', band);
  box(door, y + 2.12, v - .123, 1.40, .14, .29, 'plain', band);
  if (roll() < .8) {
    const side = door + e * .87;
    box(side, y + 1.69, v - .072, .22, .35, .18, 'plain', dark);
    box(side, y + 1.75, v - .15, .16, .23, .11, 'glow', [1, .67, .37], 175, .66);
  }
  if (!covered && roll() < (traditional ? .65 : .4)) {
    const width = kind === 'wing' ? 2.16 : 2.5 + roll();
    box(door, y + 2.36, v - .55, width, .13, 1.35, 'plain', band, 420);
    if (traditional) f('gable', door, y + 2.49, v - .42, 1.62, .57, width + .14, 'tile', dark, { turn: Math.PI / 2, near: 420, seed: roll() });
  } else if (covered) {
    const { middle, span } = covered;
    const side = door > middle ? -1 : 1;
    const end = middle + side * (span / 2 - .51);
    // Leave a full path at the foot of the steps on an offset porch.
    if (traditional || kind === 'terrace') {
      for (const dir of [-1, 1]) {
        const outer = middle + dir * (span / 2 - .14);
        const gap = Math.abs(outer - door) - .89;
        if (gap < .62) continue;
        const at = outer - dir * gap;
        box(at, y, v - 2.1, .11, .94, .11, 'plain', band);
        for (const h of [.18, .87])
          box(outer - dir * gap / 2, y + h, v - 2.1, gap, .076, .115, 'plain', band);
        if (gap > 1.24) box(outer - dir * gap / 2, y + .2, v - 2.1, .06, .68, .06, 'plain', band);
      }
    }
    if (Math.abs(end - door) > 1.05) {
      roomMeshes();
      const color = pick([wood, [.235, .065, .032], [.35, .32, .27], dark]);
      f('inPot', end, y + .02, v - 1.27, .48, .43, .48, 'plain', color, { seed: roll(), near: 175 });
      f('cyl', end, y + .42, v - 1.27, .38, .025, .38, 'plain', dark, { seed: roll(), near: 175 });
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4, l = .42 - .043 * k;
        const color = leaf.map(c => c * (.73 + roll() * .6));
        f('inFrond', end + Math.sin(a) * l / 2, y + .425, v - 1.27 + Math.cos(a) * l / 2,
          .16, .19 + .07 * k, l, 'leaf', color, { turn: a, seed: roll(), near: 175 });
      }
    }
  }
  // Rain goods, a low shadow under the eaves and glints on the gutter.
  const apex = kind === 'split' ? 5.6 : kind === 'cape' ? 2.9 : h;
  if (!['split', 'cross', 'terrace', 'garden'].includes(kind)) {
    const edge = -d / 2 - .46;
    box(px, y + apex - .23, edge, w + .78, .14, .26, 'plain', band, 420);
    const x = px + e * (w / 2 - .18);
    box(x, y + .02, -d / 2 - .08, .085, apex - .13, .12, 'plain', band);
    if (roll() < .62) box(x, y + apex - .24, -d / 2 - .25, .089, .1, .5, 'plain', band);
  }
  if (kind === 'cape') {
    for (const s of [-1, 1]) {
      const x = px + s * w * .26;
      box(x, y + 3.55, -d * .25 - 1.24, 1.18, 1.29, .09, 'plain', dark, 420);
      box(x, y + 3.49, -d * .25 - 1.28, 1.34, .08, .23, 'plain', white);
      box(x, y + 3.55, -d * .25 - 1.31, .061, 1.31, .07, 'plain', white);
    }
  }
  if (kind === 'cross' || (kind === 'long' && !traditional && roll() < .48)) {
    // Let horizontal cladding stop at the edge of a projecting bay.
    const span = kind === 'cross' ? .42 * w : w;
    box(px, y + (kind === 'cross' ? h + .13 : h - .34), v - .1, span, .16, .31, 'plain', band, 420);
  }
  return walk;
}

export function garden(f, x, back, door, walk, slab) {
  const { box, pick, roll, district } = frontage(f);
  const z = -back + 2.38;
  if (z >= walk) return;
  slab('walk', f, door - .59, door + .59, z, walk + .06, .185);
  const side = x > door ? 1 : -1, u = door + side * 1.12;
  if (roll() < .55) {
    const h = f.g(u, z + 1.45);
    const col = pick([wood, dark, [.25, .048, .029], [.08, .14, .10]]);
    box(u, h - .18, z + 1.45, .105, 1.23, .105, 'plain', col);
    box(u, h + 1.05, z + 1.45, .32, .25, .45, 'plain', col);
    box(u, h + 1.14, z + 1.22, .14, .04, .03, 'plain', brass);
  }
  if (roll() < (district > .16 ? .58 : .19)) {
    const reach = Math.min(Math.abs(door - x) - 2.67, 4.45);
    if (reach < .84) return;
    const v = z + 1.16;
    const c = door + side * (reach / 2 + .77), y = f.g(c, v);
    const col = pick([leaf, [.077, .088, .035], [.069, .103, .074]]);
    box(c, y - .18, v, reach, .48, .66, 'stone', stone);
    box(c, y + .27, v, reach - .13, .32 + roll() * .33, .58, 'leaf', col);
  }
}

// Two more residential sections on the same buildable envelope. In a
// newer neighbourhood the bedroom wing withdraws behind a roof terrace.
// On the hills a narrower, crosswise upper storey faces the valley.
export function upperStorey(f, x, y, w, d, h, e, wall, roof, mat, style) {
  const { pick, roll, box } = frontage(f);
  const plinth = .13, top = y + 2.98, double = h > 5;
  const side = roll() < .72 ? -e : e, width = w * (.47 + roll() * .29);
  const back = Math.min(d * .37, 1.55 + roll() * 2.14);
  const cx = x + side * (w - width) * .46, cz = back / 2;
  const color = pick([wall.map(v => v * .8), [.37, .31, .226], [.38, .379, .36]]);
  const c = pick([dark, wood, [.16, .169, .17]]);
  f('box', x, y, 0, w, 2.92, d, mat, wall);
  f('box', x, top - .1, 0, w + .9, .19, d + .86, 'stone', color);
  if (style === 'garden') {
    // Asymmetric half-gable with a low hipped roof on the garden side.
    const H = double ? 2.84 : 1.64;
    const canopy = Math.min(width, 6.7);
    box(cx, top + .075, cz, canopy, H, d - back, double ? 'plaster' : 'plain', color, '');
    f('gable', cx, top + H, cz, d - back + 1, canopy * .38, canopy + .8,
      'tile', roof, { turn: Math.PI / 2, seed: roll() });
    box(cx, top + H - .17, back - d / 2 - .33, canopy + .66, .17, .5, 'plain', c, 420);
    const flat = x - side * w * .36;
    f('frust', flat, top + .02, .05, w * .38, 1.24, d + .55, 'tile', roof, { seed: roll() });
    if (!double) {
      const front = back - d / 2;
      box(cx, top + .35, front - .08, canopy * .63, 1.04, .2, 'plain', dark, 420);
      for (const j of [-1, 1]) box(cx + j * canopy * .108, top + .35, front - .2, .074, 1.05, .09, 'plain', white);
    }
    return;
  }
  const z = -d / 2, H = double ? 2.85 : .87;
  box(cx, top + .08, cz, width, H, d - back, double ? 'plaster' : 'plain', color, '');
  box(cx, top + H, cz, width + .87, .22, d - back + .86, 'stone', c, '');
  if (!double) {
    box(cx, top + .15, z + back, width - .34, .63, .15, 'plain', dark, 420);
    for (let i = -1; i <= 1; i++) box(cx + i * width * .26, top + .14, z + back - .09, .078, .67, .09, 'plain', white);
  } else {
    const edge = z - .18;
    box(x, top + .09, edge, w + .48, .43, .19, 'stone', stone, 420);
    box(x, top + 1.05, edge, w + .5, .08, .1, 'plain', c, 420);
    for (let i = 0; i <= 5; i++) box(x + (i / 5 - .5) * (w + .35), top + .52, edge, .07, .58, .08, 'plain', c);
    for (const q of [-1, 1]) box(x + q * (w / 2 + .14), top + .09, 0, .2, 1.02, d + .47, 'plain', color, 420);
    box(x, top + .09, d / 2 + .11, w + .34, 1.02, .24, 'plain', color, 420);
  }
  // A slatted screen turns the corner, fixed to the fascia above it.
  const u = x + side * (w * .5 - .46);
  for (let j = -2; j <= 2; j++) box(u + .22 * j, y, z - .19, .085, 2.91, .32, 'plain', c);
  box(u, y, z - .17, 1.18, plinth, .55, 'stone', stone);
}
