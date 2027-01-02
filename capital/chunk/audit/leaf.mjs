// node chunk/audit/leaf.mjs from capital. Both a wheeled machine and the
// free camera must reach the counters and reverse on the default map.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
const scene=await load('city',8),{world:w,W}=scene;
const site=k=>w.interiors.find(f=>f.keys.includes(k));
const f=site('leafdoor'),bakery=site('yuefang'),studio=site('pilotflat');
assert(f&&bakery&&studio);
const {id}=f.property;
assert.equal(w.retail.filter(r=>r.interior===id&&r.use==='press').length,1);
assert.equal(w.properties.filter(r=>r.id===id).length,1);
assert(studio.property.neighbours.some(r=>r.id===id));
assert.deepEqual(f.property.fixtures.map(o=>o.role),['threshold','book returns','reading table','proof press','receiving']);
const solid=(x,z,y)=>W.solid(...f.at(x,z),f.y+y-.009,f.y+y+.009);
for(const v of [-.79,-5.264,-14.91]){
  for(let i=-8;i<=8;i++)for(const y of [.156,.911,1.65,2.061]){
    const u=2.53+i*.10;
    assert(!solid(u,v,y),'Door obstruction at '+[u,v,y]);
  }
  for(const u of [1.19,4.15])assert(solid(u,v,1.65)||v===-5.264,'Missing glazing or wall at '+[u,v]);
}
for(let i=-11;i<=11;i++){
  const p=f.at(2.53+.11*i,-15.676);
  assert(Math.abs(W.floor(...p,f.y+.08,.23)-f.y)<.173,'Discontinuity in service paving');
}
const {test,finish}=access(scene,f,[bakery,studio]),q=route=>points(f,route);
const front=points(f),freight=q(f.freightRoute),start=front.slice(0,3);
test('Readings',front);
test('Cash desk',start.concat(q([[2.53,-2.185],[-.752,-2.185]])));
test('Book cart',start.slice(0,2).concat(q([[2.771,-.262]])));
test('Proof press',q(f.alternate));
test('Paper delivery',freight);
test('Printing bench',freight.concat(q([[2.53,-13.194],[.207,-13.194]])));
test('Sidestreet approach',q([[-2.912,-15.676],[2.53,-15.676],...f.freightRoute.slice(1)]));
test('Through the block',front.concat(q([[2.53,-9.814]]),freight.slice().reverse()));
test('Type cases',front.concat(q([[2.53,-10.472],[-2.93,-10.472],[-2.93,-12.815]])));
const links=w.districtTours.filter(l=>l.origin.startsWith('leaf')||l.target.startsWith('leaf'));
assert.equal(links.length,3);
for(const {track,name} of links)test(name,track.map(([x,z])=>[x,z]),{from:track[0][2],to:track.at(-1)[2]});
finish();
