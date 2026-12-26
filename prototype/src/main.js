import * as THREE from 'three';
import { createSim, DEFAULTS, ARENA } from './sim.js';
const $ = s => document.querySelector(s), stage = $('#stage'), panel = $('#panel');
const clamp = THREE.MathUtils.clamp, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), easeOut = t => 1 - (1 - t) ** 3;

// ---------- settings ----------
const KEY = 'combat-test-1', P = { ...DEFAULTS };
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k in P) if (typeof s[k] === 'number') P[k] = s[k]; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {} };
const GROUPS = {
  Movement: [['speed', 'Speed', 1, 14, .1, 'u/s'], ['accelMs', 'Speed-up time', 0, 300, 5, 'ms'], ['decelMs', 'Slow-down time', 0, 300, 5, 'ms'], ['turnMs', 'Turn time', 20, 400, 5, 'ms']],
  Cast: [['windupMs', 'Windup', 0, 500, 5, 'ms'], ['recoveryMs', 'Recovery', 0, 400, 5, 'ms'], ['cooldown', 'Cooldown', .1, 3, .05, 's'], ['bufferMs', 'Early-press memory', 0, 300, 10, 'ms']],
  Projectile: [['projSpeed', 'Speed', 4, 60, .5, 'u/s'], ['range', 'Range', 3, 24, .5, 'u'], ['projWidth', 'Width', .1, 2, .05, 'u']],
  Melee: [['atkDamage', 'Damage', 10, 500, 10, ''], ['atkWindupMs', 'Swing time before hit', 20, 600, 10, 'ms'], ['atkFollowMs', 'Follow-through', 0, 500, 10, 'ms'], ['atkInterval', 'Time between attacks', .2, 3, .05, 's'], ['atkReach', 'Reach', .1, 3, .05, 'u'], ['acquire', 'Attack-move search', 1, 12, .5, 'u']],
  Vision: [['vision', 'Sight radius', 2, 30, .5, 'u'], ['revealMs', 'Reveal after a hit', 0, 4000, 100, 'ms']],
  Impact: [['damage', 'Shot damage', 10, 500, 10, ''], ['flashMs', 'Flash time', 0, 300, 10, 'ms'], ['flinch', 'Flinch', 0, 1, .02, ''], ['burst', 'Burst size', 0, 3, .1, '\u00d7'], ['lagDelayMs', 'Health trail delay', 0, 800, 20, 'ms']],
};
const sync = [];
for (const [g, rows] of Object.entries(GROUPS)) {
  const h = document.createElement('h2'); h.textContent = g; panel.append(h);
  for (const [k, name, min, max, step, unit] of rows) {
    const l = document.createElement('label'), o = document.createElement('output'), i = document.createElement('input');
    Object.assign(i, { type: 'range', min, max, step }); l.append(name, o, i); panel.append(l);
    const show = () => { i.value = P[k]; o.textContent = `${+P[k].toFixed(2)} ${unit}`; }; show(); sync.push(show);
    i.oninput = () => { P[k] = +i.value; show(); save(); }; i.onchange = () => i.blur();
  }
}
const btns = document.createElement('div'); btns.id = 'btns'; panel.append(btns);
const button = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { f(b); b.blur(); }; btns.append(b); };
button('Reset values', () => { Object.assign(P, DEFAULTS); sync.forEach(f => f()); save(); });
button('Copy values', async b => { try { await navigator.clipboard.writeText(JSON.stringify(P, null, 2)); b.textContent = 'Copied'; } catch { b.textContent = 'Copy failed'; } setTimeout(() => b.textContent = 'Copy values', 1200); });
$('#toggle').onclick = e => { e.target.textContent = document.body.classList.toggle('closed') ? 'Show settings' : 'Hide settings'; e.target.blur(); resize(); };

