import {fileURLToPath} from 'node:url';
// From capital/ run node chunk/audit/turned-profiles.mjs [city town ...]
// Replays identical tenant ranges with profile simplification on and off.
// Does not model lighting, overdraw, live street traffic or elapsed GPU time.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {drawRanges,markRanges,cameraTest,visibleRoomSpan} from '../../src/draw-ranges.js';
const names=process.argv.slice(2);
if(!names.length)names.push('city','town','suburb','oldtown','under','monument','wall','square','coast','towers','future');
const total={cameras:0,substitutions:0,full:0,lod:0,fullCalls:0,lodCalls:0};
function viewpoint({x,y,z,yaw,pitch,fov,dist=0}){
  const a=yaw*Math.PI/180,p=pitch*Math.PI/180;
  const sa=Math.sin(a),ca=Math.cos(a),sp=Math.sin(p),cp=Math.cos(p);
  const ty=Math.tan(fov*Math.PI/360),tx=ty*16/9;
  const f=[-sa*cp,-sp,-ca*cp],r=[ca,0,-sa],u=[-sa*sp,cp,-ca*sp];
  const eye=f.map((n,i)=>[x,y,z][i]-n*dist),vp=[];
  for(let j=0;j<3;j++)vp.push(r[j]/tx,u[j]/ty,0,f[j]);
  for(let j=0;j<4;j++)vp.push(-eye[0]*vp[j]-eye[1]*vp[4+j]-eye[2]*vp[8+j]);
  const see=cameraTest(vp,Math.hypot(1,1/tx),Math.hypot(1,1/ty));
  return {eye,see,reach:Math.max(.6,.36/ty),ty};
}
function tally(w,draws,M,see,reach,ty,low){
  let triangles=0,calls=0,last=null,at=-1,start=-1,end=-1,n=0;
  function flush(){if(start>=0&&end>start){triangles+=(end-start)*last.count/3;calls++;}}
  for(const d of draws){
    if(d.r&&!see(d))continue;
    const mesh=M[d.mesh],far=M[d.mesh+'~'];
    let selected=mesh;
    if(far&&d.near&&d.near<=(d.mesh==='cyl'?2000:4200)){
      const dist=low&&d.profileDistance?d.profileDistance:w.simple?.[d.mesh]??(d.mesh==='cyl'?300:1e9);
      if(d.nearest2>(dist*reach)**2)selected=far;
    }
    if(last!==selected||at!==d.first){flush();start=end=-1;last=selected;}
    at=d.first+d.count;
    if(d.room&&!visibleRoomSpan(d.room,see))continue;
    const left=d.room?.first??d.first,right=d.room?.end??at;
    if(start<0)start=left;
    end=right;
    if(d.profileDistance&&selected===far){
      assert(low&&d.nearest2>=(17*reach)**2);
      const delta=720*d.profileDistance/2100/(Math.sqrt(d.nearest2)*ty);
      assert(delta<=1,'On-axis radial error at 1440p exceeded one pixel');
      n++;
    }
  }
  flush();
  return {triangles,calls,n};
}
export function verifyProfiles(name,scene){
  const {world:w,MESH:M,VERT,INDEX}=scene;
  const ranges=drawRanges({data:w.data,draws:w.draws.filter(d=>d.tenant)},M,VERT,INDEX,true);
  for(const d of ranges)if(d.profileDistance){
    assert.equal(2*M[d.mesh+'~'].count,M[d.mesh].count);
    for(let i=d.first;i<d.first+d.count;i++){
      const width=Math.max(Math.abs(w.data[i*12+4]),Math.abs(w.data[i*12+6]));
      assert(width*M[d.mesh].radialError*2100<=d.profileDistance+1e-6);
    }
  }
  const keys=new Set(w.interiors.flatMap(f=>[...f.keys,...f.looks.map(o=>o.key),...(f.apartmentTours||[]).map(t=>t.key)]));
  const t={...total};for(const key of Object.keys(t))t[key]=0;
  for(const key of keys){
    const {eye,see,reach,ty}=viewpoint(w.shotsExtra[key]);
    assert(eye.every(Number.isFinite)&&Number.isFinite(reach),key);
    markRanges(ranges,...eye,reach);
    const a=tally(w,ranges,M,see,reach,ty,false),b=tally(w,ranges,M,see,reach,ty,true);
    assert(b.triangles<=a.triangles,key+' increased triangle count');
    t.cameras++;t.substitutions+=b.n;
    t.full+=a.triangles;t.lod+=b.triangles;t.fullCalls+=a.calls;t.lodCalls+=b.calls;
  }
  console.log(name,JSON.stringify(t));
  return t;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const name of names){
    const t=verifyProfiles(name,await load(name));
    for(const key in total)total[key]+=t[key];
  }
  assert(total.substitutions>0);
  console.log('All',JSON.stringify(total));
}
