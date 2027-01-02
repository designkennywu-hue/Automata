import { standWhole, groupsOf } from './whole.js';
import { createFraming } from './framing.js'; import { createLens } from './lens.js';
import { letGo, edgeSpin, tumble, stand, lying, axes, BODY } from './tumble.js';
import { drawParts, lookDown } from './chart.js';
import { createValkyrie, flyValkyrie, VALKYRIE } from './valkyrie.js';
import { poseValkyrie } from './valkyrie-model.js';
import { buildObstacles, starts, startFor } from './obstacles.js';
import { RINGS } from './training.js';
import { lapClock } from './circuit.js';
import { close, floorAt, under, faces, block, nearest } from './solid.js'; import { boom } from './boom.js';
import { createVacuum, drive as sweep, scatter, at as onBot, VACUUM, DOCK } from './vacuum.js';
import { poseVacuum, buildDock, poseDock, buildDust } from './vacuum-model.js';
import { createDelivery, deliver } from './delivery.js';
import { createTaxi, driveTaxi, onTaxi, TAXI } from './taxi.js';
import { poseTaxi, buildStand, poseStand, buildRider, poseRider } from './taxi-model.js';
import { poseDelivery, buildStop, poseStop, buildParcel, poseLeft } from './delivery-model.js';
import { shove, CRAWL_SIZE } from './world.js'; import { made } from './builders.js'; import { finish, gently } from './modules.js'; import { partition } from './pieces.js'; import { createDamage, strike as wound, repair, fitness, twist, regrow, PARTS, VITAL } from './damage.js'; import { coat } from './coat.js'; import { preparing, sizeOf, showDamage, piece, place as setDown, smash, carryOn, lieDown, outline, scratch, mendShape, easeBack, dress } from './wreck.js';
import { createPalm, flyPalm, power as palmPower, PALM } from './palm.js'; import { posePalm } from './palm-model.js';
import { createCar, driveCar, RIDE, OVERDRIVE } from './car.js';
import { poseCar } from './car-model.js';
import { buildChamber, chamberBounds, FAR, HEIGHT, WIDTH, keepCameraInside } from './chamber.js';
import { buildOpen } from './open-floor.js';
import * as T from 'three'; import { create, step, windAt, TUNE } from './sim.js'; import { createCrawl, crawl, limbs, plan, place, field, right, add, mul, ray, away, CRAWL } from './crawl.js'; import { createStrike, glide, side, STRIKE } from './strike.js'; import { createProwl, prowl as prowlStep, feet, plan as pounce, at, PROWL, EYE } from './prowl.js'; 
import { buildProp, buildTarget } from './prop-model.js'; import { createProp, stepProps } from './props.js';
import { createRover, rove, wheels, ROVER } from './rover.js'; import { createDash, dash, rollers, DASH, REV } from './dash.js'; import { poseCrawl, poseStrike, poseProwl, poseRover, poseDash } from './pose.js'; import { engineSound } from './engine-sound.js'; import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const $ = s => document.querySelector(s), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (r, dt) => 1 - Math.exp(-r * dt);
// ?space=garage: the open floor behind the game's Garage. No walls, no page of its own to look at, nothing but the drone it is given
const GARAGE = new URLSearchParams(location.search).get('space') === 'garage'; if (GARAGE) document.documentElement.classList.add('garage');
const gl = new T.WebGLRenderer({ antialias: true, alpha: GARAGE, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; $('#stage').append(gl.domElement); const canvas = gl.domElement, frame = createFraming(), lens = createLens(gl);
const scene = new T.Scene(), eye = new T.PerspectiveCamera(58, 1, .05, FAR);
const open1 = GARAGE ? buildOpen(gl) : null;
if (GARAGE) { gl.setClearColor(0, 0); lens.on = false; const cool = new T.DirectionalLight(0xbcd4e6, open1.lights.cool); cool.position.set(-3, 1, 2.4); scene.add(open1.root, cool, new T.HemisphereLight(0xf6faff, 0xb9c4c8, open1.lights.sky)); }
else { scene.background = new T.Color(0xf4f7fb); scene.add(buildChamber(), new T.HemisphereLight(0xf6faff, 0xcbd6e4, 1.75)); }
const sun = new T.DirectionalLight(0xfffaf2, 2.25), SUN = GARAGE ? new T.Vector3(32, 68, -30) : new T.Vector3(28, 72, 20); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 }); sun.shadow.normalBias = .018; sun.shadow.radius = 2; scene.add(sun, sun.target);
{ const m = new T.PMREMGenerator(gl); scene.environment = m.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .3; if (GARAGE) { scene.environmentIntensity = .5; sun.intensity = open1.lights.sun; open1.shop.ready.then(() => { scene.environment = open1.shop.air; scene.environmentIntensity = open1.lights.air; }, e => console.error(e)); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); sun.shadow.radius = 4; } } // soft reflections, so metal and paint read as such
// Keep the current WebGL context and input handlers when changing layouts.
// Build course geometry once, on demand, with its own collision index.
const layout=$('#layout'), zonePanel=$('#zones'), trackPanel=$('#trackPanel');
const gates=[...document.querySelectorAll('#zones button')];
const empty={boxes:GARAGE?[]:chamberBounds(),props:[],targets:[],shapes:[],rings:[],clock:null};
let {boxes,props,targets,shapes,rings,clock}=empty;
let course=false, obstacles=null, zone='circuit';
TUNE.top=HEIGHT;
function selectLayout(enabled) {
  if(enabled) {
    obstacles ??= createCourse();
    scene.add(obstacles.group);
  } else if(obstacles) {
    scene.remove(obstacles.group);
  }
  ({boxes,props,targets,shapes,rings,clock}=enabled ? obstacles : empty);
  course=enabled;
  zone='circuit';
  layout.textContent=course ? 'Empty room' : 'Obstacle course';
  zonePanel.hidden=!course;
  trackPanel.hidden=true;
  document.body.classList.toggle('course',course);
  keys.clear();
  skid.count=laid=0;
  for(const q of [...dust,...smoke]) { q.t=0; q.p=[0,-99,0]; }
  resetRig();
  if(!course && kind==='car') { look=-.77; tilt=-.067; }
}
layout.onclick=()=>{ layout.blur(); selectLayout(!course); };
function goToZone(value) {
  if(!course || !Object.hasOwn(starts,value)) return;
  zone=value;
  resetRig();
}
for (const button of gates) button.onclick=()=>{goToZone(button.value); button.blur();};
function drawCircuit(track) {
  const outline=$('#route').getContext('2d');
  if(!outline) return;
  outline.scale(.34,.34);
  outline.translate(540,495);
  outline.beginPath();
  track.rows.forEach(({x,z},i)=>i ? outline.lineTo(x,z) : outline.moveTo(x,z));
  outline.closePath();
  outline.strokeStyle='#637380';
  outline.lineWidth=22;
  outline.stroke();
  outline.fillStyle='#253448';
  outline.fillRect(-491,245,54,10);
}
function timing() {
  const active=course && driving(kind) && (zone==='circuit' || d.x < -60);
  trackPanel.hidden=!active;
  if(!active) {clock?.reset();return;}
  const text=clock.tick(d.x,d.z,time);
  $('#trackTime').textContent=text;
  const pointer=$('#pointer');
  pointer.hidden=d.x > -10;
  pointer.style.transform=`translate(${(d.x+540)*.17}px,${(d.z+495)*.17}px) rotate(${-d.yaw}rad)`;
}

let next = 0, lap = 0, best = 0; const mark = () => rings.forEach((m, i) => { m.material.color.set(i === next ? 0xffffff : 0xd6dde4); m.material.emissive.set(i === next ? 0x85898f : 0); });
// ---- the drone and its pilot
const D = made('scout'); scene.add(D.root); D.root.rotation.order = D.body.rotation.order = 'YXZ'; let d = create(), time = 0, look = 0, tilt = -.16, dist = 4.6, sport = false, fpv = false, shake = 0, spin = 0, quiet = false, kind = 'scout', c = null, j = null, m = null, G = null, K = null, steered = 0, once = {}, lift = 0; const keys = new Set(), trail = new T.Vector3(0, d.y, 0);
const has = (...k) => k.some(c => keys.has(c)) ? 1 : 0, dead = v => Math.abs(v) < .1 ? 0 : v; let padWas = [], swing = 0, nod = 0; // camera turn and tilt, eased so they start and stop softly
const driving = k => k === 'dash' || k === 'car';
const top = () => kind === 'valkyrie' ? 1.05 : kind === 'crawl' || kind === 'prowl' || kind === 'rover' || kind === 'vacuum' || kind === 'delivery' || kind === 'taxi' || driving(kind) ? 1 : kind === 'strike' ? 1.1 : .5; function sticks(dt) { const s = { f: has('KeyW') - has('KeyS'), r: has('KeyD') - has('KeyA'), up: has('Space') - has('ShiftLeft', 'ShiftRight') }; let y = kind === 'strike' || kind === 'valkyrie' || kind === 'rover' || kind === 'vacuum' || kind === 'delivery' || kind === 'taxi' || kind === 'palm' ? has('ArrowLeft') - has('ArrowRight') : has('KeyQ', 'ArrowLeft') - has('KeyE', 'ArrowRight'); nod += (has('ArrowUp') - has('ArrowDown') - nod) * ease(10, dt); tilt = clamp(tilt + nod * 1.1 * dt, -1.3, top()); const g = [...navigator.getGamepads()].find(g => g?.connected); if (g) { const [lx = 0, ly = 0, rx = 0, ry = 0] = g.axes.map(dead); s.up = clamp(s.up - ly, -1, 1); y -= lx; s.r = clamp(s.r + rx, -1, 1); s.f = clamp(s.f - ry, -1, 1); const b = g.buttons.map(b => b.pressed); s.jump = b[0]; s.drop = b[1]; if ((kind === 'rover' || kind === 'vacuum' || kind === 'delivery' || kind === 'taxi' || kind === 'palm') && b[12] && !padWas[12]) press('KeyE'); if (b[kind === 'scout' ? 0 : 2] && !padWas[kind === 'scout' ? 0 : 2]) press('KeyF'); if (b[3] && !padWas[3]) press('KeyC'); tilt = clamp(tilt + ((b[5] ? 1 : 0) - (b[4] ? 1 : 0)) * dt, -1.3, top()); padWas = b; } swing += (y - swing) * ease(10, dt); look += swing * 1.9 * dt; return hurt({ ...s, look, sport }); }
// Shift is momentary. F and the gamepad can still latch run mode.
const running = () => sport || !!has('ShiftLeft', 'ShiftRight');
function walkingControls(dt) {
  const s = sticks(dt);
  s.drop = !!(s.drop || keys.has('KeyX'));
  s.sport = running() && !s.drop;
  return s;
}
// racing controls: W and S or the arrows are the pedals, Space the handbrake. On a gamepad the triggers are the pedals and the left stick steers
function pedals(dt) { const s = { f: has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown'), r: has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'), slide: !!has('Space'), sport: kind === 'car' ? keys.has('KeyF') : !!has('ShiftLeft', 'ShiftRight'), jump: !!has('KeyE') }, g = [...navigator.getGamepads()].find(g => g?.connected); let y = 0; if (g) { const [lx = 0, , rx = 0, ry = 0] = g.axes.map(dead), b = g.buttons.map(b => b.pressed), on = (i, k) => b[i] && !padWas[i] && press(k); s.f = clamp(s.f + (g.buttons[7]?.value || 0) - (g.buttons[6]?.value || 0), -1, 1); s.r = clamp(s.r + Math.sign(lx) * Math.abs(lx) ** 1.5, -1, 1); s.slide ||= b[0]; s.sport ||= b[2] || b[5]; s.jump ||= b[1]; y = -rx; if (rx || ry) steered = 1.2; tilt = clamp(tilt - ry * 1.2 * dt, -1.3, top()); on(3, 'KeyC'); on(9, 'KeyR'); padWas = b; } swing += (y - swing) * ease(10, dt); look += swing * 2.2 * dt;
  // A held brake takes priority over throttle, including during overtake.
  if (kind === 'car' && has('ShiftLeft','ShiftRight')) {
    s.f = -1;
    s.sport = false;
  }
  return hurt(s);
}
// Space twice quickly cuts the engine of the Scout and the Palm; Space again starts it
let tap = -1e9; function engine(on) { tap = -1e9; if (kind === 'palm') return palmPower(palm, on); d.off = !on; d.hold = null; if (!on) { d.vp += (Math.random() - .5) * 1.6; d.vr += (Math.random() - .5) * 1.6; } }
// a Scout with no power, dropping: it stops on roofs and against walls
function falling(d, from) { const v = [d.vx, d.vy, d.vz], b = block(boxes, from, [d.x, d.y, d.z], v); if (b) { [d.x, d.y, d.z] = b.p; [d.vx, d.vy, d.vz] = b.v; d.hit = Math.max(d.hit, b.hit); } for (const o of close(boxes, d.x, d.z)) for (const [l, n] of faces(o, [d.x, d.y, d.z], TUNE.radius)) { if (l >= TUNE.radius || Math.abs(n[1]) > .7) continue; d.x += n[0] * (TUNE.radius - l); d.z += n[2] * (TUNE.radius - l); const k = d.vx * n[0] + d.vz * n[2]; if (k < 0) { d.vx -= n[0] * k * 1.35; d.vz -= n[2] * k * 1.35; d.hit = Math.max(d.hit, -k); } } d.ground = under(boxes, d.x, d.z, Math.max(from[1], d.y) + .1); }
function press(k) {
  if (GARAGE && (/^(Digit|Minus|Equal|KeyP$)/.test(k) || k === 'KeyE' && kind === 'vacuum')) return; // only this drone, and repairs are paid for in the Garage
  if (k === 'KeyP') return mend();
  if (k === 'Space' && (kind === 'scout' || kind === 'palm')) { const t = performance.now(); if (kind === 'palm' ? palm.off : d.off) { if (!fit.dead) engine(true); } else if (t - tap < 320) engine(false); else tap = t; }
  if (course && k==='KeyB') {
    const names=Object.keys(starts);
    goToZone(names[(names.indexOf(zone)+1)%names.length]);
    return;
  }
   if (k === 'Digit8') pick('car'); if (k === 'Digit9') pick('vacuum'); if (k === 'Digit0') pick('delivery'); if (k === 'Minus') pick('palm'); if (k === 'Equal') pick('taxi'); if (kind === 'palm' && k === 'KeyE') { once.flip = true; return; } if ((kind === 'delivery' || kind === 'taxi') && k === 'KeyE') { once.lid = true; return; } if (kind === 'vacuum' && (k === 'KeyF' || k === 'KeyE')) { once[k === 'KeyF' ? 'clean' : 'home'] = true; return; } if (k === 'Digit7') pick('dash'); if (driving(kind) && k === 'KeyF') return; if (k === 'Digit1') pick('scout'); if (k === 'Digit2') pick('crawl'); if (k === 'Digit3') pick('strike'); if (k === 'Digit4') pick('prowl'); if (k === 'Digit5') pick('valkyrie');
   if ((kind==='strike'||kind==='valkyrie') && k==='KeyX') { once.loop=true; return; }
   if (kind==='valkyrie' && k==='KeyF') { jet.fast=!jet.fast; return; }
   if (k === 'Digit6') pick('rover'); if (kind === 'rover' && k === 'KeyE') once.grab = true; if (k === 'KeyF') sport = kind === 'strike' ? (j.mega ? 2 : 1) : !sport; if (k === 'KeyC') fpv = !fpv; if (k === 'KeyM') quiet = !quiet; if (k === 'KeyR') resetRig(); }
