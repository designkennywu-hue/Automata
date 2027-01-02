// A few placement passes break ties or distribute a fixed planting budget
// in construction order. Give them the original sequence, including later
// appended batches. The GPU sees only the compact order.
const construction=new WeakMap();
export function placementOrder(draws){
  const original=construction.get(draws);
  return original?original.concat(draws.slice(original.length)):draws;
}

// Place neighbouring static batches for the same mesh next to one another
// before allocating world.data. The renderer can coalesce adjacent visible
// spans. Never grow a culling box to encompass two different streets.
// Moving instances, wind variant offsets, terrain and crowd ranges stay put.
export function orderTiles(draws,parts,remember=false){
  if(remember)construction.set(draws,draws.slice());
  let first=0;
  const runs=new Map();
  function flush(end){
    if(end-first>1){
      for(let i=first;i<end;i++){
        const d=draws[i];
        let group=runs.get(d.mesh);
        if(!group)runs.set(d.mesh,group=[]);
        group.push({d,rows:parts[i]});
      }
      let n=draws[first].first,j=first;
      for(const group of runs.values()){
        if(group.length>3)group.sort(neighbours);
        for(const {d,rows} of group){
          d.first=n;
          draws[j]=d;parts[j++]=rows;
          n+=d.count;
        }
      }
      runs.clear();
    }
    first=end+1;
  }
  for(let i=0;i<draws.length;i++){
    const d=draws[i];
    if(!d.r||d.mover||d.mesh==='leaf'||d.mesh==='pine'||d.live!==undefined)flush(i);
  }
  flush(draws.length);
}
// Keep the same visibility band, then walk back and forth along rows.
// Fixed authored coast tiles are considerably smaller than tower blocks.
function neighbours(a,b){
  const p=a.d,q=b.d,z=Math.floor(p.z/96),w=Math.floor(q.z/96);
  return (p.near||0)-(q.near||0)||z-w||((z&1)?q.x-p.x:p.x-q.x);
}

