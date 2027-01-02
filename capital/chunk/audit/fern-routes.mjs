// Canopy Fern House. Ground approach only, independent of arm and task rules.
// Run node chunk/audit/fern-routes.mjs [seed] from capital.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';

const scene=await load('future',Number(process.argv[2]??8));
const {world:w,W,MESH,cameraCollision}=scene,move=cameraCollision(W);
const f=w.interiors.find(s=>s.type==='garden');
assert(f?.extra>=3.72,'No connected irrigation room');
const charger=w.infrastructure.find(p=>p.role==='charge'&&f.property.services.includes(p.id));
assert(charger&&charger.machines.includes('prowl'),'Missing charger');
const [u,v]=f.local(charger.x,charger.z);
const enter=[[u,v],[f.route[0][0],v],...f.route.slice(0,2)];
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const routes=[
  ['controls and reservoir',[[0,2.36],[0,-2.3],[0,-4.129],[0,-6.956]]],
  ['upper mist nozzles',[[0,2.48],[-.788,2.02],[-.788,.312]]],
  ['collection',[[.928,2.614]]],
  ['pressure manifold',[[0,2.448],[0,-1.143],[-1.999,-1.143]]],
  ['potting bench',[[0,2.448],[0,-1.358],[2.899,-1.358]]],
];
let worst=0;
for(const [label,steps] of routes){
  const path=[...enter,...steps];
  const {offset,turnHeight}=roundTrip(scene,f,path,charger.y);
  assert(Math.abs(turnHeight-f.y)<.064,'Unexpected floor in '+label);
  assert(offset+scene.prowl.PROWL.radius<charger.radius,'Missed charge disc');
  const itinerary=path.concat(path.slice(0,-1).reverse());
  let eye,length=0;
  for(const [i,target] of itinerary.entries()){
    const start=itinerary[i-1]||target;
    const run=distance(start,target),n=Math.max(1,Math.ceil(run/.065));
    if(i<path.length)length+=run;
    for(let j=1;j<=n;j++){
      const [x,z]=f.at(...target.map((t,k)=>start[k]+(t-start[k])*j/n));
      const next=[x,W.floor(x,z,f.y+.082,.179)+1.65,z];
      eye=move(eye??next,next);
      worst=Math.max(worst,distance(eye,next));
    }
  }
  console.log(label,(2*length).toFixed(2),'m return trip, final error',offset.toFixed(3));
}
assert(worst<.061,'Eye correction reaches '+worst);
for(const key of [...f.keys,...f.looks.map(l=>l.key)]){
  const {x,y,z}=w.shotsExtra[key],p=[x,y,z];
  assert(distance(move(p,p),p)<.025,'Blocked camera '+key);
}
for(const role of ['mist boom','cuttings','irrigation return','plant collection',
  'irrigation manifold','pot wash','potting tray','filter cups','irrigation reservoir','soil and stock']){
  assert(f.property.fixtures.some(p=>p.role===role),'Missing '+role);
}
const draws=w.draws.filter(d=>d.tenant&&d.x===f.x&&d.z===f.z);
console.log('Max eye correction',worst.toFixed(3),'m across',routes.length,'trips');
console.log(draws.length,'room batches,',draws.reduce((n,d)=>n+d.count,0),'instances,',
  draws.reduce((n,d)=>n+d.count*MESH[d.mesh].count/3,0),'triangles');
