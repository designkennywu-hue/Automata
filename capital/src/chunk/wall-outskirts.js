// The scattered works in front of the Garrison. Keep the footprints on
// the 83 by 57 m blocks in the ground texture, and leave the street clear.
import { CX, WZ } from './flat.js';
const beton = [[.19, .185, .175], [.15, .152, .15], [.23, .222, .205], [.12, .124, .128]];
const steel = [.084, .092, .098], oxide = [.24, .112, .044], glass = [.029, .041, .048];
const finishes = ['slab', 'raw', 'armor'];
export function outskirts({ K, F }) {
  const { rnd, pick } = K, A = 83, B = 57;
  // Use the building's own seed to subdivide its volume. Material and
  // occupancy sampling in the rest of the lower city stays independent.
  const works = (x, z, w, h, d, mat, col, facing = 1) => {
    const seed = rnd(), k = Math.floor(seed * 21), hand = k % 2 ? 1 : -1;
    const shape = k % 7, half = w / 2, edge = d / 2;
    const part = (u, y, v, width, height, depth, m = mat, c = col, near = '', mesh = 'box') =>
      F(mesh, x + hand * u, y, z + facing * v, width, height, depth, m, c, { seed, near });
    const metal = shape < 2 ? oxide : steel, tone = col.map(v => v * .72);
    if (h > 48) {
      // Split shafts rising out of a heavy podium. The existing crown
      // remains seated on both wings.
      const plinth = h * (.18 + seed * .21), wing = h * (.65 + seed * .26);
      part(0, 0, 0, w, plinth, d);
      part(-w * .157, plinth, -.04 * d, w * .686, h - plinth, d * .92);
      part(.343 * w, plinth, -.16 * d, .314 * w, wing - plinth, .66 * d, 'armor', tone);
      part(.082 * w, plinth, edge - .054 * d, .154 * w, h - plinth, .109 * d, 'mech', metal);
      part(.082 * w, h * .61, edge, w * .168, .42, .27, 'glow', [1, .42, .14], 1700);
      return;
    }
    if (w >= 50) {
      // Multi-bay transfer hall. Set the doors into real shadows between
      // reinforced masonry piers. The clerestory steps down at one end.
      const rise = 5.2 + seed * 2.36, length = w * (.48 + .43 * seed);
      part(0, 0, -2, w, rise, d - 4, 'armor', tone);
      part(0, rise, 0, w, h - rise, d);
      part(0, rise - .62, edge - 1.9, w, .62, 4.28, 'mech', metal);
      const n = 4 + k % 3, span = (w - 2) / n;
      for (let j = 0; j <= n; j++) {
        const u = -half + 1 + span * j;
        part(u, 0, edge - 2, 1.13, rise, 4, 'raw', col, 1700);
        if (j === n) break;
        part(u + span / 2, .22, edge - 4, span * .77, rise - 1.1, .3, 'mech', glass, 800);
        if ((j + k) % 3 === 1) part(u + span / 2, rise - .71, edge - 1.1, span * .49, .12, .19, 'glow', [1, .56, .24], 800);
      }
      part((length - w) / 2 + 1, h, -edge + 5, length, 1.76, 7, 'mech', tone);
      part((length - w) / 2 + 1, h + 1.68, -edge + 5, length + .4, .33, 7.66, 'raw', metal);
      return;
    }
    if (d >= 35) {
      // Long repair sheds with alternating raised roof lights or a canopy
      // sheltering a loading platform on the street side.
      const cut = shape < 3 ? 0 : 3.2;
      part(0, 0, -cut / 2, w, h, d - cut);
      part(0, 0, edge - cut, w * .57, h * .68, .36, 'mech', steel, 800);
      if (cut) {
        part(0, h * .74, edge - cut / 2, w * .96, .38, cut + .23, 'armor', metal);
        part(0, -.1, edge - cut / 2, w * .77, .51, cut + .08, 'raw', tone, 800);
      } else {
        part(w * .21, h - .15, -2.4, w * .49, 1.63, d * .73, 'armor', tone);
        part(w * .21, h + 1.46, -2.4, w * .53, .28, d * .76, 'raw', metal);
      }
      return;
    }
    // Machinery yards and worker housing on the small irregular parcels.
    if (shape === 0 || h < 8) {
      part(0, 0, 0, w, h, d);
    } else if (shape <= 2) {
      const span = w * (.57 + seed * .20);
      part((span - w) / 2, 0, 0, span, h, d);
      part(span / 2, 0, -d * .095, w - span, .58 * h, d * .81, 'armor', tone);
      part((span - w) / 2, h * .66, edge, .9 * span, .46, .44, 'plain', steel, 1700);
    } else if (shape === 3) {
      const r = Math.min(w * .48, d * .46);
      part(0, 0, 0, w, 3.6, d, 'raw');
      for (const s of [-1, 1]) {
        const y = h * (s === hand ? 1 : .82);
        part(s * w * .248, 3.6, 0, r, y - 3.6, r, 'mech', tone, '', 'cyl');
        part(s * w * .248, y - 1.44, 0, r + .22, .44, r + .22, 'armor', oxide, 1700, 'cyl');
      }
    } else {
      const plinth = h * (.32 + .15 * seed);
      part(0, 0, 0, w, plinth, d, 'armor', tone);
      part(w * .07, plinth, -d * .09, w * .86, h - plinth, .82 * d);
      if (shape === 6) part(-w * .38, plinth, .14 * d, w * .24, (h - plinth) * .81, d * .32, 'mech', steel);
    }
    const door = shape === 1 || shape === 2 ? -.2 : (seed - .5) * .47;
    part(door * w, 0, edge, w * .35, Math.min(3.4, h * .32), .21, 'mech', glass, 800);
  };
  for (let i = Math.ceil((CX - 2300) / A); i * A < CX + 2300; i++) {
    for (let j = Math.ceil((WZ + 70) / B); j * B < WZ + 2300; j++) {
      const u = i * A + A / 2 - CX, v = j * B + B / 2 - WZ;
      const off = Math.max(Math.abs(u) - 1075, v - 1285);
      if (off < 0 || rnd() < .12 + off / 2600) continue;
      const c = pick(beton), tall = rnd() < .035, side = (i + j) % 2 ? 1 : -1;
      if (tall) {
        const h = rnd(60, 170);
        works(u + 5, v + 5, rnd(20, 32), h, rnd(18, 28), 'slab', c, side);
        F('box', u + 5, h - 1, v + 5, 12, 9, 11, 'raw', c);
      }
      const kind = rnd();
      if (kind < .25) {
        for (let k = 0; k < 4; k++) works(u - 22 + k * 18, v + 5, 13, rnd(6, 10), 40, 'raw', c, side);
      } else if (kind < .5) {
        const h = rnd(9, 24);
        works(u + 5, v + 5, 60, h, 40, 'slab', c, side);
        F('box', u + rnd(-8, 14), h, v + 5, 22, 5, 16, 'raw', c.map(e => e * .7));
      } else {
        for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) if (rnd() < .85) {
          const w = rnd(13, 20), h = rnd(5, 26), d = rnd(12, 19), mat = pick(finishes), k = rnd(.75, 1.15);
          works(u - 18 + a * 23, v - 6 + b * 22, w, h, d, mat, c.map(e => e * k), b ? 1 : -1);
        }
      }
    }
  }
}
