import { createFight, TUNE, segDist } from './src/boss-sim.js';
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647, len = Math.hypot;
// A bot that sees danger `react` seconds late and dodges with its feet, or a dash when it has one.
function play(seed, { react, give = 'Q', dodge = true, dash = true, attack = true }) {
  const s = createFight(rng(seed)), { p, b } = s, r = rng(seed + 99); let danger = 0, next = 0;
  while (s.time < 400 && s.state !== 'dead' && s.state !== 'won') {
    s.update(1 / 60); s.drain(); if (s.state === 'steal') { s.steal(give); continue; } if (s.time < next) continue; next = s.time + .05;
    let away = null; const T = s.T, add = (x, z, d, R) => { if (d < R) away = { x: p.x + (p.x - x || .1) / (len(p.x - x, p.z - z) || .1) * 3, z: p.z + (p.z - z || .1) / (len(p.x - x, p.z - z) || .1) * 3 }; };
    if (b.state === 'lock') add(b.mark.x, b.mark.z, len(p.x - b.mark.x, p.z - b.mark.z), T.plungeR + .5);
    if (b.line?.locked) { const l = b.line, d = segDist(p.x, p.z, l.ax, l.az, l.bx, l.bz); if (d < T.lineR + .5) { const ux = l.bx - l.ax, uz = l.bz - l.az, L = len(ux, uz), side = ((p.x - l.ax) * uz - (p.z - l.az) * ux) >= 0 ? 1 : -1; away = { x: p.x + uz / L * side * 3, z: p.z - ux / L * side * 3 }; if (Math.abs(away.x) > 11.5 || Math.abs(away.z) > 7) away = { x: 2 * p.x - away.x, z: 2 * p.z - away.z }; } }
    for (const z of s.zones) if (z.t > .25) add(z.x, z.z, len(p.x - z.x, p.z - z.z), z.r + .4);
    if (away && Math.abs(away.x) > 11.5) away.x = p.x * .5; if (away && Math.abs(away.z) > 7) away.z = p.z * .5;
    if (away && dodge) { danger ||= s.time; if (s.time - danger >= react) { const k = Object.keys(p.slots).find(k => p.slots[k] === 'dash'); if (dash && k && p.cd[k] === 0 && !s.zones.length) s.cast(k, away.x, away.z); else s.moveTo(away.x, away.z); } continue; } danger = 0;
    if (b.state === 'track' && dodge) { s.moveTo(p.x * .6 + Math.sin(s.time * 3) * 3, p.z * .6 + Math.cos(s.time * 3) * 3); continue; }
    if (!attack) continue; for (const k in p.slots) if (p.cd[k] === 0 && p.slots[k] !== 'dash' && !b.air && len(p.x - b.x, p.z - b.z) < 8 && r() < .5) { s.cast(k, b.x, b.z); break; } if (!p.target) s.attack();
  }
  return s;
}
let bad = 0; const ok = (n, c, x = '') => { if (!c) bad++; console.log(c ? 'PASS' : 'FAIL', n, x); };
const many = o => { const L = Array.from({ length: 60 }, (_, i) => play(i * 77 + 5, o)), W = L.filter(s => s.state === 'won'), k = {}; for (const s of L) if (s.killer) k[s.killer] = (k[s.killer] || 0) + 1;
  return { win: W.length / 60, time: W.length ? W.reduce((a, s) => a + s.fightTime, 0) / W.length : 0, die: L.filter(s => s.state === 'dead').reduce((a, s) => a + s.fightTime, 0) / Math.max(1, 60 - W.length), left: L.reduce((a, s) => a + s.b.hp / s.b.maxHp, 0) / 60, perf: L.reduce((a, s) => a + s.perfects, 0) / 60, k, stuck: L.filter(s => s.state === 'fight').length }; };
const show = (n, r) => { console.log(`${n.padEnd(34)} win ${(r.win * 100).toFixed(0)}%  winTime ${r.time.toFixed(0)}s  deathAt ${r.die.toFixed(0)}s  bossLeft ${(r.left * 100).toFixed(0)}%  perfect ${r.perf.toFixed(1)}`, JSON.stringify(r.k)); return r; };
const still = show('stands and shoots', many({ react: 9, dodge: false })), run = {};
for (const react of [.05, .12, .2, .28]) run[react] = show(`reacts in ${react * 1000 | 0} ms`, many({ react }));
for (const give of ['Q', 'W', 'E']) run[give] = show(`120 ms, gives up ${give}`, many({ react: .12, give }));
const feet = show('120 ms, never dashes', many({ react: .12, dash: false }));
ok('standing still never wins', still.win === 0); ok('sharp play can win', run[.05].win > .5); ok('slow play wins far less than sharp play', run[.28].win < run[.05].win * .6); ok('no fight gets stuck', !still.stuck && !run[.05].stuck);
ok('every choice of what to give up can win', ['Q', 'W', 'E'].every(k => run[k].win > .1));
{ const s = createFight(rng(3)); s.b.hp = s.b.maxHp / 2 + 5; s.attack(); while (s.state === 'fight' && s.time < 30) s.update(1 / 60); ok('half health opens the choice', s.state === 'steal' && !s.steal('E')); s.update(.1); for (let i = 0; i < 60; i++) s.update(1 / 60); ok('giving up E gives the Spear on E', s.steal('E') && s.p.slots.E === 'pin' && s.phase === 1);
  s.b.x = 0; s.b.z = 0; s.p.x = 0; s.p.z = 5; s.update(1 / 60); s.cast('E', s.b.x, s.b.z); for (let i = 0; i < 30; i++) s.update(1 / 60); ok('the stolen Spear pins it', s.b.state === 'pinned'); }
{ const s = createFight(rng(4)); s.b.wait = 0; let seen = false; while (s.b.state !== 'lock' && s.time < 60) { s.p.hp = 4; s.update(1 / 120); } while (s.b.t < s.T.lock[0] - .08) s.update(1 / 120); s.drain(); s.p.hp = 4; s.p.safe = 0; s.cast('E', s.p.x + 5, s.p.z); for (let i = 0; i < 30; i++) { s.update(1 / 120); } const ev = s.drain(); ok('late dash dodges the plunge and counts as perfect', s.p.hp === 4 && ev.some(e => e.type === 'perfect') && s.p.cd.E < .2); }
console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