// ---------- scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; stage.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color("#14181b");
const cam = new THREE.PerspectiveCamera(16, 1, 1, 300), PITCH = 53 * Math.PI / 180;
scene.add(new THREE.HemisphereLight('#dfe8ee', '#4d4a42', 1.7));
const sun = new THREE.DirectionalLight('#fff0d6', 2.4); sun.position.set(-7, 18, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 13, bottom: -13, near: 1, far: 45 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; scene.add(sun);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
const add = (parent, geo, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = cast; parent.add(o); return o; };
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
add(scene, new THREE.BoxGeometry(ARENA.w, .4, ARENA.d), mat('#59645f'), 0, -.2, 0).castShadow = false;
{ const minor = [], major = [], w = ARENA.w / 2, d = ARENA.d / 2;
  for (let x = -w; x <= w; x++) (x % 5 ? minor : major).push(x, 0, -d, x, 0, d);
  for (let z = Math.ceil(-d); z <= d; z++) (z % 5 ? minor : major).push(-w, 0, z, w, 0, z);
  for (const [a, o] of [[minor, .1], [major, .26]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#e4eee5', transparent: true, opacity: o })); l.position.y = .006; l.renderOrder = -2; scene.add(l); } }
// Fog: darkens the ground outside the sight circle. Sits over the grid, under rings and markers.
const fog = new THREE.Mesh(new THREE.PlaneGeometry(ARENA.w, ARENA.d).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { eye: { value: new THREE.Vector2() }, R: { value: 9 } },
  vertexShader: 'varying vec2 g; void main(){ g = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying vec2 g; uniform vec2 eye; uniform float R; void main(){ gl_FragColor = vec4(.05, .08, .12, .5 * smoothstep(R - .7, R + .7, distance(g, eye))); }',
})); fog.position.y = .011; fog.renderOrder = -1; scene.add(fog);
const flat = (geo, color, opacity, y, additive) => { geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })); m.position.y = y; scene.add(m); return m; };

// Player: hooded slinger with one oversized casting glove, so facing reads from above. Forward is +z.
const hero = grp(scene), lean = grp(hero), cloth = mat('#2f7f86'), dark = mat('#263540'), skin = mat('#e8c9a0'), glow = mat('#ffd68a', { emissive: '#ffad3b', emissiveIntensity: .7 });
const legs = [-1, 1].map(s => { const g = grp(lean, s * .17, .62); add(g, new THREE.BoxGeometry(.2, .55, .22), dark, 0, -.27, 0); add(g, new THREE.BoxGeometry(.22, .13, .38), dark, 0, -.55, .08); return g; });
const torso = grp(lean, 0, .6);
add(torso, new THREE.CylinderGeometry(.25, .4, .72, 10), cloth, 0, .33, 0); add(torso, new THREE.BoxGeometry(.75, .16, .36), dark, 0, .66, 0);
const head = grp(torso, 0, .95); add(head, new THREE.SphereGeometry(.27, 16, 12), cloth); add(head, new THREE.SphereGeometry(.2, 14, 10), skin, 0, -.02, .13); add(head, new THREE.BoxGeometry(.3, .07, .1), dark, 0, .03, .28);
const hood = add(head, new THREE.ConeGeometry(.2, .5, 10), cloth, 0, .08, -.28); hood.rotation.x = -1.9;
const arm = (s, big) => { const g = grp(torso, s * .42, .62); add(g, new THREE.CylinderGeometry(.08, .09, .42, 8), dark, 0, -.2, 0); add(g, new THREE.SphereGeometry(big ? .2 : .11, 14, 10), big ? glow : skin, 0, -.46, 0); return g; };
const armL = arm(1, false), armR = arm(-1, true);
// Blade in the free hand: points forward at rest, straight out along the arm in a swing.
const blade = grp(armL, 0, -.46); add(blade, new THREE.BoxGeometry(.05, .13, .7), mat('#dfe9ea', { roughness: .35, emissive: '#8fb8bd', emissiveIntensity: .25 }), 0, 0, .45); add(blade, new THREE.BoxGeometry(.24, .1, .07), dark, 0, 0, .1);
const heroRing = flat(new THREE.RingGeometry(.47, .54, 40), '#7fe0dc', .6, .012);
const pointer = flat(new THREE.CircleGeometry(.17, 3, Math.PI / 2), '#7fe0dc', .75, .013);

lean.scale.setScalar(1.35);
// Dummy: straw barrel on a post. Its ring is the exact area a shot can touch.
const target = grp(scene), tilt = grp(target), straw = mat('#c69a55'), wood = mat('#6d4a34'), red = mat('#b84b3a'), dummyMats = [straw, wood, red];
add(target, new THREE.CylinderGeometry(.5, .6, .14, 20), wood, 0, .07, 0);
add(tilt, new THREE.CylinderGeometry(.1, .1, .8, 8), wood, 0, .4, 0); add(tilt, new THREE.CylinderGeometry(.44, .36, .95, 14), straw, 0, 1.05, 0);
for (const y of [.8, 1.3]) add(tilt, new THREE.CylinderGeometry(.45, .44, .09, 14), red, 0, y, 0);
const bar = add(tilt, new THREE.CylinderGeometry(.09, .09, 1.7, 8), wood, 0, 1.36, 0); bar.rotation.x = Math.PI / 2;
add(tilt, new THREE.SphereGeometry(.29, 16, 12), straw, 0, 1.82, 0); add(tilt, new THREE.CylinderGeometry(.16, .16, .06, 14), red, -.27, 1.82, 0).rotation.z = Math.PI / 2;
tilt.scale.setScalar(1.25);
const dummyRing = flat(new THREE.RingGeometry(.55, .6, 40), '#f0a08c', .7, .012);

