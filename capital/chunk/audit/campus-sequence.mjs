// T-070. A desk check on frozen drawings and lease metadata only.
// From capital: node chunk/audit/campus-sequence.mjs [--save]
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {area,edges,intersect,segment,distance} from './campus-west-mesh.mjs';
const read=f=>JSON.parse(readFileSync(new URL('../../'+f+'.json',import.meta.url),'utf8'));
const data=read('research/campus-register'),plan=read('research/campus-density'),
      fits=read('chunk/shots/city/B14-fit/locations');
const {footprints,leases,totals}=data;
const order=['Housing','Block 7','Block 10','Court Walk','West lane','East lane','Collector','Block 24','Block 36','Block 43','Block 40'];
const prior=footprints.filter(t=>t.change[0].action==='retain');
assert.deepEqual(prior.map(t=>t.id),[1727,1746,1921,1923]);
const sites=footprints.filter(t=>!prior.includes(t));
for(const t of sites){
  assert(order.includes(t.change[0].group));
  if(t.change.length>1){
    assert([1673,2066].includes(t.id));
    if(t.id===2066)assert.deepEqual(t.change.map(u=>u.group),['Block 24','Collector']);
  }
}
const groups=order.map(group=>{
  const plots=sites.filter(t=>t.change[0].group===group);
  assert(plots.length);
  const lots=plots.map(t=>t.id),entries=leases.filter(l=>lots.includes(l.plot));
  for(const t of plots.filter(t=>t.lease))
    assert.equal(entries.filter(l=>l.lease===t.lease&&l.plot===t.id).length,1);
  const panels=entries.flatMap(l=>[l.sign.index,...(l.secondary||[])]);
  assert.equal(new Set(panels).size,panels.length);
  const homes=plots.filter(t=>['flats','walkup'].includes(t.apartment)).map(t=>t.id);
  return {group,lots,homes,panels,entries:entries.map(l=>({plot:l.plot,lease:l.lease,use:l.use,work:l.work,primary:l.sign.index,extra:l.secondary||[]}))};
});
const unique=(key,n)=>{
  const a=groups.flatMap(g=>g[key]);
  assert.equal(a.length,n,key);assert.equal(new Set(a.map(v=>v.lease??v)).size,n,key);
};
unique('lots',147);unique('homes',8);unique('panels',37);unique('entries',20);
assert.equal(totals.surveyedPlots-sites.length,412);
assert.equal(new Set(leases.map(l=>l.lease)).size,117);
const roll=Object.fromEntries(groups.map(g=>[g.group,g]));
for(const b of plan.blocks){
  assert.deepEqual([...roll['Block '+b.id].lots,...prior.filter(p=>b.old.includes(p.id)).map(t=>t.id)].sort((a,b)=>a-b),
    b.old.toSorted((a,b)=>a-b));
}
const arcade=plan.blocks.find(b=>b.id===10);
const round=n=>+n.toFixed(4);
const route=arcade.routes[0];
const entry=arcade.doors.map(t=>{
  const shop=leases.find(l=>l.lease===t.id),v=arcade.buildings[t.host];
  assert(distance(t.p,shop.point)<.001);
  const overlap=intersect(shop.bay,v.p);
  assert(overlap.length);
  const covered=Math.abs(area(overlap));
  assert(Math.abs(covered-shop.inTargetM2)<.003);
  const nearest=edges(v.p).map(e=>{
    const line=segment(e.a,e.b),f=line.along(t.p),hit=line.at(Math.max(0,Math.min(line.d,f)));
    return {p:hit.map(round),distance:round(distance(t.p,hit)),endRoom:round(Math.min(f,line.d-f))};
  }).sort((a,b)=>a.distance-b.distance)[0];
  assert(Math.abs(nearest.distance-shop.thresholdInside)<.002);
  const found=fits.inheritedFittings.find(s=>s.plot===shop.plot);
  assert(found&&found.count>0);
  return {plot:shop.plot,use:shop.use,work:shop.work,lease:shop.lease,marker:shop.point,nearest,
    outsideM2:round(Math.max(0,Math.abs(area(shop.bay))-covered)),fixtures:found.count,fixtureM2:round(found.m2)};
});
const labels=Object.fromEntries([36,52,63].map(slot=>[slot,leases.filter(l=>l.sign?.slot===slot).map(l=>l.plot)]));
const study={groups,retain:prior.map(t=>t.id),labels,site10:{entry,walkM:round(distance(...route.p)),width:route.width,head:route.overhead}};
// B23. Read only surveys. The B22 City demonstrator is never opened.
const f=read('research/campus-footprints');
const same=(a,b)=>assert.deepEqual(a.toSorted((x,y)=>x-y),b.toSorted((x,y)=>x-y));
const native=id=>footprints.find(q=>q.id===id);
same(f.court.oldPlotsUnderB7LowerSolids,roll['Court Walk'].lots);
same(f.arcade.original.map(t=>t.id),roll['Block 10'].lots);
same(f.arcade.corridor.native,roll['Block 10'].lots.filter(id=>id!==3902));
same(f.court.footprints.map(t=>t.id),roll['Court Walk'].lots);
same(f.walls.walkHosts,[1685,1698,1771,1812]);
same(f.walls.sites.map(t=>t.id),[...f.walls.nativeOnly,...f.walls.walkHosts]);
assert.equal(f.walls.records.length,54);assert.equal(f.walls.sites.length,48);
assert.equal(f.walls.nativeOnly.length,44);
for(const view of f.court.cameras.slice(0,2))assert.deepEqual(view.overOld,[1699]);
for(const a of [...f.court.leases,...f.arcade.leases,...f.walls.leased,...f.radio.leases]){
 const l=leases.find(t=>t.lease===a.lease);
 assert.equal(l.plot,a.plot);assert.equal(l.sign.slot,a.primary);assert.deepEqual(l.point,a.point);
}
for(const [drawer,plot] of [[f.diner,1710],[f.repair,1812],[f.linen,1771]]){
 same(drawer.envelope.overlapNative.map(t=>t.id),[plot]);
 assert(distance(leases.find(t=>t.plot===plot).point,drawer.handoff)<.001);
}
const homeIds=groups.flatMap(t=>t.homes);
const schedule=new Map([
 [2025,['1 · retain vinyl','West entry into stock room. Refit three objects. Keep old stock marker.']],
 [2028,['1 · retain counter','West entry to kitchen. Refit five objects. Protect apartment access.']],
 [1710,['2 · diner','Keep public entry through 1709. Land stock ramp on original kitchen marker.']],
 [1812,['2 · repair','Retain door, incline, workbench and level turn at the original marker.']],
 [1771,['2 · linen','Return from avenue below landing through the 1.70 m door. Keep home above.']],
 [1937,['0 · existing gallery','Leave B22 corner, service route, fascia and door intact.']],
 [1732,['Hold · repair','Keep west entry and marker intact. No bridge at street level.']]
]);
const answers=leases.map(l=>{
 const [phase,door]=schedule.get(l.plot)??['Retain','Keep native threshold, approach, sign positions and service clearance.'];
 return {plot:l.plot,lease:l.lease,use:l.use,job:l.work,at:l.point,phase,door,home:homeIds.includes(l.plot),wall:f.walls.leased.some(q=>q.lease===l.lease),
  primary:l.sign?.index??null,secondary:l.secondary??[]};
});
const adjacent=f.walls.outside25.flatMap(g=>g.leases.map(a=>({plot:g.plot,lease:a.id,use:a.use,job:a.work,at:[a.x,a.z],
 phase:'Retain outside campus',door:'Keep the native host, job door, sign and entry clear. No replacement behind the wall finish.'})));
