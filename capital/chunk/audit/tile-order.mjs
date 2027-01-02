// node chunk/audit/draw-ranges.mjs --tiles
// Compare the actual GPU rows. A different order for complete static
// batches is fine. Mover offsets and crown variants must stay fixed.
import {createHash} from 'node:crypto';
const digest=data=>createHash('sha256').update(data).digest('hex');
export function fingerprint({world:w,VERT,INDEX}){
  const draws=w.draws.map(({first,count,...d})=>{
    const movable=d.mover||d.mesh==='leaf'||d.mesh==='pine'||!d.r||d.live!==undefined;
    const rows=w.data.subarray(first*12,(first+count)*12);
    return JSON.stringify([d,count,digest(rows),movable?first:null]);
  });
  return {
    vertices:digest(new Float32Array(VERT)),
    indices:digest(new Uint32Array(INDEX)),
    batches:digest(draws.sort().join('\n')),
    shots:digest(JSON.stringify([w.shots,w.shotsExtra])),
    sites:digest(JSON.stringify([w.properties,w.infrastructure,w.districtTours]))
  };
}
