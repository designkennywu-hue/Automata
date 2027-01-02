// Run node capital/tools/check-parcels.mjs [--trial] [--verbose] [--sheet[=directory]] to verify Canal parcels and export trial evidence.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual as equal } from 'node:util';
import source from '../skeleton/versions/streets.json' with { type: 'json' };
import baked from '../src/canal-map.json' with { type: 'json' };
import { buildSquare, MAT } from '../src/square.js';
import { buildFrontage, frontageType } from '../src/canal-frontage.js';
import { MESH, VERT, INDEX } from '../src/meshes.js';
import { BODY, footing, stride } from '../src/walk.js';
import { reach } from '../src/reach.js';
import { height as terrainHeight } from '../src/land.js';

const failures = [];
let failureCount = 0;
function check(condition, name, details) {
  if (condition) return;
  failureCount++;
  if (failures.length < 20) failures.push({ check: name, ...details });
}
const toDecimetre = n => Math.round(n * 10);
const inBake = (x, z) => Math.abs(x) < 7440 && z > 3060 && z < 5570;
const streetIds = new Set();
const streetCounts = { interior: 0, 'rim-crossing': 0, outside: 0 };
function street(id, kind, width, market, blind, form, over, points, scope) {
  const row = source.st[id];
  check(row && !streetIds.has(id), 'unique street source', { id, scope });
  if (!row) return;
  streetIds.add(id);
  const flags = { kind, width, market, blind, form: form ?? null, over: over ?? null };
  const expected = { kind: row.k, width: row.w, market: row.m, blind: row.b, form: row.f ?? null, over: row.o ?? null };
  check(equal(flags, expected), 'street flags', { id, scope, flags, expected });
  check(equal(points.map(toDecimetre), row.p.map(toDecimetre)), 'street points', { id, scope });
  const vertices = row.p.filter((_, i) => i % 2 === 0).map((x, i) => inBake(x, row.p[i * 2 + 1]));
  const expectedScope = vertices.every(Boolean) ? 'interior' : vertices.some(Boolean) ? 'rim-crossing' : 'outside';
  check(scope === expectedScope, 'street scope', { id, scope, expectedScope });
  if (Object.hasOwn(streetCounts, scope)) streetCounts[scope]++;
}
for (const [w, p, m, b, k, f, o, id] of baked.streets) street(id, k, w, m, b, f, o, p, 'interior');
for (const [id, k, w, m, b, p, scope, f, o] of baked.perimeter) street(id, k, w, m, b, f, o, p, scope);
check(streetIds.size === 4913 && source.st.length === 4913, 'street coverage',
  { actual: streetIds.size, source: source.st.length, expected: 4913 });

function sameRing(ring, flat) {
  const n = ring.length;
  if (n * 2 !== flat.length) return false;
  const expected = flat.map(toDecimetre);
  const actual = ring.map(point => point.map(toDecimetre));
  return actual.some(([x, z], start) => x === expected[0] && z === expected[1] &&
    [1, -1].some(direction => actual.every((_, i) => {
      const [u, v] = actual[(start + i * direction + n) % n];
      return u === expected[i * 2] && v === expected[i * 2 + 1];
    })));
}

function withinRing([x, z], ring, tolerance) {
  let inside = false;
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length];
    const dx = bx - ax, dz = bz - az;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    if ((x - ax - u * dx) ** 2 + (z - az - u * dz) ** 2 <= tolerance ** 2) return true;
    if ((az > z) !== (bz > z) && x < ax + (z - az) * dx / dz) inside = !inside;
  }
  return inside;
}

function instanceTriangles(draw, instance, data) {
  const mesh = MESH[draw.mesh];
  if (!mesh) return [];
  const at = instance * 12;
  const x = data[at], y = data[at + 1], z = data[at + 2];
  const c = Math.cos(data[at + 3]), s = Math.sin(data[at + 3]);
  const w = data[at + 4], h = data[at + 5], d = data[at + 6];
  const faces = [];
  for (let i = mesh.first; i < mesh.first + mesh.count; i += 3) {
    const face = [];
    for (let k = 0; k < 3; k++) {
      const v = INDEX[i + k] * 6;
      const u = VERT[v] * w, t = VERT[v + 2] * d;
      face.push([x + u * c + t * s, y + VERT[v + 1] * h, z + t * c - u * s]);
    }
    faces.push(face);
  }
  return faces;
}

// Strip the world pose and batch/triangle ordering, and quantize Float32
// positions to centimetres. Keep dimensions and relative feature placement.
function compositionHash(faces, [[ax, az], [bx, bz]]) {
  const length = Math.hypot(bx - ax, bz - az);
  const ux = (bx - ax) / length, uz = (bz - az) / length;
  const lower = [Infinity, Infinity, Infinity];
  const local = faces.map(face => face.map(([x, y, z]) => {
    const p = [(x - ax) * ux + (z - az) * uz, y, (z - az) * ux - (x - ax) * uz];
    p.forEach((v, k) => { lower[k] = Math.min(lower[k], v); });
    return p;
  }));
  const canonical = local.map(face => face.map(p =>
    p.map((v, k) => Math.round(100 * (v - lower[k]))).join(',')).sort().join('|')).sort();
  return createHash('sha256').update(canonical.join('\n')).digest('hex');
}