const marker = grp(scene); marker.visible = false; const mk = flat(new THREE.RingGeometry(.3, .4, 32), '#9ff0b4', 1, .025), mkDot = flat(new THREE.CircleGeometry(.1, 20), '#9ff0b4', 1, .025); let markT = 9;

// ---------- effects ----------
const fx = [], SHOT_Y = .55;
const addFx = (obj, life, f) => { scene.add(obj); fx.push({ obj, life, t: 0, f }); f(0, 0); };
const free = o => o.traverse(c => { c.geometry?.dispose(); c.material?.dispose?.(); });
const basic = (color, additive) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
const shots = new Map();
function trailGeo() { // unit width, tail at z=-1, bright at z=0
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, 0, 0, -1], 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute([1, .72, .25, .85, 1, .72, .25, .85, 1, .35, .1, 0], 4)); return g; }
function makeShot(id, dx, dz) {
  const g = new THREE.Group(); g.rotation.y = Math.atan2(dx, dz);
  const tm = basic('#ffffff', true); tm.vertexColors = true; const trail = new THREE.Mesh(trailGeo(), tm);
  const body = new THREE.Mesh(new THREE.SphereGeometry(.5, 18, 12), basic('#ffb03c')); body.scale.y = .5;
  // bright front half marks the leading edge
  const edge = new THREE.Mesh(new THREE.SphereGeometry(.505, 18, 12, 0, Math.PI), basic('#fffbe8')); edge.scale.y = .55;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(.5, 24).rotateX(-Math.PI / 2), basic('#ffbe55', true)); ground.material.opacity = .4; ground.position.y = .02 - SHOT_Y;
  trail.renderOrder = 1; body.renderOrder = 2; edge.renderOrder = 3;
  g.add(trail, body, edge, ground); scene.add(g); shots.set(id, { g, trail, parts: [body, edge, ground], w: P.projWidth });
}
function dropShot(id) { const s = shots.get(id); if (s) { scene.remove(s.g); free(s.g); shots.delete(id); } }
function impact(e) {
  const k = P.burst; if (k <= 0) return;
  const star = new THREE.Mesh(new THREE.CircleGeometry(.5, 20), basic('#fff6d8')); star.position.set(e.x, SHOT_Y + .3, e.z); star.quaternion.copy(cam.quaternion);
  addFx(star, .1, t => { star.scale.setScalar(k * (.9 + t * .7)); star.material.opacity = 1 - t * t; });
  const ring = new THREE.Mesh(new THREE.RingGeometry(.42, .5, 36).rotateX(-Math.PI / 2), basic('#ffca70')); ring.position.set(e.x, .05, e.z);
  addFx(ring, .24, t => { ring.scale.setScalar(k * (.6 + easeOut(t) * 2)); ring.material.opacity = 1 - t; });
  for (let i = 0; i < 11; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, .28), basic(i % 3 ? '#ffb347' : '#fff3cf')), a = Math.atan2(-e.dx, -e.dz) + (Math.random() - .5) * 2.6, v = (3 + Math.random() * 5) * k, up = 1.5 + Math.random() * 3;
    s.rotation.y = a; addFx(s, .2 + Math.random() * .12, (t, T) => { const q = v * T * (1 - t * .45); s.position.set(e.x + Math.sin(a) * q, SHOT_Y + up * T - 9 * T * T, e.z + Math.cos(a) * q); s.scale.setScalar(Math.max(.01, 1 - t)); });
  }
}
function fizzle(e) { // a miss just thins out: no burst, no flash
  const m = new THREE.Mesh(new THREE.CircleGeometry(.5, 24).rotateX(-Math.PI / 2), basic('#b98a4a')); m.position.set(e.x, SHOT_Y, e.z); const w = P.projWidth;
  addFx(m, .16, t => { m.scale.setScalar(w * (1 - t * .7)); m.material.opacity = .5 * (1 - t); m.position.x = e.x + e.dx * t * .25; m.position.z = e.z + e.dz * t * .25; });
}
function slash(e) { // the cut's path, swept from the blade side across the front
  const g = new THREE.Group(), m = basic('#e9fbff'); g.position.set(e.x, .95, e.z); g.rotation.y = Math.atan2(e.dx, e.dz);
  const arc = new THREE.Mesh(new THREE.RingGeometry(.95, 1.65, 28, 1, -Math.PI / 2 - 1, 2).rotateX(-Math.PI / 2), m); g.add(arc);
  addFx(g, .15, t => { arc.rotation.y = .5 - easeOut(t) * .9; m.opacity = .75 * (1 - t); });
}
const v3 = new THREE.Vector3(), toScreen = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x * .5 + .5) * W, (.5 - v3.y * .5) * H]; };
const nums = [];
function damageNumber(n) { const el = document.createElement('div'); el.className = 'num'; el.textContent = n; stage.append(el); nums.push({ el, t: 0, off: (Math.random() - .5) * 26 }); }

