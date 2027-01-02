// From capital/ run node chunk/audit/tea-routes.mjs
// Seed 8, surveyed street and rear passage. These are physical visits.
// No working machinery, cleaning, charging or inventory transfer is assumed.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,distance,points} from './walk-access.mjs';

const scene=await load('city',8),{world:w,W}=scene;
const tea=w.interiors.find(f=>f.type==='tea');
const laundry=w.interiors.find(f=>f.type==='laundry' && f.property.id===w.linenCourt);
const pad=w.infrastructure.find(p=>p.id==='city-8-charge');
assert(tea && laundry && pad,'Missing merchant, Linen Court or station pad');
assert(distance(laundry.local(tea.x,tea.z),[-24.32,-3.325])<.1,'Merchant changed parcel');
assert.equal(tea.flights.length,1);
assert.equal(tea.upperFloor,3.984);
assert(distance(tea.property.rearAccess,tea.at(0,-10.672))<.02,'Rear door moved');
const rice=w.interiors.find(f=>f.type==='grain');
assert(rice,'Missing rice merchant');
assert(distance(laundry.local(rice.x,rice.z),[-30.114,-2.052])<.05,'Rice merchant changed parcel');
assert(w.breakfastShop && w.retail.some(shop=>shop.use==='bistro' && shop.type==='cafe' &&
  distance(tea.local(shop.x,shop.z),[8.394,6.924])<.04),'Breakfast shop missing or displaced');
assert(distance(rice.property.rearAccess,rice.at(0,-4.652))<.02,'Rice court threshold moved');
const {test,finish}=access(scene,tea,[rice]);
const factory=points(tea),buyer=points(tea,tea.upperRoute),to=tea.y+tea.upperFloor;
const [gate]=laundry.local(...factory[0]),[back]=laundry.local(...tea.property.rearAccess);

// Use the lane centre to bypass the parked scooter outside the adjacent shop.
const pickup=[[-3.312,4.68],[-3.312,7.5]];
const street=points(laundry,[...pickup,[gate,7.5]]);
const police=[[pad.x,pad.z],...points(laundry,[[77.5,68.5],[77.5,43.5],
  [66.5,43.5],[66.5,7.5],[gate,7.5]])];
test('Laundry to sorting room',[...street,...factory],{from:laundry.y});
test('Laundry to buyer',[...street,...buyer],{from:laundry.y,to});
test('Station pad to sorting room',[...police,...factory],{pad});
const sample=tea.property.fixtures.find(f=>f.role==='Buyer’s sample tray');
assert(sample && sample.y>to+.5 && sample.y<to+1.3,'Sample tray must be upstairs');

// Independent receiving approach from each end of the back lane. Start
// inside the laundry at the service turn or circle the eastern corner.
const east=points(laundry,[...pickup,[-36.93,7.5],[-36.93,-15.69],[back,-15.69]]);
const rear=points(laundry,[[0,-6.45],[0,-10.12],[0,-15.69],[back,-15.69]]);
const receiving=points(tea,[[0,-11.76],[0,-10.672],[0,-8.398]]);
test('East corner to receiving',[...east,...receiving],{from:laundry.y});
test('Laundry service exit to receiving',[...rear,...receiving],{from:laundry.y});
test('Delivery lane through shop to street',
  [...rear,...receiving,...factory.slice(0,-1).reverse()],{from:laundry.y});

// Check both work lines against the centres of the receiving doors. This
// verifies physical access alongside the fixtures, without inferring reach
// or tool compatibility from their proximity to the aisle.
const door=receiving.slice(0,-1);
for(const [role,side] of [['tea feed hopper',-1],['graded tea chutes',-1],
  ['packing hopper',1],['rolling beam scale',1],['hand sorting tray',1],['packing paper',1]]){
  const fixture=tea.property.fixtures.find(f=>f.role===role);
  assert(fixture,'Missing '+role);
  const [u,v]=tea.local(fixture.x,fixture.z);
  assert(u*side>.92 && u*side<2.37 && v< -5.66 && v> -10.45,'Wrong work line for '+role);
  if(role==='tea feed hopper'||role==='packing hopper')
    test('Receiving to '+role,[...rear,...door,tea.at(0,v)],{from:laundry.y});
}

// Pass the parked scooter on its street side and turn into the dining aisle,
// leaving the stools and the working side of the griddle undisturbed.
const breakfast=points(tea,[[6.818,10.83],[6.818,7.237],[7.981,6.105],[7.981,2.16],[5.384,2.16]]);
const counter=points(tea,[[4.839,10.83],[4.839,7.628]]);
const fromTea=[...factory.slice().reverse(),tea.at(-.661,10.83)];
for(const [owner,start,from] of [['Laundry',points(laundry,pickup),laundry.y],['Factory',fromTea,tea.y]]){
  test(owner+' to breakfast seating',[...start,...breakfast],{from,to:tea.y+.05});
  test(owner+' to public griddle',[...start,...counter],{from});
}

// Carry the route up the block's existing stairs to a separate dwelling.
// The final delivery stop is outside apartment 2A on the shared landing.
const unit=laundry.property.units.find(u=>u.level===2 && u.side==='A');
assert(unit && unit.rise===3.5 && distance(laundry.local(...unit.door),[-3.336,1.451])<.03,
  'Recheck apartment 2A');
const landing=points(laundry,[[.867,7.5],[.867,2.464],[.867,-2.647],
  [-.867,-2.647],[-.867,2.464],[-3.336,2.464]]);
test('Breakfast counter to apartment 2A',[...counter.slice().reverse(),...landing],
  {to:laundry.y+unit.rise});

// The rice court opens onto the same back lane as the tea works. An
// independent resident or carrier can walk round the end of the block.
const [rFront]=laundry.local(...rice.at(...rice.route[0]));
const rHome=points(rice),rStreet=laundry.at(rFront,7.5),rLane=laundry.at(rFront,-15.69);
const fromRice=rHome.slice().reverse();
const riceCourt=[rLane,rice.at(0,-10.66)];
const rearGate=[...riceCourt,...fromRice];
test('Laundry to rice bins',[...points(laundry,pickup),rStreet,...rHome],{from:laundry.y,to:rice.y});
test('East corner through rice works',[...east.slice(0,-1),...rearGate],{from:laundry.y,to:rice.y});
test('Packing room through rice works',[...receiving.slice().reverse(),rear.at(-1),...rearGate],{to:rice.y});
test('Rice court to breakfast seating',[...fromRice,rStreet,...breakfast],{from:rice.y,to:tea.y+.05});

// Check the service stops on both sides of the public aisle. A marker must
// remain beside the aisle, and its approach has to reach its actual depth.
for(const [role,side] of [['rice samples',-1],['weigh loose rice',1],
  ['seal orders',1],['cleaning station',1]]){
  const fixture=rice.property.fixtures.find(f=>f.role===role);
  assert(fixture,'Missing '+role);
  const [u,v]=rice.local(fixture.x,fixture.z);
  assert(u*side>1 && u*side<2.51 && Math.abs(v)<4.65,'Rice fixture outside work area '+role);
  if(role==='cleaning station')
    test('Back lane to cleaning station',[...rear,...riceCourt,rice.property.rearAccess,rice.at(0,v)],
      {from:laundry.y,to:rice.y});
}

// The courtyard needs a real gap between the two roofs. Sample its centre
// well above the cart lane, away from the door frames and eaves.
for(const u of [-.55,0,.55]){
  const [x,z]=tea.at(u,-3.88);
  assert(!W.solid(x,z,tea.y+2.25,tea.y+10.8),'Blocked air space above court at '+u);
}
finish();
