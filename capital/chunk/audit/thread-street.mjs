// T-007 / T-032. From capital/, use --views for look.mjs arguments. Use
// --fingerprint to compare two builds, --dusk to require the accepted lane.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {load} from './load.mjs';
import {flatOf} from './berth.mjs';
import {roundTrip} from './civic-routes.mjs';

const viewsOnly=process.argv.includes('--views');
const fingerprint=process.argv.includes('--fingerprint');
const L=await load('city',8),{world:w,W}=L,f=flatOf(w),move=L.cameraCollision(W);
assert.equal(f.property.id,'city-tailor-1951-68826');
assert(w.threadLane.workroom,'Approved workroom missing');
const poses=[
  // Local u and v, height above pavement, relative yaw, pitch, vertical FOV.
  ['laneBot',-13.9,6.10,.95,-81,-9,74],
  ['laneRoad',-39.7,5.73,1.39,-96,-6,72],
  ['laneAir',-.52,7.30,8.34,46,27,71],
  ['lane40',-4.01,8.26,40,16,83,33]
];
const cameras={'deskB-seat':w.shotsExtra['deskB-seat-day']};
const fix=n=>+n.toFixed(6);
for(const [key,u,v,above,yaw,pitch,fov] of poses){
  const [x,z]=f.at(u,v),level=W.floor(x,z,f.y+.11,.19);
  assert(Math.abs(level-(key==='laneRoad'?10.16:10.19))<.001,'Changed paving at '+key);
  cameras[key]={x:fix(x),y:fix(level+above),z:fix(z),dist:0,yaw:fix(yaw+f.a*180/Math.PI),pitch,fov};
}
const args=[],extra={};
for(const time of ['day','night']){
  for(const [key,cam] of Object.entries(cameras)){
    const id=key+'-'+time,desk=key==='deskB-seat';
    const {x,y,z,dist,yaw,pitch,fov}=cam;
    const eye=[x,y,z],shift=Math.hypot(...move(eye,eye).map((q,i)=>q-eye[i]));
    assert(shift<.001,id+' shifted by '+shift);
    if(desk)for(const field of ['x','y','z','dist','yaw','pitch','fov'])
      assert.equal(w.shotsExtra[id][field],cam[field]);
    if(!desk)extra[id]={...cam,mood:time,indoor:false};
    if(fingerprint||process.argv.includes('--dusk'))assert(w.shotsExtra[id],'Missing named view '+id);
    if(w.shotsExtra[id]){
      const named=w.shotsExtra[id];
      assert.equal(named.mood,time);
      for(const field of ['x','y','z','dist','yaw','pitch','fov'])assert.equal(named[field],cam[field]);
    }
    args.push(desk?id:[id,x,y,z,dist,yaw,pitch,fov,time].join(','));
  }
}
if(process.argv.includes('--json')){console.log(JSON.stringify(extra));process.exit(0);}
if(!fingerprint)console.log(args.join(' '));
if(viewsOnly)process.exit(0);
const street=w.threadLane.street;
if(fingerprint||process.argv.includes('--dusk'))assert(street?.dusk,'Rejected the approved lane');
if(street?.dusk){
  // Reproduce upload order across room switches and sky transitions.
  const values=w.lights.slice(),{base,count}=street.dusk,changes=new Set();
  const uploads=createHash('sha256');
  const write=(offset,src)=>{
    assert(offset%48===0&&src.byteLength%48===0&&offset+src.byteLength<=values.byteLength);
    if(fingerprint)uploads.update(new Uint32Array([offset,src.byteLength])).update(src);
    values.set(src,offset/4);changes.add(offset+'+'+src.byteLength);
  };
  assert.equal(base,1008);
  assert.equal(base+count*48,values.byteLength);
  const before=w.lights.slice(0,132);
  for(const sky of [.55,1.15,1.75,.55]){
    const gain=Math.max(0,Math.min(1,(1.75-sky)/1.2));
    for(const {x,y,z} of Object.values(cameras)){
      const eye=[x,y,z];
      w.air({sky},{sky},eye,1);w.lamps(eye,write);
      assert.deepEqual(values.subarray(0,132),before);
      for(let i=0;i<12*count;i++){
        const c=i%12;
        assert.equal(values[base/4+i],Math.fround(street.practicals[i]*(c>=4&&c<7?gain:1)));
      }
    }
  }
  assert(changes.has('528+96')&&changes.has('624+'+(values.byteLength-624))&&changes.has('1008+'+48*count));
  if(fingerprint){
    const hash=value=>createHash('sha256').update(ArrayBuffer.isView(value)?value:JSON.stringify(value)).digest('hex');
    const names=args.map(s=>s.split(',')[0]);
    console.log(JSON.stringify({
      copies:w.copies,instances:hash(w.data),draws:hash(w.draws),
      vertices:hash(new Float32Array(L.VERT)),indices:hash(new Uint32Array(L.INDEX)),
      views:hash(names.map(id=>[id,w.shotsExtra[id]])),
      lights:hash(w.lights),uploads:uploads.digest('hex')
    },null,2));
    process.exit();
  }
  console.log('lamp-buffer',values.byteLength,[...changes].join(' '),count,'night lamps');
}
if(street){
  const route=[[-39.7,5.73],[-35,6.1],[-28.934,6.1],[-28.934,4.5]];
  const run=roundTrip(L,f,route,10.16);
  assert(run.offset<.35&&run.rise<.07);
  console.log('display',JSON.stringify(run));
}
// Cross the lane mouth and pass the two exterior stair flights before
// turning to the registered collection locker or alterations counter.
for(const target of ['pickup','intake']){
  const route=[[-39.7,5.73],[-35,6.1],[-13.9,6.1],[-6.5,6.43],...f[target]];
  const run=roundTrip(L,f,route,10.16);
  assert(run.offset<.35&&run.rise<.07);
  console.log(target,JSON.stringify(run));
}

