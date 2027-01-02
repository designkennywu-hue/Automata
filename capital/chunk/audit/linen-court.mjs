// From capital/ run node chunk/audit/linen-court.mjs
// Test physical access in the surveyed City seed. No bookmark supplies a
// position in a route. A passing run says nothing about machine interaction.
import { strict as assert } from 'node:assert';
import { load } from './load.mjs';
import { roundTrip } from './civic-routes.mjs';

const scene=await load('city',8),{world:w,W}=scene,move=scene.cameraCollision(W);
const f=w.interiors.find(site=>site.type==='laundry' && w.linenCourt===site.property.id);
assert(f,'Missing Linen Court on the surveyed street');
const {units}=f.property;
assert.equal(units.length,8,'Expected two flats per residential floor');
assert.equal(new Set(units.map(u=>u.id)).size,8,'Repeated unit ID');
assert.equal(f.flights.length,8,'Expected two half-flights per floor');
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const fmt=x=>x.toFixed(3);
let failures=0,passed=0;

// A path up the stairs is a private approach only when the partitions
// separate the laundry from the stair. Sample above the ground fixtures.
for(const side of [-1,1])for(let v=-3.62;v<3.5;v+=.16){
  const [x,z]=f.at(side*1.755,v);
  assert(W.solid(x,z,f.y+1.4,f.y+1.9),'Missing side wall at '+[side,v].map(fmt));
}
const shots=new Set([...f.keys,...f.looks.map(o=>o.key)]);
for(const key of shots){
  const {x,y,z}=w.shotsExtra[key],eye=[x,y,z];
  assert(distance(eye,move(eye,eye))<=.025,'Camera obstructed at '+key);
}

function check(label,route,rise=0,pad){
  try{
    // Start one low-gait machine on the street and turn around at the stop.
    const robot=roundTrip(scene,f,route,pad?.y);
    if(pad)assert(robot.offset+scene.prowl.PROWL.radius<=pad.radius,'Missed pad '+pad.id);
    assert(Math.abs(robot.rise-rise)<.24 && Math.abs(robot.turnHeight-f.y-rise)<.24,
      'Prowl missed floor at '+fmt(robot.turnHeight-f.y));
    // Independently follow the live floor in both directions. A clear view at
    // the landing alone cannot establish headroom under the returning stair.
    const path=route.map(q=>f.at(...q)), [x,z]=path[0];
    let y=W.floor(x,z,f.y+.15),eye=[x,y+1.65,z],step=0,shift=0,length=0;
    for(const target of [rise,0]){
      for(let j=1;j<path.length;j++){
        const a=path[j-1],b=path[j],d=distance(a,b),n=Math.ceil(d/.07);
        length+=d;
        for(let i=1;i<=n;i++){
          const [X,Z]=a.map((c,k)=>c+(b[k]-c)*i/n),h=W.floor(X,Z,y,.265);
          const q=[X,h+1.65,Z];
          eye=move(eye,q);
          step=Math.max(step,Math.abs(h-y));
          shift=Math.max(shift,distance(eye,q));
          assert(step<=.245 && shift<=.06,'Eye blocked near '+f.local(X,Z).map(fmt).join(', ')+
            ' level +'+fmt(h-f.y)+' step '+fmt(step)+' shift '+fmt(shift));
          y=h;
        }
      }
      assert(Math.abs(y-f.y-target)<.24,'Eye missed floor +'+target);
      path.reverse();
    }
    passed++;
    console.log(label,'round trip',fmt(length),'m in plan, rise',fmt(robot.rise),
      'm, max step',fmt(step),'m, eye correction',fmt(shift),'m, return offset',fmt(robot.offset),'m');
  }catch(e){failures++;console.error(label,e.message);}
}

// The western turn is +u in the building frame. The outside trip must go
// around the row even if the shop doors can be used for a shorter journey.
const street=7.32,alley=-12.88;
check('Western street to service door',[[0,street],[65,street],[65,-13.61],
  [61,-13.61],[57,alley],[0,alley],[0,-10.12]]);
check('Laundry public door to service lane',[[16,street],[3.45,street],...f.route.slice(1),[0,alley]]);
check('Street pickup and return',[[-16,street],[-3.312,street],[-3.312,4.68],[-4.083,4.68]]);
check('Residential mailboxes',[[16,street],[-.88,street],[-.88,4.72]]);
check('Washers to dryers and sorter',[[3.45,street],[3.45,-9.13],[2.039,-9.13],[2.039,-5.89],[.79,-5.89]]);
check('Service lane to steam iron',[[0,alley],[0,-6.92],[-3.12,-6.92]]);
check('Service lane to press',[[0,alley],[0,-9.05],[-3.49,-9.05]]);
check('Service lane to garment rails',[[0,alley],[0,-6.39],[-3.359,-6.39],[-3.359,1.73]]);

// Prove the address can exchange goods with the existing market district.
// These are fixed turns measured along public lanes. Straight lines between
// the endpoints would cut through multiple buildings. The charger belongs
// to the police site and this test grants no lease, power or dispatch rights.
const home=w.interiors.find(s=>s.property.id==='city-home-1820-68837');
const tailor=w.interiors.find(s=>s.type==='tailor' && s.property.id===w.threadLane?.shop);
const pad=w.infrastructure.find(s=>s.id==='city-8-charge');
const hatch=home?.property.fixtures.find(item=>item.role==='delivery hatch');
assert(hatch && tailor && pad?.machines.includes('prowl'),'Re-survey the market connections');
const local=(site,point)=>f.local(...site.at(...point));
const [hx,hv]=home.local(hatch.x,hatch.z);
const crossing=[[-3.312,4.68],[-3.5,7.5],[66.5,7.5],[66.5,44],[78,44],[78,109]];
check('Pickup to studio receiver',[...crossing,local(home,[hx,6.43]),local(home,[hx,hv+1.126])]);
check('Pickup to alterations',[...crossing,[52,109],[52,109.5],local(tailor,[tailor.route[1][0],6.43]),
  ...tailor.route.slice(1).map(q=>local(tailor,q))]);
check('Station pad to laundry',[f.local(pad.x,pad.z),[77.5,68.5],[77.5,43.5],
  [66.5,43.5],[66.5,7.5],[3.45,7.5],...f.route.slice(1)],0,pad);

// Start from opposite ends of the pavement. Reuse every lower landing for
// each upper trip. The room door has its own recorded world-space position.
for(const [q,side] of [[-1,'A'],[1,'B']]){
  const path=[[16*q,street],[.867,street],[.867,2.464]];
  for(let level=2;level<=5;level++){
    const unit=units.find(u=>u.level===level && u.side===side),rise=(level-1)*3.5;
    assert(unit && Math.abs(unit.rise-rise)<.01,'Wrong landing '+level+side);
    const door=f.local(...unit.door);
    assert(distance(door,[q*3.336,1.451])<.03,'Door moved '+unit.id);
    path.push([.867,-2.647],[-.867,-2.647],[-.867,2.464]);
    const kitchen=[...path,[q*3.336,2.464],door,[q*3.336,-5.91]];
    check('Flat '+level+side,[...kitchen,[q*3.336,-8.52]],rise);
    // Check each mirrored wet-room threshold. The basin is beyond the stop.
    if(level===2)check('Bathroom door '+level+side,[...kitchen,[q*1.523,-5.91]],rise);
    path.push([.867,2.464]);
  }
}
console.log({passed,failures,cameras:shots.size});
process.exitCode=failures?1:0;
