// node chunk/audit/level-visibility.mjs towers /tmp/level80 seed=8 size=448x252 range=2400
// Compare static main-pass submissions with and without the aperture tests.
// The independent rasterizer draws without occlusion shortcuts.
import {strict as assert} from 'node:assert';
import {world as w,render,instance,views,MESH,VERT,INDEX,width,height,far} from './geometry.mjs';
import {cameraTest,drawRanges,markRanges,visibleRoomSpan} from '../../src/draw-ranges.js';
import {profile} from './view-cost.mjs';
import {load} from './load.mjs';

const f=w.level80.site,draws=drawRanges(w,MESH,VERT,INDEX,true);
const original=drawRanges({...w,skylineVisibility:undefined},MESH,VERT,INDEX,true);
assert.equal(original.length,draws.length);
let spans=0,parts=0;
for(const [i,d] of draws.entries()){
  const old=original[i];
  for(const key of ['first','count','mesh','near','profileDistance','x','y','z','r','rx','ry','rz','casters'])
    assert.deepEqual(d[key],old[key],key+' changed at '+i);
  if(d.room&&!old.room){
    assert(d.room.parts.every(p=>p.sheet));
    spans++;parts+=d.room.parts.length;
  }
}
const ranges=draws.filter(d=>d.hiddenFrom||d.skylineHidden||d.room?.parts[0].sheet);
assert(spans&&ranges.some(d=>d.skylineHidden));
assert(ranges.every(d=>!d.mover&&!d.fixed&&d.live===undefined));
const outside=/^(poster|above|evening|street|bridges|cloudcourt|skycargo)$/;
const shots=Object.fromEntries(Object.entries(views).filter(([k,v])=>outside.test(k)||
  v.dist===0&&Math.abs(v.y-f.y)<3));
const probes=[[-35,-32.9,1.55],[-35,-22.36,1.65],[-5.48,-22.35,1.62],
  [-4.45,-22.35,1.38],[4.68,-19.22,1.41],[2.91,-16.89,2.38],
  [1.809,-11.09,1.11],[2.384,-9.97,1.3],[.23,-6.53,1.65],[-1.18,-8.29,1.33],
  [-2.57,-8.29,1.31],[-5.56,-11.49,1.71],[-5.67,-12.81,1.69],[-18.56,-14,1.727]];
for(const [i,[u,v,h]] of probes.entries()){
  const [x,z]=f.at(u,v);
  for(let j=0;j<4;j++)shots['turn'+i+'-'+j]={x,z,y:f.y+h,dist:0,yaw:f.a*180/Math.PI+90*j,
    fov:99,pitch:[4,11,-9,0][j]};
}
// Use the rasterizer's actual aspect and camera. Check against all visible
// IDs before either the aperture or the new fine-grained eye spans run.
function camera(cam){
  const a=cam.yaw*Math.PI/180,b=cam.pitch*Math.PI/180;
  const c=Math.cos(a),h=Math.sin(a),v=Math.cos(b),u=Math.sin(b);
  const forward=[-h*v,-u,-c*v],r=[c,0,-h],up=[-h*u,v,-c*u];
  const ty=Math.tan(cam.fov*Math.PI/360),tx=ty*width/height,vp=[];
  const eye=forward.map((k,i)=>[cam.x,cam.y,cam.z][i]-k*cam.dist);
  for(let i=0;i<3;i++)vp.push(r[i]/tx,up[i]/ty,0,forward[i]);
  for(let i=0;i<4;i++)vp.push(-eye[0]*vp[i]-eye[1]*vp[4+i]-eye[2]*vp[8+i]);
  markRanges(ranges,...eye,Math.max(.6,.36/ty));
  return {eye,visible:cameraTest(vp,Math.hypot(1,1/tx),Math.hypot(1,1/ty))};
}
let checked=0,held=0,trimmed=0,distant=0;
for(const [key,cam] of Object.entries(shots)){
  const {eye,visible}=camera(cam);
  render(cam);
  const ids=new Set(instance);
  for(const d of ranges){
    if(d.eyeHidden)held++;
    const room=d.room?.parts[0].sheet?d.room:null;
    const kept=!room||visibleRoomSpan(room,visible);
    if(!kept||room&&(room.first>d.first||room.end<d.first+d.count))trimmed++;
    for(let i=d.first;i<d.first+d.count;i++)if(ids.has(i)){
      assert(!d.eyeHidden&&kept&&(!room||i>=room.first&&i<room.end),key+' lost '+d.mesh+' '+i);
      if((d.skylineHidden||room)&&Math.hypot(...eye.map((p,k)=>p-w.data[i*12+k]))>300)distant++;
      checked++;
    }
  }
}
assert(checked&&held&&trimmed);
if(far>1000)assert(distant);
console.log({shots:Object.keys(shots).length,checked,held,trimmed,distant,spans,parts});

// Change only the main-pass skyline optimization in the control. Keep the
// existing aperture logic for near props and the complete instance order.
const scene=await load('towers',Number(process.argv.find(a=>a.startsWith('seed='))?.slice(5)??8));
function run(world){
  const counts={};
  const cost=profile({...scene,world},'towers',{breakdown:({view,triangles,calls})=>{counts[view]=[triangles,calls]}});
  return {counts,bytes:cost.bufferBytes};
}
const after=run(scene.world),before=run({...scene.world,skylineVisibility:undefined});
assert.equal(after.bytes,before.bytes);
function summary(mask){
  let changed=0,views=0;
  const totals=[[0,0],[0,0]];
  for(const [k,b] of Object.entries(before.counts))if(mask.test(k)){
    const a=after.counts[k];
    views++;
    if(a[0]!==b[0]||a[1]!==b[1])changed++;
    assert(a[0]<=b[0]&&a[1]<=b[1],k);
    for(let i=0;i<2;i++){totals[0][i]+=b[i];totals[1][i]+=a[i]}
  }
  assert(changed>0&&totals[1][0]<totals[0][0]);
  console.log({changed,views,before:totals[0],after:totals[1]});
}
summary(/./);summary(/^lv/);summary(outside);
for(const key of ['lvdesk','lvlift','street','poster'])console.log(key,before.counts[key],after.counts[key]);
