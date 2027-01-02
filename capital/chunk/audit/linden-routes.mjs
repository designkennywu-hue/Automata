// From capital/ run node chunk/audit/linden-routes.mjs
// Seed 8. Continuous ground visits with a low-gait Prowl and a walking eye.
// These measure access only. There is no simulated washing or delivery.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,distance,points} from './walk-access.mjs';

const scene=await load('square',8),{world:w,W}=scene;
const room=w.interiors.find(q=>q.type==='reading');
const cafe=w.interiors.find(q=>q.keys[0]==='linden');
assert(room&&cafe&&w.squareKiosk,'Expected the reading room, press and café');
assert(distance(room.local(cafe.x,cafe.z),[34.5,12.5])<.02,'Café bay moved');
assert(Math.abs(cafe.a-room.a)<.001,'Check café street frontage');
const charge=w.infrastructure.find(q=>q.role==='charge'&&room.property.services.includes(q.id));
assert(charge,'Reading room charge bay missing');
const {test,finish}=access(scene,cafe,[room,{keys:['gazette','firstedition','pressdrop'],looks:[]}]);

// Pass the trees at the centre of the reading court, then take the
// outer paved strip past the Civic Press. Return to the actual charger.
const [padU,padV]=room.local(charge.x,charge.z);
assert(Math.abs(padU)>2,'Check displaced charge bay');
const walk=points(room,[[0,22.7],[11.22,22.7]]);
const press=points(room,[[11.22,21.62],[11.22,22.7]]);
const plaza=cafe.at(0,10.2);
const front=points(cafe,[[0,6.1],[0,3.6],[0,.7]]);
const table=points(cafe,[[0,-3.209],[1.576,-3.209]]);
const rinse=cafe.at(.35,-6.39);
const straight=points(cafe,[[0,-3.209],[0,-6.39]]);
const side=points(cafe,[[6.78,10.2],[6.78,3.6],[6.78,-6.39],[5.72,-6.39]]);
const receivingDoor=side.at(-1);
assert(distance(cafe.property.rearAccess,receivingDoor)<.04,'Check receiving door');
// Keep the surveyed stops tied to the relevant service or furniture bay.
// These distances are in plan and say nothing about manipulator reach.
for(const [role,stop,limit] of [
  ['dining table 3',table.at(-1),2.3],['pastry display',front.at(-1),3.3],
  ['inbound supplies',receivingDoor,2.1],['hood washer',rinse,1.5],['wash bowls',rinse,2]
]){
  const fixture=cafe.property.fixtures.find(q=>q.role===role);
  assert(fixture&&distance(stop,[fixture.x,fixture.z])<limit,'Check location of '+role);
}
const pad=[[charge.x,charge.z],room.at(0,padV)];
test('Reading room to café table',[...points(room).reverse(),...walk,plaza,...front,...table],
  {from:room.y});
test('Civic Press to counter',[...press,plaza,...front],{from:0});
test('Promenade through main aisle to rinse',[plaza,...front,...straight,rinse],{from:0});
test('Charging bay through receiving to rinse',[...pad,...walk,plaza,...side,rinse],{pad:charge});

// Both routes reach the same sink from different doors. Check support
// and headroom across a 0.84 m strip at the thresholds and through the
// service lane, including the turn under the colonnade.
let probes=0;
for(const [a,b] of [[[0,6.1],[0,.7]],[[6.78,10.2],[6.78,-6.39]],
  [[6.78,-6.39],[.35,-6.39]]]){
  const run=distance(a,b),n=Math.ceil(run/.065);
  for(let i=0;i<=n;i++)for(const offset of [-.42,0,.42]){
    const u=a[0]+(b[0]-a[0])*i/n-(b[1]-a[1])*offset/run;
    const v=a[1]+(b[1]-a[1])*i/n+(b[0]-a[0])*offset/run;
    const [x,z]=cafe.at(u,v),y=W.floor(x,z,cafe.y+.1,.12);
    const where=u.toFixed(3)+', '+v.toFixed(3);
    assert(Math.abs(y-cafe.y)<.14,'Check floor at '+where);
    assert(!W.solid(x,z,y+.15,y+1.86),'Blocked approach at '+where);
    probes++;
  }
}
console.log('Door and side passage probes',probes);
finish();
