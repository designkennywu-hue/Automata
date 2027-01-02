// From capital run node chunk/audit/rescue.mjs. Test the drawn surface
// against the collision floor, including off-axis tracks over the joints.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
const scene=await load('wall',8),{world:w,W}=scene;
const f=w.interiors.find(t=>t.type==='rescue');
assert(f&&w.rescueStation&&w.crewYard);
assert.equal(w.properties.filter(p=>p.id===f.property.id).length,1);
const fixture=role=>f.property.fixtures.find(p=>p.role===role);
for(const role of ['recovery door','return passage','apron crossing','service crossing','inspection bench',
  'receiving terminal','rescue cradle','padded towing eye','courier access bay','empty motor pad','removed courier motor',
  'rescue kit lockers','changing bench','suit drying rack','radio check-in','rear window seat','overshoe drainage']){
  assert(fixture(role),'Missing fixture '+role);
}
const hook=fixture('lifting hook'),eye=fixture('crane lifting eye');
assert(Math.hypot(eye.x-hook.x,eye.z-hook.z,eye.y-hook.y)<.01);
const solid=(x,v,y)=>!!W.solid(...f.at(x,v),f.y+y-.01,f.y+y+.01);
for(const [u,z,blocked] of [[3.638,3.46,true],[5.25,3.46,false],[7.609,3.46,true],
  [-2.851,3.46,false],[-9.694,-4.618,true],[1.58,-3.7,false],[9.69,-3.105,true],[5.25,-8.294,true]]){
  for(const y of [1.51,1.742,1.96])assert.equal(solid(u,z,y),blocked,'Glass at '+[u,z,y]);
}
let checks=0;
for(const [name,p] of Object.entries(w.shotsExtra))if(name.startsWith('rsc')&&(p.indoor||['rscplate','rscapron','rscdoor','rscgoods'].includes(name))){
  let bank;
  w.lamps([1e5,1e5,1e5],()=>{});
  w.lamps([p.x,p.y,p.z],(offset,data)=>{if(offset+data.byteLength===w.lights.byteLength)bank=data});
  assert.deepEqual(bank,f.lights,name+' lost the local lamps');checks++;
}
console.log(checks,'indoor and approach lighting checks passed');
const floor=(u,v)=>W.floor(...f.at(u,v),f.y+.11,.19)-f.y;
let probes=0,maxStep=0;
for(const [name,x,v,r,span,side] of [['Kit door',5.25,5.46,.994,2.199],['Recovery',-2.851,5.46,1.273,2.199],
  ['Transfer',1.58,-3.7,1.096,.718,true],['Apron crossing',-5.22,13.01,1.651,1.247],['West crossing',16.767,9.38,1.662,1.21,true]]){
  for(let i=-10;i<=10;i++){
    let previous;
    for(let j=-30;j<=30;j++){
      const u=x+(side?j*span/30:i*r/10),z=v+(side?i*r/10:j*span/30),h=floor(u,z);
      const expected=v>8?-.18:-.17568*Math.max(0,Math.min(1,(z-3.662)/3.6));
      assert(Math.abs(h-expected)<(v>8?.086:.026),name+' floor at '+[u,z,h,expected]);
      if(previous!==undefined)maxStep=Math.max(maxStep,Math.abs(previous-h));
      previous=h;
      for(const y of [.094,.78,1.65,2.1])assert(!solid(u,z,h+y),name+' obstruction at '+[u,z,h+y]);
      probes++;
    }
  }
}
assert(maxStep<.03,'Abrupt step '+maxStep);
console.log(probes,'support probes, 4 clearance heights each. Max step including deck joints',maxStep.toFixed(3),'m');
const {test,finish}=access(scene,f),q=route=>points(f,route);
const road=f.y+floor(...f.route[0]);
test('Drying room',points(f),{from:road,maxRise:.206});
test('Changing room to inspection',q(f.alternate),{from:road,maxRise:.206});
test('Freight intake',q(f.freightRoute),{from:road,maxRise:.206});
test('Between the doors',q([...f.route,[1.58,-3.7],...f.freightRoute.slice(0,4).reverse()]),{from:road,to:road,maxRise:.206});
test('Cradle approach',q([[-6.63,8.452],[-6.63,3.46],[-6.63,2.862]]),{from:road,maxRise:.206});
test('Return behind courier',q([[-2.851,1.14],[-2.851,-4.943],[-7.156,-5.448]]),{maxRise:.067});
const links=w.districtTours.filter(l=>l.target.startsWith('rsc'));
assert.equal(links.length,3);
for(const l of links)test(l.name,l.track.map(([x,z])=>[x,z]),{from:l.track[0][2],to:l.track.at(-1)[2],maxRise:.21});
finish();
