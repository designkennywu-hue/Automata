// Each location gets fittings in its own units. All three frames face -z.
// A stable address chooses a tenant even when the surrounding street is rerolled.
const black = [.036, .042, .046], copper = [.28, .146, .066], paper = [.56, .50, .39];
function address(f, x, y, z) {
  const [X, Z] = f.at(x, z);
  return (Math.imul(Math.round(X * 17), 103597) ^ Math.imul(Math.round(Z * 19), 193091) ^ Math.round(y * 41)) >>> 0;
}

// In the financial district the corner lights need dimension in the rain.
// A lit transom stays continuous above doors, stock, metal screens or blinds.
export function laneWindow(f, x, y, z, width, h, district, closed) {
  const id = address(f, x, y, z), k = id % 5, w = width - .45;
  if (w < 2.25 || h < 1.95) return;
  const side = id & 16 ? -1 : 1, trim = [black, copper, [.16, .15, .13], [.06, .114, .107]][(id >> 6) & 3];
  const part = (u, v, depth, W, H, D, col, near = 130) =>
    f('box', x + side * u, y + v, z - depth, W, H, D, 'plain', col, { seed: .28, near });
  if (closed) {
    part(0, .027, .047, w, .135, .16, black);
    part(0, .66, .052, .37, .065, .1, trim);
    return;
  }
  const door = Math.min(1.25, .37 * w), mullion = door - w / 2;
  part(mullion, .02, .04, .084, h, .134, trim, 210);
  part(0, h - .36, .044, w, .08, .135, trim, 210);
  part(mullion - door * .5, .034, .025, door - .06, .42, .09, trim, 210);
  part(mullion - .16, .89, .104, .054, .74, .094, trim);
  const W = w - door - .12, m = door / 2;
  if (k === 0 || district === 'works') {
    const n = k + 4;
    for (let j = 0; j < n; j++) part(m + (j / n - .5 + .5 / n) * W, h * .44, .032, W / n - .025, h * (.32 + (j % 3) * .05), .09, paper);
    part(m, .05, .068, W, .46, .19, trim);
  } else if (district === 'food' || k === 1) {
    part(m, .02, .098, W, .91, .285, black, 210);
    part(m, .93, .138, W + .05, .075, .35, copper);
    for (let j = 0; j < 3; j++) part(m + (j - 1) * .22, 1.006, .09, .13, .19 + .074 * (j % 2), .14, [paper, copper, trim][j]);
  } else {
    // The shelves occupy only the display half, leaving the door legible.
    const rows = k === 3 ? 3 : 2;
    part(m, .014, .048, W, .34, .16, trim, 210);
    for (let j = 0; j < rows; j++) {
      const top = j * .49 + .36;
      part(m, top, .069, W, .055, .192, trim);
      part(m + .18 * W * (j % 2 ? 1 : -1), top + .055, .062, W * [.3, .45, .18][j], [.184, .231, .30][j], .12, [trim, copper, black][j]);
    }
  }
}