function resetRig(){
  mend(true); fallen=null; circle=0;
  const [x,z]=course ? startFor(zone,kind) : [0,!GARAGE&&(kind==='car'||kind==='valkyrie')?WIDTH/2-63:0];
  const base=floorAt(boxes,x,z);
  const h={crawl:CRAWL.height,prowl:PROWL.stand,rover:ROVER.ride,
    valkyrie:VALKYRIE.belly,car:RIDE,dash:DASH.ride,strike:STRIKE.belly,scout:TUNE.clear,vacuum:0,delivery:0,palm:PALM.clear,taxi:TAXI.ride}[kind];
  const p=[x,base+h,z];
  d=create(...p); d.ground=base;
  if(kind==='crawl') c=createCrawl(p);
  if(kind==='prowl') m=createProwl(p);
  if(kind==='rover') G=createRover(p);
  if(kind==='car') K=createCar(p);
  if(kind==='dash') K=createDash(p);
  if(kind==='strike') j=createStrike(p);
  if(kind==='valkyrie') jet=createValkyrie(p);
  if(kind==='delivery') post=createDelivery([x,base,z],[0,0,0],course?0:Math.PI);
  if(kind==='taxi') cab=createTaxi(p,[0,0,0],course?0:Math.PI);
  if(kind==='palm') palm=createPalm(p);
  if(kind==='vacuum') bot=park([x,base,z],course?0:Math.PI);
  if(GARAGE) { // no jobs here: the dock and the stops are put far out of the way
    if(kind==='vacuum') bot=park([900,0,900],0,{p:[0,0,0],v:[0,0,0],yaw:0});
    for(const q of [kind==='delivery'&&post,kind==='taxi'&&cab]) if(q) { q.home=[9e3,0,9e3]; q.yaw=0; }
  }
  tidy();
  once={}; beams.length=wake.length=0;
  last4.fill(null); line.visible=spot.visible=near.visible=false;
  wide=steered=bend=shake=look=swing=nod=0;
  tilt=kind==='valkyrie'?0:-.16; open=dist=HOME[kind]; trail.set(...p);
  if(kind==='delivery') { look=post.yaw+2.5; tilt=-.2; }
  if(kind==='taxi') { look=cab.yaw+2.5; tilt=-.17; }
  if(kind==='palm') tilt=-.62;
  if(kind==='vacuum') { look=bot.yaw+2.45; tilt=-.24; }
  if(GARAGE && kind!=='valkyrie') { look=0; tilt=kind==='palm'?-.4:-.2; }
  next=lap=0; mark(); clock?.reset();
  for (const button of gates) button.setAttribute('aria-pressed',String(button.value===zone));
}
addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey) return; if (/^(Space|Arrow|Backspace)/.test(e.code)) e.preventDefault(); sound(); if (!e.repeat) press(e.code); keys.add(e.code); }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
let drag = false; const aim = e => { steered = 1.2; look -= e.movementX * .0026; tilt = clamp(tilt - e.movementY * .0022, -1.3, top()); }; canvas.addEventListener('pointerdown', e => { sound(); drag = true; try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {} }); addEventListener('pointerup', () => drag = false); addEventListener('blur', () => drag = false); addEventListener('pointermove', e => { if (drag || document.pointerLockElement === canvas) aim(e); }); canvas.addEventListener('wheel', e => { e.preventDefault(); dist = clamp(dist * Math.exp(e.deltaY * .0012), kind === 'valkyrie' ? 6.2 : kind === 'car' ? 4.1 : kind === 'vacuum' ? 1 : kind === 'prowl' || kind === 'delivery' ? 1.6 : kind === 'palm' ? .5 : 2.6, 14); }, { passive: false });
let au = null; function sound() { if (au) { au.A.resume(); return; } const A = new AudioContext(), f = A.createBiquadFilter(), g = A.createGain(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0; f.connect(g).connect(A.destination); const o = [1, 1.013, 2.02].map((k, i) => { const q = A.createOscillator(), v = A.createGain(); q.type = i === 2 ? 'triangle' : 'sawtooth'; v.gain.value = .3; q.connect(v).connect(f); q.start(); return [q, k]; }); // Attenuate the complete vehicle mix after compression, including one-shots.
  const cars = A.createGain();
  cars.gain.value = .21;
  cars.connect(A.destination);
  au = { A, f, g, o, cars }; }
// ---- the crawl drone: swapping, its legs, the leap line, dust, and its footsteps
const C = made('crawl'); scene.add(C.root); C.root.visible = false; const V = a => new T.Vector3(...a), line = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ color: 0x31577b }), 60), dotAt = new T.Matrix4(), spot = new T.Mesh(new T.RingGeometry(.62, .74, 40), new T.MeshBasicMaterial({ color: 0x31577b, side: T.DoubleSide })); line.frustumCulled = false; line.visible = spot.visible = false; scene.add(line, spot);
const DUST = 160, dust = Array.from({ length: DUST }, () => ({ p: [0, -99, 0], v: [0, 0, 0], t: 0 })), dg = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(DUST * 3), 3)), puffs = new T.Points(dg, new T.PointsMaterial({ color: 0xe6dfd2, size: .085, transparent: true, opacity: .75 })); puffs.frustumCulled = false; scene.add(puffs); let di = 0, taps = 0;
function kick(p, n, v, k) { const q = dust[di = (di + 1) % DUST], j = () => (Math.random() - .5) * k; q.p = add(p, n, .03); q.v = add(add(mul(v, .35), n, .5 + Math.random() * k * .6), [j(), j(), j()]); q.t = .35 + Math.random() * .35; }
// sparks: short bright streaks that fall and bounce
const SPARKS = 140, embers = Array.from({ length: SPARKS }, () => ({ p: [0, -99, 0], v: [0, 0, 0], t: 0 })), eg = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(SPARKS * 6), 3)).setAttribute('color', new T.BufferAttribute(new Float32Array(SPARKS * 6), 3)), glints = new T.LineSegments(eg, new T.LineBasicMaterial({ vertexColors: true, toneMapped: false })); glints.frustumCulled = false; scene.add(glints); let ei = 0, lit = 0;
function spark(p, v, big = 1) { const q = embers[ei = (ei + 1) % SPARKS], j = k => (Math.random() - .5) * k; q.p = add(p, [j(.1), j(.1), j(.1)], big); q.v = [v[0] * (.35 + Math.random() * .5) + j(5) * big, v[1] * .3 + (1 + Math.random() * 3.5) * big, v[2] * (.35 + Math.random() * .5) + j(5) * big]; q.t = .18 + Math.random() * .45; lit = 1; }
function flicker(dt) { if (!lit) return; lit = 0; const P = eg.attributes.position, C = eg.attributes.color; embers.forEach((q, i) => { if (q.t > 0) { q.t -= dt; q.v[1] -= 18 * dt; q.p = add(q.p, q.v, dt); const f = floorAt(boxes, q.p[0], q.p[2]) + .01; if (q.p[1] < f) { q.p[1] = f; q.v[1] *= -.4; } lit = 1; } const on = q.t > 0, e = on ? add(q.p, q.v, -.022) : q.p, h = Math.min(1, Math.max(0, q.t) * 4); P.setXYZ(i * 2, ...(on ? q.p : [0, -99, 0])); P.setXYZ(i * 2 + 1, ...(on ? e : [0, -99, 0])); C.setXYZ(i * 2, 1, .45 + .45 * h, .12 + .5 * h * h); C.setXYZ(i * 2 + 1, .9 * h, .30 * h, .04); }); P.needsUpdate = C.needsUpdate = true; }
function knock(f, gain, sec) { if (!au || quiet) return; const { A } = au, t = A.currentTime, n = A.createBufferSource(), l = A.createBiquadFilter(), g = A.createGain(); au.noise ??= (() => { const b = A.createBuffer(1, A.sampleRate * .3, A.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; return b; })(); n.buffer = au.noise; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = 1.6; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + sec); n.connect(l).connect(g).connect(driving(kind) || kind === 'rover' ? au.cars : A.destination); n.start(t, Math.random() * .1); n.stop(t + sec); }
const HELP = {
  taxi:[['W S','drive, brake, reverse'],['A D','steer all four wheels'],['Hold Shift','faster'],['Space','handbrake slide'],['Stop in the ring','pick up or drop off'],['E','open the canopy'],['Mouse','look (click first)'],['C','cabin camera'],['Scroll','distance'],['P','repair'],['R','restart'],['M','mute']]
    .map(([k,t])=>`<span><b>${k}</b> ${t}</span>`).join(''),
  palm:[['Space','up, take off'],['Space twice','engine off'],['Shift','down, land'],['WASD','fly'],['E','flip the way you steer'],['F','fast mode'],['Mouse','turn (click first)'],['C','drone camera'],['Scroll','distance'],['P','repair'],['R','restart'],['M','mute']]
    .map(([k,t])=>`<span><b>${k}</b> ${t}</span>`).join(''),
  delivery:[['W S','drive, reverse'],['A D','steer, or turn on the spot'],['Hold Shift','turbo'],['Space','hop'],['Stop in the ring','load or deliver'],['E','open the lid'],['Mouse','look (click first)'],['C','front camera'],['Scroll','distance'],['P','repair'],['R','restart'],['M','mute']]
    .map(([k,t])=>`<span><b>${k}</b> ${t}</span>`).join(''),
  vacuum:[['W S','drive, reverse'],['A D','turn on the spot'],['Hold Shift','turbo'],['Space','hop'],['F','clean by itself'],['E','back to the dock'],['Mouse','look (click first)'],['C','front camera'],['Scroll','distance'],['P','repair'],['R','restart'],['M','mute']]
    .map(([k,t])=>`<span><b>${k}</b> ${t}</span>`).join(''),
  valkyrie:[['Hold Space','launch and accelerate'],['Mouse','aim'],['A D','turn'],['W S','nose down / up'],['Hold Q E','roll right round'],['X','loop'],
    ['Shift','air brake and land'],['F','toggle boost'],['C','nose camera'],['P','repair'],['R','reset'],['M','mute']]
    .map(([k,t])=>`<span><b>${k}</b> ${t}</span>`).join(''),
  car: [['W / ↑','throttle'],['Shift / S / ↓','brake, then reverse'],['A D / ← →','steer'],['Space','tap in a turn to drift'],['Hold F','overtake'],['C','hood camera'],['Mouse','orbit'],['P','repair'],['R','reset'],['M','mute']].map(([k,t])=>`<span><b>${k}</b> ${t}</span>`).join(''), dash: [['W', 'throttle'], ['S', 'brake, reverse'], ['A D', 'steer'], ['Space', 'handbrake, tap it in a turn to drift'], ['Shift', 'boost'], ['Hold E', 'crouch, let go to hop'], ['Mouse', 'look (click first)'], ['C', 'nose camera'], ['Scroll', 'distance'], ['P', 'repair'], ['R', 'restart'], ['M', 'mute']].map(([k, t]) => `<span><b>${k}</b> ${t}</span>`).join(''), rover: [['W S', 'drive, reverse'], ['A D', 'steer'], ['F', 'boost'], ['Shift', 'handbrake slide'], ['Hold Space', 'crouch, let go to jump'], ['E', 'pick up, drop'], ['Mouse', 'look (click first)'], ['C', 'cab camera'], ['Scroll', 'distance'], ['P', 'repair'], ['R', 'restart'], ['M', 'mute']].map(([k, t]) => `<span><b>${k}</b> ${t}</span>`).join(''), scout: $('#keys').innerHTML, crawl: [['WASD', 'walk and climb'], ['Hold Space', 'crouch and aim, let go to leap'], ['Hold Shift', 'run'], ['X', 'let go of the wall'], ['Mouse', 'look and aim (click first)'], ['F', 'toggle run'], ['C', 'drone camera'], ['Scroll', 'distance'], ['P', 'repair'], ['R', 'restart'], ['M', 'mute']].map(([k, t]) => `<span><b>${k}</b> ${t}</span>`).join(''), prowl: [['WASD', 'walk and trot'], ['Hold Shift', 'run'], ['X', 'stalk low'], ['F', 'toggle run'], ['Hold Space', 'crouch and aim, let go to pounce'], ['Mouse', 'look and aim (click first)'], ['C', 'eye camera'], ['Scroll', 'distance'], ['P', 'repair'], ['R', 'restart'], ['M', 'mute']].map(([k, t]) => `<span><b>${k}</b> ${t}</span>`).join(''), strike: [['Hold Space', 'booster, take off'], ['F', 'mega speed, once at top speed; again for ultra'], ['Mouse', 'point where to fly (click first)'], ['A D', 'turn'], ['W S', 'nose down, nose up'], ['Hold Q E', 'roll right round'], ['X', 'loop'], ['Shift', 'air brake'], ['C', 'nose camera'], ['Scroll', 'distance'], ['P', 'repair'], ['R', 'restart'], ['M', 'mute']].map(([k, t]) => `<span><b>${k}</b> ${t}</span>`).join('') };
