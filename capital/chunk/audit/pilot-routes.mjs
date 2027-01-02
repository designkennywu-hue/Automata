// From capital/ run node chunk/audit/pilot-routes.mjs
// City, seed 8. Physical visits and clear sightlines. No lease, transfer,
// task completion, daylight intensity or material quality is inferred.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,distance,points} from './walk-access.mjs';

const scene=await load('city',8),{world:w,W}=scene;
const home=w.interiors.find(q=>q.keys.includes('pilotflat'));
const linen=w.interiors.find(q=>q.type==='laundry'&&q.property.id===w.linenCourt);
const tea=w.interiors.find(q=>q.type==='tea');
assert(home&&linen&&tea,'Lane studio, Linen Court and tea house must all be occupied');
const {test,finish}=access(scene,home,[linen]);
const {unitStops:s}=home;
const at=(...args)=>home.at(...args);
const lane=p=>linen.local(...p);
const stops={sill:[-10,-7.24],centre:[-10,-8.48],workstation:[-9.599,-9.507],
  bedside:[-9.438,-9.366],charging:[-8.929,-8.462],kitchen:[-11.262,-8.027],
  washroom:[-11.389,-9.491]};
for(const [key,expected] of Object.entries(stops)){
  assert(s[key]?.length===2&&s[key].every(Number.isFinite),'Missing stop '+key);
  assert(distance(lane(at(...s[key])),expected)<.012,'Recheck location of '+key);
}
assert(distance(lane(home.property.rearAccess),[-6.85,-11.43])<.15,'Check the service exit');
assert.equal(home.property.footprint.storeys,2);
assert(Math.abs(home.property.clearArea-17.6)<.01,'Studio area changed');

// Reach the flat from the block's public frontage and from the first pair
// of dwellings across the laundry stair. No camera positions as waypoints.
const landing=linen.property.units.find(u=>u.level===2&&u.side==='A');
assert(landing&&distance(lane(landing.door),[-3.336,1.451])<.04,'Check apartment 2A');
const stairs=points(linen,[[-3.336,2.464],[-.867,2.464],[-.867,-2.647],
  [.867,-2.647],[.867,2.464],[.867,7.5]]);
const publicWay=points(linen,[[-3.312,4.68],[-3.312,7.5]]);
const hall=points(linen,[[-10,7.5],[-10,3.81],[-10,.71],[-10,-5.9]]);
const door=points(home,[s.sill,s.centre]);
test('Linen Court to studio',[...publicWay,...hall,...door],{from:linen.y});
test('Landing 2A to studio',[...stairs,...hall,...door],{from:linen.y+landing.rise});

// Register a package at the street pier, before the private passage.
// Trace paths with both the ground chassis and the walking camera.
const hatch=home.property.fixtures.find(p=>p.role==='delivery hatch');
assert(hatch,'Missing street receiver');
assert(distance(home.local(hatch.x,hatch.z),[-1.194,4.21])<.005);
for(const v of [3.755,4,4.17,4.377,4.55]){
  assert(!W.solid(...home.at(-1.194,v),home.y+1.191,home.y+1.258),'Parcel aperture blocked at '+v);
}
const arrival=points(home,[[0,7.318],[-1.194,7.318],[-1.194,5.462]]);
test('Street to unit 01 receiver',arrival);
const approach=points(home,[[0,5.462],[0,3.212],[0,-4.815],s.sill,s.centre]);
test('Receiver to charging wall',[arrival.at(-1),...approach,home.at(...s.charging)]);
test('Linen Court to cooking station',[...publicWay,...hall,...door,home.at(...s.kitchen)],{from:linen.y});

// Check deliveries without going through private space. Also start behind
// the laundry and use the side gate to reach the residential threshold.
const side=points(linen,[[-6.85,-5.9],[-6.85,-11.44],[-6.85,-15.69]]);
const loading=points(linen,[[0,-6.45],[0,-10.12],[0,-15.69]]);
const [teaU]=lane(tea.property.rearAccess);
const receiving=points(tea,[[0,-11.76],[0,-10.672],[0,-8.398]]);
test('Through passage to tea sorting room',[...publicWay,...hall,...side,
  linen.at(teaU,-15.69),...receiving],{from:linen.y,to:tea.y});
