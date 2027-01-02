import canalViews from './canal-views.json' with {type:'json'};
import {installReports} from './bug-report.js';
import { cameraCollision } from './camera-collision.js';
import { freeFlight } from './free-flight.js';
import { createEngine } from './engine.js'; import { buildSquare } from './square.js'; import { height, caveAt } from './land.js'; import { footing } from './walk.js'; import { createFleet, FLEET, HELP, CODES, SLOTS } from './fleet.js'; import { reach } from './reach.js'; import { createPanel } from './drone-panel.js'; import { MISSION } from './district.js'; import { along } from './roads.js'; import { finder } from './finder.js';
const $ = s => document.querySelector(s), canvas = $('#c'), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Every knob, with its limits. The command line and (later) your sliders both use this list.
export const KNOBS = { fog: [.6, 0, 8], fogHeight: [150, 10, 800], fogNoise: [.75, 0, 1], sun: [.35, 0, 12], sunAngle: [-62, -180, 180], sunHeight: [21, 2, 88], sky: [.55, 0, 6], pillars: [3, 0, 40], pillarSize: [3, .5, 20], pillarHeight: [430, 50, 5000], windows: [1, 0, 6], torches: [.10, 0, 1], wet: [.5, 0, 1], exposure: [1, .05, 10], bloom: [.10, 0, .8], grain: [.028, 0, .3], shipX: [1250, -3000, 3000], shipY: [420, 40, 2000], shipZ: [520, -3000, 3000], snow: [.45, 0, 1], lens: [.17, 0, 2], crowd: [0, 0, 1], clear: [0, 0, 1], traffic: [1, 0, 3], scale: [1, .3, 2], style: [0, 0, 1], haze: [1, 0, 4], vivid: [.34, 0, 1], contrast: [1.32, .8, 1.8], textures: [1, 0, 1], grainy: [.9, 0, 2], bumps: [.8, 0, 2], bounce: [1, 0, 3], motion: [1, 0, 3] };
const S = Object.fromEntries(Object.entries(KNOBS).map(([k, v]) => [k, v[0]]));
// Two hours of the same city. Every view belongs to one of them.
const MOODS = { night: {}, dawn: { sun: 4.2, sunAngle: -101, sunHeight: 18, sky: 1.45, fog: .15, fogHeight: 300, fogNoise: .6, pillars: 1.2, windows: .5, torches: .03, exposure: .88, bloom: .07, shipX: -900, shipY: 330, shipZ: 3700, clear: 0, snow: .45 }, day: { sun: 6.6, sunAngle: -128, sunHeight: 34, sky: 1.75, fog: .06, fogHeight: 260, fogNoise: .5, pillars: .4, windows: .06, torches: .02, exposure: .80, bloom: .05, shipX: -900, shipY: 330, shipZ: 3700, clear: 1, snow: .4 } };
for (const k of Object.keys(MOODS.dawn)) MOODS.night[k] = KNOBS[k][0];
// The same hours in the vivid look: a hard bright sun and blue distance by day, dense humid blue by night. The original look above is untouched.
const VIVID = { night: { ...MOODS.night, sun: .62, sunHeight: 38, sky: .55, fog: .22, fogHeight: 260, windows: 1.25, exposure: 1, bloom: .10 }, dawn: { ...MOODS.dawn, sun: 6.4, sunHeight: 20, sky: 1.55, fog: .03, exposure: .66, bloom: .06 }, day: { ...MOODS.day, sun: 7.8, sunHeight: 40, fog: .006, exposure: .64, bloom: .05 } };
const NAMES = ['Original', 'Vivid']; function style(v, keep) { S.style = T.style = v ? 1 : 0; hour(mood, true); if (E) E.cut(); const b = $('#look'); if (b) b.textContent = 'Look: ' + NAMES[S.style]; if (keep) try { localStorage.setItem('look', S.style); } catch { } }
let mood = 'night'; const T = { ...S }; function hour(m, now) { mood = m; Object.assign(T, (S.style > .5 ? VIVID : MOODS)[m]); if (now) Object.assign(S, T); const b = $('#hour'); if (b) b.textContent = m[0].toUpperCase() + m.slice(1); }
export const SHOTS = { poster: { x: 0, y: 101.5, z: -428, dist: 1000, yaw: 0, pitch: -5.3, fov: 29 }, ramparts: { x: 40, y: 150, z: 2500, dist: 1780, yaw: 176, pitch: 2, fov: 40, mood: 'dawn' }, gate: { x: 60, y: 1290, z: 7400, dist: 4400, yaw: 184, pitch: -11, fov: 52, mood: 'dawn' }, river: { x: -1000, y: 130, z: 4300, dist: 1750, yaw: 116, pitch: 5, fov: 48, mood: 'dawn' }, towers: { x: 2750, y: 250, z: 3750, dist: 2100, yaw: 62, pitch: 7, fov: 36, mood: 'dawn' }, plan: { x: 0, y: 0, z: 4300, dist: 9800, yaw: 205, pitch: 29, fov: 38, mood: 'dawn' }, quarter: { x: -330, y: 10, z: 6600, dist: 900, yaw: 215, pitch: 27, fov: 42, mood: 'dawn' }, citadel: { x: 820, y: 120, z: 6800, dist: 640, yaw: 300, pitch: 14, fov: 44, mood: 'dawn' }, station: { x: 215, y: 2, z: 6455, dist: 215, yaw: 28, pitch: 24, fov: 50, mood: 'dawn' }, garrison: { x: 2300, y: 20, z: 1500, dist: 1500, yaw: 25, pitch: 20, fov: 44, mood: 'day' }, wall: { x: 1900, y: -90, z: 2900, dist: 900, yaw: 18, pitch: 5, fov: 46, mood: 'day' }, gardens: { x: -2500, y: 10, z: 1700, dist: 1100, yaw: 20, pitch: 22, fov: 44, mood: 'day' }, cave: { x: -2200, y: -150, z: 2850, dist: 620, yaw: 8, pitch: 4, fov: 52, mood: 'day' }, underground: { x: -2450, y: -250, z: 1800, dist: 520, yaw: 20, pitch: 8, fov: 62, mood: 'night' }, ostheim: { x: -3700, y: 20, z: -50, dist: 700, yaw: 30, pitch: 26, fov: 46, mood: 'day' }, crown: { x: 900, y: 30, z: -700, dist: 900, yaw: 20, pitch: 18, fov: 44, mood: 'day' }, port: { x: 0, y: -40, z: 9150, dist: 1700, yaw: 20, pitch: 17, fov: 46, mood: 'day' }, halo: { x: 3000, y: 60, z: 9700, dist: 1100, yaw: 300, pitch: 6, fov: 46, mood: 'day' }, suburbs: { x: 2500, y: 20, z: 6900, dist: 900, yaw: 200, pitch: 24, fov: 46, mood: 'day' }, hills: { x: 4400, y: 10, z: 7500, dist: 900, yaw: 20, pitch: 20, fov: 46, mood: 'day' }, canalcity: { x: 1500, y: -280, z: 3800, dist: 620, yaw: 215, pitch: 26, fov: 46, mood: 'day' } };
for (const k in SHOTS) SHOTS[k].fov ??= 34;
const KEYS = ($('#keys').innerHTML = HELP.free), cam = { ...SHOTS.poster }, goal = { ...cam }; let E, world, paused = false, time = 0, last = 0, fps = 60, cinema = false, msAt = 0;
const dec = v => v * Math.PI / 180;
const under = (x, y, z) => { if (y > -40) return null; const c = caveAt(x, z); return c && y < c.roof + 8 ? c : null; }; // in the cave below White Gardens the floor is the cave's
const land = (x, z) => Math.max(height(x, z), world?.plan.ground.at(x, z)?.y ?? -400);
// ---- flying the drone: a job to do, and any way you like to do it
const me = { on: false, stage: 0 }; let W = null, fly0 = null, pilot = null, panel = null;
const TASK = ['Fly out of the station and reach the Transit Archive, west of the avenue.', 'You have the file. Fly it back to the platform.', 'Delivered. Fly wherever you like.'], target = () => me.stage === 0 ? MISSION.archive : MISSION.exit, away = () => { const g = target(), d = pilot.d; return Math.hypot(d.x - g[0], d.y - g[1], d.z - g[2]); };
function say() { const t = $('#task'); t.hidden = !me.on; if (me.on) t.innerHTML = `${TASK[me.stage] ? `<b>${TASK[me.stage]}</b>` : ''}${me.stage < 2 ? `<span>${Math.round(away())} m</span>` : ''}<span>${pilot.read()}</span>`; }
// Fleet buttons, controls and driving instruments
function choose(k) { if (k) { if (k === pilot.kind) return; pilot.pick(k); mark(); E.cut(); say(); } panel.show(me.on && pilot.kind === 'scout'); $('#fleet').hidden = !me.on; for (const b of document.querySelectorAll('#fleet button')) { const y = b.value === pilot.kind; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); } $('#keys').innerHTML = me.on ? HELP[pilot.kind] : lookPaused ? HELP.paused : KEYS; dials(); }
function dials() { const q = me.on && pilot.dial, D = $('#dial'); D.hidden = !q; if (!q) return; D.style.setProperty('--rev', q.rev); D.style.setProperty('--fuel', q.fuel); D.classList.toggle('hot', q.hot); D.classList.toggle('ready', q.ready); $('#gear').textContent = q.gear; $('#kmh').textContent = q.kmh; }
function walk(on = !me.on) { manualOrbit=false; if (on === me.on) return; if (on) releaseMouse(); me.on = on; keys.clear(); drag = null; if (on) { fly0 = { ...cam }; pilot ??= createFleet({ E, W, world, canvas, keys }); me.stage = 3; const L = view(); pilot.hover(L.eye, dec(cam.yaw), -dec(cam.pitch), cam.fov); mark(); free(); } else { const L = pilot.lens(time), p = Math.asin(clamp(-L.fwd[1], -1, 1)), n = p > .05 ? clamp((L.eye[1] - land(L.eye[0], L.eye[2])) / Math.sin(p), 16, 1500) : 260; Object.assign(goal, { x: L.eye[0] + L.fwd[0] * n, y: L.eye[1] + L.fwd[1] * n, z: L.eye[2] + L.fwd[2] * n, dist: n, yaw: Math.atan2(-L.fwd[0], -L.fwd[2]) * 180 / Math.PI, pitch: p * 180 / Math.PI }); Object.assign(cam, goal, { fov: L.fov * 180 / Math.PI }); goal.fov = fly0.fov; pilot.stop(); } panel ??= createPanel(pilot); choose(); $('#walk').classList.toggle('on', on); $('#walk').setAttribute('aria-pressed', on); E.cut(); say(); }
// The map and the coordinates follow the drone; picking a place on them moves the drone there.
let spot = null; const mark = () => { const d = pilot.d; spot = { x: d.x, y: d.y, z: d.z, yaw: pilot.look * 180 / Math.PI }; Object.assign(goal, spot); Object.assign(cam, spot); }, moved = () => { if (goal.x === spot.x && goal.z === spot.z) return; const y = W.floor(goal.x,goal.z,goal.y); pilot.hover([goal.x, Math.max(y+3,goal.y), goal.z], pilot.look, -.3, 58); E.cut(); };
function airborne(dt) { moved(); pilot.advance(dt, time); mark(); dials(); if (me.stage < 2 && away() < 8) me.stage++; if (Math.floor(time * 4) !== Math.floor((time - dt) * 4)) say(); }
const lens = () => { if (!me.on) return view(); const L = pilot.lens(time); return !S.motion ? { ...L, lens: 0 } : high ? { ...L, lens: L.lens * .4 } : L; }; function view() { const a = dec(cam.yaw), p = dec(cam.pitch), f = [-Math.sin(a) * Math.cos(p), -Math.sin(p), -Math.cos(a) * Math.cos(p)], r = [Math.cos(a), 0, -Math.sin(a)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], ex = cam.x - f[0] * cam.dist, ez = cam.z - f[2] * cam.dist, ey = cam.y - f[1] * cam.dist, hole = cam.dist && under(cam.x, cam.y, cam.z) && under(ex, ey, ez), eye = cam.dist === 0 ? [ex,ey,ez] : [ex, hole ? Math.min(hole.roof - 6, Math.max(ey, hole.floor + 2.2)) : Math.max(ey, 2.2 + land(ex, ez)), ez]; if (cam.dist === 0) {
    // Keep shadow coverage centred ahead of the pilot, without depth blur.
    const dist = clamp(ey-flightFloor(ex,ey,ez),32,1200);
    return { eye, right:r, up:u, fwd:f, fov:dec(cam.fov), focus:eye.map((v,i)=>v+f[i]*dist), dist, lens:0 };
  }
  return { eye, right: r, up: u, fwd: f, fov: dec(cam.fov), focus: [cam.x, cam.y, cam.z], dist: cam.dist }; }
