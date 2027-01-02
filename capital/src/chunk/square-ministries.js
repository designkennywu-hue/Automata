// Behind the colossal colonnade is a much smaller public world. All
// straight lines on these two streets are registered to the ministries' 24 m bays.
const graphite = [.046, .05, .052], brass = [.285, .168, .084], ash = [.215, .224, .224];
const jade = [.105, .164, .153], milk = [.446, .459, .445], ember = [1, .595, .283];
export function ministries({ put, light }) {
  for (const side of [-1, 1]) {
    const block = (x, y, z, w, h, d, m, c, seed = .54, mesh = 'box', detail = false) =>
      put(mesh, side * x, y, z, w, h, d, m, c, { seed, detail });
    // One access lane, two rows of drains and a continuous stone walk.
    block(461, -.1, 47, 22, .126, 864, 'road', [11, 2, 8]);
    for (const q of [-1, 1]) {
      block(461 + q * 11.65, -.12, 47, 1.3, .24, 864, 'stone', ash);
      block(461 + q * 10.6, 0, 47, .24, .034, 864, 'ribs', graphite);
    }
    for (let i = 0; i < 6; i++) {
      const z = -320 + i * 146, h = 96 + (i % 2) * 34;
      const age = (i + (side < 0 ? 2 : 0)) % 4, rim = [jade, brass, ash, graphite][age];
      const entry = [-36, 12, 36, -12][age], outer = [503, 508, 496, 511][age];
      const slab = (x, y, u, w, H, d, mat, c, seed, mesh, detail) => block(x, y, z + u, w, H, d, mat, c, seed, mesh, detail);
      slab(499, -.2, 0, 52, .33, 121, 'paving', [.245, .248, .243], .19 + i * .061);
      // A different section behind each avenue. The building line itself is
      // continuous and the gaps between blocks stay open to through traffic.
      const top = h - 10;
      if (age === 0 || age === 3) {
        for (let j = 0; j < 3 + age; j++) {
          const y = 21 + j * (top - 22) / (3 + age), u = j % 2 ? 13 : -5;
          slab(520, y, u, 11, 4, 88, 'slots', graphite);
          slab(519, y + 4, u, 13, .88, 90, 'raw', milk);
        }
      } else {
        for (let j = -2; j <= 2; j++) {
          const u = 24 * j, cap = age === 1 ? top - Math.abs(j) * 12 : top - (j + 2) * 8;
          slab(515, 7, u, 14, cap, 6, 'ribs', age === 1 ? ash : milk);
          slab(508, 18, u, .83, cap - 19, 1.34, 'plain', rim);
          slab(507.55, 20, u, .14, cap - 26, .26, 'glow', ember, .4 + i * .075);
        }
      }
      const length = [114, 83, 110, 92][age], offset = age % 2 ? Math.sign(entry) * 11 : 0;
      const depth = 525 - outer;
      slab(525 - depth / 2, 6.9, offset, depth + 1, 1.12, length, 'stone', ash);
      slab(outer - .55, 7.83, offset, .7, .36, length + .4, 'ribs', rim);
      slab(outer, 6.76, offset, .17, .19, length - .36, 'glow', ember, .62);
      const n = Math.ceil(length / (age % 2 ? 10 : 14));
      for (let j = 0; j <= n; j++) {
        const u = offset + (j / n - .5) * (length - 2);
        slab(outer + .92, .12, u, 1.3, 6.8, .94, 'stone', milk);
        slab(outer + .92, .1, u, 1.72, .68, 1.36, 'raw', graphite);
        slab(outer + .92, 6.42, u, 1.98, .5, 1.58, 'raw', rim);
        slab(525 - depth / 2, 6.42, u, depth - 1, .48, .38, 'ribs', rim);
      }
      for (let j = 0; j < 4; j++) {
        const u = -36 + j * 24, main = u === entry;
        slab(524.82, .13, u, .46, 6.4, 17, 'plain', graphite);
        slab(524.37, .56, u, .49, 4.61, 15.1, main ? 'glow' : 'ribbon', main ? ember : jade, main ? .32 : .46);
        for (let k = -3; k <= 3; k++) {
          if (main && !k) continue;
          slab(524.06, .12, u + k * 2.5, .25, 5.92, .11, 'plain', rim);
        }
        if (main) {
          slab(523.58, .13, u, 1.86, 3.77, 5, 'ribs', rim);
          for (const q of [-1, 1]) {
            slab(522.64, .16, u + q * .969, .22, 3.25, 1.9, 'plain', graphite);
            slab(522.46, 1.04, u + q * .21, .2, 1.48, .076, 'plain', brass, .5, 'box', true);
          }
          slab(522.25, 3.54, u, 2.34, .2, 5.95, 'raw', ash);
          slab(521.27, 3.48, u, .16, .06, 4.1, 'glow', ember, 2.1);
          light(side * 519.5, 4.14, z + u, 18, ember, 68, { soft: 6 });
        } else if ((i + j + age) % 3) {
          // Set the stone legs back inside each timber seat.
          for (const q of [-1, 1]) slab(outer + 4, .13, u + q * 1.25, .56, .39, .34, 'stone', ash, .4, 'box', true);
          for (let k = 0; k < 4; k++) slab(outer + 3.76 + k * .16, .51, u, .139, .081, 3.6, 'plain', brass, .4, 'box', true);
        }
      }
      for (let k = 0; k < 6; k++) slab(461, .028, -58 + k * 22, .18, .019, 9, 'plain', milk);
      // Bronze inlays catch the low sun and point to the public entrance.
      for (const q of [-1, 1]) slab(497.5, .131, entry + q * 2.8, 47, .018, .11, 'plain', brass);
      for (let k = -4; k <= 4; k++) if (Math.abs(entry - k * 12) > 6)
        if (side === 1 && i === 4 && k === -1) {
          // Leave a clear axis between the public door and the kerb.
          for (const sign of [-1,1]) slab(476,.13,k*12+sign*2.84,.478,.951,.478,'raw',ash,.38,'cyl');
        } else slab(476, .13, k * 12, .52, .93, .52, 'raw', ash, .38, 'cyl');
    }
  }
}
