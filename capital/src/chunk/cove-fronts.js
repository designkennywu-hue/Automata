// Keep the road and parcel geometry fixed. Roofs and shopfronts should vary
// along each street even where the planner fitted several identical lots.
import { STYLES } from './cove-city.js';
import { KIND } from './cove-parts.js';
const { abs, hypot, floor, min, max, sin, cos } = Math;
// The survey uses the original lot sizes and weights. Fit an alternate
// building on a surveyed site without rerolling the streets around it.
const options = {
  ...STYLES,
  dock: [...STYLES.dock, ['E', 34, 26], ['F', 24, 22], ['G', 16, 20], ['H', 14, 14]],
  market: [...STYLES.market, ['G', 9.63, 10]],
  white: [...STYLES.white, ['F', 11.76, 11.64]],
  low: [...STYLES.low, ['F', 13, 11.43]],
  citadel: [...STYLES.citadel, ['F', 13, 14]],
  strip: [...STYLES.strip, ['E', 18, 16]],
  hill: [...STYLES.hill, ['E', 12.2, 11.5]]
};
export function fronts(lots) {
  const grid = new Map(), at = (i, j) => i * 10007 + j;
  const homes = lots.map(l => {
    const choices = options[l.style].map(([id, w, d]) => {
      const sx = l.w / w, sz = l.d / d;
      return { id, sx, sz, cost: abs(1 - sx) + abs(1 - sz) + abs(1 - sx / sz) };
    }).filter(q => min(q.sx, q.sz) >= .79 && max(q.sx, q.sz) <= 1.24 && abs(1 - q.sx / q.sz) < .29);
    const home = { l, choices, chosen: choices.find(q => q.id === l.id), neighbours: [] };
    const a = floor(l.u / 64), b = floor(l.v / 64);
    for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) {
      for (const other of grid.get(at(i, j)) || []) {
        const r = other.l;
        if (l.style !== r.style) continue;
        const dx = l.u - r.u, dz = l.v - r.v, distance = hypot(dx, dz);
        if (distance > (l.w + r.w) * .76 + 9) continue;
        const same = cos(l.rot - r.rot) > .75, row = abs(dx * l.n[0] + dz * l.n[1]) < 6;
        const weight = (same && row ? 88 : same ? 12 : 5) / distance;
        home.neighbours.push([other, weight]);
        other.neighbours.push([home, weight]);
      }
    }
    const key = at(a, b);
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(home);
    return home;
  });
  // Resolve the most constrained addresses first, then allow trade-offs
  // between neighbours. Costs prefer the designed width and depth.
  const order = [...homes].sort((a, b) => a.choices.length - b.choices.length);
  const score = (h, q, skip) => {
    let cost = q.cost;
    for (const [r, penalty] of h.neighbours) if (r !== skip && q.id === r.chosen.id) cost += penalty;
    return cost;
  };
  for (let pass = 0; pass < 3; pass++) for (const h of order) {
    let best = Infinity;
    for (const q of h.choices) {
      const cost = score(h, q);
      if (cost < best) { h.chosen = q; best = cost; }
    }
  }
  // In a run of narrow lots one building may block all the good choices
  // for the next. Refit them as a pair if that improves the whole row.
  for (const h of order) {
    if (!h.neighbours.some(([r, weight]) => weight > 1.5 && r.chosen.id === h.chosen.id)) continue;
    for (const [r, weight] of h.neighbours) {
      if (weight <= 1.5) continue;
      let best = score(h, h.chosen) + score(r, r.chosen, h);
      for (const a of h.choices) for (const b of r.choices) {
        if (a.id === b.id) continue;
        const cost = score(h, a, r) + score(r, b, h);
        if (cost < best) { h.chosen = a; r.chosen = b; best = cost; }
      }
    }
  }
  return homes;
}

