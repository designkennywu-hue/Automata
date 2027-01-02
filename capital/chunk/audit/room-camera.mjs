import {strict as assert} from 'node:assert';
import {roomNear,roomEnvelope} from '../../src/room-camera.js';
const f={x:0,y:10,z:0,local:(x,z)=>[x,z]}, radius=roomEnvelope(f,4.4,4,3.4);
let samples=0,previous=.304;
assert.equal(radius([0,11.65,0]),.304);
assert.equal(radius([0,11.65,4]),.72);
assert.equal(radius([0,19,0]),.72);
for(let j=0;j<=400;j++){
  const r=radius([0,11.65,j/100]);
  assert(r>=previous-1e-9&&r-previous<.0041);
  previous=r;
  for(const fov of [42,60,72,91,104])for(const aspect of [.62,1,16/9,21/9,32/9]){
    const t=Math.tan(fov*Math.PI/360),n=roomNear(r,t,aspect);
    assert(n<=.30&&n>0);
    assert(Math.hypot(n,n*t*1.016,n*t*aspect*1.016)<r);
    samples++;
  }
}
console.log(samples,'near-plane samples and envelope boundaries passed');
