// From capital run node chunk/audit/terraces-edge.mjs [8].
// Only the route and sightlines are tested, without simulating a delivery.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points,distance} from './walk-access.mjs';

const scene=await load('oldtown',Number(process.argv[2]??8)),{world:w}=scene;
const inn=w.interiors.find(f=>f.type==='inn'),bake=w.interiors.find(f=>f.keys[0]==='doce');
assert(bake&&inn&&w.doce,'Missing upper terrace business');
assert(inn.property.neighbours.some(p=>p.id===bake.property.id),'Bakery omitted from address comparison');
const {test,finish}=access(scene,bake,[inn]);
const pastry=points(bake),house=points(inn);
const pass=[[-76.23,6617.41],[-76.23,6611.55]];
const innReturn=[[-76.23,6610.79],[-74.15,6610.79],[-70.4,6610.83]];
const front=[...house.reverse(),[-76.23,6618.565],pass[0],...pastry];
test('Inn breakfast room to bakery oven',front,{from:inn.y});
test('Upper terrace to tart counter',[[-48.76,6619.08],[-76.23,6619.08],pass[0],...pastry],{from:19.03});
test('Bake room to side hatch',[...pastry.slice().reverse(),...pass]);
test('Side hatch to inn pantry',[pass[1],...innReturn],{from:19.03,to:inn.y});
const pad=w.infrastructure.find(q=>q.id==='oldtown-1-locker');
assert(pad,'Expected pottery locker');
// Keep to the clear side of the lower steps, then turn east on the
// landing. The inside corner of the old line is obstructed on seed 47.
const hill=[[pad.x,pad.z],[-77.42,6648.69],[-76.69,6648.22],[-76.69,6646.66],
  [-76.32,6643.48],[-76.32,6641.22],[-77.15,6640.65],[-77.15,6632.8],[-77.15,6629.48],
  [-72.26,6629.48],[-70.68,6628.19],[-52.03,6628.19],[-51.34,6630.85],
  [-50.38,6631.22],[-48.75,6631.16],[-45.15,6626.57],[-48.76,6621.75],[-48.76,6619.08]];
test('Pottery locker to bake room',[...hill,[-76.23,6619.08],pass[0],...pastry],{pad});
test('Preserved west service alley',[...hill,[-76.23,6619.08],...innReturn],{pad});
const edge=bake.property.fixtures.find(q=>q.role==='inn handover');
assert(edge&&distance(pass[1],[edge.x,edge.z])<1.2,'Incorrect handover bay');
finish();