// Position of each new kit's front sill and its width, in model space.
const sill = {
  marketG: [-2.44, 3.7, .1, 2.12], lowF: [-4.37, 3.95, .1, 2.05],
  whiteF: [0, 4.4, .1, 2.35], citadelF: [0, 5.2, .38, 3.45],
  hillE: [0, 4.79, .1, 2.3], dockG: [-4, 8.2, .1, 2.25],
  dockH: [-3.8, 4.9, .1, 2.05], dockF: [0, 10.3, .16, 5.2],
  stripE: [0, 5.2, .12, 4.1]
};
// The downhill side of a stepped house needs a foundation, even if the
// difference from uphill is only half a metre. Bridge the last drop to
// the street with cut stone treads in the existing setback.
export function threshold(P, l, wall, width, depth, terrain, chosen, k) {
  const { u, v, rot, floor: y } = l, c = cos(rot), s = sin(rot);
  const place = (x, z) => [u + x * c + z * s, v + x * s - z * c];
  const stone = wall.map(k => k * .72);
  const block = (x, top, z, w, base, d, col, kind, near) => {
    const [a, b] = place(x, z);
    P('box', a, base, b, w, top - base, d, 'field', col, { rot, seed: kind + .3 + .4 * l.seed, near });
  };
  const entry = sill[l.style + chosen.id], rear = -depth * .4725;
  const front = entry ? entry[1] * chosen.sz * depth / l.d : -rear;
  if (y - l.lo > .46) block(0, y - .034, (front + rear) / 2, width * .957, l.lo - .58, front - rear, stone, KIND.plaster, 1400);
  if (entry) {
    const x = entry[0] * chosen.sx * width / l.w, top = y + entry[2] * k;
    const end = l.d / 2 + .31, span = end - front, foot = terrain(...place(x, end));
    const bottom = min(l.lo, foot) - .45, n = max(1, Math.ceil((top - foot) / .18));
    if (span / n < .22 && l.style === 'hill') {
      // On a steep cross-slope the flight turns up the hill rather than
      // extending into the road. Find where that flight meets the terrain.
      const high = i => terrain(...place(i, (front + end) / 2));
      const side = high(3) > high(-3) ? 1 : -1;
      let count = 1;
      while (.86 + .26 * count < width / 2 - .25 && top - high(side * (.86 + .26 * count)) > .18 * (count + 1)) count++;
      const step = (top - high(side * (.86 + .26 * count))) / (count + 1);
      block(0, top, front + span / 2, 1.72, bottom, span, stone, KIND.deck, 700);
      for (let j = 1; j <= count; j++)
        block(side * (.73 + j * .26), top - j * step, front + span / 2, .26, bottom, span, stone, KIND.deck, 700);
    } else {
      const run = min(.34, span / n), start = end - (n - 1) * run;
      block(x, top, (front + start) / 2, entry[3], bottom, start - front + .02, stone, KIND.deck, 700);
      for (let i = 1; i < n; i++)
        block(x, top - (top - foot) * i / n, start + (i - .5) * run, entry[3] + i * .08, bottom, run, i % 2 ? stone : wall, KIND.deck, 700);
    }
    return;
  }
  if (l.style === 'dock' || y - l.lo < .52) return;
  const z = depth / 2, offset = width * .17;
  const points = [-offset, 0, offset].map(x => ({ x, low: terrain(...place(x, z + .64)) + .2 }));
  points.sort((a, b) => a.low - b.low);
  const { x, low } = points.find(p => y - p.low > .16 && y - p.low < .92) || {};
  if (x === undefined) return;
  const n = Math.ceil((y - low) / .19), w = min(width * .54, 3.35);
  const run = min(.25, (l.d / 2 + .42 - z) / (n - .5));
  for (let j = 0; j < n; j++) {
    const h = y - (y - low) * j / n;
    block(x, h + .012, z + j * run - (j ? 0 : .1), w, min(l.lo, low) - .45, j ? run : run + .2, j % 2 ? stone : wall, KIND.deck, 600);
  }
}
