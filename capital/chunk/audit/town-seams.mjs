// From capital/ run node chunk/audit/town-seams.mjs [7 8 21 ...].
// Probe the actual world collision geometry, not just the planning heights.
// Each position is chosen by the survey, so the audit cannot route around
// an exposed portion of the lowered terrain or snap a probe to a building.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';

const seeds=process.argv.length>2 ? process.argv.slice(2).map(Number) : [7,8,21,44,2,94];
const offsets=[-.004,-.0001,0,.0001,.004,.024,.049,.052,.08];
const observed=[
  [56.563,6796.541,38.44],
  [37.563,6935.976,33.30],
  [74.2647,6710.7353,41.77],
  [-68,6850.57,40.42]
];

async function audit(seed) {
  assert(Number.isSafeInteger(seed),'Expected a Town seed');
  const {world,W}=await load('town',seed);
  if(seed===7)for(const [x,z,expected] of observed){
    const actual=W.floor(x,z,expected,.3);
    console.log('Witness',x,z,actual.toFixed(4));
    assert(Math.abs(actual-expected)<.06,'Exposed hillside at '+[x,z]);
  }
  let count=0,failed=0,edges=0,worst=0,location;
  for(const c of world.P)for(let k=0;k<c.lot.length;k++){
    const a=c.lot[k],b=c.lot[(k+1)%c.lot.length],dx=b[0]-a[0],dz=b[1]-a[1];
    const length=Math.hypot(dx,dz);
    if(length<1e-6)continue;
    edges++;
    const m=Math.ceil(length/1.7),t=Array.from({length:m},(_,i)=>(i+.5)/m);
    // The yard tiler uses a 9 m grid. Straddle every intersection as
    // well as probing away from tile borders along the full street.
    for(const axis of [0,1]){
      const lo=Math.min(a[axis],b[axis]),hi=Math.max(a[axis],b[axis]);
      for(let g=Math.ceil(lo/9)*9;g<hi;g+=9){
        const u=(g-a[axis])/(b[axis]-a[axis]);
        for(const along of [-.023,.002,.025]){
          const s=u+along/length;
          if(s>0&&s<1)t.push(s);
        }
      }
    }
    for(const u of t)for(const normal of offsets){
      const x=a[0]+u*dx-dz/length*normal,z=a[1]+u*dz+dx/length*normal;
      const grade=c.h(x,z)+.166,actual=W.floor(x,z,grade,.25),drop=grade-actual;
      count++;
      assert(Number.isFinite(drop),'Invalid height at '+[x,z]);
      if(drop>.245)failed++;
      if(drop>worst){worst=drop;location={lot:c.k,edge:k,x,z,actual,grade};}
    }
  }
  console.log('Town',seed,edges,'edges,',count,'samples,',failed,'drops, maximum',worst.toFixed(4),'m');
  assert(count>0&&failed===0,'Unexpected gap '+JSON.stringify(location));
  return count;
}

let total=0;
for(const seed of seeds)total+=await audit(seed);
console.log('Passed',total,'lot-edge samples in',seeds.length,'seeds');
