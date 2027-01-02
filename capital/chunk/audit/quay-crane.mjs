// The distant crane must still hold the cargo. Intersect the two steel
// meshes with horizontal planes in each of the four lifting positions.
import {strict as assert} from 'node:assert';
import {life,SIMPLE} from '../../src/chunk/cove-life.js';
import {MESH,VERT,INDEX} from '../../src/meshes.js';

life();
const key='lfdockcranesteel';
assert(SIMPLE[key]>0);
for(const suffix of ['','~']){
  const triangles=role=>{
    const {first,count}=MESH['lfdockcrane'+role+suffix],out=[];
    for(let i=first;i<first+count;i+=3)
      out.push([0,1,2].map(k=>Array.from(VERT.slice(6*INDEX[i+k],6*INDEX[i+k]+3))));
    return out;
  };
  const steel=triangles('steel'),yellow=triangles('yellow');
  const roof=Math.max(...triangles('teal').flat().map(p=>p[1]));
  const support=steel.concat(yellow);
  const crosses=(face,y)=>face.some(p=>p[1]<=y)&&face.some(p=>p[1]>=y);
  let checked=0;
  for(const x of [-1,1])for(const z of [11.6,12.8]){
    const ropes=steel.filter(t=>t.every(p=>Math.abs(p[0]-x)<.36&&Math.abs(p[2]-z)<.32));
    for(let i=0;i<=75;i++){
      const y=8.56+.1*i;
      assert(ropes.some(t=>crosses(t,y)),`Missing cable ${suffix} at ${x}, ${y}, ${z}`);
      checked++;
    }
  }
  const frame=support.filter(t=>t.every(p=>Math.abs(p[0])<=1.51&&Math.abs(p[2]-12.2)<1.35));
  for(let i=0;i<=19;i++){
    const y=roof+i*.04;
    assert(frame.some(t=>crosses(t,y)),`Open gap below hoist at ${y}`);
    checked++;
  }
  console.log(suffix?'Distant crane':'Near crane',checked,'height checks passed');
}
