// Lazy lookup keeps the per-lot scene index compact when far from a block.
export function parcel(map,i,y){
  const [start,n,service,streetMask,residents,age,...neighbours]=map.records[i];
  const ring=Array.from({length:n},(_,k)=>[map.rings[start+2*k]/10,map.rings[start+2*k+1]/10]);
  const [id,block,store]=map.lotPlan.slice(i*3,i*3+3);
  return {id,block,store,ring,service,streetMask,residents,age,neighbours,
    front:[ring[0],ring[1]],use:map.lots[i*9+6],district:map.lots[i*9+7],part:map.blocks[block][3],y};
}
