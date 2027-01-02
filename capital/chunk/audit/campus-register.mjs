// Offline register, run from capital/ with node chunk/audit/campus-register.mjs.
// --refresh refreshes first-party data only from the City atlas in memory.
// Normal runs never load a world.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {area,edges,rect,holds,middle} from '../../src/fabric.js';
import {cityLeases,merchantKerb} from '../../src/chunk/city-blocks.js';

const read=p=>JSON.parse(readFileSync(p,'utf8'));
const file='research/campus-register.json';
const {survey:s}=read('research/court-refits.json');
const design=read('research/campus-density.json');
const b7=read('chunk/shots/city/B7/survey.json');
const b5=read('chunk/shots/city/B5/survey.json');
const west=read('chunk/shots/city/B10-west/checks.json');
const opt=read('research/district-options.json')[0];
const d=opt.north.find(q=>q.k===25);
const hooks=read('src/chunk/city-hooks.json');
const {abs,min,max,hypot,sin,cos,round}=Math;
const n=(v,k=3)=>+v.toFixed(k);
const pt=p=>p.map(v=>n(v,4));
const dist=([x,z],[u,v])=>hypot(x-u,z-v);
const sum=a=>a.reduce((u,v)=>u+v,0);
const oriented=p=>area(p)>0?p:p.toReversed();
const at=([x,z],a)=>(u,v)=>[x+u*cos(a)+v*sin(a),z+v*cos(a)-u*sin(a)];
const court=at(b7.origin,b7.angle);
const asWorld=p=>p.map(q=>court(...q));
const walk=b7.displaced.map(t=>({id:t.id,p:asWorld(t.p),h:t.height,kind:t.kind}));
assert.deepEqual(b7.displaced,b5.displaced);

