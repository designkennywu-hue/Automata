// Run node capital/tools/check-cave.mjs [--verbose | --roof] for cave gameplay or emitted roof clearance.
import { buildSquare } from '../src/square.js';
import { footing } from '../src/walk.js';
import { reach } from '../src/reach.js';
import { CAVE, caveAt, edgeN, height, inWell } from '../src/land.js';
import { INDEX, MESH, VERT } from '../src/meshes.js';
import worldMap from '../src/world-map.json' with { type: 'json' };
import * as layers from '../src/layers.js';
import { createPilot } from '../src/drone.js';
import { createFleet } from '../src/fleet.js';
import { grounds } from '../src/ground.js';
import { MODEL } from '../src/models.js';
import { TUNE } from '../../drone/src/sim.js';
import { ROVER } from '../../drone/src/rover.js';
import { DASH } from '../../drone/src/dash.js';
import { buildRover } from '../../drone/src/rover-model.js';
import { buildDash } from '../../drone/src/dash-model.js';
import { under } from '../../drone/src/solid.js';

function auditRoof(world) {
  const source = worldMap.under.lots;
  const spacing = 2, required = 5, byKind = {}, byDistrict = {};
  const lowClearance = [], noCeiling = [], metadataFailures = [];
  const taggedLots = new Set(), failedLots = new Set(), taggedDistricts = new Set();
  const excluded = { wellSamples: 0, mouthSamples: 0, openOnly: 0 };
  let tagged = 0, screenedLow = 0, tested = 0, samples = 0, failures = 0, roofless = 0, min = Infinity;
  const round = n => +n.toFixed(2);
  const belowEveryRoof = CAVE.floor + 66 - 14 - required;
  const { data, draws } = world;
  for (const draw of draws) {
    if (!draw.caveLots) continue;
    const mesh = draw.mesh, model = MESH[mesh];
    if (draw.caveLots.length !== draw.count || !model?.count) {
      metadataFailures.push({ mesh, first: draw.first, count: draw.count, tags: draw.caveLots.length });
      continue;
    }
    for (const [offset, tag] of draw.caveLots.entries()) {
      if (!tag) continue;
      tagged++;
      const lot = tag - 1, district = source[lot * 9 + 7];
      const id = draw.first + offset, i = id * 12;
      const x = data[i], y = data[i + 1], z = data[i + 2], angle = data[i + 3];
      const w = data[i + 4], h = data[i + 5], d = data[i + 6], r = Math.hypot(w, d) / 2;
      if (district === undefined || ![x, y, z, angle, w, h, d].every(Number.isFinite)) {
        metadataFailures.push({ id, mesh, lot, district });
        continue;
      }
      taggedLots.add(lot);
      taggedDistricts.add(district);
      const center = caveAt(x, z);
      // For low parts the analytic minimum proves the height. The larger
      // margin keeps their entire bounds inside the closed cave envelope.
      if (center && y + h <= belowEveryRoof && CAVE.dist(x, z) < -3 * r - 4 &&
        z + r < center.lip - 32 && z - r > 150 && x - r > -4700 && x + r < -300) {
        screenedLow++;
        continue;
      }
      const kind = Math.abs(y - (center?.floor ?? CAVE.floor)) < 2 && w > 2 && d > 2 ? 'building body' : 'apparatus';
      const c = Math.cos(angle), s = Math.sin(angle);
      let gap = Infinity, point, missing;
      function sample(X, Y, Z) {
        if (inWell(X, Z)) { excluded.wellSamples++; return; }
        if (Z >= edgeN(X) - 8) { excluded.mouthSamples++; return; }
        const roof = caveAt(X, Z);
        if (!roof) { missing ??= [X, Y, Z]; return; }
        samples++;
        if (roof.roof - Y < gap) { gap = roof.roof - Y; point = [X, Y, Z]; }
      }
      for (let j = model.first; j < model.first + model.count; j += 3) {
        const triangle = [];
        for (let k = 0; k < 3; k++) {
          const v = INDEX[j + k] * 6, u = VERT[v] * w, t = VERT[v + 2] * d;
          triangle.push([x + u * c + t * s, y + VERT[v + 1] * h, z + t * c - u * s]);
        }
        const [a, b, f] = triangle;
        const length = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]);
        const steps = Math.max(1, Math.ceil(Math.max(length(a, b), length(b, f), length(f, a)) / spacing));
        for (let m = 0; m <= steps; m++) for (let n = 0; n <= steps - m; n++) {
          const u = m / steps, v = n / steps;
          sample(a[0] + u * (b[0] - a[0]) + v * (f[0] - a[0]),
            a[1] + u * (b[1] - a[1]) + v * (f[1] - a[1]),
            a[2] + u * (b[2] - a[2]) + v * (f[2] - a[2]));
        }
      }
      if (!point && !missing) { excluded.openOnly++; continue; }
      tested++;
      min = Math.min(min, gap);
      const invalid = !!missing || gap < required;
      for (const [category, value] of [[byKind, kind], [byDistrict, district]]) {
        const count = category[value] ??= { tested: 0, failed: 0 };
        count.tested++;
        count.failed += Number(invalid);
      }
      if (!invalid) continue;
      failures++;
      failedLots.add(lot);
      const result = { id, mesh, kind, district, lot, xz: [round(x), round(z)],
        ...(missing ? { noRoofAt: missing.map(round) } : {}), gap: Number.isFinite(gap) ? round(gap) : null,
        ...(point ? { closest: point.map(round) } : {}) };
      if (missing) {
        roofless++;
        if (noCeiling.length < 10) noCeiling.push(result);
      }
      if (gap < required) {
        lowClearance.push(result);
        lowClearance.sort((a, b) => a.gap - b.gap);
        if (lowClearance.length > 10) lowClearance.pop();
      }
    }
  }
  const expectedDistricts = new Set(source.filter((_, i) => i % 9 === 7));
  const missingDistricts = [...expectedDistricts].filter(district => !taggedDistricts.has(district));
  const hasCoverage = tagged && tested && samples && !missingDistricts.length;
  const failureCount = failures + metadataFailures.length + Number(!hasCoverage);
  const examples = [...metadataFailures.slice(0, 2)];
  if (!hasCoverage) examples.push({ check: 'cave building tag or sample coverage', tagged, tested, samples, missingDistricts });
  const unique = new Set();
  for (let i = 0; i < 10 && examples.length < 10; i++) {
    for (const row of [lowClearance[i], noCeiling[i]]) {
      if (!row || unique.has(row.id) || examples.length === 10) continue;
      unique.add(row.id);
      examples.push(row);
    }
  }
  console.log(JSON.stringify({ required, sampleSpacing: spacing, tagged, lots: taggedLots.size, failedLots: failedLots.size, tested, screenedLow, samples,
    minSampledGap: Number.isFinite(min) ? round(min) : null, failureCount, roofless, excluded, byKind, byDistrict, firstFailures: examples }));
  return failureCount > 0;
}

