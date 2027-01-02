// node chunk/audit/monument-spans.mjs
// Only the procedural landscape is needed. Replay its eye spans without
// compiling a page or materializing the interior and vehicle libraries.
import assert from 'node:assert/strict';
import {monument} from '../../src/chunk/monument-biome.js';
import {naruFrame,naruApproach} from '../../src/chunk/naru-site.js';
import {MESH,INDEX,VERT} from '../../src/meshes.js';
import {drawRanges,cameraTest,visibleRoomSpan} from '../../src/draw-ranges.js';

const w=monument(), frame=naruFrame();
const draws=w.draws.filter(d=>!d.r && !d.mover);
function ranges(list,close=true){
  return drawRanges({draws:list,data:w.data},MESH,VERT,INDEX,close);
}
const result=ranges(draws);
assert.equal(result.length,draws.length);
const samples=[];
let indices=0,triangles=0;
for(const [i,d] of result.entries()){
  const old=draws[i];
  if(!d.room){
    assert.equal(d,old);
    continue;
  }
  assert.match(d.mesh,/^(rvlong\d+|stsheet\d+|lanepad2?|lanebed)$/);
  assert.equal(d.room.parts.length,1);
  assert.equal(d.r,undefined);
  assert.equal(d.casters,undefined);
  assert.equal(d.count,1);
  const {room,...unchanged}=d;
  assert.deepEqual(unchanged,old);
  const [p]=room.parts,m=MESH[d.mesh],o=d.first*12;
  assert.equal(p.first,old.first);
  assert.equal(p.end,old.first+1);
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(n=>-n);
  // Independent world coordinates after actual buffer and add rounding.
  for(let j=m.first;j<m.first+m.count;j++){
    const q=INDEX[j]*6;
    for(let k=0;k<3;k++){
      const value=Math.fround(Math.fround(VERT[q+k])+w.data[o+k]);
      lo[k]=Math.min(lo[k],value);
      hi[k]=Math.max(hi[k],value);
    }
  }
  for(const [k,a] of ['x','y','z'].entries()){
    assert(p[a]-p['r'+a] <= lo[k] && p[a]+p['r'+a] >= hi[k],d.mesh+' bounds '+a);
  }
  const corners=Array.from({length:8},(_,n)=>lo.map((v,k)=>n&(1<<k)?hi[k]:v));
  samples.push({d,corners,n:m.count/3});
  indices+=m.count;
  triangles+=m.count/3;
}
assert(samples.length>100 && triangles>400000);
assert(!ranges(draws,false).some(d=>d.room));
assert(!ranges(draws.filter(d=>d.mesh!=='rvlong0')).some(d=>d.room));
const first=draws.find(d=>d.mesh==='rvlong0'),candidate=draws.find(d=>d.mesh==='lanebed');
for(const change of [{live:0},{mover:true},{fixed:true},{count:2},{near:144}]){
  const changed={...candidate,...change};
  assert.equal(ranges([first,changed])[1],changed);
}

function project(s,aspect){
  const a=s.yaw*Math.PI/180,b=s.pitch*Math.PI/180;
  const f=[-Math.sin(a)*Math.cos(b),-Math.sin(b),-Math.cos(a)*Math.cos(b)];
  const r=[Math.cos(a),0,-Math.sin(a)];
  const u=[-Math.sin(a)*Math.sin(b),Math.cos(b),-Math.cos(a)*Math.sin(b)];
  const eye=f.map((v,i)=>[s.x,s.y,s.z][i]-v*(s.dist||0));
  const ty=Math.tan(s.fov*Math.PI/360),tx=ty*aspect;
  const vp=new Float32Array(16);
  for(let j=0;j<3;j++)vp.set([r[j]/tx,u[j]/ty,0,f[j]],j*4);
  for(let j=0;j<4;j++)vp[12+j]=-eye[0]*vp[j]-eye[1]*vp[4+j]-eye[2]*vp[8+j];
  const keep=cameraTest(vp,Math.hypot(1,1/tx),Math.hypot(1,1/ty));
  // Require one common outside plane for all corners of the real indexed
  // box, even after expanding each side for maximum clip-space jitter.
  function outside(corners){
    const clip=corners.map(([x,y,z])=>{
      const row=j=>vp[j]*x+vp[j+4]*y+vp[j+8]*z+vp[j+12];
      const h=row(3),edge=h+Math.abs(h)/64;
      return [-h,row(0)-edge,-row(0)-edge,row(1)-edge,-row(1)-edge];
    });
    return clip[0].some((_,j)=>clip.every(p=>p[j]>0));
  }
  return {keep,outside};
}

const approach={shotsExtra:{},walkSpots:[]};
naruApproach(approach);
const shots={...approach.shotsExtra,...w.shots};
function add(name,u,v,y,yaw,pitch,fov){
  const [x,z]=frame.at(u,v);
  shots[name]={x,y:y+frame.y,z,yaw:yaw+frame.a*180/Math.PI,pitch,fov};
}
add('tickets',-.296,2.87,1.563,0,-1,56);
add('return',0,1.2,1.63,180,1,68);
for(let i=0;i<24;i++)add('sweep'+i,20-i*1.4,29-i*.56,3.1,i*15,i%2?12:-7,72);
let views=0,verified=0;
const saved={};
for(const [name,pose] of Object.entries(shots))for(const aspect of [16/9,9/16,1]){
  const {keep,outside}=project(pose,aspect);
  let skipped=0,removed=0;
  for(const {d,corners,n} of samples){
    if(visibleRoomSpan(d.room,keep)){
      assert.equal(d.room.first,d.first);
      assert.equal(d.room.end,d.first+1);
    }else{
      assert(outside(corners),name+' '+d.mesh+' was not wholly offscreen');
      skipped++;
      removed+=n;
      verified++;
    }
  }
  views++;
  if(aspect===16/9&&['nrpath','nrbank','tickets','return'].includes(name))saved[name]={skipped,removed};
}
for(const key of ['nrpath','nrbank','tickets'])assert(saved[key].removed>300000,key+' regression');
console.log(JSON.stringify({spans:samples.length,indices,triangles,views,verified,saved}));
