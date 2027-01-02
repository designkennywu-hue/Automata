// node chunk/audit/workshop-routes.mjs from capital/
// Ground access only. No simulated delivery, repairs or transfers.
import {strict as assert} from 'node:assert';
import {roundTrip} from './civic-routes.mjs';
import {load} from './load.mjs';

const m=await load('wall',8),{world:w,W}=m;
const hall=w.interiors.find(f=>f.type==='ops'),bay=w.interiors.find(f=>f.keys.includes('baydoor'));
assert(hall&&bay,'Missing dispatch hall or H5 west bay');
assert.equal(bay.property.use,'Workshop');
const move=m.cameraCollision(W);
const distance=(p,q)=>Math.hypot(...p.map((v,k)=>v-q[k]));
const at=([x,z])=>bay.local(x,z);
const crossing=[[372.3,6266.04],[372.3,6170.92],[365.85,6163.29],[365.85,6132.16]].map(at);
let failed=0;
function check(label,start,route,base){
  try{
    const path=[...start,...crossing,...route];
    const {offset,turnHeight}=roundTrip(m,bay,path,base);
    assert(Math.abs(turnHeight-bay.y)<.06,'Unexpected floor height');
    let eye,max=0,length=0,step=0;
    for(const [i,pos] of path.concat(path.slice(0,-1).reverse()).entries()){
      const v=i===0?pos:i<path.length?path[i-1]:path[2*path.length-1-i];
      const run=distance(v,pos),n=Math.max(1,Math.ceil(run/.069));
      if(i<path.length)length+=run;
      for(let j=1;j<=n;j++){
        const [x,z]=bay.at(...pos.map((t,k)=>v[k]+(t-v[k])*j/n));
        const y=W.floor(x,z,330.46,.175)+1.65;
        if(eye)step=Math.max(step,Math.abs(eye[1]-y));
        const target=[x,y,z];
        eye=move(eye??target,target);
        max=Math.max(max,distance(eye,target));
      }
    }
    assert(max<.06,'Eye deflection '+max);
    assert(step<.244,'Unexpected riser '+step);
    console.log(label,length.toFixed(2)+' m one way, return offset '+offset.toFixed(3)+' m, eye '+max.toFixed(3)+' m, step '+step.toFixed(3)+' m');
  }catch(error){failed++;console.error(label,error.message)}
}
check('dispatch to inspection',hall.route.slice().reverse().map(t=>at(hall.at(...t))).concat([at([380,6266.04])]),bay.route,hall.y);
for(const role of ['locker','charge']){
  const pad=w.infrastructure.find(p=>p.role===role&&hall.property.services.includes(p.id));
  assert(pad,role+' missing');
  const start=[[pad.x,pad.z],[pad.x,6266.04]].map(at);
  check(role+' to inspection',start,role==='locker'?bay.alternate:bay.route,pad.y);
  check(role+' to freight door',start,bay.freightRoute,pad.y);
}
for(const key of [...bay.keys,...bay.looks.map(l=>l.key)]){
  const {x,y,z}=w.shotsExtra[key],p=[x,y,z];
  assert(distance(p,move(p,p))<.025,'Blocked bookmark '+key);
}
for(const role of ['threshold','cargo shutter','intake scales','courier cradle','cowl rack','part bins',
  'strip bench','instrument bench','incoming totes','parts washer','drain rack','release lockers','delivery trolley']){
  assert(bay.property.fixtures.some(m=>m.role===role),'Missing '+role);
}
assert(failed===0,'Failed '+failed+' trip(s)');