const HOME = { valkyrie: 12.8, scout: 4.6, crawl: 2.8, strike: 7.5, prowl: 3.4, rover: 5.2, dash: 6.4, car: 7.5, vacuum: 2.6, delivery: 3.5, palm: .85, taxi: 7.4 };
function pick(k) { if (k === kind || !Object.hasOwn(HOME,k)) return; if (fallen) { stand(fallen, GROUND[kind]()); fallen = null; } const was = kind, v = [d.vx, d.vy, d.vz], ground = was === 'valkyrie' ? jet.landed : was === 'scout' ? d.landed : was === 'crawl' ? c.grip && c.n[1] > .9 : was === 'prowl' ? m.grip : was === 'rover' ? G.grip : was === 'vacuum' ? bot.grip : was === 'delivery' ? post.grip : was === 'taxi' ? cab.grip : was === 'palm' ? palm.landed : driving(was) ? K.grip : j.landed; d.off = false; tap = -1e9; let p = [d.x, d.y, d.z]; if (was === 'crawl') p = add(c.p, c.n, .9); if (was === 'rover' && G.load) { G.load.held = false; G.load.rest = 0; G.load = null; }
  if (k === 'crawl') c = createCrawl([p[0], Math.max(p[1], CRAWL.height), p[2]], v, [-Math.sin(d.yaw), 0, -Math.cos(d.yaw)]);
  else if (k === 'valkyrie') {
    const base=floorAt(boxes,p[0],p[2]);
    p[1]=Math.max(base+VALKYRIE.belly,p[1]);
    const parked=(ground || p[1]-base<1.5) && Math.hypot(...v)<2;
    if(parked && p[1]-base<1.5)p[1]=base+VALKYRIE.belly;
    jet=createValkyrie(p,d.yaw,v,parked);
    look=jet.yaw;
    tilt=0;
    open=HOME.valkyrie;
    trail.set(...p);
  }
  else if (k === 'strike') { const y = was === 'scout' ? look : d.yaw; look = was === 'crawl' || was === 'rover' || driving(was) ? look : y; if (ground) j = createStrike(p, [0, -1, 0], look, false), j.slide = true; else j = createStrike(p, [-Math.sin(look) * STRIKE.start, 0, -Math.cos(look) * STRIKE.start], look, false); wake.length = 0; }
  else if (k === 'palm') { const V0 = Math.hypot(...v), still = ground && V0 < 3, q = Math.min(1, PALM.sport.speed / (V0 || 1)), base = under(boxes, p[0], p[2], p[1] + .3); palm = createPalm([p[0], still ? base + PALM.clear : Math.max(base + .3, p[1]), p[2]], still ? [0, 0, 0] : v.map(e => e * q), still ? look : d.yaw, still); tilt = still ? -.62 : -.3; once = {}; open = HOME.palm; steered = 0; }
  else if (k === 'taxi') { const base = under(boxes, p[0], p[2], p[1] + .3), V0 = Math.hypot(...v), q = Math.min(1, TAXI.fast / (V0 || 1)), still = ground && V0 < 3, yaw = still && !course ? Math.PI : still ? d.yaw : look;
    cab = createTaxi([p[0], still ? base + TAXI.ride : Math.max(base + TAXI.ride, p[1]), p[2]], still ? [0, 0, 0] : v.map(e => e * q), yaw); cab.home = course ? [starts[zone][0], floorAt(boxes, ...starts[zone]), starts[zone][1]] : [p[0], 0, p[2]]; if (still) look = yaw + 2.5; tilt = -.17; once = {}; open = HOME.taxi; steered = 0; last4.fill(null); }
  else if (k === 'delivery') { const base = under(boxes, p[0], p[2], p[1] + .3), V0 = Math.hypot(...v), q = Math.min(1, 15 / (V0 || 1)), still = ground && V0 < 3, yaw = still && !course ? Math.PI : still ? d.yaw : look;
    post = createDelivery([p[0], still ? base : Math.max(base, p[1] - .5), p[2]], v.map(e => e * q), yaw); post.home = course ? [starts[zone][0], floorAt(boxes, ...starts[zone]), starts[zone][1]] : [p[0], 0, p[2]]; if (still) look = yaw + 2.5; tilt = -.2; once = {}; open = HOME.delivery; steered = 0; }
  else if (k === 'vacuum') { // on the ground and slow: it starts in its dock right here. Otherwise it carries on moving and the dock waits at the start
    const base = under(boxes, p[0], p[2], p[1] + .3), still = ground && Math.hypot(...v) < 3, q = Math.min(1, VACUUM.turbo / (Math.hypot(...v) || 1));
    if (still) { bot = park([p[0], base, p[2]], course ? d.yaw : Math.PI); look = bot.yaw + 2.45; tilt = -.24; }
    else { const [x, z] = course ? starts[zone] : [0, 0]; bot = park([x, floorAt(boxes, x, z), z], 0, { p: [p[0], Math.max(base, p[1] - .5), p[2]], v: v.map(e => e * q), yaw: look }); tilt = -.2; }
    once = {}; open = HOME.vacuum; steered = 0;
  }
  else if (k === 'prowl') { const q = Math.min(1, 20 / (Math.hypot(...v) || 1)); m = createProwl([p[0], Math.max(p[1], PROWL.stand), p[2]], v.map(e => e * q), d.yaw); }
  else if (k === 'rover') { const q = Math.min(1, 24 / (Math.hypot(...v) || 1)); once = {}; G = createRover([p[0], Math.max(p[1], ROVER.ride), p[2]], v.map(e => e * q), look); }
  else if (k === 'car') {
    const scale = Math.min(1, 85 / (Math.hypot(...v) || 1));
    K = createCar([p[0], Math.max(RIDE, p[1]), p[2]], mul(v,scale), look);
    wide = steered = 0;
    tilt = -.145;
    open = HOME.car;
  }
  else if (k === 'dash') { const q = Math.min(1, 40 / (Math.hypot(...v) || 1)); beams.length = 0; K = createDash([p[0], Math.max(p[1], DASH.ride), p[2]], v.map(e => e * q), look); tilt = -.15; }
  else { d = create(p[0], Math.max(p[1], TUNE.clear), p[2]); const q = Math.min(1, 25 / (Math.hypot(...v) || 1)); [d.vx, d.vy, d.vz] = v.map(e => e * q); d.landed = false; d.power = .55; d.yaw = look; }
  $('#dial').hidden = !driving(k); $('#dial').classList.toggle('gt',k === 'car'); near.visible = false; kind = k; fallen = null; circle = 0; mend(true); tilt = Math.min(tilt, top()); dist = HOME[k]; lift = -.2; bend = 0; line.visible = spot.visible = false; for (const b of document.querySelectorAll('#pick button[value]')) b.setAttribute('aria-pressed', b.value === k); $('#keys').innerHTML = HELP[k]; }
for (const b of document.querySelectorAll('#pick button[value]')) b.onclick = () => { pick(b.value); b.blur(); };
const sight = () => { const f = eye.getWorldDirection(new T.Vector3()).toArray(), o = eye.position.toArray(); const from = add(o, f, fpv ? .2 : open + .4), p = [d.x, d.y, d.z], h = ray(boxes, from, f, 90); if (h && away(h.p, p) < 3) { /* standing by an edge: aim past it, not at your own feet */ const q = add(h.p, f, 1.6); if (q[1] > .3 && !boxes.some(b => q[0] > b.x0 && q[0] < b.x1 && q[1] > b.y0 && q[1] < b.y1 && q[2] > b.z0 && q[2] < b.z1)) return { o: q, d: f }; } return { o: from, d: f }; };
function prowl(dt) { const s = walkingControls(dt), act = { ...s, jump: !!(s.jump || space()), aim: sight() }; for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { crawl(c, act, boxes, dt / n); time += dt / n; if (c.hit) { shake = Math.min(1, shake + c.hit * .025); knock(170, Math.min(.5, .06 + c.hit * .02), .16); for (const L of c.legs) for (let j = 0; j < Math.min(9, c.hit * .6); j++) kick(add(c.p, add(L.foot, c.p, -1), .9), c.n, c.v, 2.4); } }
  limbs(c, boxes, dt, time); if (c.taps !== taps) { taps = c.taps; knock(1500 + Math.random() * 900, .035, .035); } if (c.slip && c.grip) { for (const L of c.legs) if (Math.random() < dt * 28) kick(L.foot, c.n, c.v, 1.2); if (Math.random() < dt * 30) knock(700, .05, .06); } c.plan = c.grip && c.charge > 0 ? plan(c, boxes, sight()) : null; [d.x, d.y, d.z] = c.p; [d.vx, d.vy, d.vz] = c.v; d.roll = 0; d.yaw = Math.atan2(-c.b[0], -c.b[2]); }
const VK=made('valkyrie');
scene.add(VK.root);
VK.root.visible=false;
let jet=null;
function pilotJet(dt){
  const s=sticks(dt),was=[d.x,d.y,d.z];
  const burning=jet.burning,parked=jet.landed;
  look-=s.r*2*dt;
  // Keep sustained turn input from wrapping behind the jet at high speed.
  const yawError=look-jet.yaw;
  look=jet.yaw+clamp(Math.atan2(Math.sin(yawError),Math.cos(yawError)),-1.1,1.1);
  tilt=clamp(tilt-s.f*1.12*dt,-1.19,1.05);
  const loopNow=!!once.loop; once.loop=false;
  flyValkyrie(jet,{look,tilt,roll:has('KeyQ')-has('KeyE'),loop:loopNow,air:s.air,steer:fit.steer,power:!!(s.jump||space()),
    brake:!!(s.drop||has('ShiftLeft','ShiftRight'))},boxes,dt);
  time+=dt;
  [d.x,d.y,d.z]=jet.p;
  [d.vx,d.vy,d.vz]=jet.v;
  d.yaw=jet.yaw; d.roll=jet.roll;
  if(jet.burning && !burning){
    knock(78,.23,.44);
    knock(1450,.055,.2);
  } else if(parked && !jet.landed) knock(155,.12,.24);
  shake=Math.max(shake,.045*jet.thrust+.06*jet.boost+.29*jet.ignition);
  if(!parked && jet.landed){
    knock(115,.1,.14);
    for(let i=0;i<12;i++)kick([d.x,d.y-.58,d.z],[0,1,0],jet.v,2);
  }
  if(jet.hit>4) {
    shake=Math.max(shake,Math.min(.55,jet.hit*.01));
    knock(125,.085,.09);
    for(let i=0;i<16;i++)kick(jet.p,[0,1,0],jet.v,3);
  }
  lap1(was);
}
function jetCamera(dt,rush) {
  const {pitch,yaw,roll}=jet;
  if(fpv){
    eye.rotation.set(pitch,yaw,roll);
    eye.position.set(0,.06,-4.3).applyQuaternion(eye.quaternion).add(V(jet.p));
    return;
  }
  const idle=1-clamp(jet.speed/24,0,1);
  const heading=yaw-.63*idle;
  const elevation=(jet.loop?0:pitch*.91)-.205-.12*idle; // in a loop the camera stays level and watches it go round
  back.set(Math.sin(heading)*Math.cos(elevation),-Math.sin(elevation),Math.cos(heading)*Math.cos(elevation));
  v.copy(trail);v.y+=.5;
  const radius=behind(v,back,dist*frame.far);
  open+=(radius-open)*(radius<open?1:ease(7,dt));
  eye.position.copy(v).addScaledVector(back,open);
  if(eye.position.distanceTo(VK.body.position)<4.65)VK.root.visible=false;
  eye.rotation.set(elevation-.017,heading,0);
}
// A quiet filtered rush underneath the motor tone. Start it once and fade
// the gain on throttle changes, camera switches, mute and vehicle swaps.
function jetAudio(rush){
  const A=au.A;
  if(!au.turbine){
    const source=A.createBufferSource(), filter=A.createBiquadFilter(), out=A.createGain();
    source.buffer=A.createBuffer(1,A.sampleRate*2,A.sampleRate);
    const samples=source.buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    source.loop=true;
    filter.type='lowpass';
    filter.Q.value=.7;
    out.gain.value=0;
    source.connect(filter).connect(out).connect(A.destination);
    source.start();
    au.turbine={filter,out};
  }
  const {filter,out}=au.turbine;
  const active=kind==='valkyrie' && !jet.landed && !quiet && !document.hidden;
  const level=active ? (.022*jet.thrust+.024*jet.boost+.016*rush)*(fpv?.65:1) : 0;
  out.gain.setTargetAtTime(level,A.currentTime,.065);
  if(active)filter.frequency.setTargetAtTime(320+470*jet.thrust+610*jet.boost+260*rush,A.currentTime,.04);
}
function jetStatus() {
  const mode=jet.landed?'Hold Space to launch':jet.brake>.4?'Air brake':
    jet.burning?'Boost':jet.launch>0?'Launching':jet.fast?'Boost armed':jet.thrust>.46?'Thrust':'Cruise';
  const altitude=Math.max(0,d.y-floorAt(boxes,d.x,d.z)-VALKYRIE.belly);
  return `Valkyrie    ${mode}    ${altitude.toFixed(1)} m AGL    ${Math.round(jet.speed*3.6)} km/h${lapText()}`;
}
// ---- the strike drone: flying it, its flaps, flame and wing-tip trails
const J = made('strike'); scene.add(J.root); J.root.visible = false; const wake = [], TRAIL = 90, wp = new Float32Array(TRAIL * 12), wc = new Float32Array(TRAIL * 16), wg = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(wp, 3)).setAttribute('color', new T.BufferAttribute(wc, 4)), wakes = new T.LineSegments(wg, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); wakes.frustumCulled = false; wakes.visible = false; scene.add(wakes);
let circle = 0; // how far round a loop is, 0 when not in one
const rolling360 = () => has('KeyE') - has('KeyQ');
function soar(dt) { const s = sticks(dt), m = j.mega; look -= s.r * 1.3 * dt; if (once.loop && fit.air.lift < .62) once.loop = false; tilt = clamp(tilt - s.f * .9 * dt, -1.3, top()); const quick = Math.hypot(...j.v); if (once.loop && !circle && !j.landed && !j.slide && quick > 26) circle = Math.asin(clamp(j.f[1], -1, 1)) || 1e-6; once.loop = false; let turn0 = 0; if (circle) { turn0 = clamp(80 / Math.max(20, quick), 1.15, 1.8) * (circle > Math.PI ? 1.25 : 1); circle += turn0 * dt; if (circle > Math.PI * 2 || j.hit > 4 || j.landed || j.slide) { circle = 0; tilt = 0; } } const act = { look, tilt: circle || tilt, loop: circle ? turn0 : 0, air: s.air, roll: rolling360(), boost: !!(s.jump || space() || circle), brake: !!(s.drop || has('ShiftLeft', 'ShiftRight')), mega: !!sport && fit.power > .8, ultra: sport === 2 }, was = [d.x, d.y, d.z]; for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { j.fuel = 1; j.empty = false; glide(j, act, boxes, dt / n, windAt(...j.p, time)); if (j.lit) { shake = 1; knock(j.ultra ? 45 : 70, j.ultra ? 1 : .7, j.ultra ? .9 : .5); knock(1800, .15, .3); } time += dt / n; if (j.hit > 1) { shake = Math.min(1, shake + j.hit * .05); knock(120, Math.min(.6, .08 + j.hit * .03), .28); for (let q = 0; q < 24; q++) kick(add(j.p, [(Math.random() - .5) * 2.4, -.3, (Math.random() - .5) * 2]), [0, 1, 0], j.v, 3); } }
  if (j.slide && Math.hypot(...j.v) > 2) { for (let q = 0; q < 3; q++) kick(add(add(j.p, side(j), (Math.random() - .5) * 1.6), [0, -.38, 0]), [0, 1, 0], j.v, 1.6); if (Math.random() < dt * 40) knock(420, .06, .08); } shake = Math.max(shake, j.fire * (.12 + j.blue * .14), j.stalled ? .3 : 0); if (!act.boost || act.brake || m && !j.mega) sport = false; [d.x, d.y, d.z] = j.p; [d.vx, d.vy, d.vz] = j.v; d.yaw = Math.atan2(-j.f[0], -j.f[2]); d.roll = Math.asin(clamp(side(j)[1], -1, 1)); lap1(was); }
function fly(dt) { J.root.visible = !fpv; poseStrike(J, j, dt);
  if (dt) { wake.unshift({ a: V(J.tips[0]).applyMatrix4(J.body.matrix).toArray(), b: V(J.tips[1]).applyMatrix4(J.body.matrix).toArray(), k: j.landed || j.slide ? 0 : clamp((Math.abs(j.g) - 1.3) * .35, 0, .8) + j.fire * .25 }); wake.length = Math.min(wake.length, TRAIL + 1); } for (let i = 0; i < TRAIL; i++) { const p = wake[i], q = wake[i + 1]; for (const [n, w] of [[0, 'a'], [1, 'b']]) for (const [m, z, at] of [[0, p, i], [1, q || p, i + 1]]) { const o = (i * 4 + n * 2 + m); wp.set(z ? z[w] : [0, -99, 0], o * 3); wc.set([1, 1, 1, z ? z.k * (1 - at / (TRAIL + 1)) : 0], o * 4); } } wg.attributes.position.needsUpdate = wg.attributes.color.needsUpdate = true; }
