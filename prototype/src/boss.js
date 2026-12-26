import * as THREE from 'three';
import { createFight, ABILITY, ARENA, TUNE } from './boss-sim.js';
const $ = s => document.querySelector(s), stage = $('#stage'), clamp = THREE.MathUtils.clamp, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), out = t => 1 - (1 - t) ** 3;
const store = (() => { const K = 'black-spear-1', d = { tries: 0, wins: 0, best: 1, fast: 0, play: 0 }; try { Object.assign(d, JSON.parse(localStorage.getItem(K) || '{}')); } catch {} return { d, save() { try { localStorage.setItem(K, JSON.stringify(d)); } catch {} } }; })();

// ---------- sound: all made in code ----------
let ac, master, mute = false;
const wake = () => { if (!ac) { try { ac = new AudioContext(); master = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .5; master.connect(g); g.connect(ac.destination); } catch {} } else if (ac.state === 'suspended') ac.resume(); };
const env = (v, d, at = 0) => { const g = ac.createGain(), t = ac.currentTime + at; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); g.connect(master); return g; };
const tone = (f, f2, d, v, type = 'sine', at = 0) => { if (!ac || mute) return; const o = ac.createOscillator(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); o.connect(env(v, d, at)); o.start(t); o.stop(t + d); };
let nbuf; const noise = (d, f, v, type = 'lowpass', at = 0) => { if (!ac || mute) return; if (!nbuf) { nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nbuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), q = ac.createBiquadFilter(), t = ac.currentTime + at; s.buffer = nbuf; q.type = type; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(Math.max(60, f * .25), t + d); s.connect(q); q.connect(env(v, d, at)); s.start(t); s.stop(t + d); };
const SFX = {
  bullet: () => { noise(.09, 3800, .35); tone(190, 70, .07, .25, 'square'); }, shot: () => { noise(.2, 5200, .6); tone(320, 60, .16, .4, 'sawtooth'); }, grenade: () => noise(.12, 900, .25), boom: () => { noise(.5, 1500, .9); tone(110, 32, .45, .8); },
  dash: () => noise(.2, 2600, .4, 'bandpass'), hit: () => tone(520, 260, .05, .12, 'triangle'), big: () => { tone(880, 220, .28, .5, 'triangle'); noise(.2, 3000, .4); },
  rise: () => tone(60, 210, .45, .35, 'sawtooth'), track: () => tone(210, 330, .8, .1, 'triangle'), lock: () => { tone(740, 740, .1, .3, 'square'); tone(740, 740, .1, .3, 'square', .14); }, slam: () => { tone(95, 24, .8, 1.1); noise(.6, 900, 1.1); tone(1900, 1300, .5, .06, 'triangle'); },
  aim: () => tone(130, 420, .7, .14, 'sawtooth'), charge: () => { noise(.35, 5000, .7, 'bandpass'); tone(420, 60, .3, .4, 'sawtooth'); }, wall: () => { tone(80, 30, .35, .7); noise(.25, 700, .6); }, shard: () => { tone(260, 60, .16, .3, 'triangle'); noise(.13, 1700, .3); },
  perfect: () => { tone(1320, 1320, .5, .22); tone(1980, 1980, .6, .16, 'sine', .05); }, hurt: () => { tone(170, 45, .35, .8, 'sawtooth'); noise(.2, 800, .7); }, dead: () => { tone(150, 28, 1.4, .8, 'sawtooth'); }, crack: () => { noise(1, 4200, .9); tone(70, 22, 1.4, 1); tone(1200, 180, .9, .2, 'triangle'); },
  steal: () => { tone(60, 640, .7, .5, 'sawtooth'); tone(640, 90, .8, .6, 'sawtooth', .6); noise(.6, 3000, .8, 'lowpass', .6); }, pin: () => { noise(.35, 6000, .9); tone(700, 40, .4, .7, 'sawtooth'); }, pinned: () => { tone(120, 26, .8, 1.1); noise(.4, 1600, .9); }, won: () => [196, 294, 392, 587].forEach((f, i) => tone(f, f, 1.8, .2, 'triangle', .5 + i * .16)),
};

