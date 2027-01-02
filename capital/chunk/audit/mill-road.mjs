// Old Town garden entrances. The independent workshop check goes beyond the landing.
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {access} from './walk-access.mjs';
for(const seed of process.argv.length>2?process.argv.slice(2).map(Number):[8]){
  const scene=await load('oldtown',seed),{world:w,W}=scene,homes=w.mill;
  console.log('Map',seed,homes.length,'gardens');
  assert.equal(homes.length,5);
  assert.equal(new Set(homes.map(h=>h.kind)).size,5);
  const identity=(x,z)=>[x,z];
  const {test,finish}=access(scene,{at:identity,local:identity,looks:[],keys:['millrow','milllane','milltools','millbeds',...homes.map(h=>h.key)]});
  for(const h of homes){
    const {at:F,t,n,setback:m,base}=h;
    const p=(u,v)=>F.map((x,i)=>x+u*t[i]+v*n[i]);
    const way=[p(0,-1.56),p(0,.88),p(0,m-.911)];
    const y=W.floor(...way[0],10+base+.38,.02);
    // For all five homes stop on the top landing with the body clear of the door.
    for(let i=0;i<=20;i++){
      const v=-.39+i*.045,H=W.floor(...p(0,v),y+.5,.02);
      assert(H>=y-.025 && H<=y+.52,h.kind+' lost paving between kerb and gate');
    }
    test(h.key,way,{from:y,to:10+base+.035});
  }
  finish();
}