const world = buildSquare(31);
const deep = world.plan.deep;
const sheetFlag = process.argv.find(arg => arg === '--sheet' || arg.startsWith('--sheet='));
const trialMode = !!sheetFlag || process.argv.includes('--trial');
const verbose = process.argv.includes('--verbose');
const irregular = deep.forms instanceof Map ? deep.forms : new Map();
const names = ['home', 'market', 'shop', 'office', 'works', 'yard', 'ruin', 'inn'];
// Current seed-31 fit exclusions within retained blocks, in source use order.
const fitAllowance = [3032, 313, 438, 18, 128, 469, 127, 14];
const uses = names.map(() => ({ source: 0, excludedBlock: 0, noPolygon: 0, fitLoss: 0, baked: 0, rendered: 0 }));
const blockIds = new Set(baked.blocks.map(block => block[4]));
const indexById = new Map();
const parcels = [];
const parcelCount = baked.records.length;
check(baked.lotPlan.length === 3 * parcelCount && baked.lots.length === 9 * parcelCount,
  'aligned bake arrays', { records: parcelCount, lotPlan: baked.lotPlan.length, lots: baked.lots.length });

for (let index = 0; index < parcelCount; index++) {
  const parcel = deep.parcel(index);
  const { id, block, store, use, front, ring, service, streetMask, residents, age, neighbours } = parcel;
  const lot = source.lots[id];
  check(lot && !indexById.has(id), 'unique parcel source', { index, id });
  if (!lot) continue;
  indexById.set(id, index);
  const parent = source.blocks[lot[2]];
  const floors = baked.lots[index * 9 + 5];
  const mapped = baked.blocks[block]?.[4] === lot[2] && parcel.part === source.faces[parent.f].t &&
    use === lot[0] && floors === lot[1] && residents === lot[3] && store === lot[4];
  check(mapped, 'parcel metadata', { index, id, block, sourceBlock: lot[2], use, sourceUse: lot[0] });
  check(lot[5] && sameRing(ring, lot[5]), 'source parcel ring', { index, id });
  check(ring.length >= 3 && equal(front, ring.slice(0, 2)) && Number.isInteger(service) &&
    service > 0 && service < ring.length && Number.isInteger(streetMask) && streetMask >= 0 &&
    (streetMask >>> ring.length) === 0 && Number.isInteger(age) && age >= 0 && age <= 2,
    'parcel edge and age fields', { index, id, service, streetMask, age });
  check(new Set(neighbours).size === neighbours.length && neighbours.every(other =>
    other !== id && source.lots[other]?.[2] === lot[2]), 'parcel neighbour IDs', { index, id });
  parcels[index] = parcel;
}
for (const parcel of parcels) {
  if (!parcel) continue;
  check(parcel.neighbours.every(id => parcels[indexById.get(id)]?.neighbours.includes(parcel.id)),
    'reciprocal parcel neighbours', { id: parcel.id });
}

for (const [id, [use, , block, , , ring]] of source.lots.entries()) {
  const useCounts = uses[use];
  useCounts.source++;
  if (indexById.has(id)) useCounts.baked++;
  else if (!blockIds.has(block)) useCounts.excludedBlock++;
  else if (!ring) useCounts.noPolygon++;
  else useCounts.fitLoss++;
}
for (const [use, counts] of uses.entries()) {
  check(counts.baked > 0 && counts.fitLoss <= fitAllowance[use], 'source use losses',
    { use: names[use], ...counts, fitAllowance: fitAllowance[use] });
}

let tracedInstances = 0;
const renderedIndices = new Set();
const examples = {};
const compositionInstances = new Map();
for (const draw of world.draws) {
  if (!draw.lots) continue;
  // Mixed batches leave trailing untagged instances outside the ID array.
  check(draw.lots.length <= draw.count && draw.first + draw.count <= world.copies,
    'draw metadata alignment', { mesh: draw.mesh, first: draw.first, count: draw.count, lots: draw.lots.length });
  for (const [offset, value] of draw.lots.entries()) {
    if (!value) continue;
    const index = value - 1;
    const parcel = parcels[index];
    const instance = draw.first + offset;
    const x = world.data[instance * 12], z = world.data[instance * 12 + 2];
    const lotOffset = index * 9;
    const lotX = baked.lots[lotOffset], lotZ = baked.lots[lotOffset + 1];
    const w = baked.lots[lotOffset + 3], d = baked.lots[lotOffset + 4];
    const details = { mesh: draw.mesh, instance, offset, index, source: parcel?.id, x, z };
    if (parcel && irregular.has(index)) {
      const faces = instanceTriangles(draw, instance, world.data);
      const outside = faces.flat().find(([x, , z]) => !withinRing([x, z], parcel.ring, .15));
      check(faces.length > 0 && !outside, 'irregular instance against source ring', { ...details, outside });
      const sign = (world.data[instance * 12 + 7] & (15 | 64)) === MAT.shopSign;
      if (!sign) {
        const all = compositionInstances.get(index) ?? [];
        all.push([draw, instance]);
        compositionInstances.set(index, all);
      }
    } else {
      check(parcel && Math.hypot(x - lotX, z - lotZ) <= Math.hypot(w, d) / 2 + 4,
        'legacy instance against fitted parcel', details);
    }
    if (!parcel) continue;
    tracedInstances++;
    renderedIndices.add(index);
    if (parcel.use >= 1 && parcel.use <= 3 && !examples[names[parcel.use]]) {
      examples[names[parcel.use]] = { source: parcel.id, baked: index, instance };
    }
  }
}
for (const index of renderedIndices) uses[parcels[index].use].rendered++;
for (const [use, counts] of uses.entries()) {
  check(counts.rendered > 0, 'rendered parcel uses', { use: names[use], ...counts });
}
check(tracedInstances > 0 && renderedIndices.size > 0, 'instance coverage', { tracedInstances });

