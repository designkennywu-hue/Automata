// Solid things over the whole map, for the drone. The mission quarter keeps its own exact footing (walk.js); everywhere else is read straight from what is drawn.
import { shell, ready, stand, levels, within } from '../../drone/src/skin.js'; import { MESH, VERT, INDEX } from './meshes.js'; import { FLAT } from './walk.js'; import { EDGE } from './hull.js'; import { caveAt, inWell } from './land.js';
const C = 24, X0 = -9600, Z0 = -4800, NX = 800, NZ = 640, BIG = 600, SKIN = 8;
// very large things, and all that lies off the edge of the fine grid, stand in a coarse one that covers everywhere a drone can go
const WC = 240, WX = -15600, WZ = -12480, WN = 136, PAD = 8, wideAt = (x, z) => Math.min(WN - 1, Math.max(0, Math.floor((z - WZ) / WC))) * WN + Math.min(WN - 1, Math.max(0, Math.floor((x - WX) / WC)));
// what a body passes through: leaves, people, cloth, falling ash and water in the air. A tree keeps its trunk
const SOFT = new Set([6, 8, 10]), TRUNK = { leaf: .036, pine: .041 }, POST = .09;
// how far either side of a point the Scout feels for a surface
const PROBE = .2;
// overhead wires and strings: nothing but long slivers
function thread(S, w, h, d) { let sum = 0, thin = 0; for (let j = 0, go = Math.max(1, Math.floor(S.order.length / 150)); j < S.order.length; j += go) { const i = S.order[j], [a, b, c] = [0, 1, 2].map(k => INDEX[i + k] * 6), e = (p, q) => Math.hypot((VERT[p] - VERT[q]) * w, (VERT[p + 1] - VERT[q + 1]) * h, (VERT[p + 2] - VERT[q + 2]) * d), l = Math.max(e(a, b), e(b, c), e(c, a)), u = [0, 1, 2].map(k => (VERT[b + k] - VERT[a + k]) * [w, h, d][k]), v = [0, 1, 2].map(k => (VERT[c + k] - VERT[a + k]) * [w, h, d][k]), s = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); sum += s; if (l > 0 && s / l < .035 && l > .5) thin += s; } return thin > .9 * sum; }
// the ground a place works out by rule is not always where it is drawn: bare land is laid a little lower than the streets. In the biomes the drawn ground counts
const DRAWN = false;
export function reach(world, near, rule) {
  const barriers=[...(world.plan.barriers || [])];
  const D = world.data, gone = new Uint8Array(world.copies), kind = new Uint8Array(world.copies), boxes = [], shells = [], big = [], shape = new Uint16Array(world.copies), known = new Map(), n = world.copies;
  const shellOf = (name, w, h, l) => { let k = known.get(name); if (k !== undefined) return k; const m = MESH[name], r = TRUNK[name]; const S = m?.count ? shell(VERT, INDEX, m.first, m.count, r && (i => { for (let q = 0; q < 3; q++) { const o = INDEX[i + q] * 6; if (Math.abs(VERT[o]) > r || Math.abs(VERT[o + 2]) > r) return false; } return true; })) : null; k = -1; if (S?.root && !thread(S, w, h, l)) { k = shells.length; shells.push(S); if (S.order.length > 3000) ready(S); } known.set(name, k); return k; };
  for (const d of world.draws) { if (d.mover || d.mesh.startsWith('drone') || d.mesh.startsWith('land') || d.mesh.startsWith('caveroof') || d.mesh.startsWith('cavefloor')) continue;
    for (let i = d.first; i < d.first + d.count; i++) { const o = i * 12, m = D[o + 7], w = D[o + 4], h = D[o + 5], l = D[o + 6], mat = m & 15; if (SOFT.has(mat) || m & 32 || m & 4096 || mat === 15 && !TRUNK[d.mesh]) continue;
      if (d.mesh === 'box') { if (h < .02 || w < POST && l < POST || mat === 7 && Math.min(w, h, l) < .04) continue; } else if (d.mesh === 'stair' || d.mesh === 'cyl' && Math.abs(w - l) < .02 * Math.max(w, l)) { if (h < .02 || w < POST && l < POST) continue; kind[i] = d.mesh === 'stair' ? 1 : 7; }
      else { const k = shellOf(d.mesh, w, h, l); if (k < 0) break; const S = shells[k]; if (Math.max((S.hi[0] - S.lo[0]) * w, (S.hi[1] - S.lo[1]) * h, (S.hi[2] - S.lo[2]) * l) < .3) continue; kind[i] = SKIN; shape[i] = k; }
      boxes.push(i); } }
  const made = new Map(), skin = id => { let b = made.get(id); if (!b) { if (made.size > 60000) made.clear(); const o = id * 12; made.set(id, b = stand(shells[shape[id]], D[o], D[o + 1], D[o + 2], D[o + 3], D[o + 4], D[o + 5], D[o + 6])); if (gone[id]) b.gone = true; } return b; };
  // a thing knocked loose (cardboard.js) no longer stands where it was drawn
  const drop = id => { gone[id] = 1; const b = made.get(id); if (b) b.gone = true; };
  // a grid of squares, each with the list of what stands on it, packed into two arrays
  const cell = (x0, x1, z0, z1, id, f) => { if (x0 < X0 || z0 < Z0 || x1 >= X0 + NX * C || z1 >= Z0 + NZ * C) { f(-1, id, x0, x1, z0, z1); return; } const a = Math.max(0, Math.floor((x0 - X0) / C)), b = Math.min(NX - 1, Math.floor((x1 - X0) / C)), c = Math.max(0, Math.floor((z0 - Z0) / C)), d = Math.min(NZ - 1, Math.floor((z1 - Z0) / C)); if ((b - a + 1) * (d - c + 1) > BIG) { f(-1, id, x0, x1, z0, z1); return; } for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) f(j * NX + i, id); };
  // Negative grid entries index solid rails. Road triangles alone only
  // provide a floor to the driving physics.
  const all = f => {
    barriers.forEach((b,i)=>cell(b.x0,b.x1,b.z0,b.z1,~i,f));
    for (const i of boxes) { if (kind[i] === SKIN) { const b = skin(i); cell(b.x0, b.x1, b.z0, b.z1, i, f); continue; } const o = i * 12, c = Math.abs(Math.cos(D[o + 3])), s = Math.abs(Math.sin(D[o + 3])), w = D[o + 4] / 2, l = D[o + 6] / 2, ex = w * c + l * s, ez = w * s + l * c; cell(D[o] - ex, D[o] + ex, D[o + 2] - ez, D[o + 2] + ez, i, f); } };
  const from = new Int32Array(NX * NZ + 1); all((k, id, x0, x1, z0, z1) => { k < 0 ? big.push(id, x0, x1, z0, z1) : from[k + 1]++; }); for (let i = 0; i < NX * NZ; i++) from[i + 1] += from[i]; const list = new Int32Array(from[NX * NZ]), next = from.slice(); all((k, id) => { if (k >= 0) list[next[k]++] = id; });
  const wideFrom = new Int32Array(WN * WN + 1), spread = f => { for (let q = 0; q < big.length; q += 5) { const a = wideAt(big[q + 1] - PAD, big[q + 3] - PAD), b = wideAt(big[q + 2] + PAD, big[q + 4] + PAD), i0 = a % WN, i1 = b % WN; for (let j = (a - i0) / WN; j <= (b - i1) / WN; j++) for (let i = i0; i <= i1; i++) f(j * WN + i, big[q]); } };
  spread(k => wideFrom[k + 1]++); for (let i = 0; i < WN * WN; i++) wideFrom[i + 1] += wideFrom[i]; const wideList = new Int32Array(wideFrom[WN * WN]), wideNext = wideFrom.slice(); spread((k, id) => { wideList[wideNext[k]++] = id; });
  // the large things that may lie within PAD metres of a point
  const fallen = new Map();
  function addLog(b) {
    const id = ~barriers.length;
    barriers.push(b);
    const a=wideAt(b.x0-PAD,b.z0-PAD), end=wideAt(b.x1+PAD,b.z1+PAD);
    for(let j=Math.floor(a/WN);j<=Math.floor(end/WN);j++)
      for(let i=a%WN;i<=end%WN;i++){
        const k=j*WN+i;
        if(!fallen.has(k)) fallen.set(k,Array.from(wideList.subarray(wideFrom[k],wideFrom[k+1])));
        fallen.get(k).push(id);
      }
  }
  const wide = (x, z) => { const k = wideAt(x, z); return fallen.get(k) || wideList.subarray(wideFrom[k], wideFrom[k + 1]); };
  function touch(id, x, z, f) {
    if(id<0) {
      const b=barriers[~id], dx=x-b.cx, dz=z-b.cz;
      if(Math.abs(dx*b.c-dz*b.s)<=b.hw && Math.abs(dx*b.s+dz*b.c)<=b.hd)
        f(b.y0,b.tilt(x,z));
      return;
    }
    if (gone[id]) return;
    if (kind[id] === SKIN) { const b = skin(id); if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1) if (b.y1 >= LO && b.y0 <= HI) levels(b, x, z, LO, HI, y => f(y - .3, y)); return; }
    const o = id * 12, dx = x - D[o], dz = z - D[o + 2], c = Math.cos(D[o + 3]), s = Math.sin(D[o + 3]), u = (dx * c - dz * s) / D[o + 4], v = (dx * s + dz * c) / D[o + 6]; if (Math.abs(u) > .5 || Math.abs(v) > .5) return; const y = D[o + 1], h = D[o + 5]; let k = 1; // how much of the height stands over this point
    switch (kind[id]) { case 1: k = Math.min(1, u + .512); break; case 7: k = Math.hypot(u, v) < .5 ? 1 : 0; } if (k > 0) f(y, y + h * k); }
  let LO = -1e9, HI = 1e9; // heights worth looking at
  const soils = DRAWN ? world.draws.filter(d => d.mesh.startsWith('land') && d.count === 1 && MESH[d.mesh]?.count).map(d => { const o = d.first * 12, m = MESH[d.mesh]; return stand(shell(VERT, INDEX, m.first, m.count), D[o], D[o + 1], D[o + 2], D[o + 3], D[o + 4], D[o + 5], D[o + 6]); }) : [];
  const land = !soils.length ? rule : (x, z) => { const g = rule(x, z); let e = -1e9; for (const b of soils) levels(b, x, z, -1e9, g + 2, y => { if (y > e) e = y; }); if (e < -1e8 || Math.abs(e - g) < .06) return g; if (e > g) return e;
    let laid = e; LO = g - .28; HI = g + .5; column(x, z, (a, b) => { if (b > g - .28 && b < g + .5 && a < g) laid = Math.max(laid, Math.min(b, g)); }, false, true); LO = -1e9; HI = 1e9; return laid; };
  function column(x, z, f, plain, bare) { const under = bare ? null : caveAt(x, z); if (bare) ; else if (under) { f(-9999, under.floor); if (z < under.lip && !inWell(x, z)) f(under.roof, land(x, z)); } else f(-9999, land(x, z)); const i = Math.floor((x - X0) / C), j = Math.floor((z - Z0) / C); if (i >= 0 && j >= 0 && i < NX && j < NZ) for (let k = j * NX + i, a = from[k]; a < from[k + 1]; a++) plain && list[a] >= 0 && kind[list[a]] === SKIN || touch(list[a], x, z, f); for (const id of wide(x, z)) plain && id >= 0 && kind[id] === SKIN || touch(id, x, z, f); }
  const exact = (x, z) => Math.abs(x) < EDGE.x && z > EDGE.z[0] && z < EDGE.z[1];
  return { cameraRadius:world.cameraRadius, drawn: DRAWN, raw: { addLog, barriers, D, kind, skin, drop, n, from, list, wide, C, X0, Z0, NX, NZ }, ground: (x, z) => exact(x, z) ? near.plate(x, z) : land(x, z), size: [boxes.length, shells.length, big.length / 5, list.length], open: (x, z) => Math.abs(x) < 15000 && z > -12000 && z < 20000,
    floor(x, z, y, up = .45) { if (exact(x, z)) return near.floor(x, z, y, up); let best = -9999; HI = y + up; column(x, z, (a, b) => { if (b <= y + up && b > best) best = b; }); HI = 1e9; return best; },
    solid(x, z, y0, y1) { if (exact(x, z)) return near.solid(x, z, y0, y1); let hit = false; column(x, z, (a, b) => { if (b > y0 && a < y1) hit = true; }, true); if (hit) return true; const i = Math.floor((x - X0) / C), j = Math.floor((z - Z0) / C); const thru = id => id >= 0 && kind[id] === SKIN && !gone[id] && within(skin(id), x, z, PROBE, y0, y1); if (i >= 0 && j >= 0 && i < NX && j < NZ) for (let k = j * NX + i, a = from[k]; a < from[k + 1]; a++) if (thru(list[a])) return true; return wide(x, z).some(thru); } }; }
