// Game rules only: no graphics. Units are metres-ish "units" and seconds.
export const DEFAULTS = {
  speed: 6, accelMs: 65, decelMs: 80, turnMs: 90,
  windupMs: 120, recoveryMs: 60, cooldown: 0.65, range: 14, projSpeed: 20, projWidth: 0.6, bufferMs: 120,
  atkWindupMs: 170, atkFollowMs: 130, atkInterval: 0.8, atkReach: 0.6, atkDamage: 60, acquire: 5,
  vision: 9, revealMs: 1000,
  damage: 100, flashMs: 90, flinch: 0.32, burst: 1, lagDelayMs: 220,
};
export const ARENA = { w: 24, d: 15 };
const MAX_HP = 1000, PLAYER_R = 0.45, MUZZLE = 0.75, STEP = 1 / 240;
const len = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Earliest point (0..1) where a circle of radius r moving a->b touches point c, or null.
export function sweep(ax, az, bx, bz, cx, cz, r) {
  const dx = bx - ax, dz = bz - az, fx = ax - cx, fz = az - cz;
  const c = fx * fx + fz * fz - r * r; if (c <= 0) return 0;
  const a = dx * dx + dz * dz; if (a === 0) return null;
  const b = fx * dx + fz * dz, disc = b * b - a * c; if (disc < 0) return null;
  const t = (-b - Math.sqrt(disc)) / a; return t >= 0 && t <= 1 ? t : null;
}