// Draw a little smaller when the graphics chip is behind, and full size again when it catches up.
// High quality: more pixels, always at full size, with less grain and a lighter focus blur. HIGH is the most pixels it will draw, set where an M5 Pro still runs near 60 fps.
const HIGH = 2560 * 1600; let high = false; function quality(on) { high = !!on; S.grain = T.grain = KNOBS.grain[0] * (high ? .35 : 1); ease = high ? 1 : .8; easeAt = performance.now(); if (E) { E.ms = 0; E.cut(); } }
let ease = .8, easeAt = 0; function relax(t) { if (high) { ease = 1; return; } if (t - easeAt < 1500 || !E.ms) return; const e = E.ms > 14 ? Math.max(.6, ease * .9) : E.ms < 9.5 ? Math.min(1, ease / .9) : ease; if (e !== ease) { ease = e; E.ms = 0; } easeAt = t; }
function fit() { const b = canvas.parentElement.getBoundingClientRect(); let k = Math.min(devicePixelRatio, 2) * S.scale; const px = b.width * b.height * k * k, max = (high ? HIGH : 2560 * 1440) * S.scale ** 2; if (px > max) k *= Math.sqrt(max / px); E.size(Math.max(64, Math.round(b.width * k)), Math.max(64, Math.round(b.height * k)), ease); }
let renderedLens;
let drive = () => {}; function step(dt) { time += dt; drive(dt);
  const from = manualOrbit && !me.on && cam.dist ? view().eye : null;
  if (from && ['x','y','z','dist','yaw','pitch'].every(k=>Math.abs(cam[k]-goal[k])<1e-7)) manualOrbit=false;
   const k = 1 - Math.exp(-dt * 9), km = 1 - Math.exp(-dt * 1.6); for (const q in MOODS.dawn) S[q] += (T[q] - S[q]) * km; for (const q of ['x', 'y', 'z', 'yaw', 'pitch', 'fov']) cam[q] += (goal[q] - cam[q]) * k; if (!cam.dist || !goal.dist) cam.dist = goal.dist * k;
  else cam.dist *= Math.pow(goal.dist / cam.dist, k);
  if (from) {
    const to=view().eye, safe=collide(from,to);
    if (safe.some((v,i)=>Math.abs(v-to[i])>1e-6)) {
      // Stop orbit easing at contact. Continue from that eye in free flight.
      Object.assign(cam,{x:safe[0],y:safe[1],z:safe[2],dist:0});
      Object.assign(goal,cam);
      manualOrbit=false;
    }
  }
  me.on ? airborne(dt) : flight.step(dt); fit(); renderedLens=lens(); E.draw(renderedLens, time); }
