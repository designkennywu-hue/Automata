import assert from 'node:assert/strict';
import * as T from 'three';
import { buildObstacles, starts } from './src/obstacles.js';
import { chamberBounds } from './src/chamber.js';
import { lapClock } from './src/circuit.js';
import { center } from './src/canyon.js';
import { under,ray } from './src/solid.js';

const scene=new T.Scene(), boxes=chamberBounds(), course=buildObstacles(scene,boxes);
const {rows,length}=course;
assert.deepEqual(scene.children.map(g=>g.name).sort(),Object.keys(starts).sort());
for(const [x,z] of Object.values(starts)) {
  assert.equal(under(boxes,x,z,2),0);
  assert.equal(ray(boxes,[x,1,z],[0,0,-1],7),null);
}
assert.ok(length>2700 && length<2800);
for(const [i,p] of rows.entries()) {
  const q=rows[(i+1)%rows.length];
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>18.8*Math.hypot(p.nx-q.nx,p.nz-q.nz));
  for(const b of boxes.list(p.x,p.z)) {
    assert.ok(b.y0>2 || p.x<b.x0-13 || p.x>b.x1+13 || p.z<b.z0-13 || p.z>b.z1+13);
  }
}
const road=scene.getObjectByName('Circuit · racing surface');
assert.ok(road.material.map.isDataTexture && road.material.map.generateMipmaps);
const {normal,color,uv}=road.geometry.attributes;
assert.equal(color.count,uv.count);
for(let i=0;i<normal.count;i++) assert.ok(normal.getY(i)>.99);
function surfaceAt(x,z) {
  const ray=new T.Raycaster(new T.Vector3(x,1,z),new T.Vector3(0,-1,0));
  const hit=ray.intersectObject(road)[0];
  assert.ok(hit);
  return {tone:new T.Color().fromBufferAttribute(color,hit.face.a),height:hit.point.y};
}
const asphalt=surfaceAt(...starts.circuit);
assert.ok(asphalt.height>0 && asphalt.height<.012 && asphalt.tone.r<.1);
assert.ok(surfaceAt(-435,54).tone.r<.25);
assert.ok(surfaceAt(-464.5,250).tone.r>.9);
assert.ok(surfaceAt(-463.5,250).tone.r<.05);
const kerbs=rows.slice(0,4).map(p=>surfaceAt(p.x+p.nx*14,p.z+p.nz*14-1).tone);
assert.ok(kerbs.some(c=>c.r>.6 && c.g<.1) && kerbs.some(c=>c.g>.9));
const clock=lapClock(course);
let status;
for(let i=-10;i<rows.length+5;i+=3) {
  const p=rows[(i+rows.length)%rows.length];
  status=clock.tick(p.x,p.z,i*.06);
}
assert.match(status,/Lap 2.*Best/);
assert.equal(clock.tick(0,0,100),'Off track');
assert.equal(under(boxes,0,-123,1),.24);
assert.equal(under(boxes,12,-132,4),3.6);
assert.equal(under(boxes,12,-174,1),0);
assert.ok(ray(boxes,[12,1,-174],[0,1,0],3));
const ground=scene.getObjectByName('canyon').children[0];
for(let z=-425;z<400;z+=9.75) {
  const x=center(z), y=boxes.land(x,z);
  const hits=new T.Raycaster(new T.Vector3(x,100,z),new T.Vector3(0,-1,0)).intersectObject(ground);
  assert.ok(hits.length && Math.abs(hits[0].point.y-y)<.001);
}
scene.traverse(o=>{
  if(o.isMesh) {
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
    if(o.isInstancedMesh) assert.ok(o.instanceMatrix.array.every(Number.isFinite));
  }
});
console.log('Five zones, road clearance, lap timing, obstacles and terrain contacts passed.');
