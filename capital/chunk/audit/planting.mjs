// CPU-only regression for a small lawn, street tree and paved crossing.
// No world, shader compilation or graphics device required.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {turfWeight,TURF_FLAG} from '../../src/chunk/planting-weight.js';
import {limits,submitLawn} from '../../src/chunk/foliage-lawn.js';
const fixture=`
  export const VERT=[], INDEX=[], MESH={};
  export function lay(name,faces){
    const first=INDEX.length;
    for(const {P,N} of faces){
      const k=VERT.length/6;
      for(let j=0;j<4;j++)VERT.push(...P[j],...N[j]);
      INDEX.push(k,k+1,k+2);
      if(P[2]!==P[3])INDEX.push(k,k+2,k+3);
    }
    MESH[name]={first,count:INDEX.length-first};
  }`;
const src=fileURLToPath(new URL('../../src',import.meta.url));
const js=await build({stdin:{contents:"export {trees} from './chunk/trees.js';export * from './meshes.js';",resolveDir:src},write:false,
  bundle:true,format:'esm',plugins:[{name:'fixture',setup(b){
    b.onLoad({filter:/src\/meshes\.js$/},()=>({contents:fixture}));
  }}]});
const {trees,lay,MESH,VERT,INDEX}=await import('data:text/javascript;base64,'+Buffer.from(js.outputFiles[0].contents).toString('base64'));
const face=(name,...points)=>lay(name,[{P:points,N:Array(4).fill([0,1,0])}]);
face('grass',[-16,0,0],[-16,0,24],[16,0,24],[16,0,0]);
face('pond',[-8,.1,8],[-8,.1,16],[0,.1,16],[0,.1,8]);
face('walk',[-16,0,-4],[-16,0,0],[16,0,0],[16,0,-4]);
face('curb',[-16,-.18,-4],[16,-.18,-4],[16,0,-4],[-16,0,-4]);
function district(){
  const draws=['grass','pond','walk','curb','leaf','box'].map((mesh,first)=>({mesh,first,count:1}));
  const data=new Float32Array([
    ...[28,23,19,21].flatMap(flag=>[0,0,0,0,1,1,1,flag,.1,.2,.1,.2]),
    2,0,-3.1,.7,4,6,4,31,.12,.16,.04,.5,
    6,-.03,12,0,3,.06,24,3,.2,.2,.2,.5
  ]);
  const w={data,draws};trees(w,'city',[]);return w;
}
const w=district(),D=w.data;
assert.deepEqual(D,district().data);
assert.equal(D[7],28|TURF_FLAG);
assert.equal(D[19],23);
const covered=new Set();
let wet=0,n=0,wells=0,straw=0,green=0;
for(const d of w.draws.slice(6))for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
  assert(D[i+7]&4096,'added an obstacle');
  const x=D[i],z=D[i+2];
  if(d.mesh==='pitLip'){wells++;assert.equal(x,2);assert(Math.abs(z+3.1)<.001);}
  if(d.mesh==='turfBlades'){
    assert.equal(d.near,limits[0]);
    const r=.5*D[i+4];
    assert((r===.5||r===1)&&D[i+6]===2*r);
    assert(z>r&&z<24-r&&Math.abs(x)<16-r,'lawn edge');
    assert(Math.abs(x-6)>1.5+r,'path');
    assert(x< -8-r||x>r||z<8-r||z>16+r,'pond');
    const weight=turfWeight(x,z);
    assert(weight>=0&&weight<=1);
    for(let k=0;k<4;k++){
      const growth=turfWeight(x+((k&1)?r:-r),z+((k&2)?r:-r));
      assert(Math.abs(D[i+8+k]-growth)<1e-6,'corner growth');
      if(growth<.22)straw++;
      if(growth>.71)green++;
    }
    for(let u=x-r;u<x+r;u++)for(let v=z-r;v<z+r;v++){
      const id=u*256+v;
      assert(!covered.has(id),'overlapping grass tiles');
      covered.add(id);
    }
    wet+=weight;n++;
  }
}
assert.equal(wells,1);assert(covered.size>=430&&covered.size<=632,'grass footprint '+covered.size);
assert(straw&&green,'seasonal tints');
for(const [prefix,width] of [['turfEdge',1],['turfBlades',2]]){
  const data=new Float32Array(12);
  data[4]=data[6]=width;
  const close=MESH[prefix+'Close'],outer=[];
  submitLawn({first:0,count:1},data,MESH,0,0,6.25+width/2,1,()=>true,outer);
  assert.deepEqual(outer,[close.trimmed,1,0]);
  assert.equal(close.trimmed.count/3,2048*width*width/4);
  // Only discard blades that have already faded in the vertex shader.
  for(let i=close.first+close.trimmed.count;i<close.first+close.count;i++){
    const rank=VERT[INDEX[i]*6+5];
    assert(rank>=2&&rank<2.5,'visible blade truncated');
  }
  for(const [distance,tier,budget] of [[2,'Close',5632],[11,'Middle',512],[24,'Far',128],[40,null,0]]){
    const queue=[];
    submitLawn({first:0,count:1},data,MESH,0,1,distance,1,()=>true,queue);
    if(!tier){assert.deepEqual(queue,[]);continue;}
    const m=MESH[prefix+tier];
    assert.deepEqual(queue,[m,1,0]);
    assert.equal(m.first,MESH[prefix+'Close'].first);
    assert.equal(m.count/3,budget*width*width/4);
  }
}
for(const [name,m] of Object.entries(MESH)){
  assert(m.count%3===0&&m.count>0,name);
  for(let j=m.first;j<m.first+m.count;j++){
    const v=INDEX[j]*6;
    assert(VERT.slice(v,v+6).every(Number.isFinite),name);
    if(name.startsWith('turf')){
      const [x,y,z,u,w,rank]=VERT.slice(v,v+6);
      assert(Math.max(Math.abs(u),Math.abs(w))<=.5&&rank>=0&&rank<3,'blade root');
      assert(Math.hypot(x-u,z-w)<.028&&y<1.32,'blade dimensions');
    }
  }
}
console.log({wells,tiles:n,area:covered.size,straw,green,meanGrowth:wet/n,meshes:Object.keys(MESH).length});
