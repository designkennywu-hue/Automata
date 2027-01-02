// From capital run node chunk/audit/central-post.mjs on the default map.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access,points} from './walk-access.mjs';
const scene=await load('square',8),{world:w,W}=scene,f=w.centralPost;
assert(f&&w.museum);
assert.equal(w.properties.filter(p=>p.id===f.property.id).length,1);
for(const key of ['private boxes','threshold','freight door','writing slope','letter collection','postal balance',
  'letter pigeonholes','parcel handover','letter-case','hand-stamp','postal-sack','parcel-cart','dispatch-parcel'])
  assert(f.property.fixtures.some(p=>p.role===key),key);
const {test,finish}=access(scene,f);
test('Through the public hall',points(f));
test('Transfer from public hall',points(f,f.alternate));
test('Parcels entrance',points(f,f.freightRoute),{from:.13});
test('Private box wall',points(f,[[0,7.96],[0,2.646],[-2.34,1.672],[-7.917,1.672],[-7.917,3.398]]));
test('Writing table',points(f,[[0,7.96],[0,3.384],[-4.468,3.384],[-4.468,4.126]]));
test('Cart and bags',points(f,[...f.freightRoute.slice(0,-1),[6.457,-3.374],[.838,-3.374]]),{from:.13});
const links=w.districtTours.filter(l=>l.target.startsWith('pst'));
assert.equal(links.length,2);
for(const l of links)test(l.name,l.track.map(([x,z])=>[x,z]),{from:l.track[0][2]});
test('Museum crossing to waiting shelter',points(f,[[-50,21.07],[-50,12],[-38,12],[-38,9.03]]),{from:.026,to:.13});
test('Shelter to registry',points(f,[[-38,9.03],[-38,12],[-24,12],[-24,-28.69],[-24,-30.51]]),{from:.13,to:.13});
finish();

// Measure the ramp across its usable width, including both lateral edges.
// A centre-line trip alone misses abrupt changes at the ends of the kerbs.
let samples=0,step=0;
for(const [name,u,v,width,run,base] of [
  ['Public',0,8.448,1.049,1.65,-.1],['Parcels',7.8,8.448,1.049,1.65,-.1],
  ['East kerb',-50,490.4-471.542,1.96,1.15,-.204]
]){
  for(let i=-10;i<=10;i++){
    let previous;
    for(let j=-30;j<=30;j++){
      const x=u+i*width/10,z=v+j*run/30;
      const h=W.floor(...f.at(x,z),f.y+.11,.19)-f.y;
      const goal=base===-.1?base*Math.max(0,Math.min(1,(z-7.456)/1.984)):
        -.1-.104*Math.max(0,Math.min(1,(z-v+.4965)/.993));
      assert(Math.abs(h-goal)<.037,name+' surface '+[x,z,h,goal]);
      if(previous!==undefined)step=Math.max(step,Math.abs(h-previous));
      previous=h;
      samples++;
    }
  }
}
assert(step<=.03,'unexpected threshold '+step);
const cart=f.property.fixtures.find(p=>p.role==='parcel-cart');
const [,postZ]=f.at(3.59,-.396);
assert(cart.z-postZ-.242-.43>.55,'cart crowds central column');
assert(f.property.fixtures.some(p=>p.role==='dispatch-board'));
const solid=(u,v,h)=>!!W.solid(...f.at(u,v),f.y+h-.01,f.y+h+.01);
for(const h of [.74,1.44,1.9]){
  for(const x of [-7.8,-3.9,3.9])assert(solid(x,7.132,h),'missing glass at '+[x,h]);
  for(const x of [0,7.8])assert(!solid(x,7.132,h),'blocked door at '+[x,h]);
}
console.log(samples,'ramp samples, peak step',step.toFixed(4),'m, 15 entrance checks');
