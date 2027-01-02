// node chunk/audit/naru.mjs
// Both bridge ramps, both floors and each customer / staff opening on
// the same seeded Monument world. Coordinates below in terminal metres.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';

const scene=await load('monument',8),{world:w,W}=scene,f=w.naru;
assert(f,'Missing Naru');
assert.equal(w.properties.filter(p=>p.id===f.property.id).length,1);
assert.equal(f.lights.length,48);

const {test,finish}=access(scene,f);
test('Passenger approach',points(f));
test('Boarding pontoon',points(f,[...f.route,[-6.44,-6.25]]));
test('Ticket office staff aisle',points(f,f.alternate));
test('Service landing',points(f,f.freightRoute));
const tea={to:f.y+f.upperFloor};
test('Tea room stair',points(f,f.upperRoute),tea);
const upper=f.upperRoute.slice(0,-1);
test('Tea pickup counter',points(f,[...upper,[4.695,2.6],[4.695,2.105]]),tea);
test('Wash station',points(f,[...upper,[2.943,2.6],[2.943,-2.24],[9.857,-2.24]]),tea);

test('Lift receiving',points(f,[[9,6.21],[9,2.594],[9.478,2.594]]));
test('Lift unloading',points(f,[...upper,[9.478,2.60]]),tea);
const links=w.districtTours.filter(q=>!q.airborne&&q.target.startsWith('nr'));
for(const l of links)test(l.name,l.track.map(([x,z])=>[x,z]),{from:l.track[0][2],to:l.track.at(-1)[2]});
finish();
assert.deepEqual(links.map(l=>l.target).sort(),['nrbank','nrread','nrreceive','nrview']);
let sampled=0,probes=0,failed=0;
function check(ok,reason){
  if(ok)return;
  if(++failed<=12)console.error(reason);
}
function section(name,x,z,X,Z,h,H,width,start,end){
  const dx=X-x,dz=Z-z,L=Math.hypot(dx,dz),n=Math.ceil(L/.045);
  start??=[dz/L,-dx/L];end??=start;
  let peak=0,error=0,bad;
  for(let i=-10;i<=10;i++){
    // Offset across the ramp normal, not along the bank. Probe beyond
    // both ends to include the inclined-to-flat bearing transitions.
    const off=width*i/10;
    let prev;
    for(let j=-6;j<=n+6;j++){
      // The landing deck abuts a diagonal truss cut. Follow that cut
      // at the join and fan out to the straight end at the door/shore.
      const t=Math.min(1,Math.max(0,j/n));
      const u=x+dx*j/n+off*(start[0]*(1-t)+end[0]*t);
      const v=z+dz*j/n+off*(start[1]*(1-t)+end[1]*t);
      const want=f.y+h+(H-h)*Math.min(1,Math.max(0,j/n));
      const floor=W.floor(...f.at(u,v),want,.19);
      const delta=Math.abs(want-floor);
      if(delta>error||!Number.isFinite(delta)){bad=[u,v,floor,want];error=delta;}
      if(prev!==undefined)peak=Math.max(peak,Math.abs(floor-prev));
      prev=floor;sampled++;
    }
  }
  console.log(name,'worst offset',error.toFixed(4),'m, peak step',peak.toFixed(4),'m');
  check(error<.045&&peak<.04,name+' bad floor near '+bad);
}
for(const [name,route] of [['West',f.west],['East',f.east]]){
  const [[u,v,h],[x,z,H],[X,Z,y],[a,b,k]]=route;
  const L=Math.hypot(X-x,Z-z),normal=[(Z-z)/L,(x-X)/L];
  section(name+' bank',u,v,x,z,h,H,1.05,[-1,0],normal);
  section(name+' gangway',x,z,X,Z,H,y,1.05);
  section(name+' raft',X,Z,a,b,y,k,1.05,normal,[-1,0]);
}
for(const [u,v] of [[0,4.921],[9,4.921],[-6.44,-4.921]])
  section('Sill at '+u,u,v-.72,u,v+.72,0,0,1.05);
section('Tea entrance',-12.62,2.605,-11.29,2.605,4.3,4.3,.84);

// Uniform path sampling can skip a sub-millimetre gap at a rotated
// riser. Touch the exact joins too, including both flat landing edges.
let joints=0;
for(const {x,y,z,dir,run,rise} of f.flights){
  for(let i=0;i<=14;i++)for(let j=-4;j<=4;j++)for(const drift of [-.005,0,.005]){
    const u=x+j*.21,v=z+dir*(run*i/14+drift);
    const bottom=f.y+y+rise*i/14,top=bottom+(i===14?0:rise/14);
    const floor=W.floor(...f.at(u,v),bottom,.19);
    check(floor>=bottom-.01 && floor<=top+.01,'Tread joint '+[u,v,floor,bottom]);
    joints++;
  }
}

function probe(solid,u,v,h){
  const got=Boolean(W.solid(...f.at(u,v),f.y+h-.012,f.y+h+.012));
  probes++;
  check(got===solid,(solid?'Missing barrier':'Blocked access')+' at '+[u,v,h]);
}
for(const h of [.594,1.18,1.64,2.16]){
  for(const u of [-10.73,-3.337,3.104,6.766,11.355])probe(true,u,4.916,h);
  for(const u of [-10.73,-.1,6.766])probe(true,u,-4.916,h);
  for(const d of [-.824,0,.824]){
    probe(false,d,4.921,h);probe(false,9+d,4.921,h);
    probe(false,-6.44+d,-4.921,h);probe(false,-11.938,2.605+d,h+4.3);
    probe(false,-6.44+d,-2.44,h);
  }
  probe(true,-11.938,-1.118,h+4.3);
  probe(true,0,-4.916,h+4.3);
}
for(const side of [-1,1])probe(true,-6.44+side*1.176,-2.44,.59);
for(const role of ['threshold','freight door','low ticket window','passenger information','river route diagram',
  'ticket printer service','west boarding reader','east boarding reader','river departure seats','tea stair',
  'tea pickup','tea preparation','tray return','rinse bowl','draining rack','tea lift loading','tea lift unloading','wrapped tea consignment','raised transfer ramp'])
  check(f.property.fixtures.some(p=>p.role===role),'Missing fixture '+role);
console.log({sampled,joints,probes,failed});
assert.equal(failed,0);
