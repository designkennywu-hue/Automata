// node capital/tools/check-clearance.mjs — sweep rim highways, merge slips, and cave mains for floor gaps and low solids.
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(process.env.CAPITAL_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const mod = p => import(pathToFileURL(resolve(ROOT, p)).href);
const [square, walk, reachMod, land, canal, city, cave, waysMod, worldMap] = await Promise.all([
  mod('src/square.js'), mod('src/walk.js'), mod('src/reach.js'), mod('src/land.js'),
  mod('src/canalcity.js'), mod('src/city.js'), mod('src/cave-roads.js'), mod('src/chunk/ways.js'),
  import(pathToFileURL(resolve(ROOT, 'src/world-map.json')).href, { with: { type: 'json' } })
]);
const { buildSquare } = square, { footing } = walk, { reach } = reachMod, { height } = land;
const { planDeep } = canal, { PLAN } = city, { caveGround, caveMains, approach } = cave;
const { ways } = waysMod, WORLD = worldMap.default;
const world = buildSquare();
const H = planDeep(PLAN.canal, PLAN.floor).H;
const W = reach(world, footing(world), (x, z) => Math.max(height(x, z), world.plan.ground.at(x, z)?.y ?? -320));
const CLASS = ['rimHighway', 'rimSlip', 'caveMain', 'caveApproachWay', 'caveApproachRamp'];
const stats = Object.fromEntries(CLASS.map(k => [k, { samples: 0, floorMisses: 0, solidHits: 0, railExcluded: 0, violations: 0, clusters: 0, nearest: null }]));
const clusters = [], clusterByKey = new Map(), hypot = Math.hypot;
const floorTolerance = 1.2, solidTop = 5.5, floorNear = (x, z, y) => W.floor(x, z, y + .5, .5);
const railCellSize = 32, railCells = new Map(), railKey = (x, z) => `${Math.floor(x / railCellSize)},${Math.floor(z / railCellSize)}`;
for (const b of world.plan.barriers || []) {
  for (let x = Math.floor(b.x0 / railCellSize); x <= Math.floor(b.x1 / railCellSize); x++)
    for (let z = Math.floor(b.z0 / railCellSize); z <= Math.floor(b.z1 / railCellSize); z++) {
      const key = `${x},${z}`, list = railCells.get(key) || [];
      list.push(b); railCells.set(key, list);
    }
}
function railAt(x, z, low, high) {
  return (railCells.get(railKey(x, z)) || []).some(b => {
    if (b.y1 <= low || b.y0 >= high) return false;
    const dx = x - b.cx, dz = z - b.cz;
    return Math.abs(dx * b.c - dz * b.s) <= b.hw && Math.abs(dx * b.s + dz * b.c) <= b.hd;
  });
}
function report(kind, id, x, z, deck, actual, solidY = null) {
  const s = stats[kind];
  s.samples++;
  const delta = Number.isFinite(actual) ? actual - deck : null;
  if (!s.nearest || delta !== null && Math.abs(delta) < s.nearest.error) s.nearest = { id, x: +x.toFixed(1), z: +z.toFixed(1), deck: +deck.toFixed(2), floor: Number.isFinite(actual) ? +actual.toFixed(2) : null, error: delta === null ? null : +Math.abs(delta).toFixed(2) };
  const floorBad = !Number.isFinite(actual) || Math.abs(actual - deck) > floorTolerance;
  if (floorBad) s.floorMisses++;
  if (solidY !== null) s.solidHits++;
  if (!floorBad && solidY === null) return;
  s.violations++;
  const type = floorBad && solidY !== null ? 'floor+solid' : floorBad ? 'floor' : solidY <= deck + 1.5 ? 'wall-column-prop' : 'low-bridge';
  const token = `${kind}:${id}:${type}`;
  const group = clusterByKey.get(token) || [];
  let last = group.at(-1);
  if (last && hypot(last.x - x, last.z - z) <= 18) {
    last.count++;
    if (floorBad && (last.error === null || delta !== null && Math.abs(delta) > last.error)) {
      last.x = +x.toFixed(1); last.z = +z.toFixed(1); last.deck = +deck.toFixed(2); last.floor = Number.isFinite(actual) ? +actual.toFixed(2) : null; last.error = delta === null ? null : +Math.abs(delta).toFixed(2);
    }
    if (solidY !== null && (last.clearance === null || solidY - deck < last.clearance)) {
      last.x = +x.toFixed(1); last.z = +z.toFixed(1); last.deck = +deck.toFixed(2); last.floor = Number.isFinite(actual) ? +actual.toFixed(2) : null;
      last.solidY = +solidY.toFixed(2); last.clearance = +(solidY - deck).toFixed(2);
    }
  } else {
    last = { class: kind, id, type, x: +x.toFixed(1), z: +z.toFixed(1), deck: +deck.toFixed(2), floor: Number.isFinite(actual) ? +actual.toFixed(2) : null, error: delta === null ? null : +Math.abs(delta).toFixed(2), solidY: solidY === null ? null : +solidY.toFixed(2), clearance: solidY === null ? null : +(solidY - deck).toFixed(2), count: 1 };
    group.push(last); clusterByKey.set(token, group); clusters.push(last); s.clusters++;
  }
}
function inspect(kind, id, x, z, deck, checkSolid = true) {
  const actual = floorNear(x, z, deck);
  let solidY = null;
  if (checkSolid && W.solid(x, z, deck + .3, deck + solidTop)) {
    let lo = .3, hi = solidTop;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      if (W.solid(x, z, deck + .3, deck + mid)) hi = mid;
      else lo = mid;
    }
    solidY = deck + hi;
    const rail = railAt(x, z, deck + .3, deck + solidTop);
    const upper = W.floor(x, z, deck + solidTop, .45);
    if (rail && Number.isFinite(actual) && Math.abs(actual - deck) <= floorTolerance && (!Number.isFinite(upper) || upper <= deck + 1.5)) {
      stats[kind].railExcluded++;
      solidY = null;
    }
  }
  report(kind, id, x, z, deck, actual, solidY);
}
function sampleLine(kind, id, line, step, offsets, start = 0, end = line.len) {
  const n = Math.max(1, Math.ceil((end - start) / step));
  for (let j = 0; j <= n; j++) {
    const s = start + (end - start) * j / n;
    const y = H.high(line, s) + .03;
    for (const off of offsets) {
      const [x, z] = H.at(line, s, off);
      inspect(kind, id, x, z, y);
    }
  }
}