// Reuse the geometry diagnostic at 1080p. Loading it as a module keeps all
// images in memory. No write, live shader, lens bloom or lighting inference.
const here=dirname(fileURLToPath(import.meta.url));
process.argv=[process.execPath,process.argv[1],'city',here,'seed=8','size=1920x1080','range=110'];
const image=await import('./geometry.mjs');
const D=w.data;
assert(Buffer.from(D.buffer,D.byteOffset,D.byteLength).equals(Buffer.from(image.world.data.buffer,image.world.data.byteOffset,image.world.data.byteLength)));
const meshes=new Array(w.copies);
for(const draw of w.draws)meshes.fill(draw.mesh,draw.first,draw.first+draw.count);
for(const [key,cam] of Object.entries(cameras)){
  image.render(cam);
  const counts=new Map();
  for(const id of image.instance)if(id!==-1)counts.set(id,(counts.get(id)||0)+1);
  const area=image.width*image.height;
  const rows=[...counts].sort((a,b)=>b[1]-a[1]).map(([id,count])=>{
    const i=12*id,[x,z]=f.local(D[i],D[i+2]),y=D[i+1]-f.y;
    return {mesh:meshes[id],x,y,z,count,size:Array.from(D.subarray(i+4,i+7))};
  });
  const pixels=test=>rows.filter(test).reduce((n,o)=>n+o.count,0);
  const top=rows.slice(0,3).map(({mesh,x,y,z,size,count})=>({mesh,x,y,z,size,pct:100*count/area}));
  const deskZone=pixels(t=>t.x>-6.96&&t.x< -3.8&&t.z> -1.48&&t.z<1.723&&
    t.y>f.upperFloor+.035&&t.y<f.upperFloor+1.8&&Math.max(...t.size)<2.3);
  const letters=pixels(t=>t.mesh==='threadType');
  console.log(JSON.stringify({key,visibleObjects:rows.length,top,deskZone,letters},
    (k,x)=>typeof x==='number'?+x.toFixed(3):x));
}