assert.equal(adjacent.length,4);
assert.equal(new Set([...answers,...adjacent].map(l=>l.lease)).size,121);
const list=groups.flatMap(g=>g.lots).map(id=>{
 const area=native(id),group=area.change[0].group;
 const move=group==='Block 10'?1:group==='Court Walk'?2:0;
 const action=move?'Future refit '+move:group==='Block 7'||group==='Housing'?'Preserve joined B22':'Keep native';
 return {id,group,action,lease:area.lease??null,home:homeIds.includes(id),oldM2:area.oldM2};
});
// Each new bearing is an internal landing. Fit the link BETWEEN the
// measured facing edges, never into the existing walls as a second volume.
const radio=f.radio.bridge40,west=native(1732).p,east=native(1741).p;
const face=(p,z)=>{
 const cut=edges(p).filter(({a,b})=>(a[1]<=z)!==(b[1]<=z)).map(({a,b})=>a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]));
 assert.equal(cut.length,2);return cut.sort((a,b)=>a-b);
};
const impact=[west,east].map((p,i)=>{
 const hit=Math.abs(area(intersect(radio.socket,p)));
 assert(Math.abs(hit-radio.occupied[i].metres2)<.003);
 return round(hit);
});
const ends=[6009.4,6013].map(z=>[[face(west,z)[1],z],[face(east,z)[0],z]]);
const link=[...ends[0],...ends[1].toReversed()];
const landings=[-1,1].map((sign,i)=>{
 const [a,b]=ends.map(t=>t[i]),r=[a,b,[b[0]+sign*1.8,b[1]],[a[0]+sign*1.8,a[1]]];
 const overlap=intersect(r,[west,east][i]);
 assert(Math.abs(Math.abs(area(overlap))-Math.abs(area(r)))<.0001);
 if(i===0)assert(!intersect(r,leases.find(t=>t.plot===1732).bay).length);
 return r;
});
const occupied=footprints.filter(s=>{
 const q=intersect(s.p,link);
 return q.length&&Math.abs(area(q))>.00001;
});
assert.equal(occupied.length,0);
const short={impact,link,landings,span:ends.map(p=>round(distance(...p))),underside:6.4,top:10,depth:3.6,
 overrun:0,note:'Upper level only. No demolition or wider through route in this proposal. Retain native lower walls. Place returns inside the host rooms. Hold for headroom, structure and stair survey.'};
Object.assign(study,{list,answers,adjacent,homes:homeIds,short});
console.log('Hosts',list.length,'leases',answers.length,'adjacent',adjacent.length,'clear gap',short.span,'old impacts',impact);
console.table(groups.map(g=>[g.group,g.lots.length,g.entries.length,g.panels.length,g.homes.length]));
console.log(JSON.stringify(study.site10));
if(process.argv.includes('--save'))writeFileSync(new URL('../../research/campus-sequence.json',import.meta.url),JSON.stringify(study,null,2)+'\n');
