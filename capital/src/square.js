import { DRONE } from './drone-mesh.js'; import { PARTS } from './models.js'; import { MESH } from './meshes.js'; import { buildCity } from './city.js';
// The Square: what stands where. Metres; the great wall is north (-z), the avenue runs south (+z).
export const MAT = { plain: 0, stone: 1, office: 2, paving: 3, hull: 4, tile: 5, person: 6, glow: 7, shopSign: 7 + 64, banner: 8, plaster: 9, ash: 10, water: 11, rock: 12, road: 13, vehicle: 14, leaf: 15, raw: 1 + 64, ribs: 1 + 128, ribbon: 2 + 64, slots: 2 + 128, brick: 9 + 64 };
const SMOOTH = 16, SHIP = 32;
export const WALL = { w: 430, h: 262, z: -470, d: 84 };
export function buildSquare(seed = 7, every = false) {
  let s = seed * 7919 + 13; const rnd = (a = 1, b) => { s = (s * 16807) % 2147483647; const r = s / 2147483647; return b === undefined ? r * a : a + r * (b - a); }, pick = a => a[Math.floor(rnd(a.length))];
  rnd.from = v => { s = v; }; // start a fresh sequence, so one area cannot disturb another
  function tag(batch,key,index,n){
    if(!batch[key]||batch[key].length<=n/12){
      const grow=new Uint32Array(batch.d.length/12);
      if(batch[key])grow.set(batch[key]);
      batch[key]=grow;
    }
    if(index>=0)batch[key][n/12]=index+1;
  }
  const by = {}, lights = [], pillars = [], crowd = [], solids = [], whole = [];
  const put = (mesh, x, y, z, w, h, d, mat, col, o = {}) => { if (!mesh.startsWith('drone') && x > -1500 && x < 1500 && z > 5560 && z < 7300 && w < 5000 && mat !== 'glow' && !o.ship) solids.push([mesh, x, y, z, o.rot || 0, w, h, d]); if (every && mat !== 'ash' && !o.ship && !o.mover) whole.push([mesh, x, y, z, o.rot || 0, w, h, d, mat]); const size = Math.max(w, h, d), big = o.flat || o.mover || /land|street|kerb|deck|lane|zebra|great|drone|lawn/.test(mesh) || o.ship || mat === 'ash' || w > 500 || d > 500 || h > 700, near = mat === 'ash' ? '' : mat === 'leaf' ? (size > 8.5 ? 4200 : 2000) : size < 1.6 ? 520 : size < 3.2 ? 950 : size < 7 ? 2000 : size < 11 ? 4200 : '', key = o.detail ? mesh + '@' + Math.floor(x/96) + '@' + Math.floor(z/96) + '@100@tenant' : big ? mesh + (o.mover ? '#m' : '') : o.deep ? mesh + '@' + Math.floor(x / 450) + '@' + Math.floor(z / 450) + '@' + near + '@d' : mesh + '@' + Math.floor(x / 900) + '@' + Math.floor(z / 900) + '@' + near; let a = by[key]; if (!a) { a = by[key] = { d: new Float32Array(big ? 12 : 96), n: 0, at: o.at }; } if (a.n + 12 > a.d.length) { const q = new Float32Array(a.d.length * 2); q.set(a.d); a.d = q; } const q = a.d, n = a.n; a.n += 12;
    // Packed draw order differs from generator order. Keep the CPU lookup
    // aligned with the batch without spending an extra GPU attribute.
    if(o.lotIndex>=0||a.lots) tag(a,'lots',o.lotIndex,n);
    if(o.caveLot>=0||a.caveLots) tag(a,'caveLots',o.caveLot,n);
    q[n] = x; q[n + 1] = y; q[n + 2] = z; q[n + 3] = o.rot || 0; q[n + 4] = w; q[n + 5] = h; q[n + 6] = d; q[n + 7] = MAT[mat] + (mesh === 'box' && mat !== 'ash' ? 0 : SMOOTH) + (o.ship ? SHIP : 0); q[n + 8] = col[0]; q[n + 9] = col[1]; q[n + 10] = col[2]; q[n + 11] = o.seed ?? rnd(); };
  const box = (...a) => put('box', ...a), light = (x, y, z, range, col, k, o = {}) => lights.push(x, y, z, range, col[0] * k, col[1] * k, col[2] * k, o.soft ?? 4, ...(o.dir || [0, 1, 0]), o.cone ?? -2);
  const stone = [.36, .37, .36], dark = [.17, .18, .18], pale = [.46, .465, .45], glow = (x, y, z, w, h, d, col, k, o) => box(x, y, z, w, h, d, 'glow', col, { seed: k, ...o }), warm = [1, .56, .24], cold = [.72, .9, 1];

  // Ground
  // The Wall: blank, unlit, too big. Nothing on it.
  { const { w, h, z, d } = WALL, f = z + d / 2, slab = [.27, .275, .275];
    box(0, 0, z, w, h, d, 'stone', slab, { seed: .31 }); for (const q of [-1, 1]) { box(q * (w / 2 + 9), 0, z + 5, 18, h + 1.5, d + 10, 'stone', [.33, .335, .33]); box(q * (w / 2 - 14), 0, f + 1, 2, h, 2, 'stone', dark); }
    glow(w / 2 + 4, 34, f + 10.4, 2.6, 118, .6, [1, .66, .40], 2.6); glow(w / 2 + 12, 40, f + 10.4, 1, 96, .6, [1, .60, .34], 1.6); light(w / 2 + 8, 80, f + 26, 120, warm, 1500, { soft: 200 });
    // a small sign of command on the roof line, and a spear of light hanging in the dark above it
    box(0, h, f - 8, 46, 6, 14, 'stone', dark); box(0, h + 6, f - 8, 16, 4, 8, 'stone', dark); put('cone', 0, h + 10, f - 8, 2.4, 26, 2.4, 'glow', cold, { seed: 5 }); glow(0, h + 58, f - 8, 5.6, 600, 5.6, [.70, .86, 1], 7);
    // the shut door
    box(0, 0, f + 3, 92, 36, 8, 'stone', [.30, .305, .30]); box(0, 0, f + 7.4, 82, 31, 1, 'plain', [.02, .022, .024]); for (const x of [-20.5, 0, 20.5]) box(x, 0, f + 8, 2, 31, 1.4, 'stone', stone); for (let i = 0; i < 34; i++) { const x = (i - 16.5) * 12.4; if (Math.abs(x) > 54) box(x, 12, f + 1, 1.1, 15, 2.4, 'plain', [.05, .054, .056]); }
    // the long platform and the one bright thing on it
    box(0, 0, f + 34, 540, 17, 56, 'stone', [.30, .305, .30]); box(0, 0, f + 66, 610, 5, 30, 'stone', dark); const y = 0, zf = f + 63; for (let i = 0; i < 44; i++) { const u = i / 43, ww = 58 + u * 62; for (const q of [-1, 0, 1]) glow(q * ww * .36, 1 + i * .37, zf + i * .08, ww * (q ? .28 : .44), .37, 1.2, [1, .90, .80], (q ? .42 : 1.5) * (.55 + 1.1 * (1 - u))); }
    put('taper', 0, 17, f + 58, 9, 6, 5, 'plain', [.03, .03, .03]); put('cone', 0, 23, f + 58, 1.5, 13, 1.5, 'glow', [1, .96, .9], { seed: 14 }); light(0, 12, f + 92, 190, [1, .92, .82], 9000, { soft: 300 }); light(0, 40, f + 40, 170, [1, .92, .82], 2600, { soft: 500 });
  }
  // Pillars of light standing on top of the two great stands
  for (const q of [-1, 1]) for (let i = 0; i < 14; i++) pillars.push(q * (WALL.w / 2 + 20 + i * 30), 168, WALL.z - 118 - (i % 2) * 3, 1);
  // Colonnades and the ministries behind them
  for (const q of [-1, 1]) {
    for (let i = 6; i < 25; i++) { const z = -372 + i * 35; box(q * 372, 0, z, 13, 58, 15, 'stone', stone); box(q * 372, 0, z, 17, 5, 19, 'stone', dark); if (i % 3 === 1) put('cloth', q * 364.4, 12, z, 9.5, 44, 1, 'banner', [.60, .57, .49], { rot: -q * Math.PI / 2 }); else if (i % 3 === 2) { glow(q * 364.9, 9, z, .5, 34, .7, cold, 2.4); } if (i % 4 === 0) { box(q * 349, 0, z, 5, 5.5, 5, 'stone', dark); put('cone', q * 349, 5.5, z, 3.4, 4.6, 3.4, 'glow', [1, .42, .12], { seed: 13 }); light(q * 347, 12, z, 95, [1, .5, .2], 2300, { soft: 24 }); } }
    box(q * 374, 58, 152, 26, 13, 664, 'stone', stone); box(q * 374, 71, 152, 32, 3, 672, 'stone', dark); box(q * 392, 0, 152, 12, 58, 652, 'stone', dark); glow(q * 357.4, 57.2, 152, .5, .8, 652, cold, .8);
    for (let i = 0; i < 6; i++) { const z = -320 + i * 146, h = 96 + (i % 2) * 34; box(q * 600, 0, z, 150, h, 122, 'office', [.25, .262, .265]); box(q * 600, h, z, 156, 5, 128, 'stone', dark); box(q * 610, h + 5, z, 96, 32, 78, 'office', [.22, .232, .238]); box(q * 610, h + 37, z, 100, 4, 82, 'stone', dark); for (let k = 0; k < 5; k++) box(q * 523, 0, z - 48 + k * 24, 7, h - 6, 7, 'stone', stone); if (i % 2) { put('taper', q * 610, h + 41, z, 34, 60, 34, 'stone', dark); glow(q * 610, h + 101, z, 1.6, 5, 1.6, [1, .1, .05], 14); } }
  }
  // the relic town keeps its own ground; everything beyond the Square comes from the finished map
  const oldTown = (x, z) => Math.hypot((x + 1290) / 440, (z - 330) / 400) < 1;
  // Old Nuremberg, kept inside its wall
  { const cx = -1290, cz = 330; for (const q of [-1, 1]) { box(cx - 34, 0, cz + q * 13, 15, 62, 15, 'plaster', [.36, .33, .28]); put('spire', cx - 34, 62, cz + q * 13, 16, 44, 16, 'plain', [.12, .20, .17]); } box(cx + 8, 0, cz, 70, 27, 27, 'plaster', [.36, .33, .28]); put('gable', cx + 8, 27, cz, 72, 22, 30, 'tile', [.26, .09, .055]);
    for (let i = 0; i < 56; i++) { const a = i / 56 * 6.283, x = cx + Math.cos(a) * 412, z = cz + Math.sin(a) * 372; box(x, 0, z, 47, 11, 4, 'plaster', [.33, .3, .26], { rot: -a + Math.PI / 2 }); if (i % 4 === 0) { put('cyl', x, 0, z, 11, 20, 11, 'plaster', [.36, .32, .27]); put('cone', x, 20, z, 14, 13, 14, 'tile', [.27, .09, .06]); } } light(cx - 10, 60, cz + 60, 330, warm, 16000, { soft: 900 }); }
  // The avenue: two ribbons of light all the way out
  for (const q of [-1, 1]) for (let i = 0; i < 66; i++) { const z = 660 + i * 34; box(q * 62, 0, z, 1.1, 13, 1.1, 'plain', [.08, .09, .09]); glow(q * 62, 13, z, 1.3, 3.2, 1.3, cold, 7); if (i < 4) light(q * 60, 15, z, 70, cold, 700, { soft: 20 }); }
  const plan = buildCity({ put, box, glow, light, rnd, pick, cold, warm, oldTown });
  // The assembled: no ranks, one sea of people, pressed closest at the front
  const coat = () => { const r = rnd(); if (r < .62) { const t = rnd(.018, .05); return [t, t * 1.08, t * 1.15]; } if (r < .76) { const t = rnd(.09, .2); return [t, t * .97, t * .92]; } if (r < .88) { const t = rnd(.7, 1.2); return [.30 * t, .125 * t, .035 * t]; } if (r < .95) { const t = rnd(.3, .55); return [t, t * .97, t * .92]; } return [.06, .10, .17]; };
  const soul = (x, y, z, turn = .5) => { const k = rnd(.92, 1.08); return [x, y, z, Math.PI + rnd(-turn, turn), rnd(.56, .68) * k, 1.76 * k, rnd(.34, .42) * k, MAT.person + SMOOTH, ...coat(), rnd()]; }, gather = (x, y, z, r, one) => { for (let i = one.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [one[i], one[j]] = [one[j], one[i]]; } crowd.push({ x, y, z, r, data: one.flat() }); };
  for (let cx = -12; cx < 12; cx++) for (let cz = 0; cz < 32; cz++) { const x0 = cx * 28 + 14, z0 = -318 + cz * 28, one = [], g = 1.34; for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) { const x = x0 - 14 + (i + rnd(.05, .95)) * g, z = z0 - 14 + (j + rnd(.05, .95)) * g; if (rnd() < .16 + .14 * Math.sin(x * .09 + Math.sin(z * .05) * 2) * Math.sin(z * .11)) continue; one.push(soul(x, 0, z)); } gather(x0, 1, z0, 22, one); }
  { const one = [], f = WALL.z + WALL.d / 2; for (let i = 0; i < 700; i++) { const x = rnd(-262, 262); if (Math.abs(x) > 14) one.push(soul(x, 17, f + rnd(12, 58))); } gather(0, 17, f + 34, 270, one); }
  // two stands as steep as hills, shoulder to shoulder to the top
  for (const q of [-1, 1]) for (let r = 0; r < 50; r++) { const x0 = WALL.w / 2 + 20, L = 300, z = -412 - r * 3.4, y = r * 3.4; box(q * (x0 + L / 2), 0, z, L, y + .4, 3.4, 'stone', [.10, .105, .108]); for (let b = 0; b < 3; b++) { const one = []; for (let i = 0; i < 76; i++) for (const e of [-.8, .8]) if (rnd() > .12) one.push(soul(q * (x0 + (b + (i + rnd()) / 76) * L / 3), y + .4, z + e, .3)); gather(q * (x0 + (b + .5) * L / 3), y, z, 52, one); } }
  // where you stand: a low terrace at the back, among them
  { box(0, 0, 579, 120, 6.9, 24, 'stone', dark); const one = []; for (const [x, z] of [[-3.05, 565.6], [-1.75, 564.4], [-.35, 565.2], [.75, 563.6], [1.75, 565.7], [2.95, 564.6], [3.6, 563], [-4.2, 563.4], [-2.6, 562.2], [.2, 561.6], [2.3, 561.8], [-1.2, 561.2], [4.6, 561.5], [-5, 561], [1.3, 560], [3.3, 559.6], [-3.6, 559.4], [-.4, 558.8], [5.4, 559], [-2, 558.4]]) { // each of them chosen: coat, and whether an arm is up
      const me = soul(x * 1.45, 6.9, z - 2.6, .3), k = one.length, fr = v => v - Math.floor(v), wave = k % 5 !== 3 && k % 7 !== 0; let q; do q = 1 + rnd(); while ((fr(q * 62) < .33) !== (wave && k % 2 === 0) || (fr(q * 44) < .33) !== (wave && k % 2 === 1)); me[11] = q; const c = [[.34, .13, .03], [.42, .41, .40], [.05, .055, .06], [.30, .115, .03], [.10, .13, .17], [.04, .042, .045]][k % 6]; me[8] = c[0]; me[9] = c[1]; me[10] = c[2]; one.push(me); } box(0, 0, 560, 120, 6.9, 14, 'plain', [.006, .007, .008]); gather(0, 6.9, 562, 12, one); light(-5, 13, 573, 34, [1, .74, .50], 95, { soft: 14 }); light(9, 12, 571, 30, [.7, .88, 1], 50, { soft: 14 }); for (const x of [-190, 0, 190]) light(x, 70, 520, 330, [1, .84, .68], 15000, { soft: 5000 }); }
  // ash, drifting down through all of it
  for (let i = 0; i < 1300; i++) { const near = i < 110, z = near ? rnd(420, 545) : rnd(-380, 380), k = near ? rnd(.03, .07) : rnd(.18, .52); put('box', rnd(-1, 1) * (near ? 70 : 360), rnd(4, near ? 60 : 330), z, k, k, k, 'ash', [.8, .92, 1], { seed: rnd() }); }
  // The warship: one black blade, 460 m long, turned to face the crowd
  { const A = 1.98, ca = Math.cos(A), sa = Math.sin(A), hull = [.050, .057, .061], lite = [.085, .094, .098], S = (m, x, y, z, w, h, d, c, mat = 'hull', o = {}) => put(m, x * ca + z * sa, y, z * ca - x * sa, w, h, d, mat, c, { ship: true, rot: A + (o.turn || 0), ...o }), lamp = (x, y, z, w, h, d, c, k) => S('box', x, y, z, w, h, d, c, 'glow', { seed: k });
    S('blade', 0, 0, 0, 132, 74, 460, hull); S('blade', 0, 34, 46, 74, 44, 300, lite); for (const q of [-1, 1]) S('blade', q * 58, 14, 120, 40, 40, 210, hull);
    S('taper', 0, 64, 128, 40, 26, 62, lite); S('taper', 0, 88, 134, 24, 20, 34, hull); S('box', 0, 106, 138, 44, 4, 12, lite); S('box', 0, 106, 140, 2.4, 40, 2.4, lite); for (const q of [-1, 1]) S('box', q * 14, 106, 142, 1.2, 24, 1.2, lite);
    lamp(0, 99, 116.4, 17, 1.6, .8, [1, .72, .42], 5); lamp(0, 146, 140, 1.8, 1.8, 1.8, [1, .1, .05], 24);
    for (const [x, y, z] of [[0, 62, 10], [0, 58, -46], [0, 52, -100]]) { S('cyl', x, y, z, 19, 7, 19, lite); for (const q of [-1, 1]) S('box', x + q * 3.4, y + 3, z - 19, 1.7, 1.9, 32, [.03, .033, .036]); }
    for (const q of [-1, 1]) { for (let i = 0; i < 17; i++) { const z = -120 + i * 18, k = z / 460 + .5; lamp(q * 66 * (.03 + 1.02 * Math.pow(k, .82)) * .995, 37.4, z, .7, .9, 7, cold, 5); } for (let r = 0; r < 3; r++) S('cyl', q * (18 + r * 20), 26, 226 - r * 3, 15, 15, 7, [.03, .034, .036]); for (let r = 0; r < 3; r++) lamp(q * (18 + r * 20), 31, 229.8 - r * 3, 7, 5, .8, [.55, .82, 1], 9); }
    for (let i = 0; i < 9; i++) lamp(0, 37 - 29.6 * Math.pow(.2 + i * .085, .6) - .9, -138 + i * 39, 2.4, .7, 2.4, [1, .88, .7], 16); }
  // For lighting surfaces, neighbouring shafts act as one: groups of three
  const groups = []; for (const q of [-1, 1]) { const mine = []; for (let i = 0; i < pillars.length; i += 4) if (pillars[i] * q > 0) mine.push(pillars.slice(i, i + 4)); for (let i = 0; i < mine.length; i += 3) { const g = mine.slice(i, i + 3), w = g.reduce((a, p) => a + p[3], 0); groups.push(g.reduce((a, p) => a + p[0] * p[3], 0) / w, 0, g.reduce((a, p) => a + p[2] * p[3], 0) / w, w); } }
  // Pack: one long list of copies, grouped by shape
  for (const p of PARTS) put(p.name, 0, -900, 0, .01, .01, .01, 'plain', [0, 0, 0], { seed: 1 }); for (const [n, k] of [['dronegrit', 140], ['dronedot', 60], ['dronering', 1], ['droneskid', 420], ['dronedust', 700]]) for (let i = 0; i < k; i++) put(n, 0, -900, 0, .01, .01, .01, 'plain', [0, 0, 0], { seed: 1 });
  // the drone you fly, one copy per colour (four for anything on a rotor), and the wind you can see
  for (const p of DRONE) for (let i = 0; i < (p.part === 'rotor' ? 4 : 1); i++) put(p.name, 0, -900, 0, .01, .01, .01, 'plain', [0, 0, 0], { seed: 1 }); for (let i = 0; i < 36; i++) put('dronestreak', 0, -900, 0, .025, .02, 2.2, 'plain', [.8, .84, .86], { seed: 1.7 });
  const parts = [], draws = []; let n = 0; for (const [key, b] of Object.entries(by)) { const a = b.d.subarray(0, b.n), [name, gx, gz, near, low] = key.split('@'), mesh = name.split('#')[0]; draws.push({ mesh, ...(b.caveLots?{caveLots:b.caveLots.subarray(0,b.n/12)}:{}), ...(b.lots?{lots:b.lots.subarray(0,b.n/12)}:{}), ...(name !== mesh ? { mover: true } : {}), ...(near ? { near: +near } : {}), first: n, count: a.length / 12, ...(b.at ? { x: b.at[0], y: b.at[1], z: b.at[2], r: b.at[3], fixed: true } : gx === undefined ? {} : low === 'tenant' ? { x: gx*96+48, y: -308, z: gz*96+48, r: 79, tenant: true } : low ? { x: gx * 450 + 225, y: -250, z: gz * 450 + 225, r: 440 } : { x: gx * 900 + 450, y: 60, z: gz * 900 + 450, r: 1060 }) }); parts.push(a); n += a.length / 12; }
  const chunks = []; for (const c of crowd) { chunks.push({ x: c.x, y: c.y, z: c.z, r: c.r, first: n, count: c.data.length / 12 }); parts.push(c.data); n += c.data.length / 12; }
  const data = new Float32Array(n * 12); let k = 0; for (const p of parts) { data.set(p, k); k += p.length; }
  return { solids, whole, plan, traffic: plan.traffic, data, draws, chunks, lights: new Float32Array(lights), shafts: pillars.length / 4, pillars: new Float32Array([...pillars, ...groups]), people: chunks.reduce((a, c) => a + c.count, 0), copies: n };
}
