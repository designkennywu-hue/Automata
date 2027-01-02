// Run from capital with node chunk/audit/teahaus.mjs. Unloaded Prowl
// and an inspection camera cross the same curb, stock door and screens.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
const scene=await load('future',8),{world:w,W}=scene;
const f=w.interiors.find(t=>t.type==='teahaus'),coffee=w.interiors.find(t=>t.type==='kopitiam');
assert(f&&coffee&&w.teahaus);
assert.equal(w.properties.filter(p=>p.id===f.property.id).length,1);
for(const role of ['stock entry','free tea stand','gongfu pouring tray','wholesale tea caddies','pressed tea cakes',
  'hot water boiler','brass beam balance','hand wrapping board','inbound tea chest trolley','Kopi dispatch tickets']){
  assert(f.property.fixtures.some(p=>p.role===role),'Missing fixture '+role);
}
for(const [u,blocked] of [[-3.58,true],[-2.16,false],[-.62,true],[.61,true],[2.16,false],[3.61,true]]){
  for(const h of [1.13,1.612,1.96])assert.equal(!!W.solid(...f.at(u,3.435),f.y+h-.01,f.y+h+.01),blocked,'Glass at '+[u,h]);
}
// Reset between samples so a cached light selection cannot hide a
// switch to the pickup across the lane at the front of the hall.
const bankAt=(x,y,z)=>{
  let bank;
  w.lamps([1e5,1e5,1e5],()=>{});
  w.lamps([x,y,z],(offset,data)=>{if(offset+data.byteLength===w.lights.byteLength)bank=data});
  assert.equal(bank?.length,48);
  return bank;
};
let checks=0;
for(const [name,p] of Object.entries(w.shotsExtra))if(name.startsWith('bay')&&p.indoor){
  assert.deepEqual(bankAt(p.x,p.y,p.z),f.lights,name+' lost the merchant lights');checks++;
}
for(const [x,z] of [[-2.16,7.72],[2.16,7.72],[.4,8.61],[-2.16,6.14],[2.16,6.14]]){
  const [u,v]=f.at(x,z),bank=bankAt(u,f.y+1.65,v);
  assert.deepEqual(bank.slice(0,24),f.lights.slice(0,24));
  if(z<7)assert.deepEqual(bank,f.lights);
  else assert.deepEqual(bank.slice(36),coffee.lights.slice(36));
  checks++;
}
console.log(checks,'merchant and street lighting checks passed');
const floor=(u,v)=>W.floor(...f.at(u,v),f.y+.11,.19)-f.y;
let probes=0,maxStep=0;
for(const [name,u,v,width] of [['Shop',-2.16,3.46,1.91],['Goods',2.16,3.46,1.91],['Arch',0,-5.323,1.79]]){
  for(let i=-10;i<=10;i++){
    const a=u+i*width/20;
    let previous;
    for(let j=-8;j<=8;j++){
      const z=v+j*.045,h=floor(a,z),p=f.at(a,z);
      assert(Math.abs(h)<.045,name+' threshold off floor at '+[a,z,h]);
      if(previous!==undefined)maxStep=Math.max(maxStep,Math.abs(previous-h));
      previous=h;
      for(const y of [.094,.78,1.65,2.1]){
        assert(!W.solid(...p,f.y+h+y-.01,f.y+h+y+.01),name+' opening obstructed at '+[a,z,y]);
      }
      probes++;
    }
  }
}
assert(maxStep<.036,'Abrupt threshold step '+maxStep);
console.log('Thresholds',probes,'floor probes, four clearance heights each, max step',maxStep.toFixed(3),'m');


const {test,finish}=access(scene,f,[coffee]),q=route=>points(f,route);
const road=f.y+floor(...f.route[0]),walk=f.y-.013;
test('Front to tea service',points(f),{from:road});
test('Staff aisle',q(f.alternate),{from:road,maxRise:.1});
test('Stock through screen',q(f.freightRoute),{from:road});
test('Between the doors',q([...f.route,[-.245,-4.101],[1.309,-4.176],...f.freightRoute.slice(0,3).reverse()]),{from:road,to:road});
test('Tea balance',q([...f.freightRoute,[-2.18,-7.15]]),{from:road});
test('Wrapping bench',q([...f.freightRoute,[2.27,-7.15]]),{from:road});
test('Whole shopping row',q([[-17.287,6.81],[-14.2,6.81],[-10,6.28],[5.66,6.28],[6.43,6.846],[7.836,6.846],[11.781,6.136]]),{from:walk,to:walk});
const links=w.districtTours.filter(l=>l.target.startsWith('bay'));
assert.equal(links.length,3);
for(const l of links)test(l.name,l.track.map(([x,z])=>[x,z]),{from:l.track[0][2],to:l.track.at(-1)[2],maxRise:.1});
finish();
