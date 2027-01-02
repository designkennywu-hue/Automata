import assert from 'node:assert/strict';
import {farRails} from './stack-rails.mjs';
// Synthetic triangles face +z, -z and diagonally. Geometry buffer ends in
// reserved vehicle corners, which every version must leave in place.
const V=new Float32Array([-1,-1,0, 1,-1,0, 1,1,0, -1,1,1].flatMap((x,j)=>j%3===2?[x,0,0,1]:[x]));
const I=new Uint32Array([0,1,2,2,1,0,1,2,3,0,0,0]);
const M={wshome0r:{first:0,count:9}},d={r:3,mesh:'wshome0r',first:0,count:4};
const D=new Float32Array(Array.from({length:4},()=>[0,0,0,0,1,1,1,197,.2,.2,.2,.3]).flat());
function build(one=1,draws=[d]){return farRails({D,M,V,I,draws,one})}
function run(eye,state=build()){
 const rows=[];
 state.begin(eye);
 if(!state.emit(d,(m,n,i)=>rows.push([Array.from(state.indices.slice(m.first,m.first+m.count)),n,i])))return null;
 assert.deepEqual(state.indices.slice(0,I.length),I);
 return rows;
}
for(const i of [0,1,3]){
 const a=build(i),rows=run([0,0,200],a);
 assert.deepEqual(rows.find(r=>r[2]===i),[[0,1,2,1,2,3],1,i]);
 assert.equal(rows.reduce((n,r)=>n+r[1],0),4);
 assert.equal(a.saved,1);
 assert.deepEqual(run([0,0,-200],a).find(r=>r[2]===i),[[2,1,0,1,2,3],1,i]);
 assert.equal(run([0,0,120],a)[0][1],4);
 assert.equal(run([600,0,.02],a)[0][1],4);
 assert.equal(run([0,0,NaN],a),null);
 a.write(i+1,12);assert(!a.invalid);
 a.write(i,1);assert.equal(run([0,0,200],a),null);
}
assert.throws(()=>build(1.4));assert.throws(()=>build(4));assert.throws(()=>build(1,[d,d]));
for(const bad of [32,256,1024,4096,4194304,8388608,6,8,10,14,15]){
 D[19]=bad;assert.throws(()=>build());
}
D[19]=197;
D[15]=Math.PI/2;
assert.deepEqual(run([200,0,0])[1][0],[0,1,2,1,2,3]);
const state=build();d.live=3;assert.equal(run([200,0,0],state),null);
console.log('PASS rail winding, rotations, full fallback, mixed runs, upload bounds and reserved indices');
