// node chunk/audit/square-screen.mjs
// Test actual ministry stone and parade envelopes against explicit ray
// intersections. This never tests a group by just its centre.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
const {world:w,MESH,VERT,INDEX}=await load('square',8);
const D=w.data;
assert.equal(typeof w.crowdOccluded,'function');
const sides=new Set();
for(const d of w.draws)if(d.mesh==='box'&&!d.r&&!d.near&&!d.mover&&d.live===undefined)
  for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
    if(Math.abs(D[i])!==392||D[i+1]!==0||D[i+2]!==152||D[i+3]!==0||D[i+4]!==12||
      D[i+5]!==58||D[i+6]!==652||D[i+7]!==1)continue;
    sides.add(Math.sign(D[i]));
  }
assert.equal(sides.size,2);
const m=MESH.box;
for(const s of sides){
  const corners=new Set();
  for(let i=m.first;i<m.first+m.count;i++){
    const j=INDEX[i]*6;
    if(VERT[j]===s*.5)corners.add([VERT[j+1],VERT[j+2]].join(','));
  }
  for(const h of [0,1])for(const z of [-.5,.5])assert(corners.has([h,z].join(',')));
}
for(const c of w.chunks){
  const b=c.shadowBox;
  for(let i=c.first*12;i<(c.first+c.count)*12;i+=12){
    assert(D[i+5]>=0&&D[i+1]>=b.bottom&&D[i+1]+4<=b.y+b.ry+1e-6);
  }
}
let queries=0,hidden=0,probes=0,eyes=0;
function check(x,y,z){
  eyes++;
  let n=0;
  for(const c of w.chunks){
    queries++;
    if(!w.crowdOccluded(c,x,y,z))continue;
    const b=c.shadowBox;
    assert(Math.abs(x)>=399);
    for(let j=0;j<8;j++){
      const X=b.x+(j&1?b.rx:-b.rx),Y=j&2?b.y+b.ry:b.bottom,Z=b.z+(j&4?b.rz:-b.rz);
      const t=(Math.sign(x)*392-x)/(X-x),h=y+(Y-y)*t,v=z+(Z-z)*t;
      assert(t>0&&t<1&&h>0&&h<58&&v> -174&&v<478,'uncovered corner '+[x,y,z,X,Y,Z,t,h,v]);
      probes++;
    }
    n++;hidden++;
  }
  return n;
}
for(const key of ['fwglider','fwreceive','fwwalk','exhibition','pstface','museum']){
  const {x,y,z}=w.shotsExtra[key];
  const n=check(x,y,z);
  assert(n>w.chunks.length*.4,key);
  console.log(key,n,'of',w.chunks.length,'groups hidden before view test');
}
for(const [,,,path] of w.highStreet){
  for(let i=1;i<path.length;i++){
    const [x,z,y]=path[i-1],[X,Z,Y]=path[i];
    const steps=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/2));
    for(let j=0;j<=steps;j++){
      const t=j/steps;
      check(x+(X-x)*t,1.65+y+(Y-y)*t,z+(Z-z)*t);
    }
  }
}
for(const s of sides)for(const x of [0,391,398.8,399,435,488,672])
  for(const y of [-1,.04,1.7,26,58.2,90,700])
    for(const z of [-550,-174,-126,235,478,728]){
      const n=check(x*s,y,z);
      if(x<399||y===700)assert.equal(n,0,[x,y,z].join(','));
      if(y<=.04)assert(n<w.chunks.length, 'ground must remain visible');
    }
assert(hidden>0&&queries>hidden);
console.log({eyes,queries,hidden,probes});
