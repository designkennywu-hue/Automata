import {steppedCourt} from './canal-courts.js';
import {finishFloor} from './canal-surfaces.js';
import {buildJunctions,junctionMaterials} from './street-junctions.js';
import {caveMains,caveLinks} from './cave-roads.js';
import { separateForks, blockRoutes } from './canal-roads.js';
import { corridors, joinBoulevards, civicWalks, ribbonEdge, subdivide as dense } from './canal-plan.js';
import { junctions } from './junctions.js';
import { roadReserve } from './road-reserve.js';
import { frontageType, buildFrontage } from './canal-frontage.js';
// The canyon floor, built on the finished 2D map (canal-map.json, made by bake-canal.mjs): its own streets, blocks, lots and highways, each district in its own style.
// planDeep() settles where the great things stand; buildDeep() fills everything in. Same doors as the old deep.js, so the Capital does not notice.
import {lanePath,mapLine} from './chunk/boundaries.js';
import {massing,assemble,galleries} from './canal-form.js';
const study=new Set([1329,1751,959,944,579,578,581,1979,1723,1726]);
import {parcel} from './parcel.js';
import MAP from './canal-map.json' with { type: 'json' }; import { quarters } from './quarters.js'; import { blocks as kits } from './blocks.js'; import { towers } from './chunk/towers.js'; import { styles } from './chunk/styles.js'; import { marks } from './chunk/marks.js'; import { net } from './chunk/net.js'; import { pave } from './chunk/highway.js'; import { lay } from './meshes.js';
const PI = Math.PI, hyp = Math.hypot, pr = p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; }, dice = s => (a = 1, b) => { s = (s * 16807) % 2147483647; const r = s / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }, inside = (p, x, z) => { let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o; };
const PALACE = 0, CORE = 1, UNDER = 2, GREEN = 3, LAUF = 4, LEGS = Array.from({ length: 11 }, (_, k) => 3160 + 212 * k);
// spots looked up by place
const grid = G => { const m = new Map(), key = (i, j) => i * 100003 + j; return { add: (x, z, v) => { const k = key(Math.floor(x / G), Math.floor(z / G)); m.has(k) ? m.get(k).push(v) : m.set(k, [v]); }, near: (x, z, r = 1) => { const o = [], i = Math.floor(x / G), j = Math.floor(z / G); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const l = m.get(key(i + a, j + b)); if (l) o.push(...l); } return o; } }; };
function ears(p) { const idx = p.map((_, i) => i), out = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let guard = 0; while (idx.length > 3 && guard++ < 400) { let cutAt = -1; for (let i = 0; i < idx.length && cutAt < 0; i++) { const a = p[idx[(i + idx.length - 1) % idx.length]], b = p[idx[i]], c = p[idx[(i + 1) % idx.length]]; if (cr(a, b, c) <= 1e-6) continue; if (idx.some(k => { const q = p[k]; return q !== a && q !== b && q !== c && cr(a, b, q) > 0 && cr(b, c, q) > 0 && cr(c, a, q) > 0; })) continue; cutAt = i; } if (cutAt < 0) cutAt = 0; out.push([idx[(cutAt + idx.length - 1) % idx.length], idx[cutAt], idx[(cutAt + 1) % idx.length]]); idx.splice(cutAt, 1); } out.push(idx); return out; }

export function planDeep(canal, floor) { const level = floor + .3, rnd = dice(20011), H = net({ ...MAP, level, canal, sky: -112 }), roads = MAP.roads.map(([w, p]) => ({ w, half: w > 22 ? 12 : 8.6, p: pr(p) })), rawStreets = MAP.streets.map(([w,p,market,blind,kind,form,over,id]) => ({ w, p: pr(p), market, blind, kind, form, over, id }));
  separateForks(roads);
  const RG = grid(40), put = (l, half, g) => { for (let i = 0; i + 1 < l.length; i++) { const a = l[i], b = l[i + 1], n = Math.ceil(hyp(a[0] - b[0], a[1] - b[1]) / 8) || 1; for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; g.add(x, z, [x, z, half]); } } }; for (const r of roads) put(r.p, r.half, RG);
  const SG = grid(20); const onRoad = (x, z, m = 0) => RG.near(x, z).some(q => hyp(q[0] - x, q[1] - z) < q[2] + m), onStreet = (x, z, m = 0) => SG.near(x, z).some(q => hyp(q[0] - x, q[1] - z) < q[2] + m);
  const blocks = MAP.blocks.map(([u, g, p, part, id]) => { p = pr(p); return { u, g, p, part, id, A: area(p), m: [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length] }; }), BG = grid(60), VG = grid(100); for (const b of blocks) { const xs = b.p.map(q => q[0]), zs = b.p.map(q => q[1]); for (let i = Math.floor(Math.min(...xs) / 60); i <= Math.floor(Math.max(...xs) / 60); i++) for (let j = Math.floor(Math.min(...zs) / 60); j <= Math.floor(Math.max(...zs) / 60); j++) BG.add(i * 60 + 1, j * 60 + 1, b); VG.add(...b.m, b); }
  const blockAt = (x, z) => BG.near(x, z, 0).find(b => inside(b.p, x, z)), district = (x, z) => { let g = CORE, d = 1e9; for (const b of VG.near(x, z, 2)) { const q = hyp(b.m[0] - x, b.m[1] - z); if (q < d) { d = q; g = b.g; } } return g; };
  // the avenue's legs step aside for the roads below
  // ---- where the great things stand, each on ground no road crosses
  const spots = {}, holes = [], S = MAP.towers, fastPts = H.lines.flatMap(L => L.xz.filter((_, i) => i % 2 === 0 && L.y[i] < level + 60).map(q => [...q, L.half])), roadPts = roads.flatMap(r => r.p.map(q => [...q, r.half]));
  // Match the original clearance radii, with bounded local searches.
  const obstacles=grid(128);
  let widest=0;
  for (const q of [...fastPts,...roadPts]) {
    obstacles.add(q[0],q[1],q);
    widest=Math.max(widest,q[2]);
  }
  const clearOf = (x, z, r) => Math.abs(z - canal(x)) > 214 + r && z > 3130 + r * .8 && z < 5470 - r * .8 && !(Math.abs(x) < 104 + r) && obstacles.near(x,z,Math.ceil((widest+r+3)/128)).every(q => hyp(q[0]-x,q[1]-z)>q[2]+r+3) && holes.every(h => hyp(h[0] - x, h[1] - z) > h[2] + r);
  const find = (wx, wz, rs, reach = 900, want = null) => { for (const r of rs) { let b = null; for (let i = -reach; i <= reach; i += 22) for (let j = -reach; j <= reach; j += 22) { const x = wx + i, z = wz + j, d = hyp(i, j); if (d > reach || b && d >= b[0] || want !== null && district(x, z) !== want || !clearOf(x, z, r)) continue; b = [d, x, z]; } if (b) return { x: b[1], z: b[2], r }; } return null; };
  const T = { t0: 0, t1: 1, t2: 2, t3: 3, t4: 4, t5: 5, t6: 6, t7: 7, t8: 8, t9: 9, t10: 10 }; for (const [k, i] of Object.entries(T)) { const [x, z, r] = S[i], w = Math.min(118, Math.max(64, r * 2.15)); spots[k] = { x, z, r: w * .7, w, g: district(x, z) }; holes.push([x, z, w * .74]); }
  const site = MAP.site[0]; spots.palace = { x: site[0], z: site[1], r: 176 }; holes.push([site[0], site[1], 196]);
  const centre = g => { const l = blocks.filter(b => b.g === g); return [l.reduce((s, b) => s + b.m[0], 0) / l.length, l.reduce((s, b) => s + b.m[1], 0) / l.length]; }, take = (k, q) => { if (q) { spots[k] = q; holes.push([q.x, q.z, q.r]); } }; const cg = centre(GREEN), cl = centre(LAUF);
  take('gardens', find(...cg, [92, 82], 1800, GREEN)); take('church', find(...cl, [58, 48], 1400, LAUF)); take('pool', find(470, 3900, [105, 90, 76])); take('arena', find(-2945, 4500, [100, 84, 72], 1200)); take('balconies', find(-640, 4700, [110, 92, 78], 1200)); { const q = find(5400, 4000, [66, 56]); if (q) { q.w = Math.min(90, q.r * 1.4); q.g = UNDER; take('t11', q); } }
  spots.squares = MAP.squares.map(([x, z]) => { const q = find(x, z, [26, 20, 15], 130); if (q) holes.push([q.x, q.z, q.r]); return q; }).filter(Boolean);
  const joins=joinBoulevards(rawStreets,roads,blockAt);
  const streets=civicWalks(rawStreets,[spots.pool,spots.arena,spots.balconies,spots.gardens,spots.church,...spots.squares].filter(Boolean));
  for (const s of streets) put(s.p, s.w / 2, SG);
  const routes=corridors(roads,streets,H,[...caveMains,...caveLinks].filter(r=>r.p.some(a=>a[1]>=3000))), legs=[], slim=[];
  for(const z0 of LEGS) {
    let built=false;
    for(const d of [0,8,-8,16,-16,24,-24,34,-34,46,-46,60,-60]) {
      const z=z0+d;
      if(Math.abs(z-canal(0))<112 || legs.some(s=>Math.abs(z-s)<120) || routes.blocked(0,z,0,194,26,2)) continue;
      legs.push(z); built=true; break;
    }
    if(built) continue;
    for(const z of [z0,z0+40,z0-40,z0+70,z0-70]) {
      if(Math.abs(z-canal(0))<112) continue;
      const xs=[-66,-44,-22,0,22,44,66].filter(x=>!routes.blocked(x,z,0,11,11,2));
      if(xs.length>=2) { slim.push([z,xs]); break; }
    }
  }
  const towers=Object.entries(spots).filter(([k])=>/^t\d/.test(k)).map(([,s])=>s);
  const inHole=(x,z,m=0)=>holes.some(h=>hyp(h[0]-x,h[1]-z)<h[2]+m) ||
    towers.some(t=>Math.abs(x-t.x)<t.w*.75+12+m && Math.abs(z-t.z)<t.w*.68+12+m);
  const low=(x,z,r)=>H.near(x,z,r)||routes.ground.overlaps(x,z,0,r*2,r*2);
  return { parcel:i=>parcel(MAP,i,level+.17), H, roads, streets, joins, corridors:routes, supports:[], bases:roadReserve(), blocks, blockAt, district, onRoad, onStreet, legs, slim, spots, holes, inHole, low, level, canal, floor, lauf: cl, inside: (x, z, r = 0) => Math.abs(x) < 7500 + r && z > 3000 - r && z < 5600 + r }; }