// ---------- scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; stage.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#16262a'); scene.fog = new THREE.Fog('#16262a', 1, 2);
const cam = new THREE.PerspectiveCamera(20, 1, 1, 300), PITCH = 52 * Math.PI / 180, home = new THREE.Vector3(), look = new THREE.Vector3();
scene.add(new THREE.HemisphereLight('#cfe6e6', '#3b4442', 1.9)); const sun = new THREE.DirectionalLight('#fff0d9', 2.1); sun.position.set(-7, 18, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 14, bottom: -14, near: 1, far: 50 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; scene.add(sun);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o }), add = (par, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }, grp = (par, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); return g; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
add(scene, box(ARENA.w, .4, ARENA.d), mat('#6f8583'), 0, -.2, 0).castShadow = false; add(scene, box(90, .4, 70), mat('#3e5254'), 0, -.32, -10).castShadow = false;
{ const v = []; for (let x = -12; x <= 12; x += 2) v.push(x, .006, -7.5, x, .006, 7.5); for (let z = -7.5; z <= 7.5; z += 1.875) v.push(-12, .006, z, 12, .006, z); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#dcebe7', transparent: true, opacity: .13 }))); }
{ const wall = mat('#8c9a94'), roof = mat('#8a4a3d'); [[-11, 3.2], [-7.4, 2.4], [-4, 3], [4.4, 2.6], [8, 3.4], [11.6, 2.5]].forEach(([x, w], i) => { const h = 1.3 + (i * 7 % 3) * .4; add(scene, box(w, h, 2), wall, x, h / 2, -9.4); const r = add(scene, new THREE.CylinderGeometry(.01, 1.55, 1.4, 4, 1).rotateY(Math.PI / 4), roof, x, h + .7, -9.4); r.scale.x = w / 2.05; }); }
// The way home: always in view.
const gate = grp(scene, 0, 1.6, -9); add(gate, new THREE.TorusGeometry(1.55, .2, 10, 40), mat('#263234')); const gateLight = new THREE.Mesh(new THREE.CircleGeometry(1.42, 40), new THREE.MeshBasicMaterial({ color: '#dff4ee', fog: false })); gate.add(gateLight);

// Soldier. Forward is +z.
const hero = grp(scene), lean = grp(hero), cloth = mat('#4d6660'), dark = mat('#20292b'), skin = mat('#e3c39c'), glass = mat('#08090b', { roughness: .2, metalness: .5, emissive: '#ff3a1e', emissiveIntensity: .22 }); lean.scale.setScalar(1.3);
const legs = [-1, 1].map(s => { const g = grp(lean, s * .17, .62); add(g, box(.21, .55, .23), cloth, 0, -.27, 0); add(g, box(.23, .14, .38), dark, 0, -.55, .07); return g; }), torso = grp(lean, 0, .6);
add(torso, box(.6, .62, .36), cloth, 0, .32, 0); add(torso, box(.5, .42, .5), dark, 0, .36, -.04); const head = grp(torso, 0, .85); add(head, new THREE.SphereGeometry(.2, 14, 10), skin, 0, -.02, .05); add(head, new THREE.SphereGeometry(.27, 16, 10, 0, 6.3, 0, 1.75), mat('#3c524d'), 0, .03, 0);
const armL = grp(torso, .38, .55), armR = grp(torso, -.38, .55); add(armL, box(.15, .5, .15), cloth, 0, -.2, 0); const human = add(armR, box(.15, .5, .15), cloth, 0, -.2, 0); const rifle = grp(torso, -.12, .4, .3); add(rifle, box(.09, .13, 1), dark, 0, 0, .3); add(rifle, box(.07, .22, .1), dark, 0, -.15, .2); const flash = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd37a' })); flash.position.z = .95; flash.scale.z = 1.8; rifle.add(flash);
const claw = grp(armR); add(claw, new THREE.CylinderGeometry(.16, .1, .5, 6), glass, 0, -.2, 0); const lance = add(claw, new THREE.ConeGeometry(.2, 1.9, 6), glass, 0, -1.2, 0); lance.rotation.x = Math.PI; claw.visible = false;
// The Spear: tip at the origin, body behind it along -y.
const spear = grp(scene), sMat = mat('#0d0f12', { roughness: .35, metalness: .35, emissive: '#ffffff', emissiveIntensity: 0 }), core = mat('#ff4a2a', { emissive: '#ff3a1a', emissiveIntensity: 1.6 }); const SL = 8.2;
add(spear, new THREE.LatheGeometry([[.01, 0], [.22, 1], [.5, 2.2], [1.05, 3], [.55, 3.35], [.4, 4], [.38, 6.4], [.95, 7.9], [.8, 8.2], [.01, 8.2]].map(([x, y]) => new THREE.Vector2(x, y)), 8), sMat).rotation.x = Math.PI; add(spear, new THREE.TorusGeometry(.62, .12, 8, 24), core, 0, -3.35, 0).rotation.x = Math.PI / 2; for (const y of [4.6, 5.4]) add(spear, new THREE.TorusGeometry(.42, .05, 6, 20), core, 0, -y, 0).rotation.x = Math.PI / 2; spear.scale.set(1.25, 1, 1.25);

// ---------- ground warnings and effects ----------
const basic = (c, o = 1, addv) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: addv ? THREE.AdditiveBlending : THREE.NormalBlending });
const flat = (g, c, o, y) => { const m = new THREE.Mesh(g.rotateX(-Math.PI / 2), basic(c, o)); m.position.y = y; scene.add(m); return m; };
const disc = () => new THREE.CircleGeometry(1, 44), ringG = () => new THREE.RingGeometry(.94, 1, 56), heroRing = flat(new THREE.RingGeometry(.5, .58, 40), '#8ff0e6', .85, .02), foeRing = flat(new THREE.RingGeometry(1.1, 1.2, 44), '#ff8a6a', .5, .02), openRing = flat(new THREE.RingGeometry(1.3, 1.5, 44), '#ffe08a', .9, .021);
const warnA = flat(disc(), '#ff3b22', .25, .015), warnB = flat(disc(), '#ff3b22', .4, .016), warnR = flat(ringG(), '#ffd0c0', 1, .017), line = flat(new THREE.PlaneGeometry(1, 1), '#ff3b22', .35, .015), mk = flat(new THREE.RingGeometry(.3, .4, 32), '#9ff0b4', 1, .025); let mkT = 9;
const pool = Array.from({ length: 12 }, () => ({ a: flat(disc(), '#ff3b22', .22, .014), b: flat(disc(), '#ff3b22', .4, .0145), r: flat(ringG(), '#ffd0c0', .9, .017) })), arcs = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => flat(new THREE.RingGeometry(.965, 1.035, 36, 1, 0, 2 * Math.PI / 3 - .8), '#ff6a45', .95, .03)));
const fx = [], addFx = (o, life, f) => { scene.add(o); fx.push({ o, life, t: 0, f }); f(0, 0); }, free = o => o.traverse(c => { c.geometry?.dispose(); c.material?.dispose?.(); });
const wave = (x, z, r, c, life = .35) => { const m = new THREE.Mesh(new THREE.RingGeometry(.85, 1, 44).rotateX(-Math.PI / 2), basic(c)); m.position.set(x, .06, z); addFx(m, life, t => { m.scale.setScalar(r * (.35 + out(t) * .9)); m.material.opacity = 1 - t; }); };
const bits = (x, y, z, n, c, v, big = .16) => { for (let i = 0; i < n; i++) { const s = new THREE.Mesh(box(big, big, big), basic(c)), a = Math.random() * 6.28, q = v * (.4 + Math.random() * .8), up = v * (.5 + Math.random() * .7); addFx(s, .35 + Math.random() * .3, (t, T) => { s.position.set(x + Math.sin(a) * q * T, Math.max(.05, y + up * T - 14 * T * T), z + Math.cos(a) * q * T); s.rotation.set(T * 9, T * 7, 0); s.scale.setScalar(Math.max(.01, 1 - t)); }); } };
const shotMesh = new Map(), makeShot = s => { const g = new THREE.Group(), c = { bullet: '#ffe2a0', shot: '#ffb84a', grenade: '#263234', pin: '#0a0b0d' }[s.kind], pin = s.kind === 'pin', L = pin ? 4 : s.kind === 'shot' ? 2 : .8, w = pin ? .42 : s.kind === 'shot' ? .2 : .08; if (s.kind === 'grenade') g.add(new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 8), basic(c))); else { const m = new THREE.Mesh(new THREE.ConeGeometry(w, L, 8).rotateX(Math.PI / 2), basic(c)); g.add(m); const q = new THREE.Mesh(new THREE.ConeGeometry(w * 1.7, L * 1.5, 8).rotateX(-Math.PI / 2), basic(pin ? '#ff3a1e' : '#ff9a3a', .45, true)); q.position.z = -L * .5; g.add(q); } scene.add(g); shotMesh.set(s.id, g); return g; };
const dropShot = id => { const g = shotMesh.get(id); if (g) { scene.remove(g); free(g); shotMesh.delete(id); } };

