// node chunk/audit/draw-ranges.mjs [city town ...]
// Replays static, main-pass draw submissions before and after the change.
// Live traffic, GPU occlusion, crowds, shadows and post effects are excluded.
import { strict as assert } from 'node:assert';
import { load } from './load.mjs';
import { drawRanges, markRanges, cameraTest } from '../../src/draw-ranges.js';

// Use --tiles to isolate only static instance packing in the current build.
const tiles=process.argv.includes('--tiles');
// --flight samples the courier route once per second.
const flight=process.argv.includes('--flight');
const names = process.argv.slice(2).filter(n=>n!=='--tiles'&&n!=='--flight');
if(flight&&!names.length)names.push('towers');
if(tiles&&!names.length)names.push('wall','coast','monument');
if (!names.length) names.push('town','city','suburb','towers','future','square','oldtown','coast','wall','under','monument');

// Reference for the old library renderer. It split tree batches into 96 m
// cells and used a padded sphere on all three axes. No need to copy rows
// into sorted order here: we only need their bounds and triangle counts.
function reference(world) {
  const out = [], D = world.data;
  for (const d of world.draws) {
    if (!d.r || d.fixed || d.mover || d.mesh.startsWith('drone')) { out.push({...d}); continue; }
    const split = /^(leaf|pine)$/.test(d.mesh) && d.count >= 24, groups = new Map();
    for (let i=d.first*12; i<(d.first+d.count)*12; i+=12) {
      const id = split ? Math.floor(D[i]/96)*65536 + Math.floor(D[i+2]/96) : 0;
      if (!groups.has(id)) groups.set(id,{lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9],n:0});
      const g = groups.get(id), r = Math.hypot(D[i+4],D[i+6])*.75+1;
      for (let j=0;j<3;j++) {
        g.lo[j]=Math.min(g.lo[j],D[i+j]-(j===1?1:r));
        g.hi[j]=Math.max(g.hi[j],D[i+j]+(j===1?D[i+5]+1:r));
      }
      g.n++;
    }
    let first=d.first;
    for (const {lo,hi,n} of groups.values()) {
      const [x,y,z]=lo.map((v,i)=>(v+hi[i])/2);
      out.push({...d,first,count:n,x,y,z,r:Math.hypot(hi[0]-x,hi[1]-y,hi[2]-z)});
      first+=n;
    }
  }
  return out;
}
function camera({x,y,z,dist=0,yaw,pitch,fov}) {
  const a=yaw*Math.PI/180,b=pitch*Math.PI/180;
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const f=[-sa*cb,-sb,-ca*cb],r=[ca,0,-sa],u=[-sa*sb,cb,-ca*sb];
  const ty=Math.tan(fov*Math.PI/360),tx=ty*16/9,eye=f.map((v,j)=>[x,y,z][j]-v*dist),vp=[];
  for (let j=0;j<3;j++) vp.push(r[j]/tx,u[j]/ty,0,f[j]);
  for (let j=0;j<4;j++) vp.push(-eye[0]*vp[j]-eye[1]*vp[4+j]-eye[2]*vp[8+j]);
  return {eye,vp,sx:Math.hypot(1,1/tx),sy:Math.hypot(1,1/ty),reach:Math.max(.6,.36/ty)};
}
function count(w,meshes,draws,views,old,history) {
  let calls=0,triangles=0;
  const simple={leaf:420,cyl:300,car:320,...w.simple};
  for(const {eye,vp,sx,sy,reach} of views) {
    if (old) for(const d of draws) {
      const local=d.y< -100 && d.z>150 && d.z<5600 && !d.fixed && !d.tenant;
      const n=(local && ({520:240,950:440,2000:980,4200:2200})[d.near]) || d.near;
      d.eye2=(d.x-eye[0])**2+(d.y-eye[1])**2+(d.z-eye[2])**2;
      d.far=n && d.eye2>(d.r*.7+n*reach)**2;
    }
    else markRanges(draws,...eye,reach);
    const visible=cameraTest(vp,sx,sy);
    let last,stop=-1;
    for(const d of draws) {
      if(!d.count || d.mover || d.mesh.startsWith('drone') || d.r && !visible(d)) continue;
      let mesh=d.mesh;
      const tree=mesh==='leaf'||mesh==='pine', car=mesh==='car', distance=tree?36:54;
      const low=meshes[mesh+'~'];
      const far=d.near && d.near <= (mesh==='cyl'?2000:4200) &&
        (d.nearest2??d.eye2)>((d.nearest2===undefined?d.r:0)+(d.profileDistance??simple[mesh]??1e9)*reach)**2;
      if (low && d.r && far) mesh+='~';
      else if ((tree||car) && (d.nearest2??0)<=distance*distance && d.r &&
        d.r<=(tree?260:310) && (!tree||d.count<=400) &&
        (d.x-eye[0])**2+(d.y-eye[1])**2+(d.z-eye[2])**2<=(d.r+distance)**2)
        mesh+=tree?'Close'+d.first%3:'Close';
      const part=meshes[mesh]??meshes[d.mesh];
      if (old || last!==part || stop!==d.first) calls++;
      triangles+=part.count/3*d.count;
      stop=d.first+d.count; last=part;
    }
    history?.push(triangles);
  }
  return [Math.round(triangles/1000/views.length),Math.round(calls/views.length)];
}

