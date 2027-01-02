// From capital, node chunk/audit/sori.mjs. Check continued support at
// the paving seams as well as the trip in both directions under power.
import {strict as assert} from 'node:assert';
import {access,points} from './walk-access.mjs';
import {load} from './load.mjs';
const scene=await load('monument',8),{world:w,W}=scene;
const site=k=>w.interiors.find(f=>f.keys.includes(k));
const f=site('sori'),optics=site('optics'),home=site('pondsteps'),bindery=site('folio');
assert(f&&optics&&home&&bindery&&w.sori);
assert(home.property.neighbours.some(p=>p.id===f.property.id));
for(const k of ['copy stand','reading desk','camera cabinet','plate camera','loan intake','staff door'])
  assert(f.property.fixtures.some(t=>t.role===k),k);
const {test,finish}=access(scene,f,[bindery,home,optics]);
const q=route=>points(f,route),main=points(f),cold=q(f.freightRoute);
const door=main.slice(0,3),cross=q([[.94,11.11]]),A=[-85.94,6803];
const start=10.174;
test('Front entrance and prints',main);
test('Reading room',q(f.books));
test('Tripod',door.concat(q([[-.891,.481],[-2.113,.266]])));
test('Cameras',door.concat(q([[-.041,.738],[-1.882,.541],[-4.17,1.584],[-7.133,1.501]])));
test('Screening bench',q(f.freightRoute));
test('Flat files',cold.slice(0,3).concat(q([[6.16,-2.286]])));
test('Gallery to lab',door.concat(q([[.94,-1.275],[3.557,-1.275],[4.671,-1.677],[5.013,-2.966]])));
test('Pond steps',cross.concat(main),{from:start});
test('Return ramp',q([[-9.107,11.2],[-9.107,6.269],[.94,6.269]]).concat(main.slice(1)),{from:start});
test('Folio to copy stand',points(bindery).reverse().concat([[-74.647,6780.8],[-72.54,6780.8]],cold),{from:bindery.y});
test('Folio to the transfer locker',points(bindery).reverse().concat([[-74.647,6780.8],[-69.12,6780.8]],q([[12.821,-6.061]])),{from:bindery.y,to:f.y-.664});
test('Pond Optics to exhibition',points(optics).reverse().concat([A,[-85.94,6780.8],[-86.25,6767.22]],main),{from:optics.y});
test('Songrim to reading room',points(home).reverse().concat([[-84.55,6823.4],[-86.33,6823.4],A,[-86.29,6767.22]],q(f.books)),{from:home.y});
let n=0,max=0,worst;
function trace(a,b){
  const m=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.002);
  let prev;
  for(let j=0;j<=m;j++){
    const p=a.map((v,k)=>v+(b[k]-v)*j/m),[x,z]=f.at(...p),h=W.floor(x,z,f.y+.149);
    if(j&&Math.abs(prev-h)>max){max=Math.abs(prev-h);worst=p;}
    prev=h;n++;
  }
}
for(const dx of [-.296,0,.296]){
  for(const [u,v,U,V] of [[-9.148+dx,9.14,-9.148+dx,10.65],[.94+dx,9.12,.94+dx,10.54],[12.785,-2.64+dx,14.51,-2.64+dx],[12.713,-6.06+dx,14.51,-6.06+dx]]){
    for(let j=0;j<=200;j++){
      const [x,z]=f.at(u+(U-u)*j/200,v+(V-v)*j/200),h=W.floor(x,z,start+.14);
      assert(Math.abs(h-start)<.034,'Kerb or gap at '+[x,z,h].join(', '));
    }
  }
  trace([.94+dx,10.787],[.94+dx,.69]);
  trace([14.52,-2.64+dx],[6,-2.64+dx]);
  trace([-9.148+dx,11.12],[-9.148+dx,6.268+dx]);
  trace([-9.148+dx,6.268+dx],[.94,6.268+dx]);
}
console.log(n,'support samples, largest change',max,'at',worst);
assert(max<=.18,'Uncovered joint in Sori approach');
finish();
