// From capital/ run node chunk/audit/crew-approaches.mjs [seed]
// Continuous Prowl and eye trips to the mess and back. Measure access
// to the dining aisle and urn, without simulating a meal or a refill.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,distance,points} from './walk-access.mjs';

const scene=await load('wall',Number(process.argv[2]??8));
const {world:w,W}=scene;
const ops=w.interiors.find(f=>f.type==='ops');
const watch=w.interiors.find(f=>f.keys.includes('watchhouse'));
const mess=w.interiors.find(f=>f.keys.includes('messdoor'));
assert(ops&&watch&&mess,'Expected Operations, Watch House and the canteen');
for(const key of ['shiftmeal','teaurn'])assert(mess.keys.includes(key),'Missing '+key);
const {test,finish}=access(scene,mess,[ops,watch]);
const pad=role=>w.infrastructure.find(q=>q.role===role&&ops.property.services.includes(q.id));
const charge=pad('charge'),locker=pad('locker');
assert(charge&&locker,'Expected both Operations pads');

// Query below the raised finished floor. A floating canteen shell would
// otherwise give a false positive even if the apron underneath was missing.
const nx=Math.ceil((367.98-359.85)/.05),nz=Math.ceil((6289.4-6276.45)/.05);
for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
  const x=359.85+(367.98-359.85)*i/nx,z=6276.45+(6289.4-6276.45)*j/nz;
  const y=W.floor(x,z,330,.07);
  assert(y>=329.87,'Missing deck below mess at '+[x,y,z].join(', '));
}
console.log('Deck samples',(nx+1)*(nz+1));

// World routes follow the wear plates. The direct westward line from
// the dispatch threshold crosses an open joint. Both approaches here
// skirt the marked charge circle and meet the same street entrance.
const dispatch=points(ops).reverse();
const venue=points(mess,[[0,7.86],[0,3.48],[0,1.06],[0,-1.678],
  [0,-3.377],[.107,-4.757],[.107,-5.437]]);
assert(distance(venue[0],[364,6273])<.06,'Changed canteen frontage');
const apron=[[372.3,6266.04],[372.3,6273.55],[364,6273.55]];
const direct=[[380,6271.49],[373.35,6271.49],[371.6,6273.65],[364,6273.65]];
const fromPad=[[charge.x,charge.z],[364,charge.z]];
const fromLocker=[[locker.x,locker.z],[locker.x,6266.04]];
const cross=[[399.52,6271.75],[399.52,6270.15],[388,6270.15],[388,6266.04]];
// Go around the cabinet behind the charge mark to reach the independent
// hatch from the outside. No detour through the occupied dining area.
const delivery=[[charge.x,charge.z],[charge.x,6273.55],[371.6,6273.55],
  [371.6,6289.54],[364,6289.54]];
// Remain on the continuous apron, approaching the parked tractor from
// the cab side. The camera bookmark is not used as a destination.
const tractor=[[403.9,6266.04],[403.9,6263.77]];
assert(w.shotsExtra.groundcart&&W.solid(403.95,6261.93,330.15,330.55),
  'Expected parked tug chassis alongside the crew stop');
const upper=points(watch,watch.upperRoute).reverse();
const out=[...dispatch,[380,6266.04],...apron,...venue];
function fixture(role,stop,limit){
  const item=mess.property.fixtures.find(q=>q.role===role);
  assert(item&&distance(stop,[item.x,item.z])<limit,'Check position of '+role);
  return item;
}
fixture('tea urn',venue.at(-1),1.65);
fixture('breakfast service',venue[3],1.75);
const hatch=fixture('rear service hatch',delivery.at(-1),1.45);
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
  const x=hatch.x+i*.11,z=hatch.z+j*.11;
  assert(!W.solid(x,z,hatch.y+.09,hatch.y+.71),'Blocked service opening at '+x+', '+z);
}
test('Dispatch via apron to urn',out,{from:ops.y});
test('Dispatch via the short walk to dining',[...dispatch,...direct,...venue.slice(1,4)],{from:ops.y});
test('Charge to urn',[...fromPad,...venue],{pad:charge});
test('Locker via apron to dining',[...fromLocker,...apron,...venue.slice(0,4)],{pad:locker});
test('Watch desk via crossing to urn',[...upper,...cross,...apron,...venue],
  {from:watch.y+watch.upperFloor});
test('Charge around cabinet to rear hatch',delivery,{pad:charge,to:329.959});
test('Watch desk to parked tug',[...upper,...cross,...tractor],
  {from:watch.y+watch.upperFloor,to:330});
test('Mess urn to parked tug',[...venue.slice().reverse(),...apron.slice().reverse(),
  cross.at(-1),...tractor],{to:330});

// Inspect both sides of the path. A narrow void can escape a single
// centreline check, especially where the deck changes elevation.
let probes=0;
function survey(path,avoidPad=true){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
    const d=Math.hypot(dx,dz),n=Math.ceil(d/.065);
    assert(n>0,'Duplicate survey waypoint');
    for(let j=0;j<=n;j++)for(const offset of [-.46,0,.46]){
      const X=x+dx*j/n-dz*offset/d,Z=z+dz*j/n+dx*offset/d;
      const y=W.floor(X,Z,330.16,.08),loc=[X,y,Z].map(v=>v.toFixed(3)).join(', ');
      assert(y>=329.87,'Apron gap at '+loc);
      assert(!W.solid(X,Z,y+.15,y+1.86),'Walk obstruction at '+loc);
      if(avoidPad)assert(Math.hypot(X-charge.x,Z-charge.z)>charge.radius,
        'Walking path cuts through charge pad at '+loc);
      probes++;
    }
  }
}
survey([dispatch.at(-1),[380,6266.04],...apron,...venue.slice(0,3)]);
survey([dispatch.at(-1),...direct,venue[1]]);
survey([...fromPad,venue[0]],false);
survey([...fromLocker,apron[0]]);
survey([...cross,apron[0]]);
survey(delivery,false);
survey([cross.at(-1),...tractor]);
console.log('Access strip samples',probes);
finish();
