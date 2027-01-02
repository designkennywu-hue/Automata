// node chunk/audit/under-home.mjs [alternateSeed]
// Retain the public alley as a through route as well as checking the new
// private stair. Each test drives one low-gait machine out and back, then
// traces the same path at eye height following the actual treads.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';

const scene=await load('under',8),{world:w,W}=scene,move=scene.cameraCollision(W);
const home=w.interiors.find(f=>f.keys.includes('switchflat'));
const shop=w.interiors.find(f=>f.type==='repair'),noodles=w.interiors.find(f=>f.type==='noodles');
const pad=w.infrastructure.find(f=>f.role==='charge');
assert(home&&shop&&noodles&&pad);
assert(Math.abs(home.y-shop.y-4)<.001);
assert.equal(home.flights.length,2);
assert.deepEqual(home.property.housing,['Signwriter’s flat','Rent']);
for(const site of [shop,noodles])assert(home.property.neighbours.some(s=>s.id===site.property.id));
for(const role of ['delivery hatch','equipment locker','workstation','washroom','kitchen'])
  assert(home.property.fixtures.some(f=>f.role===role),'Missing '+role);
const crossing=[[pad.x,pad.z],[28.34,pad.z],[28.34,5431.1],[33.246,5431.1],
  [33.246,5433.401],[33.643,5435.45],[33.86,5445.62]].map(p=>home.local(...p));
const market=[[-2.772,8.12],[-4.938,8.12]];
const arcade=shop.alternate.slice(3).reverse().map(p=>home.local(...shop.at(...p)));
const alley=[[-4.938,5.789],[-4.938,-7.31],[-5.313,-8.01],[-6.111,-8.01],
  [-6.111,-8.532],[-6.111,-10.53],[-6.111,-11.61],[-6.111,-13.217]];
let tests=0;
for(const [origin,route,base] of [['charge',crossing,pad.y],['arcade',arcade,shop.y]]){
  for(const [end,target,level] of [['desk',home.upperRoute,home.y],['alley',alley,pad.y]]){
    const path=[...route,...market,...target];
    const {offset,turnHeight}=roundTrip(scene,home,path,base);
    assert(Math.abs(turnHeight-level)<.24,'Wrong floor '+end);
    if(origin==='charge')assert(offset+scene.prowl.PROWL.radius<=pad.radius);
    const worldPath=path.map(p=>home.at(...p)),[x,z]=worldPath[0];
    let y=W.floor(x,z,base+.15),eye=[x,y+1.65,z],length=0,step=0,correction=0;
    for(const finish of [level,base]){
      for(let j=1;j<worldPath.length;j++){
        const [a,b]=worldPath[j-1],dx=worldPath[j][0]-a,dz=worldPath[j][1]-b;
        const d=Math.hypot(dx,dz),n=Math.ceil(d/.07);
        length+=d;
        for(let i=1;i<=n;i++){
          const X=a+dx*i/n,Z=b+dz*i/n,Y=W.floor(X,Z,y,.265),p=[X,Y+1.65,Z];
          eye=move(eye,p);step=Math.max(step,Math.abs(Y-y));y=Y;
          correction=Math.max(correction,Math.hypot(...eye.map((v,k)=>v-p[k])));
          assert(step<=.245&&correction<=.06,'Blocked at '+home.local(X,Z));
        }
      }
      assert(Math.abs(y-finish)<.24,'Eye missed '+finish);
      worldPath.reverse();
    }
    tests++;
    console.log(origin,end,length.toFixed(3),'m return, step',step.toFixed(3),'m, camera shift',correction.toFixed(3),'m');
  }
}
assert.equal(tests,4);
if(process.argv[2]){
  const {world:other}=await load('under',Number(process.argv[2]));
  // Only the signwriter relies on the workshop. The lock spans the fixed
  // piers and keeps its two addresses even when the market layout changes.
  const has=key=>other.interiors.some(s=>s.keys.includes(key));
  assert(!has('switchflat')||has('arcade-entry'));
  assert(has('lockflat')&&has('lockdoor'));
  assert.equal(other.districtTours.some(t=>t.target==='lockmeal'),has('marketwares'));
  console.log('Seed',process.argv[2],other.interiors.map(f=>f.type));
}
