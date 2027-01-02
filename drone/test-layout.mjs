// Run the game's actual button handlers and simulation with a headless renderer.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import {startFor} from './src/obstacles.js';

const page=readFileSync('src/page.html','utf8');
assert.match(page,/<button id="layout" type="button"/);
assert.doesNotMatch(page,/<a id="layout"/);
const main=readFileSync('src/main.js','utf8')
  .replace(/const gl = new T.WebGLRenderer\(.*?\);/, 'const gl = testRenderer;')
  .replace(/^\{ const m = new T.PMREMGenerator.*$/m,'');
const bundle=await build({stdin:{contents:main,resolveDir:process.cwd()+'/src'},
  bundle:true,minify:true,write:false,format:'iife'});
const noop=()=>{};
const context=new Proxy({measureText:()=>({width:64}),createRadialGradient:()=>context,createLinearGradient:()=>context},
  {get:(o,k)=>o[k]??noop});
function element(value) {
  return {value,style:{setProperty:noop},classList:{toggle:noop},append:noop,blur:noop,
    setAttribute(k,v){this[k]=String(v);},getContext:()=>context,replaceChildren:noop,addEventListener:noop,
    getBoundingClientRect:()=>({width:1440,height:900})};
}
const elements=new Map();
const querySelector=s=>{
  if(!elements.has(s)) elements.set(s,element());
  return elements.get(s);
};
function buttons(section) {
  const end=section==='zones' ? '</nav>' : '</div>';
  const html=page.split('id="'+section+'"')[1].split(end)[0];
  return Array.from(html.matchAll(/<button value="(\w+)"/g),m=>element(m[1]));
}
const rigs=buttons('pick'), zones=buttons('zones'), toggle=querySelector('#layout');
assert.equal(rigs.length,12);
assert.equal(zones.length,5);
context.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
const document={body:element(),createElement:element,querySelector,
  querySelectorAll:s=>s==='#pick button[value]' ? rigs : s==='#pick button' ? [...rigs,toggle] :
    s==='#zones button' ? zones : []};
const renderer={domElement:element(),shadowMap:{},setPixelRatio:noop,setSize:noop,render:noop,setRenderTarget:noop,getDrawingBufferSize:v=>v.set(4,4)};
const window={};
const run=new Function('testRenderer','document','window','addEventListener','requestAnimationFrame',
  'devicePixelRatio','navigator','location',bundle.outputFiles[0].text);
run(renderer,document,window,noop,noop,1,{getGamepads:()=>[]},Object.freeze({search:''}));
const game=window.__drone, room=game.boxes;
const frame=()=>{game.advance(1/60);game.show(1/60);assert.ok(game.eye.position.toArray().every(Number.isFinite));};
let course;
for(const rig of rigs) {
  rig.onclick();
  frame();
  game.keys.add('KeyW');
  assert.equal(toggle.textContent,'Obstacle course');
  toggle.onclick();
  assert.equal(game.keys.size,0);
  assert.equal(toggle.textContent,'Empty room');
  assert.equal(game.zone,'circuit');
  assert.equal(querySelector('#zones').hidden,false);
  assert.equal(rig['aria-pressed'],'true');
  assert.ok(game.props.length && game.targets.length && game.boxes.length>room.length);
  course??=game.scene.getObjectByName('Obstacle course');
  assert.ok(course);
  assert.equal(game.scene.getObjectByName('Obstacle course'),course);
  assert.equal(game.scene.children.filter(g=>g.name==='Obstacle course').length,1);
  frame();
  for(const button of zones){
    button.onclick();
    assert.equal(game.zone,button.value);
    assert.deepEqual([game.d.x,game.d.z],startFor(button.value,rig.value));
    frame();
  }
  toggle.onclick();
  frame();
  assert.equal(game.scene.getObjectByName('Obstacle course'),undefined);
  assert.equal(game.boxes,room);
  assert.equal(game.props.length+game.targets.length,0);
  assert.equal(querySelector('#zones').hidden,true);
  assert.equal(querySelector('#trackPanel').hidden,true);
  assert.equal(rig['aria-pressed'],'true');
  assert.equal(game.gl,renderer);
}
console.log('In-place layout switches passed for every vehicle and all five zones.');

// Exercise the input mapping through the same simulation loop as the keyboard.
function move(seconds,...keys) {
  game.keys.clear();
  for(const key of keys) game.keys.add(key);
  for(let i=0;i<Math.round(seconds*60);i++) frame();
  return Math.hypot(game.d.vx,game.d.vz);
}
game.pick('prowl');
game.press('KeyR');
const trot=move(2,'KeyW');
for(const shift of ['ShiftLeft','ShiftRight']) {
  assert.ok(move(1.2,'KeyW',shift)>trot*1.8);
  assert.ok(game.m.low<.01);
  assert.ok(Math.abs(move(1,'KeyW')-trot)<.2);
}
assert.ok(move(1,'KeyW','KeyX')<trot/2 && game.m.low>.95);
console.log('Prowl runs on either Shift key, returns to trot on release and stalks on X.');
game.pick('crawl');
game.press('KeyR');
const walk=move(1,'KeyW');
for(const shift of ['ShiftLeft','ShiftRight']) {
  assert.ok(move(1,'KeyW',shift)>walk*1.7 && game.c.grip);
  assert.ok(Math.abs(move(1,'KeyW')-walk)<.2);
}
move(1/60,'KeyX');
assert.equal(game.c.grip,false);
console.log('Crawl sprints without detaching and X releases grip.');
game.pick('car');
game.press('KeyR');
const carButton=rigs.find(b=>b.value==='car');
game.press('Digit5');
assert.equal(carButton['aria-pressed'],'false');
assert.ok(game.jet.landed);
move(.3);
assert.equal(game.jet.speed,0);
const {flame,glow,trails}=game.VK.effects;
assert.ok(!flame.visible && !trails.visible && !glow.visible);
game.press('KeyF');
move(.2);
assert.ok(!flame.visible && !game.jet.burning);
game.press('KeyR');
move(1.5,'Space');
assert.ok(game.jet.speed>50 && !game.jet.landed && game.VK.root.visible);
const normalLength=flame.scale.z;
const plume=flame.children[0].material.color;
assert.ok(flame.visible && glow.visible && plume.r>plume.b && normalLength>2);
game.press('KeyF');
move(1/60,'Space','KeyD');
assert.ok(game.jet.burning && game.jet.ignition>.85);
move(47/60,'Space','KeyD');
assert.ok(game.jet.fast && game.jet.speed>125 && game.jet.roll<-.25);
assert.ok(plume.b>plume.r && flame.scale.z>normalLength*1.6);
assert.ok(trails.visible && trails.geometry.attributes.position.array.every(Number.isFinite));
assert.ok(game.VK.flaps[0].flap.rotation.x*game.VK.flaps[1].flap.rotation.x<0);
game.press('KeyC');
frame();
assert.ok(!game.VK.root.visible);
game.press('KeyC');
move(.35,'ShiftLeft');
assert.ok(!game.jet.burning && !flame.visible);
move(4.65,'ShiftLeft');
assert.ok(game.jet.landed && game.jet.speed===0);
assert.ok(!glow.visible && !trails.visible);
game.press('KeyR');
move(.8,'Space');
move(.1,'Space');
assert.ok(trails.visible);
game.press('KeyR');
frame();
assert.ok(!flame.visible && !trails.visible);
console.log('Valkyrie launch, ignition, boost plume, trails, bank, flaps, camera, landing and reset passed.');
game.press('Digit8');
for(const shift of ['ShiftLeft','ShiftRight']) {
  game.press('KeyR');
  move(1,'KeyW','KeyF');
  assert.ok(game.K.boost>.8 && game.K.u>45);
  move(.3,'KeyW',shift);
  assert.ok(game.K.brake===1 && game.K.u<42);
  move(1.4,shift);
  assert.ok(game.K.u<0 && game.K.boost<.01);
}
game.press('KeyC');
frame();
assert.ok(game.eye.position.distanceTo(game.GT.body.position)<2);
console.log('GT Shift brakes then reverses, F boosts and C switches camera.');
