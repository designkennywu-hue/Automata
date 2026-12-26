import { createSim, DEFAULTS, sweep } from './src/sim.js';
let bad = 0; const ok = (n, c, x = '') => { if (!c) bad++; console.log(c ? 'PASS' : 'FAIL', n, x); };
for (const fps of [30, 60, 144]) {
  const F = 1 / fps, mk = () => createSim({ ...DEFAULTS }), run = (s, t, ev = []) => { for (let i = 0; i < Math.round(t * fps); i++) { s.update(F); ev.push(...s.drain()); } return ev; };
  console.log(`--- ${fps} fps`);
  { const s = mk(), p = s.player; let all = true; s.moveTo(5, 5); run(s, .3);
    for (let i = 0; i < 20; i++) { const tx = i % 2 ? 5 : -12, x = p.x; s.moveTo(tx, 5); s.update(F); if (Math.sign(p.x - x) !== Math.sign(tx - x)) all = false; run(s, .1); }
    ok('1 every reversal moves the right way on the next update', all);
    s.moveTo(-2, 3); let over = 0, prev = 1e9; for (let i = 0; i < 4 * fps; i++) { s.update(F); const q = Math.hypot(p.x + 2, p.z - 3); if (q > prev + 1e-9) over++; prev = q; }
    ok('1 stops on the point without overshoot', prev < .01 && !over && !p.dest, prev.toFixed(4)); }
  { const s = mk(), p = s.player; s.moveTo(-9, -7); run(s, .4); const x = p.x, z = p.z; s.cast(3, z + 4); const ev = run(s, .3), r = ev.find(e => e.type === 'release'), l = Math.hypot(3 - x, 4);
    ok('2 shot follows cursor, not run direction', r && Math.abs(r.dx - (3 - x) / l) < 1e-9 && Math.abs(r.dz - 4 / l) < 1e-9); ok('  old destination kept', p.dest && p.dest.z === -7); }
  { const s = mk(), p = s.player; s.moveTo(-3, 2); run(s, .3); s.cast(0, -8); const x0 = p.x; run(s, .1); s.moveTo(-12, 2); let t = .1, still = true; const start = p.x;
    while (p.mode !== 'free') { if (p.x !== start) still = false; s.update(F); t += F; } ok('3 held still in cast, then moves to new point as recovery ends', still && start === x0 && p.x < start || (s.update(F), p.x < start), `free after ${(t * 1000).toFixed(0)} ms`); }
  { const s = mk(), p = s.player, d = s.dummy; p.x = -4; p.z = -1; s.cast(7, -1); let ev = run(s, .8); ok('4 hit lands once for 100', ev.filter(e => e.type === 'hit').length === 1 && d.hp === 900);
    const R = d.r + DEFAULTS.projWidth / 2, a = Math.asin((R + .02) / 11); s.cast(p.x + 10 * Math.cos(a), p.z + 10 * Math.sin(a)); ev = run(s, 1); const e = ev.find(e => e.type === 'expire');
    ok('4 near miss (0.02 clear) misses, full range', !ev.some(e => e.type === 'hit') && Math.abs(Math.hypot(e.x - p.x, e.z - p.z) - 14) < 1e-6);
    const b = Math.asin((R - .02) / 11); s.cast(p.x + 10 * Math.cos(b), p.z + 10 * Math.sin(b)); ok('  a 0.02 graze hits', run(s, 1).some(e => e.type === 'hit')); }
  { const s = mk(), p = s.player, d = s.dummy; s.cast(7, -1); ok('  out of range at spawn', !run(s, 1).some(e => e.type === 'hit')); let hits = 0, downs = 0;
    for (let i = 0; i < 10; i++) { s.moveTo(-3 + (i % 2) * 2, -4 + (i % 3) * 3); run(s, i ? .7 : 1.3); s.cast(7, -1); const ev = run(s, .75); hits += ev.filter(e => e.type === 'hit').length; downs += ev.filter(e => e.type === 'down').length; }
    ok('5 ten move-aim-hit loops, dummy goes down', hits === 10 && downs === 1); run(s, 1.1); ok('  dummy resets after 1 s', d.hp === 1000); }
  { const s = createSim({ ...DEFAULTS, projSpeed: 400 }); s.player.x = -4; s.player.z = -1; s.cast(7, -1); ok('  very fast shot cannot skip through', run(s, .5).some(e => e.type === 'hit')); }
  { const s = mk(), p = s.player; p.x = 5; p.z = -1; s.moveTo(10, -1); run(s, 3); ok('  walks around dummy', Math.hypot(p.x - 10, p.z + 1) < .01);
    p.x = 5.96; p.z = -1; s.cast(7, -1); ok('  point-blank shot hits', run(s, .4).some(e => e.type === 'hit')); }
  { const s = mk(); s.cast(0, 0); run(s, .3); ok('  early recast refused', s.cast(0, 0) === false); run(s, .27); ok('  slightly early recast is remembered', s.cast(0, 0) === true && run(s, .3).filter(e => e.type === 'release').length === 1); }
  { const s = mk(), p = s.player, d = s.dummy; s.attack(); let ev = run(s, 5); const h = ev.filter(e => e.type === 'hit'), G = () => Math.hypot(p.x - d.x, p.z - d.z) - 1.05;
    ok('M right-click enemy: walks up and keeps hitting', h.length >= 3 && h.every(e => e.damage === 60 && e.melee) && G() <= .6 && d.hp === 1000 - 60 * h.length, `${h.length} hits`);
    while (p.mode !== 'swing') { s.update(F); s.drain(); } s.moveTo(-5, 0); const hp = d.hp, x = p.x; s.update(F); ok('M moving mid-swing cancels it at once', p.x < x); run(s, 1); ok('  no damage, no longer attacking', d.hp === hp && !p.target);
    s.attack(); while (p.mode !== 'follow') s.update(F); s.drain(); const hp2 = d.hp, x2 = p.x; s.moveTo(-5, 0); s.update(F); ok('M free to move right after it lands', p.x < x2 && hp2 === hp - 60);
    s.attack(); while (p.mode !== 'swing') s.update(F); s.drain(); s.cast(7, -1); ev = run(s, 1.5); ok('M Q works mid-swing, then attacks resume', ev.some(e => e.type === 'release') && ev.some(e => e.melee)); }
  { const s = mk(), p = s.player; s.attackMove(5, 3); let ev = run(s, 5); ok('A attack-move meets the enemy on the way', ev.some(e => e.melee)); }
  { const s = mk(), p = s.player; s.attackMove(-9, -6); const ev = run(s, 3); ok('A attack-move with no enemy near just moves', !ev.some(e => e.melee) && Math.hypot(p.x + 9, p.z + 6) < .01 && !p.amove); }
  { const s = mk(), p = s.player, d = s.dummy; p.x = 4; p.z = -1; d.hp = 60; s.attackMove(2, 5); const ev = run(s, .95), hit = ev.some(e => e.type === 'down'); ok('A after the kill it carries on to the point', hit && p.dest && !p.target); }
  { const s = mk(), p = s.player, d = s.dummy; s.moveTo(5, 5); run(s, .4); s.stop(); const x = p.x; run(s, .5); ok('S stops a run on the spot', p.x === x && !p.dest);
    p.x = 5; p.z = -1; s.attack(); while (p.mode !== 'swing') s.update(F); s.stop(); run(s, 1.5); ok('S stops attacking', d.hp === 1000 && !p.target);
    s.attackMove(-5, 5); run(s, .1); s.stop(); run(s, 1.5); ok('S stops an attack-move', d.hp === 1000); }
  { const s = mk(), p = s.player, d = s.dummy; ok('F enemy hidden at spawn', !s.visible()); p.x = -4; p.z = -1; s.cast(7, -1); run(s, .7); ok('F a shot from the fog hits and reveals it', d.hp === 900 && s.visible());
    run(s, 1.2); ok('F hidden again after the reveal', !s.visible()); p.x = 7 - 9.5; ok('F seen at the edge of sight', s.visible()); p.x = 7 - 9.7; ok('F hidden just past it', !s.visible()); }
  { const s = createSim({ ...DEFAULTS, vision: 2 }); s.player.x = 3; s.player.z = -1; s.attackMove(0, 6); run(s, 3); ok('F attack-move ignores an unseen enemy', s.dummy.hp === 1000); }
}
console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