// ---------- input: commands go straight to the rules, effective on the very next update ----------
const sim = createSim(P), ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2(), cur = { x: innerWidth / 2, y: innerHeight / 2 };
let W = 1, H = 1, denyT = 0;
function cursor() { const r = renderer.domElement.getBoundingClientRect(); ndc.set((cur.x - r.left) / r.width * 2 - 1, 1 - (cur.y - r.top) / r.height * 2); ray.setFromCamera(ndc, cam); const o = new THREE.Vector3(); return ray.ray.intersectPlane(ground, o) || new THREE.Vector3(sim.player.x, 0, sim.player.z); }
const onFoe = () => { cursor(); return sim.visible() && ray.intersectObject(target, true).length > 0; };
addEventListener('pointermove', e => { cur.x = e.clientX; cur.y = e.clientY; });
stage.addEventListener('pointerdown', e => { cur.x = e.clientX; cur.y = e.clientY; if (e.target.closest('button')) return; 
  const c = cursor(), right = e.button === 2 || (e.button === 0 && e.ctrlKey);
  if (right) onFoe() ? sim.attack() : sim.moveTo(c.x, c.z); });
stage.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (!e.metaKey && !e.ctrlKey && !e.repeat) { if (e.code === 'KeyS') sim.stop(); if (e.code === 'KeyA') { const c = cursor(); onFoe() ? sim.attack() : sim.attackMove(c.x, c.z); } }
  if (e.code === 'KeyQ' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); if (!e.repeat) { const c = cursor(); sim.cast(c.x, c.z); } } });

function resize() {
  W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return; renderer.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix();
  // Fixed angle; slide back until the whole floor fits, then never move again.
  let lo = 20, hi = 200, cz = 0; const pts = []; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0, 2.2]) pts.push([x * ARENA.w / 2, y, z * ARENA.d / 2]);
  for (let i = 0; i < 40; i++) {
    const D = (lo + hi) / 2; cam.position.set(0, Math.sin(PITCH) * D, cz + Math.cos(PITCH) * D); cam.lookAt(0, 0, cz); cam.updateMatrixWorld();
    let mx = 0, up = -9, dn = 9; for (const q of pts) { v3.set(...q).project(cam); mx = Math.max(mx, Math.abs(v3.x)); up = Math.max(up, v3.y); dn = Math.min(dn, v3.y); }
    if (mx <= .97 && up <= .9 && dn >= -.84) hi = D; else lo = D;
  }
}
addEventListener('resize', resize); resize();

