// From capital/ run node chunk/audit/monument-home.mjs
// Surveyed route through the west arcade. Tests uninterrupted physical
// access and return. No claim about contracts, operation or signal range.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';

const scene=await load('monument',8),{world:w,W}=scene, move=scene.cameraCollision(W);
const home=w.interiors.find(f=>f.keys.includes('folio'));
const bank=w.interiors.find(f=>f.type==='bank');
assert(home&&bank&&home.upperRoute,'Missing park or Exchange entrance');
assert(home.property.neighbours.some(s=>s.id===bank.property.id),'Missing Exchange link');
const local=([x,z])=>home.local(x,z);
const pads=w.infrastructure.filter(p=>bank.property.services.includes(p.id));
assert.deepEqual(pads.map(p=>p.role).sort(),['charge','locker']);
const origins=[
  ['Exchange',bank.route.slice(1).reverse().map(p=>local(bank.at(...p))),bank.y],
  ...pads.map(p=>[p.role,[home.local(p.x,p.z)],p.y,p])
];
const crossing=[[-16.92,6800],[-16.92,6787.92],[-41,6787.92],[-41,6779.28],
  [-65,6779.28],[-65,6781.8]].map(local);
let tests=0;
for(const [name,target,rise] of [['Bindery',home.route,0],['Desk',home.upperRoute,home.upperFloor]]){
  for(const [origin,start,base,pad] of origins){
    const route=[...start,...crossing,[target[0][0],crossing.at(-1)[1]],...target];
    const {offset,turnHeight}=roundTrip(scene,home,route,base);
    assert(Math.abs(turnHeight-home.y-rise)<.24,'Missed floor at '+name);
    if(pad)assert(offset+scene.prowl.PROWL.radius<=pad.radius,'Missed pad '+pad.id);
    // Follow the physical floor along the same path at eye height. The
    // canopy light, moving crowds and handrail all narrow the route.
    const path=route.map(p=>home.at(...p)), [x,z]=path[0];
    let floor=W.floor(x,z,base+.1),eye=[x,floor+1.65,z],distance=0,worst=0;
    for(const end of [home.y+rise,base]){
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1],dx=path[i][0]-a,dz=path[i][1]-b,l=Math.hypot(dx,dz);
        const n=Math.ceil(l/.07);
        distance+=l;
        for(let j=1;j<=n;j++){
          const X=a+dx*j/n,Z=b+dz*j/n,Y=W.floor(X,Z,floor,.265);
          const q=[X,Y+1.65,Z];
          eye=move(eye,q);
          worst=Math.max(worst,Math.hypot(...eye.map((v,k)=>v-q[k])));
          assert(Math.abs(Y-floor)<=.245&&worst<=.06,'Blocked at '+[X,Z]);
          floor=Y;
        }
      }
      assert(Math.abs(floor-end)<.24,'Eye missed '+name);
      path.reverse();
    }
    tests++;
    console.log(origin,name,distance.toFixed(2),'m return, eye correction',worst.toFixed(3),'m');
  }
}
assert.equal(tests,6);