let tierVertices = 0;
let nearbyPairs = 0;
let yardNearbyPairs = 0;
let yards = 0;
const fingerprints = new Map();
const instancesByHash = new Map();
const yardFixturesByHash = new Map();
function nearbyRepeats(pool, hash, x, z, lot, name) {
  const peers = pool.get(hash) ?? [];
  let repeats = 0;
  for (const peer of peers) {
    const distance = Math.hypot(x - peer.x, z - peer.z);
    if (distance >= 200) continue;
    repeats++;
    check(false, name, { lots: [peer.lot, lot], distance });
  }
  peers.push({ lot, x, z });
  pool.set(hash, peers);
  return repeats;
}
for (const [index, form] of irregular) {
  const parcel = parcels[index];
  const instances = compositionInstances.get(index);
  check(parcel && instances?.length, 'irregular form rendered', { index, lot: parcel?.id });
  if (!parcel) continue;
  if (form.kind === 'yard') {
    yards++;
    check(parcel.use === 5 && form.storeys === 0 && form.tiers.length === 0 && form.roof === 'open' &&
      form.ring.length >= 3 && form.ring.every(point => withinRing(point, parcel.ring, .015)),
      'open yard form', { index, lot: parcel.id });
  } else check(form.tiers.length > 0 && form.storeys > 0, 'irregular form tiers', { index, lot: parcel.id });
  const tierFaces = [];
  for (const [tier, { p, b, h }] of form.tiers.entries()) {
    check(p.length >= 3 && Number.isFinite(b) && Number.isFinite(h) && h > 0,
      'tier dimensions', { lot: parcel.id, tier, b, h });
    for (const point of p) {
      tierVertices++;
      check(withinRing(point, parcel.ring, .015), 'tier vertex outside source ring', { lot: parcel.id, tier, point });
    }
    const top = p.map(([x, z]) => [x, parcel.y + b + h, z]);
    for (let i = 2; i < top.length; i++) tierFaces.push([top[0], top[i - 1], top[i]]);
  }
  if (!instances?.length) continue;
  // Hold the expanded triangles for one parcel at a time, regardless of trial size.
  const faces = instances.flatMap(([draw, instance]) => instanceTriangles(draw, instance, world.data));
  const front = form.front ?? parcel.front;
  const x = baked.lots[index * 9], z = baked.lots[index * 9 + 1];
  if (form.kind === 'yard') {
    yardNearbyPairs += nearbyRepeats(yardFixturesByHash, compositionHash(faces, front), x, z, parcel.id,
      'repeated yard fixtures within 200 m');
    const paved = form.ring.map(([x, z]) => [x, parcel.y + .035, z]);
    for (let i = 2; i < paved.length; i++) tierFaces.push([paved[0], paved[i - 1], paved[i]]);
  }
  const hash = compositionHash([...faces, ...tierFaces], front);
  fingerprints.set(index, hash);
  nearbyPairs += nearbyRepeats(instancesByHash, hash, x, z, parcel.id, 'repeated composition within 200 m');
}