// Canopy's planted neighbourhood. Shops alternate between deep display
// shelving, a living window, a stepped vitrine and a food counter.
export function marketWindow(f, x, y, z, w, h, on, skin, shelfX, goods, seed) {
  const id = address(f, x, y, z), k = id % 5, side = id & 128 ? 1 : -1;
  const width = w - .89, outlet = Math.min(1.21, width * .31), W = width - outlet;
  const trim = skin.t, glass = [.037, .072, .083];
  const panel = (u, v, depth, a, b, c, col, mat = 'plain', power = seed) =>
    f('box', x + side * u, y + v, z + depth, a, b, c, mat, col, { seed: power, near: 420 });
  if (!on || width < 2.4) {
    panel(0, .12, .89, width, h - 1.26, .1, skin.b, 'ribs');
    panel(0, .13, .78, width, .12, .14, trim);
    return;
  }
  const m = outlet / 2;
  panel(-W / 2, .06, .99, outlet, 2.43, .07, glass);
  panel(-W / 2 + outlet * .33, .84, .9, .05, .93, .13, trim);
  panel(m - W * .5, 0, .92, .13, h - .9, .24, skin.d);
  // Run the shelf plinth to the shop wall. The other displays keep their
  // original base. All front edges stay on the same line.
  const front = .385, back = k === 2 || k === 4 ? 1.8 : 1.615;
  panel(m, 0, (front + back) / 2, W, .26, back - front, skin.a, 'raw');
  panel(m, h - 1.12, .72, W, .12, .6, skin.d);
  panel(m, h - 1.16, .7, W * .8, .04, .24, [1, .87, .62], 'glow', 1.44);
  if (k === 0 || k === 3) {
    panel(m, .25, .82, W * .95, .53, .8, trim, 'mech');
    const n = Math.ceil(W / .92);
    for (let i = 0; i < n; i++) {
      const u = (i / n - .5 + .5 / n) * W, a = .66 + ((id + i * 3) % 7) * .15;
      f('gbush', x + side * (m + u), y + .61, z + .85, 1, a, 1, 'leaf', [.081, .151, .048], { turn: i * 1.3, seed, near: 520 });
    }
    f('gvine0', x + side * (m + W * .31), y + h - 2.24, z + .63, .82, 1.1, .58, 'leaf', [.071, .124, .035], { seed, near: 520 });
  } else if (k === 1) {
    panel(m, .26, .87, W, .64, .62, goods);
    panel(m, .90, .82, W, .08, .82, skin.c);
    panel(m - .28 * W, .98, .82, .46, .33, .29, skin.d);
    for (let j = 0; j < 3; j++) {
      panel(m + (j - .5) * .27, .98, .68, .15, .18 + j * .08, .17, [trim, skin.d, paper][j]);
      panel(m + (j - 1) * .26 * W, h - 1.74, .53, .045, .68, .045, skin.d);
      panel(m + (j - 1) * .26 * W, h - 1.82, .53, .22, .18, .21, [1, .54, .21], 'glow', 1.5);
    }
  } else {
    const sx = Math.max(-.046 * W, Math.min(.046 * W, shelfX - x));
    // Back the bottom tier between the open shelf (1.55) and the light
    // (1.66). Leave the upper two tiers backlit.
    panel(m, .26, 1.605, W, 2.4 * .36, .11, trim);
    f('fwares', x + side * m + sx, y + .26, z + 1.2, W * .87, 2.4, .7, 'plain', goods, { seed, near: 420 });
    if (k === 4) for (let j = 0; j < 4; j++) panel(m + (j - 1.5) * W / 4, .26, .61, .048, h - 1.38, .28, trim);
  }
}

// Under City. Pots nest on a stainless worktop and a service rail takes
// hanging utensils. Each type fits the existing counter rather than the aisle.
export function nightCounter(f, x, y, z, w, h, kind, c, deep) {
  if (w < 3 || h < 2.36) return;
  const [U, V] = f.uv(x, z);
  const id = (Math.round(U * 23 + V * 31 + y * 7) >>> 0), side = (id & 4) ? -1 : 1;
  const item = (u, v, depth, W, H, D, col, mat = 'plain', seed = .5, mesh = 'box') =>
    f(mesh, x + side * u, y + v, z + depth, W, H, D, mat, col, { seed, near: 150 });
  if (kind === 'food') {
    const k = 1 + id % 3, steel = [.285, .283, .258];
    item(0, .941, -.53, w * .73, .065, .88, steel);
    item(0, .46, -.906, w * .64, .068, .049, c, 'glow', .71);
    item(0, h - 1.04, .11, w * .61, .055, .074, steel);
    for (const q of [-1, 1]) item(w * q * .285, h - 1.04, .11, .034, 1.37, .038, steel);
    for (let j = 0; j < k; j++) {
      const m = (j - (k - 1) / 2) * .43, r = .23 + j * .04, H = .16 + (j % 2) * .12;
      item(m, 1.006, -.52, r, H, r, j % 2 ? steel : copper, 'plain', .4, 'cyl');
      item(m, 1.006 + H, -.52, r + .04, .034, r + .04, paper, 'plain', .35, 'cyl');
      item(m, 1.039 + H, -.52, .07, .04, .072, black);
      item(m, h - 1.40, .11, .026, .36, .024, steel);
      item(m, h - 1.49, .11, .096, .10, .044, steel);
    }
  } else if (kind === 'games') {
    const n = Math.max(1, Math.floor(w / 1.4));
    for (let j = 0; j < n; j++) {
      const u = (j + .5 - n / 2) * 1.3;
      item(u, 1.84, deep * .62 - .47, .96, .24, .21, black);
      item(u, 1.88, deep * .62 - .59, .72, .113, .036, c, 'glow', 1.8);
    }
  }
}