const world = buildSquare(31);
if (process.argv.includes('--roof')) process.exit(auditRoof(world) ? 1 : 0);

// The audit gives three coordinates and regional totals. The other starts
// and headings are fixed samples of clear lines from the same baked streets.
const routes = [
  ['The Mouth', [
    [-2521.7, 2670.1, -.43430], [-2603.9, 2821.55, 2.89783],
    [-2365.75, 2735.65, -.46748], [-2796.7, 2691.4, 1.63133]
  ]],
  ['Lampenstadt', [
    [-1672, 1544, -.19882], [-1708, 1394.25, 3.07426], [-1540.8, 1231.85, -.25611],
    [-1890, 1409.25, 1.30243], [-1775.4, 1167.8, 2.45556]
  ]],
  ['Black Harbor', [
    [-2596, 1420, -1.10556], [-2090, 1881, 2.37006], [-2597.85, 1915.15, -.04691],
    [-2325.35, 1995.4, 1.72805], [-2738.55, 1844.9, .62709]
  ]],
  ['Pillar slums', [
    [-2687.1, 2075.95, 2.86137], [-2352.35, 2148.2, 3.05204], [-2901.95, 1975.9, -.50630],
    [-3025.25, 1769.3, .08916], [-2218.15, 2062.75, -1.34953]
  ]],
  ['The Sump', [
    [-2716.85, 560.85, 3.05650], [-2863, 540.35, -.25547],
    [-2695.2, 395.85, -3.11997], [-3086.15, 727.9, 3.12557]
  ]],
  ['Night markets', [
    [-3260.8, 1408.7, -.27301], [-3417.5, 1194, 2.01179],
    [-3246.95, 1594.9, -2.96476], [-3541.85, 1266.6, 2.17967]
  ]]
];