// ---------- state ----------
let sim, W = 1, H = 1, shake = 0, slow = 0, slowTo = 1, stop = 0, red = 0, flashB = 0, sayT = 0, lag = 1, endT = 0, saved = false, muzzle = 0, ghostT = 0, stealFx = 0, deny = {}, started = false;
const A = { run: 0, phase: 0, px: 0, pz: 0, kick: 9, dead: 0 }, tip = new THREE.Vector3(0, -1, 0), pos = new THREE.Vector3(0, 2, -3), want = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), v3 = new THREE.Vector3(), nums = [];
const card = (html, clear) => { $('#card').className = html ? 'on' + (clear ? ' clear' : '') : ''; $('#card div').innerHTML = html || ''; };
const say = (t, c = '#7ff5ec') => { $('#say').textContent = t; $('#say').style.color = c; sayT = 1; };
function stats() { const d = store.d; $('#stat').innerHTML = d.tries ? `Try ${d.tries}${d.wins ? `<br>Beaten ${d.wins}\u00d7, fastest ${Math.round(d.fast)} s` : d.best < 1 ? `<br>Closest: ${Math.ceil(d.best * 100)}% left` : ''}` : ''; }
function begin() { wake(); sim = createFight(); store.d.tries++; store.save(); stats(); card(''); started = true; saved = false; endT = 0; lag = 1; slow = stop = shake = red = 0; A.dead = 0; A.px = sim.p.x; A.pz = sim.p.z; claw.visible = false; human.visible = true; for (const id of [...shotMesh.keys()]) dropShot(id); hud(); window.__boss.sim = sim; }
function finish() { if (saved) return; saved = true; const d = store.d, left = sim.b.hp / sim.b.maxHp; d.play += sim.fightTime; if (sim.state === 'won') { d.wins++; d.fast = d.fast ? Math.min(d.fast, sim.fightTime) : sim.fightTime; d.best = 0; } else d.best = Math.min(d.best, left); store.save(); stats();
  const why = { plunge: 'It follows you until the double beep. Move on the beep, not before.', charge: 'Step sideways out of the red line once it stops turning.', rain: 'Keep walking. The shards land where you were, or just ahead.', ring: 'Walk through a gap in the ring, or dash across it.' }[sim.killer];
  sim.state === 'won' ? card(`<h1>You brought it down</h1><p>${Math.round(sim.fightTime)} seconds, on try ${d.tries}. ${sim.perfects} last-instant dodges.</p><button data-go>Go again <small>Space</small></button>`) : card(`<h1>${Math.ceil(left * 100)}% left</h1><p>${why}</p><button data-go>Again <small>Space</small></button>`); }
