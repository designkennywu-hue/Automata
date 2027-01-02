import {pilotPlan,clearPlan} from "../../src/chunk/pilot-plan.js";
import {strict as assert} from "node:assert";
const radii=[.45,.46,.48,.5], missed=radii.map(()=>0);
let count=0;
for (const width of [4.32,4.4,4.52,4.62,4.72])
  for (const depth of [3.92,4,4.12,4.22,4.32,4.42])
    for (const mirrored of [false,true]){
      const plan=pilotPlan(width,depth,3.4,mirrored);
      radii.forEach((radius,i)=>{
        const {overlap,unreachable}=clearPlan(plan,radius);
        assert.equal(overlap,0);
        if(unreachable.length)missed[i]++;
      });
      for (const height of [3.25,3.4,3.65]){
        const room=pilotPlan(width,depth,height,mirrored);
        for(const {x,z,width:w,depth:d,height:h} of room.fixed)
          assert(x-w/2>=-1e-6&&x+w/2<=width+1e-6&&z-d/2>=-1e-6&&z+d/2<=depth+1e-6&&h<=height);
        for(const {center,width:w} of room.openings.filter(p=>p.center))
          assert(center-w/2>=0&&center+w/2<=width);
        count++;
      }
    }
assert.deepEqual(missed.slice(0,3),[0,0,0]);
console.log({count,diameters:radii.map(r=>2*r),missed});

