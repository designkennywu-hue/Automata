// From capital/ run node chunk/audit/crown-flat.mjs
// Physical routes, supports and local lamp selection. No job interactions.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points,distance} from './walk-access.mjs';
import {foot,top,height as U,flightX,run} from '../../src/chunk/crown-stair.js';

const scene=await load('town'),{world:w,W}=scene,f=w.crownFlat;
assert.equal(f.property.housing[1],'Rent');
assert.equal(f.upperFloor,U);
assert.equal(f.flights.length,1);
const {test,finish}=access(scene,f);
test('Parcel shelves',points(f));
test('Window desk',points(f,f.upperRoute),{to:f.y+U});
for(const id of ['ccdesk','ccpost']){
  const {track}=w.districtTours.find(q=>q.target===id);
  test(id,track.map(([x,z])=>[x,z]),{from:track[0][2],to:track.at(-1)[2]});
}
finish();

// Sample both edges and the middle of every tread. No upper floor
// shortcut may cover the void, even right beside the stair stringer.
let treads=0,paths=0,lamps=0;
const n=f.flights[0].n;
assert.equal(n,21);
for(const u of [-.54,-.25,0,.25,.54]){
  const check=(z,h,tolerance)=>{
    const p=f.at(flightX+u,z),actual=W.floor(...p,f.y+h,.18)-f.y;
    assert(Math.abs(actual-h)<=tolerance,'Stair support at '+[u,z,h,actual]);
    treads++;
  };
  for(let i=0;i<=n;i++){
    const z=foot-i*run/n;
    for(const dz of [-.01,0,.01])check(z+dz,i*U/n,.17);
    if(i<n)check(z-run/(2*n),(i+1)*U/n,.018);
  }
  check(top-.25,U,.012);
}
const branches={
  bedroom:[[-1.71,-5.591],[-1.75,-6.642],[-2.9,-6.65],[-3.132,-6.7],[-3.355,-6.96],[-3.56,-7.16],[-3.56,-8.625]],
  washroom:[[-1.76,-5.57],[-1.775,-7.89],[-.77,-7.89]],
  kitchen:[[-1.39,-4.845],[-4.81,-4.887]],
  sitting:[[-.776,-2.55],[-2.3,-2.55]]
};
const move=scene.cameraCollision(W),height=f.y+U;
for(const [room,branch] of Object.entries(branches)){
  const start=[-.776,-5.571],route=[start,...branch,...branch.slice(0,-1).reverse(),start];
  const [X,Z]=f.at(...start);
  let eye=[X,height+1.65,Z];
  for(let j=1;j<route.length;j++){
    const a=route[j-1],b=route[j],count=Math.ceil(distance(a,b)/.07);
    for(let i=1;i<=count;i++){
      const uv=a.map((v,k)=>v+(b[k]-v)*i/count),[x,z]=f.at(...uv);
      const floor=W.floor(x,z,height,.18),wanted=[x,floor+1.65,z];
      eye=move(eye,wanted);
      assert(Math.abs(floor-height)<.07&&distance(eye,wanted)<.05,
        room+' at '+uv+' floor '+(floor-height)+' correction '+distance(eye,wanted));
      paths++;
    }
  }
}

// Verify actual light buffer writes, including visits that stay in the
// same bank, and returns to the machines through both street entrances.
const offset=w.lights.byteLength-4*Math.max(...w.interiors.map(s=>s.lights.length));
let selected;
function sample(bank,u,v,h){
  const [x,z]=f.at(u,v);
  w.lamps([x,f.y+h,z],(at,values)=>{if(at===offset)selected=values});
  assert(selected&&bank.length>0&&bank.every((x,i)=>x===selected[i]),'Wrong lamps at '+[u,v,h]);
  lamps++;
}
for(const v of [-1.33,-3.562,-4.389,-5.81]){
  for(const x of [-4.985,-2.31,-.6,.08,.735])sample(w.cycleWorks.lights,x,v,1.187);
  for(const x of [1.988,2.453])sample(f.lights,x,v,1.65);
  for(const x of [-5.1,-2.33,-.42])sample(f.upstairs,x,v,U+1.35);
}
for(const [u,v] of [[-1.635,-1.365],[-3.56,-8.625],[-.741,-7.956],[-.77,-5.57]])
  sample(f.upstairs,u,v,U+1.23);
sample(f.lights,4.37,-7.713,U+1.59);
sample(f.lights,1.641,-7.73,U+1.59);
sample(f.lights,4.37,-3.764,2.85);
sample(w.cycleWorks.lights,-2.31,-3.333,1.165);
console.log('Crown Hill', {treads,paths,lamps,fixtures:f.property.fixtures.length});
