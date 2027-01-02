// The only game-side change being considered. Inject once after drawRanges.
// No registry, upload wrapper, new model state or per-frame test.
export function startParked(world,draws,parts,kinds){
  const vehicles=parts.filter(p=>kinds.includes(p.kind));
  const names=new Set(vehicles.map(p=>p.name));
  if(!names.size||names.size!==vehicles.length||new Set(vehicles.map(p=>p.kind)).size!==kinds.length)return 0;
  const rows=draws.filter(d=>names.has(d.mesh));
  const dot=new Float32Array([0,-900,0,0,.01,.01,.01,16,0,0,0,1]);
  if(rows.length!==names.size||new Set(rows.map(d=>d.first)).size!==rows.length)return 0;
  const original=new Set(world.draws);
  for(const d of rows){
    if(!names.delete(d.mesh)||!original.has(d)||d.count!==1||d.live!==undefined||d.back!==undefined||
       d.mover||d.room||d.r||!dot.every((v,i)=>v===world.data[12*d.first+i]))return 0;
  }
  for(const d of rows)d.live=d.back=0;
  return rows.length;
}
