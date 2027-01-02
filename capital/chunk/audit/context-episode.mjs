// Replay the diagnostic drop on the unmodified B14 joined shop page.
// The two asphalt crossings stayed in the T-042 results and the controller stays frozen.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
process.env.ROOT='/tmp/astra-b14/shops/after/capital';
const {load}=await import('./load.mjs'),{truth}=await import('./truth.mjs'),{crossing}=await import('./solid-starts.mjs');
const w=await load('city',8),{solid,B,prowl}=w,V=truth(w);
const initial=134875118;
let state=initial;
const rnd=n=>(state=state*16807%2147483647)/2147483647*n;
const yaw=rnd(6.28),p=[-530.3816163695213,10.95,5976.224779640957];
assert.equal(yaw,3.657957925059813);
const c=prowl.createProwl([...p],[0,0,0],yaw),control={f:1,r:0,look:rnd(6.28),sport:false};
let was=[...p];
const hits=[],samples=[];
for(let k=0;k<960;k++){
 if(k%120===0){control.f=rnd(1)<.8?1:-1;control.look=rnd(6.28);control.sport=rnd(1)<.5;}
 prowl.prowl(c,control,B,1/120);
 if(!c.climb){
  const g=solid.block(B,was,c.p,c.v);if(g){c.p=g.p;c.v=g.v;}
 }
 const h=!c.climb&&crossing(V,was,c.p);
 if(h)hits.push({tick:k,mesh:h.b.name,point:h.p});
 if(k<50)samples.push({tick:k,at:[...c.p],floor:c.floor,ground:c.ground});
 was=[...c.p];
}
console.log(hits);
writeFileSync('/tmp/astra-b15/b14-episode.json',JSON.stringify({initial,yaw,p,hits,samples},null,2)+'\n');
