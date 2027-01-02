// node chunk/audit/vegetation.mjs [biome ...]
// Compare the selected LOD with the close mesh for the same visible plants.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {load} from './load.mjs';
import {drawRanges,markRanges,cameraTest} from '../../src/draw-ranges.js';
import {crownRanges,submitCrown,shrub} from '../../src/chunk/foliage-lod.js';
import {submitLawn} from '../../src/chunk/foliage-lawn.js';
import {BREEZE,GROUND,SHORT} from '../../src/chunk/foliage-pass.js';
const names=process.argv.slice(2);
if(!names.length)names.push('city','town','suburb','towers','future','square','oldtown','coast','wall','under','monument');
if(names.length>1){
  // Keep high-water memory to a single district even for the two cave maps.
  for(const name of names)execFileSync(process.execPath,[fileURLToPath(import.meta.url),name],{stdio:'inherit'});
}else await audit(names[0]);

function view(D,j,index){
  const yaw=index*2.399963,pitch=.19;
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
  const f=[-sa*cb,-sb,-ca*cb],r=[ca,0,-sa],u=[-sa*sb,cb,-ca*sb];
  const ty=Math.tan(32*Math.PI/180),tx=ty*16/9,vp=[];
  const eye=[D[j]+4*sa,D[j+1]+1.22,D[j+2]+4*ca];
  for(let i=0;i<3;i++)vp.push(r[i]/tx,u[i]/ty,0,f[i]);
  for(let i=0;i<4;i++)vp.push(-eye[0]*vp[i]-eye[1]*vp[4+i]-eye[2]*vp[8+i]);
  const visible=cameraTest(vp,Math.hypot(1,1/tx),Math.hypot(1,1/ty));
  return {eye,visible,reach:Math.max(.6,.36/ty)};
}
async function audit(name){
  const {world:w,MESH,VERT,INDEX,canopyMesh}=await load(name),D=w.data;
  const original=['turfBlades','bankGrass'],extra=['bankFern','wildOats'],cover=[...original,...extra];
  let tagged=0,added=0,grass=0,trees=0;
  const anchors=[];
  assert(D.every(Number.isFinite),name+' contains nonfinite instances');
  for(const d of w.draws){
    assert(MESH[d.mesh]&&d.first+d.count<=w.copies,d.mesh);
    for(let i=d.first;i<d.first+d.count;i++){
      const j=i*12,f=D[j+7];
      if(f&BREEZE){
        assert.equal(f&15,15,d.mesh);
        assert.equal(!!(f&GROUND),cover.includes(d.mesh),d.mesh);
        tagged++;
      }
      if(!cover.includes(d.mesh))continue;
      assert(f&BREEZE && f&GROUND && f&4096,d.mesh);
      assert.equal(!!(f&SHORT),d.mesh==='turfBlades');
      anchors.push(j);
      if(extra.includes(d.mesh))added++;else grass++;
    }
    if(['pine','leaf'].includes(d.mesh))trees+=d.count;
  }
  assert(added>0 && added<=(name==='oldtown'?7600:5400),'habitat '+name);
  const draws=drawRanges({data:D,draws:w.draws.filter(d=>cover.includes(d.mesh))},MESH,VERT,INDEX,true);
  const crowns=drawRanges({data:D,draws:w.draws.filter(d=>['leaf','pine'].includes(d.mesh)||shrub.test(d.mesh))},MESH,VERT,INDEX,true);
  crownRanges(crowns,D,MESH);
  for(const d of crowns)if(d.count){
    assert(d.crown,d.mesh);
    assert.equal(d.crown.levels[2].count,18);
    assert(d.crown.levels.every(m=>m.botanical));
  }
  for(const projected of [3,50,60,100,180,350]){
    const queue=[];
    submitCrown({count:1,first:0,crown:{data:[0,0,0,0,1,1],x:0,y:0,z:0,high:1,low:1,r:0,levels:['close','middle','far']}},
      0,0,1000/projected,1000,false,queue);
    const expected=projected<=50?['far']:projected===60?['middle','far']:
      projected===100?['middle']:projected===180?['close','middle']:['close'];
    assert.deepEqual(queue.filter((_,i)=>i%3===0),expected);
  }
  let ref=0,selected=0,newCover=0,calls=0,peak=0;
  const n=24;
  for(let i=0;i<n;i++){
    const {eye,visible,reach}=view(D,anchors[Math.floor((i+.5)*anchors.length/n)],i);
    markRanges(draws,...eye,reach);
    let last,end,viewTris=0;
    for(const d of draws){
      if(!visible(d))continue;
      if(d.mesh==='turfBlades'){
        submitLawn(d,D,MESH,...eye,reach,visible,{push(m,n){
          calls++;
          const tris=m.count*n/3;
          const full=m.first===MESH.turfEdgeClose.first?MESH.turfEdgeClose:MESH.turfBladesClose;
          ref+=full.count*n/3;selected+=tris;viewTris+=tris;
        }});
        continue;
      }
      const mesh=canopyMesh(d,...eye,false,reach);
      if(!mesh)continue;
      if(original.includes(d.mesh))ref+=MESH[d.mesh+'Close'].count*d.count/3;
      assert(MESH[mesh].botanical,mesh);
      if(end!==d.first||last!==mesh)calls++;
      last=mesh;end=d.first+d.count;
      const tris=MESH[mesh].count*d.count/3;
      if(original.includes(d.mesh))selected+=tris;else newCover+=tris;
      viewTris+=tris;
    }
    peak=Math.max(peak,viewTris);
  }
  for(const mesh of cover){
    if(mesh==='turfBlades'){
      assert.equal(canopyMesh({mesh,nearest2:0},0,0,0),null);
      continue;
    }
    assert.equal(canopyMesh({mesh,nearest2:0},0,0,0),mesh+'Close');
    assert.equal(canopyMesh({mesh,nearest2:100},0,0,0),mesh+'Middle');
    assert.equal(canopyMesh({mesh,nearest2:145},0,0,0,true),null);
    assert.equal(canopyMesh({mesh,nearest2:3600},0,0,0,false,10),null);
  }
  if(ref)assert(selected<ref,'grass budget '+name);
  const avg=v=>Math.round(v/n);
  console.log(JSON.stringify({name,tagged,trees,grass,added,bins:draws.length,ref:avg(ref),selected:avg(selected),
    newCover:avg(newCover),peak,calls:avg(calls)}));
}
