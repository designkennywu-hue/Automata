// From capital, node chunk/audit/lock-house.mjs
import {strict as assert} from 'node:assert';
import {truth} from './truth.mjs';
import {access,points} from './walk-access.mjs';
import {load} from './load.mjs';
const scene=await load('under',8),{world:w,W}=scene;
const site=k=>w.interiors.find(f=>f.keys.includes(k));
const home=site('lockflat'),watch=site('lockdoor');
assert(home&&watch&&home.property.housing);
assert(home.property.neighbours[0].id===watch.property.id);
const {test,finish}=access(scene,watch,[home]);
const a=points(home),b=points(watch),c=points(watch,watch.freightRoute);
const global=pts=>pts.map(([x,v])=>[x,5727.6+v]);
test('Pilot room',b);
test('Repair parts',c);
test('Canal rental',a);
test('Meal from the locker',global([[2.196,-5.4],[2.196,-6.451],[4.132,-6.451],[4.132,-2.332],[3.633,-1.723]]));
test('Flat desk',global([[4.132,-6.848],[4.132,-1.243],[2.527,-1.24],[2.528,1.458]]));
test('Wet room',a.slice(0,4).concat(global([[9.659,-1.157]])));
test('Breakfast to galley',global([[2.548,1.354],[2.549,-1.23],[6.194,-1.207],[6.194,-1.875]]));
test('Radio service',c.slice(0,2).concat(global([[-6.725,-.849],[-8.16,.418],[-8.16,1.232]])));
test('Public lookout',global([[0,-9.25],[0,2.97]]));
const links=w.districtTours.filter(t=>['lockmeal','lockview','lockwindow'].includes(t.target));
assert.equal(links.length,3);
for(const t of links)test(t.name,t.track.map(p=>p.slice(0,2)),{from:t.track[0][2]});
finish();

// Once the cave slopes up under the market, the gate must still be the
// first thing visible from the water. Test both leaves and both falls.
const t=truth(scene,[],true);
let joins=0,clear=0;
for(const s of [-1,1]){
  for(const dx of [2.11,7.39,11.62,23.4])for(const y of [3.5,6.43,9.33,14.72]){
    const hit=t.ray([s*dx,y+10,5731.8],[0,0,-1],12);
    assert(hit&&(dx<12?hit.b.name.startsWith('inLockLeaf'):
      hit.b.name==='box'&&Math.abs(5731.8-hit.t-5725.65)<.015),'Buried gate or spillway at '+s*dx+', '+y);
    clear++;
  }
  for(let i=0;i<30;i++)for(let j=0;j<120;j++){
    const x=s*(44.575+i*1.005),z=5720.14+j*.026,h=W.floor(x,z,34.056,.18);
    assert(Math.abs(h-34)<.022,'Unlevel terrace at '+x+', '+z);
    joins++;
  }
}
for(const k of ['lockpilot','lockview']){
  const {x,y,z}=w.shotsExtra[k];
  for(const dx of [-.03,0,.03]){
    assert(!t.ray([x,y,z],[dx,0,1],45),'Obstructed canal sightline at '+k);
    clear++;
  }
}
console.log(joins,'terrace height samples and',clear,'sightlines passed');