export function createSim(P) {
  const S = {
    P, time: 0, events: [], shots: [], nextId: 1,
    player: { x: -9, z: 2, speed: 0, dx: 1, dz: 0, yaw: Math.PI / 2, dest: null, mode: 'free', t: 0, cd: 0, aim: null, buffered: null, target: false, amove: null, atkCd: 0 },
    dummy: { x: 7, z: -1, r: 0.6, hp: MAX_HP, maxHp: MAX_HP, down: 0, reveal: 0 },
  };
  const p = S.player, d = S.dummy, emit = (type, o = {}) => S.events.push({ type, ...o });
  const hitR = () => d.r + P.projWidth / 2;

  // Leaving a swing before it lands cancels it and gives the attack back; after it lands you are free to go.
  const breakSwing = () => { if (p.mode === 'swing') { p.atkCd = 0; emit('cancel'); } if (p.mode === 'swing' || p.mode === 'follow') { p.mode = 'free'; p.t = 0; } };
  const gap = () => len(d.x - p.x, d.z - p.z) - d.r - PLAYER_R;

  // Seen if any part of it is inside your sight circle, or if you just hit it.
  S.visible = () => d.reveal > 0 || len(d.x - p.x, d.z - p.z) - d.r <= P.vision;
  const near = () => d.hp > 0 && S.visible() && gap() <= P.acquire;

  // Right-click on the enemy: walk into reach, then keep swinging until told otherwise.
  S.attack = () => { if (d.hp <= 0) return S.moveTo(d.x, d.z); if (!p.target) p.dest = null; p.target = true; p.amove = null; emit('target'); };
  // Attack-move: head for the point, but take on an enemy as soon as one is near.
  // With several enemies this is where the one closest to (x, z) would be chosen.
  S.attackMove = (x, z) => {
    if (near()) { if (!p.target) p.dest = null; p.target = true; p.amove = place(x, z); emit('move', { ...p.amove, attack: true }); emit('target'); return; }
    S.moveTo(x, z, true); p.amove = { ...p.dest };
  };
  S.moveTo = (x, z, attack = false) => {
    breakSwing(); p.target = false; p.amove = null; p.dest = place(x, z); emit('move', { ...p.dest, attack });
  };
  // Drop every order and stand still. A shot already being cast still goes off.
  S.stop = () => { breakSwing(); p.target = false; p.amove = null; p.dest = null; p.buffered = null; p.speed = 0; emit('stop'); };
  function place(x, z) {
    x = clamp(x, -ARENA.w / 2 + PLAYER_R, ARENA.w / 2 - PLAYER_R); z = clamp(z, -ARENA.d / 2 + PLAYER_R, ARENA.d / 2 - PLAYER_R);
    // A click on the dummy means "walk up to it".
    const R = d.r + PLAYER_R + 0.02, ox = x - d.x, oz = z - d.z;
    if (len(ox, oz) < R) { let qx = p.x - d.x, qz = p.z - d.z; const q = len(qx, qz) || 1; x = d.x + qx / q * R; z = d.z + qz / q * R; }
    return { x, z };
  }
  // Cast at a ground point. Direction is locked here, at input.
  S.cast = (x, z) => {
    const busy = p.mode === 'windup' || p.mode === 'recovery';
    if (busy || p.cd > 0) {
      const wait = Math.max(p.cd, p.mode === 'windup' ? (P.windupMs + P.recoveryMs) / 1000 - p.t : p.mode === 'recovery' ? P.recoveryMs / 1000 - p.t : 0);
      if (wait <= P.bufferMs / 1000) { p.buffered = { x, z }; return true; }
      emit('denied'); return false;
    }
    breakSwing();
    let ax = x - p.x, az = z - p.z; const l = len(ax, az);
    if (l < 0.05) { ax = Math.sin(p.yaw); az = Math.cos(p.yaw); } else { ax /= l; az /= l; }
    p.aim = { x: ax, z: az }; p.mode = 'windup'; p.t = 0; p.cd = P.cooldown; p.speed = 0; p.buffered = null;
    emit('cast', { ...p.aim }); return true;
  };

  function hurt(damage, o) {
    d.hp = Math.max(0, d.hp - damage); d.reveal = P.revealMs / 1000; emit('hit', { ...o, damage, hp: d.hp });
    if (d.hp === 0) { d.down = 1; p.target = false; if (p.amove) p.dest = { ...p.amove }; emit('down', { dx: o.dx, dz: o.dz }); }
  }
  // Close in on the target and start a swing whenever one is ready.
  function fight() {
    if (p.amove && !p.target) { if (!p.dest) p.amove = null; else if (near()) { p.target = true; emit('target'); } }
    if (!p.target) return;
    const l = len(d.x - p.x, d.z - p.z) || 1, ux = (d.x - p.x) / l, uz = (d.z - p.z) / l;
    if (gap() > P.atkReach) { const R = d.r + PLAYER_R + P.atkReach * 0.8; p.dest = { x: d.x - ux * R, z: d.z - uz * R }; return; }
    p.dest = null; p.speed = 0; p.aim = { x: ux, z: uz };
    if (p.atkCd === 0) { p.mode = 'swing'; p.t = 0; p.atkCd = P.atkInterval; emit('swing', { ...p.aim }); }
  }
  function strike() {
    const { x, z } = p.aim; emit('strike', { x: p.x, z: p.z, dx: x, dz: z });
    if (d.hp > 0) hurt(P.atkDamage, { x: d.x - x * d.r, z: d.z - z * d.r, dx: x, dz: z, melee: true });
  }
  function release() {
    const s = { id: S.nextId++, ox: p.x, oz: p.z, x: p.x, z: p.z, dx: p.aim.x, dz: p.aim.z, dist: 0, range: P.range, r: P.projWidth / 2 };
    emit('release', { id: s.id, x: s.x, z: s.z, dx: s.dx, dz: s.dz });
    // Sweep out to the hand so a point-blank shot cannot start past the dummy.
    if (advance(s, Math.min(MUZZLE, s.range))) S.shots.push(s);
  }
  function advance(s, dist) {
    dist = Math.min(dist, s.range - s.dist);
    const nx = s.x + s.dx * dist, nz = s.z + s.dz * dist;
    const t = d.hp > 0 ? sweep(s.x, s.z, nx, nz, d.x, d.z, d.r + s.r) : null;
    if (t !== null) {
      s.x += (nx - s.x) * t; s.z += (nz - s.z) * t;
      const k = d.r / hitR(), cx = d.x + (s.x - d.x) * k, cz = d.z + (s.z - d.z) * k;
      hurt(P.damage, { id: s.id, x: cx, z: cz, dx: s.dx, dz: s.dz });
      return false;
    }
    s.x = nx; s.z = nz; s.dist += dist;
    if (s.dist >= s.range - 1e-6) { emit('expire', { id: s.id, x: s.x, z: s.z, dx: s.dx, dz: s.dz }); return false; }
    return true;
  }

  function move(dt) {
    if (!p.dest) { p.speed = 0; return; }
    let ex = p.dest.x - p.x, ez = p.dest.z - p.z; const dist = len(ex, ez);
    if (dist < 0.004) { p.dest = null; p.speed = 0; emit('arrive'); return; }
    ex /= dist; ez /= dist;
    // Slide around the dummy instead of walking through it.
    const tx = d.x - p.x, tz = d.z - p.z, td = len(tx, tz), R = d.r + PLAYER_R;
    if (td < R + 0.03 && td < dist + R && (ex * tx + ez * tz) / td > 0.05) {
      const side = ex * tz - ez * tx >= 0 ? 1 : -1; ex = tz / td * side; ez = -tx / td * side;
    }
    // Direction changes at once; only speed ramps. Keep the part of the old speed that still points the right way.
    p.speed = Math.max(0, p.speed * (p.dx * ex + p.dz * ez)); p.dx = ex; p.dz = ez;
    const brake = P.speed / Math.max(P.decelMs / 1000, 0.001);
    p.speed = Math.min(P.speed, p.speed + P.speed / Math.max(P.accelMs / 1000, 0.001) * dt, Math.max(0.35, Math.sqrt(2 * brake * dist)));
    const step = Math.min(p.speed * dt, dist); p.x += ex * step; p.z += ez * step;
    const ox = p.x - d.x, oz = p.z - d.z, o = len(ox, oz); if (o < R && o > 0) { p.x = d.x + ox / o * R; p.z = d.z + oz / o * R; }
  }

  function tick(dt) {
    S.time += dt; p.cd = Math.max(0, p.cd - dt); if (p.cd < 1e-9) p.cd = 0;
    p.atkCd = Math.max(0, p.atkCd - dt); if (p.atkCd < 1e-9) p.atkCd = 0;
    if (p.mode === 'windup') { p.t += dt; if (p.t >= P.windupMs / 1000 - 1e-9) { p.mode = 'recovery'; p.t = 0; release(); } }
    else if (p.mode === 'recovery') { p.t += dt; if (p.t >= P.recoveryMs / 1000 - 1e-9) { p.mode = 'free'; p.t = 0; emit('recovered'); } }
    else if (p.mode === 'swing') { p.t += dt; if (p.t >= P.atkWindupMs / 1000 - 1e-9) { p.mode = 'follow'; p.t = 0; strike(); } }
    else if (p.mode === 'follow') { p.t += dt; if (p.t >= P.atkFollowMs / 1000 - 1e-9) { p.mode = 'free'; p.t = 0; } }
    if (p.mode === 'free' && p.cd === 0 && p.buffered) S.cast(p.buffered.x, p.buffered.z);
    if (p.mode === 'free') fight();
    if (p.mode === 'free') move(dt);
    // Visual facing: movement never waits for it. Casts turn fast enough to face the shot by release.
    const casting = p.mode !== 'free' || (p.target && !p.dest), f = casting ? p.aim : p.dest ? { x: p.dx, z: p.dz } : null;
    if (f) {
      let diff = Math.atan2(f.x, f.z) - p.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      const tau = casting ? Math.min(P.turnMs, (p.mode === 'windup' || p.mode === 'recovery' ? P.windupMs : P.atkWindupMs) * 0.6) / 3000 : P.turnMs / 3000;
      p.yaw += diff * (1 - Math.exp(-dt / Math.max(tau, 0.001)));
    }
    S.shots = S.shots.filter(s => advance(s, P.projSpeed * dt));
    d.reveal = Math.max(0, d.reveal - dt);
    if (d.down > 0) { d.down -= dt; if (d.down <= 0) { d.down = 0; d.hp = d.maxHp; emit('reset'); } }
  }
  S.update = dt => { dt = Math.min(dt, 0.1); const n = Math.max(1, Math.ceil(dt / STEP - 1e-6)); for (let i = 0; i < n; i++) tick(dt / n); };
  S.drain = () => S.events.splice(0);
  return S;
}