function church({world:w,W,cameraCollision,VERT,INDEX,MESH}) {
  const move=cameraCollision(W), shots=w.shotsExtra;
  for (const name of ['nave','choir','belfry']) {
    const {eye}=camera(shots[name]), actual=move(eye,eye);
    assert(Math.hypot(...eye.map((v,i)=>v-actual[i]))<.03,name+' camera inside surface');
  }
  for(const [name,m] of Object.entries(MESH)) if (name.startsWith('town')) {
    for(let j=m.first;j<m.first+m.count;j++) {
      for(let k=0;k<6;k++) assert(Number.isFinite(VERT[6*INDEX[j]+k]),name+' malformed');
    }
  }
  const [,x,z]=w.places.find(p=>p[0]==='Church');
  const a=(shots.nave.yaw-90)*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
  const at=(u,v)=>[x+u*c+v*s,shots.nave.y,z-u*s+v*c];
  for(const sign of [-1,1]) {
    let p=at(-4,10*sign);
    for(let j=1;j<=200;j++) {
      const q=at(-4,(10-j*.1)*sign);
      p=move(p,q);
      assert(Math.hypot(...p.map((v,i)=>v-q[i]))<.06,'Blocked church passage at '+j);
    }
  }
  console.log('Church cameras and two-way porch sweep passed.');
}
for(const name of names) {
  const scene=await load(name), {world:w,VERT,INDEX,MESH}=scene;
  const shots=Object.values({...w.shots,...w.shotsExtra});
  for(const site of w.interiors) {
    const [x,z]=site.at(14,24);
    shots.push({x,y:site.y+9,z,dist:0,yaw:site.a*180/Math.PI+31,pitch:12,fov:61});
  }
  const views=shots.filter(s=>s?.fov).map(camera).filter(v=>v.vp.every(Number.isFinite));
  assert(views.length>0);
  if(name==='town') church(scene);
  const check=tiles?await import('./tile-order.mjs'):null;
  const packed=check?.fingerprint(scene);
  const old=tiles?null:reference(w), current=drawRanges(w,MESH,VERT,INDEX,true);
  let j=0;
  for(const d of w.draws) {
    let i=d.first;
    while (i<d.first+d.count) {
      const q=current[j++];
      assert(q.count>0 && q.mesh===d.mesh && q.first===i);
      assert(!q.r||Number.isFinite(q.r+q.x+q.y+q.z));
      i+=q.count;
    }
    assert.equal(i,d.first+d.count);
  }
  assert.equal(j,current.length);
  if(flight){
    const route=w.districtTours.find(t=>t.airborne);
    assert(route,'Build the mail court before sampling its flight');
    const path=Array.from({length:route.duration+1},(_,i)=>camera(route.sample(i)));
    const rows=path.map(v=>count(w,MESH,current,[v],false));
    const means=count(w,MESH,current,path,false);
    const peak=k=>rows.reduce((t,a,i)=>a[k]>rows[t][k]?i:t,0);
    console.log(name,path.length,'flight samples, mean kTriangles and calls',means);
    for(const k of [0,1])console.log(k?'Most calls':'Most triangles',peak(k),'s',rows[peak(k)]);
    continue;
  }
  const sums=tiles?[]:null,after=count(w,MESH,current,views,false,sums);
  if(tiles){
    const control=await load(name,undefined,{plainTiles:true});
    assert.deepEqual(packed,check.fingerprint(control),name+' static data or placement changed');
    const {world:base,MESH:m}=control,batches=drawRanges(base,m,control.VERT,control.INDEX,true);
    const same=[],baseline=count(base,m,batches,views,false,same);
    assert.deepEqual(sums,same,name+' triangle change in a camera');
    assert(after[1]<baseline[1],name+' did not reduce average draw calls');
    console.log(name,views.length,'views, same geometry and triangles, mean calls',baseline[1],'->',after[1]);
    continue;
  }
  const before=count(w,MESH,old,views,true);
  console.log(name,views.length,'kTriangles',before[0],after[0],'calls',before[1],after[1]);
}
