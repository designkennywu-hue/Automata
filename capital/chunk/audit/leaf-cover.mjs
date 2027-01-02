// node chunk/audit/leaf-cover.mjs city /tmp/leaf-cover size=320x180 range=170
// Look for a single visible surface incorrectly rejected by the new
// room test. The reference render ignores all eye culling and prop LOD.
import {strict as assert} from 'node:assert';
import {instance,render,views,world,MESH,VERT,INDEX} from './geometry.mjs';
import {drawRanges} from '../../src/draw-ranges.js';
const f=world.interiors.find(q=>q.keys.includes('leafdoor'));
assert(f);
const rows=drawRanges(world,MESH,VERT,INDEX,true).filter(d=>d.hiddenFrom);
assert(rows.length);
const samples=Object.entries(views).filter(([k])=>/^(camway|leaf|yuefang|yuerow|fullcorner|yuan|bencaoscooters)/.test(k));
for(const u of [-12,-6.2,-4.1,-2,2.53,5.9,9,15])for(const [v,y] of [[4.202,1.65],[4.56,8.3],[-15.687,1.65]]){
  const [x,z]=f.at(u,v);
  samples.push([u+' / '+v+' / '+y,{x,y:f.y+y,z,dist:0,fov:76,
    yaw:(Math.atan2(u,v+7.45)+f.a)*180/Math.PI,pitch:Math.atan2(y-1.3,Math.hypot(u,v+7.45))*180/Math.PI}]);
}
let tested=0,rejected=0;
const hidden=new Uint8Array(world.data.length/12);
for(const [key,cam] of samples){
  assert.equal(cam.dist,0);
  hidden.fill(0);
  for(const d of rows){
    tested++;
    if(d.hiddenFrom(d,cam.x,cam.y,cam.z)){
      rejected++;
      hidden.fill(1,d.first,d.first+d.count);
    }
  }
  render(cam);
  for(const id of instance)if(id>=0&&hidden[id])assert.fail(key+' lost a visible surface of instance '+id);
}
assert(rejected>0&&rejected<tested);
console.log('Leaf visibility',samples.length,'cameras,',rejected,'of',tested,'groups rejected, no visible instances lost');