function guide(P, from, end, n) { line.visible = spot.visible = !!P; if (P) { const far = p => Math.max(1, Math.hypot(p[0] - eye.position.x, p[1] - eye.position.y, p[2] - eye.position.z) / 9); let at = 0, was = from, gone = 0; for (const p of P.path) { gone += Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]); was = p; if (gone > (at + 2) * .8 * (1 + at * .03) && at < 60) line.setMatrixAt(at++, dotAt.makeScale(...Array(3).fill(.035 * far(p))).setPosition(...p)); } line.count = at; line.instanceMatrix.needsUpdate = true; if (P.end) spot.scale.setScalar(Math.max(1, far(P.end) * .45)); line.material.color.set(P.sure ? 0xff8a1f : 0x31577b); spot.material.color.copy(line.material.color); spot.visible = !!P.end; if (P.end) { spot.position.copy(V(end)); spot.lookAt(spot.position.clone().add(V(n))); } } }
// ---- the prowl drone: four feet, a bending back, a head that looks where you look
const Q = made('prowl'); scene.add(Q.root); Q.root.visible = false; let steps = 0;
function stalk(dt) { const s = walkingControls(dt), act = { ...s, jump: !!(s.jump || space()), low: s.drop, aim: sight() }; for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { prowlStep(m, act, boxes, dt / n); time += dt / n; if (m.hit > 1) { shake = Math.min(1, shake + m.hit * .02); knock(140, Math.min(.45, .05 + m.hit * .018), .18); for (const L of m.legs) for (let q = 0; q < Math.min(7, m.hit * .45); q++) kick([L.foot[0], m.floor, L.foot[2]], [0, 1, 0], m.v, 1.8); } }
  feet(m, boxes, dt); const V0 = Math.hypot(m.v[0], m.v[2]); if (m.taps !== steps) { steps = m.taps; knock(900 + Math.random() * 500, m.low > .5 ? .012 : .03 + V0 * .003, .05); if (V0 > 8) for (const L of m.legs) if (L.down) kick(L.foot, [0, 1, 0], mul(m.v, -.3), 1.2); } if (m.slip && m.grip) { for (const L of m.legs) if (Math.random() < dt * 34) kick(L.foot, [0, 1, 0], m.v, 1.4); if (Math.random() < dt * 30) knock(600, .05, .07); }
  m.plan = m.grip && m.charge > 0 ? pounce(m, boxes, sight()) : null; [d.x, d.y, d.z] = m.p; [d.vx, d.vy, d.vz] = m.v; d.yaw = m.yaw; d.roll = m.roll * .5; }
function pace(dt) { Q.root.visible = !fpv; poseProwl(Q, m, look, tilt, dt);
  guide(m.plan, m.p, m.plan?.end && add(m.plan.end, [0, 1, 0], .05), [0, 1, 0]); lift += ((m.charge > 0 ? .3 : -.03) - lift) * ease(7, dt); }
// Give range props local finishes without recolouring shared vehicle parts.
const whites=[0xf7f8f9,0xb4bfc8,0xd7dfe6].map(color=>new T.MeshLambertMaterial({color}));
function whiteProp(group) {
  let i=0;
  group.traverse(o=>{if(o.isMesh) o.material=whites[(i++)%whites.length];});
  return group;
}
const THINGS = [['crate', -2.6, -4], ['crate', -3.3, -4.2, 0, .4], ['crate', -2.95, -4.1, .58, .2], ['barrel', 3, -4.2], ['barrel', 3.7, -3.9], ['chest', 4.2, -6], ['can', 2.2, -3], ['can', 2.5, -2.8], ['can', -1.9, -2.8], ['can', -5.6, -8, 1.1], ['can', -6.4, -8, 1.1], ['can', 5.6, -8, 1.1], ['can', 6.4, -8, 1.1], ['crate', -9.5, -24, 2]];
function createCourse() {
  const group=new T.Group(), boxes=chamberBounds();
  group.name='Obstacle course';
  const track=buildObstacles(group,boxes);
  drawCircuit(track);
  const rings=RINGS.map(([x,y,z,a])=>{
    const m=new T.Mesh(new T.TorusGeometry(3.2,.16,12,56),new T.MeshToonMaterial({color:0xd6dde4}));
    m.position.set(x,y,z);
    m.rotation.y=-a;
    m.castShadow=true;
    group.add(m);
    return m;
  });
  const props=THINGS.map(([k,x,z,y=0,a=0])=>createProp(k,[x,z],y,a));
  const shapes=props.map(o=>whiteProp(buildProp(o)));
  group.add(...shapes);
  const targets=[[-3, -14], [3, -15], [-7, -20], [7, -21], [-1.5, -26], [12, -26], [4, -32], [-6, -34], [0, -42], [9, -44]].map(([x,z])=>{
    const l=Math.hypot(x,z), o={p:[x,1.45,z],n:[-x/l,0,-z/l],r:.45,down:0,a:0};
    o.m=buildTarget(o);
    group.add(whiteProp(o.m.g));
    return o;
  });
  return {group,boxes,props,shapes,targets,rings,clock:lapClock(track)};
}
function tidy() {
  props.forEach((o,i)=>{
    const [k,x,z,y=0,a=0]=THINGS[i];
    Object.assign(o,createProp(k,[x,z],y,a));
  });
  for(const o of targets) o.a=o.down=0;

}
const near = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2, 2, 2)), new T.LineBasicMaterial({ color: 0xff8a1f })); near.visible = false; scene.add(near);
const dummy = new T.Object3D();
function fell(o) { if (o.down > 0) return; o.down = 5; knock(2300, .3, .25); }
function updateSmoke(dt) { for (const o of smoke) { o.t = Math.max(0, o.t - dt); const k = 1 - o.t / o.life; o.m.visible = o.t > 0; if (!o.t) continue; o.v = mul(o.v, Math.exp(-dt * 2.5)); o.p = add(add(o.p, o.v, dt), [0, .22, 0], dt); o.m.position.fromArray(o.p); o.m.scale.setScalar((.10 + k * .75) * (o.big || 1)); o.m.material.opacity = (o.thick || .26) * (1 - k) * Math.min(1, k * 8); } }
const haze = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), a = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, '#ffffffff'); a.addColorStop(1, '#ffffff00'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })(), smoke = Array.from({ length: 70 }, () => { const m = new T.Sprite(new T.SpriteMaterial({ map: haze, color: 0xe9ebea, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return { m, p: [0, 0, 0], v: [0, 0, 0], t: 0, life: 1 }; }); let si = 0;
function world(dt) { for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { stepProps(props, boxes, dt / n); for (const o of props) { if (o.hit > 1.5) { knock(o.kind === 'can' ? 1700 : o.kind === 'barrel' ? 420 : 260, Math.min(.35, o.hit * .035), .12); if (o.hit > 3) for (let q = 0; q < 5; q++) kick(add(o.p, [0, 1, 0], -o.size[1]), [0, 1, 0], o.v, 1.6); } if (!o.held && Math.hypot(...o.v) > 2.5) for (const g of targets) if (away(o.p, g.p) < g.r + o.r) fell(g); } } for (const g of targets) g.down = Math.max(0, g.down - dt); }
function updateProps(dt) { props.forEach((o, i) => { shapes[i].position.fromArray(o.p); shapes[i].quaternion.fromArray(o.q); shapes[i].visible = !(fpv && o.held); }); for (const o of targets) { o.a += ((o.down > 0 ? 1.5 : 0) - o.a) * ease(o.down > 0 ? 16 : 5, dt); o.m.plate.rotation.x = -o.a; } }
// ---- the rover drone: driving it, tyre marks and smoke, and drawing its legs and arm
const Y = made('rover'); scene.add(Y.root); Y.root.visible = false; Y.body.rotation.order = Y.cab.rotation.order = 'YXZ'; const SKIDS = 900, skid = new T.InstancedMesh(new T.PlaneGeometry(.13, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x26282a, transparent: true, opacity: .42, depthWrite: false }), SKIDS); skid.frustumCulled = false; skid.count = 0; scene.add(skid); let laid = 0; const last4 = [null, null, null, null];
function drive(dt) { const s = sticks(dt), was = [d.x, d.y, d.z], act = { ...s, jump: !!(s.jump || space()), slide: !!(s.drop || has('ShiftLeft', 'ShiftRight')), grab: !!once.grab }; once.grab = false; steered = Math.max(0, steered - dt); if (!steered && Math.abs(swing) < .05 && Math.abs(G.u) > 1) look += Math.atan2(Math.sin(G.yaw - look), Math.cos(G.yaw - look)) * ease(G.u < 0 ? .0 : 2.6, dt); // the camera swings round behind it unless you are looking about
  for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { const h = G.hands; rove(G, { ...act, look }, boxes, props, dt / n); time += dt / n; act.grab = false; if (h !== G.hands) knock(G.hands === 'hold' ? 520 : 900, .12, .07); if (G.sprung) { knock(300, .3, .2); for (const L of G.legs) for (let q = 0; q < 4; q++) kick(L.foot, [0, 1, 0], G.v, 1.6); } if (G.hit > 1.5) { shake = Math.min(1, shake + G.hit * .02); knock(110, Math.min(.5, .05 + G.hit * .025), .22); for (const L of G.legs) for (let q = 0; q < Math.min(7, G.hit * .6); q++) kick(L.foot, [0, 1, 0], G.v, 2); } if (G.bump > 1.5) { shake = Math.min(1, shake + G.bump * .04); knock(180, Math.min(.6, .08 + G.bump * .04), .2); } }
  wheels(G, boxes, dt); tracks(G, 1, 1, dt); if (G.legs.some(L => L.slip > 3) && Math.random() < dt * 22) knock(1100 + Math.random() * 500, .05, .12);
  [d.x, d.y, d.z] = G.p; [d.vx, d.vy, d.vz] = G.v; d.yaw = G.yaw; d.roll = G.roll * .3; lap1(was); }
const tracks = (c, wide, thick, dt) => { c.legs.forEach((L, i) => { if (L.slip > 2.5 && dt) { if (Math.random() < dt * 40 * thick) puff(add(L.foot, [0, .08, 0]), add(mul(c.v, .25), [0, .4, 0]), .9 * thick); const a = last4[i]; if (a) { const e = add(L.foot, a, -1), l = Math.hypot(...e); if (l > .12 && l < 5 && Math.abs(e[1]) < .1) { dummy.position.fromArray(add(add(a, e, .5), [0, .012 + i * .0006, 0])); dummy.rotation.set(0, Math.atan2(e[0], e[2]), 0); dummy.scale.set(wide, 1, l); dummy.updateMatrix(); dummy.scale.set(1, 1, 1); skid.setMatrixAt(laid++ % SKIDS, dummy.matrix); skid.count = Math.min(laid, SKIDS); skid.instanceMatrix.needsUpdate = true; last4[i] = [...L.foot]; } else if (l >= 5) last4[i] = [...L.foot]; } else last4[i] = [...L.foot]; } else last4[i] = null; }); };
const puff = (p, v, life, { dark = 1, big = 1, fire } = {}) => { const o = smoke[si = (si + 1) % smoke.length]; o.p = [...p]; o.v = v; o.t = o.life = life; o.big = big; o.thick = fire ? .8 : .26 + (1 - dark) * .35; fire ? o.m.material.color.set(0xff8a2e) : o.m.material.color.setRGB(.8 * dark, .82 * dark, .82 * dark); };
function ride(dt) { const c = G; Y.root.visible = true; Y.cab.visible = !fpv; poseRover(Y, c, tilt, dt);
  near.visible = !!c.near && !fpv && Math.abs(c.u) < 4; if (c.near) { near.position.fromArray(c.near.p); near.quaternion.fromArray(c.near.q); near.scale.fromArray(c.near.size.map(v => v + .03)); } }
const lerp = (a, b, k) => a + (b - a) * k;
// ---- the dash drone: racing it, its dials, light trails and drawing it
const GT = made('car');
scene.add(GT.root);
GT.root.visible = false;
const U = made('dash'); scene.add(U.root); U.root.visible = false; U.body.rotation.order = 'YXZ'; const beams = [], BEAM = 46, bp = new Float32Array(BEAM * 2 * 6 * 3), bc = new Float32Array(BEAM * 2 * 6 * 4), bg = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(bp, 3)).setAttribute('color', new T.BufferAttribute(bc, 4)), ribbon = new T.Mesh(bg, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); ribbon.frustumCulled = false; ribbon.visible = false; scene.add(ribbon); let reach = 0, wide = 0;
function race(dt) { const s = pedals(dt), was = [d.x, d.y, d.z]; steered = Math.max(0, steered - dt); for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) {
    if (kind === 'car') driveCar(K, s, boxes, props, dt / n);
    else { K.fuel = 1; K.dry = false; dash(K, s, boxes, props, dt / n); }
    time += dt / n; if (K.pop > 0) { knock(150, .16, .09); knock(950, .05, .05); shake = Math.min(1, shake + .05); } if (K.pop < 0) knock(230, .08, .08); if (K.fired) { knock(90, .5, .35); knock(1800, .12, .25); shake = Math.min(1, shake + .22); wide = 1; } if (K.sprung) { knock(300, .25, .18); for (const L of K.legs) for (let q = 0; q < 4; q++) kick(L.foot, [0, 1, 0], K.v, 1.6); } if (K.hit > 2) { shake = Math.min(1, shake + K.hit * .025); knock(100, Math.min(.55, .05 + K.hit * .03), .24); for (const L of K.legs) for (let q = 0; q < Math.min(7, K.hit * .6); q++) kick(L.foot, [0, 1, 0], K.v, 2); } if (K.bump > 1.5) { shake = Math.min(1, shake + K.bump * .04); knock(170, Math.min(.7, .08 + K.bump * .04), .25); } }
  K.held = s.slide;
  if (kind === 'dash') rollers(K, boxes, dt);
  tracks(K, 2.6, 1.5, dt);
  if (kind === 'dash' && K.boost > .4 && K.grip && Math.random() < dt * 30) kick(add(K.p, [Math.sin(K.yaw) * 1.6, -.5, Math.cos(K.yaw) * 1.6]), [0, 1, 0], mul(K.v, .4), 2.4);
  // the camera follows the way it is going rather than the way it points, so a slide is seen from the side
  if (!steered && (K.u > 1.5 || (kind === 'car' && K.u < -1.5))) { const go = K.u < 0 ? K.yaw : Math.atan2(-K.v[0], -K.v[2]), off = Math.atan2(Math.sin(go - K.yaw), Math.cos(go - K.yaw)), to = K.yaw + clamp(off, -1, 1) * .72; look += Math.atan2(Math.sin(to - look), Math.cos(to - look)) * ease(5.5, dt); tilt += (-.15 - tilt) * ease(1.2, dt); } wide *= Math.exp(-dt * 2.6);
  [d.x, d.y, d.z] = K.p; [d.vx, d.vy, d.vz] = K.v; d.yaw = K.yaw; d.roll = -clamp(K.w * K.u * .012, -.35, .35); shake = Math.max(shake, clamp((K.u - 34) / 26, 0, 1) * .10 + K.boost * .05); lap1(was); }