let trial;
let evidenceBlocks;
if (trialMode) {
  const sourceBlocks = [1329, 1751, 959, 944, 579, 578, 581, 1979, 1723, 1726];
  const byBlock = new Map(sourceBlocks.map(id => [id, { id, baked: 0, emitted: [], reserved: [] }]));
  for (const [index, parcel] of parcels.entries()) {
    if (!parcel) continue;
    const block = byBlock.get(source.lots[parcel.id][2]);
    if (!block) continue;
    block.baked++;
    const form = irregular.get(index);
    if (form && fingerprints.has(index)) {
      block.emitted.push({ lot: parcel.id, kind: form.kind, roof: form.roof, storeys: form.storeys,
        tiers: form.tiers.length, hash: fingerprints.get(index).slice(0, 12) });
    } else block.reserved.push({ lot: parcel.id, use: names[parcel.use], fallback: renderedIndices.has(index) });
  }
  const blocks = [...byBlock.values()];
  evidenceBlocks = blocks;
  const sum = fn => blocks.reduce((a, block) => a + fn(block), 0);
  trial = { baked: sum(block => block.baked), emitted: sum(block => block.emitted.length),
    reserved: sum(block => block.reserved.length), blockFields: ['baked', 'emitted', 'reserved'],
    byBlock: Object.fromEntries(blocks.map(block => [block.id, [block.baked, block.emitted.length, block.reserved.length]])),
    ...(verbose ? { blocks } : {}) };
  check(trial.baked === 95 && blocks.every(block => block.baked > 0),
    'trial source coverage', { expectedLots: 95, actualLots: trial.baked, blocks: blocks.filter(block => !block.baked).map(block => block.id) });
  check(blocks.every(block => block.emitted.length > 0), 'trial form coverage',
    { emitted: trial.emitted, blocksWithoutForms: blocks.filter(block => !block.emitted.length).map(block => block.id) });
}

const fmt = value => +value.toFixed(2);
function tenantTiles() {
  const tiles = new Set(), lots = new Set();
  let batches = 0, instances = 0, largestRadius = 0;
  for (const draw of world.draws) {
    if (!draw.tenant) continue;
    batches++;
    tiles.add(draw.x + ',' + draw.z);
    const batch = { mesh: draw.mesh, tile: [draw.x, draw.z], range: draw.near, radius: draw.r };
    check(draw.near === 100 && draw.r === 79 && (draw.x - 48) % 96 === 0 && (draw.z - 48) % 96 === 0 &&
      draw.count > 0 && draw.first >= 0 && draw.first + draw.count <= world.copies,
    'tenant detail tile bounds', batch);
    let outside = 0, untagged = 0, misplaced = 0;
    for (let offset = 0; offset < draw.count; offset++) {
      const index = (draw.lots?.[offset] || 0) - 1;
      const instance = draw.first + offset;
      if (!irregular.has(index)) untagged++;
      else lots.add(index);
      const [x, , z] = world.data.subarray(instance * 12, instance * 12 + 3);
      if (Math.abs(x - draw.x) > 48.002 || Math.abs(z - draw.z) > 48.002) misplaced++;
      const faces = instanceTriangles(draw, instance, world.data);
      let radius = 0;
      for (const face of faces) for (const [u, v, w] of face) {
        radius = Math.max(radius, Math.hypot(u - draw.x, v - draw.y, w - draw.z));
      }
      if (!faces.length || radius > draw.r + .002) outside++;
      largestRadius = Math.max(radius, largestRadius);
      instances++;
    }
    check(!outside && !untagged && !misplaced, 'tenant detail instances inside tile and source',
      { ...batch, outside, untagged, misplaced });
  }
  check(tiles.size > 1 && instances > 0 && lots.size > 0, 'tenant detail coverage',
    { tiles: tiles.size, instances, lots: lots.size });
  return { tiles: tiles.size, batches, instances, parcels: lots.size, baseRange: 100, radius: 79,
    largestVertexRadius: fmt(largestRadius) };
}

function streetDistance(x, z, p) {
  let nearest = Infinity;
  for (let k = 2; k < p.length; k += 2) {
    const a = p[k - 2], b = p[k - 1], dx = p[k] - a, dz = p[k + 1] - b;
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)));
    nearest = Math.min(nearest, Math.hypot(x - a - t * dx, z - b - t * dz));
  }
  return nearest;
}

