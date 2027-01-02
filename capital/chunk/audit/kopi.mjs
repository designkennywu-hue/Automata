// From capital/ run node chunk/audit/kopi.mjs. Seed 8, unloaded Prowl
// and a 1.65 m camera. These are path checks, not food handling tests.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points,distance} from './walk-access.mjs';

const scene=await load('future',8),{world:w,W}=scene;
const f=w.interiors.find(t=>t.type==='kopitiam'),clinic=w.interiors.find(t=>t.type==='clinic');
assert(f&&clinic&&w.kopiHouse&&w.meranti,'Expected Kopi House and the clinic across the lane');
assert.equal(w.properties.filter(p=>p.id===f.property.id).length,1);
for(const role of ['kopi station','toast display','toast and eggs','saucer return','stock entry',
  'wash sinks','drying rack','prep bench','tray return','collection window']){
  assert(f.property.fixtures.some(p=>p.role===role),'Missing fixture '+role);
}

// Fixed glass on both ends, clear opening over the central pass.
for(const [x,closed] of [[-3.84,true],[-2.96,false],[-2.36,false],[-1.72,false],[-.934,true]])
  for(const h of [1.15,1.44,1.81])
    assert.equal(!!W.solid(...f.at(x,-9.611),f.y+h-.01,f.y+h+.01),closed,'Hatch at '+[x,h]);

// Leaving the kitchen swaps just the first light in the same four slots.
// The interior selection must also recover on the trip back inside.
const [lx,lz]=f.at(-2.476,-11.283);
for(const key of ['kopiroom','kopihatch','kopiorders','kopiwash','kopistaff']){
  const {x,y,z}=w.shotsExtra[key],street=key==='kopihatch'||key==='kopiorders';
  let bank;
  w.lamps([1e5,1e5,1e5],()=>{});
  w.lamps([x,y,z],(offset,data)=>{
    if(offset+data.byteLength===w.lights.byteLength)bank=data;
  });
  assert(bank&&bank.length===48,key+' four lamps');
  assert.deepEqual(bank.slice(12),f.lights.slice(12));
  if(street)assert(Math.hypot(bank[0]-lx,bank[2]-lz)<.001,key+' pickup lamp');
  else assert.deepEqual(bank,f.lights);
}
console.log('15 hatch probes and 5 local light selections passed');

// Probe each threshold on both sides of the jamb. A narrow central
// route could miss a pier, a shutter or a step across half the opening.
const floor=(u,v)=>W.floor(...f.at(u,v),f.y+.11,.19)-f.y;
let probes=0,maxStep=0;
// The steel jamb guards define the narrowest goods entrance, from
// x=2.3575 to x=3.8335. Sample 8 mm inside both finished edges.
for(const [name,u,v,width] of [['Shop',0,3.50,2.06],['Goods',3.0955,-9.51,1.46]]){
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

// Measure the two sloped approaches at the edges and centre of the
// carriageway. A flat road with the paint still present must also fail.
let rampStep=0;
for(const v of [6.178,7.926,9.653])for(const sign of [-1,1]){
  const top=floor(sign*1.24,v),base=floor(sign*2.51,v);
  assert(top-base>.043&&top-base<.07,'Missing raised table at '+[v,sign]);
  let prior=top;
  for(let j=1;j<=32;j++){
    const x=sign*(1.24+j*.04),height=floor(x,v);
    rampStep=Math.max(rampStep,Math.abs(height-prior));
    prior=height;
  }
}
assert(rampStep<.017,'Discontinuous road ramp '+rampStep);
console.log('Road ramps, six profiles, max 40 mm sample step',rampStep.toFixed(3),'m');

const {test,finish}=access(scene,f,[clinic]),q=route=>points(f,route);
const road=f.y+floor(...f.freightRoute[0]);
assert(Math.abs(road-f.y)<.11,'Stock lane outside the grade of the shop');
assert(distance(f.alternate.at(-2),f.freightRoute.at(-1))<.01,'Public and delivery routes must meet at receiving');
test('Breakfast counter',points(f));
test('Kitchen pass',q(f.alternate));
test('Stock receipt',q(f.freightRoute),{from:road});
test('Through the block',q([...f.alternate.slice(0,-1),...f.freightRoute.slice(0,-1).reverse()]),{to:road});
test('Tray return',q([...f.alternate.slice(0,4),[3.096,-5.821]]));
test('Cup racks',q([...f.freightRoute,[-1.554,-6.362],[-1.554,-7.238]]),{from:road});
test('Delivery to prep bench',q([...f.freightRoute,[-4.209,-6.362],[-4.209,-7.238]]),{from:road});
test('Tray return to wash sinks',q([[3.096,-5.821],[3.096,-6.57],[.345,-6.57],[.345,-7.25]]),{maxRise:.036});
test('Service aisle past drying rack',q([[.345,-7.25],[-4.209,-7.25]]),{maxRise:.036});
test('Display aisle',q([...f.route.slice(0,3),[0,-2.485],[-4.013,-2.485]]));
test('Left window tables',q([...f.route.slice(0,3),[-1.54,1.74]]));
test('Booth aisle',q([...f.route.slice(0,3),[2.277,1.74],[2.277,-1.539]]));
// Stop in the lane facing the pickup plinth. Prowl cannot step onto
// the old raised shutter base and no reach or handoff is implied.
test('Street pickup approach',q([[3.096,-13.624],[-3.084,-13.624],[-3.084,-11.85]]),{from:road,to:road});
for(const [label,v] of [['Near',6.178],['Far',9.653]]){
  test(label+' road ramps',q([[-4.25,v],[4.25,v]]),{from:f.y+floor(-4.25,v),to:f.y+floor(4.25,v),maxRise:.089});
}
const links=w.districtTours.filter(t=>t.target.startsWith('kopi'));
assert.deepEqual(links.map(t=>t.target).sort(),['kopireceive','kopiseating','kopitill']);
for(const {track,name,target} of links){
  const path=track.map(([x,z])=>[x,z]);
  test(name,path,{from:track[0][2],to:track.at(-1)[2]});
  if(target==='kopiseating'){
    // Start inside the kitchen. Cross both thresholds and end at the
    // clinic's screening station using the same physical body throughout.
    const kitchen=q(f.alternate).reverse(),join=path.findIndex(p=>distance(p,kitchen.at(-1))<.01);
    assert(join>0,'Clinic route missed the raised crossing');
    test('Kitchen to screening',[
      ...kitchen,...path.slice(0,join).reverse(),...points(clinic,clinic.alternate.slice(2))
    ],{to:clinic.y});
  }
}
finish();