function sprint(dt) {
  const c = K;
  if (kind === 'car') {
    GT.root.visible = true;
    poseCar(GT,c);
    dial(c);
    return;
  }
  U.root.visible = true; poseDash(U, c, time, dt);
  if (dt) { beams.unshift({ q: [-1, 1].map(e => at(c, [e * .61, .16, 1.13])), k: clamp(c.boost * .9 + (c.slip > .4 ? .35 : 0), 0, 1) }); beams.length = Math.min(beams.length, BEAM + 1); } for (let i = 0; i < BEAM; i++) { const p = beams[i], q = beams[i + 1] || p; for (const e of [0, 1]) { const o = (i * 2 + e) * 18, a = p ? p.q[e] : [0, -99, 0], b = q ? q.q[e] : a, h = .045, f = j => .55 * (1 - j / BEAM) ** 1.6, ka = p ? p.k * f(i) : 0, kb = q ? q.k * f(i + 1) : 0; [[a, -h, ka], [b, -h, kb], [b, h, kb], [a, -h, ka], [b, h, kb], [a, h, ka]].forEach(([w, y, k], n) => { bp.set([w[0], w[1] + y, w[2]], o + n * 3); bc.set([.36, .22, 1, k], (o / 3 + n) * 4); }); } } bg.attributes.position.needsUpdate = bg.attributes.color.needsUpdate = true; ribbon.visible = true;
  dial(c);
}
function dial(c) {
  const S = $('#dial').style; S.setProperty('--rev', clamp(c.rpm / REV.red, 0, 1)); S.setProperty('--fuel', c.fuel); $('#dial').classList.toggle('hot', c.rpm > 7700); $('#dial').classList.toggle('ready', c.heat > .45); $('#gear').textContent = c.u < -.5 ? 'R' : c.gear + 1; $('#kmh').textContent = Math.round(Math.hypot(c.v[0], c.v[2]) * 3.6); }
function drift(dt) { dust.forEach((q, i) => { if (q.t > 0) { q.t -= dt; q.v = add(mul(q.v, Math.exp(-dt * 3)), [0, -3, 0], dt); q.p = add(q.p, q.v, dt); if (q.t <= 0) q.p = [0, -99, 0]; } dg.attributes.position.setXYZ(i, ...q.p); }); dg.attributes.position.needsUpdate = true; }
function pose(dt) { C.root.visible = !fpv; poseCrawl(C, c);
  guide(c.plan, c.p, c.plan?.end && add(c.plan.end, c.plan.n, .05 - field(boxes, c.plan.end).near), c.plan?.n);
  lift += (((c.charge > 0 ? .55 : -.2) * CRAWL_SIZE) - lift) * ease(7, dt); }
// ---- the vacuum bot: its dock, the dust on the floor, and the small sounds it makes
const N = made('vacuum'), HUB = buildDock(DOCK), dirt = buildDust(); let bot = null, nibble = 0; for (const o of [N.root, HUB.root, dirt]) { o.visible = false; scene.add(o); }
function park(p, yaw, moving) { const home = createVacuum(p, { yaw }), o = moving ? createVacuum(moving.p, { v: moving.v, yaw: moving.yaw, dock: home.dock }) : home; scatter(o, boxes); dirt.paint(o); return o; }
function tidyUp(dt) { const s = sticks(dt); if (fit.dead || hurts.parts.some(p => p.gone && p.type === 'eye')) once.clean = once.home = false; if (!fit.suck) once.clean = false; const act = { f: s.f, r: s.r, turbo: running() && fit.power > .7, hop: !!(s.jump || space()), clean: once.clean, home: once.home }, was = bot.mode, full = bot.empty; once = {}; sport = false;
  for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { sweep(bot, act, boxes, props, dt / n); act.clean = act.home = false; time += dt / n; if (bot.sprung) knock(420, .16, .12); if (bot.hit > 1.5) { shake = Math.min(1, shake + bot.hit * .012); knock(210, Math.min(.35, .04 + bot.hit * .025), .14); } if (bot.bump > .8) { shake = Math.min(1, shake + bot.bump * .015); knock(260, Math.min(.4, .05 + bot.bump * .025), .13); } nibble += bot.ate; }
  if (nibble && Math.random() < dt * 40) { knock(1900 + Math.random() * 1800, Math.min(.05, .012 + nibble * .003), .03); nibble = 0; }
  if (bot.mode === 'docked' && was !== 'docked') { knock(520, .16, .07); shake = Math.min(1, shake + .05); } if (bot.empty > 0) { if (Math.random() < dt * 40) knock(480 + Math.random() * 260, .07, .12); }
  if (!steered && Math.abs(swing) < .05 && bot.mode !== 'docked' && Math.abs(bot.u) > .6) { look += Math.atan2(Math.sin(bot.yaw - look), Math.cos(bot.yaw - look)) * ease(bot.mode === 'drive' ? 3.4 : 1.6, dt); tilt += (-.27 - tilt) * ease(1.2, dt); } steered = Math.max(0, steered - dt);
  [d.x, d.y, d.z] = bot.p; d.y += LIFT.vacuum; [d.vx, d.vy, d.vz] = bot.v; d.yaw = bot.yaw; d.roll = 0; }
function vacuumShow() { N.root.visible = !fpv; HUB.root.visible = dirt.visible = true; poseVacuum(N, bot); poseDock(HUB, bot, time); dirt.show(bot); }
const vacuumStatus = v => `${bot.empty > 0 ? 'Emptying the bin' : bot.mode === 'docked' ? 'In the dock' : bot.mode === 'home' ? 'Going back to the dock' : bot.mode === 'clean' || bot.mode === 'leave' && bot.then === 'clean' ? 'Cleaning by itself' : !bot.grip ? 'In the air' : bot.turbo > .5 ? 'Turbo' : v < .2 ? 'Ready' : 'Vacuuming'}   ${Math.round(v * 3.6)} km/h   ${bot.total ? Math.floor(100 * (1 - bot.left / bot.total)) : 100}% clean`;
// ---- the delivery bot: its round of parcels, the marked stops, and its sounds
const X = made('delivery'), PAD = buildStop(), LEFT = buildParcel(); let post = null; for (const o of [X.root, PAD.g, LEFT]) { o.visible = false; scene.add(o); }
function courier(dt) { const s = sticks(dt), act = { f: s.f, r: s.r, turbo: running() && fit.power > .7, hop: !!(s.jump || space()), lid: once.lid }; once = {};
  for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { deliver(post, act, boxes, props, dt / n); act.lid = false; time += dt / n; if (post.sprung) knock(300, .2, .14); if (post.hit > 1.5) { shake = Math.min(1, shake + post.hit * .015); knock(130, Math.min(.4, .05 + post.hit * .03), .18); } if (post.bump > .8) { shake = Math.min(1, shake + post.bump * .02); knock(180, Math.min(.45, .06 + post.bump * .03), .16); } if (post.event) knock({ open: 900, load: 240, drop: 210, shut: 420 }[post.event], .16, post.event === 'open' ? .06 : .10); }
  if (!steered && Math.abs(swing) < .05 && Math.abs(post.u) > .6) { look += Math.atan2(Math.sin(post.yaw - look), Math.cos(post.yaw - look)) * ease(3.2, dt); tilt += (-.2 - tilt) * ease(1.2, dt); } steered = Math.max(0, steered - dt);
  [d.x, d.y, d.z] = post.p; d.y += LIFT.delivery; [d.vx, d.vy, d.vz] = post.v; d.yaw = post.yaw; d.roll = 0; }
function courierShow() { X.root.visible = !fpv; poseDelivery(X, post); poseStop(PAD, post, time); poseLeft(LEFT, post); }
function whereIs(q) { if (!q.stop) return ''; const x = q.p[0] - q.stop[0], z = q.p[2] - q.stop[2], a = Math.atan2(x, z) - look, turn = Math.atan2(Math.sin(a), Math.cos(a)); return `${Math.round(Math.hypot(x, z))} m ${Math.abs(turn) < .3 ? 'ahead' : Math.abs(turn) > 2.6 ? 'behind you' : turn > 0 ? 'to the left' : 'to the right'}`; }
function courierStatus(v) { const q = post;
  return `${q.wait > 0 ? q.stage === 'fetch' ? 'Loading' : 'Delivering' : `${q.stage === 'fetch' ? 'Pick up a parcel' : 'Deliver the parcel'}, ${whereIs(q)}`}   ${Math.round(v * 3.6)} km/h   ${q.done} delivered`; }
// ---- the taxi: its fares, its stops, and its sounds
const CAB = made('taxi'), STAND = buildStand(), WAITING = buildRider(), GONE = buildRider(); let cab = null; for (const o of [CAB.root, STAND.g, WAITING.root, GONE.root]) { o.visible = false; scene.add(o); }
function chime(...notes) { if (!au || quiet) return; const { A } = au; notes.forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + i * .11; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .45); o.connect(g).connect(A.destination); o.start(t); o.stop(t + .5); }); }
function hail(dt) { const s = sticks(dt), was = [d.x, d.y, d.z], act = { f: s.f, r: s.r, sport: running() && fit.power > .7, slide: !!(s.jump || space()), lid: once.lid }; once = {};
  for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { driveTaxi(cab, act, boxes, props, dt / n); act.lid = false; time += dt / n; if (cab.hit > 1.5) { shake = Math.min(1, shake + cab.hit * .02); knock(95, Math.min(.5, .05 + cab.hit * .03), .24); for (const L of cab.legs) for (let q = 0; q < Math.min(6, cab.hit * .6); q++) kick(L.foot, [0, 1, 0], cab.v, 2); } if (cab.bump > 1.2) { shake = Math.min(1, shake + cab.bump * .035); knock(150, Math.min(.6, .08 + cab.bump * .04), .24); } if (cab.event === 'open') knock(520, .08, .28); if (cab.event === 'shut') { knock(210, .22, .10); knock(700, .06, .06); } if (cab.event === 'load') chime(660, 880); if (cab.event === 'paid') chime(784, 988, 1319); }
  tracks(cab, 2.4, 1.3, dt); if (cab.slip > .35 && Math.random() < dt * 26) knock(900 + Math.random() * 400, .06, .12);
  if (!steered && Math.abs(swing) < .05 && Math.abs(cab.u) > 1) { const back = cab.u < -1 ? 0 : 1, to = cab.yaw; look += Math.atan2(Math.sin(to - look), Math.cos(to - look)) * ease(3.4 * back, dt); tilt += (-.17 - tilt) * ease(1.2, dt); } steered = Math.max(0, steered - dt);
  [d.x, d.y, d.z] = cab.p; [d.vx, d.vy, d.vz] = cab.v; d.yaw = cab.yaw; d.roll = clamp(-cab.w * cab.u * .008, -.2, .2); lap1(was); }
function hailShow() { CAB.root.visible = !fpv; poseTaxi(CAB, cab); poseStand(STAND, cab, time); const o = cab.who, far = o ? Math.hypot(o.p[0] - d.x, o.p[2] - d.z) : 0; poseRider(WAITING, o?.mode === 'wait' ? o : null, time, cab.stage === 'call' && far > 5 && far < 45 ? 1 : 0); poseRider(GONE, cab.left, time, cab.left && cab.left.t < .3 ? 1 : 0); }
function hailStatus(v) { const q = cab, say = { call: `Pick up a passenger, ${whereIs(q)}`, board: 'Passenger getting in', ride: `Drop off, ${whereIs(q)}   ${q.stars.toFixed(1)} stars`, leave: q.who?.mode === 'gone' ? `Paid $${q.fare}${q.quick ? ', quick trip' : ''}` : 'Passenger getting out' }[q.stage]; return `${say}   ${Math.round(v * 3.6)} km/h   $${q.money} earned`; }
// ---- the palm drone: a toy you fly like the Scout, with flips
const TOY = made('palm'); let palm = null, close1 = false; TOY.root.visible = false; scene.add(TOY.root);
function toy(dt) { const s = sticks(dt), was = [d.x, d.y, d.z]; s.flip = once.flip; once = {}; for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { flyPalm(palm, s, boxes, dt / n); s.flip = false; time += dt / n; if (palm.hit > .8) { shake = Math.min(.5, shake + palm.hit * .012); knock(1300, Math.min(.3, .04 + palm.hit * .02), .07); } if (palm.event === 'flip') knock(700, .10, .30); if (palm.event === 'land') knock(900, .08, .06); }
  if (!steered && Math.hypot(palm.v[0], palm.v[2]) > .6) tilt += (-.3 - tilt) * ease(1.4, dt); steered = Math.max(0, steered - dt); [d.x, d.y, d.z] = palm.p; [d.vx, d.vy, d.vz] = palm.v; d.yaw = palm.yaw; d.roll = palm.roll * .5; lap1(was); }
// it is so small that the sun's shadow has to be drawn finer around it
function finer(on) { if (on === close1) return; if (GARAGE) { close1 = on; puffs.material.size = on ? .014 : .085; return; } close1 = on; const r = on ? 5 : 45; Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); sun.shadow.normalBias = on ? .002 : .018; puffs.material.size = on ? .014 : .085; sun.shadow.camera.updateProjectionMatrix(); }
// how far back the camera can sit: a ball pushed back from the vehicle, past thin things (boom.js). Moves p if the point it turns round is itself in something
function behind(p, d1, far) { const h = boom(boxes, [d.x, d.y, d.z], p.toArray(), d1.toArray(), far, BALL[kind] ?? .4); p.fromArray(h.p); return h.t; } const BALL = { palm: .1, vacuum: .22, prowl: .3, delivery: .3 };
// how far it is to the next solid thing that way
function room(p, v, far) {
  if (course) {
    const hit=ray(boxes,p.toArray(),v.toArray(),far);
    return hit ? Math.max(.3,hit.t-.22) : far;
  }
  let m = far; for (const b of boxes) { let a = 0, z = far; for (const [k, lo, hi] of [['x', b.x0, b.x1], ['y', b.y0, b.y1], ['z', b.z0, b.z1]]) { if (Math.abs(v[k]) < 1e-6) { if (p[k] < lo || p[k] > hi) { a = 1; z = 0; break; } continue; } let u = (lo - p[k]) / v[k], w = (hi - p[k]) / v[k]; if (u > w) [u, w] = [w, u]; a = Math.max(a, u); z = Math.min(z, w); } if (a < z && a > 0) m = Math.min(m, a - .25); } if (v.y < 0) m = Math.min(m, (p.y - .2) / -v.y); return Math.max(.6, m); }