// Preserve unrounded source rectangles from the previous cache only for
// plots absent or already clipped in the 2a survey. All inputs are data.
const laneCorners=[2107,2109];
const extra=new Set([...s.lanes,...laneCorners]);
const brand=['freshway','cornerProduce','dispatch','willow'];
async function supplemental(){
  if(!process.argv.includes('--refresh'))return read(file).source;
  assert(!process.env.BIOME_JOB_SEED,'Capture the default world');
  const {P,specials,plots,w}=await import('./city-atlas.mjs');
  const infra=w.infrastructure.map(({x,y,z,radius,id,width,depth,yaw,role})=>({x,y,z,radius,id,width,depth,yaw,role}));
  const places=w.places.filter(([,x,z])=>holds(s.boundary,x,z));
  const tours=w.districtTours.map(({name,track})=>({name,points:track.length,zMin:n(min(...track.map(p=>p[1])))}));
  const rooms=w.interiors.map(f=>{
    const {id,title,housing,x,z,fixtures,services}=f.property;
    const path=(f.route??[]).map(([u,v])=>f.at(u,v));
    const coords=[[x,z],...fixtures.map(q=>[q.x,q.z]),...path];
    return {id,title,housing,at:pt([x,z]),services,fixtures:fixtures.length,path:path.length,
      zMin:n(min(...coords.map(q=>q[1])))};
  });
  const frontages=[];
  for(let i=0,D=w.data;i<D.length;i+=12)if(D[i+7]===71&&holds(s.boundary,D[i],D[i+2]))
    frontages.push([D[i],D[i+2],D[i+1],D[i+3],D[i+4],D[i+6],D[i+11]].map(v=>n(v,5)));
  const housing=P[25].housing,parks=specials.filter(t=>t.k===25);
  const candidates=plots.map((t,id)=>({...t,id})).filter(t=>t.k===25);
  const flats=[];
  // Match the first upper plaster box of apartments(), including 1 m
  // setback above an arcade. These shells carry no household IDs.
  for(const r of w.draws)if(r.mesh==='box'&&!r.mover&&!r.tenant){
    const D=w.data;
    for(let i=r.first*12;i<(r.first+r.count)*12;i+=12){
      if(D[i+7]!==9||D[i+5]<3.09||abs(D[i+5]/3.1-round(D[i+5]/3.1))>.0001)continue;
      if(!holds(s.boundary,D[i],D[i+2]))continue;
      const step=abs(D[i+1]-13.48)<.05?0:abs(D[i+1]-14.38)<.05?1:null;
      if(step==null)continue;
      const match=candidates.find(t=>abs(t.b-D[i+4])<.001&&abs(t.d-step-D[i+6])<.001&&
        dist(at([t.x,t.z],t.a)(0,step/2),[D[i],D[i+2]])<.001);
      if(match)flats.push({plot:match.id,form:step?'flats':'walkup'});
    }
  }
  assert.equal(new Set(flats.map(t=>t.plot)).size,flats.length);
  const coverage={plots:plots.length,properties:w.properties.length,places:w.places.length,retail:w.retail.length,
    rooms:w.interiors.length,tours:tours.length,infrastructure:infra.length,relays:w.relays.map(r=>[r.id,r.x,r.z])};
  const samples=w.H.lines.map(({xz,kind,half})=>{
    const visits=xz.filter(([x,z])=>z<=6150&&z>=5730&&x>=-1000&&x<=-30);
    return {kind,half,candidates:visits.length};
  }).filter(r=>r.candidates);
  assert.equal(plots.length,4027);
  assert.deepEqual(P[25].p,s.boundary);
  const tenancies=w.retail.filter(t=>holds(s.boundary,t.x,t.z));
  assert.deepEqual(tenancies,s.leases);
  const views={};
  for(const use of brand){
    const options=w.retail.filter(t=>t.use===use).sort((a,b)=>b.width-a.width);
    for(const [i,t] of options.entries())if(tenancies.includes(t))views[t.id]='shop-'+use+(i?i+1:'');
  }
  const copy=id=>({id,p:plots[id].poly,h:plots[id].height});
  const lots=[...extra].map(copy);
  const offsite=[535,636,637,638,639,640].map(copy);
  const orig=[...s.keep.filter(t=>!extra.has(t.id)),...walk,...lots];
  for(const t of orig){
    const p=plots[t.id].poly;
    assert(t.p.every(a=>p.some(b=>dist(a,b)<.001)),'plot drift '+t.id);
  }
  return {from:'City seed 8 via city-atlas.mjs',coverage,lots,offsite,views,infra,rooms,tours,places,housing,parks,frontages,samples,flats};
}
const source=await supplemental();
const lots=[...s.keep.filter(t=>!extra.has(t.id)),...walk,...source.lots].sort((a,b)=>a.id-b.id);
const host=id=>lots.find(t=>t.id===id);
assert.equal(lots.length,559);
assert.equal(new Set(lots.map(q=>q.id)).size,lots.length);
assert.equal(s.leases.length,117);
const signed=(e,[x,z])=>(x-e.a[0])*e.in[0]+(z-e.a[1])*e.in[1];
function clip(p,q){
  // No minimum edge cutoff. Millimetre-scale clips matter at the kerb.
  for(const e of edges(oriented(q))){
    let points=[];
    for(const [i,a] of p.entries()){
      const b=p[(i+1)%p.length],u=signed(e,a),v=signed(e,b);
      if(u>=0)points.push(a);
      if(u*v<0)points.push(a.map((m,k)=>m+u/(u-v)*(b[k]-m)));
    }
    p=points;
  }
  return p;
}
const intersect=(p,q)=>abs(area(clip(p,q)));
const across=(p,q,r,l=r)=>{
  const e=edges([p,q])[0];
  const shift=(p,d)=>p.map((a,k)=>a+d*e.in[k]);
  return [shift(p,-r),shift(q,-r),shift(q,l),shift(p,l)];
};
const shiftedAreas=d.roads.map(({route})=>across(...route,3));
const axis=across(...s.junctions,5.5);
const openings=opt.gaps.filter(g=>g.cell===25).map(g=>{
  const [x,z]=g.centre,lot=lots.find(t=>dist(middle(t.p),[x,z])<.001);
  assert(lot); return {id:lot.id,p:g.poly};
});
const entries=new Map();
function flag(id,group,action,detail){
  const row=entries.get(id)??{id,change:[]};
  row.change.push({group,action,...detail});entries.set(id,row);
}
for(const q of walk)flag(q.id,'Court Walk','replace',{old:q.kind});
for(const b of design.blocks)for(const id of b.old)flag(id,'Block '+b.id,b.kept.includes(id)?'retain':'replace');
for(const [i,p] of shiftedAreas.entries()){
  for(const q of lots){
    const a=intersect(q.p,p);
    if(a>1e-6){
      assert(extra.has(q.id),'Unlisted lane overlap '+q.id);
      flag(q.id,i?'East lane':'West lane',laneCorners.includes(q.id)?'trim':'refit',{loss:n(a,5)});
    }
  }
}
for(const q of west.corners)flag(q.id,'Collector',q.id===2066?'included on 24':'trim',{loss:q.m2==null?null:n(q.m2,5)});
for(const q of openings)flag(q.id,'Housing','ground opening',{loss:n(intersect(host(q.id).p,q.p))});
assert.equal(entries.size,151);
const replacements=new Map(walk.map(t=>[t.id,b5.boxes.filter(q=>q.id===t.id&&q.y===0&&q.h>=2.85).map(q=>asWorld(rect(q.u0,q.u1,q.v0,q.v1)))]));
for(const b of design.blocks)for(const t of b.doors)replacements.set(t.id,[b.buildings[t.host].p]);
for(const t of design.shops)replacements.set(t.leaseId,[t.footprint]);
const portals=design.shops.map(t=>t.leaseId);
const same=(a,b)=>abs(a-b)<1e-5;
const signs={ceramics:47,vinyl:49,press:42,linen:15,gallery:46,repair:63,radio:44,drill:43,diner:36,bakery:33,counter:1,produce:3,espresso:45,willow:33,dispatch:50,freshway:57,cornerProduce:'fruit'};
const records=[];
for(const t of s.leases){
  const door=[t.x,t.z],L=t.width,small=brand.includes(t.use);
  const clearance=!small&&t.type==='shop'&&L>8.5&&t.depth>5.2?1.84:1.27;
  const matches=[];
  for(const lot of lots){
    if(!same(dist(lot.p[0],lot.p[1]),L))continue;
    // A rear-facing slab tenant can face the opposite long side.
    for(const i of [0,2]){
      const e=edges(lot.p)[i],depth=signed(e,door);
      const u=(door[0]-e.m[0])*e.t[0]+(door[1]-e.m[1])*e.t[1];
      if(!same(abs(u),L/2-clearance)||(!same(depth,0)&&!same(depth,2.6)))continue;
      matches.push({lot,e,u,arcade:depth>1});
    }
  }
  if(matches.length!==1)console.log('Unmatched',t.id,t.use,L,matches.length);
  assert.equal(matches.length,1,t.id);
  const {lot,e,u,arcade}=matches[0],flip=-Math.sign(u),start=arcade?3.2:.6;
  const front=(x,z)=>e.m.map((q,k)=>q+e.t[k]*x+e.in[k]*z);
  const bay=rect(-L/2,L/2,start,start+t.depth).map(p=>front(...p));
  assert(abs(intersect(bay,lot.p)-L*t.depth)<1e-4);
  const width=small?2.02:arcade?2.14:1.91;
  const signU=small?0:(L-width-1)*.35*flip;
  const signV=small?start+(arcade?-.24:-1.46)-.109:arcade?start-.18:-.83;
  const panel=front(signU,signV);
  const plateHalf=small?.0235:.0335;
  const plate=rect(signU-width/2,signU+width/2,signV-plateHalf,signV+plateHalf).map(q=>front(...q));
  const apron=rect(u-.65,u+.65,start-2.2,start+.13).map(q=>front(...q));
  const change=entries.get(lot.id);
  const target=replacements.get(t.id)??replacements.get(lot.id);
  const overlap=target?sum(target.map(p=>intersect(p,bay))):null;
  const cuts=[...openings.filter(o=>o.id===lot.id).map(q=>q.p),...shiftedAreas,axis];
  const cutsOn=shape=>sum(cuts.map(q=>intersect(shape,q)));
  const offset=target?min(...target.map(p=>max(...edges(p).map(e=>-signed(e,door))))):null;
  const row={lease:t.id,plot:lot.id,use:t.use,work:t.work,point:pt(door),bay:bay.map(pt),arcade,
    sign:{slot:t.use==='bistro'?(t.type==='cafe'?45:5):signs[t.use],at:pt(panel)},
    ...(source.views[t.id]?{view:source.views[t.id]}:{}),
    oldM2:n(L*t.depth),cutsM2:n(cutsOn(bay),4),approachCut:n(cutsOn(apron),4),signCut:n(cutsOn(plate),4)};
  assert(row.sign.slot!==undefined);
  if(change)change.lease=t.id;
  if(target){
    row.inTargetM2=n(overlap);row.thresholdInside=n(-offset);
    row.treatment=portals.includes(t.id)?'B10 refit':change.change[0].action==='retain'?'retained':'resurvey';
  }else if(change)row.treatment=change.change[0].action;
  records.push(row);
}
assert.equal(new Set(records.map(r=>r.plot)).size,records.length);

