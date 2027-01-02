// From capital/ run node chunk/audit/civic-routes.mjs [square wall ...] [--seed=8]
// An access check. No claims about charging, handing off cargo or operating tools.
import { strict as assert } from 'node:assert';
import { pathToFileURL } from 'node:url';
import { load } from './load.mjs';

// Each role is a required connection. Keep the itinerary fixed so a broken
// connector can't be hidden by falling back to a different successful route.
const visits={
  oldtown:{wine:['charge'],pottery:['locker']},
  under:{noodles:['charge','locker']},
  square:{archive:['charge'],records:['locker'],reading:['charge']},
  wall:{ops:['charge','locker']},
  monument:{bank:['charge','locker']},
  coast:{marine:['charge'],supply:['locker']}
};
function journey(f,pad){
  const start=f.local(pad.x,pad.z), [u,v]=start, [street,...doorway]=f.route;
  assert(doorway.length>=2 && doorway.at(-1)[1]<-2,'Rear stop missing');
  // The Garrison locker is across the service trench. Cross on the metal
  // plate before turning down the approach. Coast has pottery by the quay.
  if(f.type==='ops' && pad.role==='locker')
    return [start,[u,15.96],[street[0],15.96],...f.route];
  if(f.type==='marine')return [start,...f.route];
  return [start,[street[0],v],...doorway];
}

export function roundTrip({W,B,prowl:{createProwl,prowl,PROWL}},f,route,base=f.y){
  const points=route.map(q=>f.at(...q));
  const [x,z]=points[0], [a,b]=points[1], h=W.floor(x,z,base+.1,.19);
  assert(Math.abs(h-base)<.245,'Starting height disagrees with floor');
  const p=createProwl([x,h+PROWL.stand,z],[0,0,0],Math.atan2(x-a,z-b),true);
  let top=h,turnHeight,turnPoint;
  const distance=(X,Z)=>Math.hypot(p.p[0]-X,p.p[2]-Z);
  const local=(X,Z)=>f.local(X,Z).map(c=>c.toFixed(2)).join(', ');
  // Simulate the same uninterrupted body both ways, including the turn at
  // the rear of the room. No teleport, jump, sprint or reset at waypoints.
  const outAndBack=points.slice(1).concat(points.slice(0,-1).reverse());
  for(const [i,[X,Z]] of outAndBack.entries()){
    let ticks=Math.ceil((7+distance(X,Z))*120);
    while(ticks-- > 0){
      B.select(p.p);
      const r=distance(X,Z), look=Math.atan2(p.p[0]-X,p.p[2]-Z);
      prowl(p,{f:r<.35?0:Math.min(1,.43+1.28*r),r:0,low:true,look,sport:false,jump:false},B,1/120);
      if(!p.grip || p.hit>0 || !p.p.every(Number.isFinite))
        throw Error('Lost support or hit geometry near '+local(p.p[0],p.p[2]));
      top=Math.max(top,p.floor);
      if(distance(X,Z)<.35 && Math.hypot(p.v[0],p.v[2])<.05)break;
    }
    if(ticks<0)throw Error('Stopped at '+local(p.p[0],p.p[2])+' heading for '+local(X,Z));
    if(i===points.length-2){
      turnHeight=p.floor;
      turnPoint=f.local(p.p[0],p.p[2]);
    }
  }
  const offset=distance(x,z);
  assert(offset<.35 && Math.abs(p.floor-h)<.245,'Missed return point');
  return {offset,rise:top-h,turnHeight,turnPoint};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)await main(process.argv.slice(2));
async function main(args){
  const names=args.filter(s=>!s.startsWith('--seed='));
  const seed=Number(args.find(s=>s.startsWith('--seed='))?.slice(7)??8);
  assert(Number.isSafeInteger(seed),'Expected an integer seed');
  let trips=0, cameras=0, failed=0;
  for(const name of names.length?names:Object.keys(visits)){
    assert(Object.hasOwn(visits,name),'Unsupported district '+name);
    const scene=await load(name,seed), {world:w}=scene, move=scene.cameraCollision(scene.W);
    for(const [type,roles] of Object.entries(visits[name])){
      const f=w.interiors.find(s=>s.type===type);
      assert(f,name+' missing '+type);
      for(const key of [...f.keys,...f.looks.map(o=>o.key)]){
        const {x,y,z}=w.shotsExtra[key], eye=[x,y,z], q=move(eye,eye);
        const shift=Math.hypot(q[0]-x,q[1]-y,q[2]-z);
        if(!(shift<=.025)){failed++;console.error(name,key,'camera correction',shift);}
        cameras++;
      }
      const pads=w.infrastructure.filter(s=>f.property.services.includes(s.id));
      assert.deepEqual(pads.map(s=>s.role).sort(),[...roles].sort(),name+' '+type+' service list');
      for(const pad of pads){
        try{
          assert(pad.machines.includes('prowl'),'Prowl unavailable at this pad');
          assert.equal(w.interiors[pad.site],f,'Mismatched address');
          const {offset}=roundTrip(scene,f,journey(f,pad),pad.y);
          assert(offset+scene.prowl.PROWL.radius<=pad.radius,'Missed return pad');
          console.log(pad.id,f.title,'returned within',offset.toFixed(3),'m of centre');
          trips++;
        }catch(e){failed++;console.error(pad.id,e.message);}
      }
    }
  }
  console.log({seed,trips,cameras,failed});
  process.exitCode=failed?1:0;
}
