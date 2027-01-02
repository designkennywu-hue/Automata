import { nightCounter } from './shopfit.js';
// Shops and buildings of the Under City. Everything is set down in a frame from C.at(): x along the street, front towards -z, heights above the water.
import { lay, MESH } from '../meshes.js'; import { quad, box, tube } from './under-base.js'; import { PALETTE as N } from './under-plan.js';
const { PI, sin, cos, abs, min, max, floor, round } = Math;
export function lotShapes() {
  if (MESH.tarch) return; const mk = (n, f) => { const F = []; f(F); lay(n, F); };
  // a barrel awning, one unit across, high and deep, seen from both sides; and its glowing ribs
  const arc = (t, r = 1) => [-.5 * cos(t * PI) * r, sin(t * PI) * r], n = 9;
  mk('tarch', F => { for (let i = 0; i < n; i++) { const a = arc(i / n), b = arc((i + 1) / n), P = [[a[0], a[1], -.5], [b[0], b[1], -.5], [b[0], b[1], .5], [a[0], a[1], .5]], m = [a[0] + b[0], (a[1] + b[1]) / 2, 0]; quad(F, P, m); quad(F, P, m.map(v => -v)); } });
  mk('tribs', F => { for (let k = 0; k < 6; k++) { const z = -.5 + k / 5; for (let i = 0; i < n; i++) { const a = arc(i / n, 1.01), b = arc((i + 1) / n, 1.01), c = arc(i / n, .95), d = arc((i + 1) / n, .95), t = .022; quad(F, [[a[0], a[1], z - t], [b[0], b[1], z - t], [b[0], b[1], z + t], [a[0], a[1], z + t]], [a[0], a[1], 0]); for (const q of [-1, 1]) quad(F, [[a[0], a[1], z + q * t], [b[0], b[1], z + q * t], [d[0], d[1], z + q * t], [c[0], c[1], z + q * t]], [0, 0, q]); } } });
  // a paper lantern, a heap of small prizes, a scooter (nose at -z, metres), a round neon ring facing -z
  mk('tlant', F => tube(F, [[0, 0, 0], [0, .12, 0], [0, .5, 0], [0, .88, 0], [0, 1, 0]], t => .16 + .34 * sin(PI * min(.97, max(.05, t))) ** .6, 8));
  mk('tballs', F => { let s = 91; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const x = R() * .84 - .42, z = R() * .8 - .4, y = R() * .55, r = .09; const p = [[r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r]]; for (let j = 0; j < 4; j++) { const a = p[j], b = p[(j + 1) % 4]; for (const q of [-1, 1]) { const t = [x, y + r + q * r, z]; quad(F, [[x + a[0], y + r, z + a[2]], [x + b[0], y + r, z + b[2]], t, t], [a[0] + b[0], q * r, a[2] + b[2]]); } } } });
  mk('tscoot', F => { box(F, -.16, .28, -.35, .16, .36, .25); box(F, -.17, .36, .1, .17, .78, .85); box(F, -.15, .78, .05, .15, .88, .8); box(F, -.2, .3, -.62, .2, .95, -.42); box(F, -.34, .98, -.55, .34, 1.04, -.48); box(F, -.13, .9, -.66, .13, 1.12, -.5); for (const z of [-.62, .62]) tube(F, [[-.06, .25, z], [.06, .25, z]], .25, 8); });
  // window bars and a shop grille, one unit each way, as single pieces
  mk('tgrille', F => { for (let i = 0; i <= 18; i++) box(F, (i / 18 - .5) - .006, 0, -.5, (i / 18 - .5) + .006, 1, .5); for (const y of [.02, .46, .95]) box(F, -.5, y, -.5, .5, y + .025, .5); });
  mk('tglaze', F => { for (let i = 0; i <= 4; i++) box(F, (i / 4 - .5) - .008, 0, -.5, (i / 4 - .5) + .008, 1, .5); box(F, -.5, .3, -.5, .5, .32, .5); });
  mk('tframe', F => { box(F, -.5, 0, -.5, .5, .07, .5); box(F, -.5, .93, -.5, .5, 1, .5); for (const x of [-.5, -.02, .46]) box(F, x, .07, -.5, x + .04, .93, .5); });
  mk('tring', F => { const m = 22; for (let i = 0; i < m; i++) { const a = i / m * 2 * PI, b = (i + 1) / m * 2 * PI, p = (t, r) => [cos(t) * r, .5 + sin(t) * r, 0]; quad(F, [p(a, .5), p(b, .5), p(b, .455), p(a, .455)], [0, 0, -1]); } });
}
const DARK = [.035, .034, .042], IRON = [.075, .072, .085], WARES = [[.26, .10, .045], [.25, .17, .07], [.08, .16, .17], [.20, .06, .11], [.24, .22, .19], [.08, .16, .09], [.14, .08, .20]];
const WALL = [[.11, .10, .13], [.15, .105, .11], [.09, .115, .14], [.18, .15, .15], [.13, .085, .075], [.075, .085, .105], [.16, .17, .19], [.10, .075, .13]];
export const WARM = [[1, .62, .28], [1, .74, .42], [1, .52, .22], [.92, .92, 1], [1, .42, .5], [.55, .95, 1]];
export function lots(C) {
  lotShapes(); const { rnd, pick, jit } = C, far = { near: 900 };
  const wall = () => jit(pick(WALL), .22), sign = (f, x, y, z, w, h, d, c, o = {}) => f('box', x, y, z, w, h, d, 'shopSign', c, { seed: o.id ?? floor(rnd(16)), near: 1500, ...o });
  const tone = c => c.map(v => .04 + v * .62); // sign paint
  const neon = (f, x, y, z, w, h, d, c, k = 2.6, o) => f('box', x, y, z, w, h, d, 'glow', c, { seed: k, near: max(w, h) > 3 ? 1500 : 500, ...o });
  // an open shop front: a lit room with shelves and a counter behind a gap in the wall. z is the wall's face.
  function shop(f, x, y, z, w, h, deep, mood, o = {}) {
    const warm = o.warm || pick(WARM), kind = o.kind || pick(['wares', 'wares', 'food', 'food', 'games', 'cage', 'shut', 'glass']), c = o.c || pick(mood), t = .22;
    if (kind === 'shut') { f('box', x, y, z + .1, w, h, .2, 'ribs', jit([.16, .16, .18], .3)); for (let i = 0; i < 2; i++) { const pw = rnd(.6, 1.1); sign(f, x + rnd(-.36, .36) * w, y + rnd(.6, 1.1), z - .02, pw, pw * 1.4, .04, pick([[.30, .27, .22], [.32, .05, .07], [.05, .14, .18], [.34, .24, .05]]), { near: 160 }); } neon(f, x, y + h + .1, z - .3, w * .8, .1, .1, c, 1.6); return c; }
    f('box', x, y, z + deep, w, h + .35, t, 'glow', warm, { seed: rnd(.3, .62), near: 1200 }); // the glowing back wall
    for (const q of [-1, 1]) f('box', x + q * (w / 2 - t / 2), y, z + deep / 2, t, h + .35, deep, 'shanty', jit([.10, .08, .075], .2), far);
    neon(f, x, y + h - .16, z + deep * .4, w * .7, .1, .14, warm, 3.4);
    if (kind === 'games') { const n = max(1, floor(w / 1.4)); for (let i = 0; i < n; i++) { const X = x + (i + .5 - n / 2) * 1.3, g = pick([N.pink, N.cyan, N.violet, N.green]); f('box', X, y, z + deep * .62, .9, 1.9, .8, 'plain', jit(g.map(v => v * .3 + .02), .1), { near: 220 }); f('box', X, y + .95, z + deep * .62 - .43, .7, .7, .06, 'screen', [1, 1, 1], { near: 320 }); } }
    else { f('fwares', x, y + .1, z + deep - .5, w - .7, h * .82, .7, 'plain', jit(pick(WARES), .25), { near: 420 }); for (const q of [-1, 1]) f('fwares', x + q * (w / 2 - .42), y + .1, z + deep * .58, deep * .62, h * .74, .42, 'plain', jit(pick(WARES), .25), { turn: q * PI / 2, near: 260 }); if (kind !== 'food') f('box', x + rnd(-.15, .15) * w, y, z + deep * .32, w * rnd(.4, .62), 1.0, .7, 'plain', jit(pick(WARES), .3), { near: 320 }); }
    if (kind === 'glass') f('tglaze', x, y, z, w - .2, h, .1, 'plain', IRON, { near: 260 });
    if (kind === 'cage') f('tgrille', x, y, z - .02, w - .2, h, .05, 'plain', IRON, { near: 200 });
    if (kind === 'food') { f('box', x, y, z - .5, w * .7, .95, .8, 'plain', jit(pick(WARES), .3), { near: 420 }); f('box', x, y + .24, z - .906, w * .64, .04, .054, 'plain', [.42, .24, .10], { near: 220 }); for (let i = 0; i < 3; i++) f('tlant', x + (i - 1) * w * .32, y + h - .75, z - .55, .5, .62, .5, 'glow', pick([N.red, N.red, N.orange, N.gold]), { seed: 1.5, near: 420 }); }
    if (kind === 'food' || kind === 'games') nightCounter(f, x, y, z, w, h, kind, c, deep);
    if (o.lit !== false) f.light(x, y + h * .6, z - .6, 15, warm, rnd(.6, 1)); if (rnd() < .16) f.person(x + rnd(-.3, .3) * w, y, z + deep * .55); return c;
  }
  // what hangs over a shop front
  function awning(f, x, y, z, w, mood, kind) {
    kind ||= pick(['barrel', 'cloth', 'cloth', 'plate', 'none']); const c = pick(mood);
    if (kind === 'barrel') { f('tarch', x, y, z - 1.35, w, 1.5, 2.8, 'glow', c, { seed: .16, near: 1500 }); f('tribs', x, y, z - 1.35, w, 1.5, 2.8, 'glow', c.map(v => .25 + v * .75), { seed: 2.3, near: 1100 }); f.light(x, y - .4, z - 1.6, 18, c, .8); return 1.6; }
    if (kind === 'cloth') f('fawn', x, y - .3, z - 1, w, 1.1, 2.1, 'plain', jit(pick([[.50, .05, .05], [.55, .33, .03], [.05, .22, .26], [.42, .06, .20], [.12, .12, .14]]), .2), { near: 700 }); if (kind === 'plate') { f('box', x, y, z - .8, w, .16, 1.7, 'plain', IRON, { near: 700 }); neon(f, x, y - .06, z - 1.62, w * .96, .07, .07, c, 2.4); } return .55; }
  const blade = (f, x, y, z, h, mood, q = -1) => { const c = pick(mood); if (rnd() < .5) sign(f, x, y, z + q * .75, .22, h, max(.8, h * .27), rnd() < .5 ? tone(c) : pick([[.62, .60, .55], [.65, .45, .05], [.30, .03, .05], [.03, .05, .22]])); else { f('box', x, y, z + q * .75, .26, h, 1.1, 'screen', c, { near: 1500 }); } f('box', x, y + h * .8, z + q * .2, .1, .1, .7, 'plain', IRON, { near: 300 }); f.light(x, y + h / 2, z + q * 1.4, 14 + h, c, .55 + h * .05); };
  // the bits that crust a wall between two heights: windows, boxes, balconies, coolers, pipes, tubes of light. dir -1 is the front, 1 the back.
  function crust(f, w, zf, y0, y1, mood, thick = 1, dir = -1) {
    const H = y1 - y0; if (H < 2) return; const m = round(w * H / 33 * thick), turn = dir > 0 ? PI : 0;
    for (let i = 0; i < m; i++) { const x = rnd(-.44, .44) * w, y = y0 + rnd(.02, .88) * H, t = rnd(), k = min(w * .5, rnd(1.4, 3.6)), z = zf;
      if (t < .30) { const h = min(1.7, y1 - y); if (rnd() < .42) f('tframe', x, y, z + dir * .14, k, h, .2, 'plain', DARK, { near: 420 }); f('box', x, y + .04, z + dir * .06, k - .08, h - .08, .1, 'glow', rnd() < .72 ? pick(WARM) : pick(mood), { seed: rnd(.25, 1.1), near: 1700 }); }
      else if (t < .46) f('fac', x, y, z + dir * .4, .95, .7, .75, 'plain', jit([.32, .32, .31], .25), { turn, near: 330 });
      else if (t < .60) { const e = rnd(.5, 1.5); f('box', x, y, z + dir * e / 2, k, min(rnd(1.8, 3.4), y1 - y), e, rnd() < .6 ? 'shanty' : 'mech', wall(), { near: 1300 }); }
      else if (t < .70) f('fbalc', x, y, z + dir * .55, k * 1.2, 1.1, 1.1, 'plain', IRON, { turn, near: 480 });
      else if (t < .80) f('fpipes', x, y0, z + dir * .3, 1.1, H, .5, 'plain', jit([.13, .11, .12], .3), { turn, near: 700 });
      else if (t < .90) { const c = pick(mood); rnd() < .5 ? neon(f, x, y, z + dir * .2, .09, min(rnd(2, 6), y1 - y), .09, c) : neon(f, x, y, z + dir * .2, k * 1.3, .09, .09, c); }
      else if (t < .95) f('fgreeb' + floor(rnd(3)), x, y, z + dir * .2, k, min(2.4, y1 - y), .5, 'mech', wall(), { turn, near: 700 });
      else sign(f, x, y, z + dir * .2, k * 1.1, k * .3, .2, tone(pick(mood))); }
  }
  // an advert screen on a face
  const board = (f, x, y, z, w, h, c = [1, 1, 1], o) => { f('box', x, y, z, w, h, .5, 'screen', c, { near: 4200, ...o }); const s = max(...c) - min(...c) > .3 ? c : pick([N.pink, N.cyan, N.violet, N.amber]); f.light(x, y + h / 2, z - 3, min(40, 14 + (w + h)), s, min(1.5, .5 + w * h / 90)); };
  // a tangle of tanks, sheds, masts on a roof
  const clutter = (f, w, d, y, mood) => { const n = round(w * d / 48); for (let i = 0; i < n; i++) { const x = rnd(-.38, .38) * w, z = rnd(-.34, .34) * d, t = rnd(); if (t < .3) f('cyl', x, y, z, 1.7, rnd(1.4, 2.4), 1.7, 'plain', jit([.20, .20, .22], .3), { near: 800 }); else if (t < .6) f('box', x, y, z, rnd(1.5, 3.4), rnd(1, 2.6), rnd(1.4, 3), 'shanty', wall(), { near: 1200 }); else if (t < .85) f('fac', x, y, z, 1.4, 1, 1.1, 'plain', [.28, .28, .28], { near: 420 }); else { f('fmast', x, y, z, 1.6, rnd(3, 7), 1.6, 'plain', IRON, { near: 900 }); } } if (rnd() < .3) { const c = pick(mood), x = rnd(-.2, .2) * w; sign(f, x, y + 1.4, -d * .3, min(w * .7, 7), min(w * .175, 1.75), .3, tone(c)); for (const q of [-1, 1]) f('box', x + q * w * .22, y, -d * .3, .12, 1.5, .12, 'plain', IRON, { near: 420 }); f.light(x, y + 2, -d * .3 - 1, 20, c, .7); } };
  // a whole building. w along the street, d deep, y0 to y1. o.back: shops and windows behind too. o.roof: leave the roof clear to walk on.
  function building(f, w, d, y0, y1, mood, o = {}) {
    const H = y1 - y0, zf = -d / 2, sh = min(H, rnd(3.4, 4.1)), deep = min(d * .5, 4.2), c = wall(), mat = rnd() < .5 ? 'shanty' : rnd() < .6 ? 'mech' : 'slab', big = { near: 4200 };
    f('box', 0, y0, (deep + .3) / 2, w, sh + .3, d - deep - .3, 'mech', c, big); // what stands behind the shops
    const n = w > 10.4 ? 2 : 1; for (let i = 0; i < n; i++) { const sw = w / n - .5, x = (i + .5 - n / 2) * w / n, k = shop(f, x, y0, zf + .15, sw, sh - .4, deep, mood, { lit: i === 0 || rnd() < .4 }); let up = y0 + sh - .1; const a = o.awn === 0 ? 'none' : awning(f, x, y0 + sh - .35, zf + .1, sw, mood, o.awn); up += a === 'none' ? .1 : a * .6; if (H > 6) sign(f, x, up, zf - .22, sw * .94, sw * .94 / 4, .3, rnd() < .55 ? tone(k) : pick([[.62, .60, .55], [.66, .46, .05], [.35, .03, .05], [.04, .06, .26]])); }
    for (let i = 0; i < n; i++) f('box', (i / n - .5) * (w - .4), y0, zf + .2, .4, sh, .7, 'plain', IRON, { near: 1200 });
    if (H < 6) return; let y = y0 + sh, top = y1, i = 0; // Let the band project beyond the cladding and start below its underside.
    f('box', 0, y - .038, 0, w + .056, .388, d + .5, 'plain', IRON, { near: 1600 });
    while (y < y1 - .5) { const last = y1 - y < 11, h = last ? y1 - y : rnd(5, min(12, y1 - y - 4)), tall = y - y0 > 14, ww = w * (i ? rnd(.80, 1) : 1), dd = d - (i ? rnd(0, .16) * d : .3), z = (d - dd) / 2 * (o.back ? .5 : 1), x = rnd(-.5, .5) * (w - ww), out = !o.flush && rnd() < .3 ? rnd(.4, 1.5) : 0;
      f('box', x, y, z - out / 2, ww, h, dd + out, i % 2 ? 'shanty' : mat, jit(c, .25), big); const face = z - dd / 2 - out; const g = { ...f }, F = Object.assign((m, X, ...r) => f(m, X + x, ...r), f, { light: (X, ...r) => f.light(X + x, ...r) });
      crust(F, ww, face, y + 1.2, y + h, mood, tall ? .75 : 1); if (o.back) crust(F, ww, z + dd / 2, y, y + h, mood, .32, 1);
      if (rnd() < .6) f('box', x, y + h - .4, z - out / 2, ww + .7, .4, dd + out + .7, 'plain', IRON, { near: 1500 }); if (rnd() < .28) neon(f, x, y + h - .5, face - .4, ww * .96, .12, .12, pick(mood), 2.4, { near: 3000 }); if (h > 7 && w > 7 && rnd() < (tall ? .55 : .2)) board(F, rnd(-.12, .12) * ww, y + h * .2, face - .4, ww * rnd(.4, .7), h * .62, rnd() < .5 ? [1, 1, 1] : pick(mood)); y += h; i++; }
    if (H > 8 && rnd() < .72) blade(f, (rnd() < .5 ? -1 : 1) * (w / 2 - .4), y0 + sh + rnd(.6, 1.6), zf - .3, min(H - sh - 2, rnd(3.5, 9)), mood);
    if (o.side) for (const q of [-1, 1]) for (let j = 0; j < 2 + H / 14; j++) neon(f, q * (w / 2 + .1), y0 + rnd(3, H - 3), rnd(-.4, .4) * d, .1, .1, rnd(1.5, 4), pick(mood));
    if (!o.roof) clutter(f, w * .9, d * .9, y1, mood); return y1;
  }
  return { wall, sign, tone, neon, shop, awning, blade, crust, board, clutter, building, DARK, IRON };
}
