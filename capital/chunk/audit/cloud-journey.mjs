// From capital/ run node chunk/audit/cloud-journey.mjs
// Exercise every integrated link with the same uninterrupted Prowl body at
// 120 Hz in both directions and a camera above the actual walking surface.
import {strict as assert} from 'node:assert';
import {roundTrip} from './civic-routes.mjs';
import {access,points} from './walk-access.mjs';
import {mountCladding} from '../../src/chunk/towers-biome.js';
import asset from '../library/towers.json' with {type:'json'};
import {load} from './load.mjs';
const scene=await load('towers'),{world:w,W}=scene;
const f=w.interiors.find(s=>s.type==='home'),move=scene.cameraCollision(W);
assert(f&&w.cloudCourt,'Financial district court missing');
const delta=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]));
const ground=w.districtTours.filter(t=>!t.airborne);
assert.equal(ground.length,12);
assert(ground.some(t=>t.origin==='span'&&t.target==='towpath'));
const street=ground.find(t=>t.origin==='span'&&t.target==='porch');
const garden=ground.find(t=>t.origin==='porch'&&t.target==='span');
const desk=ground.find(t=>t.origin==='porch'&&t.target==='riverdesk');
assert(street&&garden&&desk&&w.riverCourt);
assert(delta(street.track.at(-1),garden.track[0])<.001);
assert(delta(street.track.at(-1),desk.track[0])<.001);
assert(delta(street.track[0],garden.track.at(-1))<.001);
for(const {name,track,metres} of ground){
  const {offset,turnHeight}=roundTrip(scene,f,track.map(p=>f.local(...p)),track[0][2]);
  assert(Math.abs(turnHeight-track.at(-1)[2])<.07,name+' missed destination');
  let [x0,z0,h]=track[0],eye=[x0,h+1.65,z0],max=0,step=0;
  for(const [x1,z1] of track.slice(1).concat(track.slice(0,-1).reverse())){
    const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.06);
    for(let i=1;i<=n;i++){
      const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n,next=W.floor(x,z,h,.244);
      step=Math.max(step,Math.abs(next-h));h=next;
      const target=[x,h+1.65,z];
      eye=move(eye,target);max=Math.max(max,delta(eye,target));
    }
    x0=x1;z0=z1;
  }
  assert(step<.245&&max<.06,name+' step '+step+' eye '+max);
  console.log(name,(2*metres).toFixed(2)+' m round trip, return '+offset.toFixed(3)+' m, peak eye '+
    max.toFixed(3)+' m, max step '+step.toFixed(3)+' m');
}
for(const key of ['linkway','cloudcourt','entrance7','entrance6','entrance4']){
  const {x,y,z}=w.shotsExtra[key],p=[x,y,z];
  assert(delta(p,move(p,p))<.025,'Blocked '+key);
}
const draws=w.draws.filter(d=>d.tenant&&Math.abs(d.x-f.at(0,8)[0])<.001);
console.log(draws.length,'batches,',draws.reduce((n,d)=>n+d.count,0),'instances,',
  draws.reduce((n,d)=>n+d.count*scene.MESH[d.mesh].count/3,0),'triangles');

// The last link is a flight camera. It never puts the ground machine
// through a ceiling. Check the two end points and two intermediate stops.
const flight=w.districtTours.find(t=>t.airborne);
assert(flight&&w.skyGardens===5);
const pos=({x,y,z})=>[x,y,z];
for(const [t,key] of [[0,'cloudcourt'],[11,'pickup'],[59,'landing'],[62,'skycargo']]){
  const sample=flight.sample(t),target=w.shotsExtra[key];
  assert(delta(pos(sample),pos(target))<.001,key);
  assert(Math.abs(sample.pitch-target.pitch)+Math.abs(sample.fov-target.fov)<.001);
  assert(Math.abs(Math.sin((sample.yaw-target.yaw)*Math.PI/360))<.001);
}
const {B,solid}=scene;
let gap=Infinity,speed=0,arc=0,correction=0;
for(const hz of [15,24,60,120])for(const reverse of [false,true]){
  let last;
  for(let i=0;i<=flight.duration*hz;i++){
    const p=pos(flight.sample(reverse?flight.duration-i/hz:i/hz));
    const result=move(last||p,p);
    correction=Math.max(correction,delta(result,p));
    if(hz===120&&!reverse){
      const [x,y,z]=p,step=last?delta(p,last):0;
      arc+=step;speed=Math.max(speed,hz*step);
      B.select(p);
      for(const b of B.list(x,z)){
        if(y+3<b.y0||y-3>b.y1)continue;
        gap=Math.min(gap,solid.nearest(b,p)[0]);
      }
    }
    last=result;
  }
}
assert(Number.isFinite(gap)&&gap>.95&&speed<14&&correction<.001);
assert(arc>400&&Math.abs(arc-flight.metres)<.02);
console.log('Air preview',{arc,gap,speed,correction});
const {test,finish}=access(scene,f);
const from=f.y+f.upperFloor;
test('Upper entrance to workstation',points(f,f.upperRoute),{from,to:from});
finish();

// Test the exported shell in its local axes. A strip has to bite into its
// backing, and that backing or a fin has to bite into the host stone.
const {parts,mounts,strips}=mountCladding(asset);
const connected=(a,b)=>{
  const dx=a[1]-b[1],dz=a[3]-b[3],c=Math.cos(a[4]),s=Math.sin(a[4]);
  return a[4]===b[4]&&Math.abs(dx*c-dz*s)<(a[5]+b[5])/2&&
    Math.abs(dx*s+dz*c)<(a[7]+b[7])/2&&a[2]+a[6]>b[2]&&a[2]<b[2]+b[6];
};
for(const [a,b] of [...mounts,...strips]){
  assert(connected(parts[a],parts[b]),'Detached fitting '+a);
}
const housings=new Set(strips.map(([,back])=>back));
assert.equal(housings.size,60);
assert.equal(mounts.length,90);
assert.equal(parts.filter(p=>p[8]==='glow').length,strips.length);
console.log('Attached',housings.size,'beacons with',strips.length,'light strips and',mounts.length-housings.size,'fins');