const access=[...openings.map(t=>t.p),...shiftedAreas,axis];
const deck=across(...s.junctions,3.8);
const courtLocal=([x,z])=>at([0,0],-b7.angle)(x-b7.origin[0],z-b7.origin[1]);
const frontageUsed=new Set();
for(const r of records){
  if(r.sign.slot!=='fruit'){
    const slot=source.frontages.findIndex(t=>dist(r.sign.at,t)<.001&&t[6]===r.sign.slot);
    assert(slot>=0&&!frontageUsed.has(slot),'Wrong sign for '+r.lease);
    frontageUsed.add(slot); r.sign.index=slot;
  }
  if(walk.some(w=>w.id===r.plot)){
    const t=s.leases.find(t=>t.id===r.lease);
    const [u,v]=courtLocal([t.x,t.z]);
    r.B7={uv:pt([u,v]),occupancy:b7.boxes.filter(q=>q.y<2.85&&q.y+q.h>.1&&u>q.u0&&u<q.u1&&v>q.v0&&v<q.v1)
      .map(q=>[q.id,q.y,q.h])};
  }
}
const unlinked=[],impactedSigns=[];
for(const [i,t] of source.frontages.entries()){
  const [x,z,y,a,b,d]=t;
  if(!frontageUsed.has(i)){
    const hosts=records.filter(r=>holds(r.bay,x,z));
    if(hosts.length===1)(hosts[0].secondary??=[]).push(i);
    else unlinked.push(i);
  }
  const p=rect(-b/2,b/2,-d/2,d/2).map(q=>at([x,z],a)(...q));
  const cuts=access.filter(s=>intersect(p,s)>1e-6);
  if(cuts.length){
    const shop=records.find(r=>r.sign.index===i||r.secondary?.includes(i));
    impactedSigns.push({index:i,plot:shop?.plot,bottom:y,slot:t[6],kind:shop?.sign.index===i?'primary':'secondary',
      footprint:n(sum(cuts.map(q=>intersect(p,q))),5),onCarriageway:n(intersect(p,deck),5)});
  }
}
const places=source.places.map(([name,x,z,view])=>{
  const p=[x,z],shop=records.find(r=>dist(r.point,p)<.001);
  const old=lots.filter(t=>holds(t.p,x,z)).map(t=>t.id);
  const areas=design.blocks.filter(b=>b.old.some(id=>old.includes(id))).map(t=>t.id);
  const encroached=access.map((q,i)=>holds(q,x,z)?i:null).filter(i=>i!=null);
  return {name,point:pt(p),view,lease:shop?.lease,plot:shop?.plot??old[0],areas,encroached};
});
const footprints=Array.from(entries.values(),r=>{
  const p=host(r.id).p;
  const housing=source.housing.map((g,i)=>intersect(p,g)>1e-5?i:null).filter(i=>i!==null);
  const apartment=source.flats.find(t=>t.plot===r.id)?.form??(openings.some(q=>q.id===r.id)?'slab':undefined);
  return {...r,oldM2:n(abs(area(p))),housing,apartment,p:p.map(pt)};
}).sort((a,b)=>a.id-b.id);
const edge=max(...s.boundary.map(p=>p[1]));
const minGap=z=>n(min(...z)-edge);
const clear={
  sites:minGap(cityLeases.map(q=>q[2])),
  offsiteLots:minGap(source.offsite.flatMap(t=>t.p.map(q=>q[1]))),
  interiors:minGap(source.rooms.map(t=>t.zMin)),
  tours:minGap(source.tours.map(t=>t.zMin)),
  pads:minGap(source.infra.map(t=>t.z-hypot(t.width,t.depth)/2)),
  relays:minGap(source.coverage.relays.map(t=>t[2])),
  kerbs:minGap([6879.72985-21,6991.47465-23])
};
assert(merchantKerb(...at([181.83411,6879.72985],.082439281)(-26.47,0),0));
assert(merchantKerb(...at([242.16715,6991.47465],3.207375946)(-20,-14),0));
assert(Object.values(clear).every(g=>g>0));
const jobs=[];
for(const {jobSeed,rooms} of hooks.variants)for(const t of rooms){
  const local=at([t.origin.x,t.origin.z],t.yaw);
  const {service,threshold}=t;
  const points=[[service.x,service.z],[threshold.x,threshold.z],...t.items.map(q=>local(q.u,q.v))];
  const pad=source.infra.find(p=>p.id===service.id);
  assert(pad&&dist([pad.x,pad.z],points[0])<.001);
  assert(source.rooms.some(r=>r.id===t.id&&r.services.includes(service.id)));
  for(const stop of t.stops){
    const path=stop.route.map(q=>local(...q));
    assert(dist(path[0],points[0])<.002);
    assert(dist(path.at(-1),local(stop.u,stop.v))<.002);
    points.push(...path);
  }
  const gap=minGap(points.map(p=>p[1]));
  assert(gap>0);
  jobs.push({jobSeed,id:t.id,service:service.id,items:t.items.length,trips:t.stops.length,gap});
}