const v = new T.Vector3(), back = new T.Vector3(); let bend = 0, open = 4.6;
// loose things in the way of those that do not push them by themselves: size and weight
const BULK = { scout: [.6, 9], palm: [.15, .4], crawl: [.62 * CRAWL_SIZE, 12], prowl: [.32, 45], strike: [.95, 160], valkyrie: [1.6, 4000] };
function jostle(dt) { const b = BULK[kind]; if (!b || !props.length) return; const o = kind === 'palm' ? palm : kind === 'crawl' ? c : kind === 'prowl' ? m : kind === 'strike' ? j : kind === 'valkyrie' ? jet : null; if (kind === 'prowl' && m.climb) return; const p = o ? [...o.p] : [d.x, d.y, d.z], v = o ? [...o.v] : [d.vx, d.vy, d.vz], feet = (kind === 'crawl' || kind === 'prowl') && o.grip, hit = shove(props, p, v, b[0], b[1], dt, feet); if (o) { o.p = p; o.v = v; } else { [d.x, d.y, d.z] = p; [d.vx, d.vy, d.vz] = v; } if (hit > .3) shake = Math.min(1, shake + hit * .03); }
// ---- damage: every vehicle is made of parts. A crash hurts the ones on the side that struck, and what they did for it goes with them
// ---- in the Garage: the first picture is exactly the one the screen was showing, and from there the camera swings round behind the drone
let from = null, swung = 1, moving = false; const NEW = new T.Matrix4(), LOOK = new T.Quaternion(), turned = new T.Quaternion(), mid0 = new T.Vector3(), off = new T.Vector3(), clean = new Set();
const toward = p => LOOK.setFromRotationMatrix(NEW.lookAt(p, mid0, T.Object3D.DEFAULT_UP));
function arrive(dt) { if (from && moving) swung = Math.min(1, swung + dt / 1.1); if (!from || swung >= 1) { if (from) { eye.clearViewOffset(); from = null; } return open1.follow(d, eye); }
  const k = swung * swung * swung * (swung * (swung * 6 - 15) + 10), mix = (a, b) => a + (b - a) * k; mid0.set(d.x, d.y + from.up, d.z); off.copy(eye.position).sub(mid0); const r = off.length(), pitch = Math.asin(clamp(off.y / r, -1, 1)), yaw = Math.atan2(off.x, off.z), q = turned.copy(toward(eye.position)).invert().multiply(eye.quaternion).clone(), tan = f => Math.tan(f * Math.PI / 360);
  let sweep = yaw - from.yaw; sweep -= Math.PI * 2 * Math.round(sweep / Math.PI / 2); const Y = from.yaw + sweep * k, P = mix(from.pitch, pitch), R = Math.exp(mix(Math.log(from.r), Math.log(r))), fov = Math.exp(mix(Math.log(tan(from.fov)), Math.log(tan(eye.fov))));
  eye.position.set(Math.sin(Y) * Math.cos(P), Math.sin(P), Math.cos(Y) * Math.cos(P)).multiplyScalar(R).add(mid0); eye.position.y = Math.max(.02, eye.position.y); eye.quaternion.copy(toward(eye.position)).multiply(turned.copy(from.q).slerp(q, k)); eye.fov = Math.atan(fov) * 360 / Math.PI; const w = innerWidth, h = innerHeight; eye.setViewOffset(w, h, from.off[0] * w * (1 - k), from.off[1] * h * (1 - k), w, h); eye.updateProjectionMatrix(); open1.follow(d, eye, k, from.size * 5); }
// the view the screen had: its camera, and where the drone's middle was in it
function comeFrom(v) { const go = [d.x - v.at[0], d.z - v.at[2]]; open1.shop.lift = v.lift ?? 0; open1.from.value.set(...go); mid0.set(d.x, d.y + v.size * .2, d.z); const p = new T.Vector3(v.p[0] + go[0], v.p[1], v.p[2] + go[1]); off.copy(p).sub(mid0); const r = off.length(); from = { up: v.size * .2, r, pitch: Math.asin(off.y / r), yaw: Math.atan2(off.x, off.z), q: toward(p).clone().invert().multiply(new T.Quaternion(...v.q)), fov: v.fov, off: v.off, size: v.size }; swung = 0; moving = false; }
// the same soft shadow as the screen's, drawn just big enough for this drone
function shade(z) { Object.assign(sun.shadow.camera, { left: -2 * z, right: 2 * z, top: 2 * z, bottom: -2 * z }); sun.shadow.normalBias = .012 * z; sun.shadow.radius = 5; sun.shadow.camera.updateProjectionMatrix(); }
const WRECK = {}, SCRAPS = []; let hurts = createDamage('scout'), fit = fitness(hurts), gasp = 0, drawn = -1, ache = 0;
const space = () => !fit.dead && !(gasp > 0 && (kind === 'strike' || kind === 'valkyrie')) && !!has('Space');
const RIG = { scout: D, palm: TOY, crawl: C, prowl: Q, strike: J, valkyrie: VK, rover: Y, dash: U, car: GT, vacuum: N, delivery: X, taxi: CAB };
function ready(k) { return WRECK[k] ?? finish(readying(k)); }
async function soon(k) { if (!WRECK[k]) await gently(readying(k), () => window.__hurry); return WRECK[k]; }
// the same in steps; if somebody needs it at once halfway through, ready() runs the rest straight away
const GOING = {}; function readying(k) { return GOING[k] ??= (function* () { const M = RIG[k], p = standWhole(k, M); M.root.updateMatrixWorld(true); yield; WRECK[k] = yield* preparing(M.root, PARTS[k], p, partition(k, M.root, PARTS[k].parts, p, groupsOf(k, M), sizeOf(PARTS[k]))); coat(WRECK[k]); return WRECK[k]; })(); }
function mend(quiet1) { const w = ready(kind); if (hurts.kind !== kind) hurts = createDamage(kind); else { if (!quiet1 && !hurts.parts.some(p => p.hurt) && !w.meshes.some(m => m.bent)) return; repair(hurts); } mendShape(w); feel(); gasp = 0; if (bot) bot.jam = false; showDamage(ready(kind), hurts); if (!quiet1) { if (palm && kind === 'palm') palm.off = false; if (kind === 'scout') d.off = false; knock(620, .16, .1); knock(1500, .08, .2); } for (const o of SCRAPS.splice(0)) { scene.remove(o.mesh); o.mesh.geometry.dispose(); } }
// what the sticks still do
function hurt(s) { if (fit.whole) return s; const air = fit.air, up = kind === 'scout' || kind === 'palm'; if (fit.dead) return { ...s, air, f: 0, r: 0, up: 0, jump: false, sport: false, slide: false, drop: kind === 'crawl' ? c.grip && c.n[1] < .7 : s.drop }; const V = Math.hypot(d.vx, d.vy, d.vz), cut = gasp > 0, walks = kind === 'crawl' || kind === 'prowl', limp = walks ? Math.min(1, Math.hypot(s.f, s.r)) : Math.min(1, V / 5), flying = kind === 'strike' || kind === 'valkyrie'; return { ...s, air, cut: cut && up, f: flying || up ? s.f : cut ? 0 : s.f * fit.power, r: up ? s.r : clamp(s.r * fit.steer + fit.pull * limp, -1, 1), sport: s.sport && fit.power > .7 && fit.run, jump: s.jump && !(cut && flying) && fit.leap }; }
// what the damage takes away, told to the vehicle itself
function feel() { fit = fitness(hurts); if (cab) cab.topless = kind === 'taxi' && !fit.lid; if (post) post.topless = kind === 'delivery' && !fit.lid; }
const LIFT = { delivery: .3, vacuum: .1 }, mid3 = () => fallen ? add(fallen.p, axes(fallen.q)[1], -fallen.cg) : [d.x, d.y - (LIFT[kind] || 0), d.z]; // where its own axes start
const frame3 = () => fallen ? axes(fallen.q) : kind === 'crawl' ? [right(c), c.u, c.b] : kind === 'strike' ? [side(j), j.u, j.f] : [[Math.cos(d.yaw), 0, -Math.sin(d.yaw)], [0, 1, 0], [-Math.sin(d.yaw), 0, -Math.cos(d.yaw)]];
const inside = a => { const [R, U1, F] = frame3(); return add(add(add(mid3(), R, a[0]), U1, a[1]), F, -a[2]); };
// ---- rolling over: off an edge or hit hard it is a loose body until it is back on its wheels (tumble.js)
let fallen = null, aloft = 0, was0 = 0, hop0 = false, floor0 = 0, shape = [];
const GROUND = { car: () => K, dash: () => K, rover: () => G, taxi: () => cab, delivery: () => post, vacuum: () => bot };
const hull = () => { const w = ready(kind); return outline(w, hurts); };
function flipOver(w, steady = 0) { const q = GROUND[kind](); if (kind === 'rover' && G.load) { G.load.held = false; G.load.rest = 0; G.load = null; G.hands = 'rest'; } fallen = letGo(q, kind, hull(), w); fallen.steady = steady; aloft = 0; }
function offTheEdge(dt, v) { const q = GROUND[kind]?.(); if (!q || q.mode === 'docked') return void (aloft = 0); if (q.grip) { aloft = 0; was0 = q.sprung ? 1 : 0; hop0 = false; floor0 = q.p[1]; return; } if (!driving(kind) && kind !== 'taxi' && (was0 || q.sprung || v[1] > 2.5 && (kind === 'rover' || has('Space')))) hop0 = true; if (hop0 && q.p[1] > floor0 - .8) return; /* a plain hop stays upright */ if (q.sprung) was0 = 1; aloft += dt; const V = Math.hypot(q.v[0], q.v[2]), high = q.p[1] - BODY[kind].ride - under(boxes, q.p[0], q.p[2], q.p[1] + .2); if (aloft < .07 || high < (was0 ? 1.7 : .45)) return; if (aloft === 0) return; const up = v[1] > 1; flipOver(was0 ? [0, q.w || 0, 0] : edgeSpin(q, kind), was0 || up ? 1 : clamp((V - 10) / 25, 0, 1)); }
function falling360(dt) { if (!fallen) return false; const q = GROUND[kind](), s = sticks(dt); world(dt); jostle(dt); time += dt; const press1 = !!(s.jump || space() || once.right); once.right = false; const r = tumble(fallen, { r: s.r, f: s.f < 0 ? s.f : 0, right: press1 && !fit.dead }, boxes, dt); q.p = add(fallen.p, [0, 1, 0], -fallen.cg); q.v = [...fallen.v]; q.grip = false; q.pitch = q.roll = 0; q.yaw = fallen.yaw; q.u = q.s = 0; const n = [d.x, d.y, d.z]; [d.x, d.y, d.z] = q.p; d.y += LIFT[kind] || 0; [d.vx, d.vy, d.vz] = q.v; if (q.legs && kind !== 'rover') for (const L of q.legs) if (L.foot) for (let i = 0; i < 3; i++) L.foot[i] += [d.x, d.y, d.z][i] - n[i]; if (kind === 'taxi') for (const L of q.legs) L.foot[1] = q.p[1] - TAXI.ride + clamp(L.foot[1] - q.p[1] + TAXI.ride, -.12, .12); if (kind === 'rover') for (const L of q.legs) { for (let i = 0; i < 3; i++) L.foot[i] += [d.x, d.y, d.z][i] - n[i]; }
  steered = Math.max(0, steered - dt); if (fallen.hit > 2) { shake = Math.min(1, shake + fallen.hit * .03); knock(120, Math.min(.6, .06 + fallen.hit * .03), .25); } const V = Math.hypot(...q.v); if (r === 'down' && V > 3) { const lo = fallen.points.map(a => inside([a[0], a[1] + fallen.cg, a[2]])).sort((a, b) => a[1] - b[1])[0]; if (Math.random() < dt * 70) spark(lo, [d.vx, d.vy, d.vz], Math.min(1, V / 14)); if (Math.random() < dt * 14) knock(1500 + Math.random() * 900, .07, .1); }
  if (r === 'drive') { const o = fallen; fallen = null; stand(o, q); d.yaw = q.yaw; aloft = -.4; } return true; }
function crash(was, v, held, dt) { const now = [d.vx, d.vy, d.vz], e = add(now, v, -1), l = Math.hypot(...e); if (l < 3 + 150 * dt) return; const legs = kind === 'crawl' ? c : kind === 'prowl' ? m : null; if (legs && (held && !legs.grip || legs.climb)) return; if (kind === 'vacuum' && bot.mode === 'docked') return;
  const n = mul(e, 1 / l), into = -(v[0] * n[0] + v[1] * n[1] + v[2] * n[2]), blow = Math.min(into, l); if (blow < 3) return; const [R, U1, F] = frame3(), dot3 = a => a[0] * n[0] + a[1] * n[1] + a[2] * n[2], s = [-dot3(R), -dot3(U1), dot3(F)], feet = s[1] < -.7 && !(kind === 'scout' && d.off) || !!(legs && !held && legs.grip); injure(blow, s, feet, v); if (!fallen && GROUND[kind] && !feet) thrown(blow, s, n, v); }
// a hard blow low on one side trips it over
function thrown(blow, s, n, v) { const hard = PARTS[kind].tough[1], side = Math.abs(s[0]), k = blow / hard; if (blow < 7 || k * (.35 + side) < .42 || GROUND[kind]().mode === 'docked') return; const q = GROUND[kind](), dir = mul(n, -1), spin1 = Math.min(4.6, k * (side > .5 ? 6.5 : 3)); q.v[1] = Math.max(q.v[1], Math.min(5, 1.5 + k * 4)); flipOver([dir[2] * spin1, (Math.random() - .5) * 2 * k, -dir[0] * spin1]); }
const own = a => { const [R, U1, F] = frame3(), t = b => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return [t(R), t(U1), -t(F)]; }; // a direction in the vehicle's own axes
// the real things around it, as a distance from any point of the body. Only faces that look back at the side s count, so the floor is not a wall
function around(s, noFloor) { const w = ready(kind), far = w.frame.long * .8 + 1, q = mid3(), N = close(boxes, d.x, d.z).filter(b => !b.gone && (b.x0 === undefined || q[0] > b.x0 - far && q[0] < b.x1 + far && q[2] > b.z0 - far && q[2] < b.z1 + far && q[1] > b.y0 - far && q[1] < (b.y1 ?? 1e9) + far)), [R, U1, F] = frame3(), S = s && add(add(mul(R, s[0]), U1, s[1]), F, -s[2]);
  return (x, y, z) => { const p = add(add(add(q, R, x), U1, y), F, -z); let m = 9; const see = (l, n) => { if (l < m && (!S || n[0] * S[0] + n[1] * S[1] + n[2] * S[2] < -.3)) m = l; }; for (const b of N) { const [l, n] = nearest(b, p); if (l < m) see(l, n); } if (!noFloor && (!S || S[1] < -.3)) see(p[1] - floorAt(boxes, p[0], p[2]), [0, 1, 0]); return m; }; }