function galleryChecks() {
  const W = reach(world, footing(world), (x, z) => Math.max(terrainHeight(x, z), world.plan.ground.at(x, z)?.y ?? -400));
  const { C, X0, Z0, NX, NZ, from, list, big, n, D } = W.raw;
  const band = (x, z) => {
    const i = Math.floor((x - X0) / C), j = Math.floor((z - Z0) / C);
    return i >= 0 && j >= 0 && i < NX && j < NZ ? list.subarray(from[j * NX + i], from[j * NX + i + 1]) : [];
  };
  function drawAt(id) {
    let lo = 0, hi = world.draws.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1, draw = world.draws[mid];
      if (id < draw.first) hi = mid - 1;
      else if (id >= draw.first + draw.count) lo = mid + 1;
      else return draw;
    }
  }
  function boxAt(id, x, z) {
    const row = id * 12;
    const dx = x - D[row], dz = z - D[row + 2], c = Math.cos(D[row + 3]), s = Math.sin(D[row + 3]);
    return Math.abs(dx * c - dz * s) <= D[row + 4] / 2 && Math.abs(dx * s + dz * c) <= D[row + 6] / 2;
  }
  function obstaclesAt(x, z, floor, deck, link) {
    const obstacles = new Set();
    for (const id of [...band(x, z), ...big]) {
      if (id < 0) {
        const b = W.raw.barriers[~id];
        if (b.y1 > floor + BODY.step + .011 && b.y0 < floor + BODY.height &&
          Math.abs((x - b.cx) * b.c - (z - b.cz) * b.s) <= b.hw &&
          Math.abs((x - b.cx) * b.s + (z - b.cz) * b.c) <= b.hd) obstacles.add('road barrier');
      } else if (id < n && D[id * 12 + 1] + D[id * 12 + 5] > floor + BODY.step + .011 &&
        D[id * 12 + 1] < floor + BODY.height && boxAt(id, x, z)) {
        const draw = drawAt(id), offset = id - draw?.first, lot = parcels[(draw?.lots?.[offset] || 0) - 1];
        const row = id * 12;
        const rail = D[row + 1] >= deck - .03 && Math.abs(D[row + 6] - link.gap) < .3 &&
          D[row + 4] < .25 && Math.hypot(D[row] - link.x, D[row + 2] - link.z) < 1.3;
        obstacles.add(rail ? 'gallery railing' : draw?.tenant ? 'tenant detail' : lot ? 'parcel ' + lot.id : draw?.mesh || 'world solid');
      }
    }
    if (!obstacles.size) obstacles.add('triangle or terrain');
    return obstacles;
  }
  const galleries = deep.galleries || [];
  check(galleries.length === 2, 'facing gallery count', { actual: galleries.length, expected: 2 });
  return galleries.map(link => {
    const forms = [irregular.get(link.id), irregular.get(link.other)];
    const pairs = [parcels[link.id], parcels[link.other]];
    const ids = pairs.map(parcel => parcel?.id ?? null);
    const endpoints = forms.every(form => form?.entry && form.landing) && pairs.every(Boolean);
    check(endpoints, 'rental gallery endpoints', { lots: ids });
    if (!endpoints) return { lots: ids, crossed: 0 };
    const entry = forms[0].entry;
    const half = link.gap / 2;
    const position = (along, side = 0) => [link.x - along * entry.in[0] + side * entry.t[0],
      link.z - along * entry.in[1] + side * entry.t[1]];
    const storey = forms.map(form => (form.landing.h - form.base) / form.pitch + 1);
    const matched = forms.every((form, i) => !form.office && form.landing && Number.isInteger(storey[i]) &&
      Math.abs(link.y - pairs[i].y - form.landing.h) < .015 &&
      form.landing.h + BODY.height <= form.tiers[1].b + form.tiers[1].h &&
      Math.abs(form.landing.x) + BODY.radius <= form.entry.l / 2);
    check(matched && storey[0] === storey[1], 'matching rental storey', { lots: ids, storey, height: link.y });
    const deck = W.floor(link.x, link.z, link.y + .09, 0);
    check(Math.abs(deck - link.y) < .04, 'gallery deck height', { lots: ids, nominal: link.y, emitted: deck });
    const floorAt = (x, z, y = deck) => W.floor(x, z, y, BODY.step);
    const room = (x, z, y) => !W.solid(x, z, y + BODY.step + .011, y + BODY.height);
    const fits = (x, z, y) => room(x, z, y) && Array.from({ length: 8 }, (_, i) => i * Math.PI / 4).every(a =>
      room(x + Math.cos(a) * BODY.radius, z + Math.sin(a) * BODY.radius, y));
    const walking = { floor: floorAt, fits };
    const causes = {};
    let width = Infinity, pinch = 0;
    const stationCount = Math.ceil((link.gap + 1) / .12);
    for (let step = 0; step <= stationCount; step++) {
      const along = -half - .5 + step * (link.gap + 1) / stationCount;
      let run = 0, open = 0;
      for (let j = -27; j <= 27; j++) {
        const [x, z] = position(along, j * .05);
        const y = floorAt(x, z);
        if (Math.abs(y - deck) > .12) {
          run = 0;
          causes['outside supported width'] = (causes['outside supported width'] || 0) + 1;
        } else if (!room(x, z, y)) {
          run = 0;
          for (const cause of obstaclesAt(x, z, y, deck, link)) causes[cause] = (causes[cause] || 0) + 1;
        } else open = Math.max(open, ++run);
      }
      const stationWidth = open ? (open - 1) * .05 : 0;
      if (stationWidth < width) { width = stationWidth; pinch = along; }
    }
    const traversals = [];
    for (const [name, speed] of [['walk', BODY.walk], ['run', BODY.run]]) for (const direction of [-1, 1]) {
      const start = position(-(half + .5) * direction);
      const stop = half + .5;
      const p = { x: start[0], y: floorAt(...start), z: start[1], vy: 0 };
      let crossed = false, fell = Math.abs(p.y - deck) > .12;
      for (let i = 0; i < 240 && !fell; i++) {
        stride(walking, p, -entry.in[0] * direction, -entry.in[1] * direction, speed, 1 / 60, false);
        const at = -direction * ((p.x - link.x) * entry.in[0] + (p.z - link.z) * entry.in[1]);
        fell = Math.abs(p.y - deck) > .12;
        if (at >= stop - .07) { crossed = true; break; }
      }
      traversals.push({ mode: name, direction, crossed: crossed && !fell });
    }
    const street = baked.streets.map(([w, p, , , , , , id]) =>
      ({ id, w, p, offset: streetDistance(link.x, link.z, p) })).sort((a, b) => a.offset - b.offset)[0];
    let roadSamples = 0, roadFloorMisses = 0, roadClearance = Infinity;
    for (let along = -half; along <= half; along += .15) {
      for (const side of [-.86, 0, .86]) {
        const [x, z] = position(along, side);
        if (streetDistance(x, z, street.p) > street.w / 2 - .2) continue;
        const road = W.floor(x, z, pairs[0].y + .12, 0);
        roadSamples++;
        if (Math.abs(road - pairs[0].y) > .35) {
          roadFloorMisses++;
          continue;
        }
        let lo = road + .05, hi = deck;
        for (let k = 0; k < 12; k++) {
          const at = (lo + hi) / 2;
          if (W.solid(x, z, road + .05, at)) hi = at; else lo = at;
        }
        roadClearance = Math.min(roadClearance, hi - road);
      }
    }
    const row = { lots: ids, storey: storey[0], clearWidth: fmt(width), pinch: fmt(pinch),
      road: street.id, roadSamples, roadFloorMisses, roadClearance: Number.isFinite(roadClearance) ? fmt(roadClearance) : null,
      crossed: traversals.filter(test => test.crossed).length, causes };
    check(roadSamples > 0 && roadFloorMisses === 0 && roadClearance >= 4.6, 'clearance below rental gallery', row);
    check(width >= 2 * BODY.radius && traversals.every(test => test.crossed), 'walk and run on rental gallery',
      { ...row, traversals });
    return row;
  });
}

