// From capital run node chunk/audit/vale-journey.mjs.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {points,access} from './walk-access.mjs';
const scene=await load('suburb'),w=scene.world,h=w.interiors.find(f=>f.type==='home');
const {test,finish}=access(scene,h,w.interiors.filter(f=>['quick','grocery'].includes(f.type)||f===w.cottageHome));
const trips=w.districtTours;
assert.equal(trips.length,10);
const c=w.cottageHome;
assert(c?.upperRoute&&trips.some(t=>t.origin==='windowdesk'));
test('Porch to study',points(c,c.upperRoute),{from:c.y,to:c.y+c.upperFloor});
test('Porch to kitchen',points(c),{from:c.y,to:c.y});
for(const name of ['bedroom','bath','lounge','repair','records']){
  const route=c.serviceRoutes[name];
  test('Orchard '+name,points(c,route),{from:c.y,to:c.y+(route.at(-1)[2]??0)});
}
const move=scene.cameraCollision(scene.W);
for(const link of trips){
  const route=link.track.map(([x,z])=>[x,z]);
  const pad=link.origin==='seedbox'?w.infrastructure.find(d=>d.site===w.interiors.indexOf(h)):undefined;
  test(link.name,route,{from:link.track[0][2],to:link.track.at(-1)[2],pad});
  for(const rate of [24,60]){
    const cam={},goal={};let running=false,landed='',correction=0;
    w.tourState=active=>running=active;
    w.onInteriorView=key=>landed=key;
    w.previewDistrict(w.districtTours.indexOf(link),cam,goal);
    for(let n=0;running&&n<(link.metres/1.5+6)*rate;n++)w.advanceVisit(cam,goal,1/rate,(p,q)=>{
      const next=move(p,q);
      correction=Math.max(correction,Math.hypot(...next.map((x,i)=>x-q[i])));
      return next;
    });
    console.log(rate,landed,'peak correction',correction.toFixed(4));
    assert.equal(landed,link.target);
    assert(correction<.06);
  }
}
finish();
