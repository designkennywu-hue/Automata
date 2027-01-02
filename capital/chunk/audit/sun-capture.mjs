// Run from capital with node chunk/audit/sun-capture.mjs.
// Check scheduled reuse independently of elapsed frame times. Compare the
// accelerated volume test with explicit projection of all eight corners.
import {strict as assert} from 'node:assert';
import {holdSun,inBounce} from '../../src/sun-capture.js';
import {drawRanges} from '../../src/draw-ranges.js';
import {load} from './load.mjs';
const {sin,cos,PI,abs}=Math;
const origin=[0,0,0],radians=a=>a*PI/180;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function axis(az,el){
  const a=radians(az),e=radians(el);
  return {sr:[cos(a),0,-sin(a)],su:[-sin(a)*sin(e),cos(e),-cos(a)*sin(e)],sun:[sin(a)*cos(e),sin(e),cos(a)*cos(e)]};
}
function snap(angles,focus,frame,gi){
  const r=gi?65.25:990,cell=gi?7.5:99;
  const proj=v=>Math.round(dot(v,focus)/cell)*cell;
  return {...angles,r,cell,a:proj(angles.sr),b:proj(angles.su),z:proj(angles.sun),at:frame};
}
for(const gi of [false,true]){
  const q=snap(axis(0,0),origin,10,gi),limit=gi?1.45:.52;
  const run=(frame,angle=limit*.97,p=origin,r=q.r)=>holdSun(q,r,q.cell,frame,p,axis(angle,0).sun,gi);
  assert(run(11));assert(!run(11,limit*1.03));assert(!run(11,0));
  assert(!run(11,.1,origin,q.r+1));assert(!run(11,15));
  assert(run(gi?14:13));assert(!run(gi?15:14));
  for(let i=0;i<3;i++)for(const sign of [-1,1]){
    const eye=origin.slice();eye[i]=sign*.501*q.cell;
    assert(!run(11,.12,eye));
  }
  assert(!holdSun(null,q.r,q.cell,10,origin,q.sun,gi));
}
const scene=await load('wall',8),{world:w,MESH,VERT,INDEX}=scene;
assert(w.staggerSun);
const draws=drawRanges(w,MESH,VERT,INDEX,true);
let tested=0,culled=0;
for(const [az,el] of [[76,32],[14,55],[-42,72],[-62,84],[142,20]]){
  const angles=axis(az,el);
  for(const k of ['rscapron','rscroom','rsctow','rscplate','rscwing','rscreceive','yarddoor','watchhouse']){
    const {x,y,z}=w.shotsExtra[k],q=snap(angles,[x,y,z],0,true);
    for(const d of draws){
      if(!d.r||d.mover||d.near&&d.near<950)continue;
      const centre=[d.x,d.y,d.z];
      const sphere=abs(dot(centre,q.sr)-q.a)<q.r+d.r&&abs(dot(centre,q.su)-q.b)<q.r+d.r;
      const keep=inBounce(q,d);
      if(!sphere){assert(!keep);continue}
      if(d.rx===undefined){assert(keep);continue}
      tested++;
      let anyGap=false;
      for(const [v,at] of [[q.sr,q.a],[q.su,q.b]]){
        let lo=Infinity,hi=-Infinity;
        for(const dx of [-d.rx,d.rx])for(const dy of [-d.ry,d.ry])for(const dz of [-d.rz,d.rz]){
          const p=dot([d.x+dx,d.y+dy,d.z+dz],v)-at;
          lo=Math.min(lo,p);hi=Math.max(hi,p);
        }
        if(lo>q.r||hi< -q.r)anyGap=true;
      }
      assert.equal(keep,!anyGap,'Incorrect projection '+k+' '+d.mesh);
      if(!keep)culled++;
    }
  }
}
assert(tested>0&&culled>0);
console.log('Phase, angular and motion limits passed.',tested,'projected ranges,',culled,'outside the square.');