const flagged=records.filter(r=>r.treatment&&r.treatment!=='retained');
const totals={
  surveyedPlots:lots.length,touchedOrRetained:footprints.length,
  touched:footprints.filter(r=>r.change.some(c=>c.action!=='retain')).length,
  frontageLeases:records.length,likelyApartmentShells:source.flats.length,
  affected:flagged.length,affectedPrimary:flagged.filter(r=>r.sign.index!=null).length,
  affectedSecondary:sum(flagged.map(r=>r.secondary?.length||0)),
  namedMarkers:places.length,signs:source.frontages.length,primary:frontageUsed.size,
  arms:Object.keys(west.trips).length,cleanupTrips:sum(jobs.map(t=>t.trips)),
  affectedBayCutsM2:n(sum(records.filter(r=>r.treatment==='ground opening').map(r=>r.cutsM2)),4)
};
assert.equal(totals.touched,147);
assert.equal(totals.affected,20);
assert.equal(totals.cleanupTrips,39);
assert.equal(unlinked.length,0);
assert.deepEqual(impactedSigns.map(t=>t.plot).sort(),[1674,1676,1861,1973,2091]);
assert.deepEqual(records.filter(t=>t.thresholdInside<0).map(t=>t.plot),[1812]);
assert.deepEqual(places.filter(p=>flagged.some(r=>r.plot===p.plot)).map(p=>p.name),['Neighborhood diner 11']);
assert.deepEqual(records.filter(t=>t.B7).map(t=>t.plot),[1710,1771,1812]);
assert.deepEqual(openings.map(t=>t.id),[1673,1673,1674,1675,1676,1677]);
for(const t of design.blocks.flatMap(b=>b.doors)){
  const r=records.find(q=>q.lease===t.id);
  assert(r&&dist(r.point,t.p)<.001&&r.thresholdInside>=0);
}
const roads={walk:walk.map(t=>t.id),openings,lanes:shiftedAreas,axis,
  west:{shifts:design.westJunction.shifts,remove:design.westJunction.remove,road:west.road,
    trips:Object.keys(west.trips)}};
const register={format:'City 8, x/z metres. index into source.frontages = [x,z,yBottom,yaw,width,depth,slot]. encroached and housing indices start at zero.',totals,clear,jobs,roads,places,footprints,leases:records,impactedSigns,source};
writeFileSync(file,JSON.stringify(register)+'\n');
console.log(totals);
