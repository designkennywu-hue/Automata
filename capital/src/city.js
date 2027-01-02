import {forecourt} from './canal-courts.js';
import {exchange} from './exchange.js';
import {canalPylons, pylons, towerBase} from './canal-structures.js';
// The Capital: one gesture, eight kilometres long. North to south (+z is south):
// the Square, the ramparts, the cliff, the sunken city, the river in the air, and the Gate that faces it all.
import { height, edgeN, edgeS, PAVED } from './land.js'; import { planDeep, buildDeep } from './canalcity.js'; import { quarters } from './quarters.js'; import { district, lie, TRENCH } from './district.js'; import { blocks } from './blocks.js'; import { filler } from './filler.js'; import { raise, MESH } from './meshes.js'; import { roads } from './roads.js'; import { outerWorld, RAIL } from './outerworld.js';
export const PLAN = { cliffN: 3000, cliffS: 5600, floor: -320, gate: 7700, canal: x => 4320 + 480 * Math.sin(x / 1900), water: -151 };
const BLACK_TOWER = false; // the dark tower behind the Gate, taken down on request
export function buildCity({ put, box, glow, light, rnd, pick, cold, warm, oldTown }) {
  const P = PLAN, F = P.floor, PI = Math.PI, pale = [.36, .352, .335], bone = [.43, .418, .395], grey = [.36, .365, .365], dim = [.20, .21, .215], ink = [.045, .05, .055], red = [.27, .045, .035];
  // place things in the frame of something turned: +x is its front
  const frame = (x, z, a) => { const c = Math.cos(a), s = Math.sin(a); return (mesh, lx, y, lz, w, h, d, mat, col, o = {}) => put(mesh, x + lx * c + lz * s, y, z + lz * c - lx * s, w, h, d, mat, col, { ...o, rot: a + (o.turn || 0) }); };
  const wave = (x, z) => .5 + .5 * Math.sin(x * .0041 + 2 * Math.sin(z * .0023)) * Math.sin(z * .0052 + 1.7 * Math.sin(x * .0031));

  // ---- the sunken city's streets come first, so the great things down there can be given whole blocks
  const D = planDeep(P.canal, F), room = (k, half) => { const s = D.spots[k]; return [s.x, s.z, Math.min(half, s.r - 3)]; }, spread = (k, w) => { const s = D.spots[k]; if (!s) return null; s.used = s.w * .68; return [s.x, s.z, s.w]; };

  // how far the cliff may come out before it meets the city below
  const edge = {}; for (const b of D.blocks) for (const q of b.p) { const k = Math.floor(q[0] / 40); (edge[k] ??= [1e9, -1e9]); edge[k][0] = Math.min(edge[k][0], q[1]); edge[k][1] = Math.max(edge[k][1], q[1]); } for (const l of [...D.roads.map(r => [r.p, r.half + 4]), ...D.streets.map(r => [r.p, r.w / 2 + 1]), ...D.H.lines.map(l => [l.xz, l.half + 6])]) for (const q of l[0]) { if (q[1] < 2760 || q[1] > 5700) continue; const k = Math.floor(q[0] / 40); (edge[k] ??= [1e9, -1e9]); edge[k][0] = Math.min(edge[k][0], q[1] - l[1]); edge[k][1] = Math.max(edge[k][1], q[1] + l[1]); }
  const reach = (x, w, s) => { let m = 999; for (let k = Math.floor(x / 40) - 1; k <= Math.floor((x + w) / 40) + 1; k++) if (edge[k]) m = Math.min(m, s > 0 ? edge[k][0] - Math.max(edgeN(k * 40), edgeN(k * 40 + 40)) : Math.min(edgeS(k * 40), edgeS(k * 40 + 40)) - edge[k][1]); return Math.max(8, m - 8); };

  // ---- the land, from the finished map; laid stone only where the city wants the ground dead flat
  put('land', 0, 0, 0, 1, 1, 1, 'rock', bone); for (let i = 0; MESH['land' + i]; i++) put('land' + i, 0, 0, 0, 1, 1, 1, 'rock', bone, { at: MESH['land' + i].at });
  { const T = TRENCH, E = 20, lay = (a, b, c, d, col) => box((a + b) / 2, -4, (c + d) / 2, b - a, 4, d - c, 'paving', col); PAVED.forEach(([a, b, c, d], i) => { const col = i ? [.17, .17, .168] : [.16, .165, .168]; if (c < T.z && d > T.z) { lay(a - E, b + E, c - E, T.z - T.half, col); lay(a - E, b + E, T.z + T.half, d, col); lay(a - E, -T.x, T.z - T.half, T.z + T.half, col); lay(T.x, b + E, T.z - T.half, T.z + T.half, col); } else lay(a - E, b + E, c - (i === 2 ? 0 : E), d + E, col); }); box(0, F - 4, 4225, 15000, 4, 3150, 'paving', [.15, .15, .148]); put('cyl', -1290, -2, 330, 900, 2.05, 820, 'paving', [.24, .22, .185]); }

  // ---- the ramparts: walls people live in, with feet like claws
  function bay(x, z, a, W, H, D, foot, lit) { const p = frame(x, z, a), t = rnd(.19, .235), c = [t, t * 1.02, t * 1.02], cut = H * rnd(.46, .64), rise = rnd() < .4 ? rnd(10, 60) : 0;
    // the wall itself is blind stone, ribbed and stained; only the flats let into its sheltered face have windows
    p('box', -D / 2, 0, 0, D, H + rise, W + .5, 'stone', [.29, .295, .29]); for (const q of [-1, 1]) { p('box', 7, 0, q * W * .27, 18, H + rise * .5 + 6, 7, 'stone', grey); p('box', 3, 0, q * W * .485, 12, H + 14, 5, 'stone', dim); }
    const home = [.30, .285, .26]; p('box', 1.2, 40, 0, 4, cut - 46, W * .34, 'plaster', home); p('box', 6.5, cut, 0, 15, H - cut + rise - 12, W * .47, 'plaster', home); p('box', 6.5, H + rise - 12, 0, 17, 12, W * .5, 'stone', grey); p('box', 9, cut - 6, 0, 22, 6, W * .53, 'stone', grey); if (rnd() < .6) p('box', 5, H * rnd(.7, .9), 0, 20, 5, W * .98, 'stone', grey);
    p('box', -D - 5, 0, 0, 22, H * .93, W * .26, 'stone', grey); p('rake', -D - 26, 0, 0, 46, H * .42, W * .20, 'stone', grey, { turn: PI }); p('box', -D - 2, H * .62, 0, 8, 7, W + .4, 'stone', dim); p('box', -D - 2, H + rise - 26, 0, 10, 16, W + .4, 'stone', dim); p('box', -D - 1, 0, 0, 14, 26, W + .4, 'stone', dim); for (const q of [-1, 1]) p('box', -D - .4, H * .70, q * W * .32, 1.2, H * .14, 2.6, 'plain', ink);
    p('flare', foot / 2, 0, 0, foot, H * .37, W * .33, 'stone', [.33, .335, .335]); p('box', 13, 0, 0, 26, 15, W * .98, 'stone', dim); p('box', foot * .9, 0, 0, foot * .24, 12, W * .37, 'stone', dim);
    for (let i = -2; i <= 2; i++) p('box', foot * 1.022, 1, i * W * .055, .6, 8, W * .036, 'glow', [1, .55, .22], { seed: 3.6 }); if (lit) { const c0 = Math.cos(a), s0 = Math.sin(a); light(x + (foot + 16) * c0, 9, z - (foot + 16) * s0, 85, [1, .5, .2], 2100, { soft: 40 }); } }
  for (const q of [-1, 1]) { for (let i = 0; i < 23; i++) bay(q * 430, 760 + i * 92, q < 0 ? 0 : PI, 92, 640 + 40 * Math.sin(i * 1.3), 150, 84, i % 3 === 1 && i < 15); for (let i = 0; i < 4; i++) bay(q * (98 + i * 92), 2872, PI / 2, 92, 660, 120, 60, i === 0);
  }
  // the valley floor between them: lamps, a few old housing blocks, a bus
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 16; j++) { if (!i) continue; const x = i * 92, z = 800 + j * 122 + (i & 1) * 40; box(x, 0, z, .7, 17, .7, 'plain', ink); glow(x, 17, z, 2.6, .9, 1.2, [1, .6, .28], 13); if (j < 7 && (i + j) % 3 === 0) light(x, 16, z, 60, [1, .55, .25], 900, { soft: 40 }); }
  const block = (x, z, L, a, h = 16) => { const p = frame(x, z, a); p('box', 0, 0, 0, 13, h, L, 'plaster', [.33, .325, .30]); p('box', 0, h, 0, 13.8, .9, L + .8, 'stone', dim); for (let i = 0; i < L / 16; i++) p('box', rnd(-3, 3), h + .9, rnd(-.45, .45) * L, 3, 2.2, 4, 'plain', dim); };
  for (const [x, z, L, a] of [[250, 830, 96, .06], [292, 905, 120, .06], [214, 935, 70, .06 + PI / 2], [262, 1010, 130, .06], [308, 1075, 88, .06], [226, 1110, 84, .06], [276, 1190, 110, .06 + PI / 2], [240, 1262, 96, .06], [-262, 1530, 110, -.05], [-300, 1610, 96, -.05], [-238, 1660, 80, -.05 + PI / 2], [-276, 1740, 120, -.05]]) block(x, z, L, a);
  for (const [x, z] of [[-128, 930], [150, 1330], [-90, 1900]]) { box(x, .6, z, 2.7, 2.9, 11.5, 'plain', [.42, .33, .14]); glow(x, 2, z - 5.9, 2.2, .8, .2, [1, .8, .5], 6); }

  // ---- the red road, straight as a verdict
  const avenue={p:[[0,640],[0,P.cliffS+4],[0,7966]],w:66,heights:[1,1,.42],bridge:true,avenue:true};
  { const z0 = avenue.p[0][1], z1 = avenue.p[1][1]; box(0, -.2, (z1 + 7966) / 2, 66, .62, 7966 - z1, 'stone', red, { seed: .77 }); for (const q of [-1, 1]) box(q * 34, -.2, (z1 + 7966) / 2, 2, .5, 7966 - z1, 'stone', bone); box(0, -26, (z0 + z1) / 2, 66, 27, z1 - z0, 'stone', red, { seed: .77 }); for (const q of [-1, 1]) { box(q * 38, -26, (z0 + z1) / 2, 10, 32, z1 - z0, 'stone', bone); for (let z = 3080; z < P.cliffS; z += 64) box(q * 38, 6, z, 6, 9, 6, 'stone', pale); }
    for (const [z, u] of D.slim) { for (const x of u) { box(x, F, z, 11, -F - 46, 11, 'raw', pale); put('splay', x, -48, z, 24, 14, 26, 'raw', bone); } box(0, -40, z, 150, 14, 24, 'stone', bone); } for (const z of D.legs) { box(0, F, z, 52, -F - 26, 26, 'stone', pale); for (const a of [0, PI]) { const p = frame(0, z, a); p('flare', 58, F, 0, 76, 190, 22, 'stone', bone); } box(0, -44, z, 96, 18, 40, 'stone', bone); } }

  // ---- the river in the air
  { let n = 0; for (let x = -11000; x < 11000; x += 58) { const z = P.canal(x), dz = P.canal(x + 1) - P.canal(x - 1), a = Math.atan2(2, dz), p = frame(x, z, a), L = 58 * Math.hypot(2, dz) / 2 + 3, y = P.water;
      const at = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z + v * Math.cos(a) - u * Math.sin(a)], shut = (u,w,d=L) => D.corridors.blocked(...at(u,0),a,w*2,d,1.5), thin = Math.abs(x)<7500 && D.corridors.blocked(x,z,a,96,L,4.5);
      if (!thin) p('box', 0, F, 0, 96, y - F - 26, L, 'stone', pale);
      else if (!D.corridors.elevated.overlaps(x,z,a,104,L,3,F+8,y-17)) {
        // A continuous lintel makes the crossing readable from the street.
        // Nothing descends into the swept width of the lower road.
        const soffit=F+18;
        p('box',0,soffit,0,96,y-26-soffit,L,'stone',pale);
        for (const q of [-1,1]) {
          p('box',q*48,soffit,0,1.8,3.5,L,'raw',grey);
          p('box',q*49,soffit+.4,0,.28,.65,L-1,'plain',ink);
          for(let v=-24;v<=24;v+=8)
            p('box',q*49.18,soffit+.6,v,.09,.28,3.9,'glow',[1,.62,.19],{seed:3});
        }
        for(let u=-42;u<48;u+=14) {
          p('box',u,soffit-.7,0,1.4,.72,L,'raw',dim);
          for(const v of [-19,-6,6,19]) p('box',u,soffit-.84,v,.54,.15,6,'glow',[.92,.84,.64],{seed:3});
        }
      } else for (const u of [-78, -45, -15, 15, 45, 78]) if (!shut(u,5.5,14) &&
                !D.corridors.elevated.overlaps(...at(u,0),a,26,40,2,y-48,y-25)) {
        p('box', u, F, 0, 11, y - F - 40, 14, 'raw', pale);
        p('splay', u, y - 42, 0, 26, 15, 40, 'raw', pale);
      }
      p('box', 0, y - 28, 0, 186, 26, L, 'stone', bone); p('box', 0, y - 2, 0, 152, 2, L, 'water', [.012, .035, .055]);
      for (const q of [-1, 1]) { p('box', q * 86, y - 2, 0, 20, 15, L, 'stone', bone); p('box', q * 97, y + 5, 0, 5, 11, L, 'stone', grey); if (Math.abs(x)>7500 || (Math.abs(x-5230)>115 && !pylons.some(([px])=>Math.abs(px-x)<150) && !shut(q*124,79,22))) {
        const point=(u,v)=>{const [X,Z]=at(q*u,v); return [X,0,Z];};
        D.bases.add(point(45,-11),point(203,-11),point(203,11),point(45,11));
        p('flare', q * 124, F, 0, 158, y - F - 8, 22, 'stone', n % 2 ? bone : pale, { turn: q > 0 ? 0 : PI }); } for (let k = 0; k < 7; k++) p('box', q * rnd(80, 93), y + 13, rnd(-.5, .5) * L, 2, 1.6, 4.6, 'plain', pick([[.5, .5, .5], [.08, .09, .1], [.3, .05, .04], [.3, .32, .34]])); } n++; }
    // two raked pylons, and the freighters that pass between them
    canalPylons(D,frame,pale,bone,ink);
    for (const x of [-4700, -2500, -1420, -330, 700, 2300, 4100]) { const z = P.canal(x), a = Math.atan2(2, P.canal(x + 1) - P.canal(x - 1)) + (x % 3 ? 0 : PI), p = frame(x, z, a), y = P.water; p('blade', 0, y - 10, 0, 48, 34, 330, 'plain', x % 2 ? [.05, .07, .11] : [.13, .035, .03]); p('box', 0, y + 6, 24, 44, 11, 250, 'plain', [.05, .065, .10]); for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) { const n = Math.floor(rnd(2, 7)); for (let k = 0; k < n; k++) if (j !== 10) p('box', (i - 2.5) * 7, y + 17 + k * 5.4, -92 + j * 16, 6.6, 5.1, 14.6, 'plain', pick([[.32, .07, .04], [.06, .13, .22], [.30, .31, .31], [.33, .18, .05], [.05, .17, .14], [.12, .13, .14]])); } p('box', 0, y + 17, 69, 45, 50, 12, 'plaster', [.62, .62, .6]); p('box', 0, y + 67, 69, 52, 6, 9, 'plain', [.6, .6, .58]); } }

  // ---- towers standing in the cloud, tied together by bridges
  { const T = [[1500, 3330, 760, 92], [1890, 3620, 1080, 128], [2300, 3360, 640, 86], [2620, 3760, 900, 104], [3050, 3420, 1220, 134], [3460, 3830, 700, 92], [3900, 3520, 980, 110], [2140, 4080, 560, 78], [3000, 4180, 620, 84], [4420, 3860, 840, 100], [4950, 3500, 1100, 124], [5400, 4000, 720, 90]]; for (let i = 0; i < 12; i++) { const q = spread('t' + i, T[i][3]); if (q) T[i] = [q[0], q[1], T[i][2], q[2]]; }
    for (const [idx,[x,z,H,w]] of T.entries()) {
      const a=pick([0,.06,-.05]), p=frame(x,z,a);
      const rise=towerBase(D,frame,x,z,a,w,pale,ink);
      D.spots['t'+idx].rise=rise;
      const sl = (lx, y, lz, ww, h, d, c = grey) => p('box', lx, F + Math.max(y,rise), lz, ww, h-Math.max(0,rise-y), d, 'stone', c); sl(0, 0, 0, w, H, w * .8); sl(-w * .42, 0, w * .12, w * .44, H * rnd(.62, .86), w * .7, pale); sl(w * .34, 0, -w * .3, w * .56, H * rnd(.7, .93), w * .5, pale); sl(w * .1, H * .86, w * .1, w * .6, H * .22, w * .56, grey); const m = H * rnd(.55, .7); sl(-w * .14, m, w * .30, w * .98, H * .24, w * .52, pale); sl(w * .2, m - 26, w * .24, w * 1.12, 9, w * .8); sl(-w * .52, H * .42, 0, w * .4, H * .09, w * .92, grey);
      for (let i = 0; i < 7; i++) { const e = pick([-1, 1]), yy = H * rnd(.38, .98), hh = H * rnd(.04, .13); sl(e * w * rnd(.42, .62), yy, rnd(-.2, .3) * w, w * rnd(.3, .6), hh, w * rnd(.4, .9), pick([grey, pale, dim])); } for (let i = 0; i < 9; i++) p('box', (i - 4) * w * .1, F + H * .62, w * .57, w * .035, H * .16, 3, 'plain', ink); for (let i = 0; i < 5; i++) p('box', rnd(-.42, .42) * w, F + H * rnd(.3, .9), w * (i < 3 ? .565 : -.41), rnd(3, 8), rnd(14, 90), 1.4, 'plain', ink); for (const e of [-.09, .13]) p('box', e * w, F+rise, w * .405, 2.4, H-rise, 2, 'plain', ink); for (let i = 0; i < 16; i++) p('cyl', rnd(-.2, .4) * w, F + H * 1.08, rnd(-.16, .36) * w, .9, rnd(9, 24), .9, 'plain', ink); for (let i = 0; i < 5; i++) p('box', rnd(-.3, .3) * w, F + H * rnd(.45, .95), w * .568, rnd(6, 14), 3, 1, 'glow', [1, .66, .36], { seed: 1.6 }); }
    for (const [i, j, y] of [[0, 1, 120], [1, 2, 60], [1, 3, 260], [3, 2, 90], [3, 4, 330], [4, 5, 130], [5, 6, 90], [6, 9, 210], [9, 10, 300], [10, 11, 150], [3, 7, 20], [3, 8, 60], [5, 8, 30], [1, 7, 10]]) { const [x0, z0] = T[i], [x1, z1] = T[j], L = Math.hypot(x1 - x0, z1 - z0), p = frame((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0)); p('box', 0, y, 0, 24, 26, L, 'stone', grey); for (const q of [-1, 1]) p('box', q * 13, y - 3, 0, 4, 35, L, 'stone', pale); for (let k = 1; k < L / 70; k++) p('box', 0, y - 9, -L / 2 + k * 70, 34, 38, 9, 'stone', grey); } }

  // ---- the Gate: a clock with one hand, and a city that climbed its sides
  { const z = P.gate, W = 1080, D = 400, H = 1900, ow = 260, oh = 960, f = z - D / 2, lw = (W - ow) / 2; for (const q of [-1, 1]) { box(q * (ow + lw) / 2, 0, z, lw, H, D, 'stone', bone); box(q * (W / 2 - 38), 0, f - 12, 76, H - 60, 40, 'stone', bone); box(q * (ow / 2 + 30), 0, f - 8, 60, H - 330, 30, 'stone', pale); box(q * (ow / 2 + 88), 0, f - 4, 18, H - 380, 16, 'stone', bone); for (let i = 0; i < 6; i++) box(q * (ow / 2 - 7), 0, f + 50 + i * 62, 18, oh, 22, 'stone', pale); }
    box(0, oh, z, ow + 4, H - oh, D, 'stone', bone); box(0, H, z, W + 46, 42, D + 60, 'stone', pale); box(0, H - 120, f - 12, W - 60, 60, 44, 'stone', pale); box(0, H - 330, f - 10, ow + 250, 40, 40, 'stone', bone); box(0, H - 260, f - 5, W - 230, 14, 20, 'stone', pale); box(0, oh - 6, f - 6, ow + 116, 22, 30, 'stone', pale);
    put('disc', 0, 1010, f - 22, 372, 372, 34, 'stone', [.44, .455, .46]); put('ring', 0, 990, f - 40, 412, 412, 60, 'stone', bone); put('cone', 0, 1196, f - 44, 17, 176, 12, 'plain', ink); put('taper', 0, 1075, f - 44, 12, 121, 8, 'plain', ink); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; box(Math.sin(a) * 158, 1192 + Math.cos(a) * 158, f - 42, 8, 8, 6, 'plain', ink); }
    if (BLACK_TOWER) { box(690, 0, z + 520, 380, 3700, 380, 'stone', [.045, .05, .058]); box(690, 3700, z + 520, 290, 150, 290, 'plain', ink); box(960, 0, z + 520, 170, 2500, 250, 'stone', [.05, .055, .062]); box(690, 2900, z + 520, 470, 60, 430, 'plain', ink); glow(690, 3850, z + 520, 6, 70, 6, [1, .12, .06], 9); }
    for (let i = 0; i < 17000; i++) { const q = rnd() < .5 ? -1 : 1, d = -Math.log(1 - rnd() * .985) * 175, dz = (rnd() + rnd() - 1) * 520, x = q * (W / 2 - 8 + d), k = Math.exp(-d / 190) * Math.max(0, 1 - Math.abs(dz) / 640), h = 1120 * k * rnd(.55, 1) + rnd(14, 50), w = rnd(9, 26), kk = rnd(.62, 1.05), c = bone.map(v => v * kk), g = Math.min(0, height(x, z + dz)) - 1; box(x, g, z + dz, w, h - g, w * rnd(.7, 1.3), rnd() < .5 ? 'plaster' : 'stone', c); if (rnd() < .3) box(x + rnd(-4, 4), h, z + dz, w * .5, rnd(8, 40), w * .5, 'stone', c); if (rnd() < .05) put('cone', x, h, z + dz, w * .5, rnd(30, 80), w * .5, 'stone', c); }
    for (let i = 0; i < 700; i++) { const x = rnd(-.5, .5) * W, w = rnd(12, 40); box(x, H + 42, z + rnd(-.5, .5) * D, w, rnd(8, 70) * (1 - Math.abs(x) / W), w, 'plaster', bone.map(v => v * (.75 + .25 * Math.abs(Math.sin(i * 7.7))))); } }

  // ---- everyone else: streets, terraces, blocks and yards, each quarter with its own trade
  const K = { put, box, glow, light, rnd, pick, free: null, plain: (x, z) => z > P.cliffN && z < P.cliffS ? F : Math.abs(z - TRENCH.z) < TRENCH.half && Math.abs(x) < TRENCH.x ? TRENCH.y : 0 }, Q = quarters(K), kit = K.kit = Q.kit = blocks(K, Q), R = roads(K, Q), q3 = v => 8 * Math.ceil(v / 8) + .3, top = (x, z, r) => { let m = 0; for (let i = 0; i < 16; i++) for (const k of [.5, 1]) m = Math.max(m, height(x + Math.cos(i / 8 * PI) * r * k, z + Math.sin(i / 8 * PI) * r * k)); return m; }; const fillers = Q.filler = filler(K, Q); K.fill = fillers.fill; K.relic = (p, y, q) => fillers.PAT[pick(['ring', 'block', 'block', 'pocket'])](p, y, { ...q, name: 'old' }, 1); K.street = R.street;
  // the overhead line crosses the old quarter: where it runs above the street, houses leave it room
  const rail = new Map(); for (const [, , p] of RAIL) for (let i = 0; i + 3 < p.length; i += 3) for (let k = 0; k < 4; k++) { const x = p[i] + (p[i + 3] - p[i]) * k / 4, z = p[i + 2] + (p[i + 5] - p[i + 2]) * k / 4; if (Math.abs(x) < 1500 && z > 5600 && z < 7200 && lie(x, z) < 17) { const q = Math.floor(x / 30) * 1000 + Math.floor(z / 30); rail.has(q) ? rail.get(q).push([x, z]) : rail.set(q, [[x, z]]); } } K.route = (x, z, r = 0) => { const n = Math.ceil((r + 6) / 30), i = Math.floor(x / 30), j = Math.floor(z / 30); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const q of rail.get((i + a) * 1000 + j + b) || []) if (Math.hypot(q[0] - x, q[1] - z) < r + 6) return true; return false; };
  const FIXED = 3; rnd.from(FIXED * 48271 + 11); district(K, Q); // first of all, so nothing built later can disturb the ways through it
  const great = []; const claim = (x, z, r, build, floor) => { const y = floor ?? q3(top(x, z, r) + 1); Q.reserve((a, b, m) => Math.hypot(a - x, b - z) < r + m, y); great.push([x, z, r, y]); Q.place(x, z, r, y); build(x, z, y + .06); }, one = (kind, a, k) => (x, z, y) => kit.landmark(kind, x, z, y, great.at(-1)[2], a, k);
  { const at = (k, r, build) => { const [x, z, q] = room(k, r); D.spots[k].used = q; claim(x, z, q, build(q / r, q), F + .55); }; at('pool', 120, () => (x,z,y) => {
    Q.exchange = exchange(D.spots.pool,D.streets,y,put,light);
    // Keep the fixed legacy pool's 98 draws reserved in the shared city stream.
    // The exchange has independent seeds, so changes cannot reroll distant blocks.
    for(let i=0;i<98;i++) rnd();
  }); at('balconies',130,(k,r)=>(x,z,y)=>{
    one('balconies',.1,1.5*k)(x,z,y);
    forecourt(Q.frame,x,z,y,r,false);
  });
  at('arena',100,(k,r)=>(x,z,y)=>{
    Q.arena(x,z,y,90*k,.9,30*k);
    forecourt(Q.frame,x,z,y,r,true);
  }); } Q.reserve(D.inside);
  Q.reserve((x, z, r) => Math.hypot((x + 1290) / 440, (z - 330) / 400) < 1 + r / 400, .3);
  // the sunken city, from the finished map
  const deep = Q.deep = buildDeep(D, { put, barriers: Q.barriers=[] }); for (const p of deep.floor) Q.ground.add(p, D.level + .15); globalThis.DEEPLOG = deep.log;
  // the relic town: rings and spokes inside its round wall
  { const cx = -1290, cz = 330, old = { t: Q.TRADES.old, wall: [.42, .37, .29], roof: [.24, .084, .052] }, walls = [[.42, .37, .29], [.45, .38, .27], [.38, .34, .28], [.43, .32, .22]], P2 = (a, r) => [cx + Math.cos(a) * r * 1.0, cz + Math.sin(a) * r * .9]; K.free = null; const hold = Q.clear; for (let k = 0; k < 7; k++) { const r0 = 74 + k * 46, r1 = r0 + 46, n = Math.max(4, Math.round(2 * PI * (r0 + 23) / 66 / 4) * 4); for (let i = 0; i < n; i++) { const w = 2 * PI / n, a0 = i * w, a1 = a0 + w, main = i % (n / 4) === 0, last = i % (n / 4) === n / 4 - 1, g = 2.4 / r0; const poly = [P2(a0 + g * (main ? 3 : 1), r0 + 2.6), P2(a0 + g * (main ? 3 : 1), r1 - 2.6), P2(a1 - g * (last ? 3 : 1), r1 - 2.6), P2(a1 - g * (last ? 3 : 1), r0 + 2.6)].reverse(); Q.relic(poly, 0, { ...old, wall: pick(walls) }); } } }
  // ---- everything beyond the canyon floor
  const O = Q.outer = outerWorld({ put, light, barriers: Q.barriers, canalH:D.H, canalGround:D.corridors.ground, reachN: reach, reachS: reach }, Q); globalThis.WORLDLOG = O.log;
  Q.walls = Q.skirt((x, z) => Math.abs(z - TRENCH.z) < TRENCH.half && Math.abs(x) < TRENCH.x ? TRENCH.y : height(x, z)); Q.links = fillers.links(9.6); for (const [i, c] of [[.075, .10, .045], [.095, .105, .055], [.058, .085, .044]].entries()) if (fillers.lawns[i].length) { raise(fillers.lawns[i], 'lawn' + i); put('lawn' + i + 'top', 0, 0, 0, 1, 1, 1, 'leaf', c, { seed: .5 }); }
  Q.crossings = R.streets(); if (R.paths.length) R.finish(); Q.traffic = R.traffic(); deep.move(Q.traffic.tables, Q.traffic.movers); O.move(Q.traffic.tables, Q.traffic.movers); Q.routes = R.paths; Q.blocks = kit.log;
  // names for the finder, and the map beside it
  Q.named = [['The Square', 0, 100], ['The Gate', 0, 7480], ['Canal', 0, 4320], ['Round town', -1290, 330], ...great.map((g, i) => [['Sunken pool', 'Balconies', 'Small arena'][i] || 'Landmark ' + (i + 1), g[0], g[1]]), ...O.places, ...deep.places.map(p => ['Canal city, ' + p[0][0].toLowerCase() + p[0].slice(1), p[1], p[2]])].sort((a, b) => a[0] < b[0] ? -1 : 1);
  Q.map = { avenue, canal:P.canal, waterLevel:P.water, cells: [...deep.cells, ...O.cells], lines: [...deep.lines, ...O.lines], x0: -7800, z0: -4200, size: 16000 };
  Q.finish(); return Q;
}
