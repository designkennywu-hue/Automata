// From capital run node chunk/audit/cloud-terraces.mjs
// Check the default collector, then refit shells using the same input parcels.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {terraces,terracePlan} from '../../src/chunk/cloud-terraces.js';
import {forecourt} from '../../src/chunk/cloud-forecourt.js';
import {frame} from '../../src/chunk/room-sites.js';

const {world:w}=await load('towers',8);
const {plots,spans,paths}=w.valley;
const group=plots.filter(p=>p.terrace),levels=group.map(p=>p.levels);
assert.equal(group.length,31);
assert.equal(paths.length,2);
assert.equal(w.riverCourt.address,334);
assert.equal(w.riverLaundry.address,342);
assert(!w.riverCourt.terrace&&!w.riverLaundry.terrace);
assert.deepEqual([Math.min(...levels),Math.max(...levels)],[7,23]);
for(const key of ['bankline','bankstep','banklane','bankseat','ribgarden','bronzeview']){
  const pose=w.shotsExtra[key];
  assert(pose&&Number.isFinite(pose.y),key);
}
let shells=0,approaches=0;
for(const p of group){
  const {x,z,a,width,depth,variant,entry,address,offset,street}=p;
  const check=terracePlan(spans,x,z,a,width,depth,variant);
  assert.deepEqual(check,p.terrace);
  const site=frame(x,10,z,a),lane=offset-street/2-depth/2;
  const fit=(u,y,v,b,h,d,m,c,near,turn,mesh)=>{
    assert([u,y,v,b,h,d,...c].every(Number.isFinite)&&b>0&&h>0&&d>0,m+' at '+address);
    if(mesh&&mesh!=='box')return;
    assert(Math.abs(u)+b/2<=width/2+.001,'side at '+address);
    assert(v-d/2>=-depth/2-.001&&v+d/2<=depth/2+lane+.001,'front at '+address);
    // A 1.4 m wide approach centred on the lift axis. Only the external
    // route to the door is testable. Upper flats are architectural shells.
    if(y+h>.16&&y<2.25&&v+d/2>entry[2]+.05&&Math.abs(u-entry[0])<b/2+.7)
      assert.fail('entry obstruction at '+address+' '+[u,y,v,b,h,d]);
  };
  const result=terraces((...args)=>{shells++;fit(...args);},width,depth,variant,address,check);
  assert.deepEqual(result,{entry,height:p.height});
  forecourt((...args)=>{approaches++;fit(...args);},width,depth,lane,variant,check);
  for(const s of [-1,1]){
    const [X,Z]=site.at(entry[0]+s*.7,offset-street/2-.92);
    assert(Math.abs(w.plan.ground.at(X,Z).y-10)<.05,'cross slope at '+address);
  }
}
for(const {at,u,stop,lengthM} of paths){
  assert(lengthM>10);
  for(let s=0;s<=lengthM;s+=.25){
    for(const side of [-1,0,1]){
      const [x,z]=at(u+side,s-stop);
      assert(Math.abs(w.plan.ground.at(x,z).y-10)<.044,'path foundation');
      for(const p of plots)assert(Math.abs(p.x-x)>p.width/2+.3||Math.abs(p.z-z)>p.depth/2+.3);
    }
  }
}
console.log({homes:group.length,shells,approaches,metres:paths.map(p=>p.lengthM)});
