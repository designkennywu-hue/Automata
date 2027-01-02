// From capital/ run node chunk/audit/market-block.mjs
// The surveyed City seed 8 block. No jumps between bookmarks. All travel
// outside the home is machine access or an independent camera sweep.
import { strict as assert } from 'node:assert';
import { load } from './load.mjs';
import { roundTrip } from './civic-routes.mjs';

const scene=await load('city',8),{world:w,W}=scene,move=scene.cameraCollision(W);
const home=w.interiors.find(f=>f.property.id==='city-home-1820-68837');
const grocery=w.interiors.find(f=>f.property.id==='city-grocery-2123-68812');
const press=w.retail.find(q=>q.id==='bay-1763-68673');
assert(home && grocery && press?.use==='press','Market block changed. Re-survey the three leases.');
const tailor=w.interiors.find(f=>f.type==='tailor');
assert(tailor?.upperRoute && w.threadLane?.shop===tailor.property.id,'Thread Lane upper dwelling missing');
const toLane=(f,q)=>home.local(...f.at(...q));
const door=home.route[1],shop=grocery.route.slice(1).map(q=>toLane(grocery,q));
const {x,z}=home.property.fixtures.find(s=>s.role==='delivery hatch');
const [hx,hv]=home.local(x,z),[px,pv]=home.local(press.x,press.z);
const lane=6.43,arcade=-13.12,corner=-26.47;
const toHatch=[[hx,lane],[hx,hv+1.126]];
const distance=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
const fixed=x=>x.toFixed(3);
let failures=0;

function test(label,route,rise=0){
  try{
    const {offset,rise:climb,turnHeight}=roundTrip(scene,home,route);
    assert(Math.abs(climb-rise)<.25,'Unexpected Prowl rise '+fixed(climb));
    assert(Math.abs(turnHeight-home.y-rise)<.25,'Prowl reached the wrong floor');
    // The eye follows the live floor, including landings in both directions.
    const points=route.map(q=>home.at(...q));
    const [a,b]=points[0];
    let y=W.floor(a,b,home.y+.15),eye=[a,y+1.65,b],step=0,shift=0,length=0,peak=y;
    for(const direction of [1,-1]){
      for(let i=1;i<points.length;i++){
        const from=points[i-1],to=points[i],d=distance(from,to),n=Math.ceil(d/.08);
        if(direction===1)length+=d;
        for(let j=1;j<=n;j++){
          const [u,v]=from.map((c,k)=>c+(to[k]-c)*j/n);
          const h=W.floor(u,v,y,.265),q=[u,h+1.65,v];
          eye=move(eye,q);
          step=Math.max(step,Math.abs(h-y));shift=Math.max(shift,distance(eye,q));
          peak=Math.max(peak,h);y=h;
          assert(step<=.245 && shift<=.06,'Eye blocked at '+home.local(u,v).map(fixed).join(', ')+
            ' step '+fixed(step)+' shift '+fixed(shift));
        }
      }
      if(direction===1)assert(Math.abs(y-home.y-rise)<.25,'Eye reached the wrong floor');
      points.reverse();
    }
    assert(Math.abs(peak-home.y-rise)<.25 && Math.abs(y-home.y)<.25,'Eye missed landing or return');
    console.log(label,'plan length',fixed(length),'m, max step',fixed(step),'m, eye shift',fixed(shift),
      'm, Prowl rise',fixed(climb),'m, returned within',fixed(offset),'m');
  }catch(e){failures++;console.error(label,e.message);}
}

// Start in the business, take the public arcade around the end of the block
// and stop outside the private receiver. No route cuts the rear demising wall.
test('Press to hatch',[[px,pv+2.1],[px,pv],[px,arcade],[corner,arcade],[corner,lane],...toHatch]);
test('Grocer to hatch',[...shop.slice().reverse(),[shop[0][0],lane],...toHatch]);
test('Studio to grocer',[...home.route.slice(1).reverse(),[door[0],lane],[shop[0][0],lane],...shop]);
const shopPath=tailor.route.slice(1).map(q=>toLane(tailor,q));
const stairs=tailor.upperRoute.map(q=>toLane(tailor,q));
// A continuous partition stops a shortcut through the shop. Both doors need
// an actual opening in the same alignment as the delivery and stair paths.
for(let v=-4.25;v<3.49;v+=.25){
  const [x,z]=tailor.at(3.46,v);
  assert(W.solid(x,z,tailor.y+.82,tailor.y+1.55),'Missing stair partition at v='+fixed(v));
}
for(const entrance of [tailor.property,tailor.property.above]){
  const [x,z]=entrance.door??[entrance.x,entrance.z];
  assert(!W.solid(x,z,tailor.y+.12,tailor.y+1.9),'Blocked entrance '+entrance.title);
}
const desk=tailor.property.fixtures.find(q=>q.role==='upper apartment workstation');
assert(distance(home.local(desk.x,desk.z),stairs.at(-1))<1.55,'Stop too far from the upper desk');
test('Lane to alterations',[[door[0],lane],[shopPath[0][0],lane],...shopPath]);
test('Lane to upper desk',[[shop[0][0],lane],...stairs],tailor.upperFloor);

// Follow the same two stair flights to the top landing. Continue into the
// rooms without a restart. The laundry stop is outside the appliance recess.
const turn=tailor.upperRoute.findIndex(([u,v,h])=>h===tailor.upperFloor && u>3.56 && v>2);
assert(turn>0,'Top landing missing');
const landing=stairs.slice(0,turn+1), vestibule=[[1.954,2.574],[1.954,.506]];
function branch(label,points){
  test(label,[...landing,...points.map(q=>toLane(tailor,q))],tailor.upperFloor);
}
branch('Balcony',[[1.79,2.58],[-1.7,2.57]]);
branch('Galley',[...vestibule,[2.381,.491],[2.381,-1.873]]);
branch('Bath',[vestibule[0],[2.391,.49],[2.439,-1.762],[2.092,-2.652],[2.092,-3.949]]);
branch('Bedroom and laundry',[...vestibule,[-3.884,-.543],[-3.884,-2.475],
  [-2.923,-2.758],[-2.912,-3.811],[-2.518,-4.619],[-1.674,-4.619]]);
process.exitCode=failures?1:0;