const tenantEvidence = trialMode ? { tenants: tenantTiles(), galleries: galleryChecks() } : null;
const coords = points => points.map(point => point.map(fmt).join(',')).join(' ');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const height = form => Math.max(0, ...form.tiers.map(tier => tier.b + tier.h));
const tierStyle = tier => 'tier t' + Math.min(tier, 2);
function line(a, b, role) {
  return `<polyline class="${role}" points="${coords([a, b])}"/>`;
}
function svg(body, label, w = 440, h = 246) {
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${escape(label)}">${body}</svg>`;
}

// An actual depth cut at the midpoint of the assembled facade. Intersect
// the tier polygons with the cut instead of drawing their full extents.
function depthCut({ entry }, ring) {
  const local = ring.map(point => {
    const x = point[0] - entry.m[0], z = point[1] - entry.m[1];
    return [x * entry.t[0] + z * entry.t[1], x * entry.in[0] + z * entry.in[1]];
  });
  const boundaries = [];
  for (let i = 0; i < local.length; i++) {
    const [a, b] = [local[i], local[(i + 1) % local.length]];
    if ((a[0] < 0) !== (b[0] < 0)) boundaries.push(a[1] - a[0] * (b[1] - a[1]) / (b[0] - a[0]));
  }
  boundaries.sort((a, b) => a - b);
  const intervals = [];
  for (let i = 1; i < boundaries.length; i += 2) intervals.push([boundaries[i - 1], boundaries[i]]);
  return intervals;
}
function planDrawing(block, entries, focus) {
  const boundary = source.blocks[block.id].p;
  const xs = boundary.filter((_, i) => i % 2 === 0), zs = boundary.filter((_, i) => i % 2 === 1);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const scale = Math.min(384 / Math.max(1, x1 - x0), 206 / Math.max(1, z1 - z0));
  const plot = ([x, z]) => [220 + (x - (x0 + x1) / 2) * scale, 116 + (z - (z0 + z1) / 2) * scale];
  const shape = (ring, role) => `<polygon class="${role}" points="${coords(ring.map(plot))}"/>`;
  const border = xs.map((x, i) => [x, zs[i]]);
  const geometry = entries.map(({ parcel, form }) => shape(parcel.ring, 'lot') + (form
    ? (form.kind === 'yard' ? shape(form.ring, 'yard') : form.tiers.map((tier, i) => shape(tier.p, tierStyle(i))).join(''))
    : '')).join('');
  const fronts = entries.map(({ parcel, form }) => {
    const facade = form?.entry;
    const scene = facade ? [-1, 1].map(s => facade.m.map((v, i) => v + s * facade.t[i] * facade.l / 2)) : [];
    return line(...parcel.front.map(plot), 'front') + (scene.length ? line(...scene.map(plot), 'facade') : '');
  }).join('');
  const ids = entries.map(({ parcel }) => {
    const [x, z] = plot([0, 1].map(axis =>
      parcel.ring.reduce((sum, point) => sum + point[axis] / parcel.ring.length, 0)));
    return `<text class="id" x="${fmt(x)}" y="${fmt(z)}">${parcel.id}</text>`;
  }).join('');
  const { entry } = focus.form;
  const depths = focus.parcel.ring.map(([x, z]) => (x - entry.m[0]) * entry.in[0] + (z - entry.m[1]) * entry.in[1]);
  const ends = [Math.min(...depths) - 1.2, Math.max(...depths) + 1.2]
    .map(depth => plot(entry.m.map((value, axis) => value + depth * entry.in[axis])));
  const cut = line(...ends, 'cut') + `<text class="cutTag" x="${fmt(ends[0][0])}" y="${fmt(ends[0][1] - 4)}">A</text>`;
  const bar = 5 * scale;
  return svg(shape(border, 'block') + geometry + fronts + cut + ids +
    `<path class="scale" d="M22 228v-4h${fmt(bar)}v4"/><text x="22" y="239">5 m</text><text x="415" y="22">↑ N</text>`,
  `Plan of source block ${block.id}, with lot IDs and section A`);
}
function sectionDrawing({ parcel, form }) {
  const highest = height(form);
  const lots = depthCut(form, parcel.ring);
  const tiers = form.tiers.map(tier => depthCut(form, tier.p));
  const depths = [...lots, ...tiers.flat()].flat();
  const min = Math.min(-1, ...depths), max = Math.max(1, ...depths);
  const scale = Math.min(330 / (max - min), 186 / Math.max(2, highest));
  const x = depth => 220 + (depth - (min + max) / 2) * scale;
  const y = h => 214 - h * scale;
  const volumes = form.tiers.map((tier, i) => tiers[i].map(([a, b]) =>
    `<rect class="${tierStyle(i)}" x="${fmt(x(a))}" y="${fmt(y(tier.b + tier.h))}" width="${fmt((b - a) * scale)}" height="${fmt(tier.h * scale)}"/>`
  ).join('')).join('');
  const lot = lots.map(([a, b]) => line([x(a), y(0)], [x(b), y(0)], 'lotGround')).join('');
  const grid = Array.from({ length: Math.floor(highest / 5) + 1 }, (_, i) => {
    const at = fmt(y(i * 5));
    return `<path class="grid" d="M34 ${at}H410"/><text x="8" y="${at - 3}">${i * 5} m</text>`;
  }).join('');
  const transfer = form.kind === 'office' && form.tiers.length >= 3 ? form.tiers.at(-1).b : null;
  const transferLabel = transfer === null ? '' : line([34, y(transfer)], [410, y(transfer)], 'cut') +
    `<text x="410" y="${fmt(y(transfer) - 5)}" text-anchor="end" class="cutTag">Transfer tier · ${fmt(transfer)} m</text>`;
  return svg(grid + volumes + lot + transferLabel +
    `<text x="34" y="233">A · Street → parcel depth</text><text x="410" y="233" text-anchor="end">Top tier ${fmt(highest)} m</text>`,
  `Section A through lot ${parcel.id}, ${form.kind}, height ${fmt(highest)} metres`);
}

