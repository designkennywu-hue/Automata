// From capital/ run node chunk/audit/river-flat.mjs
// Test the same unladen body and continuous eye that approach from the bridge.
// Destinations are positions on the floor beside the fixtures. No arm, payload
// clearance, door motion or task completion is inferred from a successful trip.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
const scene=await load('towers'),w=scene.world;
const f=w.interiors.find(r=>r.keys.includes('riverdesk')),p=w.riverCourt;
assert(f&&p&&p.address===334&&p.levels===8);
assert.equal(f.flights.length,2);
assert(Math.abs(f.y-10-p.entry[1]-3.5)<1e-4);
assert.equal(f.volume.d*f.volume.w,88);
assert.equal(f.property.housing[1],'Rent');
const desk=w.districtTours.find(t=>t.target==='riverdesk');
const route=points(f);
for(const [i,[x,z]] of route.entries()){
  const [u,v,h]=desk.track.at(i-route.length);
  assert(Math.hypot(u-x,v-z,h-f.y)<.001,'Broken gallery connection');
}
for(const key of ['gallery334','fernroom','riverdesk','cane','cookspace','drying','hush','basin','letterboxes','switchback','draughts','rainwalk','sill334','verandah','rivercourt','dryingbays','courtside']){
  const s=w.shotsExtra[key];
  assert(s&&s.indoor&&(f.looks.some(l=>l.key===key)||f.keys.includes(key)),'Missing view '+key);
}
let active;
for(const key of ['letterboxes','riverdesk','draughts','drying','fernroom','basin','cookspace','hush','cane']){
  const {x,y,z}=w.shotsExtra[key];
  w.lamps([x,y,z],(offset,value)=>{
    if(offset===w.lights.byteLength-f.lights.byteLength)active=value;
  });
  assert(active?.length===48&&active.every(Number.isFinite),'Missing light bank at '+key);
  if(key==='letterboxes'||key==='draughts')assert.notDeepEqual(active,f.lights,key);
  else assert.deepEqual(active,f.lights,key);
}
const {test,finish}=access(scene,f);
// An early return path stepped onto the bedding and still reached its
// endpoint. Also bound the highest floor contact during the turnaround.
const limits={maxRise:.045};
test('Workstation',route,limits);
for(const [role,stops] of Object.entries(f.serviceRoutes)){
  const paths=points(f,stops);
  const fixture=f.property.fixtures.find(m=>m.role===role);
  assert(fixture&&Math.hypot(fixture.x-paths.at(-1)[0],fixture.z-paths.at(-1)[1])<1.85,role);
  test(role,paths,limits);
}
assert.equal(Object.keys(f.serviceRoutes).length,5);
finish();
