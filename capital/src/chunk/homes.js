// Buildings for the suburbs. Every one is put together from choices, front towards -z, on a floor at height y.
import { doorPosition, porch, stoop, upperStorey } from './porches.js';
import { frontage } from './frontage.js';
export function homes(K, Q, B) {
  const { rnd, pick } = K, PI = Math.PI, jit = B.jit, sh = (c, k) => c.map(v => v * k), ink = [.05, .054, .06], white = [.50, .49, .46], steel = [.36, .37, .375];
  const WALL = [[.46, .44, .39], [.42, .45, .47], [.36, .22, .17], [.44, .38, .29], [.33, .38, .36], [.48, .47, .44], [.40, .30, .22], [.30, .33, .38], [.45, .42, .30]], ROOF = [[.25, .27, .30], [.31, .33, .35], [.36, .19, .12], [.30, .12, .09], [.13, .20, .17], [.12, .125, .14], [.33, .27, .22], [.22, .25, .31]], SIGN = B.SIGN;
  const roof = (f, x, y, z, w, h, d, c, side) => side ? f('gable', x, y, z, d, h, w, 'tile', c, { turn: PI / 2 }) : f('gable', x, y, z, w, h, d, 'tile', c);
  const sign = (f, y, w, d) => { const t = pick(K.kit.WORDS.filter(q => q.length < 8)), k = Math.min(.75, w * .8 / (t.length * 6) * 7); K.kit.word(f, 0, y, -d / 2 - (w > 20 ? 2.3 : .24), k, t, [.50, .46, .36], rnd() < .4 ? .4 : 0); };
  // ---- a family house: a main body, perhaps a wing towards the street, a garage, a porch
  function house(f, y, W, D, e) { // e: which side the drive is on. Returns where the garage door stands.
    const wall = jit(pick(WALL)), tile = jit(pick(ROOF), .15), two = rnd() < .38, h = two ? 5.7 : 3.0, w = Math.min(W - 7.5, rnd(9.5, 14)), d = Math.min(D, rnd(7.5, 9.8)), kind = pick(['long', 'long', 'wing', 'wing', 'cross', 'hip', 'split', 'cape']), mat = rnd() < .3 ? 'brick' : 'plaster', px = -e * (W - 7.5 - w) * .3, pit = rnd(.3, .46), eave = .9;
    f('box', px, y - 2.2, 0, w + .3, 2.5, d + .3, 'raw', [.33, .325, .31]); y += .25;
    const site = f.g && frontage(f);
    const alternative = site && (kind === 'long' || kind === 'hip')
      && site.roll() < .59 + site.district * .23;
    const style = alternative && (site.district + site.roll() * 1.08 > 1 ? 'terrace' : 'garden');
    if (style) upperStorey(f, px, y, w, d, h, e, wall, tile, mat, style);
    else if (kind === 'hip') { f('box', px, y, 0, w, h, d, mat, wall); f('frust', px, y + h - .1, 0, w + 1.4, d * .36, d + 1.4, 'tile', tile); }
    else if (kind === 'cross') { f('box', px, y, 0, w, h, d, mat, wall); roof(f, px, y + h - .1, 0, w + eave, d * pit, d + 1.2, tile); f('box', px, y, 0, w * .42, h + .4, d + 2.6, mat, wall); roof(f, px, y + h + .2, 0, w * .42 + 1, w * .42 * .55, d + 3.4, tile, true); }
    else if (kind === 'split') { f('box', px - w * .2, y, 0, w * .6, 5.6, d, mat, wall); roof(f, px - w * .2, y + 5.5, 0, w * .6 + eave, d * pit, d + 1.2, tile); f('box', px + w * .28, y, .4, w * .46, 3, d - .8, 'plaster', sh(wall, .9)); roof(f, px + w * .28, y + 2.9, .4, w * .46 + .6, d * pit * .9, d + .2, tile); }
    else if (kind === 'cape') { f('box', px, y, 0, w, 2.9, d, mat, wall); roof(f, px, y + 2.8, 0, w + .7, d * .56, d + 1, tile); for (const q of [-.26, .26]) { f('box', px + q * w, y + 3.3, -d * .25, 1.9, 1.9, 2.4, 'plaster', wall); roof(f, px + q * w, y + 5.1, -d * .23, 2.4, 1, 3, tile, true); } }
    else { f('box', px, y, 0, w, h, d, mat, wall); roof(f, px, y + h - .1, 0, w + eave, d * pit, d + 1.2, tile); if (kind === 'wing') { const q = -e * rnd(.2, .3) * w, a = w * rnd(.34, .44), b = rnd(3, 4.4); f('box', px + q, y, -d / 2 - b / 2 + .4, a, 3, b + .8, 'plaster', sh(wall, 1.05)); roof(f, px + q, y + 2.9, -d / 2 - b / 2 + 1.6, a + .8, a * .42, b + 4, tile, true); } }
    if (rnd() < .5) {
      const u = px + rnd(-.3, .3) * w;
      const eaves = style ? 2.89 : kind === 'split' ? (u < px ? 5.5 : 2.9) : kind === 'cape' ? 2.8 : h;
      const height = style === 'terrace' ? (two ? 4 : 1.91) : style === 'garden' ? (two ? 5.3 : 4.27) : d * (kind === 'cape' ? .56 : pit) + .86;
      f('box', u, y + eaves - .25, d * .16, .89, height + .25, .85, style === 'terrace' ? 'raw' : 'brick', style === 'terrace' ? steel : [.27, .14, .10]);
    }
    let patio;
    if (rnd() < .3) {
      const ph = 2.5, v = -d / 2 - (kind === 'cross' ? 1.3 : 0);
      const middle = px + (kind === 'wing' ? e * w * .2 : 0);
      const span = w * (kind === 'wing' ? .43 : kind === 'cross' ? .39 : .6);
      patio = { middle, span };
      f('box', middle, y + ph, v - 1.1, span, .2, 2.4, 'tile', tile);
      // The third post is against the wall, outside the path to the door.
      for (const q of [-1, 0, 1]) f('box', middle + (q || -1) * (span / 2 - .14), y, v - (q ? 2.1 : .18), .16, ph, .16, 'plain', white);
      f('box', middle, y - .2, v - 1.1, span, .22, 2.4, 'plain', [.30, .24, .18]);
    }
    const [door, face] = doorPosition(kind, px, d, w, e, rnd(-.1, .1) * w);
    f('box', door, y, face - .06, 1.1, 2.1, .16, 'plain', jit(pick([[.25, .04, .03], [.05, .10, .16], [.10, .07, .05], [.45, .44, .41], [.07, .14, .10]])));
    const walk = f.g ? porch(f, y, door, face, style || kind, px, w, d, h, e, patio) : face;
    if (kind === 'long' && rnd() < .3) for (let i = 0; i < 3; i++) {
      const high = style ? 3.06 : h + d * pit * .42;
      const z = style ? -d / 2 + .59 : -d * .27;
      f('box', px + (i - 1) * 2.3, y + high, z, 2.1, .16, style ? 1.07 : 1.5, 'hull', [.04, .055, .10]);
    }
    const gx = e * (W / 2 - 2.6); if (rnd() < .72) { const gd = 6, gz = rnd() < .6 ? d * .1 : d * .55; f('box', gx, y - 1.5, gz, 3.8, 4.1, gd, 'plain', sh(wall, .95)); roof(f, gx, y + 2.55, gz, 4.3, 1.3, gd + .6, tile, true); f('box', gx, y, gz - gd / 2 - .05, 2.9, 2.2, .14, 'ribs', white); return [gx, gz - gd / 2, door, walk, style || kind]; } return [gx, -d * .1, door, walk, style || kind]; }
  // ---- joined houses, one plan stepped and coloured differently along the row
  function terrace(f, y, n, w, d, connect) {
    const a = jit(pick(WALL)), b = jit(pick(WALL)), t = jit(pick(ROOF));
    const row = frontage(f), height = row.pick([5.7, 5.95, 6.2]), rhythm = row.pick([2, 3, 4]);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * w, k = rnd() < .5;
      const { box, pick: detail, roll } = frontage(f, x);
      const h = height + (i % rhythm === 1 ? .4 + .42 * roll() : 0), s = i % rhythm === 0 ? .68 : -.14;
      const v = s - d / 2, u = x + (i % 2 ? 1 : -1) * w * .25;
      const light = detail([white, steel, [.32, .27, .23]]);
      f('box', x, y - 1.5, s, w - .06, h + 1.5, d, i % 2 ? 'plaster' : 'brick', jit(i % 2 ? a : b, .06));
      roof(f, x, y + h - .1, s, w + .1, w * (.37 + roll() * .18), d + .9, t, k);
      f('box', u, y, v - .7, 1.7, .25, 1.4, 'stone', white);
      f('box', u, y + .2, v - .06, 1, 2.1, .16, 'plain', jit(pick(SIGN)));
      f('box', u, y + 2.5, v - .6, 1.8, .16, 1.4, 'plain', ink);
      f('box', x + w / 2, y, s + d / 2 + 4, .12, 1.7, 8, 'ribs', [.22, .17, .12]);
      for (const e of [-1, 1]) box(u + e * .55, y + .24, v - .08, .1, 2.26, .2, 'plain', light);
      box(x, y + h - .22, v - .28, w - .01, .15, .45, 'plain', light, 420);
      const walk = stoop(f, u, y + .225, v - 1.4, 1.6, .34);
      connect?.(u, walk);
    }
  }
  // ---- the old main street: narrow fronts, each its own height, stuff and crown
  let lastFront = ''; const FRONT = ['brick', 'stone', 'board', 'gabled', 'plaster', 'tall'];
  function shopfront(f, y, w, d, clock) { let k = pick(FRONT.filter(q => q !== lastFront)); lastFront = k; const n = k === 'tall' ? 3 : rnd() < .75 ? 2 : 3, g = 4.1, h = g + n * 3.4 - 1.2, body = { brick: [.33, .15, .10], stone: [.34, .30, .25], board: [.31, .36, .39], gabled: [.45, .38, .24], plaster: [.44, .41, .34], tall: [.36, .19, .13] }[k], c = jit(body, .14), trim = jit(pick([[.07, .15, .12], [.24, .06, .05], [.46, .44, .38], [.10, .11, .13], [.40, .32, .18]])), lx = clock ? w * .5 : 0;
    f('box', 0, y - 2, .4, w - .08, g + 2, d - .8, 'plain', sh(c, .6)); f('box', 0, y + g, 0, w - .08, h - g, d, k === 'stone' ? 'stone' : k === 'plaster' || k === 'board' || k === 'gabled' ? 'plaster' : 'brick', c); f('box', 0, y + .5, -d / 2 + .72, w - 1.2, 2.6, .12, 'glow', pick([[1, .78, .5], [1, .87, .68]]), { seed: rnd(.4, 1.1) }); for (const q of [-1, 0, 1]) f('box', q * (w / 2 - .35), y, -d / 2 + .35, .5, g, .8, 'plain', trim); f('box', 0, y, -d / 2 + .6, w - .3, .55, .3, 'plain', trim); f('box', 0, y + g - .75, -d / 2 + .1, w - .1, .85, .5, 'plain', trim); if (w > 8) sign(f, y + g - .68, w, d);
    if (k === 'stone') for (let i = 0; i < 3; i++) f('box', (i - 1) * w * .3, y + g + 1, -d / 2 - .05, 1.3, 2.1, .16, 'plain', ink);
    if (k === 'gabled') roof(f, 0, y + h - .1, 0, w + .7, w * .42, d + .8, jit(pick(ROOF)), true); else { f('box', 0, y + h, 0, w, 1.1, d, 'plain', sh(c, .9)); f('box', 0, y + h + .8, -d / 2 - .25, w + .1, .55, 1.1, 'plain', trim); f('box', 0, y + h + .2, -d / 2 - .1, w - .2, .35, .7, 'plain', trim); if (rnd() < .35) roof(f, 0, y + h + 1.3, -d / 2 + .4, w * .5, 1.5, 1.2, trim, true); f('box', rnd(-.2, .2) * w, y + h + 1, d * .2, 2, 1.4, 1.6, 'plain', steel); }
    if (rnd() < .65) { const a = jit(pick([[.06, .20, .14], [.33, .06, .05], [.45, .42, .36], [.36, .19, .15], [.09, .14, .24]])); f('gable', 0, y + 2.75, -d / 2 - .1, w * .8, 1, 3, 'plain', a); }
    for (let i = 0; i < 3; i++) if (rnd() < .5) f('box', (i - 1) * w * .28, y + g + .9, -d / 2 - .3, 1.4, .5, .5, 'leaf', pick([[.30, .05, .09], [.34, .16, .03], [.09, .13, .04]]));
    if (rnd() < .35) { f('box', w * .36, y + g + 1.2, -d / 2 - .9, .1, 1.6, 1.1, 'plain', trim); } return h; }
  function clockTower(f, y) { const c = [.33, .15, .10], s = 6.4; f('box', 0, y - 2, 0, s, 21, s, 'brick', c); for (const q of [-1, 1]) for (const r of [-1, 1]) f('box', q * s * .46, y - 2, r * s * .46, 1.1, 27.6, 1.1, 'stone', [.40, .36, .30]); f('box', 0, y + 19, 0, s + 1, .8, s + 1, 'stone', [.40, .36, .30]); f('box', 0, y + 19.8, 0, s, 5.6, s, 'brick', c); for (let i = 0; i < 4; i++) { const a = i * PI / 2, o = s / 2 + .12; f('disc', Math.sin(a) * o, y + 20.4, Math.cos(a) * o, 4.2, 4.2, .2, 'plain', ink, { turn: a }); f('disc', Math.sin(a) * (o + .1), y + 20.7, Math.cos(a) * (o + .1), 3.6, 3.6, .2, 'plain', [.58, .56, .50], { turn: a }); f('box', Math.sin(a) * (o + .24), y + 22.45, Math.cos(a) * (o + .24), .18, 1.4, .1, 'plain', ink, { turn: a }); f('box', Math.sin(a) * (o + .24) + Math.cos(a) * .5, y + 22.4, Math.cos(a) * (o + .24) - Math.sin(a) * .5, 1.1, .18, .1, 'plain', ink, { turn: a }); } f('box', 0, y + 25.4, 0, s + 1.5, .7, s + 1.5, 'stone', [.40, .36, .30]); f('taper', 0, y + 26.1, 0, s + 1, 5, s + 1, 'tile', [.17, .185, .20]); f('box', 0, y + 31, 0, 1.6, 1.8, 1.6, 'plain', c); f('spire', 0, y + 32, 0, 2.4, 5, 2.4, 'tile', [.17, .185, .20]); f('box', 0, y + 36, 0, .14, 4, .14, 'plain', steel); }
  // ---- the few tall ones in the middle
  const TALL = {
    bronze(f, y, L, W, H) { const c = [.29, .155, .10]; f('box', 0, y - 2, 0, L * .6, H + 2, W * .6, 'office', c); f('box', 0, y, 0, L * .82, 7, W * .8, 'stone', [.38, .30, .23]); f('box', 0, y + H, 0, L * .62, 2, W * .62, 'stone', [.40, .30, .22]); for (const q of [-1, 1]) for (let i = 0; i < 9; i++) f('box', (i / 8 - .5) * L * .58, y + H - 9, q * (W * .3 + .3), .7, 9, .8, 'plain', sh(c, 1.35)); f('box', 0, y + H + 2, 0, L * .36, 5, W * .34, 'ribs', steel); },
    grand(f, y, L, W, H) { const c = [.45, .35, .27], t = [.24, .20, .17], h = H * .8, d = W * .34; f('box', 0, y - 2, W * .08, L * .92, h + 2, d, 'plaster', c); f('gable', 0, y + h, W * .08, L * .94, 8, d + 2, 'tile', t); for (const q of [-.38, -.13, .13, .38]) { f('box', q * L, y, W * .04, L * .13, h + 1, d + 4, 'plaster', sh(c, 1.06)); f('gable', q * L, y + h + 1, W * .04, d + 5, 5.5, L * .14, 'tile', t, { turn: PI / 2 }); } for (const q of [-1, 1]) { f('box', q * L * .34, y - 2, -W * .26, L * .28, 13, W * .42, 'plaster', sh(c, .95)); f('gable', q * L * .34, y + 11, -W * .26, W * .44, 4, L * .3, 'tile', t, { turn: PI / 2 }); } f('box', 0, y + .1, -W * .24, L * .3, .4, W * .34, 'paving', [.36, .33, .28]); f('box', 0, y + .5, -W * .24, L * .16, .2, W * .16, 'water', [.02, .10, .12]); for (let i = 0; i < 8; i++) { const [x, z] = f.at(rnd(-.14, .14) * L, -W * rnd(.1, .4)); Q.tree(x, y + .3, z, .5); } },
    court(f, y, L, W, H) { const c = [.43, .43, .41], h = H * .85; f('box', 0, y - 2, W * .2, L * .66, h + 2, W * .26, 'ribbon', [.36, .39, .38]); for (const q of [-1, 1]) f('box', q * L * .36, y - 2, W * .2, L * .09, h + 9, W * .32, 'raw', c); f('box', 0, y - 2, -W * .12, L * .95, 10, W * .5, 'ribbon', c); const r = Math.min(L * .3, W * .5); f('cyl', -L * .2, y, -W * .26, r, 9.4, r, 'stone', c); f('dome', -L * .2, y + 9.4, -W * .26, r, r * .5, r, 'office', [.22, .30, .30]); },
    glass(f, y, L, W, H) { const c = [.46, .45, .42]; f('box', L * .1, y - 2, 0, L * .5, H + 2, W * .54, 'plaster', c); f('box', -L * .17, y, -W * .06, L * .22, H * .86, W * .5, 'office', [.20, .30, .28]); f('box', L * .1, y + H, 0, L * .34, 6, W * .36, 'plain', sh(c, .9)); f('box', 0, y, 0, L * .86, 5, W * .8, 'stone', c); },
    drum(f, y, L, W, H) { const d = Math.min(L, W) * .8, c = [.42, .37, .30]; f('cyl', 0, y - 2, 0, d, H * .7 + 2, d, 'plaster', c); f('cyl', 0, y + H * .7, 0, d + 1.6, 1.6, d + 1.6, 'stone', c); f('cyl', 0, y + H * .7 + 1.6, 0, d * .8, 5, d * .8, 'ribbon', sh(c, .8)); } };
  let deck = []; const tall = (f, y, L, W, H) => { if (!deck.length) deck = Object.keys(TALL).sort(() => rnd() - .5); const k = deck.pop(); TALL[k](f, y, L, W, H); return k; };
  // ---- along the wide road: one-storey trade behind its parking, each with a sign on a pole
  function pole(f, x, y, z, big) { const h = big ? rnd(9, 13) : rnd(5, 8), w = big ? rnd(9, 13) : rnd(3, 4.6), hh = big ? w * .38 : rnd(2.2, 3.4), c = jit(pick(SIGN)); for (const q of big ? [-.3, .3] : [0]) f('cyl', x, y - 1, z + q * w, .5, h + 1, .5, 'plain', steel); f('box', x, y + h, z, .6, hh, w, 'plain', c); const t = pick(K.kit.WORDS.filter(s => s.length < (big ? 9 : 6))), k = Math.min(hh * .5, w * .84 / (t.length * 6) * 7), ink2 = c[0] > .3 && c[1] > .2 ? ink : [.62, .60, .54]; for (const s of [1, -1]) { const g = (m, lx, yy, lz, a, b, d, mt, cl, o = {}) => f(m, x - s * lz, yy, z + s * lx, a, b, d, mt, cl, { ...o, turn: (o.turn || 0) - s * PI / 2 }); K.kit.word(g, 0, y + h + (hh - k) / 2, -.42, k, t, ink2, .35); } }
  const TRADE = {
    store(f, y, L, D) { const c = jit(pick([[.42, .37, .29], [.36, .36, .34], [.31, .18, .13]])); f('box', 0, y - 2, 0, L, 8, D, 'plain', c); f('box', 0, y + 6, 0, L + .5, .7, D + .5, 'stone', white); f('box', 0, y + .4, -D / 2 - .06, L * .6, 3, .14, 'glow', [1, .9, .74], { seed: .6 }); f('box', 0, y + 3.4, -D / 2 - 1, L * .7, .5, 2.4, 'plain', jit(pick(SIGN))); sign(f, y + 4, L * .5, D); for (let i = 0; i < 4; i++) f('box', rnd(-.4, .4) * L, y + 6.7, rnd(-.3, .4) * D, 2.4, 1.4, 1.8, 'plain', steel); },
    fuel(f, y, L, D) { const c = pick(SIGN); f('box', 0, y - 1, D * .34, L * .4, 5, D * .26, 'plain', white); f('box', 0, y + .5, D * .21 - .08, L * .34, 2.4, .12, 'glow', [1, .92, .8], { seed: .8 }); f('box', 0, y + 5, -D * .16, L * .56, 1.1, D * .36, 'plain', c); f('box', 0, y + 4.94, -D * .16, L * .5, .1, D * .3, 'glow', [.95, .97, 1], { seed: 1 }); for (const q of [-.18, .18]) for (const r of [-.08, .08]) { f('box', q * L, y - 1, (-.16 + r) * D, .5, 6, .5, 'plain', steel); f('box', q * L, y, -.16 * D, 1.2, 1.9, .7, 'plain', c); } },
    diner(f, y, L, D) { const c = pick(SIGN); f('box', 0, y - 1, 0, L * .5, 4.6, D * .4, 'ribbon', white); f('box', 0, y + 3.6, 0, L * .54, 1, D * .46, 'plain', c); f('box', 0, y + 3.9, -D * .232, L * .5, .25, .1, 'glow', [1, .4, .25], { seed: .9 }); roof(f, 0, y + 4.6, 0, L * .3, 2.4, D * .3, jit(pick(ROOF)), true); },
    motel(f, y, L, D) { const c = jit(pick(WALL)), t = jit(pick(ROOF)); f('box', 0, y - 1, D * .3, L * .96, 7, D * .24, 'plaster', c); f('box', L * .4, y - 1, -D * .06, L * .16, 7, D * .5, 'plaster', c); f('box', 0, y + 3, D * .3 - D * .15, L * .96, .2, 1.6, 'plain', white); for (let i = 0; i < 9; i++) f('box', (i / 8 - .5) * L * .94, y, D * .3 - D * .17, .14, 6, .14, 'plain', white); f('gable', 0, y + 6, D * .28, L, 2.4, D * .33, 'tile', t); f('gable', L * .4, y + 6, -D * .06, D * .52, 2.4, L * .19, 'tile', t, { turn: PI / 2 }); },
    row(f, y, L, D) { const n = Math.round(L / 9), t = jit(pick(ROOF)); f('box', 0, y - 2, 0, L, 6.6, D, 'plain', jit(pick(WALL))); f('gable', 0, y + 4.6, 0, L + 1, 2.4, D + 2, 'tile', t); f('box', 0, y + 3.2, -D / 2 - 1.3, L, .3, 2.8, 'plain', white); for (let i = 0; i < n; i++) { const x = (i + .5) * L / n - L / 2; f('box', x, y + .4, -D / 2 - .08, L / n - 1.4, 2.3, .12, 'glow', pick([[1, .8, .55], [1, .92, .8]]), { seed: rnd() < .8 ? rnd(.3, .9) : .02 }); f('box', x, y + 3.5, -D / 2 - 2.6, L / n - 2, .9, .2, 'plain', jit(pick(SIGN))); f('box', x + L / n / 2, y, -D / 2 - 2.5, .2, 3.2, .2, 'plain', white); } },
    block(f, y, L, D) { const h = pick([8, 11, 15]); f('box', 0, y - 2, 0, L * .7, h + 2, D * .9, pick(['ribbon', 'office', 'plaster']), jit(pick(WALL))); f('box', 0, y + h, 0, L * .72, .8, D * .92, 'stone', white); f('box', -L * .1, y + h, 0, L * .2, 3, D * .3, 'ribs', steel); } };
  let trade = []; const shop = (f, y, L, D) => { if (!trade.length) trade = Object.keys(TRADE).sort(() => rnd() - .5); const k = trade.pop(); TRADE[k](f, y, L, D); return k; };
  function shed(f, y, L, D) { const c = jit(pick([[.36, .37, .36], [.30, .34, .37], [.40, .37, .31], [.25, .27, .28]])), h = rnd(6, 9); f('box', 0, y - 2, 0, L, h + 2, D, 'ribs', c); rnd() < .6 ? f('gable', 0, y + h, 0, L + .4, D * .13, D + .4, 'plain', sh(c, 1.1)) : f('box', 0, y + h, 0, L + .3, .6, D + .3, 'plain', white); for (let u = -L / 2 + 4; u < L / 2 - 3; u += 7) f('box', u, y, -D / 2 - .06, 4, 4.2, .14, 'ribs', rnd() < .3 ? jit(pick(SIGN)) : white); }
  // ---- school: a low plan with cut-out courts, all one roof height
  function school(f, y) { const w = [.34, .17, .12], top = [.44, .45, .46], part = (x, z, a, b, h = 4.6) => { f('box', x, y - 3, z, a, h + 3, b, 'ribbon', w); f('box', x, y + h, z, a + 1.2, .7, b + 1.2, 'stone', top); for (let i = 0; i < a * b / 300; i++) f('box', x + rnd(-.42, .42) * a, y + h + .7, z + rnd(-.42, .42) * b, 1.5, .9, 1.5, 'plain', steel); }; for (const x of [-38, -8, 22]) part(x, 0, 11, 66); for (const z of [-29, 0, 29]) part(-8, z, 60, 11, 4.55); part(44, -18, 34, 30, 9); part(48, 16, 24, 20, 6); f('box', 26, y, -36.5, 13, .4, 9, 'stone', white); f('box', 26, y + 3.6, -36.5, 13, .5, 9, 'plain', [.35, .06, .04]); for (const q of [-1, 1]) f('box', 26 + q * 5.8, y, -40, .5, 3.6, .5, 'plain', white); }
  return { house, terrace, shopfront, clockTower, tall, pole, shop, shed, school, WALL, ROOF, jit, steel, white, ink };
}