// rubbing along a wall wears the paint through and throws sparks
// get the others ready right after loading, one at a time, so switching never waits
{ const rest = Object.keys(PARTS), next = async () => { const k = rest.shift(); if (!k) return; lookDown(await soon(k)); setTimeout(next, 40); }; if (!GARAGE) setTimeout(next, 300); }
let rubbed = 0; function rub(dt) { rubbed += dt; const V = Math.hypot(d.vx, d.vy, d.vz); if (rubbed < .05 || V < 3) return; const t = rubbed; rubbed = 0; const w = WRECK[kind], flies = kind === 'scout' || kind === 'strike' || kind === 'valkyrie' || kind === 'palm', near = w && around(null, !flies); if (!near) return;
  const lim = Math.min(.13, w.size * .07), e = lim * .5, flow = own([-d.vx, -d.vy, -d.vz]), done = []; for (const p of w.feel) { const g = near(...p); if (g >= lim || done.length > 2 || done.some(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < w.size * .3)) continue;
    const s = [0, 1, 2].map(k => { const a = [...p], b = [...p]; a[k] += e; b[k] -= e; return near(...b) - near(...a); }), l = Math.hypot(...s); /* s: straight into the wall */ if (l < 1e-6) continue; for (let k = 0; k < 3; k++) s[k] /= l; if (!flies && s[1] < -.7 || Math.abs(flow[0] * s[0] + flow[1] * s[1] + flow[2] * s[2]) > V * .8) continue;
    done.push(p); scratch(w, p, s, flow, t * Math.min(3.2, V * .16), w.size * .26); const at = inside(p); for (let i = 0; i < 1 + V * .08; i++) spark(at, [d.vx, d.vy, d.vz], Math.min(1, w.size)); } if (done.length && Math.random() < .7) knock(1900 + Math.random() * 1500, Math.min(.12, V * .006), .09); }
function injure(blow, s, feet, was = [d.vx, d.vy, d.vz]) { const w = ready(kind), before = hurts.version, along = own(mul(was, -1)), dot = along[0] * s[0] + along[1] * s[1] + along[2] * s[2], hit = feet && blow < hurts.rig.land ? null : smash(w, blow, s, around(s), along.map((e, i) => e - s[i] * dot)), broke = wound(hurts, blow, s, feet, Math.random, hit?.where); if (hit) twist(hurts, hit.parts, w.size); if (hurts.version === before) return; if (hit) { const at = inside(hit.where); for (let i = 0; i < Math.min(26, blow * 1.2); i++) spark(at, was, Math.min(1, w.size)); } knock(240, Math.min(.5, .1 + blow * .012), .25); knock(2600, Math.min(.2, .03 + blow * .005), .12); const S = w.size; for (const i of broke) { const p = hurts.parts[i]; knock(110, .5, .4); knock(1900, .16, .3); shake = Math.min(1, shake + .35); const at0 = inside(p.at); for (let q = 0; q < 10; q++) kick(at0, [0, 1, 0], [d.vx, d.vy, d.vz], 3.5 * Math.min(1, S)); if (!p.gone) continue; const g = piece(w, i); if (!g) continue; const [R, U1, F] = frame3(), out = add(add(mul(R, p.at[0]), U1, p.at[1] * .5), F, -p.at[2]), o = Math.hypot(...out) || 1, big = Math.min(1, S), vol = g.size[0] * g.size[1] * g.size[2]; scene.add(g.mesh);
      const B = { mesh: g.mesh, kind: 'scrap', size: g.size, m: Math.max(.3, vol * 160), r: (g.size[0] + g.size[1] + g.size[2]) / 3, p: g.p, v: add(add([d.vx * .6, Math.max(0, d.vy) + 2.2 * big + 1, d.vz * .6], out, (2.5 * big + 1) / o), [Math.random() - .5, 0, Math.random() - .5], 1.5 * big), w: [0, 0, 0].map(() => (Math.random() - .5) * 16), q: [0, 0, 0, 1], held: false, rest: 0, hit: 0 }; B.I = B.m * (B.size[0] ** 2 + B.size[1] ** 2 + B.size[2] ** 2) * .28 + 1e-6; SCRAPS.push(B); if (SCRAPS.length > 14) { const x = SCRAPS.shift(); scene.remove(x.mesh); x.mesh.geometry.dispose(); } }
  feel(); showDamage(w, hurts); if (fit.dead && kind === 'scout' && !d.off) engine(false); if (fit.dead && kind === 'palm' && !palm.off) engine(false); if (!fit.arm && kind === 'rover' && G.load) { G.load.held = false; G.load.rest = 0; G.load = null; G.hands = 'rest'; } if (!fit.suck && bot && kind === 'vacuum') bot.jam = true; }
// what a hurt vehicle does by itself: coughs, hangs to one side, spins, smokes
let healing = 0; // light damage mends in small steps, each one once the last has been drawn
function heal(dt) { healing += dt; const w = WRECK[kind]; if (healing < .5 || !w || w.todo?.length) return; const left = regrow(hurts, healing); healing = 0; if (!left) return; if (hurts.parts.every(p => !p.hurt)) mendShape(w); else easeBack(w, left); feel(); showDamage(w, hurts); }
function ail(dt) { hurts.since += dt; heal(dt); for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) if (SCRAPS.length) stepProps(SCRAPS, boxes, dt / n); for (const o of SCRAPS) { o.mesh.position.fromArray(o.p); o.mesh.quaternion.fromArray(o.q); if (o.hit > 2) knock(1500, Math.min(.12, o.hit * .01), .08); }
  if (fit.whole) return; gasp = gasp > 0 ? gasp - dt : fit.cough && Math.random() < fit.cough * 1.5 * dt ? .12 + Math.random() * .4 * fit.cough : 0; ache += dt; const [sx, sz] = fit.sag, K1 = { rover: [G, 90, G?.grip], dash: [K, 170, K?.grip], car: [K, 200, K?.grip], delivery: [post, 130, post?.grip], taxi: [cab, 95, cab?.grip] }[kind]; if (K1 && K1[2]) { K1[0].rv -= K1[1] * clamp(sx, -1, 1) * .085 * dt; K1[0].pv += K1[1] * clamp(sz, -1, 1) * .05 * dt; }
  if (fit.scrape && K1?.[2] && Math.hypot(d.vx, d.vz) > 5) { const q = K1[0], k = Math.exp(-.45 * fit.scrape * dt); q.v[0] *= k; q.v[2] *= k; if ('u' in q) q.u *= k; } // a corner with no wheel drags along the ground
  const S = WRECK[kind].size, V = Math.hypot(d.vx, d.vz); for (const p of hurts.parts) { if (p.hurt > .5 && Math.random() < dt * (VITAL.has(p.type) ? 16 : 5) * (p.hurt - .35)) { const a = inside(p.gone ? mul(p.at, .75) : p.at), hot = (p.type === 'engine' || p.type === 'core') && p.hurt > .85; puff(a, [d.vx * .25 + (Math.random() - .5) * .4, .8 * Math.min(1, S) + .3, d.vz * .25 + (Math.random() - .5) * .4], .8 + Math.random() * .9, { dark: 1 - p.hurt * .8, big: Math.min(1.3, S) }); if (hot && Math.random() < .6) puff(a, [d.vx * .5, .7, d.vz * .5], .28, { fire: true, big: Math.min(1, S) * .6 }); }
    if (p.gone && (p.type === 'wheel' || p.type === 'caster' || p.type === 'leg') && V > 1.5 && Math.abs(d.vy) < 3 && Math.random() < dt * 40) { const a = inside(p.at); a[1] = Math.max(floorAt(boxes, a[0], a[2]), a[1] - p.r[1]) + .03; kick(a, [0, 1, 0], mul([d.vx, 0, d.vz], .5), 2); if (Math.random() < .25) knock(1700 + Math.random() * 900, .06, .07); } } }
// the small plan of its parts in the corner
const panel = $('#parts'); function chart() { if (drawn === hurts.version + kind || WRECK[kind]?.todo?.length) return; drawn = hurts.version + kind; const c = drawParts(ready(kind), hurts); if (panel.firstChild !== c) panel.replaceChildren(c); panel.hidden = false; }
function advance(dt) { const was = [d.x, d.y, d.z], v = [d.vx, d.vy, d.vz], k = kind, held = kind === 'crawl' ? c.grip : kind === 'prowl' ? m.grip : false, climb = kind === 'prowl' && m.climb; if (fit.dead || !fit.arm) once.grab = false; if (!falling360(dt)) { move(dt); offTheEdge(dt, v); } if (k === kind && !climb) { crash(was, v, held, dt); rub(dt); } ail(dt); }
function move(dt) { world(dt); jostle(dt); if(kind==='valkyrie') return pilotJet(dt); if (kind === 'rover') return drive(dt); if (kind === 'vacuum') return tidyUp(dt); if (kind === 'delivery') return courier(dt); if (kind === 'taxi') return hail(dt); if (kind === 'palm') return toy(dt); if (driving(kind)) return race(dt); if (kind === 'crawl') return prowl(dt); if (kind === 'strike') return soar(dt); if (kind === 'prowl') return stalk(dt); const s = sticks(dt), was = [d.x, d.y, d.z]; for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { d.ground=floorAt(boxes,d.x,d.z);
    step(d, s, d.off ? falling : close(boxes,d.x,d.z), dt / n, time += dt / n); if (d.hit) shake = Math.min(1, shake + d.hit * .06); } lap1(was); }
