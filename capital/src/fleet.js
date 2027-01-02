import { CRAWL_SIZE } from '../../drone/src/world.js';
import { treeAudio } from './tree-audio.js';
// All the drones you can take into the city, behind one set of controls. The Scout keeps its own file (drone.js); the others share their movement and poses with the prototype in drone/src.
import { createCar, driveCar, RIDE, OVERDRIVE } from '../../drone/src/car.js';
import { poseCar } from '../../drone/src/car-model.js';
import { createValkyrie, flyValkyrie, VALKYRIE } from '../../drone/src/valkyrie.js';
import { poseValkyrie } from '../../drone/src/valkyrie-model.js';
import { layerAt } from './layers.js';
import { createHarm } from './harm.js';
import { createVacuum, drive as sweep, scatter, at as onBot } from '../../drone/src/vacuum.js'; import { poseVacuum, poseDock } from '../../drone/src/vacuum-model.js';
import { createDelivery, deliver } from '../../drone/src/delivery.js'; import { poseDelivery, poseStop, poseLeft } from '../../drone/src/delivery-model.js';
import { createTaxi, driveTaxi, onTaxi, TAXI } from '../../drone/src/taxi.js'; import { poseTaxi, poseStand, poseRider } from '../../drone/src/taxi-model.js';
import { createPalm, flyPalm, power as palmPower, PALM } from '../../drone/src/palm.js'; import { posePalm } from '../../drone/src/palm-model.js';
import { createPilot } from './drone.js'; import { boom as follow, clearance } from '../../drone/src/boom.js'; import { createFraming } from '../../drone/src/framing.js'; import { grounds } from './ground.js'; import { createRows, MODEL, LOOSE } from './models.js'; import { createVapour } from './vapour.js'; import { cardboard } from './cardboard.js';
import { createCrawl, crawl, limbs, plan as leap, place, field, add, mul, away, CRAWL } from '../../drone/src/crawl.js'; import { createStrike, glide, side, STRIKE } from '../../drone/src/strike.js'; import { createProwl, prowl, feet, plan as pounce, at, PROWL, EYE } from '../../drone/src/prowl.js'; import { createRover, rove, wheels, ROVER } from '../../drone/src/rover.js'; import { createDash, dash, rollers, DASH, REV } from '../../drone/src/dash.js'; import { createProp, stepProps } from '../../drone/src/props.js'; import { under, ray, bar, close, block } from '../../drone/src/solid.js'; import { windAt } from './atmosphere.js'; import { poseCrawl, poseStrike, poseProwl, poseRover, poseDash } from '../../drone/src/pose.js'; import { engineSound } from '../../drone/src/engine-sound.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (r, dt) => 1 - Math.exp(-r * dt), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), dead = v => Math.abs(v) < .1 ? 0 : v, UP = [0, 1, 0], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const FLEET = [['scout', 'Scout'], ['crawl', 'Crawl'], ['strike', 'Strike'], ['prowl', 'Prowl'], ['rover', 'Rover'], ['dash', 'Dash'], ['valkyrie','Valkyrie'], ['car','Vector GT'], ['vacuum', 'Vacuum'], ['delivery', 'Delivery'], ['palm', 'Palm'], ['taxi', 'Taxi']];
// the key that picks each one, in the same order
export const SLOTS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='], CODES = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];
const EXTRA = ['stop', 'left', 'stand', 'rider0', 'rider1', 'dock'], DIRT = [[.15, .115, .08], [.25, .195, .133], [.078, .068, .06], [.35, .25, .14]];
const HOME = { crawl: 2.8, strike: 7.5, prowl: 3.4, rover: 5.2, dash: 6.4, car: 7.5, valkyrie: 12.8, vacuum: 2.6, delivery: 3.5, palm: .85, taxi: 7.4 }, FOLLOW = { crawl: 6.5, strike: 32, prowl: 12, rover: 16, dash: 34, car: 58, valkyrie: 85, vacuum: 16, delivery: 16, palm: 22, taxi: 26 }, NEAREST = { car: 4.1, valkyrie: 6.2, vacuum: 1, prowl: 1.6, delivery: 1.6, palm: .5 };
const driving = k => k==='dash'||k==='car', WHEELS = k => k==='rover'||driving(k), errand = k => k==='vacuum'||k==='delivery'||k==='taxi';
const flying = k => k==='strike'||k==='valkyrie';
// Game bar: each key gets an icon tile, picked by what the action says. Gold for moving, blue for camera and system.
const ICON = [[/turn & tilt/, 'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4', 1], [/leave|release mouse/, 'M6 6l12 12M18 6L6 18', 1], [/settings/, 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2', 1], [/mute|sound/, 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 010 6', 1], [/change/, 'M4 8h13l-3-3M20 16H7l3 3', 1], [/distance|zoom|flight speed/, 'M10 4a6 6 0 100 12 6 6 0 000-12zM15 15l5 5M7 10h6M10 7v6', 1], [/camera|look|angle|tilt/, 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z', 1], [/hide/, 'M3 3l18 18M2 12s4-7 10-7c2 0 4 .8 5.5 2M22 12s-4 7-10 7c-2 0-4-.8-5.5-2', 1], [/drift|handbrake/, 'M5 19c0-8 6-14 14-14M14 5h5v5', 0], [/sport|run|boost|mega|sprint/, 'M13 2L5 14h6l-1 8 8-12h-6z', 0], [/pick|job/, 'M4 9l8-5 8 5v9l-8 4-8-4zM4 9l8 4 8-4M12 13v9', 0], [/up|booster|take off|leap|jump|pounce|hop/, 'M5 15l7-7 7 7M5 21l7-7 7 7', 0], [/down|land|brake|drop|stalk|slide|let go/, 'M5 3l7 7 7-7M5 9l7 7 7-7', 0], [/move|drag/, 'M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3', 0], [/.*/, 'M12 3l7 4v10l-7 4-7-4V7zM12 8v8M8 12h8', 0]];
const tile = ([k, t]) => { const [, d, b] = ICON.find(([r]) => r.test(t)); return `<span class="${b ? 'sys' : 'act'}" title="${k}: ${t}"><i><svg viewBox="0 0 24 24"><path d="${d}"/></svg></i><b>${k}</b><em>${t}</em></span>`; };
const keysOf = l => l.map(tile).join(''), END = [['Mouse', 'look (click first)'], ['C', 'drone camera'], ['Scroll', 'distance'], ['1 to =', 'change'], ['P', 'repair'], ['M', 'mute'], ['Esc', 'leave']];
const FLIGHT = [['WASD','move'],['Space','up'],['Shift','down'],['F / Ctrl','5× boost'],['Alt','precision'],['Arrows','turn & tilt']];
export const HELP = {
  car: keysOf([['W','throttle'],['Shift / S','brake, then reverse'],['A D','steer'],['Space','drift'],['Hold F','overtake'],['C','hood camera'],...END.filter(([k])=>k!=='C')]),
  valkyrie: keysOf([['Hold Space','thrust and take off'],['F','toggle boost'],['A D','turn'],['W S','nose down, up'],['Hold Q E','roll'],['X','loop'],['Shift','air brake and land'],['C','nose camera'],...END.filter(([k])=>k!=='C')]),
  vacuum: keysOf([['W S', 'drive, reverse'], ['A D', 'turn on the spot'], ['Shift', 'turbo boost'], ['Space', 'hop'], ['F', 'clean by itself'], ['E', 'back to the dock'], ...END]),
  delivery: keysOf([['W S', 'drive, reverse'], ['A D', 'steer'], ['Shift', 'turbo boost'], ['Space', 'hop'], ['Stop in ring', 'pick up, deliver'], ['E', 'open the lid'], ...END]),
  palm: keysOf([['Space', 'up, twice for power off'], ['Shift', 'down, land'], ['WASD', 'move'], ['E', 'flip as you steer'], ['F', 'sport'], ...END]),
  taxi: keysOf([['W S', 'drive, reverse'], ['A D', 'steer'], ['Shift', 'boost'], ['Space', 'handbrake slide'], ['Stop in ring', 'pick up, drop off'], ['E', 'open the canopy'], ...END]),
  free: keysOf([...FLIGHT,['Mouse','look'],['Scroll','zoom'],['Esc','pause look'],['H','hide HUD']]),
  paused: keysOf([...FLIGHT,['Click','resume look'],['Drag','move view'],['Scroll','zoom'],['H','hide HUD']]),
  flying: keysOf([...FLIGHT,['Mouse','look'],['Scroll','flight speed'],['Esc','release mouse'],['H','hide HUD']]),
  scout: keysOf([['Space', 'up, twice for power off'], ['Shift', 'down, land'], ['WASD', 'fly'], ['Mouse', 'camera angle'], ['F', 'sport'], ['C', 'drone camera'], ['Scroll', 'distance'], ['1 to =', 'change'], ['P', 'repair'], ['R', 'station job'], ['M', 'mute'], ['T', 'settings'], ['Esc', 'leave']]), crawl: keysOf([['WASD', 'walk and climb'], ['Hold Space', 'aim, let go to leap'], ['Shift', 'let go of the wall'], ['F', 'run'], ...END]), strike: keysOf([['Hold Space', 'booster, take off'], ['F', 'mega, then ultra speed'], ['A D', 'turn'], ['W S', 'nose down, up'], ['Hold Q E', 'roll'], ['X', 'loop'], ['Shift', 'air brake'], ...END]), prowl: keysOf([['WASD', 'walk and trot'], ['F', 'run'], ['Shift', 'stalk low'], ['Hold Space', 'aim, let go to pounce'], ...END]), rover: keysOf([['W S', 'drive, reverse'], ['A D', 'steer'], ['F', 'boost'], ['Shift', 'slide'], ['Hold Space', 'crouch, let go to jump'], ['E', 'pick up, drop'], ...END]), dash: keysOf([['W S', 'throttle, brake'], ['A D', 'steer'], ['Space', 'handbrake, tap in a turn to drift'], ['Shift', 'boost'], ['Hold E', 'crouch, let go to hop'], ...END]) };
// motor notes: pitch, brightness, loudness
const VOICE = { taxi: c => [64 + Math.abs(c.u) * 6.5 + c.rush * 14, 200 + Math.abs(c.u) * 26, .005 + clamp(Math.abs(c.u) / 24, 0, 1) * .018 + c.rush * .006], palm: c => [150 + c.power * 210, 900 + c.power * 1500, c.power * .014], delivery: c => [58 + Math.abs(c.u) * 9 + Math.abs(c.w) * 8 + c.turbo * 24, 260 + Math.abs(c.u) * 45 + c.turbo * 400, .004 + clamp((Math.abs(c.u) + Math.abs(c.w)) / 9, 0, 1) * .018 + c.turbo * .006],
  vacuum: c => [118 + c.suck * 60 + c.turbo * 85 + Math.abs(c.u) * 2.5 + (c.empty > 0 ? 70 : 0), 420 + c.suck * 500 + c.turbo * 900, c.suck * .008 + c.turbo * .010 + (c.empty > 0 ? .016 : 0)] };
export function createFleet(set) {
  const { E, W, world, keys } = set, B = grounds(W), scout = createPilot({ ...set, B }), rows = {}, pool = n => { const d = world.draws.find(d => d.mesh === n), a = new Float32Array(d.count * 12); d.live = d.back = 0; return { n: d.count, set(i, r) { a.set(r, i * 12); }, send(k) { d.live = Math.min(k, d.count); if (k) E.moveMany(d.first, a.subarray(0, d.live * 12)); } }; };
  const grit = pool('dronegrit'), dots = pool('dronedot'), ringP = pool('dronering'), skids = pool('droneskid'), dirt = pool('dronedust'), fog = createVapour(), P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, roll: 0 }, props = LOOSE.map(([k]) => createProp(k, [0, 0], -900)), junk = (world.junk || cardboard)(E, W, world), stuff = () => junk.cards.length ? props.concat(junk.cards) : props;
  const frame = createFraming(); let kind = 'scout', c = null, on = false, look = 0, tilt = -.16, dist = 4.6, open = 4.6, sport = false, fpv = false, swing = 0, nod = 0, shake = 0, bend = 0, lift = 0, steered = 0, wide = 0, grab = false, taps = 0, time = 0, trail = [0, 0, 0], padWas = [], au = null, wake = [], pop = 0, boom = 0, veil = 0, was = 0, laid = 0, last4 = [], good = [], stuck = 0, from = [0, 0, 0], L = null, aimed = null, loose = false, once = {}, circle = 0, nibble = 0;
  const dust = Array.from({ length: grit.n }, () => ({ p: [0, -900, 0], v: [0, 0, 0], t: 0, s: .05 })); let di = 0;
  const kick = (p, n, v, k, s = .05) => { const q = dust[di = (di + 1) % dust.length], j = () => (Math.random() - .5) * k; q.p = add(p, n, .03); q.v = add(add(mul(v, .35), n, .5 + Math.random() * k * .6), [j(), j(), j()]); q.t = .35 + Math.random() * .35; q.s = s * (.6 + Math.random() * .8); };
  const DUST = [.62, .57, .50], haze = (p, k = 1, s = .3) => fog.puff(add(p, UP, .08), add(mul(c.v, .22), [(Math.random() - .5) * 2.4, .3 + Math.random() * .5, (Math.random() - .5) * 2.4]), s * .5, s * 2.6, 1.1, .30 * k, DUST, .25), embers = (p, n, v) => { for (let i = 0; i < n; i++) fog.spark(p, add(mul(c.v, .7), [(Math.random() - .5) * v, Math.random() * v * .7, (Math.random() - .5) * v])); };
  // ---- damage (harm.js) sees whichever drone is in use through this
  const S0 = scout, harm = createHarm({ B, fog, has: (...k) => k.some(c => keys.has(c)), kick: (...a) => kick(...a), knock: (...a) => knock(...a), jolt(v) { shake = Math.min(1, shake + v); if (kind === 'scout') S0.jolt(v); }, get kind() { return kind; }, get frame() { return frame; }, get c() { return kind === 'scout' ? S0.d : c; }, get p() { const d = S0.d; return kind === 'scout' ? [d.x, d.y, d.z] : c.p; }, get v() { const d = S0.d; return kind === 'scout' ? [d.vx, d.vy, d.vz] : c.v; }, get yaw() { return kind === 'scout' ? S0.d.yaw : c.yaw ?? P.yaw; }, get rows() { return rows[kind] ??= createRows(E, world, kind); }, engine(on) { if (kind === 'scout') { if (!!S0.d.off === on) S0.power(on); } if (kind === 'palm' && !!c.off === on) palmPower(c, on); } });
  scout.hurt = s => harm.hurt(s);
  const has = (...k) => k.some(c => keys.has(c)) ? 1 : 0, top = () => kind === 'strike' ? 1.1 : kind==='valkyrie' ? 1.05 : 1, held = () => !!(keys.has('Space') || padWas[0]);
  // ---- sound
  const trees=new Map();
  function sound() { if (au) { au.A.resume(); return; } const A = new AudioContext(), f = A.createBiquadFilter(), g = A.createGain(), b = A.createBuffer(1, A.sampleRate * .3, A.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; f.type = 'lowpass'; g.gain.value = 0; f.connect(g).connect(A.destination); const o = [1, 1.013, 2.02].map((k, i) => { const q = A.createOscillator(), v = A.createGain(); q.type = i === 2 ? 'triangle' : 'sawtooth'; v.gain.value = .3; q.connect(v).connect(f); q.start(); return [q, k]; }); const cars=A.createGain(); cars.gain.value=.21; cars.connect(A.destination);
    au = { A, f, g, o, cars, noise: b }; }
  function knock(f, gain, sec) { if (!au || scout.quiet) return; const { A } = au, t = A.currentTime, n = A.createBufferSource(), l = A.createBiquadFilter(), g = A.createGain(); n.buffer = au.noise; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = 1.6; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + sec); n.connect(l).connect(g).connect(driving(kind)?au.cars:A.destination); n.start(t, Math.random() * .1); n.stop(t + sec); }
  function hum(dt) { if (!au) return; if (driving(kind) || au.motor) {
      const active=on && driving(kind) && !scout.quiet && !document.hidden;
      (au.motor ??= engineSound(au.A,au.cars)).update(c,active,dt);
      if(active)au.cars.gain.setTargetAtTime(.21,au.A.currentTime,.02);
    }
    const jet=kind==='valkyrie';
    if(jet || au.turbine)jetAudio(au,jet?c:null,on && !scout.quiet && !document.hidden,fpv);
     const t = au.A.currentTime, r = kind === 'rover', s = kind === 'strike', V = Math.hypot(P.vx, P.vy, P.vz), X = VOICE[kind]?.(c), h = X ? X[0] : jet ? 49+c.thrust*42+c.speed/VALKYRIE.fast*18 : r ? 44 + Math.abs(c.u) * 5.5 + c.boost * 30 : s ? 38 + clamp((V - 20) / 65, 0, 1) * 40 + c.fire * 26 + c.blue * 34 + c.over * 40 : 60; au.o.forEach(([q, k]) => q.frequency.setTargetAtTime(h * k, t, .05)); au.f.frequency.setTargetAtTime(X ? X[1] : jet ? 260+550*c.thrust+190*c.speed/VALKYRIE.fast : r ? 220 + Math.abs(c.u) * 28 + c.boost * 500 : s ? 160 + V * 4 + c.fire * 900 + c.blue * 1100 + c.over * 1200 : 300, t, .06); au.g.gain.setTargetAtTime(!on || scout.quiet ? 0 : X ? X[2] : jet ? (c.landed ? 0 : .005+.013*c.thrust+.006*c.speed/VALKYRIE.fast) : r ? .010 + Math.min(1, Math.abs(c.u) / 27) * .035 + c.boost * .02 : s ? (c.landed ? 0 : .006 + V * .0003 + c.fire * .07) : 0, t, .08); }
  // ---- hands
  function sticks(dt) { const s = { f: has('KeyW') - has('KeyS'), r: has('KeyD') - has('KeyA'), jump: !!has('Space'), drop: !!has('ShiftLeft', 'ShiftRight') }; let y = kind === 'rover' || flying(kind) || errand(kind) || kind === 'palm' ? has('ArrowLeft') - has('ArrowRight') : has('KeyQ', 'ArrowLeft') - has('KeyE', 'ArrowRight'); nod += (has('ArrowUp') - has('ArrowDown') - nod) * ease(10, dt); const g = [...navigator.getGamepads()].find(g => g?.connected); if (g) { const [lx = 0, ly = 0, rx = 0, ry = 0] = g.axes.map(dead), b = g.buttons.map(b => b.pressed); s.r = clamp(s.r + lx, -1, 1); s.f = clamp(s.f - ly, -1, 1); y -= rx; tilt -= ry * 1.2 * dt; if (rx || ry) steered = 1.2; s.jump ||= b[0]; s.drop ||= b[1]; if (b[12] && !padWas[12]) press('KeyE'); if (b[2] && !padWas[2]) press('KeyF'); if (b[3] && !padWas[3]) press('KeyC'); padWas = b; }
    swing += (y - swing) * ease(10, dt); look += swing * 1.9 * dt; tilt = clamp(tilt + nod * 1.1 * dt, -1.3, top()); return harm.hurt({ ...s, look, sport, up: s.jump - s.drop }); }
  function pedals(dt) { const s = { f: has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown'), r: has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'), slide: !!has('Space'), sport: kind==='car' ? keys.has('KeyF') : !!has('ShiftLeft', 'ShiftRight'), jump: !!has('KeyE') }, g = [...navigator.getGamepads()].find(g => g?.connected); let y = 0; if (g) { const [lx = 0, , rx = 0, ry = 0] = g.axes.map(dead), b = g.buttons.map(b => b.pressed); s.f = clamp(s.f + (g.buttons[7]?.value || 0) - (g.buttons[6]?.value || 0), -1, 1); s.r = clamp(s.r + Math.sign(lx) * Math.abs(lx) ** 1.5, -1, 1); s.slide ||= b[0]; s.sport ||= b[2] || b[5]; s.jump ||= b[1]; y = -rx; if (rx || ry) steered = 1.2; tilt = clamp(tilt - ry * 1.2 * dt, -1.3, 1); if (b[3] && !padWas[3]) press('KeyC'); padWas = b; } swing += (y - swing) * ease(10, dt); look += swing * 2.2 * dt;
    if(kind==='car' && has('ShiftLeft','ShiftRight')){s.f=-1;s.sport=false;}
    return harm.hurt(s); }
  let tap = -1e9;
  function press(k) { if (k === 'KeyP') { if (kind !== 'scout') sound(); return harm.mend(); } if (kind === 'scout') return k === 'Space' && scout.d.off && harm.fit.dead ? undefined : scout.press(k); if (k === 'KeyM') return scout.press(k); sound();
    if (kind === 'palm' && k === 'Space') { const t = performance.now(); if (c.off) { if (!harm.fit.dead) palmPower(c, true); tap = -1e9; } else if (t - tap < 320) { palmPower(c, false); tap = -1e9; } else tap = t; }
    if (kind === 'palm' && k === 'KeyE') { once.flip = true; return; } if ((kind === 'delivery' || kind === 'taxi') && k === 'KeyE') { once.lid = true; return; } if (kind === 'vacuum' && (k === 'KeyF' || k === 'KeyE')) { once[k === 'KeyF' ? 'clean' : 'home'] = true; return; } if (flying(kind) && k === 'KeyX') { once.loop = true; return; } if(k==='KeyF' && kind==='valkyrie'){c.fast=!c.fast;return;} if (k === 'KeyF' && !driving(kind)) sport = kind === 'strike' ? (c.mega ? 2 : 1) : !sport; if (k === 'KeyC') { fpv = !fpv; E.cut(); } if (k === 'KeyE' && kind === 'rover' && harm.fit.arm && !harm.fit.dead) grab = true; }
  // ---- putting a drone down in the city
  let ceiling=1e4;
  const roof = (x,z) => under(B,x,z,ceiling), level = (x, z, y) => Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]).every(([a, b]) => [1.4, 2.8].every(r => Math.abs(under(B, x + a * r, z + b * r, y + .45) - y) < .45));
  function road(x, z, anchor=null) { let any = null; for (let i = 0; i < 1400; i++) { const r = Math.sqrt(i) * 3.2, X = x + Math.cos(i * 2.39996) * r, Z = z + Math.sin(i * 2.39996) * r, y = roof(X, Z); if (anchor!==null && (Math.abs(y-anchor)>.65+r*.08||layerAt(X,y,Z).id!==B.layer.id))continue; if (!level(X, Z, y)) continue; any ??= [X, y, Z]; if (r===0 || y - B.land(X, Z) < 2) return [X, y, Z]; } return any || [x, roof(x, z), z]; }
  function put(p, yaw, v = [0, 0, 0], show = false) { B.select(p); look = yaw; tilt = -.16; once = {}; circle = 0; if (kind === 'crawl') c = createCrawl([p[0], p[1] + CRAWL.height, p[2]], v, [-Math.sin(yaw), 0, -Math.cos(yaw)]); if (kind === 'strike') { c = createStrike(p, [-Math.sin(yaw) * STRIKE.start, 0, -Math.cos(yaw) * STRIKE.start], yaw, false); tilt = 0; } if (kind === 'prowl') c = createProwl([p[0], p[1] + PROWL.stand, p[2]], v, yaw); if (kind === 'rover') c = createRover([p[0], p[1] + ROVER.ride, p[2]], v, yaw); if (kind === 'dash') { c = createDash([p[0], p[1] + DASH.ride, p[2]], v, yaw); tilt = -.15; }
    if(kind==='car') { c=createCar(add(p,UP,RIDE),v,yaw); tilt=-.145; }
    if(kind==='valkyrie'){
      c=createValkyrie(p,yaw,v,false);
      c.flex=0;
      tilt=0;
    }
    // these stand so you first see them from the front quarter
    if (kind === 'delivery') { c = createDelivery(p, v, show ? yaw - 2.5 : yaw); c.home = [...p]; tilt = -.2; } if (kind === 'taxi') { c = createTaxi(add(p, UP, TAXI.ride), v, show ? yaw - 2.5 : yaw); c.home = [...p]; tilt = -.17; } if (kind === 'vacuum') { c = createVacuum(p, { yaw: show ? yaw - 2.45 : yaw }); scatter(c, B, dirt.n); tilt = -.24; } if (kind === 'palm') { c = createPalm(add(p, UP, PALM.clear), v, yaw, true); tilt = -.45; }
    harm.land(); pop=boom=veil=was=0;
    taps = c.taps || 0; wake = []; last4 = []; good = [[...p]]; stuck = 0; from = [...c.p]; open = dist = HOME[kind]; shake = bend = swing = nod = wide = 0; lift = -.1; trail = [...c.p]; if (kind === 'rover' && !loose) supplies(p, yaw); copy(); E.cut(); }
  // a few crates and a barrel by the Rover, so its arm has something to lift
  function supplies(p, yaw) { loose = true; LOOSE.forEach(([k, x, z, y = 0], i) => { const f = -5.5 + z, X = p[0] + x * Math.cos(yaw) + f * Math.sin(yaw), Z = p[2] + f * Math.cos(yaw) - x * Math.sin(yaw); Object.assign(props[i], createProp(k, [X, Z], under(B, X, Z, p[1] + 1.2) + y + .02, yaw), { rest: 0 }); }); }
  // Give the 8 m wings clearance over nearby rooftops without changing layers.
  function launchPoint([x,y,z],yaw){
    const limit=Math.min(B.top,B.layer.roof)-5;
    let h=Math.max(y,roof(x,z)+32);
    for(const ahead of [-5,0,15,30,50])for(const offset of [-4,0,4]){
      const X=x-Math.sin(yaw)*ahead+Math.cos(yaw)*offset;
      const Z=z-Math.cos(yaw)*ahead-Math.sin(yaw)*offset;
      h=Math.max(h,under(B,X,Z,limit)+8);
    }
    return [x,Math.min(h,limit),z];
  }
  // From an aerial view, avoid starting the GT on a rooftop or facing a
  // terrace drop. Keep the player's heading when the road ahead is clear.
  function parkGT([x,y,z],yaw){
    const surface=roof(x,z);
    if(y-surface<3 && level(x,z,surface))return put([x,surface,z],yaw);
    let best=null,score=-Infinity;
    for(let i=0;i<240;i++){
      const r=Math.sqrt(i)*4, X=x+Math.cos(i*2.39996)*r,Z=z+Math.sin(i*2.39996)*r;
      const h=roof(X,Z);
      if(layerAt(X,h,Z).id!==B.layer.id || !level(X,Z,h))continue;
      const ground=B.layer.id==='cave'?B.land(X,Z):world.plan.ground.at(X,Z)?.y??B.land(X,Z);
      if(h-ground>3 || W.solid(X,Z,h+.3,h+1.35))continue;
      for(const turn of [0,1,-1,2,-2,3,-3,4]){
        const a=yaw+turn*Math.PI/4, co=Math.cos(a),si=Math.sin(a);
        let distance=0,last=h;
        for(let d=3;d<=45;d+=3){
          const u=X-si*d,v=Z-co*d,top=under(B,u,v,last+1);
          if(Math.abs(top-last)>.85 || W.solid(u,v,top+.28,top+1.4) ||
            close(B,u,v).some(o=>bar(o,u,v,1.35,top+.23,top+1.1)))break;
          last=top;
          distance=d;
        }
        const rank=distance-r*.55-Math.abs(turn)*3;
        if(rank>score){best=[[X,h,Z],a];score=rank;}
      }
      if(score>=45-r*.55)break;
    }
    return best?put(...best):put(road(x,z),yaw);
  }
  function land3(p, yaw) {
    const layer=B.select(p);
    ceiling=Math.min(p[1]+.45,layer.roof-.5);
    if(kind==='valkyrie')return put(launchPoint(p,yaw),yaw);
    if(kind==='car')return parkGT(p,yaw);
    if (kind === 'strike') return put([p[0], Math.min(layer.roof-5,Math.max(p[1],roof(p[0],p[2])+20)), p[2]], yaw); if (WHEELS(kind) || errand(kind)) return put(road(p[0], p[2]), yaw, undefined, true); const y = roof(p[0], p[2]); put([p[0], p[1] - y < 8 && p[1] > y - 60 ? under(B, p[0], p[2], p[1] + .6) : y, p[2]], yaw); }
  const copy = () => { [P.x, P.y, P.z] = c.p; [P.vx, P.vy, P.vz] = c.v; P.yaw = c.yaw ?? Math.atan2(-(c.b || c.f)[0], -(c.b || c.f)[2]); };
  function pick(k) { if (k === kind || !FLEET.some(([id])=>id===k)) return; const d = kind === 'scout' ? scout.d : P, was = [d.x, d.y, d.z], a = kind === 'scout' ? scout.look : look; rows[kind]?.hide(); harm.away(); if (kind === 'scout') scout.stop(true); else { clear(); if (kind==='rover' && c.load) { c.load.held = false; c.load.rest = 0; } } fpv = sport = grab = false; kind = k; if (navigator.userActivation?.hasBeenActive) sound(); if (k === 'scout') { hum(0); if (au) au.g.gain.setTargetAtTime(0, au.A.currentTime, .05); const t = -.16, f = [-Math.sin(a) * Math.cos(t), Math.sin(t), -Math.cos(a) * Math.cos(t)]; scout.hover([was[0] - f[0] * 4.6, was[1] + 2.2 - f[1] * 4.6, was[2] - f[2] * 4.6], a, t, 58); harm.mend(true); E.cut(); return; } rows[k] ??= createRows(E, world, k); land3(was, a); harm.mend(true); view(0); /* the traffic asks for the camera before the first step */ }
  function clear() { for (const q of [grit, dots, ringP, skids, dirt]) q.send(0); laid = 0; fog.clear(); wake = []; pop = boom = veil = was = 0; for (const q of dust) q.t = 0; }
  // ---- one picture's worth of movement
  const spray = (list, n, k = 1.8, y) => { for (const L of list) { haze(y === undefined ? L.foot : [L.foot[0], y, L.foot[2]], Math.min(1.4, n * .3)); for (let q = 0; q < n; q++) kick(y === undefined ? L.foot : [L.foot[0], y, L.foot[2]], UP, c.v, k); } }, bang = (v, k, f, g, s) => { shake = Math.min(1, shake + v * k); knock(f, g, s); };
  function tracks(w, dt) { c.legs.forEach((L, i) => { if (!(L.slip > 2.5)) { last4[i] = null; return; } if (Math.random() < dt * 14) kick(add(L.foot, UP, .06), UP, mul(c.v, .5), 1.6, .05); { const h = clamp((L.slip - 2) / 9, .15, 1); if (Math.random() < dt * 34 * h) fog.puff(add(L.foot, UP, .16), add(mul(c.v, .30), [(Math.random() - .5) * 1.6, .5 + Math.random() * .7, (Math.random() - .5) * 1.6]), .22 * w ** .3, (1.1 + h * 1.3) * w ** .3, 2.1, .20 + .36 * h, undefined, .7); } const a = last4[i]; if (!a) { last4[i] = [...L.foot]; return; } const e = add(L.foot, a, -1), l = Math.hypot(...e); if (l > .15) { if (l < 2 && Math.abs(e[1]) < l) { const m = add(add(a, e, .5), UP, .02); skids.set(laid++ % skids.n, [...m, Math.atan2(e[0], e[2]), -Math.asin(e[1] / l), 0, l + .03, 256 + 512 + 16, .022, .022, .024, .9]); } last4[i] = [...L.foot]; } }); }
  // no drone passes through a surface between two small steps, however fast it goes. (A Prowl pulling itself over a ledge is moved by hand.)
  // the Vacuum and the Delivery bot are placed by the floor under them, so the guard looks a little above what they can step over, or it would catch them on every bump
  const LOW = { vacuum: .2, delivery: .32 };
  const firm = go => { const was = [...c.p]; go(); if (c.climb) return; const h = LOW[kind] || 0, s = block(B, add(was, UP, h), add(c.p, UP, h), c.v); if (s) { c.p = add(s.p, UP, -h); c.v = s.v; if (s.hit > 2) c.hit = Math.max(c.hit || 0, s.hit); } };
  // the camera swings round behind it unless you are looking about
  const behind = (dt, yaw, from, rate, lean) => { if (steered || Math.abs(swing) > .05 || Math.abs(c.u) < from) return; look += wrap(yaw - look) * ease(rate, dt); tilt += (lean - tilt) * ease(1.2, dt); };
  function chime(...notes) { if (!au || scout.quiet) return; const { A } = au; notes.forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + i * .11; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .45); o.connect(g).connect(A.destination); o.start(t); o.stop(t + .5); }); }
  const MOVE = {
    valkyrie(dt,n,s){
      const lit=c.burning,parked=c.landed;
      look=c.yaw+clamp(wrap(look-s.r*2*dt-c.yaw),-1.1,1.1);
      tilt=clamp(tilt-s.f*1.12*dt,-1.19,1.05);
      const loop=!!once.loop; once.loop=false;
      firm(() => flyValkyrie(c,{look,tilt,power:s.jump,brake:s.drop,roll:has('KeyQ')-has('KeyE'),loop,air:s.air,steer:harm.fit.steer},B,dt));
      const maxY=Math.min(B.top,B.layer.roof)-4.6;
      if(c.p[1]>maxY){c.p[1]=maxY;c.v[1]=Math.min(0,c.v[1]);}
      if(c.burning && !lit){knock(78,.23,.44);knock(1450,.055,.2);}
      else if(parked && !c.landed)knock(155,.12,.24);
      if(!parked && c.landed){knock(115,.1,.14);haze(add(c.p,UP,-.58));}
      if(c.hit>4){bang(c.hit,.01,125,.085,.09);embers(c.p,12,5);}
      shake=Math.max(shake,.045*c.thrust+.06*c.boost+.29*c.ignition);
      P.roll=c.roll;
    },
    car(dt,n,s){
      for(let i=0;i<n;i++){
        firm(() => driveCar(c,s,B,props,dt/n));
        if(c.pop>0)bang(1,.05,150,.16,.09);
        if(c.pop<0)knock(230,.08,.08);
        if(c.fired){bang(1,.22,90,.5,.35);knock(1800,.12,.25);wide=1;}
        if(c.sprung)knock(300,.25,.18);
        if(c.hit>2)bang(c.hit,.025,100,.18,.22);
        if(c.bump>4)embers(add(c.p,UP,-.1),12,8);
        if(c.bump>1.5)bang(c.bump,.04,170,Math.min(.7,.08+c.bump*.04),.25);
      }
      c.held=s.slide;
      tracks(2.6,dt);
      if(!steered && Math.abs(c.u)>1.5){
        const go=c.u<0?c.yaw:Math.atan2(-c.v[0],-c.v[2]);
        look+=wrap(c.yaw+clamp(wrap(go-c.yaw),-1,1)*.72-look)*ease(5.5,dt);
        tilt+=(-.15-tilt)*ease(1.2,dt);
      }
      P.roll=-clamp(c.w*c.u*.012,-.35,.35);
      shake=Math.max(shake,clamp((c.u-34)/26,0,1)*.10+c.boost*.05);
    },
    crawl(dt, n, s) { const act = { ...s, aim: aimed }; for (let i = 0; i < n; i++) { firm(() => crawl(c, act, B, dt / n)); if (c.hit) { bang(c.hit, .025, 170, Math.min(.5, .06 + c.hit * .02), .16); for (const L of c.legs) for (let q = 0; q < Math.min(6, c.hit * .5); q++) kick(L.foot, c.n, c.v, 2.4); } } limbs(c, B, dt, time); if (c.taps !== taps) { taps = c.taps; knock(1500 + Math.random() * 900, .035, .035); } if (c.slip && c.grip) { for (const L of c.legs) if (Math.random() < dt * 28) kick(L.foot, c.n, c.v, 1.2); if (Math.random() < dt * 30) knock(700, .05, .06); } c.plan = c.grip && c.charge > 0 ? leap(c, B, sight()) : null; lift += (((c.charge > 0 ? .55 : -.2) * CRAWL_SIZE) - lift) * ease(7, dt); },
    prowl(dt, n, s) { const act = { ...s, low: s.drop, aim: aimed }; for (let i = 0; i < n; i++) { firm(() => prowl(c, act, B, dt / n)); if (c.hit > 1) { bang(c.hit, .02, 140, Math.min(.45, .05 + c.hit * .018), .18); spray(c.legs, Math.min(5, c.hit * .4), 1.8, c.floor); } } feet(c, B, dt); const V = Math.hypot(c.v[0], c.v[2]); if (c.taps !== taps) { taps = c.taps; knock(900 + Math.random() * 500, c.low > .5 ? .012 : .03 + V * .003, .05); if (V > 8) for (const L of c.legs) if (L.down) kick(L.foot, UP, mul(c.v, -.3), 1.2); } if (c.slip && c.grip) { for (const L of c.legs) if (Math.random() < dt * 34) kick(L.foot, UP, c.v, 1.4); if (Math.random() < dt * 30) knock(600, .05, .07); } c.plan = c.grip && c.charge > 0 ? pounce(c, B, sight()) : null; P.roll = c.roll * .5; lift += ((c.charge > 0 ? .3 : -.03) - lift) * ease(7, dt); },
    strike(dt, n, s) { const m = c.mega, quick = Math.hypot(...c.v), fit = harm.fit; c.fuel = 1; c.empty = false; look -= s.r * 1.3 * dt; tilt = clamp(tilt - s.f * .9 * dt, -1.3, 1.1);
      if (once.loop && !(fit.air?.lift < .62) && !circle && !c.landed && !c.slide && quick > 26) circle = Math.asin(clamp(c.f[1], -1, 1)) || 1e-6; once.loop = false; let round = 0; if (circle) { round = clamp(80 / Math.max(20, quick), 1.15, 1.8) * (circle > Math.PI ? 1.25 : 1); circle += round * dt; if (circle > Math.PI * 2 || c.hit > 4 || c.landed || c.slide) { circle = round = 0; tilt = 0; } } s.jump ||= !!circle; for (let i = 0; i < n; i++) { firm(() => glide(c, { look, tilt: circle || tilt, loop: round, air: s.air, roll: has('KeyE') - has('KeyQ'), boost: s.jump, brake: s.drop, mega: !!sport && fit.power > .8, ultra: sport === 2 }, B, dt / n, windAt(...c.p, time))); if (c.lit) { boom = 1; shake = 1; wide = 1; knock(c.ultra ? 45 : 70, c.ultra ? 1 : .8, c.ultra ? 1 : .6); knock(1800, .15, .3); const back = add(c.p, c.f, -1.4); for (let q = 0; q < 26; q++) fog.spark(back, add(mul(c.v, .75), [(Math.random() - .5) * 16, (Math.random() - .5) * 16, (Math.random() - .5) * 16]), [1.2, 3.6, 10]); } if (c.hit > 1) { bang(c.hit, .05, 120, Math.min(.6, .08 + c.hit * .03), .28); for (let q = 0; q < 20; q++) kick(add(c.p, [(Math.random() - .5) * 2.4, -.3, (Math.random() - .5) * 2]), UP, c.v, 3); } } if (c.slide && Math.hypot(...c.v) > 2) { for (let q = 0; q < 3; q++) kick(add(add(c.p, side(c), (Math.random() - .5) * 1.6), UP, -.38), UP, c.v, 1.6); if (Math.random() < dt * 40) knock(420, .06, .08); if (Math.random() < dt * 60) embers(add(add(c.p, side(c), (Math.random() - .5) * 1.2), UP, -.36), 2, 5); } if (!s.jump || s.drop || m && !c.mega) sport = false; /* a crash ends it, and it has to be lit again */ wide *= Math.exp(-dt * 2.2); shake = Math.max(shake, c.fire * (.12 + c.blue * .14), c.stalled ? .3 : 0); P.roll = Math.asin(clamp(side(c)[1], -1, 1)); },
    vacuum(dt, n, s) { const fit = harm.fit; if (fit.dead || harm.hurts.parts.some(p => p.gone && p.type === 'eye')) once.clean = once.home = false; if (!fit.suck) once.clean = false; const act = { f: s.f, r: s.r, turbo: s.drop && fit.power > .7, hop: s.jump, clean: once.clean, home: once.home }, was = c.mode; once = {};
      for (let i = 0; i < n; i++) { firm(() => sweep(c, act, B, props, dt / n)); act.clean = act.home = false; if (c.sprung) knock(420, .16, .12); if (c.hit > 1.5) bang(c.hit, .012, 210, Math.min(.35, .04 + c.hit * .025), .14); if (c.bump > .8) bang(c.bump, .015, 260, Math.min(.4, .05 + c.bump * .025), .13); nibble += c.ate; }
      if (nibble && Math.random() < dt * 40) { knock(1900 + Math.random() * 1800, Math.min(.05, .012 + nibble * .003), .03); nibble = 0; } if (c.mode === 'docked' && was !== 'docked') bang(1, .05, 520, .16, .07); if (c.empty > 0 && Math.random() < dt * 40) knock(480 + Math.random() * 260, .07, .12);
      if (c.mode !== 'docked') behind(dt, c.yaw, .6, c.mode === 'drive' ? 3.4 : 1.6, -.27); P.roll = 0; },
    delivery(dt, n, s) { const act = { f: s.f, r: s.r, turbo: (sport || s.drop) && harm.fit.power > .7, hop: s.jump, lid: once.lid }; once = {};
      for (let i = 0; i < n; i++) { firm(() => deliver(c, act, B, props, dt / n)); act.lid = false; if (c.sprung) knock(300, .2, .14); if (c.hit > 1.5) bang(c.hit, .015, 130, Math.min(.4, .05 + c.hit * .03), .18); if (c.bump > .8) bang(c.bump, .02, 180, Math.min(.45, .06 + c.bump * .03), .16); if (c.event) knock({ open: 900, load: 240, drop: 210, shut: 420 }[c.event], .16, c.event === 'open' ? .06 : .10); }
      behind(dt, c.yaw, .6, 3.2, -.2); P.roll = 0; },
    taxi(dt, n, s) { const act = { f: s.f, r: s.r, sport: (sport || s.drop) && harm.fit.power > .7, slide: s.jump || !!has('Space') && !harm.fit.dead, lid: once.lid }; once = {};
      for (let i = 0; i < n; i++) { firm(() => driveTaxi(c, act, B, props, dt / n)); act.lid = false; if (c.hit > 1.5) { bang(c.hit, .02, 95, Math.min(.5, .05 + c.hit * .03), .24); spray(c.legs, Math.min(6, c.hit * .6), 2); } if (c.bump > 1.2) bang(c.bump, .035, 150, Math.min(.6, .08 + c.bump * .04), .24); if (c.event === 'open') knock(520, .08, .28); if (c.event === 'shut') { knock(210, .22, .10); knock(700, .06, .06); } if (c.event === 'load') chime(660, 880); if (c.event === 'paid') chime(784, 988, 1319); }
      tracks(2.4, dt); if (c.slip > .35 && Math.random() < dt * 26) knock(900 + Math.random() * 400, .06, .12); if (c.u > -1) behind(dt, c.yaw, 1, 3.4, -.17); P.roll = clamp(-c.w * c.u * .008, -.2, .2); },
    palm(dt, n, s) { const act = { ...s, flip: once.flip }; once = {}; for (let i = 0; i < n; i++) { firm(() => flyPalm(c, act, B, dt / n)); act.flip = false; if (c.hit > .8) { shake = Math.min(.5, shake + c.hit * .012); knock(1300, Math.min(.3, .04 + c.hit * .02), .07); } if (c.event === 'flip') knock(700, .10, .30); if (c.event === 'land') knock(900, .08, .06); }
      if (!steered && Math.hypot(c.v[0], c.v[2]) > .6) tilt += (-.3 - tilt) * ease(1.4, dt); P.roll = c.roll * .5; },
    rover(dt, n, s) { if (!steered && Math.abs(swing) < .05 && c.u > 1) look += wrap(c.yaw - look) * ease(2.6, dt); const act = { ...s, slide: s.drop, grab, look }; grab = false; for (let i = 0; i < n; i++) { const h = c.hands; firm(() => rove(c, act, B, stuff(), dt / n)); act.grab = false; if (h !== c.hands) knock(c.hands === 'hold' ? 520 : 900, .12, .07); if (c.sprung) { knock(300, .3, .2); spray(c.legs, 4, 1.6); } if (c.hit > 1.5) { bang(c.hit, .02, 110, Math.min(.5, .05 + c.hit * .025), .22); spray(c.legs, Math.min(6, c.hit * .6), 2); } if (c.bump > 1.5) bang(c.bump, .04, 180, Math.min(.6, .08 + c.bump * .04), .2); } wheels(c, B, dt); tracks(1, dt); if (c.legs.some(L => L.slip > 3) && Math.random() < dt * 22) knock(1100 + Math.random() * 500, .05, .12); P.roll = c.roll * .3; },
    dash(dt, n, s) { c.fuel = 1; c.dry = false; for (let i = 0; i < n; i++) { firm(() => dash(c, s, B, props, dt / n)); if (c.pop > 0) { pop = 1; knock(150, .16, .09); knock(950, .05, .05); shake = Math.min(1, shake + .05); } if (c.pop < 0) knock(230, .08, .08); if (c.fired) { embers(at(c, [0, -.1, 1.3]), 14, 9); knock(90, .5, .35); knock(1800, .12, .25); shake = Math.min(1, shake + .22); wide = 1; } if (c.sprung) { knock(300, .25, .18); spray(c.legs, 4, 1.6); } if (c.hit > 2) { bang(c.hit, .025, 100, Math.min(.55, .05 + c.hit * .03), .24); spray(c.legs, Math.min(6, c.hit * .6), 2); } if (c.bump > 4) embers(add(add(c.p, mul(c.v, .02)), UP, -.1), 12, 8); if (c.bump > 1.5) bang(c.bump, .04, 170, Math.min(.7, .08 + c.bump * .04), .25); } c.held = s.slide; rollers(c, B, dt); tracks(2.6, dt);
      if (!steered && c.u > 1.5) { const go = Math.atan2(-c.v[0], -c.v[2]), to = c.yaw + clamp(wrap(go - c.yaw), -1, 1) * .72; look += wrap(to - look) * ease(5.5, dt); tilt += (-.15 - tilt) * ease(1.2, dt); } wide *= Math.exp(-dt * 2.6); P.roll = -clamp(c.w * c.u * .012, -.35, .35); shake = Math.max(shake, clamp((c.u - 34) / 26, 0, 1) * .10 + c.boost * .05); } };
  // back to the last clear place when the ground has swallowed it, or it is jammed in a gap too tight to drive out of
  function rescue(s, dt) { if (harm.fallen) { if (c.p[1] < B.land(c.p[0], c.p[2]) - 6 || !c.p.every(Number.isFinite)) put(good[0], c.yaw || 0); return; } if (kind === 'crawl' || kind === 'palm' || flying(kind)) { if (c.p[1] < B.land(c.p[0], c.p[2]) - 6 || !c.p.every(Number.isFinite)) put(kind==='valkyrie'?good[0]:kind === 'strike' ? add(good[0], UP, 40) : good[0], look); else if (away(c.p, good.at(-1)) > 6 && (c.grip || kind === 'palm' && !c.off || flying(kind))) { good.push([...c.p]); good.splice(0, good.length - 3); } return; }
    const V = Math.hypot(...c.v), walls = Math.abs(c.v[1]) < 3 && (s.f || s.r) && away(c.p, from) < .5 ? close(B, c.p[0], c.p[2]).map(b => bar(b, c.p[0], c.p[2], .95, c.p[1] + .1, c.p[1] + .5)).filter(Boolean) : [], jam = walls.some(a => walls.some(b => dot(a.n, b.n) < -.4)); if (!jam) { from = [...c.p]; stuck = 0; } else stuck += dt; const lost = c.p[1] < B.land(c.p[0], c.p[2]) - 2.5; if (stuck > 1.6 || lost || !c.p.every(Number.isFinite)) return put(good[0], errand(kind) ? c.yaw || 0 : look); if (c.grip && c.p[1] - c.floor < 1.6 && away(c.p, good.at(-1)) > 5 && !close(B, c.p[0], c.p[2]).some(b => bar(b, c.p[0], c.p[2], 1.5, c.floor + 1.3, c.p[1] + 1))) { good.push([c.p[0], c.floor, c.p[2]]); good.splice(0, good.length - 3); } }
  // ---- the camera. what it looks along is also where a leap is aimed
  function view(dt) { const V = Math.hypot(P.vx, P.vz), rush = clamp(kind==='car'?V/OVERDRIVE:kind==='valkyrie'?c.speed/VALKYRIE.fast:kind === 'strike' ? (Math.hypot(V, P.vy) - 20) / 65 : kind === 'dash' ? V / 58 : kind === 'vacuum' ? V / 17 : kind === 'delivery' ? V / 15 : kind === 'taxi' ? V / TAXI.fast : kind === 'palm' ? V / PALM.sport.speed : V / 28, 0, 1), e = ease(FOLLOW[kind] * (kind === 'strike' ? 1 + c.over : 1), dt); trail = trail.map((v, i) => v + (c.p[i] - v) * e); frame.step(dt, kind, rush, kind === 'strike' ? c.blue * .3 + c.over * .12 : c.boost ?? c.turbo ?? c.rush ?? 0, fpv, (v, far) => ray(B, add(c.p, UP, .1), v, far)?.t ?? far); shake *= Math.exp(-dt * 6); bend += (P.roll * .18 - bend) * ease(5, dt); let a = look, p = tilt, b = 0, eye, f, r, u;
    if(kind==='valkyrie'){
      if(fpv){
        eye=at(c,[0,.06,-4.3]);a=c.yaw;p=c.pitch;b=c.roll;
      }else{
        const idle=1-clamp(c.speed/24,0,1);
        a=c.yaw-.63*idle;
        p=(c.loop?0:c.pitch*.91)-.205-.12*idle; // in a loop the camera stays level and watches it go round
        const back=[Math.sin(a)*Math.cos(p),-Math.sin(p),Math.cos(a)*Math.cos(p)];
        const {p:q,t:m}=follow(B,c.p,add(trail,UP,.5),back,dist*frame.far,.45);
        open+=(m-open)*(m<open?1:ease(7,dt));
        eye=add(q,back,open);
        p-=.017;
      }
    }else if(fpv && kind==='car'){
      eye=at(c,[0,.52,-1.09]);a=c.yaw;p=-.08+c.pitch*.7;b=c.roll*.55;
    }else if (fpv) { eye = kind === 'crawl' ? place(c, [0, .12 * CRAWL_SIZE, -.8 * CRAWL_SIZE]) : kind === 'prowl' ? at(c, EYE) : kind === 'rover' ? at(c, [0, .62, -.98]) : kind === 'dash' ? at(c, [0, .72, -.75]) : kind === 'taxi' ? onTaxi(c, [0, 1.50, -.95]) : kind === 'delivery' ? onBot(c, [0, 1.0, -.62]) : kind === 'vacuum' ? onBot(c, [0, .21, -.66]) : kind === 'palm' ? add(c.p, [-Math.sin(c.yaw) * .11, .02, -Math.cos(c.yaw) * .11]) : add(add(c.p, c.f, 1.5), c.u, .1); if (kind === 'rover') { p += c.pitch * .6; b = c.roll * .6; } if (kind === 'taxi' || kind === 'delivery') { p = p * .6 + c.pitch; b = c.roll * .6; } if (kind === 'vacuum') p = p * .5 + c.pitch; if (kind === 'palm') { a = c.yaw; p = p * .5 + c.pitch * .25; b = c.roll * .4; } if (kind === 'dash') { p += .1 + c.pitch * .6; b = c.roll * .6; } }
    else { const o = tilt > 0 && kind !== 'strike' ? tilt * .12 : tilt, back = [Math.sin(look) * Math.cos(o), -Math.sin(o), Math.cos(look) * Math.cos(o)]; let q = add(trail, UP, kind === 'palm' ? .05 : kind === 'vacuum' ? .24 + (c.mode === 'docked' ? .21 : 0) : kind === 'delivery' ? .63 : kind === 'prowl' ? .33 + lift : .55 + ( kind === 'taxi' ? .45 : kind === 'strike' ? .7 : kind === 'rover' ? .75 : kind === 'dash' ? .62 : kind==='car' ? .15+rush*.24 : lift)); if (kind === 'crawl') q = add(add(q, UP, -.55 * (1 - CRAWL_SIZE)), c.u, .3 * CRAWL_SIZE); const far = dist * frame.far, gap = kind === 'palm' ? .1 : kind === 'vacuum' ? .24  : kind === 'prowl' || kind === 'delivery' ? .3 : .45, h = follow(B, c.p, q, back, far, gap), m = h.t; q = h.p; open += (m - open) * (m < open ? 1 : ease(4, dt)); eye = add(q, back, open); p -= .02; b = bend; }
    if (fpv && kind === 'strike') { f = c.f; r = cross(c.f, c.u); u = c.u; } else { p += Math.sin(time * 57) * shake * .02; b += Math.sin(time * 71) * shake * .03; f = [-Math.sin(a) * Math.cos(p), Math.sin(p), -Math.cos(a) * Math.cos(p)]; const R = [Math.cos(a), 0, -Math.sin(a)], U = cross(R, f), C = Math.cos(b), S = Math.sin(b); r = R.map((v, i) => v * C + U[i] * S); u = U.map((v, i) => v * C - R[i] * S); }
    L = { eye, right: r, up: u, fwd: f, fov: (kind==='car' ? (fpv?74:43)+rush*(fpv?13:21)+c.boost*3 :
      kind==='valkyrie' ? (fpv?75:48)+rush*16+c.boost*2+c.ignition*4 : (fpv ? 74 : 58) + rush * (kind === 'dash' ? 20 : 16) + (kind === 'dash' ? c.boost * 6 + wide * 7 : kind === 'strike' ? c.blue * 12 + c.over * 9 + wide * 8 : 0)) * Math.PI / 180, focus: [P.x + f[0] * 30, P.y, P.z + f[2] * 30], dist: 160, sharp: fpv ? 160 : frame.from(frame.reach(eye, f, c.p)), lens: fpv ? 0 : frame.lens(frame.reach(eye, f, c.p)), ...tight(eye, kind === 'palm' || kind === 'vacuum' ? .1 : kind === 'prowl' || kind === 'delivery' ? .2 : .45) }; }
  // close to a wall the picture starts nearer to the eye, so its corners do not cut into it
  function tight(eye, most) { const r = fpv ? most : Math.max(.06, Math.min(most, clearance(B, eye, .45))); return r < .45 ? { radius: Math.min(r, world.cameraRadius?.(eye) ?? r) } : null; }
  const sight = () => { const o = add(L.eye, L.fwd, fpv ? .2 : open + .4), h = ray(B, o, L.fwd, 90); return aimed = h && away(h.p, c.p) < 3 ? { o: add(h.p, L.fwd, 1.6), d: L.fwd } : { o, d: L.fwd }; };
  // ---- the parts, and the small effects
  function crumbs(dt) { let n = 0; for (const q of dust) { if (q.t <= 0) continue; q.t -= dt; q.v = add(mul(q.v, Math.exp(-dt * 3)), UP, -3 * dt); q.p = add(q.p, q.v, dt); if (q.t > 0) grit.set(n++, [...q.p, 0, q.s, q.s, q.s, 16, .42, .39, .34, 1]); } grit.send(n); }
  function effects(dt) { crumbs(dt); skids.send(Math.min(laid, skids.n));
    if (kind === 'vacuum') { let m = 0; for (const o of c.dust) if (!o.gone && m < dirt.n) dirt.set(m++, [o.p[0], o.p[1] + o.s * .35, o.p[2], o.a, o.s, o.s * .55, o.s * 1.25, 16, ...DIRT[o.tone * 4 | 0], 1]); dirt.send(m); }
    const G = c.plan; let k = 0; if (G) { const col = G.sure ? [1, .28, .03] : [.9, .95, 1], far = p => Math.max(1, away(p, L.eye) / 9); let was = c.p, gone = 0; for (const p of G.path) { gone += away(p, was); was = p; if (gone > (k + 2) * .8 * (1 + k * .03) && k < dots.n) { const s = .07 * far(p); dots.set(k++, [p[0], p[1] - s / 2, p[2], 0, s, s, s, 7 + 16, ...col, 2.5]); } } if (G.end) { const N = G.n || UP, e = kind === 'crawl' ? add(G.end, N, .06 - field(B, G.end).near) : add(G.end, UP, .06), s = Math.max(1, far(e) * .45); /* turn the ring's face to the surface */ const h = Math.hypot(N[0], N[2]); ringP.set(0, [...e, h > .01 ? Math.atan2(N[0], N[2]) : 0, Math.atan2(h, N[1]), 0, 1, 7 + 16 + 256 + 512, ...col, 2.5]); } } // a string of lights stands over the next stop, seen from far off
    if ((kind === 'delivery' || kind === 'taxi') && c.stop && c.stage !== 'leave' && c.stage !== 'board') { const far = Math.max(1, away(c.stop, L.eye) / 14), go = c.stage === 'fetch' || c.stage === 'call', col = go ? [1, .28, .03] : [.05, .85, .28], tall = kind === 'taxi' ? 34 : 20; for (let i = 0; i < 14; i++) { const s = .19 * far, h = tall / 22; dots.set(k++, [c.stop[0], c.stop[1] + .6 + ((i + time * .6) % 14) * tall / 14, c.stop[2], 0, s, h, s, 7 + 16, ...col, 1.9]); } } dots.send(k); ringP.send(G?.end ? 1 : 0);
    hot(dt); }
  // jets, wingtip ribbons, light trails and the vapour cone
  const FIRE = { strike: [[3.6, 1.15, .28], .165, 3.4], dash: [[1.25, .62, 4.2], .062, 1.5], rover: [[3.4, 1.35, .36], .088, 1.0] };
  function hot(dt) { const jets = [], ribbons = [], V = Math.hypot(...c.v), D = MODEL[kind], F = FIRE[kind]; pop *= Math.exp(-dt * 16); boom *= Math.exp(-dt * 2.6);
    if(kind==='valkyrie' && !D.root.visible)wake.length=0;
    if(kind==='valkyrie' && D.root.visible){
      const {flame}=D.effects;
      if(flame.visible){
        const z=D.body.matrixWorld.elements;
        const col=[3.6,1.15,.28].map((v,i)=>v+([.32,1.25,5.2][i]-v)*c.boost);
        jets.push({p:at(c,[0,.125,4.558]),d:[z[8],z[9],z[10]],r:.235*flame.scale.x,
          l:flame.scale.z,power:c.thrust*(1-c.brake),col,seed:.37});
      }
      if(dt){
        const load=clamp((Math.abs(c.turn)+Math.abs(c.elevator))*V/115,0,1);
        const strength=c.landed?0:clamp((V-26)/59,0,1)*Math.min(1,.12+.42*c.boost+.55*load);
        for(const w of wake){w.k*=Math.exp(-dt*3.2);w.r+=dt*.18;}
        wake.unshift({q:[at(c,[-4.06,.04,2.24]),at(c,[4.06,.04,2.24])],k:strength,r:.065});
        wake.length=Math.min(84,wake.length);
      }
    }
    if (F && !(fpv && kind !== 'strike')) { const b = c.blue || 0, o = c.over || 0, col = F[0].map((v, i) => { const m = v + ([.32, 1.25, 5.2][i] - v) * b; return m + ([.55, 1.9, 5.4][i] - m) * o; }), r = F[1] * (1 + b * .3 + o * .2), l = F[2] * (1 + b * .6 + o * .5), k = kind === 'strike' ? c.fire : c.boost, power = Math.max(k, pop * .8) * (.93 + Math.random() * .14) * (1 - o * .45); (D.flames || [D.flame]).forEach((f, i) => { const p = f.matrixWorld.elements, d = f.parent.matrixWorld.elements, h = Math.hypot(d[8], d[9], d[10]) || 1; jets.push({ p: [p[12], p[13], p[14]], d: [d[8] / h, d[9] / h, d[10] / h], r: r * (1 + (c.kick > 0 ? .3 : 0)), l: l * (.35 + .65 * k) * (.92 + Math.random() * .16) * (c.kick > 0 ? 1.35 : 1), power, col, seed: i * .37 }); }); }
    if (dt && (kind === 'strike' || kind === 'dash')) { const st = kind === 'strike', now = st ? { q: D.tips.map(t => add(add(add(c.p, side(c), t[0]), c.u, t[1]), c.f, -t[2])), k: c.landed || c.slide ? 0 : clamp((Math.abs(c.g) - 1.25) * .5, 0, .85) * clamp((V - 18) / 20, 0, 1) + c.fire * .16, r: .035 } : { q: [-1, 1].map(e => at(c, [e * .61, .16, 1.13])), k: clamp(c.boost * .9 + (c.slip > .4 ? .35 : 0), 0, 1) * .9 * clamp(V / 12, 0, 1), r: .022 }; for (const w of wake) { w.k *= Math.exp(-dt * (st ? 1.1 : 3.2)); if (st) w.r += dt * .10; } if (wake.length > 1 && away(wake[1].q[0], now.q[0]) < (st ? 1.3 : .55)) wake[0] = now; else wake.unshift(now); wake.length = Math.min(wake.length, 84); } if (wake.length > 1) ribbons.push({ pts: wake, glow: kind === 'dash', col: kind === 'dash' ? [.9, .5, 3.4] : [1, 1, 1] });
    let cone = null; if (kind === 'strike') { const go = clamp((V - 66) / 14, 0, 1) * c.fire; if (V > 78 && was <= 78 && c.fire > .5) { boom = 1; knock(70, .7, .5); shake = Math.min(1, shake + .4); } was = V; veil += (Math.max(go * (.34 + .16 * Math.sin(time * 7.3) * Math.sin(time * 3.1)), boom) - veil) * ease(veil < boom ? 24 : 7, dt); cone = { p: c.p, f: c.f, r: 2.3 + (1 - boom) * .5, k: veil }; const y = c.p[1] - under(B, c.p[0], c.p[2], c.p[1]); if (c.fire > .3 && y < 7 && Math.random() < dt * 40) fog.puff([c.p[0] - c.f[0] * 3, c.p[1] - y + .3, c.p[2] - c.f[2] * 3], [(Math.random() - .5) * 9, .6, (Math.random() - .5) * 9], .5, 2.6, 1.3, .34 * (1 - y / 7), DUST, .3); }
    if (WHEELS(kind) && c.grip && V > 17 && Math.random() < dt * V * .55) { const L = c.legs[2 + (Math.random() * 2 | 0)]; if (L?.down) fog.puff(add(L.foot, UP, .12), add(mul(c.v, .35), [(Math.random() - .5) * 2, .4, (Math.random() - .5) * 2]), .18, 1.1, .8, .10 + .10 * c.boost, DUST, .3); }
    E.fx = fog.send(dt, L.eye, L.fwd, windAt(...c.p, time), jets, ribbons, cone); }
  function draw(dt) { const R = rows[kind], D = R.D; if (kind === 'crawl') poseCrawl(D, c); if (kind === 'strike') poseStrike(D, c, dt); if (kind === 'prowl') poseProwl(D, c, look, tilt, dt); if (kind === 'rover') { D.cab.visible = !fpv; poseRover(D, c, tilt, dt); } if (kind === 'dash') poseDash(D, c, time, dt);
    if(kind==='car')poseCar(D,c); if (kind === 'vacuum') poseVacuum(D, c); if (kind === 'delivery') poseDelivery(D, c); if (kind === 'taxi') poseTaxi(D, c); if (kind === 'palm') posePalm(D, c, dt, tilt);
    if(kind==='valkyrie')poseValkyrie(D,c,time);
    D.root.visible=(!fpv || WHEELS(kind)) && (kind!=='valkyrie' || away(L.eye,c.p)>4.65);
     harm.settle(dt, () => R.show()); harm.chart(); }
  // the Scout keeps its own pilot, but is drawn here like the rest
  function drawScout(dt) { const R = rows.scout ??= createRows(E, world, 'scout'), D = R.D, d = scout.d; D.root.position.set(d.x, d.y, d.z); D.root.rotation.set(0, d.yaw, 0); D.body.rotation.set(d.pitch, 0, d.roll); D.gimbal.rotation.x = clamp(scout.tilt, -1.3, .4); D.rotors.forEach(r => r.spin.rotation.y = scout.spin * r.way); D.root.visible = !scout.fpv; harm.settle(dt, () => R.show()); harm.chart(); }
  // what goes with some of them: the marked stops, the parcel put down, the passengers and the vacuum's dock
  function extras() { const have = {}, row = k => rows[k] ??= createRows(E, world, k), M = k => row(k).D; if (kind === 'delivery') { poseStop(M('stop'), c, time); M('stop').ring.scale.set(1, 1, 1); poseLeft(M('left').root, c); have.stop = have.left = 1; }
    if (kind === 'taxi') { poseStand(M('stand'), c, time); M('stand').ring.scale.set(1, 1, 1); const o = c.who, far = o ? Math.hypot(o.p[0] - c.p[0], o.p[2] - c.p[2]) : 0; poseRider(M('rider0'), o?.mode === 'wait' ? o : null, time, c.stage === 'call' && far > 5 && far < 45 ? 1 : 0); poseRider(M('rider1'), c.left, time, c.left && c.left.t < .3 ? 1 : 0); have.stand = have.rider0 = have.rider1 = 1; }
    if (kind === 'vacuum') { poseDock(M('dock'), c, time); have.dock = 1; } for (const k of EXTRA) { const R = rows[k]; if (!R) continue; have[k] && R.D.root.visible && R.D.root.scale.x > .5 ? R.show() : R.hide(); } }
  function things() { extras(); props.forEach((o, i) => { const R = rows['loose' + i] ??= createRows(E, world, 'loose' + i); if (!loose || o.p[1] < -800 || away(o.p, L.eye) > 250) return R.hide(); R.D.root.position.fromArray(o.p); R.D.root.quaternion.fromArray(o.q); R.show(); }); }
  // Support is local to a column. Quantise the actual top, not an instance
  // index, so reordering the bake cannot silently select a higher deck.
  function support(p) {
    const [x,y,z]=p, layer=layerAt(...p), top=W.floor(x,z,y,0);
    return {layer:layer.id, support:[layer.id,Math.round(x*10),Math.round(z*10),Math.round(top*100)].join('/')};
  }
  function save(){
    const d=kind==='scout'?scout.d:P, p=[d.x,d.y,d.z];
    return {version:1,kind,p,yaw:kind==='scout'?scout.look:look,...support(p)};
  }
  function restore(r,towing){
    if(r?.version!==1 || !FLEET.some(([k])=>k===r.kind) || !Array.isArray(r.p) ||
       r.p.length!==3 || !r.p.every(Number.isFinite) || !Number.isFinite(r.yaw)) return false;
    const {p,yaw}=r, hit=support(p);
    if(hit.layer!==r.layer||hit.support!==r.support)return false;
    if(kind!==r.kind)pick(r.kind);
    const layer=B.select(p);
    ceiling=Math.min(p[1]+.15,layer.roof-.5);
    on=true;
    if(kind==='scout'){
      scout.hover([p[0]+Math.sin(yaw)*4.6,p[1]+.55,p[2]+Math.cos(yaw)*4.6],yaw,0,58);
      B.select([scout.d.x,scout.d.y,scout.d.z]);
    } else {
      const q=flying(kind)?p:towing?road(p[0],p[2],roof(p[0],p[2])):[p[0],roof(p[0],p[2]),p[2]];
      if(layerAt(...q).id!==r.layer)return false;
      put(q,yaw);view(0);
    }
    return B.layer.id===r.layer;
  }
  const whereIs = () => { if (!c.stop) return ''; const x = c.p[0] - c.stop[0], z = c.p[2] - c.stop[2], a = wrap(Math.atan2(x, z) - look); return `${Math.round(Math.hypot(x, z))} m ${Math.abs(a) < .3 ? 'ahead' : Math.abs(a) > 2.6 ? 'behind you' : a > 0 ? 'to the left' : 'to the right'}`; }, kmh = v => Math.round(v * 3.6) + ' km/h';
  const SAY = { vacuum: v => `${c.empty > 0 ? 'Emptying the bin' : c.mode === 'docked' ? 'In the dock' : c.mode === 'home' ? 'Going back to the dock' : c.mode === 'clean' || c.mode === 'leave' && c.then === 'clean' ? 'Cleaning by itself' : !c.grip ? 'In the air' : c.turbo > .5 ? 'Turbo' : v < .2 ? 'Ready' : 'Vacuuming'}, ${kmh(v)}, ${c.total ? Math.floor(100 * (1 - c.left / c.total)) : 100}% clean`,
    delivery: v => `${c.wait > 0 ? c.stage === 'fetch' ? 'Loading' : 'Delivering' : `${c.stage === 'fetch' ? 'Pick up a parcel' : 'Deliver the parcel'}, ${whereIs()}`}, ${kmh(v)}, ${c.done} delivered`,
    taxi: v => `${{ call: `Pick up a passenger, ${whereIs()}`, board: 'Passenger getting in', ride: `Drop off, ${whereIs()}, ${c.stars.toFixed(1)} stars`, leave: c.who?.mode === 'gone' ? `Paid $${c.fare}${c.quick ? ', quick trip' : ''}` : 'Passenger getting out' }[c.stage]}, ${kmh(v)}, $${c.money} earned`,
    palm: v => `${c.off ? 'Engine off, press Space to start' : c.landed ? 'Landed, hold Space to take off' : c.flip ? 'Flip' : sport ? 'Fast' : 'Flying'}, ${kmh(Math.hypot(v, P.vy))}` };
  return {harm, save, load:r=>restore(r,false), tow:(r=save())=>restore(r,true), FLEET, HELP, B, get kind() { return kind; }, get frame() { return frame; }, get c() { return c; }, get props() { return stuff(); }, scout, pick, press, get d() { return kind === 'scout' ? scout.d : P; }, get quiet() { return scout.quiet; }, get look() { return kind === 'scout' ? scout.look : look; }, set look(v) { kind === 'scout' ? scout.look = v : look = v; }, get tilt() { return kind === 'scout' ? scout.tilt : tilt; }, set tilt(v) { kind === 'scout' ? scout.tilt = v : tilt = v; }, set dist(v) { kind === 'scout' ? scout.dist = v : dist = open = v; },
    get dial() {
      if(kind==='car')return {rev:c.rpm/8800,fuel:c.fuel,hot:c.rpm>8150,ready:c.boost>.5,
        gear:c.u<-.5?'R':c.gear+1,kmh:Math.round(Math.hypot(P.vx,P.vz)*3.6)};
      return kind === 'dash' ? { rev: clamp(c.rpm / REV.red, 0, 1), fuel: c.fuel, hot: c.rpm > 7700, ready: c.heat > .45, gear: c.u < -.5 ? 'R' : c.gear + 1, kmh: Math.round(Math.hypot(P.vx, P.vz) * 3.6) } : null; },
    hover(eye, a, t, fov) { on = true; if (kind === 'scout') {scout.hover(eye,a,t,fov); B.select([scout.d.x,scout.d.y,scout.d.z]);return;} land3(eye, a); view(0); }, start(p, yaw) { on = true; harm.land(); ceiling=Math.min(p[1]+.45,B.select(p).roof-.5); if (kind === 'scout') { scout.start(p, yaw); return harm.mend(true); } put(kind==='valkyrie' ? launchPoint(p,yaw) : kind === 'strike' ? [p[0], Math.min(B.layer.roof-5,roof(p[0], p[2]) + 45), p[2]] : [p[0], under(B, p[0], p[2], p[1] + .5), p[2]], yaw, undefined, true); harm.mend(true); view(0); },
    stop() { for(const bus of trees.values()) bus.mute(true); on = false; E.fx = null; fog.clear(); rows[kind]?.hide(); harm.away(); for (const k of EXTRA) rows[k]?.hide(); if (kind !== 'scout') { clear(); hum(0); kind = 'scout'; } for (let i = 0; i < LOOSE.length; i++) rows['loose' + i]?.hide(); loose = false; scout.stop(); }, grab() { if (kind === 'scout') return scout.grab(); sound(); scout.lock(); }, aim(dx, dy) { if (kind === 'scout') return scout.aim(dx, dy); steered = 1.2; look -= dx * .0026; tilt = clamp(tilt - dy * .0022, -1.3, top()); }, zoom(v) { if (kind === 'scout') return scout.zoom(v); dist = clamp(dist * Math.exp(v * .0012), NEAREST[kind] ?? 2.6, 14); },
    advance(dt, t) { if (loose) stepAll(dt); if (kind === 'scout') { const was = harm.before(); scout.advance(dt, t); harm.after(dt, was); bumps(dt, [scout.d.x, scout.d.y, scout.d.z]); B.select([scout.d.x,scout.d.y,scout.d.z]); L = scout.lens(t); time = t; drawScout(dt); if (loose) things(); crumbs(dt); E.fx = fog.send(dt, L.eye, L.fwd, windAt(scout.d.x, scout.d.y, scout.d.z, t), [], [], null); return; } if (!L || away(L.eye, c.p) > 40) view(0); time = t; steered = Math.max(0, steered - dt); const s = driving(kind) ? pedals(dt) : sticks(dt), n = Math.max(1, Math.ceil(dt * 120)); if (kind === 'crawl' || kind === 'prowl') sight(); B.select(c.p); const S1 = harm.before(); if (!harm.falling(dt, s)) { MOVE[kind](dt, n, s); harm.edge(dt); } copy(); harm.after(dt, S1); rescue(s, dt); bumps(dt, c.p); copy(); view(dt); draw(dt); things(); effects(dt); hum(dt); },
    lens(t) { return kind === 'scout' ? scout.lens(t) : L; },
    read() { if (kind === 'scout') return scout.read(); if (harm.fallen) return harm.say(); if (errand(kind) || kind === 'palm') return SAY[kind](Math.hypot(P.vx, P.vz));
      if(kind==='car'){
        const mode=!c.grip?'Airborne':c.slip>.24?'Drifting':c.brake>.8?'Braking':c.held?'Handbrake':
          c.boost>.55?'Overtake':Math.abs(c.u)<.3?'Ready':c.u<0?'Reverse':'Drive';
        return 'Vector GT · '+mode+' · '+Math.round(c.rpm/10)*10+' rpm';
      }
      if(kind==='valkyrie'){
        const mode=c.landed?'Hold Space to launch':c.brake>.4?'Air brake':c.burning?'Boost':
          c.launch>0?'Launching':c.fast?'Boost armed':c.thrust>.46?'Thrust':'Cruise';
        const h=c.p[1]-under(B,c.p[0],c.p[2],c.p[1])-VALKYRIE.belly;
        return 'Valkyrie · '+mode+' · '+Math.max(0,h).toFixed(1)+' m AGL · '+Math.round(c.speed*3.6)+' km/h';
      }
      const V = Math.hypot(P.vx, P.vz), k = ` ${Math.round(Math.hypot(V, kind === 'dash' || kind === 'rover' ? 0 : P.vy) * 3.6)} km/h`; if (kind === 'crawl') return (!c.grip ? 'In the air' : c.charge ? 'Aiming' : c.slip ? 'Skidding' : c.n[1] > .7 ? sport ? 'Running' : 'Walking' : c.n[1] < -.5 ? 'Upside down' : 'Climbing') + ',' + k; if (kind === 'prowl') return (c.climb ? 'Climbing up' : !c.grip ? 'In the air' : c.charge ? 'Ready to pounce' : c.slip ? 'Skidding' : c.edge ? 'Stopped at a drop' : c.sit > .5 ? 'Sitting' : c.low > .5 ? 'Stalking' : V < .3 ? 'Standing' : V < 3 ? 'Walking' : V < 7 ? 'Trotting' : 'Running') + ',' + k; if (kind === 'strike') return (c.landed ? 'Landed, hold Space to launch' : c.slide ? 'Skidding' : c.stalled ? 'Stalling, nose down' : c.ultra ? 'Ultra speed' : c.mega ? sport === 2 ? 'Ultra speed ready' : Math.hypot(...c.v) > STRIKE.ultra ? 'Mega speed, press F for ultra speed' : 'Mega speed' : c.fire > .5 ? sport ? 'Mega speed ready' : Math.hypot(...c.v) > STRIKE.mega ? 'Top speed, press F for mega speed' : 'Booster' : 'Gliding') + `, ${Math.round(c.fuel * 100)}% booster,` + k; if (kind === 'rover') return (c.hands === 'reach' ? 'Reaching' : !c.grip ? 'In the air' : c.charge ? 'Ready to jump' : c.slip > .4 ? 'Sliding' : c.boost > .5 ? 'Boost' : V < .3 ? 'Parked' : c.u < 0 ? 'Reversing' : 'Driving') + ',' + k + (c.load && c.hands === 'hold' ? `, carrying a ${c.load.kind}` : c.near && V < 4 ? `, E to pick up the ${c.near.kind}` : ''); return !c.grip ? 'In the air' : c.charge ? 'Ready to hop' : c.kick > 0 ? 'Drift boost' : c.heat > .45 ? 'Drifting, straighten up for a boost' : c.slip > .4 ? 'Drifting' : c.boost > .5 ? 'Boost' : V < .3 ? 'Parked' : c.u < 0 ? 'Reversing' : 'Driving'; } };
  function bumps(dt, p) {
    const context=kind==='scout'?scout.audioContext:au?.A;
    const silent=scout.quiet || document.hidden || !on;
    for(const [A,bus] of trees) bus.mute(silent || context!==A);
    const done = junk.step(dt, p, kind, B, kind !== 'rover'); for (const e of done) { const k = Math.min(1, e.e / 400);
      if (e.k === 'thud') knock(150 + Math.random() * 90, .04 + k * .2, .11); if (e.k === 'tear') { knock(2400, .1, .2); knock(800, .08, .14); if (on && kind !== 'scout') for (let q = 0; q < 16; q++) kick(e.p, UP, [0, 0, 0], 3.2, .07); }
      if (['knock','snap','rustle','landTree'].includes(e.k) && context && !silent) {
        if(!trees.has(context)) trees.set(context,treeAudio(context));
        trees.get(context).play(e);
      } if (e.k === 'ping') knock(1250, .05, .35); if (e.k === 'clang') { knock(520, .16, .4); knock(1500, .07, .6); }
      if (e.k === 'squish') knock(90 + Math.random() * 40, .05 + k * .22, .09); if (e.k === 'snap') shake = Math.min(1, shake + .3); } }
  function stepAll(dt) { for (let n = Math.max(1, Math.ceil(dt * 120)), i = 0; i < n; i++) { stepProps(props, B, dt / n); for (const o of props) if (o.hit > 1.5) knock(o.kind === 'barrel' ? 420 : 260, Math.min(.35, o.hit * .035), .12); } } }

function jetAudio(au,jet,audible,fpv){
  const rush=jet?jet.speed/VALKYRIE.fast:0;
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
  const active=audible && jet && !jet.landed;
  const level=active ? (.022*jet.thrust+.024*jet.boost+.016*rush)*(fpv ? .65 : 1) : 0;
  out.gain.setTargetAtTime(level,A.currentTime,.065);
  if(active)filter.frequency.setTargetAtTime(320+470*jet.thrust+610*jet.boost+260*rush,A.currentTime,.04);
}
