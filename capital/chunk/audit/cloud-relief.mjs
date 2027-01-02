// From capital run node chunk/audit/cloud-relief.mjs. The tests use the
// triangulated ground at the vehicle wrap plane, not the analytic surface.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
const {world:w}=await load('towers',8);
const {mouths,plots,roads}=w.valley;
assert.deepEqual([mouths.length,plots.length,roads.length],[6,502,121]);
const {min,max,abs,hypot}=Math;
const results=[];
for(const p of mouths){
  const height=(s,u)=>w.plan.ground.at(p.x+s*p.dx+u*p.dz,p.z+s*p.dz-u*p.dx).y-p.y;
  const top=(p.kind==='rail'?7.7:10.45)+2;
  let buried=Infinity,ledge=Infinity,inner=Infinity,slope=0,count=0;
  // Keep the service platforms open but put soil behind the retaining walls.
  for(const sign of [-1,1])for(let s=-46;s<=-19;s+=.25){
    const edge=p.half+max(0,-s-18)*.32;
    inner=min(inner,-height(s,sign*(edge+2.3)));
    ledge=min(ledge,height(s,sign*(edge+4.35)));
    count+=2;
  }
  // The last fans stand above the leading roof. The back edge of that roof
  // must lie under the hill across its full width.
  for(let u=-(p.half+3.75);u<=p.half+3.75;u+=.25){
    buried=min(buried,height(33.9,u)-top);count++;
  }
  // Measure 10 m rises outside the retaining walls on both shoulders.
  // A regression to the old capsule cuts gives slopes of over 2 m per m.
  for(const sign of [-1,1])for(let t=40;t<=140;t+=2){
    slope=max(slope,abs(height(-16,t*sign)-height(-16,(t-10)*sign))/10);
    count+=2;
  }
  const row={kind:p.kind,x:Math.round(p.x),count,inner,ledge,buried,slope};
  results.push(row);
  console.log(p.kind,row.x,'inner gap',inner.toFixed(2),'outer shoulder',ledge.toFixed(2),
    'cover',buried.toFixed(2),'steepest 10m rise',(slope*10).toFixed(2));
}
for(const r of results){
  assert(r.inner>.1,'Terrain breaches a service path at '+r.x);
  assert(r.ledge> -6,'Retaining wall detached from shoulder at '+r.x);
  assert(r.buried>1,'Roof exposed at rear of tunnel '+r.x);
  assert(r.slope<1.3,'Abrupt terrain cut through ridge at '+r.x);
}
for(const key of ['wingwall','trackside','viaduct','ravine']){
  const {x,y,z}=w.shotsExtra[key];
  assert(y>w.plan.ground.at(x,z).y,'Camera under ground '+key);
  assert(mouths.some(p=>hypot(x-p.x,z-p.z)<211),'Camera detached '+key);
}
const tiles=w.draws.filter(d=>d.mesh.startsWith('landCloud'));
assert(tiles.length&&tiles.every(d=>w.data[d.first*12+7]===(12|16|64)));
console.log(results.reduce((n,r)=>n+r.count,0),'samples,',tiles.length,'terrain tiles');