function writeReviewSheet() {
  const started = performance.now();
  const title = 'Canal Core ten-block trial';
  const panels = evidenceBlocks.map(block => {
    const entries = [...block.emitted, ...block.reserved].map(({ lot }) => {
      const index = indexById.get(lot);
      return { parcel: parcels[index], form: irregular.get(index) };
    });
    const focus = entries.filter(({ form }) => form).sort((a, b) =>
      Number(b.form.kind === 'office' && b.form.tiers.length >= 3) - Number(a.form.kind === 'office' && a.form.tiers.length >= 3) ||
      height(b.form) - height(a.form))[0];
    if (!focus) return '';
    const transfer = focus.form.kind === 'office' && focus.form.tiers.length >= 3;
    return `<article id="block-${block.id}"><h2>Block ${block.id}</h2>
<p>${block.emitted.length} forms · ${block.reserved.length} reserved</p><div class="views">
<figure><figcaption>Parcel plan</figcaption>${planDrawing(block, entries, focus)}</figure>
<figure><figcaption>Lot ${focus.parcel.id} · ${escape(focus.form.kind)} · ${focus.form.storeys} storeys${transfer ? ' · Office transfer cut' : ''}</figcaption>
${sectionDrawing(focus)}</figure></div></article>`;
  }).join('');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>
:root{color:#202827;background:#f2f0e8;font:14px system-ui,sans-serif}body{max-width:1160px;margin:auto;padding:28px}header{border-bottom:2px solid #263c36;margin-bottom:20px}h1{font:700 34px Georgia,serif;margin:0 0 6px}h2{font:700 21px Georgia,serif;margin:0}p{margin:3px 0 12px}nav{display:flex;gap:8px 17px;flex-wrap:wrap;margin:12px 0 18px}a{color:#156356}article{background:#fffdf7;padding:16px 18px;margin-bottom:14px;border:1px solid #d5d2c4;break-inside:avoid}.views{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0;min-width:0}figcaption{font-weight:650}svg{width:100%;height:auto;display:block;background:#faf8ef}svg text{font:10px system-ui,sans-serif;fill:#202827}.block{fill:#ede8d9;stroke:#c2b9a5}.lot{fill:none;stroke:#4a514d;stroke-width:1;stroke-dasharray:3 2}.tier{stroke:#226053;stroke-width:.65;fill:#a9cbb7;fill-opacity:.68}.t1{fill:#6aab94}.t2{fill:#4c927d}.yard{fill:#c6d39f;stroke:#677b4a}.front,.facade,.cut,.scale{fill:none;stroke-linecap:round}.front{stroke:#b04820;stroke-width:1.4}.facade{stroke:#9a6100;stroke-width:1.8}.cut{stroke:#771d68;stroke-width:1;stroke-dasharray:4 3}.scale,.lotGround{stroke:#403f39;stroke-width:1.2}.grid{stroke:#d9d1c6;stroke-width:.75}.cutTag{fill:#771d68;font-weight:700}.id{text-anchor:middle;paint-order:stroke;stroke:#faf8ef;stroke-width:2.4;font-weight:650}.legend{display:flex;flex-wrap:wrap;gap:8px 18px}.legend b{font-weight:500;border-left:10px solid;padding-left:6px}.note{color:#4b5550}@media(max-width:640px){body{padding:12px}.views{grid-template-columns:1fr}}@media print{body{padding:0}article{margin-bottom:7px}}
</style><body><header><h1>${title}</h1><p>${trial.baked} authored lots · ${trial.emitted} emitted forms · ${trial.reserved} reserved · Capital seed 31</p>
<div class="legend"><b style="border-color:#4a514d">Source ring</b><b style="border-color:#6aab94">Massing tiers</b>
<b style="border-color:#c6d39f">Open yard</b><b style="border-color:#b04820">Source frontage</b><b style="border-color:#9a6100">Built frontage</b>
<b style="border-color:#771d68">Section cut</b></div><p class="note">Heights are metres above each lot base. Office sections mark the modeled transfer tier.</p>
<nav aria-label="Trial blocks">${evidenceBlocks.map(block => `<a href="#block-${block.id}">${block.id}</a>`).join('')}</nav></header>
<main>${panels}</main></body></html>`;
  const folder = sheetFlag === '--sheet' ? fileURLToPath(new URL('../../Plan/Astra-review/', import.meta.url)) : resolve(sheetFlag.slice(8));
  mkdirSync(folder, { recursive: true });
  const path = resolve(folder, 'm2-trial-plan-sections.html');
  writeFileSync(path, html);
  return { path, bytes: Buffer.byteLength(html), exportMs: Math.round(performance.now() - started) };
}

const width = 12, depth = 18, floors = 6, part = 1;
function geometry(use, seed) {
  const kind = frontageType(use, false, false, part, width, depth, floors);
  function rnd(a = 1, b) {
    seed = seed * 16807 % 2147483647;
    const r = seed / 2147483647;
    return b === undefined ? r * a : a + (b - a) * r;
  }
  const forms = [], masses = [];
  const emit = (mesh, x, y, z, w, h, d, mat) => {
    if (mat === 'shopSign') return;
    const shape = JSON.stringify([mesh, ...[x, y, z, w, h, d].map(n => Math.round(n * 1000))]);
    forms.push(shape);
    if (w * h * d > 10) masses.push(shape);
  };
  buildFrontage(kind, emit, 0, width, depth, floors, part, false,
    { rnd, pick: values => values[Math.floor(rnd(values.length))] }, { jit: colour => colour }, { TERRACE: {} });
  return { kind, forms: forms.sort(), masses: masses.sort() };
}
const frontageScenes = [];
for (const seed of [31, 111, 271]) {
  const forms = [1, 2, 3].map(use => geometry(use, seed));
  const kinds = forms.map(entry => entry.kind);
  check(equal(kinds, ['market', 'shop', 'office']), 'frontage use mapping', { seed, kinds });
  for (const [i, scene] of forms.entries()) {
    check(scene.masses.length > 0 && forms.slice(i + 1).every(other =>
      !equal(scene.forms, other.forms) && !equal(scene.masses, other.masses)),
    'signs-off frontage massing', { seed, kind: scene.kind });
  }
  frontageScenes.push(Object.fromEntries(forms.map(entry => [entry.kind, entry.forms.length])));
}

const sheet = sheetFlag && !failureCount ? writeReviewSheet() : null;
console.log(JSON.stringify({ streets: { ...streetCounts, total: streetIds.size },
  parcels: { source: source.lots.length, baked: parcelCount, rendered: renderedIndices.size, tracedInstances,
    fitLoss: uses.reduce((count, use) => count + use.fitLoss, 0),
    ...(verbose ? { byUse: Object.fromEntries(names.map((name, i) => [name, uses[i]])), examples } : {}) },
  irregular: { forms: irregular.size, verifiedCompositions: fingerprints.size, tierVertices, yards,
    repeatsWithin200m: nearbyPairs, yardFixtureRepeatsWithin200m: yardNearbyPairs },
  ...(trial ? { trial } : {}),
  ...(tenantEvidence ? { tenantEvidence } : {}),
  ...(sheet ? { sheet } : {}),
  frontage: verbose ? { width, depth, floors, signsOff: frontageScenes } : { signsOffSeeds: frontageScenes.length },
  failureCount, firstFailures: failures }));
if (failureCount) process.exitCode = 1;