const land = (x, z) => Math.max(height(x, z), world.plan.ground.at(x, z)?.y ?? -400);
const W = reach(world, footing(world), land);
const E = { move() {}, moveMany() {}, cut() {} };
const context = { E, W, world, canvas: {}, keys: new Set() };
const gamepad = { connected: true, axes: [0, 0, 0, -.77], buttons: [] };
Object.defineProperties(globalThis, {
  navigator: { value: { getGamepads: () => [gamepad] } },
  localStorage: { value: { getItem: () => null } },
  document: { value: { createElement: () => ({ getContext: () => new Proxy({
    measureText: () => ({ width: 0 })
  }, { get: (target, key) => target[key] ?? (() => {}) }) }) } }
});
const scout = createPilot(context);
const failures = [];
const round = value => +value.toFixed(2);
const distance = 34;
const dt = 1 / 60;
const verbose = process.argv.includes('--verbose');
const checks = {};
const pending = [];
function check(checkName, passed, details) {
  const entry = { ...details, pass: !!passed };
  (checks[checkName] ??= []).push(entry);
  if (!passed) failures.push({ check: checkName, ...entry });
}

// Invert the camera-to-Scout offset from hover so each run starts on the route.
function hover(pilot, x, y, z, yaw) {
  pilot.hover([x + Math.sin(yaw) * 4.6, y + .55, z + Math.cos(yaw) * 4.6], yaw, 0, 58);
}

function fly(x, y, z, yaw, wind) {
  const savedWind = TUNE.wind;
  const dx = -Math.sin(yaw);
  const dz = -Math.cos(yaw);
  try {
    TUNE.wind = wind;
    hover(scout, x, y, z, yaw);
    let progress = 0, hit = 0, peakWind = 0, minimumY = y;
    for (let frame = 1; frame <= 300; frame++) {
      scout.advance(dt, frame * dt);
      const d = scout.d;
      progress = (d.x - x) * dx + (d.z - z) * dz;
      hit = Math.max(hit, d.hit);
      peakWind = Math.max(peakWind, Math.hypot(...d.wind));
      minimumY = Math.min(minimumY, d.y);
      if (progress >= distance || hit > 1) break;
    }
    return { clean: progress >= distance && hit <= 1, progress: round(progress), hit: round(hit),
      peakWind: round(peakWind), minimumY: round(minimumY) };
  } finally {
    TUNE.wind = savedWind;
  }
}

const summary = [];
for (const [region, starts] of routes) {
  const row = { region, runs: starts.length, clear: 0, wind: 0, zeroHorizontalWind: 0 };
  for (const [x, z, yaw] of starts) {
    const y = (caveAt(x, z)?.floor ?? -316) + 6;
    const clear = Array.from({ length: distance + 1 }, (_, t) => t).every(t =>
      scout.hull.free(x - Math.sin(yaw) * t, y, z - Math.cos(yaw) * t));
    if (!clear) {
      failures.push({ check: 'airspace', region, x, y, z, yaw });
      continue;
    }
    row.clear++;
    const wind = fly(x, y, z, yaw, TUNE.wind);
    const still = fly(x, y, z, yaw, 0);
    row.wind += Number(wind.clean);
    row.zeroHorizontalWind += Number(still.clean);
    if (!wind.clean || !still.clean) failures.push({ check: 'flight', region, x, y, z, wind, still });
  }
  summary.push(row);
}

