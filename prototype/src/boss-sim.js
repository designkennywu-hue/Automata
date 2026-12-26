// Black Spear fight: rules only, no graphics. Units and seconds.
export const ARENA = { w: 24, d: 15 };
export const ABILITY = {
  shot: { name: 'Piercing shot', cd: 2.2, wind: .1, rec: .05, dmg: 90, speed: 30, range: 13, r: .35 },
  grenade: { name: 'Grenade', cd: 5, wind: .08, rec: .05, dmg: 170, fuse: .55, range: 9, r: 2 },
  dash: { name: 'Dash', cd: 1.6, dist: 3.8, time: .17 },
  pin: { name: 'Black Spear', cd: 6, wind: .15, rec: .1, dmg: 260, speed: 42, range: 16, r: .75, hold: 1.7 },
};
export const TUNE = {
  speed: 6, accel: .065, decel: .08, hp: 4, atkDmg: 24, atkWind: .11, atkEvery: .55, atkRange: 7.5, bulletSpeed: 34, buffer: .15,
  bossHp: 7200, bossR: .9, exposed: 1.5, perfectWin: .2, perfectMul: 3, hurtSafe: .9,
  rise: .4, track: [.85, .65], lock: [.46, .4], plungeR: 1.75, stuck: [1.6, 1.25],
  aim: [.8, .6], aimLock: [.36, .32], lineR: 1, dashSpeed: 60, charges: [2, 3], tired: [1.2, 1],
  rain: [5, 9], rainGap: [.24, .17], rainWarn: .85, rainR: 1.15, ringSpeed: 7.5, rest: [.75, .45],
};
const R = .45, STEP = 1 / 240, len = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const inX = x => clamp(x, -ARENA.w / 2 + R, ARENA.w / 2 - R), inZ = z => clamp(z, -ARENA.d / 2 + R, ARENA.d / 2 - R);
export function segDist(px, pz, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz, t = l ? clamp(((px - ax) * dx + (pz - az) * dz) / l, 0, 1) : 0; return len(px - ax - dx * t, pz - az - dz * t); }

