// From capital/ run node chunk/audit/watch-routes.mjs [seed]
// Independent approaches to the relay room, upper flat and gallery.
// The hatch test measures physical clearance only, without a parcel transfer.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';

const scene=await load('wall',Number(process.argv[2]??8)),{world:w,W}=scene;
const ops=w.interiors.find(f=>f.type==='ops');
const bay=w.interiors.find(f=>f.keys.includes('baydoor'));
const home=w.interiors.find(f=>f.keys.includes('watchhouse'));
assert(ops && bay && home,'Expected Operations, H5 and Watch House');
assert.equal(home.flights.length,2);
assert.equal(home.upperFloor,3.4);
const {test,finish}=access(scene,home);
for(const [level,roles] of [[0,['weather log','relay module','equipment locker']],
  [home.upperFloor,['berth','counter sink','washbasin','operator desk']]]){
  for(const role of roles){
    const fixture=home.property.fixtures.find(f=>f.role===role);
    assert(fixture,'Missing '+role);
    const y=fixture.y-home.y-level;
    assert(y>0 && y<2.4,'Wrong floor for '+role);
  }
}

// Join the marked crossing beyond the apron trench. The shortcut from
// the dispatch desk would pass straight through the equipment outside Ops.
const crossing=[[388,6266.04],[388,6270.15],[399.52,6270.15],[399.52,6271.75]];
const hall=[...points(ops).reverse(),[380,6266.04],...crossing];
const apron=[...points(bay).reverse(),[365.85,6132.16],[365.85,6163.29],
  [372.3,6170.92],[372.3,6266.04],...crossing];
// A concrete joint can run parallel to the machine, missing both the
// centre of the track and a sampled footfall. Check collision support
// under each wheel line and the centre even where paint spans the void.
let samples=0,low=Infinity,high=-Infinity;
function support(path){
  for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],dx=path[j][0]-x,dz=path[j][1]-z;
    const d=Math.hypot(dx,dz),n=Math.ceil(d/.072);
    if(!n)continue;
    for(let i=0;i<=n;i++)for(const off of [-.36,0,.36]){
      const X=x+dx*i/n-dz*off/d,Z=z+dz*i/n+dx*off/d;
      const y=W.floor(X,Z,330.18,.08);
      assert(y>=329.78&&y<=330.25,'Apron support at '+[X,y,Z].map(v=>v.toFixed(3)).join(', '));
      samples++;low=Math.min(low,y);high=Math.max(high,y);
    }
  }
}
support(apron.slice(bay.route.length,bay.route.length+5));
const ground=points(home),flat=points(home,home.upperRoute),to=home.y+home.upperFloor;
test('Dispatch to equipment locker',[...hall,...ground],{from:ops.y});
test('Dispatch to flat',[...hall,...flat],{from:ops.y,to});
test('H5 to equipment locker',[...apron,...ground],{from:bay.y});
for(const role of ['locker','charge']){
  const pad=w.infrastructure.find(p=>p.role===role && ops.property.services.includes(p.id));
  assert(pad,'Missing Operations '+role);
  const start=[[pad.x,pad.z],[pad.x,6266.04],...crossing];
  support(start.slice(0,3));
  if(role==='charge')support([start[0],[ops.x,pad.z]]);
  test(role+' to equipment locker',[...start,...ground],{pad});
  test(role+' to desk',[...start,...flat],{pad,to});
}
console.log('Apron support',samples,'samples from',low.toFixed(3),'to',high.toFixed(3),'m');

// Survey both flights to the open gallery independently of the flat tour.
const lookout=[[0,7.406],[0,3.31],[0,2.274],[3.525,2.274],[3.525,1.377],
  [3.525,-1.377],[3.525,-2.274],[1.975,-2.274],[1.975,-1.377],
  [1.975,1.377],[1.975,2.274],[2.929,2.274],[2.929,4.172]];
test('Dispatch to observation gallery',[...hall,...points(home,lookout)],{from:ops.y,to});
test('Dispatch to relay',[...hall,...ground.slice(0,3),...points(home,[[-.581,-.398],[-2.51,-.398]])],{from:ops.y});
for(const [label,tail] of [
  ['galley',[[-1.322,.231],[-2.66,.231]]],
  ['washbasin',[[-.342,.162],[-.342,-1.906]]],
  ['berth',[[-1.193,.212],[-2.608,.111],[-2.608,-.989]]]
])test('Dispatch to '+label,[...hall,...flat,...points(home,tail)],{from:ops.y,to});

// Approach the separate receiving ledge from the apron outside the bollards.
const hatch=home.property.fixtures.find(item=>item.role==='parcel hatch');
assert(hatch,'Missing parcel hatch');
const [u,v]=home.local(hatch.x,hatch.z);
test('H5 to receiving ledge',[...apron,...points(home,[[u,9.22],[u,v+1.12]])],
  {from:bay.y,to:330});
for(let x=-.24;x<=.241;x+=.12)for(let z=3;z<=3.95;z+=.08){
  const [X,Z]=home.at(u+x,z);
  assert(!W.solid(X,Z,hatch.y+.12,hatch.y+.45),'Blocked hatch at '+[X,Z].join(', '));
}
finish();
