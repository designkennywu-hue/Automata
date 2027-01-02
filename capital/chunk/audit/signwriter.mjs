// From capital run node chunk/audit/signwriter.mjs. Compare the two
// signboards, the seated view and the connected physical routes on Under City 8.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {truth} from './truth.mjs';
import {roundTrip} from './civic-routes.mjs';
const scene=await load('under'),{world:w,W}=scene,move=scene.cameraCollision(W);
const f=w.interiors.find(t=>t.keys.includes('switchflat'));
const kitchen=w.interiors.find(t=>t.type==='noodles');
const fixture=(b,r)=>b.property.fixtures.find(t=>t.role===r);
const board=fixture(kitchen,'collection sign'),tray=fixture(kitchen,'cookware return');
assert(board&&tray&&fixture(f,'return sign proof')&&fixture(f,'delivery hatch'));
const views=Object.entries(w.shotsExtra).filter(([k])=>k.startsWith('ink')||k==='desk');
for(const [k,s] of views){
  const p=[s.x,s.y,s.z],q=move(p,p);
  const correction=Math.hypot(...p.map((v,i)=>v-q[i]));
  assert(correction<.025,k+' blocked '+correction);
}
const eye=w.shotsExtra.inkseat;
assert(eye.y-f.y<1.30&&eye.y-f.y>1.2);
// Raycast against actual drawn triangles including luminous lettering.
// The drone's 20 cm surface probe would stop short of the board.
const view=truth(scene,[],true);
let checks=0;
function visible({x,y,z},label,from=eye){
  const vec=[x-from.x,y-from.y,z-from.z],d=Math.hypot(...vec);
  const hit=view.ray([from.x,from.y,from.z],vec.map(t=>t/d),d+.25);
  if(label==='lettering'||label==='blade')assert(hit&&Math.abs(hit.t-d)<.056,'Missed the sign '+hit?.b?.name+' at '+(hit?.t-d));
  else assert(!hit||hit.t>d-.08,label+' blocked by '+hit?.b?.name+' at '+(hit?.t-d));
  checks++;
}
for(const x of [-1.559,-.76,0,.711,1.568])
  for(const y of [-.208,0,.287])visible({...board,x:board.x+x,y:board.y+y},'lettering');
visible({...tray,y:tray.y+.05},'transfer pad');
visible({x:30.78,z:5441.749,y:35.153},'pans');
for(const key of ['inktable','inkblade']){
  for(const h of [-.19,0,.203])visible({x:33.041,y:37.064+h,z:5438.224},'blade',w.shotsExtra[key]);
}
const panels=[],roofs=[];
for(const d of w.draws){
  if(!/^cxmarket[012]$|^inkReturnCopy$/.test(d.mesh))continue;
  for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
    if(d.mesh==='inkReturnCopy')panels.push(w.data[i+4]);
    else roofs.push([w.data[i],w.data[i+2]]);
  }
}
assert.deepEqual(panels.sort((a,b)=>a-b),[.125,1]);
let closest=Infinity;
for(const [i,[x,z]] of roofs.entries()){
  for(const [a,b] of roofs.slice(0,i))closest=Math.min(closest,Math.hypot(a-x,b-z));
}
assert(roofs.length>=10&&closest>3.26);
console.log({bookmarks:views.length,checks,tables:roofs.length,closest});
const jobs=w.districtTours.filter(t=>t.target==='inkdrop'||t.origin==='inkdrop');
const incoming=jobs.find(t=>t.origin==='windowdesk');
assert(incoming);
assert.deepEqual(jobs.filter(t=>t.origin==='inkdrop').map(t=>t.target).sort(),['handles','lockmeal']);
assert.equal(jobs.length,3);
for(const t of jobs)if(t!==incoming)assert.deepEqual(incoming.track.at(-1),t.track[0]);
for(const link of jobs){
  const trip=roundTrip(scene,f,link.track.map(([x,z])=>f.local(x,z)),link.track[0][2]);
  assert(Math.abs(trip.turnHeight-link.track.at(-1)[2])<.18,link.name);
  console.log(link.name,(link.metres*2).toFixed(2),'metres round trip',trip.offset.toFixed(3),'offset');
}
