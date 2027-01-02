import {climatePark} from './city-climate-park.js';
import {maplePark} from './city-maple-park.js';
import {publicPark} from './city-park-site.js';
import {festivalPark} from './city-festival-park.js';
import {parkViews} from './city-park-views.js';
import {parkMaterials,parkKit} from './city-park-kit.js';
import {towerPlazas} from './city-tower-plazas.js';
import {railPark,marketFront} from './city-rail-park.js';
import {cityLakePark} from './city-lake-park.js';
import {orderTiles} from './tile-order.js';
import {services,doorstep} from './neighborhood.js';
import {infill} from './city-infill.js';
import {roofscape} from './roofscape.js';
import {district} from './districts.js';
import {growCity} from './city-growth.js';
import {cityPlan,merchantKerb} from './city-blocks.js';
import {roadClearance} from './city-access.js';
import {footbridge} from './footbridge.js';
// The dense city: wide roads carry the tall buildings, narrow lanes run behind them between low ones, and the fast roads and the railway go over the top.
// Order of work: fast lines first, then wide roads under them, then each big block is split by lanes until every plot touches a street.
import { reserveTrade, clearTradeLand, shopViews } from './trade-sites.js';
import { storefront, cityRoof, apartments } from './frontage.js';
import { roomMeshes } from './room-mesh.js';
import { wood, parquet, tile as ceramic, linen, brass, stone as marble, metal, china } from './room-kit.js';
import { lay } from '../meshes.js'; import { quarters } from '../quarters.js'; import { blocks, fit } from '../blocks.js'; import { MAT } from '../square.js';
import { edges, area, middle, holds, inset, cut } from '../fabric.js'; import { height, CX, CZ, LEVEL } from './flat.js'; import { town } from './town.js'; import { streets } from './streets.js'; import { highways, pave, deckLift } from './highway.js'; import { towers } from './towers.js';
const PI = Math.PI, SMOOTH = 16;
export const RULE = { block: 50000, shortest: 95, main: { half: 25, walk: 5, grade: .02 }, lane: { half: 13.8, walk: 4.6, grade: .02 }, depth: 34, length: 92, alley: 4.2, back: 7 };
// opt lets a biome reuse this city: w, d (half sizes), block (where nothing may stand), centres, parks, extra (called with the finished city to add its own pieces),
// kit (gives back a different set of buildings), held (blocks someone else fills), mats (extra materials by name), lit (keep real lamps), tall (it reaches 400 m up), leaf (how far planting of a size is drawn), edge (fast lines stop at this z, where they enter a cliff), tint (colours of the city itself), grid (a street plan already drawn: cells, hub, routes, lines), bare (streets without trees, lamps and footbridges), merge (batches of up to this many copies are joined with their neighbours), deck (the ground the fast lines measure their height from, where they must not follow it down to a river)
export function buildSquare(seed = 7, opt = {}) {
  let s = seed * 6007 + 29; const rnd = (a = 1, b) => { s = (s * 16807) % 2147483647; const r = s / 2147483647; return b === undefined ? r * a : a + r * (b - a); }, pick = a => a[Math.floor(rnd(a.length))];
  const by = {}, solids = [], places = [], lamps = [], folk = [], mats = { ...MAT, ...opt.mats }; const tradeLots = []; let tint = opt.tint;
  const put = (mesh, x, y, z, w, h, d, mat, col, o = {}) => {
    if (tradeLots.length && (mesh==='leaf'||mesh==='pine'||mesh==='car') && y<LEVEL+1 && clearTradeLand(tradeLots,x,z)) {
      if(o.seed==null)rnd();
      return;
    }
    // Keep the first accepted bay across different streets. Reserve only
    // after the shop and clearance checks and never reserve a traffic slot.
    if(mesh==='car'&&!o.mover&&opt.parking&&!opt.parking.tryPark(x,y,z,o.rot||0,w,h,d)){
      if(o.seed==null)rnd();
      return;
    }
    if (tint) col = tint(col, mat, x, z); if (h > 0) solids.push([mesh, x, y, z, o.rot || 0, w, h, d, mat]); const size = Math.max(w, h, d), big = o.flat || o.mover, near = o.near ?? (mat === 'leaf' ? opt.leaf?.(size) ?? 3000 : size < 1.6 ? 420 : size < 3.2 ? 800 : size < 7 ? 1700 : ''), key = big ? mesh + (o.mover ? '#m' : '') : mesh + '@' + Math.floor(x / 300) + '@' + Math.floor(z / 300) + '@' + near; (by[key] ??= []).push(x, y, z, o.rot || 0, w, h, d, mats[mat] + (mesh === 'box' ? 0 : SMOOTH), ...col, o.seed ?? rnd()); };
  const box = (...a) => put('box', ...a), glow = (x, y, z, w, h, d, col, k, o) => box(x, y, z, w, h, d, 'glow', col, { seed: k, ...o }), K = { put, box, glow, light(x, y, z, range, col, k, o = {}) { if (opt.lit) lamps.push(x, y, z, range, col[0] * k, col[1] * k, col[2] * k, o.soft ?? 4, 0, 1, 0, -2); }, folk(x, y, z, r, rows) { if (rows.length) folk.push({ x, y, z, r, data: rows.flat() }); }, rnd, pick, plain: () => 0 }, Q = quarters(K); K.kit = Q.kit = blocks(K, Q); let B = towers(K, Q); if (opt.kit) B = opt.kit(K, Q, B);
  // Keep the specialty biomes' own retail and material kits.
  const tenants = [], shotsExtra = {};
  if (!opt.kit && !opt.extra) {
    roomMeshes();
    Object.assign(mats, { wood, parquet, ceramic, linen, brass, marble, metal, china });
    K.tradeLots = tradeLots;
    if(seed===8&&!opt.grid)K.restorePlan=key=>{
      if(Object.hasOwn(cityPlan,key))s=cityPlan[key];
    };
    K.cityRoof = cityRoof;
    K.roofscape = roofscape;
    K.doorstep=doorstep;
    const locate=services();
    K.apartments = apartments;
    K.storefront = (...args) => {
      const unit = storefront(...args,locate);
      if (unit) tenants.push(unit);
      return unit;
    };
    K.nearEntrance = (x, z, radius) => tenants.some(({ entrance }) => {
      const dx = x - entrance[0], dz = z - entrance[1];
      return dx * dx + dz * dz < radius * radius;
    });
    // Leave the sidewalk beside display stands free for foot traffic.
    K.nearShop = (x,z,radius) => clearTradeLand(tradeLots,x,z) ||
      (K.restorePlan && merchantKerb(x,z,radius)) ||
      tenants.some(({frontage,frontAngle:a,width}) => {
        if(!frontage)return false;
        const dx=x-frontage[0], dz=z-frontage[1], c=Math.cos(a), s=Math.sin(a);
        const v=dx*s+dz*c;
        return Math.abs(dx*c-dz*s)<width/2+radius && v>-3.7-radius && v<radius;
      });
  }
  // ---- wide roads
  const w = opt.w || 520, d = opt.d || 450, outline = [[CX - w * .86, CZ - d], [CX + w * .8, CZ - d * 1.02], [CX + w, CZ - d * .5], [CX + w * 1.03, CZ + d * .62], [CX + w * .7, CZ + d], [CX - w * .72, CZ + d * 1.03], [CX - w, CZ + d * .55], [CX - w * 1.02, CZ - d * .6]];
  const T = town(outline, rnd, CX, CZ, { rule: RULE, land: height, weave: { bend: .3, loose: .1, turn: .05 }, ragged: false, share: 9, four: 300, expand: K.storefront && !opt.grid ? growCity : undefined, ...(opt.grid ? { ready: opt.grid.cells, hubAt: opt.grid.hub, routes: opt.grid.routes, pin: () => true } : {}) }), { V } = T;
  // ---- fast lines: two expressways follow the widest streets, a railway cuts its own way between them
  const long = (a, b) => { const p = [...a, ...b.slice(1)].map(i => [V[i].x, V[i].z]), ext = (u, v) => { const l = Math.hypot(u[0] - CX, u[1] - CZ), e = [(u[0] - CX) / l * .5, (u[1] - CZ) / l * .5], q = Math.hypot(u[0] - v[0], u[1] - v[1]), g = [(u[0] - v[0]) / q * .5 + e[0], (u[1] - v[1]) / q * .5 + e[1]], n = Math.hypot(...g); const far = opt.edge !== undefined && g[1] < 0 ? Math.min(1500, (u[1] - opt.edge) / (-g[1] / n)) : 1500; return [u[0] + g[0] / n * far, u[1] + g[1] / n * far]; }; return [ext(p[0], p[1]), ...p, ext(p.at(-1), p.at(-2))]; };
  const G0 = opt.grid?.lines, a = G0 ? G0.a : long(T.ways[0], T.ways[1]), b = G0 ? G0.b : long(T.ways[2], T.ways[3]), hd = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), ga = hd(a[1], a.at(-2)); let gb = hd(b[1], b.at(-2)); if (Math.sin(gb - ga) < 0) gb += PI; const mid = ga + ((gb - ga) % (2 * PI)) / 2 + (rnd() < .5 ? 0 : PI / 2), off = (rnd() < .5 ? -1 : 1) * rnd(250, 285), hub = V[T.hub], rail = G0 ? G0.rail : []; if (!G0) for (let u = -1900; u <= 1900; u += 20) { const v = off + 34 * Math.sin(u / 210 + 1) * Math.exp(-((u / 900) ** 2)); const q = [hub.x + Math.cos(mid) * u - Math.sin(mid) * v, hub.z + Math.sin(mid) * u + Math.cos(mid) * v]; if (opt.edge === undefined || q[1] > opt.edge) rail.push(q); }
  const D = dense({ parking:opt.parking, K, Q, B, rnd, pick, T, height, level: LEVEL, junctions:opt.junctions, lines: { a, b, rail, kind: seed % 2 ? 'stack' : 'ring' }, ...(opt.block ? { block: opt.block } : {}), ...(opt.bare ? { bare: opt.bare } : {}), ...(opt.ground ? { ground: opt.ground } : {}), ...(opt.deck ? { deck: opt.deck } : {}), ...(opt.held ? { held: opt.held } : {}), ...(opt.centres ? { centres: opt.centres } : {}), parks: opt.parks || 1, town: (x, z) => Math.hypot(x - CX, z - CZ) }), { P, H, log, S, tables, movers } = D; places.push(...D.places);
  if (tenants.length) {
    log.tenants = {};
    const localServices={freshway:'Convenience store',diner:'Neighborhood diner',bakery:'Local bakery'};
    for(const t of tenants)if(t.localService){
      places.push([localServices[t.localService],...t.entrance]);
    }
    const labels = { food: 'Lunch counter', work: 'Repair bench', cafe: 'Coffee bar', shop: 'Housewares' };
    const examples = {};
    for (const { type, entrance: [x, z], depth, width, shot, lamp } of tenants) {
      log.tenants[type] = (log.tenants[type] || 0) + 1;
      const score = depth * Math.min(12, width) - Math.hypot(x - CX, z - CZ) / 16;
      if (!examples[type] || score > examples[type].score) examples[type] = { score, x, z, shot, lamp };
    }
    for (const [type, { x, z, shot, lamp }] of Object.entries(examples)) {
      places.push([labels[type], x, z]);
      const warm = type === 'food' || type === 'cafe';
      lamps.push(...lamp, 6.5, 11, warm ? 7.3 : 10, warm ? 4 : 9, 1, 0, 1, 0, -2);
      if (type === 'cafe' || type === 'work') shotsExtra[type === 'cafe' ? 'cafe' : 'workshop'] = shot;
    }
  }
  tint = null; opt.extra?.({ K, Q, B, D, T, places });
  put('land', 0, 0, 0, 1, 1, 1, 'rock', [.43, .418, .395], { flat: true });
  for (const m of movers) put(m.mesh, 0, -900, 0, ...m.size, m.mat || 'vehicle', m.col, { mover: true, flat: true }); for (const m of ['walker', 'glider']) put(m, 0, -900, 0, .6, 1.8, .4, 'person', [.07, .075, .085], { seed: 1.7, flat: true });
  // fewer, tighter batches: a shape with only a few copies in a square shares a batch with its neighbours
  if (opt.merge) for (const [key, q] of Object.entries(by)) { const [mesh, gx, gz, near] = key.split('@'); if (gx === undefined || q.length / 12 > opt.merge) continue; const g = near && +near < 1000 ? 2 : 3; (by[mesh + '@' + Math.floor(gx / g) + '@' + Math.floor(gz / g) + '@' + near + '@m'] ??= []).push(...q); delete by[key]; }
  const ball = q => { let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < q.length; i += 12) { const s = Math.hypot(q[i + 4], q[i + 6]) / 2; a = [Math.min(a[0], q[i] - s), Math.min(a[1], q[i + 1]), Math.min(a[2], q[i + 2] - s)]; b = [Math.max(b[0], q[i] + s), Math.max(b[1], q[i + 1] + q[i + 5]), Math.max(b[2], q[i + 2] + s)]; } return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 + 1 }; };
  const parts = [], draws = []; let n = 0; for (const [key, q] of Object.entries(by)) { const [name, gx, gz, near] = key.split('@'), mesh = name.split('#')[0]; draws.push({ mesh, ...(name !== mesh ? { mover: true } : {}), ...(near ? { near: +near } : {}), first: n, count: q.length / 12, ...(gx === undefined ? {} : opt.merge ? ball(q) : { x: gx * 300 + 150, y: opt.tall ? 200 : 60, z: gz * 300 + 150, r: opt.tall ? 470 : 350 }) }); parts.push(q); n += q.length / 12; }
  if(opt.packTiles)orderTiles(draws,parts,true);
  const chunks = folk.map(({ data, ...c }) => { const first = n; parts.push(data); n += data.length / 12; return { ...c, first, count: data.length / 12 }; });
  const data = new Float32Array((n + 1) * 12); let k = 0; for (const p of parts) { data.set(p, k); k += p.length; }
  const map = { cells: P.map(c => ({ poly: c.p, lot: c.lot, use: c.use })), lines: H.lines.map(l => ({ p: l.xz, w: l.half * 2, rail: l.kind === 'rail' })), x0: CX - (opt.w || 520) - 120, z0: CZ - (opt.w || 520) - 120, size: 2 * (opt.w || 520) + 240 };
  shopViews(tenants,places,shotsExtra);
  if (seed===8 && K.tradeLots) {
    for(const site of tradeLots)site.defaultLayout=true;
    const views=[
      ['Underpass','Expressway underpass',-353,11.61,6506,-89,-10,59],
      ['Verge','Garden verge',-362.1,10.98,6509.6,39,7,62],
      ['Planter','Street trees',-356.2,11.35,6509.1,9,9,62]
    ];
    for(const [id,label,x,y,z,yaw,pitch,fov] of views) {
      shotsExtra[id]={x,y,z,yaw,pitch,fov,dist:0,mood:'day'};
      places.push([label,x,z,id]);
    }
  }
  const retail=tenants.map(({type,merchant,entrance:[x,z],width,depth,shot})=>({
    id:'bay-'+Math.round(x*10)+'-'+Math.round(z*10),use:merchant,type,x,z,y:shot.y-1.65,width,depth,
    work:{food:'Kitchen reset',cafe:'Table service',work:'Equipment maintenance',shop:'Stock delivery'}[type]
  }));
  const cityParks=P.filter(c=>c.railPark||c.lakePark||c.towerPlaza||c.publicPark);
  if(cityParks.length){
    // Some new blocks are beyond the original overview. The finder caches one
    // sheet for the full city and crops it as the camera moves.
    const extent=Math.max(...P.flatMap(c=>c.p.map(([x,z])=>Math.max(Math.abs(x-CX),Math.abs(z-CZ)))));
    const half=Math.max(map.size/2,Math.ceil(extent)+25);
    Object.assign(map,{x0:CX-half,z0:CZ-half,size:half*2});
    map.gardens=cityParks.map(c=>{
      const p=c.publicPark||c.lakePark||c.railPark||c.towerPlaza;
      return {paths:p.paths,water:c.lakePark?[p.water]:p.water||[],islands:p.islands||[],pier:p.pier};
    });
  }
  const parkStops=[];
  for(const [id,key,label,x,y,z,dist,yaw,pitch,fov] of [...cityParks.flatMap(c=>c.publicPark?.views??[]),...parkViews]){
    if(!cityParks.some(site=>site.k===id))continue;
    shotsExtra[key]={x,y,z,dist,yaw,pitch,fov,mood:'day'};
    places.push([label,x,z,key]);
    parkStops.push([key,label]);
  }
  return { cityParks, parkStops, tradeLots, retail, shotsExtra, shopEyes: tenants.map(t => t.shot), solids, T, P, H, log, places, map, plan: { barriers:K.storefront?H.barriers:[], ground: { at: (x, z) => ({ y: height(x, z) }), all: [] }, streets: [], kerbs: [], places, map }, traffic: { tables, movers }, data, draws, chunks, lights: new Float32Array(lamps.length ? lamps : [0, -900, 0, 1, 0, 0, 0, 4, 0, 1, 0, -2]), shafts: 0, pillars: new Float32Array(16), people: chunks.reduce((a, c) => a + c.count, 0), copies: n };
}
// The city itself, on any street network and any level ground. It draws with whatever 'put' it is given.
// lines: the two expressways and the railway. block(x, z, m): places where nothing may stand. held(cell): cells someone else fills. centres: where it grows tallest.
// Preserve the next parcel's building sequence when replacing a whole block.
const cityGardens={
  '36-28-49-50':{draw:maplePark,reserve:'reserveGreen',next:[18,'flats','house',8]},
  '57-55-56-58':{draw:climatePark,reserve:'reserveTower',next:[24,'office','stairs',8]},
  '40-43-63-59':{draw:festivalPark,reserve:'reserveTower',next:[27,'blank','stairs',5]}
};
export function dense({ parking, K, Q, B, rnd, pick, T, height, level, lines: want, junctions, town, pre = '', centres, parks = 1, block = () => false, bare = () => false, held = () => null, strict = false, deck = height, ground = {}, special: PLACE = ['park', 'parking', 'shrine', 'yard'], drops = 8, name = '' }) {
  const { put, box } = K, { V, P } = T, Y0 = level, hub = V[T.hub], places = [], G0 = 60, land = new Map(); centres ??= [[hub.x, hub.z]];
  // quick lookups: which cell is this, and what already stands nearby
  for (const c of P) { const xs = c.p.map(p => p[0]), zs = c.p.map(p => p[1]); for (let i = Math.floor(Math.min(...xs) / G0); i <= Math.floor(Math.max(...xs) / G0); i++) for (let j = Math.floor(Math.min(...zs) / G0); j <= Math.floor(Math.max(...zs) / G0); j++) { const k = i * 10007 + j; land.has(k) ? land.get(k).push(c) : land.set(k, [c]); } }
  const access=K.storefront && T.gates.length===4 ? T : null;
  const clearFoot=access && roadClearance(T,RULE);
  const cellAt = (x, z) => land.get(Math.floor(x / G0) * 10007 + Math.floor(z / G0))?.find(c => holds(c.p, x, z));
  const corners = T.used.filter(i => T.at[i].length > 2), H = highways({ access,rnd, height: deck, lines: want, most: drops, on: (x, z) => !strict || !!cellAt(x, z), lot: (x, z, m) => { const c = cellAt(x, z); return !!c && edges(c.kerb).every(e => (x - e.a[0]) * e.in[0] + (z - e.a[1]) * e.in[1] > -m); }, corner: (x, z) => corners.some(i => Math.hypot(V[i].x - x, V[i].z - z) < 34) });
  junctions?.(T,RULE,H);
  const { S, face, flip, drape } = streets(T, { rule: RULE, height, turn: () => 13, cityRim: true, cross: () => true, wide: 2.3, stop: true });
  H.height = height; const onStreet = (x, z) => { const c = cellAt(x, z); return !!c && !holds(c.kerb, x, z); }, crossing = (x, z, r) => corners.some(i => Math.hypot(V[i].x - x, V[i].z - z) < r);
  // Road landscaping is proposed before the housing lots exist.
  const vergeTrees=[];
  const roadPut=(mesh,x,y,z,w,h,d,mat,col,o={})=>{
    if(mesh==='leaf'||mesh==='pine')vergeTrees.push([mesh,x,y,z,w,h,d,mat,col,{...o,seed:o.seed??rnd()}]);
    else put(mesh,x,y,z,w,h,d,mat,col,o);
  };
  pave(H, { barriers:H.barriers=[], clearFoot,urban: !!K.storefront, flip, face, put:K.storefront?roadPut:put, frame: Q.frame, rnd, Q, pier: (x, z, r) => { if(clearFoot)return true; if (!onStreet(x, z)) return true; if (crossing(x, z, 27)) return false; const c = cellAt(x, z); let m = 1e9, k = 'lane'; edges(c.p).forEach((e, i) => { const v = (x - e.a[0]) * e.in[0] + (z - e.a[1]) * e.in[1]; if (v < m) { m = v; k = c.kinds[i]; } }); return k === 'main' && (m < 9.5 || r < 2 && m > 20); }, sound: (L, i) => town(...L.xz[i]) < 640 && (access || Math.sin(L.s[i] / 63 + L.half) > .1) });
  // ---- the strip under the expressway: a planted island, parked cars where it is dark
  for (const e of T.E.values()) { if (e.kind !== 'main') continue; const A = V[e.a], C = V[e.b], l = e.l, t = [(C.x - A.x) / l, (C.z - A.z) / l], g = Math.atan2(-t[1], t[0]), f = Q.frame(A.x, A.z, g), from = 34, to = l - 34; if (to - from < 20) continue; const y = Y0, m = (from + to) / 2; f('box', m, y - .1, 0, to - from, .32, 14, 'stone', [.33, .325, .31]); f('box', m, y + .1, 0, to - from - 1, .2, 13, 'rock', [.36, .37, .32]); for (const q of [from, to]) for (let i = 0; i < 6; i++) f('box', q, y + .2, -6 + i * 2.4, .5, .22, 1.2, 'plain', i % 2 ? [.45, .27, .03] : [.04, .04, .04]);
    const clear = (u,v,r) => !H.feet?.occupied(...f.at(u,v),r);
    let kind = 0, left = 0;
    for (let u=from+4; u<to-4; u+=3.1) {
      if (left-- <= 0) { kind = pick(['cars','hedge','hedge','cars','stalls']); left = Math.floor(rnd(5,12)); }
      // Roll the same seeds even for blocked bays so clearing a pier does not
      // change the next street, the city buildings or the traffic simulation.
      if (kind==='hedge') {
        for (const q of [-5.2,5.2]) {
          const h=rnd(.9,1.3), seed=rnd();
          if (clear(u,q,1.83)) f('box',u,y+.2,q,3.1,h,1.7,'leaf',[.05,.072,.032],{seed});
        }
      } else if (kind==='cars') {
        for (const q of [-3.4,3.4]) if (rnd()<.75) {
          const col=pick(PAINT), seed=rnd();
          if (clear(u,q,2.44)) f('car',u,y+.3,q,1.8,1.45,4.4,'vehicle',col,{turn:q>0?PI:0,seed});
        }
      } else if (left%2) {
        const col=pick(B.SHEET), seed=rnd();
        if (!clear(u,0,2.2)) continue;
        f('box',u,y+.3,0,2.6,2.4,3.4,'plain',col,{seed});
        f('box',u,y+1,1.76,2,1.2,.1,'glow',[1,.8,.5],{seed:.8});
      }
    }
  }
  // ---- big blocks, split by lanes
  const LANE = .13, free = (x, z, m) => !H.near(x, z, m) && !block(x, z, m), log = { low: 0, high: 0, towers: [], blocks: 0, gaps: 0, plots: [] }, R = (x, z) => { let m = 1e9; for (const c of centres) m = Math.min(m, Math.hypot(x - c[0], z - c[1])); return m / 520; };
  const spots = new Map(), stand = p => { log.plots.push(p); const k = Math.floor(p[0] / 80) * 10007 + Math.floor(p[1] / 80); spots.has(k) ? spots.get(k).push(p) : spots.set(k, [p]); }, by = (x, z) => { const o = [], i = Math.floor(x / 80), j = Math.floor(z / 80); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = spots.get((i + a) * 10007 + j + b); if (l) o.push(...l); } return o; };
  function split(p, out, k = 0) { const r = fit(p); if (r.L <= RULE.length * 1.3 && r.W <= RULE.depth * 1.45 || area(p) < 1500) { out.push(p); return; } const across = r.W > RULE.depth * 1.45 && (r.W * 1.7 > r.L || r.L <= RULE.length * 1.3), g = r.a + (across ? 0 : PI / 2) + rnd(-.03, .03), n = [Math.sin(g), Math.cos(g)], size = across ? r.W : r.L, unit = across ? RULE.depth : RULE.length * .8, parts = Math.max(2, Math.round(size / unit)), at = (Math.round(parts / 2) / parts - .5) * size + rnd(-3, 3), gap = (k < 2 ? RULE.back : rnd() < .5 ? RULE.back : RULE.alley) / 2, [x, z] = [r.x + n[0] * at, r.z + n[1] * at]; for (const q of [-1, 1]) { const h = cut(p, x + n[0] * q * gap, z + n[1] * q * gap, n[0] * q, n[1] * q); if (h.length > 2 && area(h) > 120) split(h, out, k + 1); } }
  const inside = (p, x, z, a, L, D, m = -.25) => { const c = Math.cos(a), t = Math.sin(a), E = edges(p); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([i, j]) => { const u = i * L / 2, v = j * D / 2, X = x + u * c + v * t, Z = z + v * c - u * t; return E.every(e => (X - e.a[0]) * e.in[0] + (Z - e.a[1]) * e.in[1] > m); }); };
  const open = (x, z, a, L, D, m = 1.6) => { const f = Q.frame(x, z, a), n = Math.ceil(L / 9), k = Math.ceil(D / 9); for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) if (!free(...f.at((i / n - .5) * L, (j / k - .5) * D), m)) return false; return true; };
  const box4 = (x, z, a, L, D) => { const c = Math.cos(a), t = Math.sin(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * L / 2 * c + j * D / 2 * t, z + j * D / 2 * c - i * L / 2 * t]); }, clash = (x, z, a, L, D) => { const A = box4(x, z, a, L, D); for (const o of by(x, z)) { if (Math.abs(o[0] - x) > 60 || Math.abs(o[1] - z) > 60 || Math.hypot(o[0] - x, o[1] - z) > (Math.hypot(L, D) + Math.hypot(o[3], o[4])) / 2) continue; const C = box4(...o); let apart = false; for (const p of [A, C]) for (let i = 0; i < 2 && !apart; i++) { const q = p[i], r = p[i + 1], n = [r[1] - q[1], q[0] - r[0]], l = Math.hypot(...n), f = s => s.map(v => (v[0] * n[0] + v[1] * n[1]) / l), u = f(A), v = f(C); if (Math.max(...u) <= Math.min(...v) + .06 || Math.max(...v) <= Math.min(...u) + .06) apart = true; } if (!apart) return true; } return false; };
  // A skipped plot on one street can overlap the next street's shops.
  // Keep its colour and seed now, then check the finished block before parking.
  const pending = [];
  const gaps = K.storefront ? quarters({ ...K, put(mesh, x, y, z, w, h, d, mat, col, o = {}) {
    // Failed house plots are pavement, not planting beds.
    if(mesh==='leaf'||mesh==='pine'){if(o.seed==null)rnd();return;}
    pending.push([mesh, x, y, z, w, h, d, mat, col, { ...o, seed: o.seed ?? rnd() }]);
  } }) : Q;
  let press = 1, lastLow = '', lastHigh = '', lastN = 0; const other = (o, last) => { const k = Object.keys(o).filter(q => q !== last); return pick(k); };
  const frontages=[];
  function rows(p, cell, lot) {
    if(K.storefront)(cell.housing??=[]).push(p);
    if(cell.district)frontages.push([p,cell.district]); const r = fit(p), ax = [Math.cos(r.a), -Math.sin(r.a)], E = edges(p), wideAt = (x, z) => { const m = Math.min(...edges(lot).map(e => (x - e.a[0]) * e.in[0] + (z - e.a[1]) * e.in[1])); return m; };
    for (const e of E) { if (Math.abs(e.t[0] * ax[0] + e.t[1] * ax[1]) < .75 || e.l < 6) continue; const a = Math.atan2(e.in[0], e.in[1]); let u = .3; const probe = u => { const o = [e.a[0] + e.t[0] * u, e.a[1] + e.t[1] * u]; let far = 1e9; for (const q of E) { if (q === e) continue; const dn = e.in[0] * q.in[0] + e.in[1] * q.in[1]; if (dn < -.01) far = Math.min(far, ((o[0] - q.a[0]) * q.in[0] + (o[1] - q.a[1]) * q.in[1]) / -dn); } return far; }, big = wideAt(e.m[0], e.m[1]) < 1.5; let guard = 0;
      while (u < e.l - 4 && guard++ < 90) { const end0 = u < 1, L0 = cell.district && cell.district!=='market' ? (big ? rnd(11,24) : rnd(6.6,13.2)) : big ? rnd(8, 21) : rnd(5.2, 11.5), rest = e.l - .3 - u, L = rest < L0 + 5 ? rest : L0; const far = probe(u + L / 2), D0 = far > (cell.district?17:24) ? Math.min(far / 2 - .15, big ? 19 : cell.district ? 18 : 15) : far - .4, corner = (end0 || rest - L < 1) && (() => { const c = end0 ? e.a : [e.a[0] + e.t[0] * e.l, e.a[1] + e.t[1] * e.l]; return lot.some(v => Math.hypot(v[0] - c[0], v[1] - c[1]) < 5); })(), side = wideAt(e.a[0] + e.t[0] * (u + L / 2), e.a[1] + e.t[1] * (u + L / 2)) < 9; let done = false, want = corner ? Math.min(Math.max(L, 21), rest) : L; for (const k of [1, .86, .7, .55]) { const residential = !big && !side && cell.district && cell.district!=='market';
          const recess=residential ? .25+1.1*(1+Math.sin(u*.31+e.a[1])) : 0;
          const setback = residential ? Math.min(want*.24, 1.05+.56*Math.sin(u*.45)) : .12;
          const len = want - setback, D = (D0-recess) * k * (residential ? .94+.06*Math.sin(u*.72) : 1); if (D < 5.5 || len < 4) break; const x = e.a[0] + e.t[0] * (u + want / 2) + e.in[0] * (D / 2 + .1+recess), z = e.a[1] + e.t[1] * (u + want / 2) + e.in[1] * (D / 2 + .1+recess); if (!inside(p, x, z, a, len, D) || clash(x, z, a, len, D)) continue; if (!open(x, z, a, len, D)) continue; const f = Q.frame(x, z, a), y = Y0 + LANE + .05, c = 1 - Math.min(1, R(x, z)); stand([x, z, a, len, D]);
            f.district=cell.district;
            if(cell.district) f.street={main:big||side,end:end0||rest-L<1};
            if (corner && len > 15 && D > 12) { B.corner(f, y, len, D, Math.round(rnd(6, 9) + c * 3), end0 === (e.t[0] * Math.cos(a) - e.t[1] * Math.sin(a) > 0) ? -1 : 1); log.high++; if (log.corner === undefined) { log.corner = 1; places.push(['Corner store', x, z]); } }
            else if (big || side && rnd() < .8) { let n = Math.round((rnd(7, 12) + c * 6) * press); if (Math.abs(n - lastN) < 2) n += n > 9 ? -3 : 3; lastN = n; const t = other(B.HIGH, lastHigh); lastHigh = t; B.HIGH[t](f, y, len, D, n); if (rnd() < .6) B.blade(f, y + 5.2, (rnd() < .5 ? -1 : 1) * (len / 2 - rnd(.5, 2)), D, rnd(6, Math.min(22, n * 2.4))); log.high++; }
            else { let n = Math.max(2, Math.round((rnd(3, 5.4) + c * 1.6) * press)); const t = len < 7 && rnd() < .4 ? 'house' : other(B.LOW, lastLow); lastLow = t;
              if(residential && !f.street.end && len<11 && rnd()<.67) B.LOW.house(f,y,len,D,n);
              else if(cell.district && len>9 && D>8 && rnd()<(residential ? .57 : .29)){
                // Stagger the rear wing, keeping both volumes inside the tested plot.
                const sign=rnd()<.5?-1:1, w=len*rnd(.51,.68), d=D*rnd(.48,.67);
                const wing=Q.frame(...f.at(sign*(len-w)/2,d/2),a);
                wing.district=cell.district;
                const front=Q.frame(...f.at(0,(d-D)/2),a);
                front.district=cell.district;
                B.LOW.lofts(front,y,len,d,n);
                B.LOW.lofts(wing,y,w,D-d,Math.max(2,n+(residential?-1:2)));
              }else B.LOW[t](f, y, len, D, n); log.low++; } done = true; break; }
          if (!done) { log.gaps++; const x = e.a[0] + e.t[0] * (u + L / 2) + e.in[0] * 4, z = e.a[1] + e.t[1] * (u + L / 2) + e.in[1] * 4; if (holds(p, x, z) && free(x, z, 3)) rnd() < .5 ? gaps.tree(x, Y0 + LANE, z, .6) : gaps.frame(x, z, a)('car', 0, Y0 + LANE + .05, 0, 1.8, 1.45, 4.4, 'vehicle', pick(PAINT)); } u += done ? want : Math.min(want, 6); } } }
  let turn = 0;
  function special(kind, p) { const r = fit(p), f = Q.frame(r.x, r.z, r.a), y = Y0 + LANE + .04; if (kind === 'park') { drape('grass', inset(p, .8), () => Y0, LANE + .11, 30); for (let k = 0; k < area(p) / 75; k++) { const x = r.x + rnd(-.6, .6) * r.L, z = r.z + rnd(-.6, .6) * r.W; if (holds(p, x, z) && free(x, z, 3)) Q.tree(x, y, z, rnd(.6, 1.05)); } f('box', 0, y, 0, r.L * .9, .08, 2.4, 'paving', [.28, .27, .25]); f('box', 0, y, 0, 2.4, .08, r.W * .9, 'paving', [.28, .27, .25]); } else if (kind === 'parking' || kind === 'yard') {
      const site=K.tradeLots&&reserveTrade(K.tradeLots,kind,p,r,y,cellAt(r.x,r.z),inside,open,clash);
      // Consume only the original seed draws on a repurposed parking plot.
      const park=site?()=>rnd():f;
      for (let u = -r.L / 2 + 3; u < r.L / 2 - 3; u += 2.7) for (const v of [-r.W * .3, 0, r.W * .3]) { const [x, z] = f.at(u, v); if (!holds(p, x, z) || nearIn(p, x, z) < 3) continue; park('box', u - 1.35, y, v, .1, .03, 4.8, 'plain', [.46, .455, .43]); if (rnd() < .66 && free(x, z, .5) ) park('car', u, y, v, 1.8, 1.45, rnd(4, 4.7), 'vehicle', pick(PAINT), { turn: rnd() < .5 ? PI : 0 }); } } else { for (const e of edges(inset(p, 2))) for (let u = 2; u < e.l; u += 6) { const x = e.a[0] + e.t[0] * u, z = e.a[1] + e.t[1] * u; if (free(x, z, 3)) Q.tree(x, y, z, rnd(.7, 1.1)); } if (open(r.x, r.z, r.a, 18, 13)) { f('box', 0, y, 0, 17, 1.1, 12, 'stone', B.TILE[0]); f('box', 0, y + 1.1, 0, 12, 4.6, 7.6, 'plain', [.20, .055, .04]); f('frust', 0, y + 5.4, 0, 18, 4, 13, 'tile', [.07, .10, .095]); f('gable', 0, y + 7, 0, 10.5, 2.6, 6, 'tile', [.07, .10, .095]); f('box', 0, y, -r.W * .38, 5.4, .6, .7, 'stone', B.TILE[1]); for (const q of [-1, 1]) f('box', q * 2.2, y, -r.W * .38, .5, 5, .5, 'plain', [.22, .05, .035]); f('box', 0, y + 4.6, -r.W * .38, 6, .5, .7, 'plain', [.22, .05, .035]); places.push(['Shrine court', r.x, r.z]); } } }
  const nearIn = (p, x, z) => Math.min(...edges(p).map(e => (x - e.a[0]) * e.in[0] + (z - e.a[1]) * e.in[1]));
  K.restorePlan?.("zoning");
  // ---- each big block has a character. One becomes the park; blocks beside it open up; the rest are packed, some harder than others.
  { const busy = c => H.lines.reduce((n, L) => n + L.xz.filter(p => holds(c.lot, ...p)).length * (L.kind === 'rail' ? 1 : .6), 0), P1 = P.filter(c => !(c.held = held(c)) && c.k<T.originalBlocks), rank = P1.filter(c => !c.ids.includes(T.hub)).map(c => [busy(c) * 900 - area(c.lot), c]).sort((x, y) => x[0] - y[0]), park = rank[0]?.[1] || {}, greens = [park], touch = (x, y) => x.ids.filter(i => y.ids.includes(i)).length; P.forEach(c => { c.mood = 'packed'; c.press = c.k>=T.originalBlocks ? .86 : rnd(.85, 1.42); }); park.mood = 'park'; const each = P1.length / parks; for (const [b, c] of rank) if (greens.length < parks && greens.every(g => Math.hypot(g.m[0] - c.m[0], g.m[1] - c.m[1]) > 560) && b < 2600) { c.mood = 'park'; greens.push(c); } for (const park of greens) { let n = Math.max(3, Math.round(each * (parks > 1 ? .5 : .24))); for (const c of P1.filter(c => c.mood === 'packed' && touch(c, park) >= 2).sort((x, y) => busy(x) - busy(y))) if (n-- > Math.round(each * .1)) c.mood = 'open'; } const far = P1.filter(c => c.mood === 'packed' && !P.some(o => o.mood === 'open' && touch(o, c) > 1)); for (let i = 0; i < greens.length; i++) if (far.length) pick(far).mood = 'open'; }
  // a park: a lake with a bent shore, thick trees, paths, one pavilion
  const parkOf=c=>c?.railPark||c?.towerPlaza||c?.lakePark||c?.publicPark;
  function greatPark(c) {
    if(K.restorePlan&&c.k===7&&cityLakePark(c,{K,Q,free,flip,drape,Y0,places,kit:parkKit(put,c)}))return;
    const lot = c.lot, r = fit(lot), y = Y0 + LANE, ca = Math.cos(r.a), sa = Math.sin(r.a), at = (u, v) => [r.x + u * ca + v * sa, r.z + v * ca - u * sa], oval = (u, v, a, b, g) => Array.from({ length: 26 }, (_, i) => { const t = i / 26 * 2 * PI, x = Math.cos(t) * a, z = Math.sin(t) * b; return at(u + x * Math.cos(g) + z * Math.sin(g), v + z * Math.cos(g) - x * Math.sin(g)); }), good = p => area(p) < 0 ? [...p].reverse() : p, lake = [oval(-r.L * .10, -r.W * .05, r.L * .25, r.W * .17, .3), oval(r.L * .14, r.W * .10, r.L * .17, r.W * .19, -.4), oval(r.L * .27, -r.W * .22, r.L * .09, r.W * .08, 0)].map(good), wet = (x, z, m) => lake.some(p => edges(p).every(e => (x - e.a[0]) * e.in[0] + (z - e.a[1]) * e.in[1] > -m)); drape('grass', lot, () => Y0, .17, 30); lake.forEach((p, i) => { drape('shore', edges(p).map(e => { const g = [e.a[0], e.a[1]], m = middle(p), l = Math.hypot(g[0] - m[0], g[1] - m[1]); return [g[0] + (g[0] - m[0]) / l * 2, g[1] + (g[1] - m[1]) / l * 2]; }), () => Y0, .19, 60); }); lake.forEach((p, i) => drape('pond', p, () => Y0, .24 + i * .004, 60));
    const paths = [oval(0, 0, r.L * .42, r.W * .40, 0), oval(-r.L * .1, 0, r.L * .33, r.W * .27, .2)].map(good), onPath = (x, z, m) => paths.some(p => edges(p).some(e => { const u = (x - e.a[0]) * e.t[0] + (z - e.a[1]) * e.t[1]; return u > -m && u < e.l + m && Math.abs((x - e.a[0]) * e.in[0] + (z - e.a[1]) * e.in[1]) < m; })); for (const p of paths) for (const e of edges(p)) { if (wet(...e.m, 1.5) || !holds(lot, ...e.m)) continue; box(e.m[0], y - .02, e.m[1], e.l + .7, .12, 3, 'paving', [.33, .30, .25], { rot: Math.atan2(-e.t[1], e.t[0]) }); } const f = Q.frame(...at(-r.L * .02, -r.W * .31), r.a); if (free(...f.at(0, 0), 12)) { f('box', 0, y, 0, 17, .9, 10, 'stone', B.TILE[1]); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) f('cyl', (i - 2) * 3.7, y + .9, q * 4, .5, 4.4, .5, 'stone', B.TILE[1]); f('box', 0, y + 5.2, 0, 19, .6, 12, 'stone', [.33, .32, .30]); f('box', 0, y + .9, 0, 9, 4, 5, 'ribbon', [.2, .22, .22]); stand([...f.at(0, 0), r.a, 17, 10]); }
    for (let k = 0; k < area(lot) / 30; k++) { const [x, z] = at(rnd(-.55, .55) * r.L, rnd(-.55, .55) * r.W); if (!holds(lot, x, z) || nearIn(lot, x, z) < 2 || wet(x, z, 3) || onPath(x, z, 2.6) || !free(x, z, 3) || Math.hypot(x - f.at(0, 0)[0], z - f.at(0, 0)[1]) < 14 || Math.sin(x / 19) * Math.sin(z / 23 + 1) > .52) continue; Q.tree(x, y, z, rnd(.75, 1.35)); } c.use = 'park'; places.push(['Lake park', r.x, r.z]); }
  // an open quarter: a few tall or planted buildings standing apart in gardens, with paved courts between
  function openQuarter(c) {
    c.use='park';
    const lot=c.lot, y=Y0+LANE+.04, out=[], towers=[];
    const designed=K.restorePlan&&[3,4,10,11].includes(c.k);
    drape('grass',lot,()=>Y0,.17,30);
    const keep=[RULE.depth,RULE.length];
    RULE.depth=62; RULE.length=78;
    split(lot,out);
    [RULE.depth,RULE.length]=keep;
    let n=0;
    for(const p of out){
      const r=fit(p);
      let done=false;
      for(const k of [.8,.68,.56]){
        const L=Math.min(r.L*k,66),W=Math.min(r.W*k,46);
        if(L<26||W<20||!inside(p,r.x,r.z,r.a,L,W,2)||!open(r.x,r.z,r.a,L+5,W+5))continue;
        const f=Q.frame(r.x,r.z,r.a),H1=rnd(58,98);
        const pl=Math.min(L+9,r.L*.97),pw=Math.min(W+9,r.W*.97);
        box(r.x,y-.05,r.z,pl,.12,pw,'paving',[.34,.33,.305],{rot:r.a});
        const [t,h]=n++%2<1?B.green(f,y,L,W,H1):B.tower(f,y,L*.8,W*.9,H1*1.15,true);
        stand([r.x,r.z,r.a,L,W]);towers.push([r.x,r.z,r.a,pl,pw]);
        log.towers.push([t,Math.round(h),Math.round(r.x),Math.round(r.z)]);
        if(n===1)places.push(['Garden towers',r.x,r.z]);
        done=true;break;
      }
      // Match the old decorative draws exactly so the next tower keeps
      // its position, dimensions and facade. New fixtures have local seeds.
      if(!done)for(let i=0;i<4;i++){
        const f=Q.frame(r.x,r.z,r.a),[x,z]=f.at(rnd(-.4,.4)*r.L,rnd(-.4,.4)*r.W);
        if(holds(p,x,z)&&free(x,z,4)){
          const u=rnd(-.3,.3)*r.L,v=rnd(-.3,.3)*r.W;
          if(designed)rnd();else f('box',u,y,v,6,.5,4,'stone',B.TILE[0]);
        }
      }
      for(const e of edges(p))for(let u=4;u<e.l-3;u+=7.5)for(const q of [1.6,6.8]){
        const x=e.a[0]+e.t[0]*u+e.in[0]*q,z=e.a[1]+e.t[1]*u+e.in[1]*q;
        if(rnd()>=.8||!holds(p,x,z)||!free(x,z,3))continue;
        if(by(x,z).some(([a,b,g,L,D])=>{
          const dx=x-a,dz=z-b;
          return Math.abs(dx*Math.cos(g)-dz*Math.sin(g))<L/2+2.6&&Math.abs(dx*Math.sin(g)+dz*Math.cos(g))<D/2+2.6;
        }))continue;
        if(designed){for(let i=0;i<8;i++)rnd();}
        else Q.tree(x,y,z,rnd(.7,1.15));
      }
    }
    if(designed){
      c.towers=towers;
      const plan={c,y,towers,put,drape,places,free,H,kit:parkKit(put,c)};
      if(c.k===10)railPark(plan);else towerPlazas(plan);
    }
  }
  for (const c of P) {
    const plotKey=c.ids.join("-");
    K.restorePlan?.(plotKey);
    const garden=K.restorePlan&&cityGardens[plotKey];
    if(garden){
      // Consume the former building style without generating discarded geometry.
      B[garden.reserve]();
      publicPark(garden.draw,{c,y:Y0+LANE+.04,put,drape,flip,places});
      [turn,lastHigh,lastLow,lastN]=garden.next;
      continue;
    }
    const lot = area(c.lot) > 200 ? c.lot : null; if (!lot) continue; if (c.held) { c.use = c.held.use || 'park'; c.held.fill({ c, lot, y: Y0 + LANE + .04, drape, free, stand, rnd, pick, PAINT, B, put, Q }); continue; } if (c.mood === 'park') { greatPark(c); continue; } if (c.mood === 'open') { openQuarter(c); continue; } press = c.press; c.use = 'homes'; drape('lane', lot, () => Y0, .16, 40); const out = [];
    if(K.storefront && c.k>=T.originalBlocks) press=district(c,{Q,B,H,flip,rnd,open,free,stand,places,drape,Y0,split,out});
    else split(lot, out);
    c.blocks = out; const rank = out.map((p, i) => [Math.hypot(middle(p)[0] - hub.x, middle(p)[1] - hub.z), i]).sort((x, y) => x[0] - y[0]); let made = 0; const gone = new Set();
    // one or two whole blocks per cell go to a tower; more near the middle of the city
    const quota = R(...c.m) < .5 ? 2 : R(...c.m) < .85 ? 1 : rnd() < .5 ? 1 : 0; for (const [, i] of rank) { if (made >= quota) break; const p = out[i], r = fit(p), L = Math.min(r.L * .94, 62), W = Math.min(r.W * .92, 46); if (L < 24 || W < 20 || !inside(p, r.x, r.z, r.a, L, W, .2) || !open(r.x, r.z, r.a, L + 4, W + 4)) continue; const [k, h] = B.tower(Q.frame(r.x, r.z, r.a), Y0 + LANE + .04, L, W, rnd(62, 105) * (1.45 - .55 * Math.min(1, R(r.x, r.z)))); stand([r.x, r.z, r.a, L, W]); log.towers.push([k, Math.round(h), Math.round(r.x), Math.round(r.z)]); gone.add(i); made++; }
    const soft = out.map((_, i) => i).filter(i => !gone.has(i)), pickOne = soft[Math.floor(rnd(soft.length))];
    out.forEach((p, i) => { if (gone.has(i)) { drape('pad', p, () => Y0, LANE + .06, 40); for (const e of edges(inset(p, 1.6))) for (let u = 3; u < e.l; u += 7) { const x = e.a[0] + e.t[0] * u, z = e.a[1] + e.t[1] * u; if (free(x, z, 3) && !by(x, z).some(o => { const g = Q.frame(o[0], o[1], o[2]), dx = x - o[0], dz = z - o[1], c = Math.cos(o[2]), s = Math.sin(o[2]); return Math.abs(dx * c - dz * s) < o[3] / 2 + 2 && Math.abs(dx * s + dz * c) < o[4] / 2 + 2; })) Q.tree(x, Y0 + LANE, z, rnd(.5, .8)); } return; } log.blocks++; const m = middle(p), taken = !free(...m, 2); drape('pad', p, () => Y0, LANE + .06, 40); if (i === pickOne) { const r = fit(p), kind = turn++ < PLACE.length ? PLACE[turn - 1] : pick(['park', 'park', 'yard']), long = kind === 'park' ? 60 : 38; if (r.L > long * 1.35) { const n = [Math.cos(r.a), -Math.sin(r.a)], at = r.L / 2 - long, x = r.x + n[0] * at, z = r.z + n[1] * at, A = cut(p, x, z, ...n), C = cut(p, x, z, -n[0], -n[1]); if (A.length > 2 && C.length > 2) { special(kind, A); rows(C, c, lot); return; } } special(kind, p); return; } rows(p, c, lot); }); if (made) c.use = 'slabs'; }
  if(frontages.length)infill(frontages,{Q,B,inside,open,clash,stand,rnd,y:Y0+LANE+.06,log,free});
  for(const item of vergeTrees){
    const [,x,,z]=item;
    if(parkOf(cellAt(x,z))&&holds(cellAt(x,z).lot,x,z))continue;
    if(!cellAt(x,z)?.housing?.some(p=>holds(p,x,z))&&!clash(x,z,0,3.4,3.4))put(...item);
  }
  for (const item of pending) {
    const [mesh, x, , z, w, , d, , , o] = item;
    const car = mesh === 'car';
    if (!clash(x, z, o.rot || 0, car ? w + .5 : 1.9, car ? d + .5 : 1.9)) put(...item);
  }
  const approaches=[];
  const inStairs=(x,z)=>approaches.some(([a,b,[tx,tz]])=>
    Math.abs((x-a)*tz-(z-b)*tx)<2.65 && Math.abs((x-a)*tx+(z-b)*tz)<10);
  K.restorePlan?.("bridges");
  // ---- footbridges over the wide roads, half way between crossings
  for (const e of T.E.values()) { if (e.kind === 'main' || e.l < 150 || e.cells.length < 2 || rnd() < .35) continue; const A = V[e.a], C = V[e.b], t = [(C.x - A.x) / e.l, (C.z - A.z) / e.l], x = (A.x + C.x) / 2, z = (A.z + C.z) / 2, f = Q.frame(x, z, Math.atan2(-t[1], t[0]) + PI / 2), half = RULE.lane.half + 2.4; if (![-1, 0, 1].every(q => free(...f.at(q * half, 0), 6)) || bare(x, z)) continue; const y = Y0 + .17; footbridge(f,half,y,face);
    for(const side of [-1,1]){
      const [a,b]=f.at(side*half,side*7);
      approaches.push([a,b,t]);
    }
    if (!log.bridge) { log.bridge = 1; places.push(['Footbridge', x, z]); } }
  K.restorePlan?.("planting");
  // ---- under the junction's curves nothing is built, so it is planted, and the ground between is a car park
  for (let k = 0; k < 2600; k++) { const x = hub.x + rnd(-330, 330), z = hub.z + rnd(-330, 330); if (!cellAt(x, z) || onStreet(x, z) || !free(x, z, 3) || !holds(cellAt(x, z).lot, x, z)) continue; if (by(x, z).some(([a, b, , L, D]) => Math.hypot(a - x, b - z) < Math.hypot(L, D) / 2 + 2.5)) continue; if(parkOf(cellAt(x,z))||K.storefront&&cellAt(x,z).housing?.some(p=>holds(p,x,z))){
      // Preserve the city seed without scattering trees behind buildings.
      for(let n=0;n<8;n++)rnd();
      continue;
    }
    Q.tree(x, Y0 + LANE, z, rnd(.7, 1.25)); }
  // ---- shops and workshops tucked under the railway
  { const L = H.rail; for (let u = 60; u < L.len - 60; u += 9.4) { const [x, z] = H.at(L, u), c = cellAt(x, z); if (!c || !holds(c.lot, x, z) || nearIn(c.lot, x, z) < 6 || H.high(L, u) - Y0 < 7) continue; if (H.around(x, z).some(([O, j]) => O !== L && O.y[j] - Y0 < 7 && Math.hypot(O.xz[j][0] - x, O.xz[j][1] - z) < O.half + 8)) continue; const q = H.at(L, u + 2), f = Q.frame(x, z, Math.atan2(-(q[1] - z), q[0] - x)), y = Y0 + LANE; if(c.railPark){marketFront(c,x,z,Math.atan2(-(q[1]-z),q[0]-x),put,rnd);continue;} parking?.reserve(x,z,Math.atan2(-(q[1]-z),q[0]-x)); f('box', 0, y, 0, 8.6, 4.7, 8.6, 'brick', B.jit([.24, .14, .10], .2)); for (const e of [-1, 1]) { f('box', 0, y + .4, e * 4.36, 6.6, 2.5, .1, 'glow', pick([[1, .74, .46], [1, .84, .62]]), { seed: rnd() < .8 ? rnd(.5, 1.4) : .02 }); f('box', 0, y + 3.3, e * 4.9, 7.6, .7, 1.2, 'plain', pick(B.SIGN)); } } }
  // ---- a station where the railway runs straightest inside the city
  { const L = H.rail; let best = null; for (let i = 0; i < L.xz.length; i++) { const [x, z] = L.xz[i]; if (town(x, z) > 400) continue; const n = [-1, 0, 1].every(k => { const p = H.at(L, L.s[i] + k * 45); return !H.around(...p).some(([O, j]) => O !== L && Math.hypot(O.xz[j][0] - p[0], O.xz[j][1] - p[1]) < O.half + 26); }), a = L.t[Math.max(0, i - 6)], b = L.t[Math.min(L.t.length - 1, i + 6)], k = Math.abs(a[0] * b[1] - a[1] * b[0]) + Math.hypot(x - hub.x, z - hub.z) / 6000; if (n && (!best || k < best[0])) best = [k, i]; } if (best) { const s0 = L.s[best[1]]; for (let u = -44; u < 44; u += 8) { const p = H.at(L, s0 + u), q = H.at(L, s0 + u + 4), f = Q.frame(p[0], p[1], Math.atan2(-(q[1] - p[1]), q[0] - p[0])), y = H.high(L, s0 + u); for (const e of [-1, 1]) { f('box', 0, y - .8, e * 7.4, 8.2, 1.9, 4.6, 'raw', [.35, .34, .32]); f('box', 0, y + 1.1, e * 5.25, 8.2, .06, .3, 'plain', [.46, .33, .05]); f('box', 0, y + 1.1, e * 8.6, .25, 3.6, .25, 'plain', B.steel); f('box', 0, y + 4.7, e * 7, 8.3, .3, 5.6, 'ribs', [.34, .36, .355]); f('box', 0, y + 4.5, e * 7, 4, .12, .3, 'glow', [.9, .95, 1], { seed: 1 }); f('box', 0, Y0, e * 8.6, .7, y - Y0 - .6, .9, 'raw', [.33, .32, .30]); } } const [x, z] = L.xz[best[1]]; places.push(['Station', x, z]); } }
  // ---- kerbside: lamps, plane trees and parked cars on the wide roads; poles, wires and scooters in the lanes
  for (const c of P) { for (let i = 0; i < c.n; i++) { const a = c.arcs[i].at(-1), b = c.arcs[(i + 1) % c.n][0], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 30) continue; const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-t[1], t[0]], g = Math.atan2(-t[1], t[0]); for (let u = 9, k = 0; u < l - 8; u += 8.5, k++) { const x = a[0] + t[0] * u + n[0] * .9, z = a[1] + t[1] * u + n[1] * .9; if (bare(x, z) || H.near(x, z, 1.2) && H.around(x, z).some(([O, j]) => O.y[j] - Y0 < 13 && Math.hypot(O.xz[j][0] - x, O.xz[j][1] - z) < O.half + 1.5)) continue; if(inStairs(x,z)||parkOf(c)?.gates?.some(p=>Math.hypot(p[0]-x,p[1]-z)<6.25)){
        // Consume the same random samples as a tree or a lamp.
        for(let n=0;n<(k%4?7:2);n++) rnd();
        continue;
      }
      if (k % 4) { Q.tree(x, Y0 + .17, z, .68); continue; } const f = Q.frame(x, z, g), y = Y0 + .17; f('box', 0, y, 0, .2, 8.4, .2, 'plain', B.steel); f('box', 0, y + 8.3, -1.3, .16, .14, 2.8, 'plain', B.steel); f('box', 0, y + 8.16, -2.3, .4, .12, .9, 'glow', [1, .84, .62], { seed: 6 }); }
      // signals on long arms at each crossing
      const f = Q.frame(a[0] + t[0] * 6.5 + n[0], a[1] + t[1] * 6.5 + n[1], g); if (!H.near(...f.at(0, -5), 1)) { f('box', 0, Y0 + .17, 0, .24, 6.6, .24, 'plain', B.steel); f('box', 0, Y0 + 6.5, -3.4, .16, .16, 6.8, 'plain', B.steel); f('box', 0, Y0 + 6.1, -6, .4, .95, 2.6, 'plain', B.ink); f('box', .22, Y0 + 6.3, -5.2, .05, .5, .5, 'glow', [.2, 1, .5], { seed: 3 }); } }
    for (const p of c.blocks || []) for (const e of edges(p)) { if (nearIn(c.lot, e.m[0], e.m[1]) < 3) continue; for (let u = 6; u < e.l - 4; u += 23) { const x = e.a[0] + e.t[0] * u - e.in[0] * .7, z = e.a[1] + e.t[1] * u - e.in[1] * .7; if (!holds(c.lot, x, z) || !free(x, z, 1)) continue; const f = Q.frame(x, z, Math.atan2(-e.t[1], e.t[0])), y = Y0 + LANE;
      // Keep the service lane and the shop entrances usable. Moving a
      // mast within its crossarm leaves the overhead wires continuous.
      const blocked=(u,v,r)=>{
        const k=c.collector;
        if(!k)return false;
        const dx=u-k.x,dz=v-k.z;
        return Math.abs(dx*k.nx+dz*k.nz)<k.width/2+r&&k.crossings.some(t=>Math.abs(dz*k.nx-dx*k.nz-t)<r+1.6);
      };
      const offset = K.nearEntrance?.(x, z, 1.12) ? -.53 : 0;
      f('box', 0, y, offset, .28, 9, .28, 'raw', [.33, .32, .30]);
      f('box', 0, y + 8, 0, .12, .12, 1.8, 'plain', B.ink);
      // Wire rests on the 12 cm crossarm. Matching their undersides
      // produced a flickering strip where each run met its support.
      if (u + 23 < e.l - 4) for (const q of [-.7, .7]) f('box', 11.5, y + 8.12, q, 23, .05, .05, 'plain', B.ink);
      f('cyl', .1, y + 6.6, offset + .1, .55, 1.1, .55, 'plain', B.steel);
      f('box', -.3, y + 5.2, offset - .4, .3, .14, .8, 'glow', [1, .9, .72], { seed: 3 });
      for (let k = 0; k < 4; k++) if (rnd() < .5) {
        const q = 2.4 + k * .85;
        const col = pick([[.25, .04, .03], [.05, .05, .055], [.30, .30, .29], [.05, .09, .15]]);
        const shift = K.nearEntrance?.(...f.at(q, .1), 1.34) ? -.57 : .1;
        const seed=rnd();
        if(!blocked(...f.at(q,shift),1)&&!K.nearShop?.(...f.at(q,shift),.91)) f('box', q, y, shift, .5, 1.05, 1.7, 'plain', col, {seed});
      }
      if (rnd() < .3) {
        const shift = K.nearEntrance?.(...f.at(9, -.6), 3.2) ? -.98 : -.6;
        const paint=pick(PAINT), seed=rnd();
        const spot=f.at(9,shift);
        if(!blocked(...spot,2.2)&&!K.nearShop?.(...spot,2.18)&&(!parking||parking.fits(...spot,e.t))) f('car', 9, y, shift, 1.7, 1.45, 4, 'vehicle', paint, { turn: PI / 2, seed });
      }
    } } }

  const G = { ...parkMaterials,track:['plain',[.48,.155,.085]], chalk:['plain',[.82,.79,.68]], waymain: ['road', [25, 8.2, 6]], waylane: ['road', [13.8, .3, 6]], junction: ['road', [0, 0, 8]], approach: ['road', [0,0,9]], stripes: ['road', [6, 0, 2]], walk: ['paving', [.31, .30, .285]], curb: ['stone', [.36, .35, .33]], lane: ['road', [3.5, 1, 0]], pad: ['stone', [.17, .167, .16]], grass: ['rock', [.33, .43, .25]], pond: ['water', [.02, .034, .028]], shore: ['stone', [.36, .35, .32]], verge: ['rock', [.43, .418, .395]], deck: ['raw', [.37, .36, .34]], fastway: ['road', [12.6, 3, 1]], fastramp: ['road', [3.9, 1, 4]], fastring: ['road', [5.4, 2, 4]], fastrail: ['road', [5.2, 2, 3]], gore: ['road', [5, 0, 5]], steel: ['plain', [.42, .43, .43]], panel: ['plain', [.30, .37, .345]], hedge: ['leaf', [.06, .082, .034]], ...ground };
  for (const n in S) { lay(pre + n, S[n]); put(pre + n, 0, 0, 0, 1, 1, 1, G[n][0], G[n][1], { seed: G[n][2] ?? .5, flat: true }); }
  // ---- traffic
  // Highways occupy the first path slots in H.lines order. The street mesh
  // then sits 2 cm above grade. City tyres have their contact plane at y=0.
  const tables = [], movers = [], add = (pts, closed) => { const q = [0]; for (let i = 1; i < pts.length; i++) q.push(q[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2])); tables.push({ pts: new Float32Array(pts.flat()), s: Float32Array.from(q), L: q.at(-1), closed: !!closed }); return tables.length - 1; }, car = (id, dir, off, s, v, big = .14) => movers.push(rnd() < big ? { path: id, off, dir, s, v, size: [2.5, 3.3, rnd(8, 12)], y: .08, mesh: 'coach', col: pick([[.33, .32, .29], [.27, .12, .05], [.13, .14, .17], [.08, .16, .14]]) } : { path: id, off, dir, s, v, size: [1.85, 1.5, rnd(4.1, 4.8)], y: K.storefront ? (H.lines[id] ? deckLift(H.lines[id]) : .02) : .08, mesh: 'car', col: pick(PAINT) });
  for (const L of H.lines) { const id = add(L.xz.map((p, i) => [p[0], L.y[i], p[1]]), L.closed); if (L.kind === 'way') { for (const dir of [-1, 1]) for (let l = 0; l < 3; l++) for (let u = rnd(40); u < L.len; u += rnd(16, 80)) car(id, dir, dir * (1.6 + (l + .5) * 3.6), u, [24, 20, 16][l]); } else if (L.kind === 'rail') { for (const dir of [-1, 1]) for (let c = 0; c < 8; c++) movers.push({ path: id, off: dir * 2.35, dir, s: L.len * (dir > 0 ? .46 : .58) + c * 19.4, v: 22, size: [2.9, 3.7, 18.8], y: .25, mesh: 'coach', col: dir > 0 ? [.42, .03, .03] : [.28, .30, .30] }); } else for (let u = rnd(20); u < L.len - 8; u += rnd(16, 60)) car(id, L.kind === 'ring' ? -1 : 1, L.kind === 'ring' ? pick([-2.4, 2.4]) : 0, u, 12); }
  for (const e of T.E.values()) { const id = add([[V[e.a].x, Y0, V[e.a].z], [V[e.b].x, Y0, V[e.b].z]]), lanes = e.kind === 'main' ? [9.9, 13.2, 16.5] : [2, 5.3, 8.6]; for (const dir of [-1, 1]) for (const o of lanes) for (let u = rnd(30); u < e.l - 6; u += rnd(14, 70)) car(id, dir, dir * o, u, 9, .1); }
  movers.sort((x, y) => x.mesh < y.mesh ? -1 : 1);
  // ---- names, map, and the packed result
  if (H.X[0]) places.unshift(['Great junction', ...H.X[0].p]); H.drops.forEach((q, i) => q.host ? places.push([q.name+' '+(q.arm+1),...q.mouth]) : i < 3 && places.push(['Street ramp ' + (i + 1), ...q.xz[q.xz.length >> 1]])); log.towers.sort((x, y) => y[1] - x[1]).slice(0, 4).forEach((t, i) => places.push([['Tallest tower', 'Second tower', 'Third tower', 'Fourth tower'][i], t[2], t[3]])); { const c = P.filter(c => c.blocks?.length > 4).sort((x, y) => R(...y.m) - R(...x.m))[0]; if (c) places.push(['Back lanes', ...c.m]); }
  return { T, P, H, log, S, places, tables, movers, cellAt, onStreet };
}
const PAINT = [[.30, .30, .29], [.045, .05, .055], [.25, .05, .04], [.08, .11, .17], [.33, .31, .25], [.42, .42, .41], [.42, .42, .41], [.42, .30, .04]];
