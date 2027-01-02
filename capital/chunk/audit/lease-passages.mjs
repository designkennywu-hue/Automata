// Dry plan only. Run from capital/ with node chunk/audit/lease-passages.mjs.
// No world, mesh, external asset, game code or controller is loaded.
import assert from 'node:assert/strict';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const reg=read('research/campus-register.json'),survey=read('research/court-refits.json').survey;
const B12=read('chunk/shots/city/B12-west/checks.json'),locations=read('chunk/shots/city/B12-west/locations.json');
assert.equal(locations.leases,117);assert.equal(locations.maxChange,0);
assert.equal(B12.after.overlaps.length+B12.west.blocked.length,0);
assert.equal(Object.keys(B12.trips).length,85);
const {abs,max,min,hypot,round,floor,ceil}=Math;
const add=(p,q,k=1)=>p.map((a,i)=>a+k*q[i]);
const sub=(p,q)=>add(p,q,-1);
const dot=([x,z],[u,v])=>x*u+z*v;
const norm=([x,z])=>hypot(x,z);
const dist=(a,b)=>norm(sub(a,b));
const unit=p=>p.map(x=>x/norm(p));
const sum=a=>a.reduce((s,t)=>s+t,0);
const span=([l,h])=>h-l;
const width=([a,b],[l,h])=>max(0,min(h,b)-max(l,a));
const loop=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
const corners=([l,r,n,f])=>[[l,n],[r,n],[r,f],[l,f]];
function inside(p,q){
  const sides=loop(q).map(([a,b])=>(p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0]));
  return min(...sides)>=-1e-7||max(...sides)<=1e-7;
}
function side(p,[a,b]){
  const d=sub(b,a);return dist(p,add(a,d,min(1,max(0,dot(sub(p,a),d)/dot(d,d)))));
}
const gap=(p,q)=>inside(p,q)?0:min(...loop(q).map(e=>side(p,e)));
const nearest=(p,r)=>hypot(max(0,r[0]-p[0],p[0]-r[1]),max(0,r[2]-p[1],p[1]-r[3]));
const walk=(line,step=.02)=>{
  const points=[];
  for(const [i,a] of line.slice(0,-1).entries()){
    const b=line[i+1],n=max(1,ceil(dist(a,b)/step));
    for(let j=0;j<n;j++)points.push(add(a,sub(b,a),j/n));
  }
  return [...points,line.at(-1)];
};
const ids=[1673,1674,1675,1676,1677],frames={};
const allPlots=[...reg.footprints,...survey.keep.filter(t=>!reg.footprints.some(p=>p.id===t.id))];
assert.equal(new Set(allPlots.map(t=>t.id)).size,559);
const lines=Object.entries(B12.paths).flatMap(([key,p])=>p.slice(1).map((b,i)=>({key,a:p[i],b})));
const sites=[];
for(const [index,id] of ids.entries()){
  const lot=survey.keep.find(t=>t.id===id);
  // Origins for occupied fronts follow the address end toward the
  // trading end. The two guards run south to north or west to east.
  const i=[2,1,3,0,2][index],O=lot.p[i],Q=lot.p[i^1],V=lot.p[3-i];
  const L=dist(O,Q),e=unit(sub(Q,O)),n=unit(sub(V,O));
  const local=p=>[dot(sub(p,O),e),dot(sub(p,O),n)];
  const world=([u,d])=>add(add(O,e,u),n,d);
  assert(abs(dist(O,V)-13)<1e-7&&abs(dot(e,n))<1e-7);
  const project=([a,b,c,d])=>corners([a,b,c,d]).map(world);
  const centers=id===1673?[L/3,2*L/3]:[L/2];
  const openings=centers.map(u=>[u-3,u+3]);
  const old=reg.roads.openings.filter(t=>t.id===id);
  assert.equal(old.length,centers.length);
  for(const band of openings){
    const corners=project([...band,0,13]);
    assert(old.some(t=>corners.every(p=>t.p.some(q=>dist(p,q)<.001))));
  }
  const site={id,frame:{origin:O,u:e,d:n},length:L,depth:13,topAboveStreet:lot.h,
    openings,axes:centers.map(u=>[[u,0],[u,13]].map(world))};
  frames[id]={world,local,lot,site};
  sites.push(site);
  if(id===1677)continue;
  // towers.arcade. Test actual width, not just the post centre.
  const bays=round(L/5.2);
  const columns=Array.from({length:bays+1},(_,j)=>.35+j*(L-.7)/bays);
  const posts=columns.map(u=>[u-.325,u+.325,.025,.775]);
  const hit=t=>sum(openings.map(g=>width(g,t)));
  const moved=posts.filter(t=>hit(t)>0);
  const cheeks=openings.flatMap(([l,h])=>[[l-.30,l,3.2,13],[h,h+.30,3.2,13]]);
  const seats=openings.flatMap(([l,h])=>[[l-.65,l,.025,.775],[h,h+.65,.025,.775]]);
  const retain=posts.filter(p=>seats.every(q=>width(p,q)<1e-6)&&!hit(p));
  const reset=posts.filter(p=>!retain.includes(p));
  const all=[...retain,...seats];
  assert(all.every((q,i)=>!hit(q)&&all.slice(i+1).every(t=>!width(t,q))));
  // Keep both existing rear door zones free even if secondFront is
  // suppressed by the selected HIGH style. This reserves their canopies too.
  const nb=floor(L/6.6),rearDoorCenters=[.25,.75].map(f=>(floor(nb*f)+.5)*L/nb);
  const rearCanopy=rearDoorCenters.map(u=>[u-2.35,u+2.35]);
  assert(rearCanopy.every(q=>!hit(q)&&cheeks.every(c=>!width(c,q))));
  site.arcade={columns,obstructing:moved.map(p=>p[0]+.325),reset:reset.map(p=>p[0]+.325),
    newFrontSupports:seats,returns:cheeks,protectedRearCanopies:rearCanopy};
  // All passages and side walks fit after reserving bearings. Give foot
  // traffic one edge of a level shared floor. No sunken curbs at crossings.
  site.apron={grade:[[0,10.228],[.75,10.21],[3,10.21],[4,10.26]],through:openings.map(([a,b])=>({walk:[a,a+2],service:[a+2,b]})),
    clearAbove:10.21+4.2-.78-10.26,frontWalk:[.775,3.02]};
  assert(site.apron.clearAbove>3.35);
  if(id===1675)continue;
  const registration=reg.leases.find(t=>t.plot===id);
  const t=survey.leases.find(q=>q.id===registration.lease);
  const anchor=local([t.x,t.z]),D=t.depth;
  assert(dist(anchor,[1.27,2.6])<1e-6&&abs(t.y-10.21)<1e-6);
  const rear=3.2+D;
  // frontage.js merchant, measured from the address end. Fixed
  // furniture on the trading end stays in an 8.50 m reservation.
  const signs=[registration.sign.index,...registration.secondary].map(k=>{
    const [x,z,y,yaw,w,depth,slot]=reg.source.frontages[k];
    const [u,d]=local([x,z]);
    const cut=hit([u-w/2,u+w/2]);
    let next=u;
    if(k!==registration.sign.index&&cut)next=id===1674?32.55:29.05;
    assert(!hit([next-w/2,next+w/2]));
    return {index:k,slot,u,d,width:w,depth,y,yaw,cut,next,delta:next-u,world:world([next,d])};
  });
  assert.equal(signs[0].delta,0);
  const panels=signs.slice(1).filter(s=>s.cut);
  assert.equal(panels.length,id===1673?0:1);
  const main=[L-8.5,L-.2,3.2,rear];
  assert(!hit(main));
  let furniture,split,loss;
  if(id===1676){
    // Match the 4.70 m cabinet by the sign mounted above its centre.
    const q=signs[1];
    assert(abs(q.d-(rear-.39))<.001);
    const old=[q.u-2.39,q.u+2.39],next=[q.next-2.39,q.next+2.39];
    assert(!hit(next)&&next[1]+.2<openings[0][0]-.30);
    loss=hit(old);
    split=[next];furniture={kind:'display, drawers and sign',old,next};
  }else{
    const old=[2.42,L-8.93];
    const q=signs[1];
    assert(abs(q.u-(old[0]+old[1])/2)<.001);
    loss=hit(old);
    // Trim the continuous top 150 mm short of each 300 mm return.
    split=[];let a=old[0];
    for(const [l,h] of openings){split.push([a,l-.45]);a=h+.45}
    split.push([a,old[1]]);
    assert(split.some(([l,h])=>l<q.next-q.width/2-.055&&h>q.next+q.width/2+.055));
    furniture={kind:'segmented counter, top and drawer faces',old,next:split,removed:span(old)-sum(split.map(span))};
  }
  const units=split.map(([a,b])=>[a,b,rear-1.11,rear-.23]);
  const fixtures=[...units,main,...cheeks,...all,[0,.348,3.05,rear],[L-.335,L,3.05,rear],[.205,L-.205,rear-.23,rear]];
  assert(units.every(q=>!hit(q)&&cheeks.every(t=>!width(q,t))));
  // Unchanged public opening centre. Set reveals outside the service
  // clearance and keep a second entry in each disconnected bay.
  const entries=[anchor[0],...openings.map(g=>g[1]+2.25)];
  const doors=entries.map((u,section)=>{
    const gross=[u-.935,u+.935],clear=[u-.89,u+.89];
    assert(!hit(gross)&&gross[0]>=.3349&&gross[1]<main[0]);
    const target=units[section];
    const station=target?[(target[0]+target[1])/2,target[2]-1.14]:[main[0]-1.14,5.17];
    const path=[[u,1.89],[u,2.6],[u,3.2],[u,4.62],[u+.24,5.17],[station[0],5.17]];
    if(station[1]!==5.17)path.push(station);
    const trade=section===entries.length-1?[main[0]-1.14,5.17]:null;
    if(trade&&target)path.push([station[0],5.17],trade);
    const frame=[[gross[0],clear[0],3.05,3.35],[clear[1],gross[1],3.05,3.35]];
    const avoid=[...fixtures,...frame];
    const points=walk(path),turn=[path[0],path[4],path[5],...(target?[station]:[]),...(trade?[trade]:[])];
    const clearance=min(...points.map(q=>min(...avoid.map(b=>nearest(q,b)))))-.01;
    const circles=turn.map(p=>min(...avoid.map(q=>nearest(p,q))));
    assert(clearance>=.87&&min(...circles)>=1.07);
    assert(turn.every(([,d])=>d-1.07>=4||(d-1.07>=.75&&d+1.07<=3)));
    return {u,gross,clear,path,turn,circles,clearance,station,trade,points:points.length,world:world([u,2.6])};
  });
  const frontWidth=min(...fixtures.filter(t=>t[2]>=3).map(t=>t[2]))-.775;
  assert(frontWidth>2.2);
  site.lease={id:t.id,use:t.use,work:t.work,anchor,world:[t.x,t.z],level:t.y,bayDepth:D,signs,
    doors,main,furniture,units,cutLength:loss,frontWidth,oldArea:L*D,openLoss:hit([0,L])*D,
    remainingAfterReturns:(L-6.6*openings.length)*D,registerLoss:registration.cutsM2};
}
// Compare the alternate detour against the independent frozen-source
// footprint probe. The compact extract lets the plan be checked in isolation.
const file='research/lease-passages.json';
const sourcePath=process.argv.find(v=>v.startsWith('--fan='))?.slice(6)??'research/housing-fan.json';
function extract(fan){
  assert.equal(fan.seed,8);assert.equal(fan.plot,1677);
  return {center:[fan.X,fan.Z],yaw:fan.A,bodies:fan.bodies,
    areas:fan.areas.map(({name,u,box,hits,turf,floor,ends})=>({name,u,box,hits:hits.map(t=>t.i),turf:turf.length,floor,ends}))};
}
const fan=existsSync(sourcePath)?extract(read(sourcePath)):read(file).fan;
const [direct,detour]=fan.areas;
const {site,world}=frames[1677],u=site.length/2+10;
assert.deepEqual(direct.hits.slice(0,3),[202290,203571,203572]);
assert.equal(direct.hits.length,7);
assert.equal(detour.hits.length,0);
assert(detour.turf===31&&detour.floor.samples===7991&&detour.floor.gaps===0);
assert(detour.box.max[0]-detour.box.min[0]===6);
const ends=[[u,0],[u,13]].map(world);
assert(ends.every(p=>detour.ends.some(t=>dist(t,p)<.001)));
const clearance=fan.bodies.map(({i,u:c,w})=>({i,edge:abs(detour.u-c)-w/2-3}));
assert(min(...clearance.map(q=>q.edge))>1.149);
site.bypass={band:[u-3,u+3],ends,clearance,walk:[u-3,u-1],service:[u-1,u+3]};
const ranges=sites.flatMap(t=>(t.bypass?[t.bypass.band]:t.openings).map((g,k)=>{
  const P=corners([...g,0,13]).map(frames[t.id].world);
  const mouth=frames[t.id].world([(g[0]+g[1])/2,0]);
  return {id:t.id,k,P,mouth};
}));
// Polygons are convex. Segment to footprint distance includes crossing
// edges as well as endpoint containment. Test every saved B12 route.
function seg(a,b,c,d){
  const turn=([x,y],[u,v],[s,t])=>(u-x)*(t-y)-(v-y)*(s-x);
  if(turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0)return 0;
  return min(side(a,[c,d]),side(b,[c,d]),side(c,[a,b]),side(d,[a,b]));
}
const segmentGap=(a,b,P)=>inside(a,P)||inside(b,P)?0:min(...loop(P).map(([c,d])=>seg(a,b,c,d)));
for(const q of ranges){
  const closest={distance:Infinity};
  for(const {key,a,b} of lines){
    if(dist(a,b)<1e-7)continue;
    const d=segmentGap(a,b,q.P);
    if(d<closest.distance)Object.assign(closest,{key,distance:d});
  }
  q.route=closest;
  let near=Infinity,lot;
  for(const p of allPlots)if(p.id!==q.id){
    const d=min(...loop(q.P).map(([a,b])=>segmentGap(a,b,p.p)));
    if(d<near){near=d;lot=p.id}
  }
  q.lot={lot,distance:near};
  assert(near>0&&closest.distance>2);
}
const [A,B,C,D,E,F]=ranges.map(t=>t.mouth);
const half=(a,b)=>add(a,sub(b,a),.5);
const cross=half(half(A,B),C),along=frames[1673].site.frame.u;
const projected=p=>add(cross,along,dot(sub(p,cross),along));
const east=half(D,E);
const links=[
  {name:'west garden',p:[A,projected(A),projected(C),C],hosts:[1673,1674]},
  {name:'second radio bay',p:[B,projected(B),projected(C)],hosts:[1673,1674]},
  {name:'east court',p:[D,east,E],hosts:[1675,1676]},
  {name:'drum bypass',p:[east,add(east,frames[1677].site.frame.u,10),F],hosts:[1677]}
];
for(const q of links){
  let near=Infinity,id;
  for(const t of allPlots)if(!q.hosts.includes(t.id)){
    for(const [i,a] of q.p.slice(0,-1).entries()){
      const d=segmentGap(a,q.p[i+1],t.p);
      if(d<near){near=d;id=t.id}
    }
  }
  q.next={id,distance:near};assert(near>2);
}
const leases=sites.map(q=>q.lease).filter(Boolean);
const summary={b12Routes:Object.keys(B12.trips).length,b12Registered:locations.leases,
  minimumB12:min(...ranges.map(q=>q.route.distance)),bayLoss:sum(leases.map(q=>q.openLoss)),
  lossWithReturns:sum(leases.map(q=>q.oldArea-q.remainingAfterReturns)),
  oldBay:sum(leases.map(q=>q.oldArea)),signs:sum(leases.map(q=>q.signs.length)),
  movedSigns:sum(leases.map(q=>q.signs.filter(t=>t.delta!==0).length)),
  shiftedColumns:sum(sites.map(q=>q.arcade?.obstructing.length??0))};
summary.checkedStations=sum(leases.map(t=>sum(t.doors.map(q=>q.points))));
summary.minDoor=min(...leases.flatMap(t=>t.doors.map(q=>q.clearance)));
summary.minPivot=min(...leases.flatMap(t=>t.doors.flatMap(q=>q.circles)));
assert.equal(summary.signs,8);assert.equal(summary.movedSigns,2);
const result={schema:'City 8. Local metres [u,d] from frame.origin at the court face, world [x,z]. Rectangles [u0,u1,d0,d1]. For 1677 use bypass instead of openings.',summary,sites,ranges,links,fan};
writeFileSync(file,JSON.stringify(result,(_,x)=>typeof x==='number'?+x.toFixed(6):x,2)+'\n');
console.log(summary);
for(const q of sites)console.log(q.id,q.arcade?.obstructing,q.arcade?.reset,q.lease?.furniture,q.lease?.doors.map(t=>[t.u,t.clearance,min(...t.circles)]));
console.log(ranges.map(q=>[q.id,q.route,q.lot]),links.map(q=>[q.name,q.next]));