test('Laundry rear to studio',[...loading,...side.slice().reverse(),hall.at(-1),...door],{from:linen.y});

assert(home.courtStop&&home.property.parcelCounter,'Missing the service court');
const pickup=points(home,[[-3.271,-14.69],home.courtStop]);
test('Laundry to covered parcel counter',[...publicWay,...hall,...side,...pickup],{from:linen.y});
test('Parcel counter to tea sorting',[...pickup.slice().reverse(),linen.at(teaU,-15.69),...receiving],{to:tea.y});
for(let j=-3;j<=3;j++){
  const [x,z]=home.at(-3.271+j*.31,-20.094);
  assert(!W.solid(x,z,home.y+.074,home.y+2.102),'Access to locker blocked at '+j);
}
// A person moves inside the home. The compact washroom in particular is
// not a turning space for a full-size courier. Check continuous foot support,
// body clearance and the actual camera along the walk, in both directions.
const move=scene.cameraCollision(W);
let peak=0,steps=0;
for(const name of ['workstation','bedside','charging','kitchen','washroom']){
  const room=[s.centre];
  if(name==='washroom')room.push([-.276,s.washroom[1]]);
  room.push(s[name]);
  const path=points(home,[...room,...room.slice(0,-1).reverse()]);
  let eye;
  for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[X,Z]=path[j],n=Math.ceil(distance(path[j-1],path[j])/.04);
    for(let k=0;k<=n;k++){
      const a=x+(X-x)*k/n,b=z+(Z-z)*k/n,y=W.floor(a,b,home.y+.09,.1);
      const where=name+' near '+home.local(a,b).map(t=>t.toFixed(3)).join(', ');
      assert(Math.abs(y-home.y)<.1&&!W.solid(a,b,y+.15,y+1.79),'Contact at '+where);
      const wanted=[a,y+1.65,b];
      eye=move(eye??wanted,wanted);
      const slip=distance(eye,wanted);
      assert(slip<=.06,'Camera displacement '+slip.toFixed(3)+' m at '+where);
      peak=Math.max(peak,slip);
      steps++;
    }
  }
}
console.log('Five in-room walks,',steps,'samples, max camera displacement',peak.toFixed(3),'m');

// Three actual openings through the window wall at seated and standing
// heights, continuing across the service lane. Stop before the next lot.
for(const u of [-.48,.42,1.48])for(const h of [1.2,1.65]){
  for(let j=0;j<=200;j++){
    const v=-10.17-j*.04,[x,z]=at(u,v);
    assert(!W.solid(x,z,home.y+h-.02,home.y+h+.02),
      'Window sightline blocked at '+[u,h,v].map(n=>n.toFixed(2)));
  }
}
console.log('Six window sightlines clear for 8 m');
// Fixed guards and the two raised leaves have physical glass. A gap is
// required above each guard, at the actual seated and standing ray heights.
for(const u of [-.48,.42,1.48]){
  for(const [z,h] of [[-.084,.877],[-.119,2.047],[-.048,1.941]])
    assert(W.solid(...at(u,-10.23+z),home.y+h-.004,home.y+h+.004),'Missing pane at '+[u,z,h]);
}
// The window-edge tests alone cannot detect an obstructing monitor.
// Cast from the real seat over the primary screen to the parcel terminal.
const seat=w.shotsExtra.camelliaeye,controls=w.shotsExtra.camelliastick;
assert(seat&&controls&&distance([seat.x,seat.y,seat.z],[controls.x,controls.y,controls.z])<.002);
const [u,v]=home.local(seat.x,seat.z);
assert(distance([u,v],[-.184,-9.432])<.002);
const [tx,tz]=home.property.parcelCounter;
const [U,V]=home.local(tx,tz);
const end=V-.153;
let checks=0;
for(let i=0;i<1200;i++){
  const t=i/1200,h=seat.y+(home.y+1.368-seat.y)*t;
  const [x,z]=at(u+(U-u)*t,v+(end-v)*t);
  // End just short of the reader face.
  if(distance([u,v],[U,end])*(1-t)<.055)break;
  assert(!W.solid(x,z,h-.006,h+.006),'Parcel terminal hidden at '+[i,...home.local(x,z)]);
  checks++;
}
console.log('Seated controller to parcel reader',Math.hypot(U-u,end-v).toFixed(3),'m,',checks,'clear samples');
finish();
