// Two biomes from the Capital's own Square (src/square.js): the Square with what frames it, and the walled old town on its own.
// Neither has the warship. The rest of the Capital is left out.
import { buildSquare as real, WALL } from '../square.js'; import RAMPARTS from '../../chunk/library/ramparts.json' with { type: 'json' }; import { height, CX, CZ, LEVEL } from './flat.js';
import { assembly, inAisle } from './square-assembly.js';
import { ministries } from './square-ministries.js';
const PI = Math.PI, SOUTH = 1800, OLD = { x: -1290, z: 330 };
// stands in for the Capital's buildCity: ground, the red road and the first ramparts
function around({ put, box, rnd, pick, light }) {
  put('land', 0, 0, 0, 1, 1, 1, 'rock', [.43, .418, .395]);
  box(0, -4, 60, 1560, 4, 1360, 'paving', [.16, .165, .168]); box(0, -4, 740 + (SOUTH - 740) / 2, 900, 3.98, SOUTH - 740, 'paving', [.17, .17, .168]);
  box(0, -.2, (640 + SOUTH) / 2, 66, .62, SOUTH - 640, 'stone', [.27, .045, .035], { seed: .77 }); for (const q of [-1, 1]) box(q * 34, -.2, (640 + SOUTH) / 2, 2, .5, SOUTH - 640, 'stone', [.43, .418, .395]);
  const [cx, floor, cz] = RAMPARTS.at; for (const [m, x, y, z, rot, w, h, d, mat, r, g, b, seed] of RAMPARTS.parts) if (z + cz < SOUTH) { put(m, x + cx, y + floor, z + cz, w, h, d, mat, [r, g, b], { rot, seed: seed ?? undefined }); }
  for (const q of [-1, 1]) for (let z = 852; z < SOUTH; z += 276) light(q * 330, 9, z, 85, [1, .5, .2], 2100, { soft: 40 });
  ministries({ put, light });
  assembly(box,light,WALL);
  const quad = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], half = WALL.w / 2, cells = [[quad(-336, 336, -332, 564), 'market'], [quad(-half, half, WALL.z - 42, WALL.z + 42), 'works']]; for (const q of [-1, 1]) { const s = (a, b, c, d) => quad(Math.min(q * a, q * b), Math.max(q * a, q * b), c, d); cells.push([s(half + 20, half + 320, -580, -412), 'works'], [s(361, 398, -180, 484), 'slabs'], [s(430, 580, 760, SOUTH), 'works']); for (let i = 0; i < 6; i++) cells.push([s(525, 675, -381 + i * 146, -259 + i * 146), 'slabs']); }
  const map = { cells: cells.map(([lot, use]) => ({ poly: lot, lot, use })), lines: [{ p: [[0, 640], [0, SOUTH]], w: 66, rail: true }], x0: -1250, z0: -620, size: 2500 };
  for (const q of [-1, 1]) map.lines.push({ p: [[461 * q, -385], [461 * q, 479]], w: 22 });
  const places = [['The Wall', 0, -400], ['The crowd', 0, 100], ['Terrace', 0, 575], ['Red road', 0, 900], ['Ramparts', 380, 1100], ['Ministry walk', 501, 8]];
  return { map, places, named: places, ground: { at: (x, z) => ({ y: height(x, z) }), all: [] }, streets: [], kerbs: [], traffic: { tables: [], movers: [] } };
}
// the old town's half: its ground and houses; the castle and the ring wall come from square.js
function townAround({ put, box, rnd, pick }) {
  put('land', 0, 0, 0, 1, 1, 1, 'rock', [.43, .418, .395]); put('cyl', OLD.x, -2, OLD.z, 900, 2.05, 820, 'paving', [.24, .22, .185]);
  // houses in rings, facing lanes that run round the castle; four wider ways lead in from the wall
  let homes = 0; for (let r = 84; r < 385; r += 29) { let a = rnd(.3); while (a < 2 * PI) { const w = rnd(8, 14), step = w / r, m = a + step / 2, way = Math.abs(Math.sin(m * 2)) * r < 13; if (!way && rnd() > .05) { const x = OLD.x + Math.cos(m) * r, z = OLD.z + Math.sin(m) * r * .9, h = rnd(8, 15), d = rnd(12, 15), t = -m + PI / 2, k = rnd(.8, 1.15), c = pick([[.42, .37, .29], [.38, .30, .23], [.44, .41, .35], [.34, .24, .18]]).map(v => v * k); if (Math.hypot(x - OLD.x, z - OLD.z) > 74) { box(x, 0, z, w * .97, h, d, 'plaster', c, { rot: t }); put('gable', x, h, z, w, rnd(6, 9), d + 1, 'tile', [.27 * k, .095 * k, .06 * k], { rot: t }); if (rnd() < .5) box(x, h + 4, z, 1.1, 6, 1.1, 'plaster', [.3, .2, .16], { rot: t }); homes++; } } a += step; } }
  const ring = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 2 * PI; return [CX + Math.cos(a) * 412, CZ + Math.sin(a) * 372]; }), lane = p => ({ p, w: 13 });
  const map = { cells: [{ poly: ring, lot: ring, use: 'old' }], lines: [lane([[CX - 400, CZ], [CX - 74, CZ]]), lane([[CX + 74, CZ], [CX + 400, CZ]]), lane([[CX, CZ - 360], [CX, CZ - 74]]), lane([[CX, CZ + 74], [CX, CZ + 360]])], x0: CX - 520, z0: CZ - 520, size: 1040 };
  const places = [['Castle', CX, CZ], ['East way', CX + 250, CZ], ['West way', CX - 250, CZ], ['North way', CX, CZ - 220], ['South way', CX, CZ + 220]];
  return { map, places, homes, named: places, ground: { at: (x, z) => ({ y: height(x, z) }), all: [] }, streets: [], kerbs: [], traffic: { tables: [], movers: [] } };
}
const inTown = (x, z) => Math.hypot((x - OLD.x) / 470, (z - OLD.z) / 430) < 1, SHIP = 32;
// Builds the real thing, keeps the copies that pass, and moves them by (dx, dy, dz). Parked parts and the land stay put.
function take(generate, keep, dx = 0, dy = 0, dz = 0) {
  globalThis.__around = generate; let w; try { w = real(7); } finally { delete globalThis.__around; }
  const out = new Float32Array(w.data.length); let n = 0;
  const sift = (d, still, audience=false) => { const first = n; for (let i = d.first; i < d.first + d.count; i++) { const o = i * 12, a = w.data.subarray(o, o + 12), fixed = still || a[1] < -800; if (audience && inAisle(a[0],a[1],a[2])) continue; if (!fixed && ((a[7] & SHIP) || !keep(a[0], a[2]))) continue; out.set(a, n * 12); if (!fixed) { out[n * 12] += dx; out[n * 12 + 1] += dy; out[n * 12 + 2] += dz; } n++; } return { ...d, first, count: n - first, ...(d.r && !still ? { x: d.x + dx, y: d.y + dy, z: d.z + dz } : {}) }; };
  w.draws = w.draws.map(d => sift(d, d.mesh === 'land')).filter(d => d.count); w.chunks = w.chunks.map(c => sift(c,false,generate===around)).filter(c => c.count); w.data = out.slice(0, n * 12); w.copies = n; w.people = w.chunks.reduce((a, c) => a + c.count, 0);
  const L = []; for (let i = 0; i < w.lights.length; i += 12) if (keep(w.lights[i], w.lights[i + 2])) { const a = [...w.lights.subarray(i, i + 12)]; a[0] += dx; a[1] += dy; a[2] += dz; L.push(...a); } w.lights = new Float32Array(L);
  w.map = w.plan.map; w.places = w.plan.places; w.dressed = true; return w;
}
export function oldTown() {
  const w = take(townAround, inTown, CX - OLD.x, LEVEL, CZ - OLD.z); w.shafts = 0; w.pillars = new Float32Array(16);
  w.shots = { poster: { x: CX, y: 30, z: CZ, dist: 900, yaw: 40, pitch: 24, fov: 40, mood: 'dawn' }, lane: { x: CX + 235, y: 14, z: CZ, dist: 0, yaw: 90, pitch: -4, fov: 58, mood: 'day' }, castle: { x: CX - 10, y: 45, z: CZ, dist: 230, yaw: 60, pitch: 14, fov: 46, mood: 'day' }, evening: { x: CX, y: 40, z: CZ, dist: 620, yaw: 150, pitch: 14, fov: 40, mood: 'night' }, above: { x: CX, y: 10, z: CZ, dist: 1350, yaw: 0, pitch: 80, fov: 42, mood: 'day' } };
  return w;
}
export function theSquare() {
  const w = take(around, (x, z) => !inTown(x, z) && z < SOUTH); w.knobs = { crowd: 1 }; // the Capital leaves its crowd switched off
  w.shots = { poster: { x: 0, y: 101.5, z: -428, dist: 1000, yaw: 0, pitch: -5.3, fov: 29 }, crowd: { x: 24, y: 3.4, z: 210, dist: 0, yaw: 3, pitch: -9, fov: 62 }, stage: { x: 0, y: 40, z: -380, dist: 330, yaw: -28, pitch: 9, fov: 46 }, ramparts: { x: 0, y: 150, z: 900, dist: 900, yaw: 180, pitch: 9, fov: 46, mood: 'dawn' }, above: { x: -300, y: 0, z: 420, dist: 3300, yaw: 0, pitch: 64, fov: 40, mood: 'day' } };
  w.shots.ministry = { x: 489, y: 2.07, z: 26, dist: 0, yaw: -48, pitch: -9, fov: 62, mood: 'dawn' };
  return w;
}
