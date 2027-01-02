// Rebase only the browser's known parked-model insertion, never the whole scene.
// All 460 targets must still be the surveyed geometry at the calculated index.
export function rebasePassages(w,e){
 const {expected,targets}=e;
 const pool=w.draws.find(d=>d.mesh==='dronegrit');
 const parts=w.draws.filter(d=>d.mesh.startsWith('drone-')).sort((a,b)=>a.first-b.first);
 const n=parts.length;
 if(!pool||pool.first!==expected.pool+n||w.copies!==expected.copies+n||
    w.draws.length!==expected.draws+n||w.lights.length!==expected.lamps*12||
    parts.some((d,i)=>d.first!==expected.pool+i||d.count!==1||w.data[d.first*12+1]!==-900))
    throw Error('Unexpected City fleet layout '+JSON.stringify([w.copies,w.draws.length,pool?.first,n,w.lights.length]));
 const rebase=i=>i<expected.pool?i:i+n;
 const checks=new Map(targets.map(([i,m,r])=>[rebase(i),[m,r]]));
 if(checks.size!==e.remove.length+e.modify.length)throw Error('Bad passage manifest');
 const wanted=[...checks.keys()].sort((a,b)=>a-b);
 for(const d of w.draws){
   if(d.first>wanted.at(-1)||d.first+d.count<=wanted[0])continue;
   let lo=0,hi=wanted.length;
   while(lo<hi){
     const j=(lo+hi)>>1;
     if(wanted[j]<d.first)lo=j+1;else hi=j;
   }
   for(let j=lo;j<wanted.length&&wanted[j]<d.first+d.count;j++){
     const i=wanted[j],ref=checks.get(i);
     if(!ref||d.mesh!==ref[0]||!ref[1].every((x,k)=>Math.abs(x-w.data[i*12+k])<=.001))
       throw Error('Wrong passage part '+i+' '+d.mesh);
     checks.delete(i);
   }
 }
 if(checks.size)throw Error('Unmatched passage part '+checks.keys().next().value);
 return {...e,expected:{...expected,copies:w.copies,draws:w.draws.length},
   remove:e.remove.map(rebase),modify:e.modify.map(t=>({...t,i:rebase(t.i)})),
   newDraws:e.newDraws.map(d=>({...d,first:d.first+n}))};
}
