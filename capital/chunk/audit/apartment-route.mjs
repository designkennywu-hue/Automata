// From capital/ run node chunk/audit/apartment-route.mjs
// City 8 design survey. Only tests a reservation in the current world.
// No pad geometry, power, loaded robot, launch or interaction is simulated.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access, distance, points} from './walk-access.mjs';
import {roundTrip} from './civic-routes.mjs';

const scene=await load('city',8), {W,world:w}=scene;
const flat=w.interiors.find(f=>f.type==='tailor' && f.property.id===w.threadLane?.shop);
const linen=w.interiors.find(f=>f.property.id===w.linenCourt);
const studio=w.interiors.find(f=>f.keys.includes('pilotflat'));
const twin=linen?.property.units.find(u=>u.side==='A' && u.level===2);
assert(flat?.upperRoute && twin && studio?.unitStops,'City addresses changed, re-survey the homes');
const base=flat.y+flat.upperFloor, reserve=[-2.25,2.46];
const fmt=x=>x.toFixed(3);

// Compare the same 2.40 x 1.05 m, frontage-parallel rectangle. Report
// failures for rejected sites as observations, never require them to fail.
function survey(name,site,[u,v],floor){
  let blocked=0,total=0;
  for(let i=-24;i<=24;i++)for(let j=-10.5;j<=10.5;j++){
    const [x,z]=site.at(u+i*.05,v+j*.05), y=W.floor(x,z,floor+.06,.09);
    if(!(Math.abs(y-floor)<=.05) || W.solid(x,z,floor+.05,floor+1.55))blocked++;
    total++;
  }
  console.log(name,blocked,'of',total,'bay samples obstructed or unsupported');
  return blocked;
}
const s=studio.unitStops;
survey('Camellia at charging stop',studio,s.charging,studio.y);
survey('Linen '+twin.plan+' on door approach',linen,[linen.local(...twin.door)[0],2.464],linen.y+twin.rise);
for(const name of ['charging','bedside','workstation','kitchen','washroom']){
  const waypoints=name==='washroom'?[[-.276,s[name][1]]]:[];
  const p=roundTrip(scene,studio,[s.centre,...waypoints,s[name]]);
  assert(p.rise<=.075&&Math.abs(p.turnHeight-studio.y)<=.075,'Climbed a fixture at '+name);
  const d=distance(p.turnPoint,s[name]);
  const role=name==='washroom'?'washroom threshold':name;
  console.log('Camellia from centre to',role,'turn centre',p.turnPoint.map(fmt).join(', '),
    'm, target offset',fmt(d),'m, return offset',fmt(p.offset),'m');
  assert(d<.35,'Missed '+name);
  if(name==='washroom'){
    const margin=-.96-(p.turnPoint[0]+scene.prowl.PROWL.radius);
    console.log('Washroom centre-radius clearance past jamb',fmt(margin),'m',
      margin<0?'(approach only)':'(rear chassis still requires checking)');
  }
}
assert.equal(survey('Thread Lane',flat,reserve,base),0);
let samples=0;
for(let i=-10;i<=10;i++)for(let j=0;j<=60;j++){
  const [x,z]=flat.at(reserve[0]+i*.05,3.1+j*.05);
  assert(!W.solid(x,z,base+1.35,base+1.95),'Port survey blocked at '+[i,j]);
  samples++;
}
console.log('Port clear at',samples,'columns in collision data');

// Rays originate at the actual seat. Check the eye separately, since the
// camera can be displaced even when its centre is in free space.
const move=scene.cameraCollision(W);
function sightline(label,[a,y,b],angle,min){
  const [u,v]=flat.local(a,b),rad=angle*Math.PI/180;
  let i=0;
  for(;i<800;i++){
    const [x,z]=flat.at(u+.02*i*Math.sin(rad),v+.02*i*Math.cos(rad));
    if(W.solid(x,z,y-.007,y+.007))break;
  }
  console.log(label,angle,'degrees,',i<800?'first solid by':'clear for',fmt(.02*i),'m');
  assert(.02*i>=min,label+' blocked before '+min+' m');
}
for(const [name,u,v,h,angle,min] of [
  ['Seat',-4.612,.532,1.34,44,11],
  ['Beside desk',-3.61,.239,1.65,30,10],
  ['Port',...reserve,1.65,0,6]
]){
  const [a,b]=flat.at(u,v), eye=[a,base+h,b],actual=move(eye,eye),shift=distance(eye,actual);
  console.log(name,'camera correction',fmt(shift),'m, corrected XYZ',actual.map(fmt).join(', '));
  if(name==='Seat'){
    for(const deg of [0,34,38,40,42,44,46,48])sightline('Nominal seated',eye,deg,deg>=38?11:0);
  }else assert(shift<=(name==='Port'?.06:.025),name+' camera displaced');
  sightline(name+' corrected',actual,angle,min);
}

// Separate trips start on the same proposed bay. Reverse the surveyed stair
// route to visit the lane, and use the existing doorway to reach the rooms.
const hall=[1.954,2.574],entry=[1.954,.506];
const routes={
  lane:flat.upperRoute.slice(0,8).reverse(),
  desk:[hall,entry,[-2.879,.489],[-3.61,.239]],
  galley:[hall,entry,[2.381,.491],[2.381,-1.873]],
  bath:[hall,[2.391,.49],[2.439,-1.762],[2.092,-2.652],[2.092,-3.949]],
  'laundry approach':[hall,entry,[-3.884,-.543],[-3.884,-2.475],[-2.923,-2.758],
    [-2.912,-3.811],[-2.518,-4.619],[-1.674,-4.619]]
};
const {test,finish}=access(scene,flat);
for(const [name,stops] of Object.entries(routes)){
  test('Balcony to '+name,points(flat,[reserve,...stops]),{from:base,to:name==='lane'?flat.y:base,maxRise:.12});
}
finish();