export function createFight(rnd = Math.random, T = { ...TUNE }) {
  const S = {
    T, time: 0, fightTime: 0, state: 'fight', phase: 0, events: [], shots: [], zones: [], rings: [], id: 1, perfects: 0,
    p: { x: 0, z: 5, speed: 0, dx: 0, dz: -1, yaw: Math.PI, dest: null, mode: 'free', t: 0, hp: T.hp, safe: 0, target: false, amove: false, atkCd: 0, cast: null, buf: null, charged: false, dash: null,
      slots: { Q: 'shot', W: 'grenade', E: 'dash' }, cd: { Q: 0, W: 0, E: 0 } },
    b: { x: 0, z: -3, hp: T.bossHp, maxHp: T.bossHp, state: 'idle', t: 0, wait: 1.3, air: false, open: false, ang: Math.PI / 2, mark: null, line: null, left: 0, hitDone: false, last: -9 },
  };
  const { p, b } = S, emit = (type, o = {}) => S.events.push({ type, ...o }), ph = a => a[S.phase];
  const dist = () => len(b.x - p.x, b.z - p.z);
  const canHit = () => !b.air && S.state === 'fight';
  let bag = [], lastMove = '';

  // ----- player orders -----
  S.moveTo = (x, z, attack = false) => { if (S.state !== 'fight') return; if (p.mode === 'attack') { p.mode = 'free'; p.atkCd = 0; } p.target = false; p.amove = attack; p.dest = { x: inX(x), z: inZ(z) }; emit('move', { ...p.dest, attack }); };
  S.attack = () => { if (S.state !== 'fight') return; p.target = true; p.amove = false; p.dest = null; emit('target'); };
  S.attackMove = (x, z) => dist() <= T.atkRange + 1 ? S.attack() : S.moveTo(x, z, true);
  S.stop = () => { if (p.mode === 'attack') { p.mode = 'free'; p.atkCd = 0; } p.target = p.amove = false; p.dest = p.buf = null; p.speed = 0; };
  S.cast = (k, x, z) => {
    if (S.state !== 'fight') return false;
    const kind = p.slots[k], a = ABILITY[kind], busy = p.mode === 'dash' || (kind !== 'dash' && (p.mode === 'wind' || p.mode === 'rec'));
    if (p.cd[k] > 0 || busy) { if (p.cd[k] <= T.buffer) { p.buf = { k, x, z, t: T.buffer * 1.6 }; return true; } emit('denied', { k }); return false; }
    let ax = x - p.x, az = z - p.z; const l = len(ax, az); if (l < .05) { ax = Math.sin(p.yaw); az = Math.cos(p.yaw); } else { ax /= l; az /= l; }
    if (p.mode === 'attack') p.atkCd = 0;
    p.cd[k] = a.cd; p.buf = null; p.speed = 0; p.t = 0;
    if (kind === 'dash') { p.mode = 'dash'; p.dash = { x: ax, z: az }; p.dest = null; emit('dash', { x: p.x, z: p.z, dx: ax, dz: az }); }
    else { p.mode = 'wind'; p.cast = { kind, x: ax, z: az, d: Math.min(l, a.range) }; emit('cast', { kind }); }
    return true;
  };
  // Half way through: give up one ability for the Spear's own.
  S.steal = k => {
    if (S.state !== 'steal' || b.t < .9 || !p.slots[k]) return false;
    emit('steal', { k, lost: p.slots[k] }); p.slots[k] = 'pin'; p.cd = { Q: 0, W: 0, E: 0 }; p.hp = Math.min(T.hp, p.hp + 1);
    S.phase = 1; S.state = 'fight'; p.safe = 1; p.mode = 'free'; p.dest = null; p.target = false; bag = []; go('idle', 1.3); emit('phase'); return true;
  };

  // ----- damage -----
  function hurtBoss(dmg, o) {
    if (S.state !== 'fight') return; const big = p.charged; if (big) { p.charged = false; dmg *= T.perfectMul; } if (b.open) dmg *= T.exposed; dmg = Math.round(dmg);
    const floor = S.phase === 0 ? Math.round(b.maxHp / 2) : 0; b.hp = Math.max(floor, b.hp - dmg); emit('hit', { ...o, dmg, big });
    if (b.hp > floor) return;
    S.zones = []; S.rings = []; S.shots = []; b.mark = b.line = null; b.air = false; p.dest = p.buf = null; p.mode = 'free'; p.speed = 0; p.target = false; b.t = 0; b.state = 'down'; b.open = false;
    S.state = S.phase === 0 ? 'steal' : 'won'; emit(S.state === 'won' ? 'won' : 'crack');
  }
  function hurtPlayer(n, from) {
    if (p.safe > 0 || p.mode === 'dash' || S.state !== 'fight') return false;
    p.hp = Math.max(0, p.hp - n); p.safe = T.hurtSafe; p.charged = false; emit('hurt', { n, from }); if (p.hp === 0) { S.state = 'dead'; S.killer = from; p.dest = null; p.speed = 0; p.mode = 'free'; emit('dead', { from }); } return true;
  }
  // Out of a strike at the last instant, or dashed straight through it.
  function nearMiss(last) { if (S.time - last > T.perfectWin || S.state !== 'fight' || p.safe > 0) return; S.perfects++; p.charged = true; for (const k in p.slots) if (p.slots[k] === 'dash') p.cd[k] = 0; emit('perfect', { x: p.x, z: p.z }); }

  // ----- the Spear -----
  function go(state, wait = 0) { b.state = state; b.t = 0; b.wait = wait; b.open = state === 'stuck' || state === 'tired' || state === 'pinned'; b.air = false; }
  function pick() {
    if (!bag.length) { bag = S.phase ? ['plunge', 'charge', 'rain', 'plunge', 'charge'] : ['plunge', 'charge', 'plunge', 'rain']; for (let i = bag.length; --i;) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[0] === lastMove) bag.push(bag.shift()); }
    lastMove = bag.shift();
    if (lastMove === 'plunge') { go('rise'); emit('rise'); } else if (lastMove === 'charge') { b.left = ph(T.charges); go('aim'); emit('aim'); } else { b.left = ph(T.rain); go('rain'); emit('rain'); }
  }
  const lineFrom = () => { const dx = Math.sin(b.ang), dz = Math.cos(b.ang); let d = 40; if (dx) d = Math.min(d, ((dx > 0 ? 1 : -1) * (ARENA.w / 2 - 1) - b.x) / dx); if (dz) d = Math.min(d, ((dz > 0 ? 1 : -1) * (ARENA.d / 2 - 1) - b.z) / dz); d = Math.max(d, .5); b.line = { ax: b.x, az: b.z, bx: b.x + dx * d, bz: b.z + dz * d }; };
  // Back off so every charge starts from a readable distance.
  function retreat(dt, want, v) { let dx = b.x - p.x, dz = b.z - p.z, d = len(dx, dz); if (d >= want) return; if (d < .5) { dx = -p.x || .3; dz = -p.z || -1; d = len(dx, dz); } let tx = p.x + dx / d * want, tz = p.z + dz / d * want; if (Math.abs(tx) > 11) tx = p.x - Math.sign(tx) * want * .8; if (Math.abs(tz) > 6.5) { tz = clamp(tz, -6, 6); if (len(tx - p.x, tz - p.z) < want * .8) tx = p.x + (p.x > 0 ? -1 : 1) * want; }
    const ex = tx - b.x, ez = tz - b.z, e = len(ex, ez) || 1, q = Math.min(v * dt, e); b.x += ex / e * q; b.z += ez / e * q; }
  function boss(dt) {
    b.t += dt;
    if (b.state === 'idle') {
      const d = dist() || 1, want = d > 6 ? 1 : d < 4 ? -1 : 0, v = 2.6 * want * dt; b.x = clamp(b.x + (p.x - b.x) / d * v, -10, 10); b.z = clamp(b.z + (p.z - b.z) / d * v, -5.5, 5.5);
      b.ang += wrap(Math.atan2(p.x - b.x, p.z - b.z) - b.ang) * Math.min(1, dt * 6); if (b.t >= b.wait) pick();
    } else if (b.state === 'rise') {
      b.air = b.t > .15; if (b.t >= T.rise) { go('track'); b.air = true; b.mark = { x: p.x, z: p.z }; emit('track'); }
    } else if (b.state === 'track') {
      const k = 1 - Math.exp(-dt * 14); b.mark.x += (p.x - b.mark.x) * k; b.mark.z += (p.z - b.mark.z) * k; b.x = b.mark.x; b.z = b.mark.z;
      if (b.t >= ph(T.track)) { go('lock'); b.air = true; b.last = -9; emit('lock', { ...b.mark }); }
    } else if (b.state === 'lock') {
      const inside = len(p.x - b.mark.x, p.z - b.mark.z) < T.plungeR + R * .5; if (inside) b.last = S.time;
      if (b.t >= ph(T.lock)) {
        const m = b.mark, last = b.last; b.mark = null; go('stuck'); emit('slam', { ...m, r: T.plungeR }); if (!(inside && hurtPlayer(2, 'plunge'))) nearMiss(last);
        if (S.phase && S.state === 'fight') { S.rings.push({ x: b.x, z: b.z, r: T.plungeR, gap: rnd() * 6.28, done: false }); emit('ring'); }
      }
    } else if (b.state === 'stuck') { if (b.t >= ph(T.stuck)) go('idle', ph(T.rest)); }
    else if (b.state === 'pinned') { if (b.t >= ABILITY.pin.hold) go('idle', ph(T.rest) * .6); }
    else if (b.state === 'tired') { if (b.t >= ph(T.tired)) go('idle', ph(T.rest)); }
    else if (b.state === 'aim') {
      const locked = b.t >= ph(T.aim) - ph(T.aimLock); if (!locked) { retreat(dt, 6.5, 17); b.ang += wrap(Math.atan2(p.x - b.x, p.z - b.z) - b.ang) * (1 - Math.exp(-dt * 16)); b.last = -9; }
      const was = b.line?.locked; lineFrom(); b.line.locked = locked; if (locked && !was) emit('lineLock');
      if (locked && segDist(p.x, p.z, b.line.ax, b.line.az, b.line.bx, b.line.bz) < T.lineR + R * .5) b.last = S.time;
      if (b.t >= ph(T.aim)) { go('dash'); b.hitDone = false; emit('charge', { ang: b.ang }); }
    } else if (b.state === 'dash') {
      const l = b.line, L = len(l.bx - l.ax, l.bz - l.az), q = Math.min(1, b.t * T.dashSpeed / L), ox = b.x, oz = b.z; b.x = l.ax + (l.bx - l.ax) * q; b.z = l.az + (l.bz - l.az) * q;
      if (segDist(p.x, p.z, ox, oz, b.x, b.z) < T.lineR + R * .5) { b.last = S.time; if (!b.hitDone && hurtPlayer(1, 'charge')) b.hitDone = true; }
      if (q >= 1) { const hit = b.hitDone, last = b.last; b.line = null; emit('wall', { x: b.x, z: b.z }); if (!hit) nearMiss(last); if (--b.left > 0) go('aim'); else go('tired'); }
    } else if (b.state === 'rain') {
      retreat(dt, 6, 7);
      if (b.left > 0 && b.t >= ph(T.rainGap)) {
        b.t = 0; b.left--; const lead = b.left % 2 ? .55 : 0, s = p.mode === 'dash' ? 0 : p.speed, j = 1.1;
        S.zones.push({ id: S.id++, x: inX(p.x + p.dx * s * lead + (rnd() - .5) * j), z: inZ(p.z + p.dz * s * lead + (rnd() - .5) * j), r: T.rainR, t: 0, dur: T.rainWarn });
      } else if (b.left === 0 && !S.zones.length) go('tired');
    }
  }

  // ----- player -----
  function release() {
    const c = p.cast, a = ABILITY[c.kind]; emit('release', { kind: c.kind, x: p.x, z: p.z, dx: c.x, dz: c.z });
    if (c.kind === 'grenade') S.shots.push({ id: S.id++, kind: 'grenade', ox: p.x, oz: p.z, tx: p.x + c.x * c.d, tz: p.z + c.z * c.d, x: p.x, z: p.z, t: 0 });
    else S.shots.push({ id: S.id++, kind: c.kind, x: p.x, z: p.z, dx: c.x, dz: c.z, d: 0, hit: false });
  }
  function shot(s, dt) {
    if (s.kind === 'bullet') { // follows its target, like any League basic attack
      if (!canHit()) { emit('gone', s); return false; } const dx = b.x - s.x, dz = b.z - s.z, d = len(dx, dz) || .001, v = T.bulletSpeed * dt;
      if (d - T.bossR <= v) { emit('gone', s); hurtBoss(T.atkDmg, { x: b.x - dx / d * T.bossR, z: b.z - dz / d * T.bossR, dx: dx / d, dz: dz / d, kind: 'bullet' }); return false; } s.dx = dx / d; s.dz = dz / d; s.x += s.dx * v; s.z += s.dz * v; return true;
    }
    const a = ABILITY[s.kind];
    if (s.kind === 'grenade') { s.t += dt; const q = Math.min(1, s.t / a.fuse); s.x = s.ox + (s.tx - s.ox) * q; s.z = s.oz + (s.tz - s.oz) * q; if (q < 1) return true; emit('gone', s); emit('boom', { x: s.x, z: s.z, r: a.r }); if (canHit() && dist2(s) < a.r + T.bossR) hurtBoss(a.dmg, { x: b.x, z: b.z, dx: 0, dz: 1, kind: 'grenade' }); return false; }
    const v = Math.min(a.speed * dt, a.range - s.d), nx = s.x + s.dx * v, nz = s.z + s.dz * v, touch = canHit() && !s.hit && segDist(b.x, b.z, s.x, s.z, nx, nz) < T.bossR + a.r; s.x = nx; s.z = nz; s.d += v;
    if (touch) { s.hit = true; const pin = s.kind === 'pin'; hurtBoss(a.dmg, { x: b.x - s.dx * .6, z: b.z - s.dz * .6, dx: s.dx, dz: s.dz, kind: s.kind }); if (pin) { emit('gone', s); if (S.state === 'fight') { b.line = b.mark = null; S.zones = []; go('pinned'); emit('pinned', { dx: s.dx, dz: s.dz }); } return false; } }
    if (s.d >= a.range - 1e-6) { emit('gone', s); return false; } return true;
  }
  const dist2 = s => len(b.x - s.x, b.z - s.z);
  function player(dt) {
    p.safe = Math.max(0, p.safe - dt); p.atkCd = Math.max(0, p.atkCd - dt); for (const k in p.cd) p.cd[k] = Math.max(0, p.cd[k] - dt);
    if (p.buf) { p.buf.t -= dt; if (p.buf.t < 0) p.buf = null; else if (p.cd[p.buf.k] === 0 && (p.mode === 'free' || p.mode === 'attack')) S.cast(p.buf.k, p.buf.x, p.buf.z); }
    p.t += dt;
    if (p.mode === 'dash') { const a = ABILITY.dash; p.x = inX(p.x + p.dash.x * a.dist / a.time * dt); p.z = inZ(p.z + p.dash.z * a.dist / a.time * dt); if (p.t >= a.time) { p.mode = 'free'; p.speed = T.speed; p.dx = p.dash.x; p.dz = p.dash.z; } }
    else if (p.mode === 'wind') { if (p.t >= ABILITY[p.cast.kind].wind) { p.mode = 'rec'; p.t = 0; release(); } }
    else if (p.mode === 'rec') { if (p.t >= ABILITY[p.cast.kind].rec) p.mode = 'free'; }
    else if (p.mode === 'attack') { if (p.t >= T.atkWind) { p.mode = 'free'; const d = dist() || 1; S.shots.push({ id: S.id++, kind: 'bullet', x: p.x, z: p.z, dx: (b.x - p.x) / d, dz: (b.z - p.z) / d }); emit('release', { kind: 'bullet', x: p.x, z: p.z, dx: (b.x - p.x) / d, dz: (b.z - p.z) / d }); } }
    if (p.mode === 'free') {
      if (p.amove && canHit() && dist() <= T.atkRange) { p.target = true; p.amove = false; p.dest = null; }
      if (p.target && canHit()) { if (dist() > T.atkRange) p.dest = { x: b.x, z: b.z }; else { p.dest = null; p.speed = 0; if (p.atkCd === 0) { p.mode = 'attack'; p.t = 0; p.atkCd = T.atkEvery; } } } else if (p.target) p.dest = null;
      walk(dt);
    }
    if (['stuck', 'pinned', 'tired'].includes(b.state) && p.mode !== 'dash') { const d = dist(), m = .6 + R; if (d < m) { const ux = d > .01 ? (p.x - b.x) / d : 0, uz = d > .01 ? (p.z - b.z) / d : b.z > 0 ? -1 : 1; p.x = inX(b.x + ux * m); p.z = inZ(b.z + uz * m); } }
    const f = p.mode === 'dash' ? p.dash : p.mode === 'wind' || p.mode === 'rec' ? p.cast : p.target ? { x: b.x - p.x, z: b.z - p.z } : p.dest ? { x: p.dx, z: p.dz } : null; if (f) p.yaw += wrap(Math.atan2(f.x, f.z) - p.yaw) * (1 - Math.exp(-dt * 34));
  }
  function walk(dt) {
    if (!p.dest) { p.speed = 0; return; } let ex = p.dest.x - p.x, ez = p.dest.z - p.z; const d = len(ex, ez); if (d < .01) { p.dest = null; p.speed = 0; return; } ex /= d; ez /= d;
    p.speed = Math.max(0, p.speed * (p.dx * ex + p.dz * ez)); p.dx = ex; p.dz = ez; p.speed = Math.min(T.speed, p.speed + T.speed / T.accel * dt, Math.max(.35, Math.sqrt(2 * T.speed / T.decel * d))); const s = Math.min(p.speed * dt, d); p.x += ex * s; p.z += ez * s;
  }
  // Shock rings have three safe gaps, so they can be walked through without a dash.
  S.ringSafe = (r, x, z) => { const a = Math.atan2(x - r.x, z - r.z) - r.gap, k = 2 * Math.PI / 3; return Math.abs(((a % k) + k) % k - k / 2) < .4; };
  function tick(dt) {
    S.time += dt; if (S.state === 'steal' || S.state === 'won') { b.t += dt; return; } if (S.state === 'dead') return; S.fightTime += dt;
    player(dt); S.shots = S.shots.filter(s => S.state === 'fight' && shot(s, dt)); if (S.state !== 'fight') return; boss(dt); if (S.state !== 'fight') return;
    S.zones = S.zones.filter(z => { z.t += dt; if (z.t < z.dur) return true; emit('shard', z); if (len(p.x - z.x, p.z - z.z) < z.r + R * .4) hurtPlayer(1, 'rain'); return false; });
    S.rings = S.rings.filter(r => { r.r += T.ringSpeed * dt; const d = len(p.x - r.x, p.z - r.z); if (!r.done && Math.abs(d - r.r) < .3) { if (!S.ringSafe(r, p.x, p.z) && hurtPlayer(1, 'ring')) r.done = true; } return r.r < 26; });
  }
  S.update = dt => { dt = Math.min(dt, .1); const n = Math.max(1, Math.ceil(dt / STEP - 1e-6)); for (let i = 0; i < n; i++) tick(dt / n); };
  S.drain = () => S.events.splice(0);
  return S;
}
