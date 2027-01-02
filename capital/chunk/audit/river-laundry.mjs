// Run from capital with node chunk/audit/river-laundry.mjs.
// Distinguish a machine stop beside a fixture from the fixture itself.
// The gallery test is a sweep on each deck. It does not enter a dwelling.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points,distance} from './walk-access.mjs';
const scene=await load('towers'),{world:w,W}=scene;
const f=w.interiors.find(r=>r.keys.includes('tidewash'));
assert(f&&w.riverCourt.address===334&&w.riverLaundry.address===342);
assert(f.property.type==='laundry'&&f.property.district==='Riverside court');
const front=w.districtTours.find(t=>t.target==='drums');
const home=w.districtTours.find(t=>t.target==='riverdesk');
const side=w.districtTours.find(t=>t.target==='pressline');
assert(front&&home&&side);
assert(distance(front.track[0],home.track[0])<.001);
assert(w.atrialGlass?.vertices?.length&&w.atrialGlass.vertices.every(Number.isFinite));
for(const [tour,path] of [[front,f.route],[side,f.intake]]){
  const tail=tour.track.slice(-path.length);
  assert.equal(tail.length,path.length);
  path.forEach(([x,z],i)=>assert(distance([...f.at(x,z),f.y],tail[i])<.001));
}
function solid(x,z,yes){
  const point=f.at(x,z);
  assert.equal(!!W.solid(...point,f.y+.36,f.y+1.71),yes,'Wall at '+[x,z]);
}
for(const x of [-4,2.85,8.12])solid(x,2.88,true);
for(const x of [0,5.57])solid(x,2.88,false);
solid(9.78,-.48,false);solid(9.78,1.43,true);solid(2.08,-2.31,false);solid(2.08,.5,true);
// The swept strip crosses the narrow gap between paving meshes. Include
// each exact joint and offsets below the camera sampling interval.
for(const x of [-.97,0,.97,5.568]){
  for(const v of [7.611,7.686,21.493,33.493]){
    for(let j=-3;j<=3;j++){
      const h=W.floor(...f.at(x,v+j*.002),10.121,.2);
      assert(h>=10.049&&h<=10.084,'Surface gap at '+[x,v,j,h]);
    }
  }
}
let selected;
for(const key of ['drums','pressline','riverdesk','foldtable','collection']){
  const {x,y,z}=w.shotsExtra[key];
  w.lamps([x,y,z],(offset,value)=>{
    if(offset===w.lights.byteLength-f.lights.byteLength)selected=value;
  });
  assert(selected?.length===48&&selected.every(Number.isFinite));
  if(key==='riverdesk')assert.notDeepEqual(selected,f.lights);
  else assert.deepEqual(selected,f.lights);
}
// Include all ordinary housing plinths in the generator regression.
let edges=0;
for(const p of w.valley.plots.filter(t=>!t.works)){
  for(const v of [p.depth*.5-.016,p.depth*.5,p.offset-p.street*.5-.002,p.offset-p.street*.5+.002]){
    const x=p.x+Math.sin(p.a)*v,z=p.z+Math.cos(p.a)*v;
    const h=W.floor(x,z,10.13,.2);
    assert(h>=10.048&&h<10.131,'Plot '+p.address+' has a surface gap at '+[x,z,h]);
    edges++;
  }
}
console.log(edges,'pavement samples');
const {test,finish}=access(scene,f);
const aisle=f.route.slice(0,-1),dock=f.intake.slice(0,-1);
test('From 334 to the drum bank',front.track.map(([x,z])=>[x,z]),{maxRise:.044});
test('Linen lane to the press',points(f,f.intake),{maxRise:.044});
for(const [label,stops] of [
  ['Washer 06',[...aisle,[-4.255,-2.64]]],
  ['Dryers 09 and 10',[...aisle,[-1.63,-2.57]]],
  ['Folding basket',[...aisle,[-5.31,-2.14],[-5.31,-1.629]]],
  ['Change machines',[...aisle,[-7.43,-2.465]]],
  ['Weigh scale',[[5.568,8],[5.568,3.31],[5.64,2.363]]],
  ['Vacuum pressing bench',[...dock,[4.415,-1.715],[4.415,-2.388]]],
  ['Collected order 49',[...dock,[8.227,-2.893]]],
  ['Linen cage',[...f.intake.slice(0,2),[12.344,2.248]]],
  ['Collection',[...dock,[7.294,-.624]]],
  ['Dryers 09 and 10',[...dock,[4.563,-1.758],[2.08,-2.364],[.122,-2.374],[-1.63,-2.57]]]
]){
  const fixture=f.property.fixtures.find(m=>m.role===label);
  const path=points(f,stops);
  assert(fixture&&distance(path.at(-1),[fixture.x,fixture.z])<2.02,label);
  test(label,path,{maxRise:.044});
}
const move=scene.cameraCollision(W);
let length=0;
for(let level=0;level<9;level++){
  const y=f.y+3.416+level*3.3;
  for(const [a,b] of [[-29.52,-15.82],[-9.226,level===3||level===4?2.316:9.031]]){
    let p;
    const n=Math.ceil((b-a)/.06);
    for(let j=0;j<=n;j++){
      const [x,z]=f.at(a+(b-a)*j/n,6.096);
      const h=W.floor(x,z,y+.103,.23),eye=[x,h+1.57,z];
      assert(Math.abs(h-y)<.024&&distance(move(p??eye,eye),eye)<.02,'Gallery obstruction '+[level,j,x,z,h]);
      p=eye;
    }
    length+=b-a;
  }
}
console.log('Clear gallery sweeps',length.toFixed(2),'m over nine levels in two wings');
finish();

// A loaded cage fills the steel frame up to the top rail. Test a little
// extra on all faces. Approximate the two changes of direction with arcs
// rather than pivoting a cart with fixed rear wheels in its own length.
const width=.8,depth=1,height=1.5,margin=.05;
let poses=0,probes=0;
function pose(x,z,turn){
  const c=Math.cos(turn),s=Math.sin(turn);
  for(let i=-6;i<=6;i++)for(let j=-7;j<=7;j++){
    const a=i*(width/2+margin)/6,b=j*(depth/2+margin)/7;
    const u=x+a*c+b*s,v=z+b*c-a*s;
    const [X,Z]=f.at(u,v);
    const h=W.floor(X,Z,f.y+.114,.094);
    assert(Math.abs(h-f.y)<.025,'Cage wheel gap or obstruction at '+[u,v,h]);
    assert(!W.solid(X,Z,h+.024,h+height+margin),'Cage obstruction at '+[u,v]);
    probes++;
  }
  poses++;
}
const quarter=Math.PI/2;
function line(x,z,X,Z,angle){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/.05);
  for(let j=0;j<=n;j++)pose(x+(X-x)*j/n,z+(Z-z)*j/n,angle);
}
line(12.8,17.97,12.8,.97,0);
for(let j=1;j<45;j++){
  const a=j*quarter/45;
  pose(11.35+1.45*Math.cos(a),.97-1.45*Math.sin(a),a);
}
line(11.35,-.48,7.4,-.48,quarter);
for(let j=1;j<45;j++){
  const a=j*quarter/45;
  pose(7.4-1.3*Math.sin(a),-1.78+1.3*Math.cos(a),quarter-a);
}
line(6.1,-1.78,6.1,-2.681,0);
console.log({poses,probes,width,depth,height,margin});