function lapText() { return course && zone==='range' ? `   Ring ${next + 1} of ${rings.length}${best ? `   Best ${best.toFixed(1)} s` : ''}` : ''; }
function lap1(was) { if (!course) return; const R = rings[next], q = R.position, nx = Math.sin(R.rotation.y), nz = Math.cos(R.rotation.y), a = (was[0] - q.x) * nx + (was[2] - q.z) * nz, b = (d.x - q.x) * nx + (d.z - q.z) * nz; if (a * b <= 0 && a !== b && Math.hypot(d.x - q.x, d.y - q.y, d.z - q.z) < 3.3) { if (next === 0) lap = time; next = (next + 1) % rings.length; if (next === 0) { const t = time - lap; best = best ? Math.min(best, t) : t; } mark(); } }
function carStatus(c,speed) {
  const status = !c.grip ? 'Airborne' : c.slip > .24 ? `Drifting  ${Math.round(Math.abs(c.angle)*180/Math.PI)}°`
    : c.brake > .8 ? 'Braking' : c.held ? 'Handbrake' : c.boost > .55 ? 'Overtake'
    : speed < .3 ? 'Ready' : c.u < 0 ? 'Reverse' : 'Drive';
  return `Vector GT    ${status}    ${Math.round(c.rpm/10)*10} rpm`;
}
function show(dt) {
  if (WRECK[kind]) carryOn(WRECK[kind], 7), setDown(WRECK[kind], ...frame3(), mid3()); flicker(dt);
  chart(); const blind = $('#static').style; blind.opacity = fpv ? Math.min(.85, fit.blind * (.55 + .4 * Math.sin(time * 9) ** 2)) : 0; blind.backgroundPosition = `0 ${Math.round(Math.random() * 90)}px`;
  VK.root.visible=kind==='valkyrie' && !fpv;
  if(kind==='valkyrie')poseValkyrie(VK,jet,time);
  D.root.position.set(d.x, d.y, d.z); D.root.rotation.y = d.yaw; D.body.rotation.set(d.pitch, 0, d.roll); D.gimbal.rotation.x = clamp(tilt, -1.3, .4); spin += d.power * 46 * dt; D.rotors.forEach(r => r.spin.rotation.y = spin * r.way); D.haze.opacity = clamp((d.power - .3) * .45, 0, .22); D.root.visible = !fpv && kind === 'scout'; C.root.visible = J.root.visible = Q.root.visible = Y.root.visible = U.root.visible = GT.root.visible = ribbon.visible = false; puffs.visible = true; wakes.visible = kind === 'strike'; if (kind === 'crawl') pose(dt); if (kind === 'strike') fly(dt); if (kind === 'prowl') pace(dt); N.root.visible = HUB.root.visible = dirt.visible = false; if (kind === 'vacuum') vacuumShow(); X.root.visible = PAD.g.visible = LEFT.visible = false; if (kind === 'delivery') courierShow(); CAB.root.visible = STAND.g.visible = WAITING.root.visible = GONE.root.visible = false; if (kind === 'taxi') hailShow(); finer(kind === 'palm'); TOY.root.visible = kind === 'palm' && !fpv; if (kind === 'palm') posePalm(TOY, palm, dt, tilt); if (kind === 'rover') ride(dt); if (driving(kind)) sprint(dt); updateProps(dt); updateSmoke(dt); drift(dt);
  const speed = Math.hypot(d.vx, d.vz), rush = clamp(kind==='valkyrie' ? jet.speed/VALKYRIE.fast : kind === 'strike' ? (Math.hypot(speed, d.vy) - 20) / 65 : kind === 'car' ? speed / OVERDRIVE : kind === 'dash' ? speed / 58 : kind === 'vacuum' ? speed / 17 : kind === 'delivery' ? speed / 15 : kind === 'taxi' ? speed / TAXI.fast : kind === 'palm' ? speed / PALM.sport.speed : speed / TUNE.sport.speed, 0, 1); trail.lerp(v.set(d.x, d.y, d.z), ease(kind==='valkyrie' ? 85 : kind === 'strike' ? 32 : kind === 'prowl' ? 12 : kind === 'rover' || kind === 'vacuum' || kind === 'delivery' ? 16 : kind === 'car' ? 58 : kind === 'dash' ? 34 : kind === 'taxi' ? 26 : kind === 'palm' ? 22 : 9, dt)); shake *= Math.exp(-dt * 6); bend += (d.roll * .18 - bend) * ease(5, dt); eye.rotation.set(0, 0, 0); eye.rotation.order = 'YXZ';
  frame.step(dt,kind,rush,kind==='strike'?j.blue*.3+j.over*.12:kind==='valkyrie'?jet.boost:driving(kind)?K.boost:kind==='rover'?G.boost:kind==='vacuum'?bot.turbo:kind==='delivery'?post.turbo:kind==='taxi'?cab.rush:0,fpv,(a,far)=>room(v.set(d.x,d.y+.1,d.z),back.set(...a),far));
  if(kind==='valkyrie')jetCamera(dt,rush);
  else if (fpv && kind === 'crawl') { eye.position.copy(V(place(c, [0, .12 * CRAWL_SIZE, -.8 * CRAWL_SIZE]))); eye.rotation.set(tilt, look, 0); }
  else if (fpv && kind === 'prowl') { eye.position.copy(V(at(m, EYE))); eye.rotation.set(tilt, look, 0); }
  else if (fpv && kind === 'rover') { eye.position.copy(V(at(G, [0, .62, -.98]))); eye.rotation.set(tilt + G.pitch * .6, look, G.roll * .6); }
  else if (fpv && kind === 'taxi') { eye.position.copy(V(onTaxi(cab, [0, 1.50, -.95]))); eye.rotation.set(tilt * .6 + cab.pitch, look, cab.roll * .6); }
  else if (fpv && kind === 'delivery') { eye.position.copy(V(onBot(post, [0, 1.0, -.62]))); eye.rotation.set(tilt * .6 + post.pitch, look, post.roll * .6); }
  else if (fpv && kind === 'vacuum') { eye.position.copy(V(onBot(bot, [0, .21, -.66]))); eye.rotation.set(tilt * .5 + bot.pitch, look, 0); }
  else if (fpv && kind === 'car') {
    eye.position.copy(V(at(K, [0, .52, -1.09])));
    eye.rotation.set(-.08 + K.pitch*.7, K.yaw, K.roll*.55);
  }
  else if (fpv && kind === 'dash') { eye.position.copy(V(at(K, [0, .72, -.75]))); eye.rotation.set(tilt + .10 + K.pitch * .6, look, K.roll * .6); }
  else if (fpv && kind === 'strike') { eye.position.copy(V(add(add(j.p, j.f, 1.5), j.u, .1))); eye.up.copy(V(j.u)); eye.lookAt(V(add(add(j.p, j.f, 30), j.u, .1))); eye.up.set(0, 1, 0); }
  else if (fpv && kind === 'palm') { eye.position.copy(V(palm.p)).add(v.set(0, 0, -.11).applyAxisAngle(T.Object3D.DEFAULT_UP, palm.yaw)); eye.position.y += .02; eye.rotation.set(tilt * .5 + palm.pitch * .25, palm.yaw, palm.roll * .4); }
  else if (fpv) { eye.position.set(d.x, d.y, d.z).add(v.copy(D.eye).applyAxisAngle(T.Object3D.DEFAULT_UP, d.yaw)); eye.rotation.set(tilt, d.yaw, 0); }
  else { const orbit = tilt > 0 && (kind === 'crawl' || kind === 'prowl' || kind === 'rover' || kind === 'vacuum' || kind === 'delivery' || kind === 'taxi' || driving(kind)) ? tilt * .12 : tilt; /* looking up: the camera stays behind instead of sinking into the ground */ back.set(Math.sin(look) * Math.cos(orbit), -Math.sin(orbit), Math.cos(look) * Math.cos(orbit)); v.copy(trail); v.y += kind === 'vacuum' ? .14 + (bot.mode === 'docked' ? .21 : 0) : kind === 'palm' ? .05 : kind === 'prowl' || kind === 'delivery' ? .33 : .55; if (kind === 'strike') v.y += .7; if (kind === 'rover') v.y += .75; if (kind === 'dash') v.y += .62; if (kind === 'taxi') v.y += .45; if (kind === 'car') v.y += .15 + rush * .24; if (kind === 'prowl') v.y += lift; if (kind === 'crawl') { v.y += lift - .55 * (1 - CRAWL_SIZE); v.addScaledVector(V(c.u), .3 * CRAWL_SIZE); } const far = dist * frame.far, r = behind(v, back, far); open += (r - open) * (r < open ? 1 : ease(4, dt)); eye.position.copy(v).addScaledVector(back, open); eye.rotation.set(tilt - .02, look, bend); }
  eye.rotation.z += Math.sin(time * 71) * shake * .03; eye.rotation.x += Math.sin(time * 57) * shake * .02; eye.fov = kind==='valkyrie' ? (fpv?75:48)+rush*16+jet.boost*2+jet.ignition*4 : kind === 'car' ? (fpv ? 74 : 43) + rush * (fpv ? 13 : 21) + K.boost * 3 : (fpv ? 74 : 58) + rush * (kind === 'dash' ? 20 : 16) + (kind === 'dash' ? K.boost * 6 + wide * 7 : 0); eye.updateProjectionMatrix(); if (GARAGE) { HUB.root.visible = PAD.g.visible = LEFT.visible = STAND.g.visible = WAITING.root.visible = GONE.root.visible = false; } else keepCameraInside(eye);
  eye.position.y=Math.max(eye.position.y,floorAt(boxes,eye.position.x,eye.position.z)+.16);
  if (GARAGE) arrive(dt);
  timing(); sun.target.position.set(d.x, d.y, d.z); sun.position.copy(sun.target.position).add(SUN);
  if(au && (kind==="valkyrie" || au.turbine)) jetAudio(rush);
  if (au) { if (driving(kind) || au.motor) (au.motor ??= engineSound(au.A, au.cars)).update(K, driving(kind) && !quiet && !document.hidden, dt); const t = au.A.currentTime, h = kind === 'taxi' ? 64 + Math.abs(cab.u) * 6.5 + cab.rush * 14 : kind === 'palm' ? 150 + palm.power * 210 : kind === 'delivery' ? 58 + Math.abs(post.u) * 9 + Math.abs(post.w) * 8 + post.turbo * 24 : kind === 'vacuum' ? 118 + bot.suck * 60 + bot.turbo * 85 + Math.abs(bot.u) * 2.5 + (bot.empty > 0 ? 70 : 0) : kind==='valkyrie' ? 49+jet.thrust*42+rush*18 : kind === 'rover' ? 44 + Math.abs(G.u) * 5.5 + G.boost * 30 : kind === 'strike' ? 38 + rush * 40 + j.fire * 26 : 62 + d.power * 105; au.o.forEach(([q, k]) => q.frequency.setTargetAtTime(h * k, t, .05)); au.f.frequency.setTargetAtTime(kind === 'taxi' ? 200 + Math.abs(cab.u) * 26 : kind === 'palm' ? 900 + palm.power * 1500 : kind === 'delivery' ? 260 + Math.abs(post.u) * 45 + post.turbo * 400 : kind === 'vacuum' ? 420 + bot.suck * 500 + bot.turbo * 900 : kind==='valkyrie'?260+550*jet.thrust+190*rush : kind === 'rover' ? 220 + Math.abs(G.u) * 28 + G.boost * 500 : kind === 'strike' ? 160 + rush * 260 + j.fire * 900 : 350 + d.power * 1100, t, .06); au.g.gain.setTargetAtTime(quiet || kind === 'crawl' || kind === 'prowl' || driving(kind) ? 0 : kind === 'taxi' ? .0015 + clamp(Math.abs(cab.u) / 30, 0, 1) * .012 : kind === 'palm' ? palm.power * .014 : kind === 'delivery' ? .002 + clamp((Math.abs(post.u) + Math.abs(post.w)) / 12, 0, 1) * .012 : kind === 'vacuum' ? bot.suck * .008 + bot.turbo * .010 + (bot.empty > 0 ? .016 : 0) : kind==='valkyrie' ? (jet.landed?0:.005+.013*jet.thrust+.006*rush) : kind === 'rover' ? (.010 + Math.min(1, Math.abs(G.u) / 27) * .035 + G.boost * .02) * au.cars.gain.value : kind === 'strike' ? (j.landed ? 0 : .006 + rush * .02 + j.fire * .07) : d.off ? 0 : .012 + d.power * .045, t, .08); }
  $('#read').textContent = kind === 'taxi' ? hailStatus(speed) : kind === 'palm' ? `${palm.off ? 'Engine off, press Space to start' : palm.landed ? 'Landed, hold Space to take off' : palm.flip ? 'Flip' : sport ? 'Fast' : 'Flying'}   ${Math.max(0, palm.p[1] - palm.floor - PALM.clear).toFixed(1)} m high   ${Math.round(Math.hypot(speed, d.vy) * 3.6)} km/h${lapText()}` : kind === 'delivery' ? courierStatus(speed) : kind === 'vacuum' ? vacuumStatus(speed) : kind==='valkyrie' ? jetStatus() : kind === 'car' ? carStatus(K,speed) : kind === 'dash' ? `${!K.grip ? 'In the air' : K.charge ? 'Ready to hop' : K.kick > 0 ? 'Drift boost' : K.heat > .45 ? 'Drifting, straighten up for a boost' : K.slip > .4 ? 'Drifting' : K.boost > .5 ? 'Boost' : speed < .3 ? 'Parked' : K.u < 0 ? 'Reversing' : 'Driving'}` : kind === 'rover' ? `${G.hands === 'reach' ? 'Reaching' : !G.grip ? 'In the air' : G.charge ? 'Ready to jump' : G.slip > .4 ? 'Sliding' : G.boost > .5 ? 'Boost' : speed < .3 ? 'Parked' : G.u < 0 ? 'Reversing' : 'Driving'}   ${Math.round(speed * 3.6)} km/h${G.load && G.hands === 'hold' ? `   Carrying a ${G.load.kind}` : G.near && speed < 4 ? `   E to pick up the ${G.near.kind}` : ''}${lapText()}` : kind === 'prowl' ? `${m.climb ? 'Climbing up' : !m.grip ? 'In the air' : m.charge ? 'Ready to pounce' : m.slip ? 'Skidding' : m.edge ? 'Stopped at a drop' : m.sit > .5 ? 'Sitting' : m.low > .5 ? 'Stalking' : speed < .3 ? 'Standing' : speed < 3 ? 'Walking' : speed < 7 ? 'Trotting' : 'Running'}   ${m.floor.toFixed(0)} m high   ${Math.round(speed * 3.6)} km/h` : kind === 'strike' ? `${j.landed ? 'Landed, hold Space to launch' : j.slide ? 'Skidding' : j.stalled ? 'Stalling, nose down' : j.ultra ? 'Ultra speed' : j.mega ? sport === 2 ? 'Ultra speed ready' : Math.hypot(...j.v) > STRIKE.ultra ? 'Mega speed, press F for ultra speed' : 'Mega speed' : j.fire > .5 ? sport ? 'Mega speed ready' : Math.hypot(...j.v) > STRIKE.mega ? 'Top speed, press F for mega speed' : 'Booster' : 'Gliding'}   ${Math.max(0, j.p[1] - STRIKE.belly).toFixed(0)} m high   ${Math.round(Math.hypot(...j.v) * 3.6)} km/h${lapText()}` : kind === 'crawl' ? `${!c.grip ? 'In the air' : c.charge ? 'Aiming' : c.slip ? 'Skidding' : c.n[1] > .7 ? running() ? 'Running' : 'Walking' : c.n[1] < -.5 ? 'Upside down' : 'Climbing'}   ${Math.max(0, c.p[1] - CRAWL.height).toFixed(1)} m high   ${Math.round(Math.hypot(...c.v) * 3.6)} km/h` : `${d.off ? 'Engine off, press Space to start' : sport ? 'Sport' : 'Normal'}   ${(d.y - TUNE.clear).toFixed(1)} m high   ${Math.round(Math.hypot(speed, d.vy) * 3.6)} km/h${lapText()}`; if (!fit.whole) $('#read').textContent += fit.dead ? `\n${fit.dead}, press P to repair` : fit.note ? `\n${fit.note}` : hurts.since < 4 && hurts.last ? `\n${hurts.last}` : ''; if (fallen) $('#read').textContent = `${fallen.still > .15 ? lying(fallen) + (fit.dead ? '' : ', press Space to flip back') : fallen.down ? 'Rolling over' : 'In the air, A D to roll, S to flip'}   ${Math.round(Math.hypot(...fallen.v) * 3.6)} km/h` + (fit.dead ? `\n${fit.dead}, press P to repair` : ''); const back1 = settled(dt); { const f = eye.getWorldDirection(v), q = frame.reach(eye.position.toArray(), f.toArray(), [d.x, d.y, d.z]); lens.render(scene, eye, fpv ? 0 : frame.lens(q), frame.from(q)); } back1(); }
const QA = new T.Quaternion(), QB = new T.Quaternion(), UP3 = new T.Vector3(0, 1, 0);
// turn the drawn model the way the loose body lies, or let it sink where a wheel is missing. Gives a way to put it back
function settled(dt) { const w = WRECK[kind]; if (!w) return () => {}; if (fallen) { const r = w.root, p = r.position.clone(), q = r.quaternion.clone(), at = V(fallen.p); QB.setFromAxisAngle(UP3, fallen.yaw).invert(); QA.fromArray(fallen.q).multiply(QB); r.position.sub(at).applyQuaternion(QA).add(at); r.quaternion.premultiply(QA); return () => { r.position.copy(p); r.quaternion.copy(q); }; }
  const low = kind === 'scout' ? d.landed : kind === 'palm' ? palm.landed : kind === 'crawl' || kind === 'prowl' ? !!fit.dead : !!GROUND[kind]; return lieDown(w, hurts, low, dt); }
function resize() { const b = $('#stage').getBoundingClientRect(); gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(b.width, b.height); eye.aspect = b.width / b.height; } addEventListener('resize', resize); resize();
let last = 0; function loop(t) { const dt = clamp((t - last) / 1000, 0, .05); last = t; if (!window.__drone.hold) { advance(dt); show(dt); } requestAnimationFrame(loop); }
const API = { lens, get fallen() { return fallen; }, get circle() { return circle; }, flipOver, refit() { feel(); showDamage(ready(kind), hurts); }, get hurts() { return hurts; }, get fit() { return fit; }, get scraps() { return SCRAPS; }, injure, mend, ready, rub, spark, get palm() { return palm; }, get post() { return post; }, get cab() { return cab; }, get bot() { return bot; }, VK, get jet(){return jet;}, get c() { return c; }, get j() { return j; }, get m() { return m; }, get G() { return G; }, get K() { return K; }, U, GT, goToZone, get zone(){return zone;}, get au() { return au; }, Y, get props(){return props;}, get targets(){return targets;}, get once(){return once;}, press, C, J, Q, pick, get d() { return d; }, get view() { return [look, tilt]; }, set look(v) { look = v; }, set tilt(v) { tilt = v; }, set dist(v) { dist = v; open = v; }, keys, TUNE, get boxes(){return boxes;}, hold: GARAGE, /* the Garage calls these: take this drone out, and put it away */
  // built and drawn once out of sight, so taking it out later costs nothing
  async prepare(k) { if (!this.hold || clean.has(k)) return; const w = await soon(k); if (!this.hold || clean.has(k)) return; lookDown(w); clean.add(k); if (kind !== k) pick(k); resetRig(); gl.compileAsync(RIG[k].root, eye, scene).then(() => { if (this.hold && kind === k) show(0); }); },
  go() { moving = true; }, get arriving() { return !!from; },
  enter(k, parts, view, marks, fit, paint) { if (kind !== k) pick(k); resetRig(); keys.clear(); fpv = sport = false; clean.add(k); dress(ready(k), fit); ready(k).coat.paint(paint); showDamage(ready(k), hurts); for (let i = 0; i < 24; i++) advance(1 / 60); if (view) { shade(view.size); comeFrom(view); } if (parts) { for (const [f, ...a] of marks ?? []) if (f === 'smash') { smash(ready(kind), ...a); carryOn(ready(kind), 1e4); } else scratch(ready(kind), ...a); for (const v of [...ready(kind).U.dmgShift.value, ...ready(kind).U.dmgTurn.value]) v.set(0, 0, 0); hurts.parts.forEach((p, i) => { p.hurt = parts[i].hurt; p.gone = parts[i].gone; }); hurts.version++; feel(); showDamage(ready(kind), hurts); } const say = $('#keys'); [...say.children].forEach(e => { e.hidden = /^(repair|back to the dock|pick up|load or)/.test(e.textContent.replace(e.firstElementChild.textContent, '').trim()); }); say.classList.remove('gone'); clearTimeout(say.t); say.t = setTimeout(() => say.classList.add('gone'), 9000); show(0); this.hold = false; try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {} },
  leave() { this.hold = true; keys.clear(); if (document.pointerLockElement) document.exitPointerLock(); au?.A.suspend(); }, set quiet(v) { quiet = v; }, advance, show, get next() { return next; }, D, eye, scene, gl };
// in the Garage the first vehicle is the one on show, made ready in steps too
const FIRST = new URLSearchParams(location.search).get('drone');
(async () => { if (GARAGE && PARTS[FIRST]) { await soon('scout'); await soon(FIRST); }
window.__drone = API; pick(GARAGE && PARTS[FIRST] ? FIRST : 'car');
selectLayout(new URLSearchParams(location.search).get('course')==='1');
requestAnimationFrame(loop); })();
