// Overlay loaded once in a detached City-8 source copy, after the
// nearest-room allocator. Existing room, dusk and drone offsets stay put.
export function installPassages(w,e){
 const seed=w.seed??new URLSearchParams(globalThis.location?.search||'').get('seed')??8;
 if(+seed!==8||w.passageTrial)return;
 const {expected,remove,modify,newDraws,append,lamps}=e;
 if(w.copies!==expected.copies||w.draws.length!==expected.draws||w.lights.length!==expected.lamps*12)throw Error('Unexpected City snapshot');
 const data=new Float32Array(w.data.length+append.length);
 data.set(w.data);data.set(append,w.data.length);
 for(const {i,row} of modify)data.set(row,i*12);
 // Omit only the pre-surveyed records, leaving every other index intact.
 const cut=new Set(remove),draws=[];
 for(const d of w.draws){
  let first=d.first;
  for(let i=first;i<d.first+d.count;i++){
   if(!cut.has(i))continue;
   if(first<i)draws.push({...d,first,count:i-first});
   first=i+1;cut.delete(i);
  }
  if(first===d.first)draws.push(d);
  else if(first<d.first+d.count)draws.push({...d,first,count:d.first+d.count-first});
 }
 if(cut.size)throw Error('Missing passage parts');
 w.data=data;w.copies=data.length/12;
 w.draws=draws.concat(newDraws);
 const lights=new Float32Array(w.lights.length+lamps.length);
 lights.set(w.lights);lights.set(lamps,w.lights.length);w.lights=lights;
 w.passageTrial={start:expected.copies,firstLamp:expected.lamps};
}