for (const [x, y, z] of [[-2700, -310, 2230], [-2299, -181, 2212]]) {
  const B = grounds(W, [x, y, z]);
  const cave = caveAt(x, z);
  const scoutFloor = scout.hull.under(x, y, z);
  const wheelTerrain = B.land(x, z);
  const wheelFloor = under(B, x, z, y);
  const upperTerrain = grounds(W, [x, 10, z]).land(x, z);
  const pass = !!cave && Math.abs(wheelTerrain - cave.floor) < .5 &&
    wheelFloor >= cave.floor - .5 && wheelFloor <= y + .45 && upperTerrain - wheelTerrain > 200;
  check('audit terrain', pass, { x, y, z, scoutFloor: round(scoutFloor), wheelTerrain: round(wheelTerrain),
    wheelFloor: round(wheelFloor), upperTerrain: round(upperTerrain) });
}

// Use the real poses and physics with one placeholder draw per model.
const vehicles = [['rover', ROVER.ride, buildRover], ['dash', DASH.ride, buildDash]];
function model(kind, D) {
  const name = 'check-cave-' + kind;
  MODEL[kind] = { ...D, parts: [{ name, node: D.root, mat: { color: { toArray: () => [1, 1, 1] } } }] };
  world.draws.push({ mesh: name, first: world.copies + world.draws.length, count: 1 });
}
for (const [kind, , build] of vehicles) model(kind, build());
for (let i = 0; i < 5; i++) model('loose' + i, { root: new MODEL.rover.root.constructor() });

const sites = [
  { name: 'Mouth', p: [-1480, -310, 2700], layer: 'cave' },
  { name: 'Mouth canal approach', p: [-1500, -313, 3190], layer: 'canal' },
  { name: 'White Gardens well', p: [-2299, -181, 2212], layer: 'cave' },
  { name: 'Black Harbor', p: [-2596, -310, 1420], layer: 'cave' },
  { name: 'Below the under expressway', p: [-2872.2, -310, 1116.8], layer: 'cave' },
  { name: 'Scout and wheel floor', p: [-2700, -310, 2230], layer: 'cave' }
];
const position = fleet => [fleet.d.x, fleet.d.y, fleet.d.z];
const close = (a, b, margin = .5) => Math.hypot(...a.map((value, i) => value - b[i])) < margin;
const sameLayer = (p, site) => layers.layerAt(...p).id === site.layer;
const pose = p => p.map(round);
function onSupport(fleet, ride, site) {
  const p = position(fleet);
  return sameLayer(p, site) && Math.abs(p[1] - ride - under(fleet.B, p[0], p[2], p[1])) < .75;
}