const TXT = { shot: 'Piercing shot', grenade: 'Grenade', dash: 'Dash', pin: 'Black Spear' };
function hud() { for (const k of 'QWE') { const kind = sim.p.slots[k], e = $('#a' + k); e.querySelector('p').textContent = TXT[kind]; e.className = 'ab' + (kind === 'pin' ? ' pin' : ''); } $('#life').innerHTML = Array.from({ length: TUNE.hp }, (_, i) => `<s class="${i < sim.p.hp ? '' : 'off'}"></s>`).join(''); }
function choose() { const s = sim.p.slots; card(`<h1>Its core is open. Take its power.</h1><p>The Black Spear pins anything in place. It will replace one of yours for the rest of the fight.</p>${['Q', 'W', 'E'].map(k => `<button data-give="${k}">Give up ${TXT[s[k]].toLowerCase()} <small>${k}</small></button>`).join('')}`, true); }

// ---------- input ----------
const ray = new THREE.Raycaster(), floor = new THREE.Plane(up, 0), ndc = new THREE.Vector2(), cur = { x: innerWidth / 2, y: innerHeight / 2 };
function cursor() { ndc.set(cur.x / W * 2 - 1, 1 - cur.y / H * 2); ray.setFromCamera(ndc, cam); return ray.ray.intersectPlane(floor, new THREE.Vector3()) || new THREE.Vector3(); }
const onFoe = c => sim.b.state !== 'track' && sim.b.state !== 'lock' && (Math.hypot(c.x - sim.b.x, c.z - sim.b.z) < 1.3 || ray.intersectObject(spear, true).length > 0);
const at = e => { cur.x = e.clientX; cur.y = e.clientY; }; addEventListener('pointermove', at);
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('pointerdown', e => { wake(); at(e); const b = e.target.closest('button'); if (b || !sim) return; if (e.button === 2 || (e.button === 0 && e.ctrlKey)) { const c = cursor(); onFoe(c) ? sim.attack() : sim.moveTo(c.x, c.z); } });
stage.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.give) sim.steal(b.dataset.give); else begin(); });
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.repeat) return; wake(); const k = e.code.replace('Key', ''); if (k === 'M') { mute = !mute; say(mute ? 'Sound off' : 'Sound on', '#fff'); }
  if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!started || saved) begin(); return; } if (!sim) return; const c = cursor();
  if (sim.state === 'steal') { if ('QWE'.includes(k)) sim.steal(k); return; } if (k === 'S') sim.stop(); else if (k === 'A') onFoe(c) ? sim.attack() : sim.attackMove(c.x, c.z); else if (k === 'Q' || k === 'W' || k === 'E') sim.cast(k, c.x, c.z);
});
function resize() { W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return; renderer.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); let lo = 15, hi = 160; for (let i = 0; i < 30; i++) { const D = (lo + hi) / 2; cam.position.set(0, Math.sin(PITCH) * D, Math.cos(PITCH) * D - .9); cam.lookAt(0, 0, -.9); cam.updateMatrixWorld(); let ok = true; for (const x of [-12, 12]) for (const [y, z] of [[0, 7.5], [0, -7.5], [2.6, -8]]) { v3.set(x, y, z).project(cam); if (Math.abs(v3.x) > .97 || v3.y > .8 || v3.y < -.8) ok = false; } ok ? hi = D : lo = D; } home.copy(cam.position); look.set(0, 0, -.9); const D = home.distanceTo(look); scene.fog.near = D + 5; scene.fog.far = D + 34; }
addEventListener('resize', resize);
const toScreen = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x * .5 + .5) * W, (.5 - v3.y * .5) * H]; };
const number = e => { const el = document.createElement('div'); el.className = 'num' + (e.big ? ' big' : ''); el.textContent = e.dmg; stage.append(el); nums.push({ el, t: 0, x: e.x + (Math.random() - .5), z: e.z }); };
const freeze = t => stop = Math.max(stop, t), kick = v => shake = Math.max(shake, v);

