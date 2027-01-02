// The test neighbourhood, packed the same way as the big city so the same engine and page can show it.
import { wood, linen, brass, metal } from './room-kit.js';
import { joinery } from './town-joinery.js';
import { church as buildChurch } from './town-church.js';
import { MESH, lay } from '../meshes.js'; import { quarters } from '../quarters.js'; import { blocks, fit } from '../blocks.js'; import { filler } from '../filler.js'; import { MAT } from '../square.js'; import { along } from '../roads.js';
import { cells, edges, area, middle, cut, holds, inset, nearEdge, spanOf, round } from '../fabric.js'; import { height as height0, CX as X0, CZ as Z0, RIVER, N, toRiver } from './land.js'; import { theTown, RULE } from './town.js'; import { streets } from './streets.js'; 
const PI = Math.PI, SMOOTH = 16;
// The lot planner removes edges under 5 cm when cutting building polygons.
// A draped surface needs both intersections even at a grazing grid corner.
function groundCut(poly,x,z,nx,nz) {
  const out=[],side=p=>(p[0]-x)*nx+(p[1]-z)*nz;
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=side(a),v=side(b);
    if(u>=0)out.push(a);
    if(u*v<0){
      const t=u/(u-v);
      out.push(nx ? [x,a[1]+(b[1]-a[1])*t] : [a[0]+(b[0]-a[0])*t,z]);
    }
  }
  return out;
}
// Grid tiles and the sidewalk sample a straight edge at different stations.
// Tuck 1 mm of the lower surface under the walk so Float32 rounding at 7 km
// cannot expose the excavation between their independently packed vertices.
function groundLot(lot) {
  const e=edges(lot);
  return lot.map(([x,z],i)=>{
    const a=e[(i+e.length-1)%e.length].in,b=e[i].in;
    const k=.001/Math.max(.04,1+a[0]*b[0]+a[1]*b[1]);
    return [x-k*(a[0]+b[0]),z-k*(a[1]+b[1])];
  });
}
// O: put the town somewhere else instead. { x, z, T, height, put, name, prefix, no }
export function buildSquare(seed = 7, O = null) {
  const CX = O ? O.x : X0, CZ = O ? O.z : Z0, height = O ? O.height : height0, pre = O ? O.prefix : '';
  let s = seed * 7919 + 13; const rnd = (a = 1, b) => { s = (s * 16807) % 2147483647; const r = s / 2147483647; return b === undefined ? r * a : a + r * (b - a); }, pick = a => a[Math.floor(rnd(a.length))];
  const mats = { ...MAT, wood, linen, brass, metal, ashlar: 8192 + 128 + 5 };
  const by = {}, lights = [], solids = [], places = [], shotsExtra = {}; let hold = null, ground = height;
  const put = (mesh, x, y, z, w, h, d, mat, col, o = {}) => { if (!o.flat && !o.abs) y += hold ?? ground(x, z); if (O) return O.put(mesh, x, y, z, w, h, d, MAT[mat] === undefined ? 'plain' : mat, col, { ...o, seed: o.seed ?? rnd() }); if (h > 0) solids.push([mesh, x, y, z, o.rot || 0, w, h, d, mat]); const size = Math.max(w, h, d), big = o.flat || o.mover, near = o.near ?? (mat === 'leaf' ? 4200 : size < 1.6 ? 520 : size < 3.2 ? 950 : size < 7 ? 2000 : ''), key = big ? mesh + (o.mover ? '#m' : '') : mesh + '@' + Math.floor(x / 300) + '@' + Math.floor(z / 300) + '@' + near; (by[key] ??= []).push(x, y, z, o.rot || 0, w, h, d, mats[mat] + (mesh === 'box' ? 0 : SMOOTH), ...col, o.seed ?? rnd()); };
  const box = (...a) => put('box', ...a), glow = (x, y, z, w, h, d, col, k, o) => box(x, y, z, w, h, d, 'glow', col, { seed: k, ...o }), light = (x, y, z, range, col, k, o = {}) => lights.push(x, y + (hold ?? ground(x, z)), z, range, col[0] * k, col[1] * k, col[2] * k, o.soft ?? 4, 0, 1, 0, -2);
  // a building keeps one floor level, set by its front door; stone fills the gap where the street falls away
  const plinth = [.27, .26, .245]; function group(x, z, a, len, D, fn) { if (hold !== null) return fn(); const c = Math.cos(a), t = Math.sin(a), g = (u, v) => ground(x + u * c + v * t, z + v * c - u * t), front = Math.max(g(-len / 2, -D / 2), g(0, -D / 2), g(len / 2, -D / 2)), all = [front, g(-len / 2, D / 2), g(len / 2, D / 2)]; hold = Math.max(front, Math.min(Math.max(...all), front + 1.2)); const low = Math.min(...all, g(-len / 2, -D / 2), g(len / 2, -D / 2)) - .5; put('box', x, low - hold, z, len, hold - low + .17, D, 'stone', plinth, { rot: a }); const first = solids.length, r = fn();
    if (!O && len > 4.4 && D >= 5) {
      const use = cellAt(x, z)?.use;
      if (use !== 'church') joinery(Q, solids, first, ground, hold, use);
    }
    hold = null;
    return r;
  }
  const K = { put, box, glow, light, rnd, pick, free: null, group, plain: () => 0 }, Q = quarters(K); K.kit = Q.kit = blocks(K, Q); const F = filler(K, Q); K.fill = F.fill;
  const T = O ? O.T : theTown(seed), { V, P, E } = T, cellAt = (x, z) => P.find(c => holds(c.p, x, z)); ground = (x, z) => cellAt(x, z)?.h(x, z) ?? height(x, z);

  const { S, face, flip, drape } = streets(T, { rule: RULE, height });

  // ---- the ways out of town: they follow the land, and cross the river on piers because their own grade says so
  const outs = O ? [] : T.gates.map((g, k) => { const v = V[g], d = [v.x - CX, v.z - CZ], l = Math.hypot(...d), L = []; let x = v.x, z = v.z, dx = d[0] / l, dz = d[1] / l; const w = rnd(-.0011, .0011); for (let i = 0; i < 95; i++) { L.push([x, z]); const c = Math.cos(w * 12), q = Math.sin(w * 12); [dx, dz] = [dx * c - dz * q, dx * q + dz * c]; x += dx * 12; z += dz * 12; } let y = L.map((p, i) => i ? Math.max(height(...p) + .5, toRiver(...p) > RIVER - 60 && toRiver(...p) < RIVER + 60 ? 21 : 0) : v.y); y[0] = y[1] = v.y; for (let i = 1; i < 95; i++) y[i] = Math.max(y[i], y[i - 1] - .055 * 12); for (let i = 93; i > 0; i--) y[i] = Math.max(y[i], y[i + 1] - .055 * 12); for (let q = 0; q < 30; q++) y = y.map((h, i) => i < 2 || i > 93 ? h : (y[i - 1] + h * 2 + y[i + 1]) / 4); const h = RULE.main.half, at = (i, o, e = 0) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(94, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]); return [L[i][0] - (b[1] - a[1]) / n * o, y[i] + e, L[i][1] + (b[0] - a[0]) / n * o]; };
    for (let i = 0; i < 94; i++) { for (const q of [-1, 1]) flip('waymain', at(i, 0, .03), at(i + 1, 0, .03), at(i + 1, q * h, .03), at(i, q * h, .03), [[0, 1, i * 12], [0, 1, i * 12 + 12], [h, 1, i * 12 + 12], [h, 1, i * 12]]); const high = y[i] - height(...L[i]) > 3.2; for (const q of [-1, 1]) { const A = at(i, q * h, .02), B = at(i + 1, q * h, .02); if (high) { const C = at(i, q * h, 1), D = at(i + 1, q * h, 1), G = at(i, q * h, -1.6), H = at(i + 1, q * h, -1.6), e = q > 0; e ? face('deck', H, G, C, D) : face('deck', G, H, D, C); e ? face('deck', A, B, D, C) : face('deck', B, A, C, D); } else { const C = at(i, q * (h + 9)), D = at(i + 1, q * (h + 9)); C[1] = height(C[0], C[2]) - .3; D[1] = height(D[0], D[2]) - .3; flip('verge', A, B, D, C); } } if (high) { const [a, b, c, d] = [at(i, -h, -1.6), at(i + 1, -h, -1.6), at(i + 1, h, -1.6), at(i, h, -1.6)]; const A = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]); A > 0 ? face('deck', a, b, c, d) : face('deck', a, d, c, b); if (i % 3 === 0) { const p = at(i, 0), q = at(i + 1, 0), g = height(p[0], p[2]) - 3; put('box', p[0], g, p[2], 2.4, y[i] - 1.5 - g, h * 1.5, 'raw', [.36, .345, .32], { rot: Math.atan2(-(q[2] - p[2]), q[0] - p[0]), abs: 1 }); } } } return { L, y }; });

  // ---- who builds where: dense and old at the market, calmer outwards, gardens at the edge. Neighbours share a family of colours.
  const fam = { old: { name: 'old', t: { ...Q.TRADES.old, floors: [3, 4] }, wall: [.43, .38, .30], roof: [.175, .080, .056], brick: .1 }, homes: { name: 'homes', t: { ...Q.TRADES.homes, floors: [4, 5] }, wall: [.41, .375, .315], roof: [.155, .082, .062], brick: .16 }, slabs: { name: 'towers', t: { ...Q.TRADES.towers, floors: [6, 8] }, wall: [.43, .41, .37], roof: [.12, .12, .125] }, villas: { name: 'villas', t: { ...Q.TRADES.villas, floors: [2, 3] }, wall: [.45, .42, .36], roof: [.155, .080, .058] }, works: { name: 'works', t: { ...Q.TRADES.works, floors: [2, 3] }, wall: [.20, .13, .10], roof: [.085, .086, .09], brick: .8 } };
  const MIX = { old: { ring: 3, mews: 1.6, pocket: .7 }, homes: { ring: 4, pocket: .8, crescent: .35 }, slabs: { rows: 1, pinwheel: 1 }, villas: { plots: 1 }, works: { block: 1, mews: 1 } };
  const R = P.map(c => Math.hypot(c.m[0] - CX, c.m[1] - CZ) / 400), park = P.map((c, i) => i).filter(i => i !== T.square && R[i] > .3 && R[i] < .7).sort((a, b) => area(P[b].p) - area(P[a].p))[0], church = P[T.square].n && P.map((c, i) => i).filter(i => i !== T.square && c0(i)).sort((a, b) => R[a] - R[b])[0]; function c0(i) { return P[i].ids.filter(v => P[T.square].ids.includes(v)).length === 2; }
  const angle = c => Math.atan2(c.m[1] - CZ, c.m[0] - CX), modern = rnd(-2.6, -1.4); K.free = (x, z, r) => { const c = cellAt(x, z); return !c; };
  // a house that would poke over its plot gives up depth first, then width; if there is still no room it is a yard
  K.trim = (x, z, a, len, D) => { const lot = cellAt(x, z)?.lot; if (!lot) return null; const c = Math.cos(a), t = Math.sin(a), E = edges(lot); for (const k of [1, .84, .7]) for (const d of [1, .84, .7, .58]) { const L = len * k, W = D * d, v0 = (W - D) / 2, X = x + v0 * t, Z = z + v0 * c; if (L < 4.5 || W < 5) continue; if ([[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([i, j]) => { const u = i * L / 2, v = j * W / 2, px = X + u * c + v * t, pz = Z + v * c - u * t; return E.every(e => (px - e.a[0]) * e.in[0] + (pz - e.a[1]) * e.in[1] > -.5); })) return [X, Z, L, W]; } return null; };
  P.forEach((c, i) => { const lot = area(c.lot) > 60 ? inset(c.lot, .05) : [], y = .17; if (lot.length < 3) return; const near = Math.abs(Math.sin((angle(c) - modern) / 2)) < .27; c.use = i === T.square ? 'market' : i === park ? 'park' : i === church ? 'church' : R[i] < .36 ? 'old' : c.rim && !near ? 'villas' : near && R[i] > .45 ? (c.rim ? 'works' : 'slabs') : 'homes';
    // The 5 cm setback belongs to the buildings. In standalone Town the
    // underlying hillside is cut away, so every lot needs ground up to its walk.
    const square = c.use === 'market' || c.use === 'church';
    const paved = square || c.use === 'works';
    drape(paved ? 'plaza' : c.use === 'old' ? 'yard' : 'grass', O ? lot : groundLot(c.lot),
      c.h, .165, 9, O ? undefined : groundCut);
    const r = fit(lot), f = Q.frame(r.x, r.z, r.a); if (c.use === 'market') { places.push(['Market square', r.x, r.z]); hold = null; F.square(f, r.L * .8, r.W * .8, y, fam.old, 2); for (const e of edges(lot)) for (let u = 7; u < e.l - 6; u += 9) { const x = e.a[0] + e.t[0] * u + e.in[0] * 3, z = e.a[1] + e.t[1] * u + e.in[1] * 3; Q.tree(x, y, z, .62); } return; }
    if (c.use === 'park') { places.push(['Park', r.x, r.z]); for (let k = 0; k < area(lot) / 95; k++) { const x = r.x + rnd(-.7, .7) * r.L, z = r.z + rnd(-.7, .7) * r.W; if (holds(lot, x, z) && nearEdge(lot, x, z) > 2.5 && Math.abs((x - r.x) * Math.sin(r.a) + (z - r.z) * Math.cos(r.a)) > 3) Q.tree(x, y, z, rnd(.7, 1.3)); } for (let u = -r.L / 2; u < r.L / 2; u += 4) f('box', u + 2, y - .1, 0, 4.1, .14, 2.6, 'paving', [.27, .255, .23]); put('cyl', r.x, y - .1, r.z, 12, .5, 12, 'stone', Q.stone); put('cyl', r.x, y + .1, r.z, 11, .36, 11, 'water', [.01, .025, .03]); return; }
    if (c.use === 'church') {
      places.push(['Church', r.x, r.z], ['Church porch', ...f.at(-4, -10.6)]);
      group(r.x, r.z, r.a, r.L * .7, 15, () => {
        buildChurch(f, y, r.L * .62, Q, (u, v) => ground(...f.at(u, v)) + .165 - hold, light);
        const [x, z] = f.at(-4 + r.L * .19, 0);
        const [px,pz]=f.at(-7.79,-16.2);
        shotsExtra.churchporch={x:px,y:ground(px,pz)+1.84,z:pz,dist:0,yaw:r.a*180/PI+204,pitch:-16,fov:75,mood:'day'};
        shotsExtra.nave = { x, y: y + hold + 1.78, z, dist: 0, yaw: r.a * 180 / PI + 90, pitch: -8, fov: 72, mood: 'day' };
        const [cx, cz] = f.at(-4 - r.L * .31 + Math.min(13, r.L * .27), .41);
        const [bx, bz] = f.at(r.L * .31, 0);
        shotsExtra.choir = { x: cx, y: y + hold + 1.72, z: cz, dist: 0, yaw: r.a * 180 / PI + 90, pitch: -18, fov: 78, mood: 'day' };
        shotsExtra.belfry = { x: bx, y: y + hold + 30, z: bz, dist: 24, yaw: r.a * 180 / PI + 128, pitch: 6, fov: 49, mood: 'day' };
      });
      for (const e of edges(lot)) for (let u = 5; u < e.l - 4; u += 10)
        Q.tree(e.a[0] + e.t[0] * u + e.in[0] * 2.4, y, e.a[1] + e.t[1] * u + e.in[1] * 2.4, .7);
      return;
    }
    const q = fam[c.use]; c.floors = Math.round(rnd(q.t.floors[0], q.t.floors[1])); F.fill(lot, y, { ...q, t: { ...q.t, floors: [c.floors, c.floors + (rnd() < .5 ? 1 : 0)] } }, 2, x => false, MIX[c.use]); });
  // ---- lamps, trees and parked cars along each kerb
  hold = null; for (const c of P) for (let i = 0; i < c.n; i++) { const a = c.arcs[i][4], b = c.arcs[(i + 1) % c.n][0], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 12) continue; const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-t[1], t[0]], main = c.kinds[i] === 'main', at = (u, k) => [a[0] + t[0] * u + n[0] * k, a[1] + t[1] * u + n[1] * k], ang = Math.atan2(-t[1], t[0]); for (let u = 5, k = 0; u < l - 3; u += main ? 11 : 24, k++) { const p = at(u, .6); if (main && k % 2) { Q.tree(...[p[0], .17, p[1]], .6); continue; } const f = Q.frame(p[0], p[1], ang); hold = ground(...p) + .17; f('box', 0, 0, 0, .16, 5.6, .16, 'plain', Q.ink); f('box', 0, 5.5, -.8, .22, .13, 1.8, 'plain', Q.ink); f('box', 0, 5.38, -1.4, .3, .12, .7, 'glow', [1, .64, .32], { seed: 6 }); hold = null; } if (!main || l > 40) for (let u = 8; u < l - 8; u += 5.8) { if (rnd() > (main ? .5 : .3) || (!main && t[0] < 0)) continue; const p = at(u, -1.15); Q.frame(p[0], p[1], ang + (rnd() < .5 ? PI / 2 : -PI / 2))('car', 0, .03, 0, 1.8, rnd(1.4, 1.55), rnd(4, 4.7), 'vehicle', pick([[.30, .30, .29], [.045, .05, .055], [.25, .05, .04], [.08, .11, .17], [.33, .31, .25], [.10, .13, .10]])); } }
  // woods and hedgerows in the fields around
  ground = height; if (!O) for (let k = 0; k < 9000; k++) { const a = rnd(6.283), d = 440 + rnd() ** 1.6 * 2600, x = CX + Math.cos(a) * d, z = CZ + Math.sin(a) * d; if (T.away(x, z) < 34 || Math.abs(toRiver(x, z) - RIVER) < 52 || Math.sin(x / 170 + 2 * Math.sin(z / 230)) * Math.sin(z / 150 + 1.3 * Math.sin(x / 210)) < .28 || outs.some(o => o.L.some(p => Math.hypot(p[0] - x, p[1] - z) < 20))) continue; Q.tree(x, -.4, z, rnd(.8, 1.4)); }
  if (!O) put('land', 0, 0, 0, 1, 1, 1, 'rock', [.43, .418, .395], { flat: true }); if (!O) put('box', CX + N[0] * RIVER, 0, CZ + N[1] * RIVER, 13000, 8.2, 150, 'water', [.02, .032, .03], { flat: true, rot: Math.atan2(N[0], N[1]) });
  // ---- hand the surfaces over
  const G = { junction: ['road', [0, 0, 8]], approach: ['road', [0, 0, 9]], waymain: ['road', [RULE.main.half, 2, 0]], waylane: ['road', [RULE.lane.half, 1, 0]], stripes: ['road', [6, 0, 2]], walk: ['paving', [.30, .285, .26]], curb: ['stone', [.36, .35, .33]], plaza: ['paving', [.33, .305, .265]], yard: ['paving', [.23, .215, .19]], grass: ['rock', [.43, .418, .395]], verge: ['rock', [.43, .418, .395]], deck: ['raw', [.37, .355, .33]], lawn: ['rock', [.40, .42, .36]] };
  for (const l of F.lawns) for (const { poly } of l) { const c = cellAt(...middle(poly)); if (c && poly.length > 2) drape('lawn', area(poly) < 0 ? [...poly].reverse() : poly, c.h, .22, 9); }
  for (const n in S) { lay(pre + n, S[n]); put(pre + n, 0, 0, 0, 1, 1, 1, ...G[n], { seed: .5, flat: true }); }
  // cars on the main streets
  const tables = [], movers = []; for (const w of [[...T.ways[0], ...T.ways[1].slice(1)], [...T.ways[2], ...T.ways[3].slice(1)]]) { const pts = [], add = (x, y, z) => pts.push([x, y, z]), first = outs[T.gates.indexOf(w[0])], last = outs[T.gates.indexOf(w.at(-1))]; if (first) for (let i = 90; i > 0; i--) add(first.L[i][0], first.y[i], first.L[i][1]); w.forEach(i => add(V[i].x, V[i].y, V[i].z)); if (last) for (let i = 1; i < 91; i++) add(last.L[i][0], last.y[i], last.L[i][1]); const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2])); const id = tables.length, L = d.at(-1); tables.push({ pts: new Float32Array(pts.flat()), s: Float32Array.from(d), L, closed: false }); for (const dir of [-1, 1]) for (let q = rnd(40); q < L - 30; q += rnd(28, 120)) movers.push(rnd() < .12 ? { path: id, off: dir * 2, dir, s: q, v: 11, size: [2.5, 3.1, 11], y: .03, mesh: 'coach', col: [.40, .30, .07] } : { path: id, off: dir * 2, dir, s: q, v: 11, size: [1.85, 1.5, rnd(4.1, 4.8)], y: .03, mesh: 'car', col: pick([[.30, .30, .29], [.045, .05, .055], [.25, .05, .04], [.08, .11, .17], [.33, .31, .25]]) }); }
  if (!O) movers.sort((a, b) => a.mesh < b.mesh ? -1 : 1); if (!O) for (const m of movers) put(m.mesh, 0, -900, 0, ...m.size, 'vehicle', m.col, { mover: true, flat: true });
  if (!O) for (const [m, y] of [['walker', 1], ['glider', 1]]) put(m, 0, -900, 0, .6, 1.8, .4, 'person', [.07, .075, .085], { seed: 1.7, flat: true });
  T.gates.forEach((g, i) => places.push([['River', 'West', 'Hill', 'North'][i] + ' gate', V[g].x, V[g].z])); for (const [u, n] of [['villas', 'Garden houses'], ['slabs', 'New blocks'], ['works', 'Workshops'], ['old', 'Old lanes'], ['homes', 'Town houses']]) { const c = P.find(q => q.use === u); if (c) places.push([n, ...c.m]); } if (!O) places.push(['Bridge', ...(() => { const o = outs.find(q => q.L.some(p => Math.abs(toRiver(...p) - RIVER) < 14)); return o ? o.L.find(p => Math.abs(toRiver(...p) - RIVER) < 14) : [CX, CZ]; })()]);
  if (O) return { T, P, S, places, tables, movers, cells: P.map(c => ({ poly: c.p, lot: c.lot, use: c.use })) };
  const parts = [], draws = []; let n = 0; for (const [key, a] of Object.entries(by)) { const [name, gx, gz, near] = key.split('@'), mesh = name.split('#')[0]; draws.push({ mesh, ...(name !== mesh ? { mover: true } : {}), ...(near ? { near: +near } : {}), first: n, count: a.length / 12, ...(gx === undefined ? {} : { x: gx * 300 + 150, y: 40, z: gz * 300 + 150, r: 330 }) }); parts.push(a); n += a.length / 12; }
  const data = new Float32Array((n + 1) * 12); let k = 0; for (const p of parts) { data.set(p, k); k += p.length; } if (!lights.length) lights.push(0, -900, 0, 1, 0, 0, 0, 4, 0, 1, 0, -2);
  const map = { cells: P.map(c => ({ poly: c.p, lot: c.lot, use: c.use })), lines: outs.map(o => ({ p: o.L, w: 12 })), x0: CX - 480, z0: CZ - 480, size: 960 };
  return { shotsExtra, solids, T, P, places, map, ground: (x, z) => cellAt(x, z)?.h(x, z) ?? height(x, z), plan: { ground: { at: (x, z) => ({ y: cellAt(x, z)?.h(x, z) ?? height(x, z) }), all: [] }, streets: [], kerbs: [], places, map }, traffic: { tables, movers }, data, draws, chunks: [], lights: new Float32Array(lights), shafts: 0, pillars: new Float32Array(16), people: 0, copies: n, filler: F, outs };
}