export function buildDeep(D, { put: draw, barriers }) { const { H, level, floor: F, canal, spots } = D, out = { supports:D.supports, places: [], tables: [], movers: [], cells: [], lines: [], banks: {}, log: {} }, worldRandom = dice(77003);
  out.parcel=D.parcel;out.forms=new Map();
  let parcelSeed=0,lotIndex=-1;
  const rnd = (a=1,b) => {
    if (!parcelSeed) return worldRandom(a,b);
    parcelSeed=(parcelSeed*16807)%2147483647;
    const r=parcelSeed/2147483647;
    return b===undefined ? a*r : a+(b-a)*r;
  }, pick = a => a[Math.floor(rnd(a.length))];
  out.basins=[];
  const wetFloor=roadReserve();
  const put = (m, x, y, z, w, h, d, mat, col, o = {}) => {
    const seed=o.seed ?? rnd();
    if((m==='pine'||m==='leaf') && ((y<level+1 && (wetFloor.contains(x,z)||ground.contains(x,z))) || D.corridors.elevated.overlaps(x,z,o.rot||0,w,d,.15,y-5,y+h+2) ||
        D.bases.overlaps(x,z,o.rot||0,w,d,.15))) return;
    draw(m,x,y,z,w,h,d,mat,col,{...o,deep:true,seed,lotIndex});
  }, box = (...a) => put('box', ...a), glow = (x, y, z, w, h, d, col, k, o) => box(x, y, z, w, h, d, 'glow', col, { seed: k, ...o }), K = { put, box, glow, light() {}, rnd, pick, plain: () => 0 }, Q = quarters(K); K.kit = Q.kit = kits(K, Q); const B = towers(K, Q), S = styles(K, Q, B), M = marks(K, Q, B, S, { level, floor: F, canal });
  // ---- laid surfaces
  const local = roadReserve(), ground = D.corridors.ground;
  const L = {}, face = (n, a, b, c, d, N) => { const u = c.map((v, i) => v - a[i]), w = d.map((v, i) => v - b[i]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hyp(...m) || 1; if (l < 1e-5) return; (L[n] ??= []).push({ P: [a, b, c, d], N: N || Array(4).fill(m.map(v => v / l)) }); };
  const flip = (n, a, b, c, d, N) => { const A = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) + (c[0] - a[0]) * (d[2] - a[2]) - (c[2] - a[2]) * (d[0] - a[0]); A > 0 ? face(n, a, d, c, b, N && [N[0], N[3], N[2], N[1]]) : face(n, a, b, c, d, N); };
  const flat = (n, p, y) => { for (const t of ears(p)) { const v = t.map(i => [p[i][0], y, p[i][1]]); ground.surface(flip, n, v[0], v[1], v[2]); } }, sheet = (n, x, z, R, y) => { const P = i => { const a = i / 56 * 2 * PI, k = R * (1 + .03 * Math.sin(a * 3 + 1) + .018 * Math.sin(a * 5)); return [x + Math.cos(a) * k, y, z + Math.sin(a) * k]; }; for (let i = 0; i < 56; i++) flip(n, [x, y, z], P(i), P(i + 1), P(i + 1)); };
  const ribbon = (n, p, h, y, from = 0, ok = null, N = true, reserve = null) => { let s = from; const edges=ribbonEdge(p,h,y); for (let i = 0; i + 1 < p.length; i++) { const l = hyp(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), s1 = s + l; if (!ok || ok((p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2)) {
      const [a,d]=edges[i],[b,c]=edges[i+1];
      if(reserve===local) local.add(a,b,c,d);
      if(n==='streetlocal') {
        flip(n,a,b,c,d,[[-h,h,s],[-h,h,s1],[h,h,s1],[h,h,s]]);
      } else if(n==='streetwater') {
        ground.surface(flip,n,a,b,c); ground.surface(flip,n,a,c,d);
      } else flip(n, a,b,c,d, N && [[-h, 1, s], [-h, 1, s1], [h, 1, s1], [h, 1, s]]); } s = s1; } return s; };
  for (let x = -7500; x < 7500; x += 100) for (let z = 3000; z < 5600; z += 100) flip('streettar', [x, level, z], [x + 100, level, z], [x + 100, level, z + 100], [x, level, z + 100]);
  // ---- what already stands here: the avenue's legs, and everything great
  const leg = (x, z, m) => Math.abs(x) < 101 + m && (D.legs.some(q => Math.abs(z - q) < 14 + m) || D.slim.some(([q, u]) => Math.abs(z - q) < 8 + m && u.some(v => Math.abs(x - v) < 8 + m))), free = (x, z, m = 0) => !H.near(x, z, m) && !leg(x, z, m), Y = level + .17;
  // Reserve side streets before laying the boulevard sidewalk. Carry the
  // lane to the junction, including the narrowest trading and garden alleys.
  const mouths=new Map(D.joins.map(j=>[j.point,j]));
  for (const s of D.streets) {
    const name = s.market ? 'streetmarket' : s.form === 'footbridge' ? 'streetbridge'
      : s.w < 6 || s.kind==='walk' ? 'streetlane' : 'streetlocal';
    ribbon(name, s.p, s.w/2 - .18, level + (s.market ? .025 : .02),
      0, null, name==='streetlocal', local);
    // Break the boulevard edge stripe only at surviving vehicle entrances.
    // Align this apron to the kerb, including on skewed approaches.
    if(name!=='streetlocal') continue;
    for(const end of [s.p[0],s.p.at(-1)]) {
      const join=mouths.get(end);
      if(!join) continue;
      const {normal:[nx,nz],start:[u,v]}=join, [x,z]=end;
      const dx=x-u, dz=z-v, reach=dx*nx+dz*nz;
      if(reach<.01) continue;
      const half=(s.w/2-.18)*Math.min(1.5,hyp(dx,dz)/reach);
      const cx=x-1.4*dx/reach, cz=z-1.4*dz/reach;
      ribbon('streetnode',[[cx-.15*nx,cz-.15*nz],[cx+2*nx,cz+2*nz]],half,level+.044,0,null,false);
    }
  }
  // ---- wide roads: tar, kerb, pavement, trees and lamps; a patch of plain tar where they meet
  const nodes = junctions(D.roads,6,()=>level+.05,(a,b,c)=>{

    flip('streetnode',a,b,c,c);
  });
  // Fit junctions to the actual lanes, including mid-block entrances.
  const vehicles=D.streets.filter(s=>s.w>=6 && !s.market && s.kind!=='walk' && s.form!=='footbridge');
  const landingRoads=roadReserve();
  for(const r of [...D.roads,...vehicles]){
    const edge=ribbonEdge(dense(r.p,9),r.half??r.w/2-.18,level+.03);
    for(let i=1;i<edge.length;i++)landingRoads.add(...edge[i-1],edge[i][1],edge[i][0]);
  }
  // Clip paving only where ramp landings reach the boulevard.
  for(const r of H.lines) if(r.kind==='ramp' && r.drop){
    const edge=(i,side)=>[r.xz[i][0]-side*r.half*r.t[i][1],r.y[i],r.xz[i][1]+side*r.half*r.t[i][0]];
    for(let i=1;i<r.xz.length;i++){
      if(Math.min(r.y[i-1],r.y[i])>level+.32)continue;
      const quad=[edge(i-1,-1),edge(i,-1),edge(i,1),edge(i-1,1)];
      local.add(...quad);
      ground.add(...quad);
    }
  }
  out.junctions=buildJunctions([
    ...D.roads.map(r=>({...r,main:true})),
    ...vehicles.map(s=>({...s,half:s.w/2-.18}))
  ],{flip,put,y:()=>level+.068,
    reserve:{add(...v){ground.add(...v);local.add(...v);}},
    allowEnd:(x,z,a)=>!H.near(x,z,a.h+4) && (a.main||!D.onRoad(x,z,5))});
  const cross = (x,z,m) => nodes.some(n => n[2]>1 && hyp(n[0]-x,n[1]-z)<n[3]+m);
  for (const r of D.roads) { const p = dense(r.p, 9), big = r.half > 10; ribbon(big ? 'streetmain' : 'streetside', p, r.half, level + .03, 0, null, true, ground); let s = 0; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], l = hyp(b[0] - a[0], b[1] - a[1]); if (l < .5) continue; const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, far = !cross(mx, mz, 6); s += l; const ga = Math.atan2(-t[1], t[0]);
      for (const e of [-1, 1]) { const at = (q, o, y) => [q[0] - t[1] * e * o, y, q[1] + t[0] * e * o], c = at([mx, mz], r.half + 6.5, 0), b0 = D.blockAt(c[0], c[2]); if (!far) continue; const h = r.half, w = h + 3.7; const A=at(a,h,Y), C=at(b,h,Y), U=at(b,w,Y), V=at(a,w,Y);
        local.surface(flip,'streetwalk',A,C,U);
        local.surface(flip,'streetwalk',A,U,V);
        local.curb(face,e>0 ? A : C,e>0 ? C : A,.22);
        if(!b0) continue;
        const q = at([mx, mz], h + 1.1, 0); if (ground.overlaps(q[0],q[2],0,1.25,1.25) || H.near(q[0], q[2], 2.5) || leg(q[0], q[2], 1) || D.inHole(q[0], q[2], -4)) continue; const k = Math.round(s / 9) + (e > 0 ? 2 : 0), f = Q.frame(q[0], q[2], ga);
        if (k % 4 === 0) { f('box', 0, Y, 0, .2, 8.4, .2, 'plain', B.steel); f('box', 0, Y + 8.3, -e * 1.3, .16, .14, 2.8, 'plain', B.steel); f('box', 0, Y + 8.16, -e * 2.3, .4, .12, .9, 'glow', b0.g === UNDER ? [1, .62, .3] : [1, .84, .62], { seed: 6 }); } else if (b0.g === LAUF) { if (rnd() < .4) S.bush(f, 0, Y, 0, rnd(1, 3)); } else if (b0.g !== UNDER || rnd() < .3) Q.tree(q[0], Y, q[2], rnd(.45, .62)); } }
  }
  // ---- fast roads in concrete; their piers keep off every street
  // A high deck may clear even a tower, but its footings still own the lot.
  const reservePier = (f,w,d) => {
    const corner = (u,v) => { const [x,z]=f.at(u*w/2,v*d/2); return [x,F,z]; };
    D.bases.add(corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1));
  };
  const inCanal = (x, z, m = 0) => Math.abs(z - canal(x)) < 104 + m;
  pave(H, { barriers, landingRoads, landingLevel:level, reservePier, flip, face, put, frame: Q.frame, rnd, Q, pier: (x, z, r) => !ground.overlaps(x,z,0,2*r+5,2*r+5,.65) && !inCanal(x,z,r+2) && !leg(x,z,r+2)
      && !D.bases.overlaps(x,z,0,2*r+5,2*r+5), sound: (l, i) => l.kind === 'way' && l.y[i] < level + 40 && D.district(...l.xz[i]) === CORE && Math.sin(l.s[i] / 63 + l.half) > .35 });
  for (const [x, z, R, y0, y1] of H.screws) {
    reservePier(Q.frame(x,z,0),17,17);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, X = x + Math.cos(a) * (R - 16), Z = z + Math.sin(a) * (R - 16); const base=ground.overlaps(X,Z,-a,5,5,1)?y0:F;
    reservePier(Q.frame(X,Z,-a),5,5);
    const spiral=H.lines.find(l=>l.to===(x>0?H.E:H.W) && l.kind==='road');
    // Support each turn from the inside. Follow the grade at the bearing,
    // leaving the carriageway below open and the top merge unobstructed.
    if(spiral) for(let j=12;j<spiral.xz.length-12;j++) {
      const [u,v]=spiral.xz[j], [U,V]=spiral.xz[j+1];
      const side=(u-x)*Math.cos(a)+(v-z)*Math.sin(a);
      if(side<0) continue;
      const l=(v-z)*Math.cos(a)-(u-x)*Math.sin(a);
      const r=(V-z)*Math.cos(a)-(U-x)*Math.sin(a);
      if((l<0)===(r<0)) continue;
      const top=spiral.y[j]+(spiral.y[j+1]-spiral.y[j])*l/(l-r)-1.38;
      box(X+8*Math.cos(a),top-1.9,Z+8*Math.sin(a),20,1.9,2.6,'raw',[.32,.32,.31],{rot:-a});
    }
    box((X+x)/2,y0,(Z+z)/2,R-15,3,4,'raw',[.33,.32,.30],{rot:-a});
    box(X, base, Z, 5, y1 - base - 3, 5, 'raw', [.36, .35, .33], { rot: -a }); } const hub=ground.overlaps(x,z,0,17,17,1)?y0:F; put('cyl', x, hub, z, 17, y1 - hub + 16, 17, 'raw', [.34, .335, .315]); put('cyl', x, y1 + 6, z, 24, 5, 24, 'ribbon', [.18, .22, .23]); for (let k = 1; k < 5; k++) for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, l = R - 23; box(x + Math.cos(a) * (l / 2 + 8), y0 + (y1 - y0) * k / 5, z + Math.sin(a) * (l / 2 + 8), l, 2, 2.2, 'raw', [.33, .32, .30], { rot: -a }); } for (let i = 0; i < 70; i++) { const a = rnd(6.28), r = rnd(14, R - 16); const X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r; if (!ground.overlaps(X,Z,0,4,4)) Q.tree(X,level,Z,rnd(.7,1.4)); } out.places.push([x > 0 ? 'East screw' : 'West screw', x, z]); }
  { const skin = [.34, .335, .315]; for (const l of H.lines) { if (l.kind !== 'way' && l.kind !== 'rail' || l === H.E || l === H.W) continue; for (const e of [0, 1]) { const n = l.xz.length, d = e ? -1 : 1, solid = (x, z) => Math.abs(x) > 7360 || z < 3030 || z > 5570; let i = e ? n - 1 : 0; if (!solid(...l.xz[i])) continue; while (i + d > 0 && i + d < n - 1 && solid(...l.xz[i + d])) i += d; const [x, z] = l.xz[i], t = l.t[i], deep = Math.min(230, Math.abs((e ? l.len : 0) - l.s[i]) + 8), f = Q.frame(x, z, Math.atan2(t[1] * d, -t[0] * d)), y = l.y[i], w = l.half * 2, foot = F - 2; // A local street can continue beneath the back of a portal.
    const a=Math.atan2(t[1]*d,-t[0]*d);
    const span=ground.overlaps(...f.at(deep/2,0),a,deep,w+13,1);
    const bottom=span ? y-1.2 : foot;
    // Follow the curve beyond the portal. A long tangent box here cuts
    // across the lanes and the tracks before reaching the map boundary.
    for(let k=i;k-d>=0 && k-d<n;k-=d) {
      const [u,v]=l.xz[k], [U,V]=l.xz[k-d], L=hyp(U-u,V-v);
      const turn=Math.atan2(v-V,U-u), wall=Q.frame((u+U)/2,(v+V)/2,turn);
      const roof=Math.max(l.y[k],l.y[k-d])+9;
      wall('box',0,roof,0,L+.5,4,w+14,'raw',skin);
      for(const side of [-1,1]) {
        const offset=side*(w/2+4);
        wall('box',0,bottom,offset,L+.55,roof-bottom,6,'raw',skin);
        if(span && k%2 && !ground.overlaps(...wall.at(0,offset),turn,6,4,1))
          wall('box',0,foot,offset,6,bottom-foot,4,'stone',skin);
      }
    }
    for (const q of [-1, 1]) f('box', 1, foot, q * (w / 2 + 4.4), 8, y - foot + 15, 6, 'stone', skin); f('box', -1.2, y + 9.4, 0, 4, 3.4, w + 16, 'stone', [.38, .372, .35]); for (let k = 0; k < 6; k++) f('box', -1.1, y + 8.2, (k - 2.5) * w / 6.4, .5, .25, 1.6, 'glow', [1, .72, .4], { seed: 6 }); } } }
  // ---- water: the river across the floor, its creeks, and the drowned blocks
  for (const [w, q] of MAP.water) { const p = dense(pr(q), 14), h = w / 2, dry = (x, z) => D.onRoad(x, z, 1.5) || D.onStreet(x, z, 1) || inCanal(x, z, 2) || D.inHole(x, z, 2); ribbon('streetwater', p, h, level + .13, 0, (x,z)=>!inCanal(x,z,2)&&!D.inHole(x,z,2), false); for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; if (dry(x, z)) continue; const g = D.district(x, z); for (const e of [-1, 1]) { const X = x - t[1] * e * h, Z = z + t[0] * e * h; if (ground.overlaps(X,Z,Math.atan2(-t[1],t[0]),l+1,5,1)||D.bases.overlaps(X,Z,0,5,5)) continue; if (g === LAUF || g === GREEN) { box(X, level - .3, Z, rnd(2, 5), rnd(.8, 1.8), rnd(2, 4), 'stone', [.30, .30, .27], { rot: rnd(3) }); if (rnd() < .7) Q.tree(X - t[1] * e * 4, level, Z + t[0] * e * 4, rnd(.6, 1.2)); } else { box(X, level - .4, Z, l + .4, 1.5, 1, 'stone', [.33, .325, .31], { rot: Math.atan2(-t[1], t[0]) }); if (i % 2) box(X, level + 1, Z, .16, 1, .16, 'plain', B.steel); } } } }
  for(const {P} of L.streetwater||[]) wetFloor.add(...P);
  // ---- blocks: the raised ground everything stands on
  const PAD = ['streetpad0', 'streetpad1', 'streetpad2', 'streetpad3', 'streetpad4'], scatter = (b, k, fn) => { const xs = b.p.map(q => q[0]), zs = b.p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); for (let i = 0; i < k; i++) { const x = rnd(x0, x1), z = rnd(z0, z1); if (!ground.contains(x,z) && inside(b.p, x, z) && free(x, z, 2.5) && !D.inHole(x, z, 1)) fn(x, z); } };
  const palace = spots.palace, church = spots.church; for (const b of D.blocks) { if (hyp(b.m[0] - palace.x, b.m[1] - palace.z) < palace.r || church && hyp(b.m[0] - church.x, b.m[1] - church.z) < church.r + 6) continue; const green = b.u === 2 || b.u === 6 || b.u === 1, name = b.u === 7 || green ? 'streetlawn' : PAD[b.g];
    flat(name,b.p,Y);
    // Keep a dry perimeter. Only inset star-shaped lots with a clear centre.
    if(b.u===7 && b.A>1350 && inside(b.p,...b.m)){
      const [x,z]=b.m;
      const ring=b.p.map(([u,v])=>[x+(u-x)*.67,z+(v-z)*.67]);
      if(ring.every(([u,v])=>inside(b.p,u,v))) {
        flat('lake',ring,level+.1);
        out.basins.push(ring);
        for(const [u,v] of ring) {
          const X=x+(u-x)*1.24,Z=z+(v-z)*1.24;
          if(inside(b.p,X,Z)&&free(X,Z,4)&&!ground.overlaps(X,Z,0,6,6)&&!wetFloor.contains(X,Z))
            Q.tree(X,Y,Z,.68);
        }
      }
    }
     for (let i = 0; i < b.p.length; i++) { const p = b.p[i], q = b.p[(i + 1) % b.p.length]; ground.curb(face,[q[0],Y,q[1]],[p[0],Y,p[1]],.22); }
    if (b.u === 2 || b.u === 1 || b.u === 6) scatter(b, b.A / (b.u === 6 ? 55 : 95), (x, z) => Q.tree(x, Y, z, b.g === PALACE && rnd() < .25 ? rnd(.5, .7) : rnd(.6, b.u === 6 ? 1.6 : 1.15))); if (b.u === 2 && b.A > 900 && !ground.overlaps(...b.m,0,16,16) && !D.inHole(...b.m,8)) { const f = Q.frame(...b.m, rnd(3)); f('cyl', 0, Y - .04, 0, 15, .1, 15, 'paving', [.33, .31, .27]); if (free(...b.m, 9)) { f('cyl', 0, Y, 0, 6, .7, 6, 'stone', [.38, .37, .34]); f('cyl', 0, Y + .3, 0, 5.2, .5, 5.2, 'water', [.03, .06, .06]); f('cyl', 0, Y, 0, .8, 2.4, .8, 'stone', [.42, .41, .38]); for (let i = 0; i < 6; i++) f('box', Math.cos(i * 1.05) * 6.4, Y, Math.sin(i * 1.05) * 6.4, 2, .5, .6, 'plain', S.WOOD[3], { turn: -i * 1.05 + PI / 2 }); } }
    if (b.u === 3 || b.u === 4) { let L0 = 0, a = 0; b.p.forEach((p, i) => { const q = b.p[(i + 1) % b.p.length], l = hyp(q[0] - p[0], q[1] - p[1]); if (l > L0) { L0 = l; a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]); } }); if (a > PI / 2) a -= PI; const f = Q.frame(...b.m, a), W0 = b.A / L0, ok = (w, d) => !ground.overlaps(...b.m,a,w,d,1) && [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].every(([u, v]) => { const q = f.at(u * w / 2, v * d / 2); return inside(b.p, ...q) && free(...q, 2) && !D.inHole(...q, 1); }); let k = 1; while (k > .3 && !ok(L0 * .7 * k, W0 * .6 * k)) k -= .07; if (k > .3) { const w = L0 * .7 * k, d = W0 * .6 * k; if (b.u === 4) { const n = 4; f('box', 0, Y, d * .2, w, n * 3.6, d * .5, 'ribbon', [.42, .40, .35]); f('box', 0, Y + n * 3.6, d * .2, w + .6, .8, d * .5 + .6, 'stone', [.33, .32, .30]); f('box', -w * .4, Y, -d * .15, w * .2, n * 2.8, d * .4, 'plaster', [.40, .36, .28]); f('box', w * .1, Y, -d * .3, w * .6, .06, d * .32, 'plain', [.16, .07, .04]); } else { const s = Math.min(w, d, 20); f('box', 0, Y, 0, s, .9, s * .8, 'stone', [.33, .32, .30]); f('box', 0, Y + .9, 0, s * .7, s * .22, s * .5, 'plaster', S.LACQ); f('box', 0, Y + 1.1, -s * .255, s * .5, s * .16, .1, 'glow', [1, .7, .4], { seed: .8 }); S.hip(f, Y + .9 + s * .22, 0, 0, s, s * .78, s * .26, S.TILES[2]); for (const e of [-1, 1]) f('box', e * s * .16, Y, -s * .56, .4, s * .26, .4, 'plain', S.LACQ); f('box', 0, Y + s * .24, -s * .56, s * .46, .5, .6, 'plain', S.LACQ); for (const e of [-1, 1]) S.lantern(f, e * s * .3, Y + 1.2, -s * .44, 1.3); } } scatter(b, b.A / 130, (x, z) => { const q = f.at(0, 0), c = Math.cos(a), s = Math.sin(a), dx = x - q[0], dz = z - q[1]; if (Math.abs(dx * c - dz * s) > L0 * .38 * k || Math.abs(dx * s + dz * c) > W0 * .34 * k) Q.tree(x, Y, z, rnd(.45, .9)); }); } }
  // ---- the great things of this floor
  for (const [k, s] of Object.entries(spots)) if (/^t\d/.test(k)) { if (s.g === UNDER || k === 't4' || k === 't8') { M.hung(s.x, s.z, s.w, s.rise); out.places.push(['Hung homes ' + (+k.slice(1) + 1), s.x, s.z]); } else for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI, x = s.x + Math.cos(a) * s.r * 1.02, z = s.z + Math.sin(a) * s.r * 1.02; if (free(x, z, 3) && !ground.overlaps(x,z,0,3,3)) Q.tree(x, Y, z, rnd(.7, 1.1)); } }
  M.palace(palace.x, palace.z, palace.r, .12, sheet); out.places.push(['Water palace', palace.x, palace.z]); if (spots.gardens) { const s = spots.gardens; M.gardens(s.x, s.z, .2, Math.min(110, s.r * 1.12)); out.places.push(['Hanging gardens', s.x, s.z]); } if (church) { M.church(church.x, church.z, .3, sheet); out.places.push(['Drowned church', church.x, church.z]); } out.places.push(['Pump house', ...M.pumps(5230, D)]); spots.squares.forEach((s, i) => { M.screens(s.x, s.z, s.r, rnd(3), free); if (i < 3) out.places.push(['Screen square ' + (i + 1), s.x, s.z]); });
  const old = []; for (let i = -26; i <= 26; i++) old.push([D.lauf[0] + i * 19, D.lauf[1] + 90 + 60 * Math.sin(i / 9)]); M.viaduct(old, (x, z, m) => free(x, z, m) && !ground.overlaps(x,z,0,2*m,2*m) && !D.inHole(x, z, 6)); out.places.push(['Old arches', ...old[26]]); const arcade = (x, z, m) => old.some(q => hyp(q[0] - x, q[1] - z) < 10 + m);
  // homes pile higher the nearer they stand to a great tower
  const feet = Object.entries(spots).filter(([k, s]) => /^t\d/.test(k)).map(([, s]) => s), climb = (x, z) => { let m = 1e9; for (const s of feet) m = Math.min(m, hyp(s.x - x, s.z - z) - s.r); return Math.max(0, 4 - m / 70); };
  // ---- every lot on the map, by district
  const n9 = MAP.lots.length / 9, count = [0, 0, 0, 0, 0]; let shut=0,refitted=0;
  const families = {}, rejected={road:0,opening:0,arches:0,occupied:0};
  // Isolate random choices per parcel. Adding one storefront should never
  // reshuffle the adjoining street, plantings, traffic or distant markets.
  for (let i = 0; i < n9; i++) { const o = i * 9, [x, z, a0, length, depth, plannedFloors, use, g, flag] = MAP.lots.slice(o, o + 9), a = a0 / 1000;
    const sourceBlock=D.blocks[MAP.lotPlan[i*3+1]].id;
    // Step down towards the public walk, deeper at the four mouth streets.
    const plaza=g===CORE ? [spots.pool,spots.arena,spots.balconies].reduce((nearest,s)=>{
      const dx=Math.abs(x-s.x), dz=Math.abs(z-s.z), gap=hyp(dx,dz)-s.r;
      return gap<nearest.gap ? {gap,axis:Math.min(dx,dz)<24,pool:s===spots.pool}:nearest;
    },{gap:Infinity}) : {gap:Infinity};
    // Build coherent groups along a street, then step down at civic entrances.
    const band=Math.sin(x/108+z/72)+.6*Math.cos(z/41-x/170);
    const localFloors=Math.max(2,Math.round(plannedFloors*(band<-.48?.62:band<.48?.84:1)));
    const fl=plaza.gap<75 ? Math.min(localFloors,Math.max(3,Math.floor((plaza.axis?3:5)+plaza.gap*.23))) : Math.min(plannedFloors,localFloors);
    if(g===CORE && (study.has(sourceBlock)|| (plaza.pool && plaza.gap<40))){
      const parcel=D.parcel(i);
      const form=massing(parcel,fl,p=>ground.intersects(p)||D.bases.intersects(p)
        ||D.corridors.elevated.intersects(p,Y-4,Y+fl*4.2+10)
        ||p.some(([u,v])=>D.inHole(u,v,.5)||!free(u,v,.45)));
      if(form){
        parcelSeed=1+form.seed;lotIndex=i;
        out.forms.set(i,form);
        count[g]++;families[form.kind]=(families[form.kind]||0)+1;

        continue;
      }
    }
    let len=length,d=depth;
    let blocked=ground.overlaps(x,z,a,len,d,.12);
    if(blocked) for(const inset of [.25,.55,1.1,2]) {
      const L=length-2*inset, W=depth-2*inset;
      if(L<3.4 || W<4) break;
      if(ground.overlaps(x,z,a,L,W,.12)) continue;
      len=L; d=W; blocked=false; refitted++; break;
    }
    const w=len-.1, f=Q.frame(x,z,a), r=hyp(len,d)/2;
    const reason=blocked || wetFloor.overlaps(x,z,a,len,d,.45) ? 'road'
      : D.inHole(x,z,r) ? 'opening'
      : g===LAUF && arcade(x,z,r*.6) ? 'arches'
      : D.corridors.elevated.overlaps(x,z,a,len,d,.2,Y-4,Y+fl*4.2+6) ||
        D.bases.overlaps(x,z,a,len,d,.25) ||
        ![[0,0],[-1,-1],[1,-1],[1,1],[-1,1]].every(([u,v])=>free(...f.at(u*len/2,v*d/2),1.2)) ? 'occupied' : null;
    if(reason) { rejected[reason]++; shut++; continue; }
    count[g]++; const main = flag & 1;
    const block = D.blocks[MAP.lotPlan[i*3+1]], store = MAP.lotPlan[i*3+2];
    const seed=(Math.imul(Math.round(x*10),73856093) ^ Math.imul(Math.round(z*10),19349663))>>>0;
    lotIndex=i;
    parcelSeed=1 + seed % 2147483646;
    if (use === 5 && (!main || g === CORE || g === GREEN)) { if (g === LAUF) S.drowned(f, Y, w, d, 1); else { for (let k = 0; k < len * d / 60; k++) { const q=f.at(rnd(-.4,.4)*len, rnd(-.4,.4)*d); if(!ground.contains(...q)) Q.tree(q[0],Y,q[1],rnd(.4,.75)); } if (rnd() < .5) f('car', rnd(-.2, .2) * len, Y, 0, 1.8, 1.45, 4.3, 'vehicle', pick(PAINT)); } continue; }
    if((g===GREEN||g===CORE||g===UNDER) && !store && use!==1 && use!==2 &&
       w>=14 && d>=15 && (seed%5===0 || (band<-.48 && seed%2===0))){
      steppedCourt(f,Y,w,d,fl,seed,g===UNDER);
      families.court=(families.court||0)+1;
      continue;
    }
    if (g === PALACE) S.palace(f, Y, w, d, fl); else if (g === UNDER) S.under(f, Y, w, d, Math.max(2, Math.round(fl * rnd(1.1, 1.9) + 1.6 * climb(x, z)) + (main ? 2 : 0))); else if (g === LAUF) S.drowned(f, Y, w, d, fl);
    else {
      const kind=frontageType(use,store,g===GREEN,block.part,w,d,fl);
      families[kind]=(families[kind]||0)+1;
      buildFrontage(kind,f,Y,w,d,fl,block.part,g===GREEN,K,B,S);
    }
  }
  lotIndex=-1;
  parcelSeed=0;
  out.galleries=galleries(out.forms,D,Y,Q);
  for(const [i,form] of out.forms){
    parcelSeed=1+form.seed;lotIndex=i;
    assemble(form,Y,Q,flip,face);
  }
  lotIndex=-1;parcelSeed=0;
  // A pole on one street's edge can land in a second street's centre.
  // Keep the central travel strip of every crossing clear, including walks.
  const travel=roadReserve(), occupied=roadReserve();
  for(const s of D.streets) {
    const edge=ribbonEdge(s.p,Math.max(.5,s.w/2-.72),level);
    for(let i=1;i<edge.length;i++)
      travel.add(edge[i-1][0],edge[i][0],edge[i][1],edge[i-1][1]);
  }
  // Reserve the curbside stall as a whole, including its wider canopy.
  // Keep the two sides of a street independent from adjacent intersections.
  for(let i=0;i<n9;i++){
    const o=i*9;
    if(MAP.lots[o+7]!==UNDER)continue;
    const p=D.parcel(i).ring.map(([x,z])=>[x,Y,z]);
    for(let j=2;j<p.length;j++)occupied.add(p[0],p[j-1],p[j]);
  }
  function bay(f,t,edge,side,width,depth){
    const a=Math.atan2(-t[1],t[0]);
    for(const sign of [side,-side]){
      const off=sign*(edge+depth*.5+.44),pos=f.at(0,off);
      if(D.inHole(...pos,width*.6)||!free(...pos,width*.6)||
         [travel,ground,D.bases,occupied].some(r=>r.overlaps(...pos,a,width,depth,.12)))continue;
      const q=(u,v)=>{const [x,z]=f.at(u*width/2,off+v*depth/2);return [x,Y,z]};
      occupied.add(q(-1,-1),q(1,-1),q(1,1),q(-1,1));
      return off;
    }
  }
  // ---- life in the narrow streets
  for (const s of D.streets) { if(s.kind==='walk' || s.form==='footbridge') continue; const p = dense(s.p, 13); let pole=null; const side=s.id%2?1:-1; for (let i = 1; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], [x, z] = a; const g=D.district(x,z); if (!free(x, z, 2) || D.onRoad(x, z, 2) || D.inHole(x, z)) {pole=null; continue;} const f = Q.frame(x, z, Math.atan2(-t[1], t[0])), h = s.w / 2 - .35, e = rnd() < .5 ? 1 : -1, r = rnd(), y = level;
      if (s.market && (g===CORE || g===GREEN)) {
        // A market's red edge and paired drains stop short of the next
        // cross street. Work inside the paved strip and leave a clear aisle.
        if(g===CORE && s.w>4.6 && l>4 && i+2<p.length) {
          const v=e*(h-.04), len=Math.min(l-.5,10);
          if(!travel.overlaps(...f.at(l/2,v),Math.atan2(-t[1],t[0]),len,.12)) {
            f('box',l/2,y+.028,v,len,.014,.096,'plain',[.55,.075,.04]);
            if(i%3===1) f('box',l/2,y+.027,v-e*.24,.7,.017,.31,'ribs',[.065,.073,.068]);
          }
        }
        // Suspend lights from a real span across the shopping lane.
        if (i%2 && s.w<=9) {
          f('box',0,y+5.6,0,.055,.06,s.w+1.5,'plain',B.ink);
          for(const j of [-1,0,1]) S.lantern(f,0,y+5.12,j*s.w*.29,.78);
        }
      } else if (g === UNDER) { if (r < .1 && s.w < 6) { const Y1 = y + rnd(5.5, 13); f('box', 0, Y1, 0, 1.7, .25, s.w + 3, 'plain', B.steel); for (const q of [-.8, .8]) f('box', q, Y1 + 1, 0, .07, .07, s.w + 3, 'plain', B.steel); } else if (r < .3) { const Y1 = y + rnd(5, 9); f('box', 0, Y1, 0, .05, .05, s.w + 1, 'plain', B.ink); if (rnd() < .5) for (let k = 0; k < 6; k++) f('box', 0, Y1 - .36, (k - 2.5) * s.w / 6, .3, .36, .3, 'glow', [1, .66, .3], { seed: rnd(2, 4) }); else for (let k = 0; k < 4; k++) f('box', 0, Y1 - .95, (k - 1.5) * s.w / 4.6, .05, .95, .75, 'plain', pick([[.4, .39, .36], [.3, .08, .06], [.08, .16, .24], [.36, .27, .08], [.1, .2, .15]])); } else if (r < .46) { f('box', 0, y, e * h, .16, 4.6, .16, 'plain', B.ink); f('box', 0, y + 4.4, e * (h - .5), .5, .3, .5, 'glow', pick([[1, .6, .26], [1, .72, .4], [.4, 1, .7]]), { seed: rnd(2, 5) });  } else if(r<.6){
        const w=rnd(.8,2), height=rnd(.6,1.6), c=B.jit(pick(S.RUST),.3), at=bay(f,t,h,e,w,.9);
        const seed=rnd();
        if(at!==undefined)f('box',0,y,at,w,height,.9,'ribs',c,{seed});
      }else if(r<.68&&s.w>5){
        const c=pick(B.SIGN), skin=pick(B.SHEET), seed=rnd(), cap=rnd(), bulb=rnd(2,5);
        const at=bay(f,t,h,e,3,2.2);
        if(at!==undefined){
          f('box',0,y,at,2.4,1,1.4,'plain',skin,{seed});
          for(const x of [-1.09,1.09])f('box',x,y+1,at,.1,1.4,.1,'plain',B.ink,{seed});
          f('box',0,y+2.4,at,3,.1,2.2,'plain',c,{seed:cap});
          f('box',0,y+2.24,at,1.6,.16,.3,'glow',[1,.7,.36],{seed:bulb});
        }
      }}
      else if (g === PALACE) { if (r < .34) { f('box', 0, y, e * h, .16, 2.6, .16, 'plain', S.WOOD[0]); S.lantern(f, 0, y + 2.1, e * (h - .35), 1.15); } else if (r < .42 && s.w < 7) { f('box', 0, y + 5.2, 0, .05, .05, s.w, 'plain', B.ink); for (let k = 0; k < 4; k++) S.lantern(f, 0, y + 4.4, (k - 1.5) * s.w / 4.4, .8); } else if (r < .5) Q.tree(...S.at3(f, 0, y, e * h), .42); }
      else if (g === GREEN) { if (r < .6 && s.w > 5) Q.tree(...S.at3(f, 0, y, e * h), rnd(.4, .65)); else if (r < .7) f('cyl', 0, y, e * h, .4, 3.4, .4, 'glow', [1, .9, .7], { seed: .5 }); }
      else if (g === LAUF) { if (r < .4) S.bush(f, 0, y, e * h, rnd(1, 3)); else if (r < .5) f('box', 0, y, e * h, .3, rnd(4, 9), .3, 'raw', S.MOSS[0], { turn: rnd(3) }); else if (r < .56) S.rubble(f, 4, s.w, y, 2); else if (r < .6) f('car', 0, y - .15, e * h * .5, 1.8, 1.4, 4.2, 'plain', [.19, .12, .07], { turn: rnd(6) }); }
      else if (i % 2) {
        const [px,pz]=f.at(0,side*h);
        if(travel.overlaps(px,pz,0,.3,.3) || D.onRoad(px,pz,1) ||
           D.corridors.elevated.overlaps(px,pz,0,2,2,0,y,y+10)) { pole=null; continue; }
        f('box',0,y,side*h,.28,9,.28,'raw',[.33,.32,.30]);
        f('box',0,y+8,side*h,.12,.12,1.8,'plain',B.ink);
        const now=[-.7,.7].map(q=>f.at(0,side*h+q));
        if(pole) now.forEach(([X,Z],j)=>{
          const [U,V]=pole[j], len=hyp(X-U,Z-V);
          if(len>.1 && len<30) box((X+U)/2,y+8,(Z+V)/2,len,.05,.05,'plain',B.ink,{rot:Math.atan2(V-Z,X-U)});
        });
        pole=now;
        f('cyl', .1, y + 6.6, side * h, .55, 1.1, .55, 'plain', B.steel); f('box', -.3, y + 5.2, side * (h - .5), .3, .14, .8, 'glow', [1, .9, .72], { seed: 3 }); } else if (!s.blind && r < .3 && s.w > 6.5) f('car', 0, y, e * (h - 1), 1.75, 1.45, 4.2, 'vehicle', pick(PAINT), { turn: PI / 2 }); else if (r < .5 && s.w>=6) {
          // Park parallel to the kerb. Alternate a single bike and a pair.
          const v=e*(h-.34);
          if(!D.onRoad(x,z,5) && !travel.contains(...f.at(0,e*h))) {
            for(let k=0;k<(r<.4?1:2);k++) {
              const u=k*2, paint=pick([[.36,.042,.025],[.05,.08,.13],[.38,.4,.37]]);
              for(const q of [-.54,.54]) f('box',u+q,y+.04,v,.38,.4,.18,'plain',B.ink);
              f('box',u,y+.33,v,1.26,.25,.44,'plain',paint);
              f('box',u-.2,y+.58,v,.73,.14,.46,'plain',B.ink);
              f('box',u+.48,y+.57,v,.21,.44,.43,'plain',paint);
              f('box',u+.49,y+1,v,.09,.07,.62,'plain',B.steel);
              f('box',u+.6,y+.83,v,.06,.14,.24,'plain',[.72,.7,.51]);
            }
          }
        } else if (r < .62 && s.w >= 6 && s.w < 7) { const c = pick(B.SIGN); f('box', 0, y, e * (h - .8), 2.6, 1, 1.3, 'plain', pick(B.SHEET)); f('frust', 0, y + 2.4, e * (h - 1), 3.6, .7, 3, 'plain', c); f('box', 0, y + 2.2, e * (h - 1), 1.8, .14, .4, 'glow', [1, .76, .42], { seed: rnd(2, 5) }); } } }
  // ---- along the canal's feet: cargo yards, sheds and car parks in the working districts, planted banks in the quiet ones
  for (let x = -7340; x < 7400; x += 29) for (const e of [-1, 1]) { const z = canal(x), a = Math.atan2(2, canal(x + 1) - canal(x - 1)), f = Q.frame(x, z, a), g = D.district(...f.at(e * 230, 0)), ok = (u, v, m) => { const q = f.at(u, v); return free(...q, m) && !ground.overlaps(...q,a,m*2,m*2,.4) && !D.bases.overlaps(...q,a,m*2,m*2,.4) && !D.inHole(...q, 2) && Math.abs(q[0] + 640) > 150 && Math.abs(q[0] - 1900) > 150 && Math.abs(q[0] - 5230) > 70; }, bay = Math.round((x + 7340) / 29) % 2, k = Math.sin(x / 210 + e) + Math.sin(x / 87);
    if (g === PALACE || g === GREEN || g === LAUF) { for (let i = 0; i < 9; i++) { const u = e * rnd(56, 206), v = rnd(-14, 14); if (ok(u, v, 2)) Q.tree(...S.at3(f, u, level, v), rnd(.6, 1.4)); } if (Math.abs(x-5230)>90) flat('streetlawn', [f.at(e*55,-14.5),f.at(e*205,-14.5),f.at(e*205,14.5),f.at(e*55,14.5)],level+.10); continue; }
    if (k > .5) { for (let i = 0; i < 6; i++) { const u = e * (62 + i * 25), v = bay ? 0 : 2; if (!ok(u, v, 8)) continue; for (let n = 1 + Math.floor(rnd(4)), q = 0; q < n; q++) f('box', u + rnd(-.3, .3), level + q * 2.65, v, 12.2, 2.6, rnd() < .5 ? 5.1 : 2.45, 'ribs', B.jit(pick([[.32, .07, .04], [.06, .13, .22], [.30, .31, .31], [.33, .18, .05], [.05, .17, .14]]), .2)); if (rnd() < .5 && ok(u,v+8,6.2)) f('box', u, level, v + 8, 12.2, 2.6, 2.5, 'ribs', B.jit(pick(S.RUST), .2)); } }
    else if (k > -.6) { for (let i = 0; i < 5; i++) { const u = e * (66 + i * 29), w = rnd(12, 22), d = rnd(10, 18); if (!ok(u, 0, Math.max(w,d)/2+1)) continue; g === UNDER ? S.under(Q.frame(...f.at(u, 0), a), level, w, d, 3) : (f('box', u, level, 0, w, rnd(5, 9), d, 'ribs', B.jit(pick(B.SHEET), .2)), f('box', u, level + .2, -d / 2 - .06, w * .5, 3.4, .1, 'glow', [1, .78, .5], { seed: rnd() < .5 ? .8 : .02 })); } }
    else for (let i = 0; i < 44; i++) { const u = e * (58 + (i % 22) * 6.8), v = i < 22 ? -7 : 7; if (rnd() < .6 && ok(u, v, 2.5)) f('car', u, level, v, 1.8, 1.45, rnd(4, 4.7), 'vehicle', pick(PAINT), { turn: rnd() < .5 ? PI : 0 }); } }
  // ---- stations on the canal line
  { const l = H.rail; MAP.stations.forEach(([X, Z], i) => { const s0 = H.project(l, [X, Z]).s; for (let u = -44; u < 44; u += 8) { const p = H.at(l, s0 + u), q = H.at(l, s0 + u + 4), f = Q.frame(p[0], p[1], Math.atan2(-(q[1] - p[1]), q[0] - p[0])), y = H.high(l, s0 + u); for (const e of [-1, 1]) { f('box', 0, y - .8, e * 7.4, 8.2, 1.9, 4.6, 'raw', [.35, .34, .32]); f('box', 0, y + 1.1, e * 5.25, 8.2, .06, .3, 'plain', [.46, .33, .05]); f('box', 0, y + 1.1, e * 8.6, .25, 3.6, .25, 'plain', B.steel); f('box', 0, y + 4.7, e * 7, 8.3, .3, 5.6, 'ribs', [.34, .36, .355]); f('box', 0, y + 4.5, e * 7, 4, .12, .3, 'glow', [.9, .95, 1], { seed: 1 }); if (!ground.overlaps(...f.at(0, e * 8.6),0,2,2)) f('box', 0, level, e * 8.6, .7, y - level - .6, .9, 'raw', [.33, .32, .30]); } } if (i < 4) out.places.push(['Station ' + (i + 1), X, Z]); }); }
  // ---- spurs of rock where the cliff comes down on to the floor: leaning slabs over a skirt of scree, green on top
  for (let i = 0; i < MAP.rock.length; i += 3) { const [x, z, h] = MAP.rock.slice(i, i + 3), T = Math.min(-F - 8, h - F); if (T < 14 || D.inHole(x, z, 26) || Math.abs(x) < 130) continue; let m = 0; for (const r of [26, 46, 66]) { if ([0, 1, 2, 3, 4, 5, 6, 7].some(k => { const X = x + Math.cos(k * .785) * r, Z = z + Math.sin(k * .785) * r; return D.blockAt(X, Z) || D.low(X, Z, 6) || D.onStreet(X, Z, 3) || Math.abs(Z - canal(X)) < 212; })) break; m = r; } if (!m || ground.overlaps(x,z,0,m*2.4,m*2.4) || (z < 3110 || z > 5490) && rnd() < .5) continue; const H = Math.min(T, m * 2.3) * rnd(.6, 1), c = [.40, .385, .36].map(v => v * rnd(.74, 1)), w = Math.min(74, m * 1.3); // Stagger the strata down towards the floor. All feet share one base.
    const angle=.32*Math.sin(z/370)+.13*Math.cos(x/190), f=Q.frame(x,z,angle);
    if(D.bases.overlaps(x,z,angle,w*1.55,w*1.25)||
       D.corridors.elevated.overlaps(x,z,angle,w*1.55,w*1.25,2,F,F+H+2)||
       wetFloor.overlaps(x,z,angle,w*1.55,w*1.25))continue;
    for(let j=-2;j<=2;j++){
      const height=H*(1-.33*Math.abs(j))*rnd(.83,1);
      f('taper',j*w*.235,F-3,w*.08*Math.sin(j),w*.55,height,w*rnd(.73,1.02),'rock',c);
    }
  }
  finishFloor(L);
  // ---- surfaces, handed over
  const G = { ...junctionMaterials, yardPaving:['paving',[.33,.26,.21]], houseRoof:['raw',[.32,.32,.29]], porchRoof:['stone',[.21,.2,.19]], streetlane: ['paving',[.235,.224,.212]], streetmarket: ['paving',[.36,.225,.15]], streetbridge: ['ribs',[.28,.245,.21]], streettar: ['paving', [.178,.17,.155]], streetnode: ['road', [3.5, 1, 8]], streetpaint:['plain',[.54,.51,.414]], streetmain: ['road', [12, .3, 6]], streetside: ['road', [8.6, .3, 6]], streetlocal: ['road', [4.4, 1, 7]], streetstripes: ['road', [6, 0, 2]], streetwalk: ['paving', [.31, .30, .285]], streetcurb: ['stone', [.36, .35, .33]], streetpad0: ['stone', [.27, .255, .22]], streetpad1: ['stone', [.17, .167, .16]], streetpad2: ['stone', [.15, .135, .12]], streetpad3: ['leaf', [.10, .12, .06]], streetpad4: ['leaf', [.085, .10, .045]], streetlawn: ['leaf', [.085, .108, .052]], streetwater: ['water', [.02, .045, .04]], lake: ['water', [.025, .055, .045]], verge: ['paving', [.17, .17, .165]], deck: ['raw', [.37, .36, .34]], fastway: ['road', [12.6, 3, 1]], fastramp: ['road', [3.9, 1, 4]], fastring: ['road', [5.4, 2, 4]], fastroad: ['road', [6.2, .3, 0]], fastrail: ['road', [5.2, 2, 3]], gore: ['road', [5, 0, 5]], steel: ['plain', [.42, .43, .43]], panel: ['plain', [.30, .37, .345]], hedge: ['leaf', [.06, .082, .034]] };
  // The canyon is 15 km wide. Bound the dense surfaces by area so the
  // renderer can cull distant sectors without breaking a ribbon at a seam.
  for (const [n,faces] of Object.entries(L)) {
    const groups=new Map();
    for(const face of faces) {
      const [x,,z]=face.P[0];
      const key=faces.length<1800?0:Math.floor(x/1500)*100+Math.floor(z/1500);
      if(!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(face);
    }
    for(const [key,group] of groups) {
      const lo=[Infinity,Infinity,Infinity], hi=[-Infinity,-Infinity,-Infinity];
      for(const {P} of group) for(const p of P) for(let i=0;i<3;i++) {
        lo[i]=Math.min(lo[i],p[i]); hi[i]=Math.max(hi[i],p[i]);
      }
      const at=lo.map((v,i)=>(v+hi[i])/2);
      at.push(hyp(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2+2);
      const mesh='streetc'+n+'_'+key;
      lay(mesh,group);
      draw(mesh,0,0,0,1,1,1,...G[n],{seed:.5,flat:true,at});
    }
    delete L[n];
  }
  // ---- traffic
  const tables = out.tables, movers = out.movers, add = (pts, closed) => { const q = [0]; for (let i = 1; i < pts.length; i++) q.push(q[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2])); tables.push({ pts: new Float32Array(pts.flat()), s: Float32Array.from(q), L: q.at(-1), closed: !!closed }); return tables.length - 1; }, car = (id, dir, off, s, v, big = .14) => movers.push(rnd() < big ? { path: id, off, dir, s, v, size: [2.5, 3.3, rnd(8, 12)], y: .08, mesh: 'coach', col: pick([[.33, .32, .29], [.27, .12, .05], [.13, .14, .17], [.08, .16, .14]]) } : { path: id, off, dir, s, v, size: [1.85, 1.5, rnd(4.1, 4.8)], y: .08, mesh: 'car', col: pick(PAINT) });
  for (const l of H.lines) { const id = add(lanePath(l).map((p, i) => [p[0], l.y[i], p[1]]), l.closed); if (l.kind === 'way') { for (const dir of [-1, 1]) for (let k = 0; k < 3; k++) for (let u = rnd(40); u < l.len; u += rnd(24, 110)) car(id, dir, dir * (l.lanes?.[k] ?? 1.6 + (k + .5) * 3.6), u, [24, 20, 16][k]); } else if (l.kind === 'rail') { for (const dir of [-1, 1]) for (let t = 0; t < 5; t++) for (let c = 0; c < 8; c++) movers.push({ path: id, off: dir * 2.35, dir, s: (l.len * (t + (dir > 0 ? .3 : .7)) / 5) + c * 19.4, v: 22, size: [2.9, 3.7, 18.8], y: .25, mesh: 'coach', col: dir > 0 ? [.42, .03, .03] : [.28, .30, .30] }); } else if (l.kind === 'road') { for (const dir of [-1, 1]) for (let u = rnd(30); u < l.len; u += rnd(40, 120)) car(id, dir, dir * 3, u, 13); } else for (let u = rnd(20); u < l.len - 8; u += rnd(30, 90)) car(id, l.kind === 'ring' || l.merge?.fromWorld===false ? -1 : 1, l.kind === 'ring' ? pick([-2.4, 2.4]) : 0, u, 12); }
  for(const loop of blockRoutes(D.roads)) {
    const id=add(loop.map(([x,z])=>[x,level+.03,z]),true);
    const table=tables[id], n=Math.max(1,Math.floor(table.L/37));
    table.boulevard=true;
    // Equal speeds and bounded jitter keep the closing seam spaced too.
    for(let i=0;i<n;i++) car(id,1,0,(i+rnd(.24,.76))*table.L/n,9,.065);
  }
  for (const s of D.streets) if (s.w >= 11 && !s.blind && !s.market && s.form !== "footbridge" && !s.p.some(q => D.inHole(...q))) { const id = add(s.p.map(q => [q[0], level, q[1]])); for (const dir of [-1, 1]) for (let u = rnd(60); u < tables[id].L - 6; u += rnd(50, 160)) car(id, dir, dir * 2.2, u, 6, .06); }
  movers.sort((a, b) => a.mesh < b.mesh ? -1 : 1);
  // ---- handed back: map, ground to stand on, and what the rest of the Capital asks of this place
  out.mapStreets=[
    ...D.roads.map(r=>({p:r.p,w:r.half*2})),
    ...D.streets.map(s=>({p:s.p,w:s.w-.36,path:s.market||s.kind==='walk'||s.form==='footbridge'}))
  ];
  out.mapWater=MAP.water.map(([w,q])=>({p:pr(q),w}));
  out.cells = D.blocks.filter(b => b.A > 900).map(b => ({ poly: b.p, lot: b.p, use: b.u === 7 || b.u === 2 || b.u === 6 || b.u === 1 ? 'park' : b.g === CORE ? 'slabs' : 'homes' })); out.lines = H.lines.map(mapLine); out.places.unshift(['Great junction', ...H.X[0].p]); out.log = { joins:D.joins.length, supports:D.supports.length, refitted, rejected, families, count, shut, legs: D.legs.length, squares: spots.squares.length, spots: Object.keys(spots).join(' ') };
  // Water is overhead. Keep the same driving height through every opening.
  out.floor = [];
  for(let x=-7500;x<7500;x+=500)
    out.floor.push([[x,3000],[x+500,3000],[x+500,5600],[x,5600]]);
  out.busy = () => true; out.move = (T, mv) => { const k = T.length; T.push(...tables); for (const m of movers) { const v = { ...m, path: m.path + k }; mv.push(v); draw(m.mesh, 0, -900, 0, ...m.size, 'vehicle', m.col, { mover: true, seed: .5 }); } };
  return out; }
const PAINT = [[.30, .30, .29], [.045, .05, .055], [.25, .05, .04], [.08, .11, .17], [.33, .31, .25], [.42, .42, .41], [.42, .42, .41], [.42, .30, .04]];
export { dice, area, inside, grid, ears, pr, PAINT };
