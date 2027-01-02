// Rebuild the Suburbs default plan and walk both doors. A visibility
// bookmark alone cannot establish access to a counter or chilled store.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {points,access} from './walk-access.mjs';
const scene=await load('suburb'),{world:w,W}=scene;
const f=w.interiors.find(s=>s.type==='grocery');
assert(f.receiving&&f.volume,'The default grocery must retain the full building');
const {test,finish}=access(scene,f), {gate:v,level,start,x}=f.receiving;
const incoming=[[start,v],[x,v],[-10.46,v],[-6.445,v]];
const cold=[[-6.445,-2.245],[-6.445,-3.012]];
const shop=[[-4.209,v],[-2.38,v],[-2.38,-2.18]];
const dry=[[-10.88,v],[-10.88,1.653]];
test('Farm delivery to cold store',points(f,[...incoming,...cold]),{from:f.y+level,maxRise:.055});
test('Farm delivery to produce',points(f,[...incoming,...shop]),{from:f.y+level,maxRise:.055});
test('Milk cartons to counters',points(f,[...cold.slice().reverse(),incoming.at(-1),...dry]),{maxRise:.05});
test('Sales to cold store',points(f,[...shop.slice().reverse(),incoming.at(-1),...cold]),{maxRise:.05});
test('Customer door',points(f),{from:f.y-.087});
test('Bakery counter',points(f,[[0,2.34],[0,v],[10.64,v]]),{maxRise:.05});
let rise=0,count=0;
for(const off of [-1.21,-.58,0,.58,1.21]){
  let prev=level;
  for(let n=0;n<311;n++){
    const u=start-.14+n*.05;
    const [X,Z]=f.at(u,v+off),floor=W.floor(X,Z,f.y+prev,.084)-f.y;
    assert(Math.abs(floor-prev)<.046,'Approach grade discontinuity at '+[u,v+off,prev,floor]);
    assert(!W.solid(X,Z,f.y+floor+.051,f.y+floor+2.25),'Obstruction at '+[u,v+off]);
    rise=Math.max(rise,Math.abs(floor-prev));
    prev=floor;count++;
  }
}
console.log(count,'floor and headroom samples, largest 50 mm step',rise.toFixed(4));
finish();
// A conservative clearance probe. Sweep a 48 x 40 in pallet plus 50 mm
// margin on each edge, including the quarter turns from the receiving
// aisle. Static load geometry only. This is not a pallet jack simulator.
const fore=.6096+.05,side=.508+.05,height=1.55;
let poses=0,probes=0;
function footprint(u,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle);
  for(let i=-7;i<=7;i++)for(let j=-6;j<=6;j++){
    const a=i*fore/7,b=j*side/6;
    const U=u+c*a-s*b,V=z+s*a+c*b;
    const [X,Z]=f.at(U,V);
    const y=W.floor(X,Z,f.y+.33,.055);
    const slope=U>x-.215?0:level*Math.min(1,Math.max(0,(x-.215-U)/(x-.215-start)));
    assert(Math.abs(y-f.y-slope)<.036,'Pallet floor deviation at '+[U,V,y-f.y]);
    assert(!W.solid(X,Z,y+.025,y+height),'Pallet load obstructed at '+[U,V]);
    probes++;
  }
  poses++;
}
function run(a,b,turn=0){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.071);
  for(let j=0;j<=n;j++)footprint(...a.map((x,k)=>x+(b[k]-x)*j/n),turn);
}
function rotate(x,z,from=0){for(let i=1;i<30;i++)footprint(x,z,from-i*Math.PI/60);}
run([start,v],[-2.38,v]);
for(const [u,end] of [[-6.445,-3.012],[-2.38,-2.18]]){
  rotate(u,v);
  run([u,v],[u,end],-Math.PI/2);
}
// Approach behind the fruit island from the bakery side. The turning
// space is outside the ends of the display, not under the raised toe.
run([-2.38,v],[6.383,v]);
rotate(6.383,v);
run([6.383,v],[6.383,-2.68],-Math.PI/2);
// Test both backing into the aisle and continuing forward to the left.
rotate(6.383,-2.68);
rotate(6.383,-2.68,-Math.PI/2);
run([6.383,-2.68],[1.969,-2.68],-Math.PI);
console.log({poses,probes,height,pallet:[1.2192,1.016],border:.05});
// An operator at the inner face can get behind the intake rollers and
// reach the label printer. Check a walking-width sweep, not a cart turn.
function worker(a,b,r){
  const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.061);
  for(let j=0;j<=n;j++)for(let i=0;i<24;i++){
    const angle=i*Math.PI/12;
    const U=a[0]+(b[0]-a[0])*j/n+r*Math.sin(angle),V=a[1]+(b[1]-a[1])*j/n+r*Math.cos(angle);
    const [X,Z]=f.at(U,V);
    assert(!W.solid(X,Z,f.y+.021,f.y+1.94),'Staff aisle blocked near '+[U,V]);
  }
}
worker([-9.081,v],[-9.081,-2.951],.397);
worker([-9.081,-2.951],[-11.267,-2.951],.397);
worker([7.234,v],[7.234,-2.618],.44);
worker([7.234,-2.618],[12.16,-2.618],.44);
console.log('Staff access to label printer and ovens clear');