// Sweep the complete east and west highways; the endpoint windows are the four rim spans.
for (const line of [H.E, H.W]) sampleLine('rimHighway', line.route, line, 8, [-6.3, 6.3]);

// Follow each rendered ramp edge through the taper, and each half-lane on both sides along the untapered run.
for (const line of H.lines.filter(l => l.merge && l.taper?.size)) {
  const point = (i, sourceOff) => {
    let off = sourceOff;
    if (line.taper?.has(i)) {
      const edge = -line.merge.side * line.half;
      off = edge + (off - edge) * line.taper.get(i);
    }
    return [line.xz[i][0] - line.t[i][1] * off, line.xz[i][1] + line.t[i][0] * off];
  };
  for (let i = 0; i < line.xz.length; i++) {
    const tapering = line.taper.has(i), t = tapering ? line.taper.get(i) : 1;
    const width = 2 * line.half * t, edge = tapering ? -line.merge.side * line.half : 0;
    if (tapering && width < 1.5) {
      if (t <= .001) {
        const hostIndex = line.merge.rail.find(([ramp]) => ramp === i)?.[1];
        if (hostIndex !== undefined) {
          const host = line.merge.host, hostOff = line.merge.side * (host.half - .75);
          const x = host.xz[hostIndex][0] - host.t[hostIndex][1] * hostOff;
          const z = host.xz[hostIndex][1] + host.t[hostIndex][0] * hostOff;
          inspect('rimSlip', `${line.name}:zero-width-host`, x, z, host.y[hostIndex] + .03, false);
        }
      }
      continue;
    }
    const center = edge + (0 - edge) * t, inset = Math.max(0, line.half * t - .75);
    const toSource = actualOff => tapering ? edge + (actualOff - edge) / t : actualOff;
    // Usable edge points inset 0.75 m; floor only here so parapets do not count as lane obstructions.
    for (const side of [-1, 1]) {
      const [x, z] = point(i, toSource(center + side * inset));
      inspect('rimSlip', line.name, x, z, line.y[i] + .03, false);
    }
    // Lane centers stay on both sides of the actual center; inspect their full clearance column.
    for (const side of [-1, 1]) {
      const [x, z] = point(i, toSource(center + side * line.half * t * .5));
      inspect('rimSlip', line.name, x, z, line.y[i] + .03, true);
    }
  }
}

