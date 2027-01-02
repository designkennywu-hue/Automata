// From capital/ run node chunk/audit/police-routes.mjs
// Check the physical visitor approaches, independently of the authored
// camera angles. Access does not establish hand reach or ticket processing.
import { strict as assert } from 'node:assert';
import { load } from './load.mjs';
import { roundTrip } from './civic-routes.mjs';

const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
let passed=0,failed=0,cameras=0;
for(const [name,station,side] of [
  ['city','city-8-charge',-1],
  ['suburb','suburb-8-charge',1],
  ['town','town-5-locker',-1]
]){
  const scene=await load(name),{world:w,W}=scene,move=scene.cameraCollision(W);
  const f=w.interiors.find(site=>site.type==='police');
  const pad=w.infrastructure.find(site=>site.id===station);
  assert(f && pad && w.interiors[pad.site]===f && f.property.services.includes(station),
    name+' missing police station or its assigned pad');
  assert(pad.machines.includes('prowl'),station+' no Prowl access');
  const start=f.local(pad.x,pad.z),[street,door,lobby,...through]=f.route;
  const entry=[start,[street[0],start[1]],door,lobby];
  const eyeAt=([u,v])=>{const [x,z]=f.at(u,v);return [x,f.y+1.65,z];};
  const shots=new Set([...f.keys,...f.looks.map(o=>o.key)]);
  assert(shots.has('intake') && shots.has('waiting'),name+' missing station views');
  for(const key of shots){
    const {x,y,z}=w.shotsExtra[key],eye=[x,y,z];
    assert(distance(eye,move(eye,eye))<=.025,name+' obstructed '+key);
    cameras++;
  }
  // Turn into the gap between the rear desk and divider. The center aisle
  // alone does not prove either the locker bank or writing bay can be used.
  for(const [label,branch] of Object.entries({
    counter:[[2.65*side,2.45],[2.65*side,1.9]],
    ledge:[[1.48*side,2.45],[1.48*side,1.9]],
    seating:[[-2.52*side,2.15],[-2.52*side,1.42]],
    lockers:[[0,-1.781],[2.46*side,-1.781]],
    writing:[[0,-1.70],[-2.51*side,-1.70]],
    rear:through
  })){
    try{
      const route=entry.concat(branch);
      const {offset}=roundTrip(scene,f,route,pad.y);
      assert(offset+scene.prowl.PROWL.radius<=pad.radius,'Incomplete return to '+station);
      // The camera test starts at the threshold. Only the machine starts
      // on the street pad, which can be below the accessible entrance ramp.
      const path=route.slice(2).map(eyeAt);
      let position=path[0],shift=0;
      for(const goal of path.slice(1).concat(path.slice(0,-1).reverse())){
        const origin=position,n=Math.ceil(distance(origin,goal)/.048);
        for(let j=1;j<=n;j++){
          const q=origin.map((value,k)=>value+(goal[k]-value)*j/n);
          position=move(position,q);
          shift=Math.max(shift,distance(position,q));
        }
      }
      assert(shift<=.06,'Eye correction '+shift.toFixed(3)+' m');
      console.log(name,label,'return offset',offset.toFixed(3),'m, eye correction',shift.toFixed(3),'m');
      passed++;
    }catch(e){failed++;console.error(name,label,e.message);}
  }
}
console.log({passed,failed,cameras});
process.exitCode=failed?1:0;