export function go(name, now) { const s = SHOTS[name]; if (!s) return false; if (me.on) walk(false); releaseMouse(); manualOrbit=false; Object.assign(goal, s); hour(s.mood || 'night', now); if (now) { Object.assign(cam, s); E.cut(); } document.querySelectorAll('#shots button').forEach(b => b.classList.toggle('on', b.dataset.s === name)); return true; }
// ---- hands on the camera ----
const keys = new Set(), ground = (px, py) => { const L = lens(), t = Math.tan(L.fov / 2), b = canvas.getBoundingClientRect(), nx = ((px - b.left) / b.width * 2 - 1) * t * b.width / b.height, ny = (1 - (py - b.top) / b.height * 2) * t, d = [0, 1, 2].map(i => L.fwd[i] + L.right[i] * nx + L.up[i] * ny); if (d[1] > -.02) return null; const k = -L.eye[1] / d[1]; return k > 16000 ? null : [L.eye[0] + d[0] * k, L.eye[2] + d[2] * k]; };
const pan = (dx, dz) => { manualOrbit=true; const a = dec(goal.yaw), n = cam.dist; goal.x = clamp(goal.x + (Math.cos(a) * dx + Math.sin(a) * dz) * n, -19000, 19000); goal.z = clamp(goal.z + (-Math.sin(a) * dx + Math.cos(a) * dz) * n, -16000, 21000); free(); }, free = () => document.querySelectorAll('#shots button.on').forEach(b => b.classList.remove('on'));
const flightFloor = (x,y,z) => under(x,y,z)?.floor ?? land(x,z);
let sweep, manualOrbit=false;
function collide(start,end) {
  return sweep(start,end);
}
const flight = freeFlight(cam,goal,keys,view,flightFloor,free,collide);
const locked = () => document.pointerLockElement === canvas;
let drag = null, mouseLook = false, lookPaused = false;
function setLook(active) {
  if (mouseLook === active && (active || !lookPaused)) return;
  mouseLook = active;
  canvas.style.cursor = active ? 'crosshair' : '';
  if (!me.on) $('#keys').innerHTML = active ? HELP.flying : lookPaused ? HELP.paused : KEYS;
}
function releaseMouse() {
  keys.clear();
  drag = null;
  setLook(false);
  if (!me.on && locked()) document.exitPointerLock?.();
}
document.addEventListener('pointerlockchange', () => {
  if (me.on) return;
  if (!locked() && mouseLook) { lookPaused=true; releaseMouse(); }
  else if (locked() && !mouseLook) document.exitPointerLock?.();
});
// Embedded views can decline pointer lock. In that case use in-window
// mouse deltas and leave the menus clickable, even without pressing Esc.
document.addEventListener('pointerdown', e => {
  if (mouseLook && e.target!==canvas) releaseMouse();
},true);
canvas.addEventListener('pointerdown', e => {
  if (me.on) { pilot.grab(); drag = { x:e.clientX, y:e.clientY }; return; }
  if (locked()) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { x:e.clientX, y:e.clientY, turn:e.button!==0 || e.altKey || e.ctrlKey, moved:false };
});
canvas.addEventListener('pointermove', e => {
  if (me.on) { if (drag || locked()) pilot.aim(e.movementX,e.movementY); return; }
  if (!drag && !lookPaused && e.pointerType==='mouse' && (e.movementX || e.movementY)) {
    if (document.activeElement?.tagName==='INPUT') return;
    setLook(true);
    flight.look(e.movementX,e.movementY);
    return;
  }
  if (!drag) return;
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  if (!drag.moved && Math.hypot(dx,dy)<3) return;
  Object.assign(drag,{moved:true,x:e.clientX,y:e.clientY});
  if (drag.turn) flight.look(dx,dy);
  else if (!cam.dist) flight.drag(dx,dy);
  else {
    const k=2*Math.tan(dec(cam.fov/2))/canvas.clientHeight;
    pan(-dx*k,-dy*k/Math.max(Math.sin(dec(cam.pitch)),.3));
  }
});
canvas.addEventListener('pointerup', e => {
  const click = !me.on && drag && !drag.turn && !drag.moved && e.button===0;
  drag=null;
  if (!click) return;
  lookPaused=false;
  flight.enter();
  setLook(true);
  try { canvas.requestPointerLock?.()?.catch?.(()=>{}); } catch {}
});
canvas.addEventListener('pointercancel', () => { drag=null; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); if (me.on) { pilot.zoom(e.deltaY); return; }
  if (!cam.dist && !goal.dist) {
    flight.wheel(clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?600:1),-160,160),mouseLook);
    return;
  }
  manualOrbit=true;
  const f = Math.exp(clamp(e.deltaY, -90, 90) * (e.ctrlKey ? .011 : .0024)), d = clamp(goal.dist * f, 16, 12000), r = d / goal.dist, p = ground(e.clientX, e.clientY); if (p && r < 1) { goal.x += (p[0] - goal.x) * (1 - r); goal.z += (p[1] - goal.z) * (1 - r); } goal.dist = d; goal.y *= Math.min(1, r); free(); }, { passive: false });
