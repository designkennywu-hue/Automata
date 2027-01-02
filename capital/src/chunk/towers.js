import { cityPodium, cityCrown } from './tower-fronts.js';
// Buildings for a dense city. Each fits a plot len x D with its front towards -z, wall to wall with its neighbours.
export function towers(K, Q) {
  const { rnd, pick } = K, PI = Math.PI, ink = [.05, .054, .06], steel = [.36, .37, .375], cap = [.235, .23, .22], sh = (c, k) => c.map(v => v * k), jit = (c, a = .1) => { const v = rnd(1 - a, 1 + a), w = rnd(-a, a) * .25; return [c[0] * (v + w), c[1] * v, c[2] * (v - w)]; };
  const TILE = [[.43, .41, .37], [.47, .455, .425], [.37, .30, .265], [.31, .335, .33], [.44, .385, .31], [.26, .27, .285], [.40, .31, .27], [.36, .38, .35], [.33, .32, .30], [.45, .42, .35]], GLASS = [[.20, .25, .28], [.13, .16, .18], [.24, .30, .30], [.30, .31, .31], [.16, .20, .25]], SHEET = [[.10, .17, .15], [.08, .13, .19], [.22, .09, .06], [.25, .255, .25], [.19, .17, .14]], SIGN = [[.34, .045, .035], [.03, .16, .17], [.40, .27, .05], [.42, .41, .38], [.04, .07, .19], [.05, .055, .06], [.38, .15, .04], [.05, .18, .09]];
  // what collects on a roof: a sheet-metal hut, water tanks, cooling boxes, a mast
  function roof(f, y, len, D, n) {
    if(K.roofscape?.(f,y,len,D,n)){
      // Preserve the authored parcel stream when replacing the original kit.
      if(!K.restorePlan || f.district)return;
      const at=f.at;
      f=Object.assign((mesh,x,b,z,w,h,d,mat,col,o)=>{if(o?.seed==null)rnd()},{at});
    }
    f('box', 0, y, 0, len, .9, D, 'stone', cap);
    const w = Math.max(2.2, len * rnd(.3, .5)), x = rnd(-.5, .5) * (len - w - .4);
    const z = D * rnd(.02, .24), h = rnd(2.5, 3.6), d = D * rnd(.28, .42);
    const mat = rnd() < .45 ? 'ribs' : 'plaster', col = rnd() < .45 ? jit(pick(SHEET)) : jit(pick(TILE));
    if (K.cityRoof) K.cityRoof(f, y, len, D, n, x, z, w, h, d, mat, col);
    else f('box', x, y + .4, z, w, h, d, mat, col);
    if (rnd() < .6) {
      const k = 1 + Math.floor(rnd(3)), u = rnd(-.25, .25) * len;
      for (let i = 0; i < k; i++) {
        const pitch = Math.min(1.7, (len - .34) / k), edge = Math.max(0, (len - k * pitch - .3) / 2);
        const v = K.cityRoof ? Math.max(-edge, Math.min(edge, u)) + (i - (k - 1) / 2) * pitch : u + i * 1.7 - k * .8;
        const diameter = K.cityRoof ? Math.min(1.4, pitch - .1, D * .36) : 1.4;
        f('cyl', v, y + .9, -D * .28, diameter, rnd(1.7, 2.3), diameter, 'plain', steel);
      }
    }
    for (let i = 0; i < 3; i++) if (rnd() < .55) f('box', rnd(-.4, .4) * len, y + .9, rnd(-.4, -.05) * D, 1.5, 1.1, 1, 'plain', sh(steel, .8));
    if (n > 7 && rnd() < .3) f('box', rnd(-.3, .3) * len, y + .8, 0, .2, rnd(5, 11), .2, 'plain', ink);
  }
  // the walkway under the building, with lit shops behind it
  function arcade(f, y, len, D) {
    const h = 4.2, m = Math.max(1, Math.round(len / 5.2));
    const unit = K.storefront?.(f, y, len, D, true);
    const wall = unit?.rear ?? -D / 2 + 3.2;
    f('box', 0, y, (D / 2 + wall) / 2, len, h, D / 2 - wall, 'plain', ink);
    for (let i = 0; i <= m; i++) f('box', (i / m - .5) * (len - .7), y, -D / 2 + .4, .65, h, .75, 'stone', cap);
    for (let i = 0; i < m; i++) {
      const w = len / m, tint = pick([[1, .78, .52], [1, .86, .68], [.86, .93, 1]]);
      const seed = rnd() < .85 ? rnd(.5, 1.5) : .02;
      f('box', (i + .5) * w - len / 2, y + (unit ? 2.72 : .5), wall - .08, w - .8, unit ? .63 : 2.7, .1, 'glow', tint, { seed });
    }
    return h;
  }
  function shop(f, y, len, D) {
    const h = 3.3, unit = K.storefront?.(f, y, len, D, false);
    const wall = unit?.rear ?? -D / 2 + .6;
    f('box', 0, y, (D / 2 + wall) / 2, len, h, D / 2 - wall, 'plain', ink);
    f('box', 0, y + (unit ? 2.65 : .3), wall - .05, len - .7, unit ? .36 : 2.3, .1, 'glow', pick([[1, .76, .5], [1, .86, .66]]), { seed: rnd() < .7 ? rnd(.3, 1.1) : .02 });
    f('box', 0, y + 2.75, -D / 2 - .15, len - .3, .55, 1.3, 'plain', jit(pick(rnd() < .5 ? SHEET : SIGN), .2));
    return h;
  }
  // signs: a blade standing out from the wall, and a board across it
  function blade(f, y, x, D, h) { const c = pick(SIGN), z = -D / 2 - .85; f('box', x, y, z, .3, h, 1.25, 'plain', c); f('box', x, y + .1, z - .66, .34, h - .2, .06, 'glow', c[0] > .3 && c[2] < .1 ? [1, .42, .2] : [.9, .93, 1], { seed: rnd(.15, .8) }); for (let i = 1; i * 1.35 < h - .6; i++) f('box', x, y + i * 1.35 - .5, z, .36, .7, .75, 'plain', c[0] > .4 ? ink : [.55, .54, .5]); }
  function board(f, y, len, D, h) { const c = pick(SIGN), t = K.kit && len > 7 ? pick(K.kit.WORDS) : null; f('box', 0, y, -D / 2 - .3, len * .92, h, .4, 'plain', c); if (t) { const k = Math.min(h * .62, len * .8 / (t.length * 6) * 7); K.kit.word(f, 0, y + (h - k) / 2, -D / 2 - .54, k, t, c[0] > .3 ? [.05, .05, .05] : [.62, .60, .54], rnd() < .5 ? .5 : 0); } }
  const LOW = { // behind the big roads
    walkup(f, y, len, D, n) {
      const g = shop(f, y, len, D), c = jit(pick(TILE)), h = g + (n - 1) * 3.1, m = Math.max(1, Math.round(len / 5));
      const profile = K.apartments?.(f, y + g, len, D, n - 1, c);
      if (!profile) f('box', 0, y + g, 0, len, h - g, D, 'plaster', c);
      for (let k = 1; k < n; k++) for (let i = 0; i < m; i++) {
        const x = (i + .5) * len / m - len / 2, Y = y + g + (k - 1) * 3.1;
        const edge = -D / 2 + (profile?.retreat[k - 1] || 0);
        const r = rnd();
        if (r < .5) {
          f('box', x, Y, edge - .55, len / m - .9, 1.05, 1.1, 'plaster', sh(c, rnd(.75, 1.1)));
          if (rnd() < .5) f('box', x, Y + 2.5, edge - .6, len / m - .7, .12, 1.4, 'plain', pick(SHEET));
        } else if (r < .75) f('box', x, Y + .7, edge - .35, len / m - 1.6, 1.7, .7, 'slots', steel);
        if (rnd() < .5) f('box', x + len / m * .38, Y + .4, edge - .3, .8, .6, .5, 'plain', [.42, .42, .40]);
      }
      roof(profile?.top || f, y + h, len, profile?.depth || D, n);
      return h;
    },
    pencil(f, y, len, D, n) { const g = shop(f, y, len, D), c = jit(pick(TILE)), h = g + (n - 1) * 3.2; f('box', 0, y + g, 0, len, h - g, D, 'plaster', c); f('box', 0, y + g, -D / 2 - .06, len * .72, h - g - .6, .2, 'ribbon', jit(pick(GLASS))); if (rnd() < .7) blade(f, y + g + .5, len / 2 - .4, D, (h - g) * rnd(.45, .85)); roof(f, y + h, len, D, n); return h; },
    house(f, y, len, D, n) { if(f.district)K.doorstep?.(f,y,len,D,n); const h = Math.min(n, 3) * 2.9, c = jit(pick(TILE)); f('box', 0, y, .5, len - .5, h, D - 1, 'plaster', c); if (rnd() < .5) f('gable', 0, y + h, .5, len, 2.2, D - .4, 'tile', jit([.09, .095, .105], .2)); else f('box', 0, y + h, .5, len - .3, .7, D - .8, 'stone', cap); f('box', 0, y + 2.9, -D / 2 + .3, len * .7, .9, 1, 'plaster', sh(c, .8)); return h; },
    lofts(f, y, len, D, n) { const h = n * 3.5, c = jit(pick(SHEET.slice(3)), .15); f('box', 0, y, 0, len, h, D, rnd() < .5 ? 'brick' : 'ribs', c); f('box', 0, y + .2, -D / 2 - .08, len * .6, 3, .2, 'ribs', jit(pick(SHEET))); f('box', 0, y + 4, -D / 2 - .1, len * .84, h - 5, .24, 'ribbon', jit(pick(GLASS))); roof(f, y + h, len, D, n); return h; },
    stairs(f, y, len, D, n) { const g = shop(f, y, len, D), c = jit(pick(TILE)), h = g + (n - 1) * 3.2; f('box', 0, y + g, .6, len, h - g, D - 1.2, 'plaster', c); const e = pick([-1, 1]), w = 2.6; for (let k = 0; k < n; k++) f('box', e * (len / 2 - w / 2), y + g + k * 3.2 - (k === 0 && K.storefront ? .16 : 1.6), -D / 2 + .2, w, .16, 1.7, 'plain', steel); f('box', e * (len / 2 - .1), y + g, -D / 2 + .1, .12, h - g + 1, 1.8, 'plain', steel); f('box', e * (len / 2 - w), y + g, -D / 2 + .1, .12, h - g + 1, 1.8, 'plain', steel); roof(f, y + h, len, D, n); return h; } };
  const step = (f, y, len, D, from, to, fh, mat, c) => { // light for the street: upper floors lean back in steps
    const k = 2 + Math.floor(rnd(2)); let Y = y + from * fh; for (let i = 0; i < k; i++) { const a = Math.round((to - from) / k) * fh, back = D * .13 * (i + 1); f('box', 0, Y, back / 2, len, a, D - back, mat, c); f('box', 0, Y + a - .1, back / 2, len + .1, .5, D - back + .2, 'stone', cap); Y += a; } return Y - y; };
  const HIGH = { // facing the wide roads
    zakkyo(f, y, len, D, n) { const g = arcade(f, y, len, D), fh = 3.4, c = jit(pick(TILE)), h = g + (n - 1) * fh; f('box', 0, y + g, 0, len, h - g, D, 'ribbon', c); const m = rnd() < .6; if (m) for (let k = 1; k < n - 1; k++) if (rnd() < .5) f('box', -len * .08, y + g + k * fh - .5, -D / 2 - .16, len * rnd(.5, .8), .9, .3, 'plain', pick(SIGN)); blade(f, y + g + 1, (rnd() < .5 ? -1 : 1) * (len / 2 - .5), D, (h - g) * rnd(.5, .9)); if (rnd() < .5) board(f, y + h + .9, len, D, rnd(2.6, 4.6)); roof(f, y + h, len, D, n); return h; },
    office(f, y, len, D, n) { const g = arcade(f, y, len, D), fh = 3.7, c = jit(pick(GLASS), .15), k = Math.floor(n * rnd(.62, .8)); f('box', 0, y + g, 0, len, k * fh, D, 'office', sh(c, 1.35)); const m = Math.max(2, Math.round(len / rnd(2.6, 5))); if (rnd() < .6) for (let i = 0; i <= m; i++) f('box', (i / m - .5) * (len - .3), y + g, -D / 2 - .25, .3, k * fh, .6, 'plain', sh(steel, rnd(.8, 1))); const h = g + step(f, y + g, len, D, k, n, fh, 'office', sh(c, 1.35)); roof(f, y + h, len, D * .6, n); return h; },
    flats(f, y, len, D, n) {
      const g = arcade(f, y, len, D), fh = 3.1, c = jit(pick(TILE.slice(0, 5))), h = g + (n - 1) * fh, m = Math.max(1, Math.round(len / 8));
      const profile = K.apartments?.(f, y + g, len, D, n - 1, c, true);
      if (!profile) f('box', 0, y + g, .5, len, h - g, D - 1, 'plaster', c);
      const height = profile ? profile.first * fh : h - g;
      for (let i = 0; i < m; i++) {
        const x = (i + .5) * len / m - len / 2;
        f('box', x, y + g, -D / 2 + .2, len / m * .52, height - 1, 1.5, 'slots', sh(c, 1.08));
        f('box', x - len / m * .33, y + g, -D / 2 + .3, .5, height + 1.2, 1.5, 'plaster', sh(c, .85));
      }
      if (rnd() < .3) board(f, y + g, len, D, 1.6);
      roof(profile?.top || f, y + h, len, profile?.depth || D, n);
      return h;
    },
    fins(f, y, len, D, n) { const g = arcade(f, y, len, D), fh = 3.6, c = jit(pick(TILE.slice(0, 2))), h = g + (n - 1) * fh; f('box', 0, y + g, .3, len, h - g, D - .6, 'slots', ink); const m = Math.max(3, Math.round(len / 1.9)); for (let i = 0; i <= m; i++) f('box', (i / m - .5) * (len - .4), y + g, -D / 2 + .1, .45, h - g + .6, .9, 'plain', c); f('box', 0, y + h, 0, len, 1.6, D, 'stone', c); roof(f, y + h + 1.4, len, D * .9, n); return h; },
    blank(f, y, len, D, n) { const g = arcade(f, y, len, D), h = g + (n - 1) * 3.3, c = jit(pick([[.40, .395, .38], [.30, .30, .295], [.35, .30, .27]])); f('box', 0, y + g, 0, len, h - g, D, 'raw', c); board(f, y + h * .5, len, D, Math.min(h * .34, 11)); blade(f, y + g + 1, len / 2 - .4, D, h * .36); roof(f, y + h, len, D, n); return h; } };
  // a round corner store where two wide roads meet: bands of glass, a dark crown and one great screen
  function corner(f, y, len, D, n, e) { const d = Math.min(len, D) * .98, h = 5 + n * 4, x = e * (len / 2 - d / 2), z = -D / 2 + d / 2, c = jit(pick(TILE.slice(0, 2))); f('box', -e * d * .24, y, 0, len - d * .5, h * .94, D, 'ribs', c); f('box', 0, y, D * .22, len, h * .94, D * .54, 'ribs', c); f('cyl', x, y, z, d - 1, 5, d - 1, 'plain', ink); f('cyl', x, y + .5, z, d - .8, 3, d - .8, 'glow', [1, .85, .64], { seed: 1.1 }); f('cyl', x, y + 5, z, d, h * .30, d, 'ribbon', jit(pick(GLASS))); f('cyl', x, y + 5 + h * .30, z, d + .3, h * .20, d + .3, 'plain', ink); f('cyl', x, y + 5.4 + h * .32, z, d + .5, h * .12, d + .5, 'glow', pick([[.55, .75, 1], [1, .55, .38], [.7, .95, .9]]), { seed: .45 }); f('cyl', x, y + 5 + h * .50, z, d, h * .44, d, 'ribs', c); f('cyl', x, y + h * .94 + 5, z, d + .5, 5, d + .5, 'plain', ink); roof(f, y + h * .94, len * .7, D * .5, n); return h + 10; }
  // towers: a whole plot each. A deck of cards, so one kind does not come back until all have been used.
  const TOWER = {
    slab(f, y, L, W, H) { const c = jit(pick(GLASS), .15), d = W * .56; f('box', 0, y, 0, L * .82, H, d, 'office', sh(c, 1.4)); for (const q of [-1, 1]) { f('box', q * L * .42, y, 0, 1.6, H + 5, d + 1.4, 'stone', sh(cap, 1.2)); f('box', q * (L * .42 + .75), y + 3, 0, .4, H - 6, d * .34, 'slots', ink); } f('box', 0, y + H * .52, 0, L * .83, 3.4, d + .4, 'plain', ink); f('box', 0, y + H, 0, L * .7, 5, d * .6, 'ribs', steel); },
    pinstripe(f, y, L, W, H) { const c = jit([.45, .445, .43], .06), a = L * .72, d = W * .66; f('box', 0, y, 0, a, H, d, 'slots', ink); const m = Math.round(a / 2.6), k = Math.round(d / 2.6); for (let i = 0; i <= m; i++) for (const q of [-1, 1]) f('box', (i / m - .5) * a, y, q * d / 2, .9, H + 1, .9, 'plain', c); for (let i = 1; i < k; i++) for (const q of [-1, 1]) f('box', q * a / 2, y, (i / k - .5) * d, .9, H + 1, .9, 'plain', c); f('box', 0, y + H, 0, a + 1, 4.5, d + 1, 'stone', c); f('box', 0, y + H * .33, 0, a + .8, 3.6, d + .8, 'plain', ink); },
    homes(f, y, L, W, H) { const c = jit([.48, .47, .44], .05); for (const [u, v, k] of [[-.26, -.12, 1], [.02, .12, .92], [.29, -.06, .78]]) { const w = L * .25, d = W * .5, h = H * k; f('box', u * L, y, v * W, w, h, d, 'plaster', c); for (const q of [-1, 1]) { f('box', u * L + q * w * .28, y + 4, v * W - d / 2 - .6, w * .3, h - 7, 1.4, 'slots', sh(c, 1.05)); f('box', u * L + q * w * .28, y + 4, v * W + d / 2 + .6, w * .3, h - 7, 1.4, 'slots', sh(c, 1.05)); } f('box', u * L, y + h, v * W, w * .5, rnd(4, 8), d * .5, 'plaster', sh(c, .9)); } },
    twins(f, y, L, W, H) { const c = jit(pick(GLASS), .1); f('box', -L * .2, y, W * .08, L * .32, H, W * .56, 'office', sh(c, 1.5)); f('box', L * .19, y, -W * .08, L * .32, H * .84, W * .56, 'ribbon', sh(c, 1.2)); f('box', 0, y, 0, L * .12, H * 1.05, W * .34, 'raw', [.33, .325, .31]); f('box', L * .19, y + H * .84, -W * .08, L * .2, 4, W * .3, 'ribs', steel); },
    drum(f, y, L, W, H) { const d = Math.min(L, W) * .74, c = jit([.42, .42, .41], .06); f('cyl', 0, y, 0, d, H, d, 'ribbon', c); for (let i = 1; i < 5; i++) f('cyl', 0, y + H * i / 5, 0, d + 1.2, 1.6, d + 1.2, 'stone', c); f('cyl', 0, y + H, 0, d * .7, 7, d * .7, 'slots', ink); f('cyl', 0, y + H + 7, 0, d * .78, 1, d * .78, 'stone', c); },
    segments(f, y, L, W, H) { const w = Math.min(L, W) * .66, c = jit([.22, .29, .28], .08), base = H * .2, s = (H - base) / 7; f('frust', 0, y, 0, w * 1.5, base * 1.9, w * 1.5, 'office', sh(c, 1.3)); for (let i = 0; i < 7; i++) { f('splay', 0, y + base + i * s, 0, w * 1.12, s, w * 1.12, 'office', sh(c, 1.35)); f('box', 0, y + base + (i + 1) * s - .5, 0, w * 1.16, .9, w * 1.16, 'plain', sh(steel, .7)); } f('box', 0, y + H, 0, w * .5, 9, w * .5, 'ribs', steel); f('box', 0, y + H + 9, 0, 1.2, 26, 1.2, 'plain', steel); },
    fortress(f, y, L, W, H) { const c = jit([.33, .325, .31], .06), a = L * .66, d = W * .62; f('box', 0, y, 0, a, H * .8, d, 'ribs', c); for (const q of [-1, 1]) for (const r of [-1, 1]) f('box', q * a * .5, y, r * d * .5, a * .2, H, d * .24, 'raw', sh(c, .92)); f('box', 0, y + H * .8, 0, a * .8, H * .1, d * .8, 'slots', sh(c, .8)); f('box', 0, y + H * .62, -d / 2 - .4, a * .5, H * .1, 1, 'plain', ink); },
    chamfer(f, y, L, W, H) { const w = Math.min(L * .8, W * .8), c = jit(pick(GLASS), .1); f('octa', 0, y, 0, w, H * .72, w, 'office', sh(c, 1.4)); f('octa', 0, y + H * .72, 0, w * .8, H * .2, w * .8, 'office', sh(c, 1.2)); f('octa', 0, y + H * .92, 0, w * .56, H * .08, w * .56, 'slots', ink); f('octa', 0, y + H * .72, 0, w + .6, 1, w + .6, 'stone', cap); } };
  // planted buildings, for the open quarters
  const LEAF = [[.075, .105, .04], [.10, .12, .035], [.055, .085, .038], [.13, .115, .035]], bush = (f, x, y, z, k) => f('leaf', x, y - k * .28, z, k * rnd(.9, 1.3), k * rnd(1, 1.5), k * rnd(.9, 1.3), 'leaf', jit(pick(LEAF), .25), { turn: rnd(6) }), hedge = (f, x, y, z, l, w) => f('box', x, y, z, l, rnd(.9, 1.4), w, 'leaf', jit(pick(LEAF), .2));
  const GREEN = {
    grove(f, y, L, W, H) { // a dark tower whose every floor throws out deep balconies full of trees
      const a = Math.min(L * .62, 30), d = Math.min(W * .62, 24), c = [.105, .10, .098], n = Math.round(H / 3.6); f('box', 0, y, 0, a, 5, d, 'office', [.16, .2, .22]); f('box', 0, y + 5, 0, a, H - 5, d, 'plaster', c); for (let k = 2; k < n; k++) for (const [ax, q] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { const l = ax ? d : a, w = l * rnd(.36, .6), u = rnd(-.5, .5) * (l - w), o = (ax ? a : d) / 2 + 1.5, Y = y + k * 3.6; const X = ax ? q * o : u, Z = ax ? u : q * o; f('box', X, Y, Z, ax ? 3.2 : w, .55, ax ? w : 3.2, 'stone', [.52, .52, .50]); f('box', X, Y + .5, Z, ax ? 2.9 : w - .3, .7, ax ? w - .3 : 2.9, 'plaster', c); for (let i = 0; i < w / 2.6; i++) { const t = u + (i + .5) * 2.6 - w / 2; bush(f, ax ? X + q * .4 : t, Y + 1, ax ? t : Z + q * .4, rnd(2, 3.7)); } } for (let i = 0; i < 16; i++) bush(f, rnd(-.48, .48) * a, y + H, rnd(-.48, .48) * d, rnd(2, 4)); f('box', 0, y + H, 0, a * .4, 5, d * .4, 'plaster', c); },
    gardens(f, y, L, W, H) { // three glass blocks on tall columns, joined by hanging gardens
      const h = Math.min(H * .8, 62), g = 15, a = L * .92, d = W * .56, w = a * .2, c = [.17, .24, .27]; f('box', 0, y, W * .06, a, 8, d * .8, 'slots', ink); for (const [yy, o] of [[8, 0], [11.5, .8]]) { f('box', 0, y + yy, 0, a + 3 - o, 1.4, W * .9 - o, 'stone', [.42, .41, .38]); for (const q of [-1, 1]) for (let i = 0; i < 9; i++) hedge(f, ((i + .5) / 9 - .5) * a, y + yy + 1, q * (W * .45 - o), a / 9 - rnd(0, 2), 1.6); } for (let i = 0; i <= 10; i++) for (const q of [-1, 1]) f('cyl', (i / 10 - .5) * a * .96, y, q * W * .39, 1, i % 5 < 5 ? g + 4 : 9, 1, 'stone', [.46, .45, .42]); for (const u of [-1, 0, 1]) { f('box', u * (a - w) / 2, y + g + 4, 0, w, h - g, d, 'office', c.map(v => v * 1.5)); f('box', u * (a - w) / 2, y + h + 4, 0, w + .3, 1, d + .3, 'stone', cap); f('box', u * (a - w) / 2, y + h + 4.8, 0, w * .6, .5, d * .7, 'hull', [.05, .06, .09]); } f('box', 0, y + g + 4, d * .16, a * .9, h - g - 6, d * .5, 'ribbon', [.10, .12, .13]); for (const u of [-1, 1]) for (let k = 0; g + 5 + k * 11 < h - 4; k++) { const Y = y + g + 4 + k * 11, x = u * a * .2, l = a * .23; f('box', x, Y, -d * .22, l, .8, d * .6, 'stone', [.44, .43, .40]); hedge(f, x, Y + .5, -d * .5, l, 1.7); for (let i = 0; i < 6; i++) bush(f, x + rnd(-.45, .45) * l, Y + .8, -d * rnd(.18, .46), rnd(3, 5.5)); } for (let i = 0; i < 16; i++) bush(f, rnd(-.48, .48) * a, y + 12.6, (rnd() < .5 ? -1 : 1) * W * rnd(.3, .42), rnd(2.5, 5)); },
    terraces(f, y, L, W, H) { // a hill of concrete steps, a tree in a dish on every column
      const nx = 7, nz = 5, sx = L * .94 / nx, sz = W * .94 / nz, px = rnd(-1.4, 1.4), pz = rnd(-.8, .8), top = Math.min(H * .62, 46); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const u = i - 3, v = j - 2, r = Math.hypot((u - px) / 3.6, (v - pz) / 2.7), h = Math.max(4, Math.round(top * Math.max(0, 1 - r * .86) / 4) * 4 + (rnd() < .3 ? 4 : 0)), x = u * sx, z = v * sz; f('box', x, y, z, sx, h, sz, 'slots', jit([.27, .265, .25], .08)); f('box', x, y + h, z, sx + .1, .6, sz + .1, 'stone', [.36, .355, .33]); for (const [q, e] of [[-1, -1], [1, 1]]) if (rnd() < .82) { const cx = x + q * sx * .32, cz = z + e * sz * .32, t = rnd(1.5, 5); f('box', cx, y + h, cz, .9, t, .9, 'raw', [.38, .37, .34]); f('splay', cx, y + h + t, cz, 3, 1.1, 3, 'raw', [.42, .41, .38]); bush(f, cx, y + h + t + 1, cz, rnd(3, 4.6)); } } },
    fan(f, y, L, W, H) { // flats in a curve: white balcony bands around a drum, green at every third floor
      const d = Math.min(L * .8, W * .9), c = [.47, .455, .42], n = Math.floor(H * .8 / 3.3); f('cyl', 0, y, 0, d - 2.4, n * 3.3, d - 2.4, 'ribbon', [.20, .20, .19]); for (let k = 1; k <= n; k++) f('cyl', 0, y + k * 3.3 - .5, 0, d, 1.25, d, 'stone', c); f('box', d * .38, y, 0, d * .3, n * 3.3 + 5, d * .7, 'plaster', jit([.30, .275, .24])); for (let k = 3; k < n; k += 3) for (let i = 0; i < 9; i++) { const g = Math.PI * (.55 + i / 9 * 1.0); bush(f, Math.cos(g) * d * .46, y + k * 3.3 + .6, Math.sin(g) * d * .46, rnd(1.6, 2.6)); } },
    frame(f, y, L, W, H) { // a striped slab beside a low hall wrapped in a red steel frame
      const c = jit([.46, .465, .46], .05), a = L * .5, d = W * .7; f('box', -L * .2, y, 0, a, H, d, 'ribbon', c); for (const q of [-1, 1]) { f('box', -L * .2 + q * a / 2, y, 0, 1.2, H + 3, d + .8, 'stone', c); for (const v of [-.24, .24]) f('box', -L * .2 + q * (a / 2 + .55), y + 3, v * d, .4, H - 6, d * .16, 'slots', ink); } f('rake', -L * .2, y + H, 0, a + 5, 5, d + 5, 'plain', steel); const x = L * .28, w = L * .34, h = H * .3; f('box', x, y, 0, w * .8, h * .88, d * .8, 'ribbon', [.13, .135, .14]); const red = [.36, .04, .025]; for (let i = 0; i <= 3; i++) for (const q of [-1, 1]) f('box', x + (i / 3 - .5) * w, y, q * d * .47, .9, h + 2, .9, 'plain', red); for (let k = 1; k <= 4; k++) { for (const q of [-1, 1]) f('box', x, y + h * k / 4, q * d * .47, w + .9, .8, .8, 'plain', red); for (const q of [-1, 1]) f('box', x + q * w / 2, y + h * k / 4, 0, .8, .8, d * .94, 'plain', red); } } };
  let greens = [], lastGreen = ''; function dealGreen() { if (!greens.length) { greens = Object.keys(GREEN).sort(() => rnd() - .5); if (greens.at(-1) === lastGreen) greens.reverse(); } return lastGreen = greens.pop(); }
  function green(f, y, L, W, H) { const k = dealGreen(); GREEN[k](f, y, L, W, H); return [k, H]; }
  let deck = []; const deal = () => { if (!deck.length) { deck = Object.keys(TOWER); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } } return deck.pop(); };
  function tower(f, y, L, W, H, low) { const k = deal(), p = low ? 6 : rnd(11, 19);
    if (K.storefront) cityPodium(k,f,y,L,W,p,pick(['ribbon','office','ribs']),jit(pick(TILE)));
    else { f('box', 0, y, 0, L, p, W, pick(['ribbon', 'office', 'ribs']), jit(pick(TILE))); f('box', 0, y + .4, 0, L + .2, 3.2, W + .2, 'glow', [1, .84, .62], { seed: .5 }); for (const q of [-1, 1]) { for (let i = 0, m = Math.round(L / 5); i <= m; i++) f('box', (i / m - .5) * L, y, q * W / 2, .8, 3.8, .8, 'stone', cap); for (let i = 1, m = Math.round(W / 5); i < m; i++) f('box', q * L / 2, y, (i / m - .5) * W, .8, 3.8, .8, 'stone', cap); } f('box', 0, y + 3.7, 0, L + 2.4, .5, W + 2.4, 'stone', cap); f('box', 0, y + p, 0, L + .3, 1, W + .3, 'stone', cap); }
    for (let i = 0; i < 7; i++) { const [x, z] = f.at(rnd(-.46, .46) * L, (rnd() < .5 ? -1 : 1) * W * .45); Q.tree(x, y + p + .8, z, .3); } TOWER[k](f, y + p, L, W, H);
    if (K.storefront) cityCrown(k,f,y+p,L,W,H);
    return [k, p + H]; }
  return { LOW, HIGH, TOWER, GREEN, green, bush, tower, reserveTower:deal, reserveGreen:dealGreen, corner, blade, SIGN, SHEET, TILE, jit, ink, steel };
}
