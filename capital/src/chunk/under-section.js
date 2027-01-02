// Shophouse and cliff tower volumes. Keep signs, shutters and footbridges
// exactly on the surveyed street and roof planes. Open service courts on
// the back or cut a recess into the side opposite the lift core.
const ink = [.045, .043, .055], iron = [.092, .094, .104];
export function section(f, y, w, h, d, mat, wall, seed, glow) {
  const variant = Math.floor(seed * 15), kind = variant % 5, side = variant % 2 ? 1 : -1;
  const part = (x, bottom, z, width, height, depth, skin = mat, color = wall, near = 4200, mesh = 'box', power = seed) => {
    f(mesh, x * side, y + bottom, z, width, height, depth, skin, color, { near, seed: power });
  };
  if (h < 7.2 || w < 4.6 || d < 5 || kind === 0) {
    part(0, 0, 0, w, h, d);
    return;
  }
  const base = Math.min(h * .43, Math.max(3.5, h * (.19 + .19 * seed)));
  const crown = Math.min(h * .18, .84), mid = h - base - crown;
  const front = Math.min(d * .42, 1.26 + seed * 2.2);
  const back = d - front, z = front / 2;
  const panel = wall.map((n, j) => n * [.74, .81, .88][j]);
  part(0, 0, 0, w, base, d);
  part(0, base, -back / 2, w, mid, front);
  part(0, h - crown, 0, w, crown, d, 'raw', panel);
  if (kind === 1) {
    // Asymmetric stair-step profile beneath a sheet metal roof.
    const cuts = 2 + variant % 3;
    for (let j = 0; j < cuts; j++) {
      const inset = (.14 + .39 * j / cuts) * w;
      part(-inset / 2, base + j * mid / cuts, z, w - inset, mid / cuts, back, j % 2 ? 'mech' : mat, j % 2 ? panel : wall);
    }
    part(w * .425, base, d * .405, .32, mid, .4, 'raw', iron, 4200);
  } else if (kind === 2) {
    // Two cores, a covered breezeway between them, and bridges near the top.
    part(-.245 * w, base, z, .51 * w, mid, back);
    part(.36 * w, base, z, .28 * w, mid, back, 'mech', panel);
    const n = Math.max(1, Math.floor(mid / 12));
    for (let i = 0; i < n; i++) {
      const v = base + (i + .32) * mid / n;
      part(.113 * w, v, d * .32, .25 * w, .28, d * .24, 'raw', iron, 1700);
      part(.113 * w, v + .28, d * .418, .25 * w, .72, .11, 'plain', ink, 700);
      part(.113 * w, v + .87, d * .426, .25 * w, .058, .064, 'glow', glow, 700, 'box', 1.33);
    }
  } else if (kind === 3) {
    // Circular lift capsule in an exposed recess.
    const r = Math.min(.33 * w, back * .8);
    part(-r / 2, base, z, w - r, mid, back, mat, panel);
    part((w - r) / 2 - .05, base, z, r, mid, r, 'armor', wall, 4200, 'cyl');
    part((w - r) / 2 - .05, base + mid * .63, z, r + .13, .75, r + .13, 'plain', iron, 1700, 'cyl');
    part((w - r) / 2 - .05, base + mid * .63, z, r + .15, .07, r + .15, 'glow', glow, 900, 'cyl', 1.6);
  } else {
    // Cantilever upper floors over an open-sided transfer level.
    const gap = Math.min(5.9, mid * .4);
    part(-.16 * w, base, z, .68 * w, gap, back, 'mech', panel);
    part(.37 * w, base, d * .36, .45, gap, .42, 'raw', iron);
    part(0, base + gap, z, w, mid - gap, back);
    part(0, base + gap - .012, z, w + .13, .352, back + .1, 'raw', ink, 1700);
    part(.37 * w, base + gap - .14, d * .39, .24 * w, .12, .16, 'glow', glow, 700, 'box', 1.67);
  }
  if (w > 8 && h > 12) {
    // A glazed corner stair with offset landings faces the street.
    const a = w * (.25 + seed * .11), R = Math.min(4.5, .22 * w), start = h * .29;
    part(a, start, -d / 2, R, h * .67, 1.24, 'mech', panel);
    part(a, start, -d / 2 - .63, R * .66, h * .67, .12, 'plain', ink, 1500);
    for (let i = 0; i < 3; i++) {
      const bottom = start + i * h * .21;
      part(a + (i % 2 - .5) * R * .26, bottom, -d / 2 - .71, .12, h * .137, .1, 'glow', glow, 900, 'box', 1.34);
    }
  }
}
