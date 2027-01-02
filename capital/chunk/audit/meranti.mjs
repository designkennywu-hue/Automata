// From capital/ run node chunk/audit/meranti.mjs. The wheeled machine
// travels empty. These checks do not simulate loading or customer activity.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
const scene=await load('future',8),{world:w,W}=scene;
const f=w.interiors.find(t=>t.type==='clinic'),home=w.interiors.find(t=>t.seedlingRoute);
assert(f&&home&&w.meranti);
assert(home.property.neighbours.some(n=>n.id===f.property.id));
assert.equal(w.properties.filter(p=>p.id===f.property.id).length,1);
for(const name of ['arrival kiosk','receiving bench','height gauge','return trolley','supply racks'])
  assert(f.property.fixtures.some(p=>p.role===name),'Missing '+name);
for(const [u,v,axis,width] of [[0,3.51,0,2.33],[-3.142,-1.25,0,1.35],[3.96,-1.25,0,1.32],[5.91,-4.233,1,1.73]]){
  for(let i=-10;i<=10;i++)for(const h of [.094,.78,1.65,2.05]){
    const d=i*width/20;
    const p=f.at(u+(axis?0:d),v+(axis?d:0)),y=f.y+h;
    assert(!W.solid(...p,y-.01,y+.01),'Door obstruction at '+[u,v,d,h]);
  }
}
const {test,finish}=access(scene,f,[home]),q=route=>points(f,route);
test('Consultation',points(f));
test('Screening',q(f.alternate));
test('Check-in kiosk',q([...f.route.slice(0,2),[-.43,2.873],[-1.176,2.267]]));
test('Family seating',q([...f.route.slice(0,4),[-2.799,.165],[-2.799,1.31]]),{maxRise:.07});
test('Stock intake',q(f.freightRoute));
test('Staff entrance',q([...f.freightRoute,[3.96,-1.26],[3.96,-.285]]));
test('Locker return',q([f.freightRoute[0],[8.307,-1.651],[7.15,-1.651]]));
test('Garden passage',q([[-7.789,7.71],[0,7.77],[8.797,7.725],[9.535,3.391],[9.535,-8.892]]));
test('Loading lane',q([[11.92,8.834],[11.92,-8.422]]));
const links=w.districtTours.filter(l=>l.target.startsWith('meranti'));
assert.equal(links.length,3);
for(const {track,name} of links)test(name,track.map(([x,z])=>[x,z]),{from:track[0][2],to:track.at(-1)[2]});
finish();
