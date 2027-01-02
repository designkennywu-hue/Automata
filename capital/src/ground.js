// The city as the drones that walk, drive and climb feel it: what stands near any point, with its true turn and slope. Lists are made the first time a place is visited.
// The shape of these lists, and everything that reads them, is in drone/src/solid.js.
import { over } from '../../drone/src/skin.js';
const S = 4, EDGE = 3.5;
import {layerAt,wheelFloor} from './layers.js';
export function grounds(W,position,objectsOnly=false) {
  let layer=position?layerAt(...position):{id:'surface',roof:Infinity};
  function select(p) {
    const next=layerAt(...p);
    if((next.id==='cave')!==(layer.id==='cave')){
      tiles.clear(); cells.clear();
    }
    layer=next;
    return layer;
  }
  const KINK = W.drawn ? .55 : 2.5, { D, kind, skin, from, list, wide, C, X0, Z0, NX, NZ } = W.raw, made = new Map(), cells = new Map(), tiles = new Map(), exact = (x,z)=>wheelFloor(layer,W.ground,x,z);
  // the ground's height is costly to work out, so it is remembered every metre and read between; where it breaks or kinks the true height is used
  const spot = (i, j) => { const k = Math.floor(i / 32) * 100003 + Math.floor(j / 32); let t = tiles.get(k); if (!t) { if (tiles.size > 1500) tiles.clear(); tiles.set(k, t = new Float64Array(1024).fill(NaN)); } const q = (i & 31) * 32 + (j & 31); return Number.isNaN(t[q]) ? t[q] = exact(i, j) : t[q]; };
  const land = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = spot(i, j), b = spot(i + 1, j), c = spot(i, j + 1), d = spot(i + 1, j + 1); return Math.abs(a + d - b - c) > .12 || Math.abs(a - b) + Math.abs(a - c) > KINK ? exact(x, z) : (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v; };
  function thing(id) { if (kind[id] === 8) return skin(id); let b = made.get(id); if (b) return b; const o = id * 12, cx = D[o], y = D[o + 1], cz = D[o + 2], c = Math.cos(D[o + 3]), s = Math.sin(D[o + 3]), h = D[o + 5], k = kind[id], hw = D[o + 4] / 2, hd = D[o + 6] / 2, round = k === 7, ex = Math.abs(hw * c) + Math.abs(hd * s), ez = Math.abs(hw * s) + Math.abs(hd * c); b = { x0: cx - ex, x1: cx + ex, y0: y, y1: y + h, z0: cz - ez, z1: cz + ez };
    if (round || Math.min(Math.abs(c), Math.abs(s)) > 1e-4 || k) Object.assign(b, { cx, cz, c, s, hw, hd, round }); if (k && k !== 7) { const p = [, (u, v) => Math.min(1, Math.max(0, u + .512))][k]; b.tilt = (x, z) => { const dx = x - cx, dz = z - cz; return y + h * Math.max(0, p((dx * c - dz * s) / (2 * hw), (dx * s + dz * c) / (2 * hd))); }; }
    made.set(id, b); return b; }
  function cell(i, j) { const x0 = i * S - EDGE, x1 = (i + 1) * S + EDGE, z0 = j * S - EDGE, z1 = (j + 1) * S + EDGE, ids = new Set(wide((i + .5) * S, (j + .5) * S)), out = []; for (let a = Math.floor((x0 - X0) / C); a <= Math.floor((x1 - X0) / C); a++) for (let b = Math.floor((z0 - Z0) / C); b <= Math.floor((z1 - Z0) / C); b++) if (a >= 0 && b >= 0 && a < NX && b < NZ) for (let k = from[b * NX + a]; k < from[b * NX + a + 1]; k++) ids.add(list[k]);
    for (const id of ids) { const b = id<0 ? W.raw.barriers[~id] : thing(id); if (b.x1 < x0 || b.x0 > x1 || b.z1 < z0 || b.z0 > z1 || b.skin && b.skin.order.length > 12 && !over(b, x0, x1, z0, z1)) continue; out.push(b); }
    // The developer camera checks cavern and surface heights directly.
    if (objectsOnly) return out;
    let lo = 1e9, hi = -1e9, steep = 0; for (let x = Math.floor(x0); x <= x1 + 1; x++) { let was = null; for (let z = Math.floor(z0); z <= z1 + 1; z++) { const h = land(x, z); if (was !== null) steep = Math.max(steep, Math.abs(h - was)); was = h; lo = Math.min(lo, h); hi = Math.max(hi, h); } } for (let z = Math.floor(z0); z <= z1 + 1; z += 3) { let was = null; for (let x = Math.floor(x0); x <= x1 + 1; x++) { const h = land(x, z); if (was !== null) steep = Math.max(steep, Math.abs(h - was)); was = h; } }
    if (steep > 1.2) out.push({ cliff: true, land, x0, x1, y0: lo, y1: hi, z0, z1 }); return out; }
  function addLog(b) {
    W.raw.addLog(b);
    for(let i=Math.floor((b.x0-EDGE)/S);i<=Math.floor((b.x1+EDGE)/S);i++)
      for(let j=Math.floor((b.z0-EDGE)/S);j<=Math.floor((b.z1+EDGE)/S);j++)
        cells.delete(i*100003+j);
  }
  return { addLog, select, wheelDeck:W.wheelDeck, get layer(){return layer}, land, top: 3000, list(x, z) { const i = Math.floor(x / S), j = Math.floor(z / S), k = i * 100003 + j; let l = cells.get(k); if (!l) { if (cells.size > 12000) { cells.clear(); made.clear(); } cells.set(k, l = cell(i, j)); } return W.extra ? W.extra(l, x, z) : l; } }; }
