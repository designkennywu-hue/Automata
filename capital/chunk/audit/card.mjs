// Knocks into cardboard people, parked cars, trees and poles in one biome and checks what happens.   node chunk/audit/card.mjs [biome]
import { load } from './load.mjs';
const name = process.argv[2] || 'oldtown', w = await load(name), { world, W, B, solid } = w, rows = new Map(), E = { move: (i, r) => rows.set(i, r), drawOf: () => null };
const J = w.cardboard(E, W, world); J.step(1 / 60, [0, -999, 0], 'rover', B);
// find some of each kind from the module's own index by walking a probe over the places
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(ok ? 'pass' : 'FAIL', t); };
const D = world.data, all = J.groups, find = re => { const g = all.find(g => g.mesh.some(m => re.test(m)) && !g.loose && !g.down); return g ? g.ids[0] : -1; };
for (const [what, re, kind, speed] of [['person', /^(ringcoat|person|arms_soldier_body)$/, 'rover', 9], ['car', /^car$/, 'dash', 22], ['tree', /^(leaf|pine)$/, 'prowl', 7], ['tree', /^(leaf|pine)$/, 'rover', 6], ['tree', /^(leaf|pine)$/, 'dash', 25], ['pole', /lamp|pole|mast|post|cyl/, 'rover', 12]]) {
  const id = find(re); if (id < 0) { console.log('none', what); continue; } if (what === 'pole') { const g = all.find(g => g.ids.includes(id)); console.log('    pole is', g.mesh.join(), (g.hi[1] - g.lo[1]).toFixed(1), 'm'); } const o = id * 12, x = D[o], y = D[o + 1], z = D[o + 2], g = solid.under(B, x, z, y + 3), t0 = performance.now();
  rows.clear(); let p = [x - 6, y + .9, z], ok = false; const dt = 1 / 60;
  let peak = 0; const ev = []; const step8 = v => Math.min(v, 256 - v); for (let f = 0; f < 60 * 6; f++) { if (f < 60) p = [p[0] + speed * dt, p[1], p[2]]; ev.push(...J.step(dt, p, kind, B).map(e => e.k)); const r = rows.get(id); if (r && r[7] & 1024) { const f = r[7] & 2048 ? v => Math.abs(v - 128) / 16 : step8; peak = Math.max(peak, f((r[3] >> 8) & 255), f((r[3] >> 16) & 255)); } }
  const moved = rows.get(id); if (!moved) { say(false, `${what}: not touched`); continue; }
  const d = Math.hypot(moved[0] - x, moved[2] - z), low = solid.under(B, moved[0], moved[2], moved[1] + 2);
  if (what === 'person' || what === 'car') { const card = J.cards.find(c => c.g.ids.includes(id)); say(card && d > .5 && card.p[1] > low - .2 && card.p[1] < low + 3, `${what}: flew ${d.toFixed(1)} m, came to rest ${card?.rest > .4}, ${(moved[1] - low).toFixed(2)} m over the floor, dent ${card?.dent.map(v => v.toFixed(2))}, parts ${card?.parts.map(t => t.dent.map(v => v.toFixed(2)).join('/')).join(' ')}, ${card?.m.toFixed(1)} kg, still solid ${W.solid(x, z, y + .3, y + 1.2) && what !== 'car'}`); }
  else { const k = moved[3], tilt = ((k >> 8) & 255), roll = (k >> 16) & 255; say(d < .05 || what === 'pole' || ev.includes('snap'), `${what}: rooted, biggest lean ${(peak / 256 * 360).toFixed(1)} deg, after 6 s pitch step ${tilt} roll step ${roll} (0 or 255 = upright), events ${[...new Set(ev)]}`); }
  console.log('   ', (performance.now() - t0).toFixed(0), 'ms for 240 steps'); }
process.exit(bad ? 1 : 0);