// Built cave mains use the rendered road offset above caveGround.
for (const road of caveMains) {
  for (let j = 1; j < road.p.length; j++) {
    const a = road.p[j - 1], b = road.p[j], len = hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.ceil(len / 8));
    for (let q = 0; q <= n; q++) {
      if (j > 1 && q === 0) continue;
      const t = q / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      const dx = (b[0] - a[0]) / (len || 1), dz = (b[1] - a[1]) / (len || 1), off = Math.min(4.2, road.half * .55);
      for (const lane of [-off, off]) {
        const X = x - dz * lane, Z = z + dx * lane;
        inspect('caveMain', road.id, X, Z, cave.streetLevel(X, Z) + .23);
      }
    }
  }
  for (const end of [0, road.p.length - 1]) {
    const p = road.p[end], q = road.p[end === 0 ? 1 : end - 1];
    const dx = q[0] - p[0], dz = q[1] - p[1], len = hypot(dx, dz) || 1;
    const tx = dx / len, tz = dz / len;
    for (const along of [0, .3]) for (const side of [-1, 1]) {
      for (const off of [side * (road.half - .75), side * road.half * .5]) {
        const x = p[0] + tx * along - tz * off;
        const z = p[1] + tz * along + tx * off;
        inspect('caveMain', `${road.id}:terminal`, x, z, caveGround(x, z) + .23, Math.abs(off) < road.half * .6);
      }
    }
  }
}

// Inspect the same approach geometry built by outerWorld; ±6.3 m keeps the expressway probes clear of its median.
const HC = ways(approach(WORLD.cave.fly, WORLD.cave.ramp), caveGround);
for (const line of HC.lines) {
  const kind = line.kind === 'way' ? 'caveApproachWay' : 'caveApproachRamp';
  const offsets = line.kind === 'way' ? [-6.3, 6.3] : [-3.8, 3.8];
  const n = Math.max(1, Math.ceil(line.len / 8));
  for (let j = 0; j <= n; j++) {
    const s = line.len * j / n, deck = HC.high(line, s) + (line.kind === 'way' ? .03 : .07);
    for (const off of offsets) {
      const [x, z] = HC.at(line, s, off);
      inspect(kind, line.name, x, z, deck);
    }
  }
}

const summary = Object.fromEntries(CLASS.map(k => {
  const s = stats[k];
  return [k, { ...s, nearest: s.nearest && { id: s.nearest.id, x: s.nearest.x, z: s.nearest.z, deck: s.nearest.deck, floor: s.nearest.floor, error: s.nearest.error } }];
}));
console.log('clearance summary ' + JSON.stringify({ root: ROOT, fullHighways: [H.E.name, H.W.name], rimHighwaySpans: (H.E.sections?.length || 0) + (H.W.sections?.length || 0), rimSlips: H.lines.filter(l => l.merge).length, caveMains: caveMains.length, caveApproach: HC.lines.map(l => l.name), classes: summary }));
let printed = 0;
for (const kind of CLASS) for (const v of clusters.filter(q => q.class === kind).slice(0, 4)) {
  if (printed++ >= 20) break;
  console.log('violation ' + JSON.stringify(v));
}
if (clusters.length) process.exitCode = 1;
