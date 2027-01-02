// Exercise the actual fleet, geometry conversion, city collision index and cameras
// with an in-memory renderer and quiet Web Audio stubs.
import assert from 'node:assert/strict';
const noop=()=>{};
const ctx=new Proxy({createRadialGradient:()=>ctx,createLinearGradient:()=>ctx,measureText:()=>({width:150}),getImageData:(x,y,w,h)=>({data:new Uint8Array(w*h*4).fill(255)})},{get:(o,k)=>o[k]??noop});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
Object.defineProperty(globalThis,'navigator',{value:{getGamepads:()=>[]}});
Object.defineProperty(globalThis,'localStorage',{value:{getItem:()=>null,setItem:noop}});
const param=()=>({setTargetAtTime(v){assert.ok(Number.isFinite(v));},setValueAtTime:noop,exponentialRampToValueAtTime:noop});
const node=()=>({gain:param(),detune:param(),frequency:param(),Q:param(),connect(to){return to;},start:noop,stop:noop,setPeriodicWave:noop});
globalThis.AudioContext=class {
  sampleRate=44100; currentTime=0; destination=node();
  createGain=node;createOscillator=node;createBiquadFilter=node;createBufferSource=node;
  createDynamicsCompressor=node;createWaveShaper=node;createPeriodicWave=node;
  createBuffer(n,len){return {getChannelData:()=>new Float32Array(len)}}
  resume(){}
};
const {createFleet,FLEET}=await import('./src/fleet.js');
const {buildSquare}=await import('./src/square.js');
const {footing}=await import('./src/walk.js');
const {reach}=await import('./src/reach.js');
const {height}=await import('./src/land.js');
const {MESH,VERT,INDEX}=await import('./src/meshes.js');
const {MODEL}=await import('./src/models.js');
for(const key of FLEET.map(v=>v[0])){
  for(const part of MODEL[key].parts){
    const mesh=MESH[part.name];
    assert.ok(mesh.count>0);
    for(let i=mesh.first;i<mesh.first+mesh.count;i++){
      const v=INDEX[i]*6;
      for(let j=0;j<6;j++)assert.ok(Number.isFinite(VERT[v+j]));
    }
  }
}
const world=buildSquare(),keys=new Set();
const W=reach(world,footing(world),(x,z)=>Math.max(height(x,z),world.plan.ground.at(x,z)?.y??-400));
// one stretch of the engine's memory holds the fine skin of whichever vehicle wore it last
let spare='';const inSpare=new Set();
const sent=new Map();
const E={cut:noop,move:noop,skin(v,i,at,names){if(v)spare=names[0].split('-')[1];for(const n of names)inSpare[v?'add':'delete'](n);},reskin(i,v){assert.equal(spare,pilot.kind);assert.ok(v.every(Number.isFinite));},moveMany(i,rows){assert.ok(rows.every(Number.isFinite));sent.set(i,rows.slice());}};
const pilot=createFleet({E,W,world,canvas:{},keys});
let t=0;
function run(n,...input){
  keys.clear();
  for(const s of input)keys.add(s);

  for(let i=0;i<n;i++){
    pilot.advance(1/60,t+=1/60);
    const {eye,right,up,fwd,fov}=pilot.lens(t);
    assert.ok([...pilot.c.p,...pilot.c.v,...eye,...right,...up,...fwd,fov].every(Number.isFinite));
    assert.ok(pilot.c.p[1]>=pilot.B.land(pilot.d.x,pilot.d.z)-.1);
  }
  if(process.env.VERBOSE)console.log(pilot.read(),pilot.c.p.map(x=>+x.toFixed(2)));
}
assert.deepEqual(FLEET.slice(6).map(v=>v[0]),['valkyrie','car','vacuum','delivery','palm','taxi']);
const live=id=>world.draws.some(d=>d.mesh.startsWith('drone-'+id+'-')&&d.live);
pilot.hover([-790,419,5943],3.75,-.47,42);
pilot.pick('car');
run(12);
assert.ok(live('car') && pilot.c.grip);
run(60,'KeyW','KeyF');
assert.ok(pilot.c.boost>.8 && pilot.dial.kmh>140 && pilot.c.grip);
run(110,'ShiftLeft');
assert.equal(pilot.dial.gear,'R');
pilot.press('KeyC');run(2);
assert.ok(pilot.lens(t).fov>1.25);
pilot.press('KeyC');
run(5,'KeyW');
pilot.pick('valkyrie');
run(20,'Space');
assert.ok(live('valkyrie') && !live('car') && !pilot.dial);
assert.ok(E.fx.jets[0][8]>E.fx.jets[0][10]);
pilot.press('KeyF');run(65,'Space','KeyD');
assert.ok(pilot.c.burning && pilot.c.roll<-.2 && pilot.c.speed>85);
assert.ok(E.fx.jets[0][8]<E.fx.jets[0][10] && E.fx.n>3);
pilot.press('KeyC');run(2);
assert.ok(!live('valkyrie') && !E.fx.jets.length);
pilot.press('KeyC');
run(45,'ShiftLeft');
assert.ok(pilot.c.brake>.9 && !E.fx.jets.length);
pilot.pick('car');run(6);
assert.ok(live('car') && !live('valkyrie'));
pilot.start([372,-20.4,6484],-Math.PI/2);
run(12);
run(60,'KeyW','KeyF');
assert.ok(pilot.c.u>45 && pilot.c.grip);
run(110,'ShiftRight','KeyW');
assert.equal(pilot.dial.gear,'R');
console.log('GT throttle, overtake, both brake keys, reverse, Valkyrie boost, banking, effects and cameras passed.');
for(const [x,y,z] of [[1500,100,3800],[205,160,6400],[2030,250,8000],[4330,250,6500],[-2525,-140,1450]]){
  pilot.hover([x,y,z],0,-.47,42);run(4);
  const layer=pilot.B.layer.id;
  if(y<0)assert.equal(layer,'cave');
  const parked=pilot.save();
  run(48,'KeyW');
  assert.ok(pilot.c.u>25 && pilot.c.grip);
  pilot.pick('valkyrie');run(32,'Space');
  assert.equal(pilot.B.layer.id,layer);
  assert.ok(pilot.c.p[1]<pilot.B.layer.roof);
  pilot.pick('car');run(4);
  assert.equal(pilot.B.layer.id,layer);
  assert.ok(pilot.load(parked));run(2);
}
console.log('Street, station, canal, suburb, town, cave and save/load checks passed.');
for(const [name] of FLEET.slice(1)){
  pilot.pick(name);pilot.start([205,.3,6400],0);run(4);
  assert.ok(live(name),name);
}
// What the engine draws must have the size and shape of the model: place each part the way the shader does (shaders.js, lean) and measure it.
for(const [name] of FLEET){
  if(name==='scout')continue;
  pilot.pick(name);pilot.start([205,.3,6400],.6);run(4);if(name==='taxi'){pilot.press('KeyE');run(8);}
  for(const id of name==='vacuum'?[name,'dock']:[name]){
    const D=MODEL[id],rows=sent.get(world.draws.find(d=>d.mesh===D.parts[0].name).first);let worst=0;
    D.parts.forEach((part,i)=>{
      for(let a=part.node;a;a=a.parent)if(!a.visible)return;
      const [x,y,z,yaw,pitch,roll,stretch]=rows.slice(i*12,i*12+7),m=part.node.matrixWorld.elements,mesh=MESH[part.name];
      const c=Math.cos,q=Math.sin,step=Math.max(1,mesh.count/60|0);
      for(let k=mesh.first;k<mesh.first+mesh.count;k+=step){
        const v=INDEX[k]*6,a=VERT[v],b=VERT[v+1],d=VERT[v+2]*stretch,r=[a*c(roll)-b*q(roll),a*q(roll)+b*c(roll),d],t=[r[0],r[1]*c(pitch)-r[2]*q(pitch),r[1]*q(pitch)+r[2]*c(pitch)],drawn=[t[0]*c(yaw)+t[2]*q(yaw)+x,t[1]+y,t[2]*c(yaw)-t[0]*q(yaw)+z];
        // the same point through the model: undo the piece's own size, then its full matrix
        const base=part.node.userData.base||1,l=[VERT[v]/base,VERT[v+1]/base,VERT[v+2]/base],real=[0,1,2].map(j=>m[j]*l[0]+m[4+j]*l[1]+m[8+j]*l[2]+m[12+j]);
        worst=Math.max(worst,Math.hypot(...drawn.map((e,j)=>e-real[j])));
      }
    });
    assert.ok(worst<.01,`${id} is drawn ${worst.toFixed(3)} m out of shape`);
  }
}
console.log('Every vehicle is drawn in the true shape of its model.');
// Every vehicle after every other one: what is drawn must never use another vehicle's points.
for(const [name] of FLEET){ pilot.pick(name);for(let i=0;i<4000&&!pilot.harm.W;i++)run(1); assert.ok(pilot.harm.W,name+' skin'); }
const own=name=>{ assert.equal(pilot.kind,name);assert.equal(spare,name);assert.ok([...inSpare].length&&[...inSpare].every(n=>n.split('-')[1]===name),name+' is drawn with the points of '+spare); };
for(const [a] of FLEET)for(const [b] of FLEET){ if(a===b)continue; pilot.pick(a);run(1);own(a);pilot.pick(b);run(1);own(b); }
console.log('All 132 switches between vehicles keep their own shapes.');
pilot.pick('scout');
assert.equal(pilot.kind,'scout');
assert.ok(!live('car'));
pilot.stop();
assert.equal(E.fx,null);
console.log('All twelve vehicles switched and rendered into the city draw list.');