const methods = createFleet(context);
const canPersist = ['save', 'load', 'tow'].map(name => {
  if (typeof methods[name] === 'function') return true;
  pending.push('fleet.' + name);
  return false;
}).every(Boolean);
const canMap = typeof layers.mapPoint === 'function';
if (!canMap) pending.push('mapPoint');
if (canMap) {
  for (const [name, x, z] of (world.places || world.plan.named).filter(([name]) =>
    ['Cave mouth', 'Hanging bazaar', 'Black harbour'].includes(name))) {
    const start = [x, land(x, z) + 12, z];
    const point = layers.mapPoint(x, z, start, land, name);
    check('named cave destination', point.x === x && point.z === z && point.dist === 0 &&
      layers.layerAt(point.x, point.y, point.z).id === 'cave', { name, point });
  }
  if (checks['named cave destination']?.length !== 3) {
    check('named cave destination', false, { expected: 3, actual: checks['named cave destination']?.length ?? 0 });
  }
}
gamepad.axes[3] = 0;
for (const site of sites) {
  const [x, y, z] = site.p;
  const B = grounds(W, site.p);
  const wheel = under(B, x, z, y);
  const air = W.floor(x, z, y);
  const upper = [x, land(x, z) + 12, z];
  const supported = sameLayer(site.p, site) && Number.isFinite(wheel) && wheel > -330 && wheel <= y + .45 &&
    Number.isFinite(air) && air > -330 && air <= y + .45;
  check('local support', supported, { site: site.name, p: site.p, air: round(air), wheel: round(wheel), layer: B.layer.id });
  if (site.name === 'Below the under expressway') {
    const deck = W.floor(x, z, -282);
    check('stacked expressway', deck - air > 15 && deck - air < 40,
      { site: site.name, lower: round(air), upper: round(deck) });
  }
  if (canMap) {
    const point = layers.mapPoint(x, z, site.p, land);
    check('map and finder target', point.x === x && point.z === z && sameLayer([point.x, point.y, point.z], site) &&
      Math.abs(point.y - y) < 145, { site: site.name, point });
  }
  for (const [vehicle, ride] of vehicles) {
    const fleet = createFleet(context);
    hover(fleet, x, y, z, 0);
    const before = position(fleet);
    fleet.pick(vehicle);
    const after = position(fleet);
    const identity = { vehicle, site: site.name };
    const switchPass = close(before, site.p, .01) && fleet.kind === vehicle && onSupport(fleet, ride, site);
    check('vehicle switch', switchPass, { ...identity, before: pose(before), after: pose(after), kind: fleet.kind });

    fleet.start(site.p, 0);
    const spawn = position(fleet);
    check('vehicle spawn', fleet.kind === vehicle && onSupport(fleet, ride, site) &&
      Math.hypot(spawn[0] - x, spawn[2] - z) < .5, { ...identity, spawn: pose(spawn) });

    if (canPersist) {
      const saved = JSON.parse(JSON.stringify(fleet.save()));
      fleet.start(upper, 0);
      const loaded = fleet.load(saved);
      const reloaded = fleet.save();
      check('save and load', loaded === true && fleet.kind === vehicle && sameLayer(position(fleet), site) &&
        close(position(fleet), spawn) && !!saved.layer && saved.support != null &&
        JSON.stringify(reloaded.layer) === JSON.stringify(saved.layer) &&
        JSON.stringify(reloaded.support) === JSON.stringify(saved.support),
      { ...identity, saved, reloaded, loaded });
      fleet.start(upper, 0);
      const towed = fleet.tow(saved);
      const destination = position(fleet);
      check('towing', towed === true && fleet.kind === vehicle && onSupport(fleet, ride, site) &&
        Math.hypot(destination[0] - spawn[0], destination[2] - spawn[2]) < 125 &&
        Math.abs(destination[1] - spawn[1]) < 1,
      { ...identity, saved: saved.p, after: pose(destination), towed });
    }

    fleet.start(site.p, 0);
    const checkpoint = canPersist ? fleet.save().support : null;
    const breached = fleet.kind === vehicle ? fleet.c : null;
    if (breached) {
      // Move the cached contacts with the body so suspension cannot catch it
      // on the previous ledge before Capital's recovery step runs.
      breached.p[1] = Math.min(breached.p[1], B.land(x, z)) - 12;
      breached.floor = breached.p[1] - ride;
      for (const leg of breached.legs) leg.foot[1] = leg.ground = breached.floor;
      fleet.advance(dt, dt);
    }
    const recovered = position(fleet);
    const replaced = !!breached && fleet.c !== breached;
    const recoveredSupport = canPersist ? fleet.save().support : null;
    check('automatic recovery', fleet.kind === vehicle && replaced && close(recovered, spawn) &&
      onSupport(fleet, ride, site) && checkpoint !== null && recoveredSupport === checkpoint,
    { ...identity, spawn: pose(spawn), recovered: pose(recovered), replaced, checkpoint, recoveredSupport });

    if (fleet.kind === vehicle) fleet.pick('scout');
    const returned = position(fleet);
    check('return to Scout', fleet.kind === 'scout' && sameLayer(returned, site) &&
      close(returned, recovered, 12), { ...identity, recovered: pose(recovered), returned: pose(returned) });
  }
}

const total = Object.fromEntries(['runs', 'clear', 'wind', 'zeroHorizontalWind']
  .map(key => [key, summary.reduce((count, row) => count + row[key], 0)]));
const totals = Object.fromEntries(Object.entries(checks)
  .map(([name, entries]) => [name, { runs: entries.length, passed: entries.filter(entry => entry.pass).length }]));
for (const hook of pending) failures.push({ check: 'missing API', hook });
console.log(JSON.stringify({ total, checks: totals, pending, failureCount: failures.length,
  firstFailures: failures.slice(0, 20), ...(verbose ? { regions: summary, details: checks } : {}) },
null, verbose ? 2 : 0));
if (failures.length) process.exitCode = 1;