addEventListener('keydown', e => { if (e.metaKey || e.target.tagName === 'INPUT') return;
  if (!me.on && e.code === 'Escape') { lookPaused=true; releaseMouse(); return; }
  if (!me.on && e.ctrlKey && /^(Key[WASDQE]|Space)$/.test(e.code)) e.preventDefault();
  keys.add(e.code); if (me.on && !e.repeat) { if (e.code === 'Escape') walk(false); else if (e.code === 'KeyR') { me.stage = 0; pilot.start(MISSION.spawn, -Math.PI / 2); mark(); E.cut(); say(); } else if (e.code === 'KeyT') { if (pilot.kind === 'scout') panel.toggle(); } else if (CODES.includes(e.code)) choose(FLEET[CODES.indexOf(e.code)][0]); else { pilot.press(e.code); panel.heard(); if (e.code === 'Space') say(); } } if (e.code === 'Space') e.preventDefault(); if (e.code === 'KeyH' && !e.repeat) document.body.classList.toggle('bare'); if (e.code.startsWith('Arrow')) e.preventDefault(); }); addEventListener('keyup', e => keys.delete(e.code), true);
addEventListener('blur', releaseMouse);
addEventListener('focusin', e => { if (e.target.tagName==='INPUT') releaseMouse(); });
// ---- the second way in: commands from the terminal ----
export async function shoot(name, w = 1920, h = 1080, frames = 48) { paused = true; const was = [{ ...cam }, { ...goal }], wasT = { ...T }, wasMood = mood; const foot = me.on; if (name && !go(name, true)) throw Error('no shot called ' + name); const L = () => { E.size(w, h); E.draw(lens(), time); }; for (let i = 0; i < frames; i++) { time += 1 / 60; L(); if (i % 8 === 7) await E.idle(); } L(); const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', .93)); Object.assign(cam, was[0]); Object.assign(goal, was[1]); hour(wasMood); Object.assign(T, wasT); Object.assign(S, wasT); E.cut(); paused = false; return blob; }
async function command(c) {
  if (['save','load','tow'].includes(c.do)) {
    if (!me.on) return {error:'Enter a vehicle first'};
    const key='capital.vehicle.v1';
    if(c.do==='save') {const record=pilot.save();localStorage.setItem(key,JSON.stringify(record));return record;}
    const ok=c.do==='tow'?pilot.tow():pilot.load(JSON.parse(localStorage.getItem(key)||'null'));
    if(ok){mark();E.cut();}
    return {ok};
  }
 if (c.do === 'set') { const lim = KNOBS[c.k]; if (!lim) return { error: `No knob "${c.k}". Knobs: ${Object.keys(KNOBS).join(', ')}` }; if (c.k === 'style') style(+c.v > .5); else S[c.k] = T[c.k] = clamp(+c.v, lim[1], lim[2]); return { ok: `${c.k} = ${S[c.k]}` }; } if (c.do === 'speed') { paused = true; const was = { ...cam }, r = {}; E.size(c.w || 2560, c.h || 1440); for (const k in SHOTS) { Object.assign(cam, SHOTS[k]); E.cut(); for (let i = 0; i < 10; i++) E.draw(lens(), time += .016); await E.idle(); const t = performance.now(); for (let i = 0; i < 60; i++) { E.draw(lens(), time += .016); if (i % 3 === 2) await E.idle(); } await E.idle(); r[k] = +((performance.now() - t) / 60).toFixed(1) + ' ms'; } Object.assign(cam, was); E.cut(); paused = false; return { ok: r }; } if (c.do === 'go') return go(c.k, true) ? { ok: c.k } : { error: 'Shots: ' + Object.keys(SHOTS).join(', ') }; if (c.do === 'get') return { ok: { ...S, camera: { ...cam }, gpuMs: +E.ms.toFixed(2), steps: Object.fromEntries(Object.entries(E.steps).map(([k, v]) => [k, +v.toFixed(2)])), size: [E.w, E.h], triangles: E.tris, sharpness: +ease.toFixed(2), people: world.people, copies: world.copies, errors: E.errs.slice(0, 3) } }; if (c.do === 'look') { const [x, y, z, dist, yaw, pitch, fov, m] = c.at; if (me.on) walk(false); const v = { x, y, z, dist, yaw, pitch, fov }; if (m) hour(m, true); Object.assign(cam, v); Object.assign(goal, v); const b = await shoot(null, 1600, 900); await fetch('/image?id=' + c.id, { method: 'POST', body: b }); return { ok: 'saved' }; } if (c.do === 'shot') { const b = await shoot(c.k, c.w, c.h); await fetch('/image?id=' + c.id, { method: 'POST', body: b }); return { ok: 'saved' }; } return { error: 'unknown command' }; }
function listen() { if (location.protocol !== 'http:' || !new URLSearchParams(location.search).has('live')) return; const es = new EventSource('/events'); es.onmessage = async m => { const c = JSON.parse(m.data); let r; try { r = await command(c); } catch (e) { r = { error: String(e.message || e) }; } fetch('/reply?id=' + c.id, { method: 'POST', body: JSON.stringify(r) }); }; }

async function start() {
  world = buildSquare();
  // Share the index with drone mode and avoid a stall on first movement.
  W = reach(world,footing(world),land);
  sweep = cameraCollision(W);
  E = await createEngine(canvas, world, S); for (const k in SHOTS) { const b = document.createElement('button'); b.dataset.s = k; b.textContent = k === 'canalcity' ? 'Canal city' : k === 'gardens' ? 'White Gardens' : k[0].toUpperCase() + k.slice(1); b.onclick = () => { const on = me.on; go(k, on); if (on) walk(true); b.blur(); }; $('#views').append(b); } { const o = $('#open'), fold = shut => { $('#views').hidden = shut; o.setAttribute('aria-expanded', !shut); }; o.onclick = () => { const shut = !$('#views').hidden; fold(shut); try { localStorage.setItem('views', shut ? 'shut' : 'open'); } catch { } o.blur(); }; try { fold(localStorage.getItem('views') === 'shut'); } catch { } } { const b = document.createElement('button'); b.id = 'hour'; b.textContent = 'Night'; b.onclick = () => { hour(mood === 'night' ? 'dawn' : mood === 'dawn' ? 'day' : 'night'); b.blur(); }; $('#bar').append(b); } { const b = document.createElement('button'); b.id = 'look'; b.title = 'Switch between the original look and the vivid one'; b.onclick = () => { style(!S.style, true); b.blur(); }; $('#bar').append(b); let was = 0; try { was = +localStorage.getItem('look'); } catch { } style(was); } { const b = document.createElement('button'), say = v => { S.textures = T.textures = v; b.textContent = 'Textures: ' + (v ? 'On' : 'Off'); }; b.id = 'tex'; b.title = 'Turn the photographed surfaces on or off'; b.onclick = () => { say(S.textures ? 0 : 1); try { localStorage.setItem('textures', S.textures); } catch { } b.blur(); }; $('#bar').append(b); let was = 1; try { was = +(localStorage.getItem('textures') ?? 1); } catch { } say(was); } { const b = document.createElement('button'), say = v => { S.bounce = T.bounce = v; b.textContent = 'Light: ' + (v ? 'New' : 'Old'); }; b.id = 'light'; b.title = 'Bounced light, softer corners and contact shadows, or the light as it was'; b.onclick = () => { say(S.bounce ? 0 : 1); try { localStorage.setItem('light', S.bounce); } catch { } b.blur(); }; $('#bar').append(b); let was = 1; try { was = +(localStorage.getItem('light') ?? 1); } catch { } say(was); } { const b = document.createElement('button'), say = v => { S.motion = T.motion = v; b.textContent = 'Blur: ' + (v ? 'On' : 'Off'); }; b.id = 'blur'; b.title = 'Motion and focus blur while flying or driving a drone'; b.onclick = () => { say(S.motion ? 0 : 1); try { localStorage.setItem('motion', S.motion); } catch { } b.blur(); }; $('#bar').append(b); let was = 1; try { was = +(localStorage.getItem('motion') ?? 1); } catch { } say(was); } { const b = document.createElement('button'), say = v => { quality(v); b.textContent = 'Quality: ' + (v ? 'High' : 'Normal'); }; b.id = 'quality'; b.title = 'High is sharper, with less grain and blur, and needs a faster computer'; b.onclick = () => { say(!high); try { localStorage.setItem('quality', high ? 'high' : 'normal'); } catch { } b.blur(); }; $('#bar').append(b); let was = ''; try { was = localStorage.getItem('quality'); } catch { } say(was === 'high'); } { const b = document.createElement('button'); b.id = 'walk'; b.textContent = 'Drone'; b.onclick = () => { walk(); b.blur(); }; $('#bar').append(b); } for (const [k, n] of FLEET) { const b = document.createElement('button'); b.value = k; b.textContent = n; b.title = n+' ('+SLOTS[FLEET.findIndex(([id])=>id===k)]+')'; b.onclick = () => { choose(k); b.blur(); }; $('#fleet').append(b); } go('quarter', true); $('#wait').remove(); finder({ cam, goal, world, land, onJump:()=>{manualOrbit=false;}, live: () => me.on }); listen(); window.__cap = { me, get pilot() { return pilot; }, walk, lens, get W() { return W; }, keys, E, S, cam, goal, go, shoot, world, command };
  // everything that drives moves along its own line; one write a frame puts them all in place
  const tr = world.traffic, rows = world.draws.filter(d => d.mover), T4 = [0, 0, 0, 0], buf = rows.map(d => world.data.slice(d.first * 12, (d.first + d.count) * 12)), mine = rows.map(d => tr.movers.filter(v => v.mesh === d.mesh)); drive = dt => { const eye = lens().eye, k = E.reach || 1; rows.forEach((d, r) => { const a = buf[r], base = d.base ??= a.slice(), n = mine[r].length; let live = 0, back = 0; mine[r].forEach((v, i) => { const T = tr.tables[v.path]; v.s += v.dir * v.v * S.traffic * dt; if (T.closed) v.s = ((v.s % T.L) + T.L) % T.L; else if (v.s > T.L) v.s -= T.L; else if (v.s < 0) v.s += T.L; along(T, v.s, v.off, v.dir, T4); const y = T4[1] + v.y, away = Math.hypot(T4[0] - eye[0], y - eye[1], T4[2] - eye[2]) / k; if (away > 3400 && d.mesh === 'car') return; const o = (away < 320 ? live++ : n - ++back) * 12; for (let q = 4; q < 12; q++) a[o + q] = base[i * 12 + q]; a[o] = T4[0]; a[o + 1] = y; a[o + 2] = T4[2]; a[o + 3] = T4[3]; }); d.live = live; d.back = back; E.moveMany(d.first, a); }); }; drive(0);
  installReports({canvas,freeze(){
    if(paused || !renderedLens)return;
    // WebGPU presents and discards the canvas texture. Redraw the last
    // camera synchronously without advancing traffic or vehicle physics.
    E.draw(renderedLens,time);
    paused=true;
    releaseMouse();
    if(locked())document.exitPointerLock();
    return {lens:renderedLens,settings:{mode:me.on?pilot.kind:'Camera',mood,time,render:{...S}}};
  },resume(){keys.clear();paused=false;last=performance.now()}});
  // Optional review from the local design atlas. Replay the stored optical
  // basis directly, even for poses inside the new collision envelope.
  const review=/^#canal-review=(\d+)$/.exec(location.hash);
  const shot=review && canalViews[Number(review[1])-1];
  if(shot){
    Object.assign(cam,shot.camera);
    Object.assign(goal,shot.camera);
    style(shot.render.style,false);
    hour(shot.mood,true);
    Object.assign(S,shot.render);
    Object.assign(T,shot.render);
    time=shot.time;
    E.cut();
    E.size(shot.width,shot.height);
    for(let i=0;i<12;i++){
      E.draw(shot.lens,time);
      if(i%4===3 && i<11)await E.idle();
    }
    const still=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(still){
      const dialog=document.createElement('dialog'), image=new Image();
      const save=document.createElement('a'), resume=document.createElement('button');
      dialog.style.cssText='background:#14232d;color:white;border:0;padding:12px';
      image.style.cssText='display:block;max-width:88vw;max-height:76vh;margin-bottom:12px';
      save.href=image.src=URL.createObjectURL(still);
      save.download=shot.id+'-after.png';
      save.textContent='Save after PNG';
      save.style.cssText='color:#ffcf72;margin:0 16px';
      resume.textContent='Explore';
      resume.onclick=()=>dialog.close();
      dialog.append(image,'Canal review '+review[1],save,resume);
      document.body.append(dialog);
      dialog.showModal();
      await new Promise(resolve=>dialog.onclose=resolve);
      URL.revokeObjectURL(save.href);
      dialog.remove();
      E.cut();
    }
  }
  const loop = t => { requestAnimationFrame(loop); /* first, so one bad frame can't stop the game */ const dt = clamp((t - last) / 1000, 0, .1); last = t; if (!paused) { relax(t); step(dt); fps += (1 / Math.max(dt, .001) - fps) * .05; if (t - msAt > 400) { msAt = t; $('#info').textContent = (!me.on && !cam.dist ? Math.round(flight.speed())+' m/s  ·  ' : '') + `${Math.round(fps)} fps  ${E.ms ? E.ms.toFixed(1) + ' ms' : ''}`; } } }; requestAnimationFrame(loop);
}
start().catch(e => { $('#wait').textContent = 'Could not start: ' + e.message; console.error(e); });