function events() {
  for (const e of sim.drain()) {
    if (SFX[e.type] && !['hit', 'steal'].includes(e.type)) SFX[e.type]();
    if (e.type === 'release') { SFX[e.kind](); A.kick = 0; if (e.kind !== 'grenade') muzzle = .05; if (e.kind === 'pin') kick(.25); }
    else if (e.type === 'move') { mkT = 0; mk.position.set(e.x, .025, e.z); mk.material.color.set(e.attack ? '#ff7a5e' : '#9ff0b4'); }
    else if (e.type === 'gone') dropShot(e.id);
    else if (e.type === 'boom') { wave(e.x, e.z, e.r, '#ffb35a'); bits(e.x, .3, e.z, 14, '#ffcf7a', 7); kick(.18); }
    else if (e.type === 'hit') { flashB = .07; number(e); bits(e.x, 1.2, e.z, e.big ? 16 : e.kind === 'bullet' ? 3 : 8, e.big ? '#7ff5ec' : '#ffcf7a', e.big ? 9 : 5, .1); SFX.hit(); if (e.big) { SFX.big(); freeze(.09); kick(.3); } else if (e.kind !== 'bullet') freeze(.035); }
    else if (e.type === 'slam') { wave(e.x, e.z, e.r * 1.7, '#ffffff', .4); bits(e.x, .2, e.z, 22, '#a9bab6', 9, .22); kick(.55); freeze(.05); }
    else if (e.type === 'wall') { bits(e.x, .8, e.z, 10, '#a9bab6', 6, .2); kick(.25); }
    else if (e.type === 'shard') { wave(e.x, e.z, e.r, '#ff9a7a', .25); bits(e.x, .1, e.z, 6, '#20262a', 6); kick(.08); }
    else if (e.type === 'perfect') { slow = .32; slowTo = .28; wave(e.x, e.z, 2.6, '#7ff5ec', .5); say('Last instant! Next hit \u00d73'); }
    else if (e.type === 'hurt') { red = 1; kick(.5); freeze(.1); hud(); }
    else if (e.type === 'dead') { slow = .9; slowTo = .25; hud(); }
    else if (e.type === 'crack') { slow = .5; slowTo = .3; kick(.8); bits(sim.b.x, 2, sim.b.z, 40, '#ff6a45', 11, .2); }
    else if (e.type === 'steal') { SFX.steal(); card(''); stealFx = 1; claw.visible = true; human.visible = false; hud(); say('Your arm is not yours any more', '#ff7a5e'); kick(.4); const m = new THREE.Mesh(new THREE.SphereGeometry(.45, 14, 10), basic('#ff5a35')), sx = sim.b.x, sz = sim.b.z; addFx(m, .55, t => m.position.set(sx + (sim.p.x - sx) * t * t, 2 + Math.sin(t * 3.1) * 1.6 - t * .8, sz + (sim.p.z - sz) * t * t)); }
    else if (e.type === 'pinned') { kick(.6); freeze(.12); wave(sim.b.x, sim.b.z, 3, '#ff5a35', .4); }
    else if (e.type === 'won') { slow = 1.2; slowTo = .2; kick(1); bits(sim.b.x, 2, sim.b.z, 60, '#ff6a45', 13, .24); }
    else if (e.type === 'denied') deny[e.k] = .15;
  }
}
function frame(dt) {
  if (stop > 0) stop -= dt; else if (sim) { const k = slow > 0 ? slowTo : 1; slow -= dt; sim.update(dt * k); events(); }
  if (!sim) { renderer.render(scene, cam); return; } const { p, b } = sim, P2 = sim.phase, now = performance.now() / 1000;
  if (sim.state === 'steal' && b.t > .9 && !$('#card').classList.contains('on')) choose();
  if (sim.state === 'dead' || sim.state === 'won') { endT += dt; if (endT > (sim.state === 'won' ? 1.6 : .75)) finish(); }
  // soldier
  const moved = Math.hypot(p.x - A.px, p.z - A.pz); A.px = p.x; A.pz = p.z; A.run = damp(A.run, clamp(p.speed / 6, 0, 1), 22, dt); if (p.speed) A.phase += moved * 2.5; A.kick += dt; A.dead = damp(A.dead, sim.state === 'dead' ? 1 : 0, 9, dt);
  const sw = Math.sin(A.phase) * A.run, k = Math.max(0, 1 - A.kick / .14), dashing = p.mode === 'dash'; hero.position.set(p.x, 0, p.z); hero.rotation.y = p.yaw; lean.rotation.set(A.run * .16 - k * .14 + (dashing ? .55 : 0) - A.dead * 1.5, 0, 0); lean.position.y = Math.abs(Math.cos(A.phase)) * .06 * A.run; hero.visible = !(p.safe > 0 && p.safe < TUNE.hurtSafe - .1 && Math.floor(now * 18) % 2);
  legs[0].rotation.x = sw * .85; legs[1].rotation.x = -sw * .85; armL.rotation.x = -1.15; armR.rotation.x = claw.visible ? (p.cast?.kind === 'pin' && (p.mode === 'wind' || A.kick < .2) ? (p.mode === 'wind' ? .8 : -1.6) : .35 + sw * .2) : -1.05; rifle.position.z = .3 - k * .16; muzzle -= dt; flash.visible = muzzle > 0;
  if (dashing && (ghostT -= dt) <= 0) { ghostT = .03; const g = new THREE.Mesh(new THREE.CapsuleGeometry(.32, .9, 4, 8), basic('#7ff5ec', .4)), x = p.x, z = p.z; addFx(g, .25, t => { g.position.set(x, .9, z); g.material.opacity = .4 * (1 - t); }); }
  heroRing.position.set(p.x, .02, p.z); heroRing.material.color.set(p.charged ? '#ffffff' : '#8ff0e6'); heroRing.scale.setScalar(p.charged ? 1.35 + Math.sin(now * 14) * .15 : 1);
  // the Spear: where its tip is and which way it points
  const dx = Math.sin(b.ang), dz = Math.cos(b.ang); let rate = 12; want.set(dx * .35, -1, dz * .35).normalize(); let tx = b.x, ty = 1.1 + Math.sin(now * 2) * .15, tz = b.z;
  if (b.state === 'rise') { ty = 1.1 + (b.t / TUNE.rise) ** 2 * 16; rate = 40; } else if (b.state === 'track') { ty = 17; rate = 40; want.set(0, -1, 0); } else if (b.state === 'lock') { const q = clamp((b.t - TUNE.lock[P2] + .13) / .13, 0, 1); ty = 17 * (1 - q * q); rate = 90; want.set(0, -1, 0); }
  else if (b.state === 'stuck') { ty = -.7; rate = 90; want.set(.08 * Math.sin(b.t * 40) * Math.exp(-b.t * 5), -1, 0); } else if (b.state === 'aim' || b.state === 'dash') { want.set(dx, 0, dz); const back = b.state === 'aim' ? 2.6 - clamp(b.t / TUNE.aim[P2], 0, 1) * 1.4 : 2.8; tx += dx * back; tz += dz * back; ty = .95; rate = b.state === 'dash' ? 200 : 14; }
  else if (b.state === 'tired' || b.state === 'pinned') { want.set(dx * .5, -1, dz * .5).normalize(); ty = -.4; if (b.state === 'pinned') tx += Math.sin(now * 60) * .05; rate = 26; } else if (b.state === 'rain') { ty = 2.6; want.set(Math.sin(now * 9) * .2, -1, Math.cos(now * 9) * .2); }
  else if (b.state === 'down') { want.set(dx, -.12, dz); ty = .5; tx += dx * 3; tz += dz * 3; rate = 7; }
  pos.x = damp(pos.x, tx, rate * 1.6, dt); pos.y = damp(pos.y, ty, rate * 1.4, dt); pos.z = damp(pos.z, tz, rate * 1.6, dt); tip.lerp(want, 1 - Math.exp(-rate * dt)).normalize(); if (tip.lengthSq() < .5) tip.copy(want); spear.position.copy(pos); spear.quaternion.setFromUnitVectors(up, tip); spear.rotateY(b.state === 'dash' ? now * 30 : now * .5);
  const hides = tip.y < -.6 && Math.abs(p.x - pos.x) < 1.5 && p.z < pos.z + .2 && p.z > pos.z - 7; sMat.opacity = damp(sMat.opacity, hides ? .35 : 1, 14, dt); sMat.transparent = sMat.opacity < .98;
  flashB -= dt; sMat.emissiveIntensity = flashB > 0 ? .8 : 0; core.emissiveIntensity = b.open ? 3 + Math.sin(now * 16) : P2 ? 2.2 : 1.3; foeRing.visible = !b.air && sim.state === 'fight'; foeRing.position.set(b.x, .02, b.z); foeRing.material.opacity = p.target ? 1 : .45; openRing.visible = b.open; openRing.position.set(b.x, .021, b.z); openRing.scale.setScalar(1 + Math.sin(now * 10) * .06);
  // warnings
  const m = b.mark, lk = b.state === 'lock'; warnA.visible = warnB.visible = warnR.visible = !!m; if (m) { const R = TUNE.plungeR; for (const o of [warnA, warnB, warnR]) { o.position.x = m.x; o.position.z = m.z; } warnA.scale.setScalar(R); warnR.scale.setScalar(R); warnB.scale.setScalar(lk ? R * clamp(b.t / TUNE.lock[P2], .01, 1) : .01); warnA.material.opacity = lk ? .55 : .2; warnR.material.color.set(lk ? '#ffffff' : '#ff9a85'); }
  const l = b.line; line.visible = !!l; if (l) { const L = Math.hypot(l.bx - l.ax, l.bz - l.az); line.position.set((l.ax + l.bx) / 2, .015, (l.az + l.bz) / 2); line.scale.set(TUNE.lineR * 2, 1, L); line.rotation.y = b.ang; line.material.opacity = l.locked ? .65 : .22; }
  pool.forEach((q, i) => { const z = sim.zones[i]; q.a.visible = q.b.visible = q.r.visible = !!z; if (z) { for (const o of [q.a, q.b, q.r]) { o.position.x = z.x; o.position.z = z.z; } q.a.scale.setScalar(z.r); q.r.scale.setScalar(z.r); q.b.scale.setScalar(z.r * Math.max(.01, z.t / z.dur)); } });
  arcs.forEach((set, i) => { const r = sim.rings[i]; set.forEach((a, j) => { a.visible = !!r; if (r) { const span = 2 * Math.PI / 3; a.position.set(r.x, .03, r.z); a.scale.set(r.r, 1, r.r); a.rotation.y = r.gap + j * span + span / 2 + .4 - Math.PI / 2; } }); });
  for (const s of sim.shots) { const g = shotMesh.get(s.id) || makeShot(s); g.position.set(s.x, s.kind === 'grenade' ? .8 + Math.sin(Math.PI * s.t / ABILITY.grenade.fuse) * 2 : .95, s.z); if (s.dx !== undefined) g.rotation.y = Math.atan2(s.dx, s.dz); } if (sim.state !== 'fight') for (const id of [...shotMesh.keys()]) dropShot(id);
  mkT += dt; const q = clamp(mkT / .35, 0, 1); mk.visible = q < 1; mk.scale.setScalar(1.25 - out(q) * .85); mk.material.opacity = 1 - q * q; gateLight.material.color.set(P2 ? '#8fb9b2' : '#dff4ee'); gate.scale.setScalar(damp(gate.scale.x, P2 ? .72 : 1, 2, dt));
  for (let i = fx.length; i--;) { const e = fx[i]; e.t += dt; if (e.t >= e.life) { scene.remove(e.o); free(e.o); fx.splice(i, 1); } else e.f(e.t / e.life, e.t); }
  // camera and overlay
  shake = Math.max(0, shake - dt * 1.7); const sh = shake * shake * .9; cam.position.set(home.x + (Math.random() - .5) * sh, home.y + (Math.random() - .5) * sh, home.z); cam.lookAt(look.x + (Math.random() - .5) * sh * .4, 0, look.z);
  const hp = b.hp / b.maxHp; lag = lag < hp ? hp : damp(lag, hp, 4, dt); $('#hp').style.transform = `scaleX(${hp})`; $('#lag').style.transform = `scaleX(${lag})`; red = Math.max(0, red - dt * 2.2); $('#red').style.opacity = Math.max(red, p.hp === 1 && sim.state === 'fight' ? .3 + Math.sin(now * 6) * .1 : 0); sayT -= dt; $('#say').style.opacity = clamp(sayT * 3, 0, 1);
  for (const s of 'QWE') { const el = $('#a' + s); deny[s] = (deny[s] || 0) - dt; el.classList.toggle('deny', deny[s] > 0); el.querySelector('i').style.transform = `scaleY(${clamp(p.cd[s] / ABILITY[p.slots[s]].cd, 0, 1)})`; }
  for (let i = nums.length; i--;) { const n = nums[i]; n.t += dt / .7; if (n.t >= 1) { n.el.remove(); nums.splice(i, 1); continue; } const [x, y] = toScreen(n.x, 2.6, n.z); n.el.style.transform = `translate(${x}px,${y - out(n.t) * 46}px) scale(${n.t < .15 ? 1.5 - n.t * 3.3 : 1})`; n.el.style.opacity = n.t > .6 ? (1 - n.t) / .4 : 1; }
  renderer.render(scene, cam);
}
window.__boss = { frame, begin, store, paused: false, get cam() { return cam; }, toScreen }; resize(); stats(); sim = createFight(); hud(); frame(.016); sim = null;
card(`<h1>The Black Spear</h1><p>Right-click to move and to shoot it. Q, W and E fire at your cursor. Wait for its strike, then dodge at the last instant: your next hit does triple damage.</p><button data-go>Start <small>Space</small></button>`);
let last = performance.now(); const loop = t => { const dt = clamp((t - last) / 1000, 0, .05); last = t; if (!window.__boss.paused) frame(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
