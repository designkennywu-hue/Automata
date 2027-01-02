// Run "node chunk/audit/camway.mjs" from capital. The lane is local to
// the bookseller. Approach existing shops via the door on their own plan.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
const scene=await load('city',8),{world:w,W}=scene;
const site=k=>w.interiors.find(f=>f.keys.includes(k));
const [f,bakery,tea,grain,flat,herbs]=['leafdoor','yuefang','teagate','grainfront','laneentry','bencao'].map(site);
assert(f&&bakery&&tea&&grain&&flat&&herbs);
assert.equal(f.looks.filter(t=>t.key.startsWith('camway')).length,28);
for(const [mesh,n] of [['inCamBed',1],['inCamRamp',1],['inCamTwenty',1],['camWater0',3],['camCable0',1]]){
  assert.equal(w.draws.filter(d=>d.mesh===mesh).reduce((a,d)=>a+d.count,0),n,mesh);
}
const sample=(u,v)=>W.floor(...f.at(u,v),f.y+.12,.02)-f.y;
let worst=0;
for(let i=-8;i<=8;i++){
  let y=sample(2.53+i*.10,-.03);
  for(let j=0;j<=27;j++){
    const h=sample(2.53+i*.10,j*.02);
    worst=Math.max(worst,Math.abs(y-h));
    assert(h>=-.072&&h<=.013,'Sill height '+[i,j,h]);
    y=h;
  }
}
assert(worst<.021,'Unexpected step on ramp '+worst);
console.log('17 ramp tracks, max sampled step',worst.toFixed(4),'m');
const {test,finish}=access(scene,f,[bakery,tea,grain,flat,herbs]);
const q=route=>points(f,route),book=points(f);
test('Both ends of the market',q([[-18.91,3.32],[18.527,3.32]]));
test('Behind the bookshop',q([[-10.45,-15.658],[4.68,-15.658],[6.95,-15.781]]));
test('Rear access to reading room',q([[-9.117,-15.662],[2.53,-15.662],[2.53,-7.59]]));
test('Stamp and gutter',q([[-1.066,3.21],[-1.066,1.313],[-1.066,.236]]));
test('Telecom cover to threshold',q([[4.482,3.32],[4.482,1.399],[2.53,1.399]]).concat(book.slice(1)));
// The door at 26 is closed. Keep a full turning space outside it, then
// test contact on the stone and gutter separately from the approach.
assert(Math.abs(sample(6.814,.468)-.004)<.001);
assert(Math.abs(sample(6.814,.773)+.032)<.001);
test('Apartment delivery approach',q([[11.08,3.541],[6.814,3.541],[6.814,1.302]]));
test('Bookshop to rice',book.slice().reverse().concat(points(grain)),{to:grain.y});
test('Bookshop to tea',book.slice().reverse().concat(q([[-1.37,4.16]]),points(tea)),{to:tea.y});
test('Pastry to printing',points(bakery).reverse().concat(book,q([[2.53,-12.632]])),{from:bakery.y});
test('Apartment to printing',points(flat).reverse().concat(q([[-16.34,3.32],[2.53,3.32]]),book.slice(1)),{from:flat.y});
test('Herbs to courier bays',points(herbs).reverse().concat(q([[14.353,3.31],[14.353,4.299]])),{from:herbs.y,to:f.y-.07});
finish();