// ---------- drawing ----------
const A = { run: 0, phase: 0, roll: 0, pitch: 0, lastYaw: sim.player.yaw, px: sim.player.x, pz: sim.player.z, kick: 9, cut: 9, sw: 0, raise: 0, tgt: 9 };
const T = { tx: 0, tz: 0, vx: 0, vz: 0, flash: 0, fall: 0, fx: 1, fz: 0 }, bars = { lag: 1, wait: 0 };
function frame(dt) {
  sim.update(dt); const p = sim.player, d = sim.dummy;
  for (const e of sim.drain()) {
    if (e.type === 'move') { markT = 0; for (const o of [mk, mkDot]) o.material.color.set(e.attack ? '#ff7a5e' : '#9ff0b4'); mk.position.x = mkDot.position.x = e.x; mk.position.z = mkDot.position.z = e.z; }
    else if (e.type === 'target') A.tgt = 0;
    else if (e.type === 'stop') markT = 9;
    else if (e.type === 'strike') { A.cut = 0; slash(e); }
    else if (e.type === 'release') { A.kick = 0; makeShot(e.id, e.dx, e.dz); }
    else if (e.type === 'hit') { dropShot(e.id); impact(e); damageNumber(e.damage); T.flash = P.flashMs / 1000; T.vx += e.dx * P.flinch * 26; T.vz += e.dz * P.flinch * 26; bars.wait = P.lagDelayMs / 1000; }
    else if (e.type === 'expire') { dropShot(e.id); fizzle(e); }
    else if (e.type === 'down') { T.fx = e.dx; T.fz = e.dz; }
    else if (e.type === 'reset') { bars.lag = 1; T.tx = T.tz = T.vx = T.vz = 0; }
    else if (e.type === 'denied') denyT = .15;
  }
  // hero: legs advance by distance really travelled, so feet match the floor
  const moved = Math.hypot(p.x - A.px, p.z - A.pz); A.px = p.x; A.pz = p.z;
  A.run = damp(A.run, clamp(p.speed / P.speed, 0, 1), 22, dt); A.phase = p.speed > 0 ? A.phase + moved * 2.5 : A.phase;
  let dy = p.yaw - A.lastYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); A.lastYaw = p.yaw;
  A.roll = damp(A.roll, p.mode === 'free' ? clamp(-dy / Math.max(dt, .004) * .028, -.38, .38) : 0, 16, dt); A.pitch = damp(A.pitch, A.run * .2, 14, dt); A.kick += dt;
  const now = sim.time, sw = Math.sin(A.phase) * A.run, idle = (1 - A.run) * Math.sin(now * 2.6);
  const wind = p.mode === 'windup' ? easeOut(clamp(p.t / Math.max(P.windupMs / 1000, .001), 0, 1)) : 0;
  const snap = A.kick < .3 ? (A.kick < .07 ? 1 : 1 - (A.kick - .07) / .23) : 0;
  // melee: draw the blade back, whip it through so it crosses the front exactly when damage lands, then settle
  A.cut += dt; let drive = null;
  if (p.mode === 'swing') { const u = clamp(p.t / Math.max(P.atkWindupMs / 1000, .001), 0, 1); drive = u < .65 ? 1.25 * easeOut(u / .65) : 1.25 * (1 - ((u - .65) / .35) ** 2); }
  else if (A.cut < .12 && p.mode !== 'windup') drive = -1.05 * easeOut(clamp(A.cut / .07, 0, 1));
  A.sw = drive === null ? damp(A.sw, 0, 16, dt) : drive; A.raise = drive === null ? damp(A.raise, 0, 14, dt) : damp(A.raise, 1, 45, dt);
  const lunge = A.cut < .2 ? 1 - A.cut / .2 : 0;
  hero.position.set(p.x, 0, p.z); hero.rotation.y = p.yaw; lean.rotation.set(A.pitch - wind * .22 + snap * .32, 0, A.roll);
  lean.position.set(0, Math.abs(Math.cos(A.phase)) * .07 * A.run - wind * .07, snap * .12 - wind * .08 + lunge * .16);
  legs[0].rotation.x = sw * .85 + wind * .35 - snap * .45; legs[1].rotation.x = -sw * .85 - wind * .3 + snap * .4;
  torso.rotation.y = -wind * .75 + snap * .5 + sw * .14 * (1 - A.raise) + A.sw; torso.scale.y = 1 + idle * .015; head.rotation.y = -torso.rotation.y * .8;
  armL.rotation.set((-sw * .8 - wind * .9 + snap * .7) * (1 - A.raise) - 1.45 * A.raise, 0, .18 * (1 - A.raise)); blade.rotation.x = A.raise * 1.5; armR.rotation.set(sw * .8 + wind * 1.5 - snap * 1.65, 0, -.18 - wind * .5);
  glow.emissiveIntensity = .7 + wind * 2.6 + snap * 1.5; armR.scale.setScalar(1 + wind * .15 + snap * .2);
  heroRing.position.set(p.x, .012, p.z); pointer.position.set(p.x + Math.sin(p.yaw) * .68, .013, p.z + Math.cos(p.yaw) * .68); pointer.rotation.y = p.yaw + Math.PI;
  // shots
  for (const s of sim.shots) { const v = shots.get(s.id); if (!v) continue; const w = s.r * 2; v.g.position.set(s.x, SHOT_Y, s.z); for (const o of v.parts) { o.scale.x = o.scale.z = w; } v.parts[0].scale.y = v.parts[1].scale.y = Math.min(w, 1) * .6; v.trail.scale.set(w * .9, 1, Math.min(2.1, s.dist)); }
  markT += dt; const m = clamp(markT / .38, 0, 1); mk.visible = mkDot.visible = m < 1; mk.scale.setScalar(1.25 - easeOut(m) * .85); mk.material.opacity = mkDot.material.opacity = 1 - m * m;
  fog.material.uniforms.eye.value.set(p.x, p.z); fog.material.uniforms.R.value = P.vision;
  const seen = sim.visible(); target.visible = dummyRing.visible = seen; $('#hp').style.visibility = seen ? '' : 'hidden';
  // dummy: damped spring flinch, or a full topple when down
  for (let i = 0, h = dt / 4; i < 4; i++) { T.vx += (-420 * T.tx - 24 * T.vx) * h; T.vz += (-420 * T.tz - 24 * T.vz) * h; T.tx += T.vx * h; T.tz += T.vz * h; }
  const down = d.down > 0 ? (() => { const t = 1 - d.down; return t < .3 ? (t / .3) ** 2 : t < .42 ? 1 - Math.sin((t - .3) / .12 * Math.PI) * .1 : t > .82 ? 1 - easeOut((t - .82) / .18) : 1; })() : 0;
  target.position.set(d.x, 0, d.z); const ang = down * 1.42, lx = T.tx + T.fx * ang, lz = T.tz + T.fz * ang, la = Math.hypot(lx, lz);
  if (la > 1e-5) tilt.quaternion.setFromAxisAngle(v3.set(lz / la, 0, -lx / la), Math.min(la, 1.5)); else tilt.quaternion.identity();
  tilt.position.y = down * .22; dummyRing.position.set(d.x, .012, d.z); A.tgt += dt; const hover = !d.down && onFoe(), hot = hover || p.target; stage.classList.toggle('foe', hover);
  dummyRing.material.color.set(hot ? '#ff5a3c' : '#f0a08c'); dummyRing.material.opacity = d.down ? .2 : hot ? 1 : .6; dummyRing.scale.setScalar((hot ? 1.12 : 1) + Math.max(0, 1 - A.tgt / .2) * .35);
  T.flash = Math.max(0, T.flash - dt); const f = T.flash > 0 ? 1 : 0; for (const q of dummyMats) { q.emissive.set('#fff1d6'); q.emissiveIntensity = f * .95; }
  for (let i = fx.length; i--;) { const e = fx[i]; e.t += dt; if (e.t >= e.life) { scene.remove(e.obj); free(e.obj); fx.splice(i, 1); } else e.f(e.t / e.life, e.t); }
  // health bar and numbers
  const hp = d.hp / d.maxHp; bars.wait -= dt; if (bars.lag < hp) bars.lag = hp; else if (bars.wait <= 0) bars.lag = Math.max(hp, bars.lag - Math.max(.25, (bars.lag - hp) * 7) * dt);
  const [sx, sy] = toScreen(d.x, 3.2, d.z); $('#hp').style.transform = `translate(${sx - 62}px,${sy - 7}px)`; $('#main').style.transform = `scaleX(${hp})`; $('#lag').style.transform = `scaleX(${bars.lag})`; $('#hpt').textContent = `${d.hp} / ${d.maxHp}`;
  for (let i = nums.length; i--;) { const n = nums[i]; n.t += dt / .65; if (n.t >= 1) { n.el.remove(); nums.splice(i, 1); continue; } const s = n.t < .15 ? 1.45 - n.t * 3 : 1; n.el.style.transform = `translate(${sx - 22 + n.off}px,${sy - 58 - easeOut(n.t) * 34}px) scale(${s})`; n.el.style.opacity = n.t > .6 ? (1 - n.t) / .4 : 1; }
  denyT -= dt; $('#q').className = denyT > 0 ? 'deny' : ''; $('#q i').style.transform = `scaleY(${clamp(p.cd / P.cooldown, 0, 1)})`;
  renderer.render(scene, cam);
}
let last = performance.now(); const loop = t => { const dt = clamp((t - last) / 1000, 0, .1); last = t; if (!window.__combat.paused) frame(dt); requestAnimationFrame(loop); };
window.__combat = { sim, P, frame, toScreen, paused: false }; requestAnimationFrame(loop);
