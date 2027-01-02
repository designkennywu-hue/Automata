// node chunk/audit/folio-visibility.mjs square /tmp/folio size=448x252 range=180
// Use the unculled triangle result to check the eye-only occluders and
// count which parts of the actual delivery lane are apparent at the desk.
import {strict as assert} from 'node:assert';
import {world as w,views,instance,render,MESH,VERT,INDEX} from './geometry.mjs';
import {drawRanges,markRanges} from '../../src/draw-ranges.js';
const c=w.interiors.find(f=>f.keys.includes('linden')),f=w.folioHome;
const ranges=drawRanges(w,MESH,VERT,INDEX,true).filter(d=>d.hiddenFrom);
assert(ranges.length);
const toWorld=(s,x,z,y,dir,pitch)=>{
  const [X,Z]=s.at(x,z);
  return {x:X,y:s.y+y,z:Z,yaw:dir+s.a*180/Math.PI,pitch,dist:0,fov:75};
};
const samples={...views};
for(const [i,[u,v,h,y,p]] of [[-7.6,-5,5.45,-24,-11],[8.89,1.21,8.6,15,5],
  [5.34,-11.231,9.01,-1,-5],[-4.311,-10.351,7.992,-49,9],[5,-9.5,3,26,3],
  [0,-14.433,15,9,87],[-1,-9.34,4.6,2,-23],[7.3,5,1.5,3,-4]].entries())
  samples['court'+i]=toWorld(c,u,v,h,y,p);
let checked=0,held=0,eyes=0;
for(const [key,cam] of Object.entries(samples)){
  const a=cam.yaw*Math.PI/180,t=cam.pitch*Math.PI/180;
  const ex=cam.x+Math.sin(a)*Math.cos(t)*cam.dist,ey=cam.y+Math.sin(t)*cam.dist,
    ez=cam.z+Math.cos(a)*Math.cos(t)*cam.dist;
  if(Math.hypot(ex-c.x,ey-c.y,ez-c.z)>73)continue;
  markRanges(ranges,ex,ey,ez,Math.max(.6,.36/Math.tan(cam.fov*Math.PI/360)));
  render(cam);eyes++;
  const ids=new Set(instance);
  for(const d of ranges){
    if(d.eyeHidden)held++;
    for(let j=d.first;j<d.first+d.count;j++)if(ids.has(j)){
      assert(!d.eyeHidden,key+' lost '+d.mesh+' '+j);checked++;
    }
  }
  if(key!=='folios'&&key!=='sightline')continue;
  for(const label of ['proof receiver','wall reader']){
    const target=f.property.fixtures.find(t=>t.role===label);
    let pixels=0;
    const group=new Set();
    for(const id of ids)if(id>=0){
      const [x,y,z]=w.data.subarray(12*id,12*id+3);
      if(Math.hypot(target.x-x,target.z-z)<.105&&Math.abs(y-target.y)<.245)group.add(id);
    }
    for(const id of instance)if(group.has(id))pixels++;
    if(key==='sightline'||label==='proof receiver')assert(pixels>0,key+' cannot see '+label);
    console.log(key,label,pixels,'pixels');
  }
}
assert(eyes>=20&&checked&&held);
console.log(eyes,'views,',checked,'visible object checks,',held,'occluded group samples');
