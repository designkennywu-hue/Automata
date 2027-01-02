// From capital/ run node chunk/audit/thread-accepted.mjs [--controls].
// Source-only, no page build or screenshot. Keep the B3 camera file immutable.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {trial,flatOf} from './berth.mjs';
import {truth} from './truth.mjs';
import {threadWorkroom} from '../../src/chunk/thread-workroom.js';

const layout=JSON.parse(readFileSync(new URL('../../research/thread-options.json',import.meta.url))).layouts.find(o=>o.id==='B');
const L=await load('city',8),{world:w,W,B,prowl}=L,flat=flatOf(w),r=w.threadLane.workroom;
const near=L.cameraCollision(W);
assert(r,'Site guard rejected City seed 8');
const previous=w.data;
threadWorkroom(w);
assert.equal(w.data,previous);
threadWorkroom({seed:8});
threadWorkroom({seed:7,threadLane:{shop:w.threadLane.shop}});
assert.equal(w.data.length,w.copies*12);
const assigned=new Set();
for(const d of w.draws)if(d.tenant){
  assert(d.first+d.count<=w.copies&&d.count>0);
  for(let j=d.first;j<d.first+d.count;j++){
    assert(!assigned.has(j),'Reused draw row '+j);
    assigned.add(j);
  }
}

// Survey axes start at the original wall centre. +v extends indoors.
const at=(u,v)=>r.at(u-1.8995,v-r.depth/2);
const length=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
function walk(points,start,target){
  const full=[...points,...points.slice(0,-1).reverse()];
  let prev,y=start,maximum=0,shift=0,metres=0,samples=0,up=0,down=0;
  for(let j=1;j<full.length;j++){
    const [a,b]=full[j-1],[c,d]=full[j],segment=Math.hypot(c-a,d-b),n=Math.ceil(segment/.01);
    metres+=segment;
    for(let i=0;i<=n;i++){
      const x=a+(c-a)*i/n,z=b+(d-b)*i/n;
      const h=W.floor(x,z,y,.19),eye=[x,h+1.65,z];
      assert(Math.abs(h-y)<.17,'Unexpected step of '+(h-y)+' m');
      if(h-y>.12)up++;
      if(y-h>.12)down++;
      maximum=Math.max(maximum,Math.abs(h-y));
      B.select(eye);
      // Allow the next tread inside toe radius. Check the centre from
      // 7 cm up and the full 56 cm body from knee height to the head.
      assert(!prowl.wall(B,[x,h+1.50,z],.28,h)&&!W.solid(x,z,h+.07,h+1.78),'Walk blocked at '+flat.local(x,z));
      prev=near(prev||eye,eye);
      shift=Math.max(shift,length(prev,eye));
      y=h;samples++;
    }
    if(j===points.length-1)assert(Math.abs(y-target)<.01,'Wrong arrival floor '+y);
  }
  assert(Math.abs(y-start)<.01&&shift<.001,JSON.stringify({start,y,shift}));
  return {metres,samples,maximum,shift,up,down};
}
const stair=walk([[-3.07,-3.309],[-3.07,-2.014],[2.952,-2.014],[2.952,2.32]]
  .map(q=>at(...q)),flat.y-.08,r.y);
assert(stair.up===23&&stair.down===23);
const top=flat.y+flat.upperFloor;
const desk=walk([[1.954,2.574],[1.954,.506],...layout.walk,layout.stand].map(q=>flat.at(...q)),top,top);
const eyes={};
for(const [key,p] of Object.entries(layout.poses)){
  const cam=w.shotsExtra[key];
  for(const [field,value] of Object.entries(p))
    assert(typeof value==='number'?Math.abs(cam[field]-value)<.00001:cam[field]===value,key+' '+field);
  const eye=[cam.x,cam.y,cam.z];
  eyes[key]=eye;
  assert(length(near(eye,eye),eye)<.001,'Displaced eye '+key);
}
const seat=eyes['deskB-seat-day'],stand=eyes['deskB-stand-day'];
const chair=length(near(stand,seat),seat);
assert(chair<.001);
for(const id of ['windowdesk','threadseat','threadglance','threadhelm']){
  const {x,y,z}=w.shotsExtra[id],eye=[x,y,z];
  assert(length(near(eye,eye),eye)<.025,'Collision at '+id);
}
const view=truth(L,[],true);
function sight(eye){
  let inside=0,garment=0,samples=0;
  for(let i=0;i<=50;i++)for(let j=0;j<=22;j++){
    const [x,z]=at(.40+i*.06,.05),d=[x-eye[0],flat.y+4.41+j*.06-eye[1],z-eye[2]],range=Math.hypot(...d);
    const hit=view.ray(eye,d.map(x=>x/range),range+4);
    assert(hit,'Hole behind the workroom');
    samples++;
    if(hit.t<range)continue;
    inside++;
    if(['inBlazer','inShirt','inRevers','inFittingCurtain'].includes(hit.b.name))garment++;
  }
  assert(inside>samples*.70&&garment>300);
  return {inside,garment,samples};
}
const sightlines={seat:sight(seat),stand:sight(stand)};
// Replay the actual lamp upload and compare only the new local contribution
// on the facing tile. Screen luminance still needs a rendered comparison.
const lights=w.lights.slice();
const write=(bytes,data)=>lights.set(data,bytes/4);
function sky(level){
  w.air({sky:level},{sky:level},seat,1);
  w.lamps(seat,write);
  const start=lights.length-Math.max(...w.interiors.map(f=>f.lights.length));
  assert(flat.lights.every((v,i)=>lights[start+i]===v));
  const [x,z]=at(.11,-.113),y=flat.y+5.381;
  let gain=0;
  for(let k=start-24;k<start;k+=12){
    const dx=lights[k]-x,dy=lights[k+1]-y,dz=lights[k+2]-z,dist=Math.hypot(dx,dy,dz);
    const nl=-(dx*Math.sin(r.a)+dz*Math.cos(r.a))/dist;
    const weight=Math.max(0,1-(dist/lights[k+3])**2);
    assert(dy>0&&nl>0);
    gain+=nl*weight**2*(.2126*lights[k+4]+.7152*lights[k+5]+.0722*lights[k+6])/(Math.PI*(dist**2+lights[k+7]));
  }
  return gain;
}
const gain=[.55,1.15,1.75,.55].map(sky);
assert(gain[0]===0&&gain[3]===0&&gain[1]>0&&gain[1]<gain[2]);
const runs=[];
for(const dt of [1/60,1/120])for(const shift of [-.06,0,.06])for(const angle of [-3,0,3])
  runs.push(trial(L,{dt,shift,angle}));
const visit=trial(L,{to:'desk',stop:layout.stop});
assert(visit.success&&runs.every(t=>t.success));
const peak=k=>Math.max(...runs.map(r=>r[k]));
const parking={returns:runs.length,worstOffset:peak('offset'),worstYaw:peak('yawError'),peakPush:peak('peakPush'),deskOffset:visit.offset,deskYaw:visit.yawError};
console.log(JSON.stringify({copies:w.copies,stair,desk,chair,sightlines,gain,parking},(k,x)=>typeof x==='number'?+x.toFixed(6):x,2));
if(process.argv.includes('--controls')){
  for(const [name,map] of [['city',7],['towers',8]]){
    const {world}=await load(name,map);
    assert(!world.threadLane?.workroom&&!world.shotsExtra['deskB-seat-day']);
    console.log(name,map,'unchanged by workroom');
  }
}
