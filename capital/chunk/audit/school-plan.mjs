// City 8, two flat studies only. From capital, use the B18 school baseline
// ROOT=/tmp/astra-b18/linen/capital node chunk/audit/school-plan.mjs
// --saved redraws the checked data without building a world. out=/tmp/... is optional.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {load} from './load.mjs';
import {area,holds,middle,cut,edges} from '../../src/fabric.js';
import {sheet} from './school-plan-sheet.mjs';
const dir=fileURLToPath(new URL('../../research/',import.meta.url)), out=process.argv.find(s=>s.startsWith('out='))?.slice(4)||dir;
const read=name=>JSON.parse(readFileSync(join(dir,name+'.json')));
const ref=read('school-reference'),b6=read('edge-blocks-b6'),join63=read('edge-junction');
const {abs,min,max,hypot,cos,sin,tan,PI,atan2}=Math;
const n=(v,d=2)=>+v.toFixed(d),sum=a=>a.reduce((s,v)=>s+v,0),polyArea=p=>abs(area(p));
const box=(u,U,v,V)=>[[u,v],[U,v],[U,V],[u,V]];
const frame=(x,z,a)=>([u,v])=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)];

const inFrame=(x,z,a,b,d)=>box(-b/2,b/2,-d/2,d/2).map(frame(x,z,a));
function overlap(a,b){
  let p=a;
  for(const e of edges(b)){
    if(!p.length)return 0;
    p=cut(p,...e.a,...e.in);
  }
  return p.length>=3?polyArea(p):0;
}
const inside=(p,q)=>p.every(v=>holds(q,...v));
function span(p){
  let best=[Infinity,Infinity];
  for(const e of edges(p)){
    const project=([a,b])=>{const v=p.map(([x,z])=>x*a+z*b);return max(...v)-min(...v)};
    const u=project(e.t),v=project(e.in);
    if(u*v<best[0]*best[1])best=[max(u,v),min(u,v)];
  }
  return best.map(v=>n(v));
}
const median=values=>{
  const v=values.toSorted((a,b)=>a-b);return n(.5*(v[Math.floor((v.length-1)/2)]+v[Math.ceil((v.length-1)/2)]));
};
function hull(pts) {
  const v=pts.toSorted((a,b)=>a[0]-b[0]||a[1]-b[1]),half=ps=>{
    const s=[];
    for(const p of ps){
      while(s.length>1&&area([s.at(-2),s.at(-1),p])<=0)s.pop();
      s.push(p);
    }
    return s.slice(0,-1);
  };
  return [...half(v),...half(v.toReversed())];
}
// Recover special grass parcels by joining their draped triangle fans.
// Each accepted hull has the measured area of the constituent triangles.
function greenSites(L,c){
  const {VERT,INDEX,MESH}=L,{first,count}=MESH.grass,groups=new Map();
  for(let j=first;j<first+count;j+=3){
    const q=[j,j+1,j+2].map(k=>6*INDEX[k]);
    if(!q.every(k=>abs(VERT[k+1]-10.2)<1e-4))continue;
    const p=q.map(k=>[n(VERT[k],5),n(VERT[k+2],5)]);
    if(!holds(c.lot,...middle(p)))continue;
    const kk=p.map(v=>v.join(',')),g=[...new Set(kk.map(k=>groups.get(k)).filter(Boolean))],h=g.shift()||{pts:new Map(),a:0};
    for(const f of g){h.a+=f.a;for(const [k,v]of f.pts){groups.set(k,h);h.pts.set(k,v)}}
    for(let i=0;i<3;i++){groups.set(kk[i],h);h.pts.set(kk[i],p[i])}
    h.a+=polyArea(p);
  }
  return [...new Set(groups.values())].map(({a,pts})=>{
    const p=hull([...pts.values()]);assert(abs(polyArea(p)-a)<.1);return p;
  }).sort((a,b)=>middle(a)[0]-middle(b)[0]);
}
async function measure(){
  const L=await load('city',8),w=L.world,{P}=w.T,c=P[33],park=P[32],s=P[30];
  assert(!c.features.school&&s.features.school&&c.features.courts===2&&c.blocks.length===11);
  const [,xs,zs]=w.places.find(([id])=>id==='School grounds 5');
  const schoolSite=greenSites(L,s).find(p=>holds(p,xs,zs)),courts=greenSites(L,c);
  assert.equal(courts.length,2);
  const lots=[...c.blocks,...courts].map((p,i)=>({i,p,area:n(polyArea(p)),span:span(p)}));
  const hosts=w.log.plots.map(([x,z,a,b,d],id)=>({id,x,z,a,b,d,p:inFrame(x,z,a,b,d),h:0})).filter(p=>holds(c.lot,p.x,p.z));
  const existing=hosts.map(p=>({...p,block:lots.find(b=>holds(b.p,p.x,p.z)).i}));
  const neighbours=w.log.plots.map(([x,z,a,b,d])=>[x,z,a,b,d]).filter(([x,z])=>x<15&&x>-215&&z>=7180&&z<=7870);
  const school=w.log.plots.filter(([x,z])=>holds(schoolSite,x,z));
  assert.equal(school.length,1);
  const [sx,sz,sa,sw,sd]=school[0],schoolBuilding=inFrame(sx,sz,sa,sw,sd);
  const data=w.data,slabRows=[],ridge=[],trees=[];let schoolH=0;
  for(const b of w.draws){
    if(!['box','gable','pine','leaf','wood'].includes(b.mesh)||b.tenant||b.mover)continue;
    for(let i=b.first;i<b.first+b.count;i++){
      const o=i*12,x=data[o],z=data[o+2];
      if(x< -120||x>315||z<7330||z>7790)continue;
      const y=data[o+1],a=data[o+3],u=data[o+4],h=data[o+5],v=data[o+6];
      if(['wood','pine','leaf'].includes(b.mesh)&&holds(c.lot,x,z)&&!trees.some(q=>hypot(q[0]-x,q[1]-z)<.01))trees.push([x,z,b.mesh]);
      if(!['box','gable'].includes(b.mesh)||y<9.5||(h<2.5&&b.mesh!=='gable')||min(u,v)<3.5||max(u,v)>160)continue;
      if(holds(schoolBuilding,x,z))schoolH=max(schoolH,y+h-10);
      const p=existing.find(p=>holds(p.p,x,z));if(!p)continue;
      if((p.block===11||p.block===12)&&u>90&&y>14){
        const rec={i,id:p.id,x,y,z,a,u,v,h,top:y+h-10};
        if(b.mesh==='gable')ridge.push(rec);
        else slabRows.push(rec);
      }
      if(b.mesh==='box')p.h=max(p.h,y+h-10);
    }
  }
  // Generate the same track as districts.js, checked against the campus mesh.
  const trackPt=[],{MESH,VERT,INDEX}=L;
  for(let i=MESH.track.first;i<MESH.track.first+MESH.track.count;i++){
    const k=INDEX[i]*6,x=VERT[k],z=VERT[k+2];if(holds(schoolSite,x,z))trackPt.push([x,z]);
  }
  const track=hull(trackPt);assert(track.length>15);
  const [tw,td]=span(track),atSchool=frame(xs,zs,sa);
  // Extend the school path between the real property lines.
  const [a,b]=[atSchool([0,td/2+.32]),atSchool([0,td/2+2.68])];
  const stripe=cut(cut(schoolSite,...a,sin(sa),cos(sa)),...b,-sin(sa),-cos(sa));
  const pitch=box(-(tw-8-(td-8)*.28)/2,(tw-8-(td-8)*.28)/2,-(td-8)*.325,(td-8)*.325).map(atSchool);
  assert(abs(tw-min(86,sw/.88-6))<.15);
  assert(existing.every(p=>p.h>0));
  const bars=existing.filter(p=>p.block>=11);
  assert.deepEqual(bars.map(p=>p.id),[3647,3648,3649,3650]);
  const tower=existing.find(p=>p.block===1);
  assert.equal(tower.id,3651);
  const towerRow=w.log.towers.find(([k,h,x,z])=>hypot(x-tower.x,z-tower.z)<1);
  assert.equal(towerRow[1],80);
  tower.h=towerRow[1];
  for(const b of bars){
    b.cornice=b.h;
    b.h=max(b.h,...ridge.filter(r=>r.id===b.id).map(r=>r.top));
  }
  const protectedSites=w.retail.filter(r=>holds(c.p,r.x,r.z)).map(({id,use,x,z,width,depth,work})=>{
    const p=existing.filter(t=>holds(inFrame(t.x,t.z,t.a,t.b+3,t.d+3),x,z));
    assert(p.length,id);
    return {id,use,x,z,width,depth,work,guard:p.map(t=>t.id)};
  });
  assert.equal(existing.length,184);assert.equal(protectedSites.length,36);
  assert(!w.properties.some(r=>holds(c.p,r.x,r.z)&&!protectedSites.some(q=>hypot(q.x-r.x,q.z-r.z)<1)));
  const yr=w.H.lines.find(l=>l.kind==='rail').xz.filter(([x,z])=>z>6940&&z<7890);
  const way=w.H.lines.find(l=>l.kind==='way').xz.filter(([x,z])=>x>380&&x<860);
  const roadzone=join63.mouths.map(p=>p.centre);
  const east=park.publicPark.gates.filter(([x,z])=>abs(x-park.lot[1][0])<.01);
  assert.equal(east.length,3);
  for(const p of [roadzone[0],roadzone[1]])assert(east.some(v=>hypot(v[0]-p[0][0],v[1]-p[0][1])<.001));
  const blocks=existing.filter(p=>p.block!==1&&p.block<11);
  const gross=polyArea(c.p),shell=polyArea(c.lot),face=sum(existing.map(t=>t.b*t.d));
  const bstats={
    recordedPlots:existing.length,shops:protectedSites.length,siteM2:n(shell),grossM2:n(gross),streetShare:n(100*(1-shell/gross)),
    lotsSpan:span(c.lot),cellSpan:span(c.p),nominalPlotArea:n(face),plotShare:n(100*face/shell),
    alternateShare:n(100*(1-sum(lots.map(t=>t.area))/gross)),parkArea:n(polyArea(park.lot)),parkSpan:span(park.lot),
    levels11:blocks.filter(t=>t.h<11).length,ordinary:blocks.length,medianWidth:median(blocks.map(t=>t.b)),medianDepth:median(blocks.map(t=>t.d)),medianHeight:median(blocks.map(t=>t.h)),
    schoolShare:n(100*sw*sd/polyArea(schoolSite)),schoolSpan:span(schoolSite),schoolArea:n(polyArea(schoolSite)),classroomH:n(schoolH),trackM2:n(polyArea(track)),trackSpan:[tw,td],
    parkLightPoints:park.furniture.lights.length,protectedGates:park.publicPark.gates.length
  };
  return {source:'Linen B18 • City 8 • metres, +x east and +z south',bstats,cell:{p:c.p,lot:c.lot,kerb:c.kerb,collector:c.collector},lots,plots:existing,
    protectedSites,trees,slabRows,ridge,neighbours:neighbours.map(t=>inFrame(...t)),
    school:{site:schoolSite,building:schoolBuilding,point:[xs,zs],track,pitch,width:sw,depth:sd,walk:stripe},
    park:{p:park.p,lot:park.lot,kerb:park.kerb,paths:park.publicPark.paths,gates:park.publicPark.gates,trees:park.furniture.trees,lamps:park.furniture.lights},rail:yr,way,roadzone};
}

// All proposals use the existing plot boundaries. Their clearances are
// planar reservations. They say nothing about services under an entrance,
// furniture or balustrades until the district goes to a private build.
function option(d,variant){
  const A=variant==='A',byId=id=>d.plots.find(t=>t.id===id),E=d.lots[12].p,W=d.lots[11].p;
  const south=byId(3649),north=byId(3650),west=byId(3647),east=byId(3648);
  const e0=[(north.x+south.x)/2,(north.z+south.z)/2],w0=[(east.x+west.x)/2,west.z];
  const ev=frame(...e0,south.a+PI),wv=frame(...w0,0),v=hypot(north.x-south.x,north.z-south.z)/2;
  const base=(t)=>({id:t.id,p:t.p,host:t.id,h:4.2,upper:0,use:'retained base'});
  const retainedBases=[west,east,south,...(A?[]:[north])].map(base),tops=[],facilities=[],yards=[];
  function bar(host,parts,depth=12){
    const at=frame(host.x,host.z,host.block===11?-PI/2:host.a+PI);
    for(const [a,b,floors]of parts){
      const p=box(a,b,-depth/2,depth/2).map(at);
      assert(inside(p,host.p));tops.push({host:host.id,p,h:4.2+3.1*floors,upper:floors,use:'housing',length:b-a});
    }
  }
  // Use plan-west to east for 3649/50 and plan-north to south for 3647/48.
  // Gaps sit over retained first floors, with no cut through the shop.
  if(A){
    bar(south,[[-55,-23,5],[-16,16,4],[24,55,6]]);
    const parts=[[-54,-23,-28,-11,6,'families'],[-19,10,-28,-13,0,'club hall'],[37,54,-25,-9,4,'families']];
    for(const [a,b,c,e,floors,use]of parts)facilities.push({host:3650,p:box(a,b,c,e).map(ev),h:floors?4.2+3.1*floors:10,upper:floors,use,length:b-a});
    yards.push({use:'practice',p:box(12,34,-27,-7).map(ev)});
    bar(west,[[-47,-15,4],[-6,20,3],[27,47,5]]);
    bar(east,[[-50,-11,3],[1,23,5],[32,51,4]]);
    yards.push({use:'cycle bench',p:box(-12,-7,10,32).map(wv)},{use:'diner court',p:box(7,12,18,43).map(wv)});
  }else{
    bar(south,[[-56,-34,3],[-27,-9,5],[-3,22,7],[31,55,6]]);
    bar(north,[[-44,-18,7],[-7,19,3],[24,43,4]]);
    bar(west,[[-46,-10,6],[3,43,3]]);
    bar(east,[[-49,-28,4],[-19,9,6],[19,49,3]]);
    yards.push({use:'paint',p:box(-44,-8,-9.5,-7.5).map(ev)},{use:'weave',p:box(7,43,7.5,9.5).map(ev)},
      {use:'repair school',p:box(-12,-7,-42,-5).map(wv)},{use:'swap tables',p:box(7,12,5,40).map(wv)});
  }
  for(const [i,t]of [...facilities,...yards].entries()){
    assert(inside(t.p,i<facilities.length+(A?1:2)?E:W),t.use);
  }
  const placed=[...retainedBases,...facilities,...yards];
  for(const [i,p]of placed.entries()){
    for(const q of placed.slice(0,i))assert(overlap(p.p,q.p)<.001);
  }
  for(const [i,p]of tops.entries())for(const q of tops.slice(0,i))assert(overlap(p.p,q.p)<.001);
  const altered=A?[[3663,3662,3661],[3690,3689],[3692,3691],[3788,3787],[3736,3735],[3768,3767],[3799,3798],[3815,3816],[3715,3716],[3708,3707]]:
    [[3672,3673],[3682,3683,3684],[3778,3779,3780],[3736,3735,3734],[3755,3756],[3816,3817],[3801,3802],[3713,3714],[3702,3703]];
  const guard=new Set(d.protectedSites.flatMap(r=>r.guard));
  const [x,X,z]=A?[66,165,7646]:[108,231,7739],walk=box(x,X,z-2,z+2),open=box(x,X,z-2.5,z+2.5);
  const lifted=d.plots.filter(p=>overlap(p.p,open)>.001);
  for(const p of lifted)assert(p.block<11&&!guard.has(p.id),'Unprotected opening expected '+p.id);
  const relief=altered.flatMap((ids,k)=>ids.map((id,j)=>{
    const p=byId(id);
    assert(!guard.has(id)&&!lifted.includes(p),'Protected or displaced '+id);
    const f=A?[6,5,4,6,4,6,5,4,5,4][k]:[5,4,6,5,7,6,7,4,5][k];
    const h=4.2+3.1*(f-1+(j===0?1:0));assert(p.h<h,id+' should rise');
    return {id,block:p.block,group:k+1,h,p:p.p};
  }));
  const lower=d.plots.filter(p=>!lifted.includes(p)&&(!A||p.id!==3650));
  const route=(name,width,line)=>({name,width,line});
  const links=[
    route('East gate to collector',3,[[-65,0],[65,0]].map(ev)),
    route('Courtyard doors',2.8,[[0,A?-13:-(v-6.5)],[0,v-6.5]].map(ev)),
    route('West garden',3,[[0,-60],[0,60]].map(wv)),
    route('West door walk',2.8,[[west.x+6.5,west.z],[east.x-6.5,east.z]]),
    route('New walk',4,[[x,z],[X,z]]),
    ...(A?[route('Hall to turf',3,[[10,-17],[12,-17]].map(ev)),route('Practice gate',3,[[20,0],[20,-7]].map(ev))]:
      [route('Studio gates',3,[[-28,-7.5],[-28,0]].map(ev)),route('Weaving gate',3,[[20.5,0],[20.5,7.5]].map(ev))])
  ];
  // To reuse the existing crossing the proposal must join the two paths
  // on each side of the collector. Survey the detour, including its trees.
  const moved=[];
  if(A){
    const {x,z,width,crossings}=d.cell.collector,w=x-width/2+.85,e=x+width/2-.85,t=z+max(...crossings);
    const [endX,endZ]=links[4].line[1],[doorX,doorZ]=links[0].line[0];
    links.push(route('Green to footway',1.5,[[endX,endZ],[w,endZ]]),route('West turn',1.5,[[w,endZ-.75],[w,t+.75]]),
       route('Use existing zebra',3,[[w,t],[e,t]]),route('East turn',1.5,[[e,t+.75],[e,doorZ-.75]]),
       route('Walk to east gate',1.5,[[e,doorZ],[doorX,doorZ]]));
    const blocked=d.trees.filter(([x,z])=>abs(x-w)<.75&&z>=endZ-.75&&z<=t+.75||abs(x-e)<.75&&z>=doorZ-.75&&z<=t+.75);
    assert.equal(blocked.length,3);
    for(const [i,p]of [[40,7634],[40,7648],[57,7648]].entries()){
      assert(inside(inFrame(...p,0,8,8),d.lots[3].p));
      assert(d.trees.every(q=>hypot(q[0]-p[0],q[1]-p[1])>8));
      moved.push({from:blocked[i],to:p});
    }
  }
  const planted=d.trees.filter(t=>!moved.some(r=>t===r.from)).concat(moved.map(t=>t.to));
  const gap=(p,[x,z])=>holds(p,x,z)?0:min(...edges(p).map(({a:[u,v],t:[a,b],l})=>{
    const s=max(0,min(l,(x-u)*a+(z-v)*b));
    return hypot(x-u-a*s,z-v-b*s);
  }));
  for(const r of links){
    const [[x,z],[X,Z]]=r.line,b=hypot(X-x,Z-z),a=atan2(z-Z,X-x);
    const strip=inFrame((x+X)/2,(z+Z)/2,a,b-.002,r.width);r.strip=strip;
    for(const t of [...lower,...facilities,...yards])assert(overlap(strip,t.p)<.01,r.name+' vs '+(t.id||t.use));
    r.nearestTree=n(min(...planted.map(t=>gap(strip,t))));
    r.treeCentres=planted.filter(([px,pz])=>holds(inFrame((x+X)/2,(z+Z)/2,a,b,r.width+1),px,pz)).length;
  }
  const floorProxy=d.slabRows.reduce((s,r)=>s+r.u*r.v*Math.round(r.h/3.1),0);
  const afterProxy=sum([...tops,...facilities].map(r=>polyArea(r.p)*r.upper));
  const ordinaryLost=sum(lifted.map(p=>p.b*p.d*max(1,Math.round(p.h/3.1))));
  const ordinaryGain=sum(relief.map(q=>polyArea(q.p)*Math.floor((q.h-byId(q.id).h+.0001)/3.1)));
  const treeHits=yards.concat(facilities).map(t=>[t.use,d.trees.filter(([x,z])=>holds(t.p,x,z)).length]);
  assert(links.every(r=>!r.treeCentres),'Tree centre on route');assert(treeHits.every(([,count])=>!count));
  const metrics={
    transplanted:moved.length,minPathTree:n(min(...links.map(r=>r.nearestTree))),
    minNewWalkShop:n(min(...d.protectedSites.map(t=>gap(open,[t.x,t.z])))),
    minGardenTree:n(min(...yards.concat(facilities).flatMap(t=>planted.map(q=>gap(t.p,q))))),
    lowRemaining:lower.filter(r=>r.block<11&&r.block!==1&&r.h<11&&!relief.some(t=>t.id===r.id)).length,
    changedUpper:relief.length,released:lifted.length,landFreed:n(sum(lifted.map(t=>polyArea(t.p)))),
    upperOld:n(floorProxy),upperNew:n(afterProxy),lostPlanProxy:n(ordinaryLost),gainPlanProxy:n(ordinaryGain),
    netPlanProxy:n(afterProxy-floorProxy+ordinaryGain-ordinaryLost),longestWing:max(...tops.map(t=>t.length),...facilities.map(t=>t.length)),
    highestRoof:n(max(...tops.map(t=>t.h),...relief.map(t=>t.h),...facilities.map(t=>t.h))),
    newWalkM:X-x,clearM:4,guardedLeases:d.protectedSites.length,treeHits,
    lostLower:n(A?north.b*north.d:0),newLower:n(sum(facilities.map(t=>polyArea(t.p)))),
    crossAt:A?n(d.cell.collector.z+d.cell.collector.crossings[0]):z
  };
  assert(metrics.netPlanProxy>0&&metrics.minPathTree>1&&metrics.minGardenTree>1);
  return {variant,metrics,moved,frame:{east:e0,eastAngle:south.a+PI,west:w0},links,yards,retainedBases,tops,facilities,relief,
    release:lifted.map(t=>t.id),retire:A?[3650]:[],newReservation:open};
}

// Align published, rounded local plans to the precise span centre in
// the railway sample. This avoids interpreting the drawing's yaw as degrees.
function edgePlan(d) {
  const [x,z]=join63.origin,near=read('edge-section').figures.hit;
  const i=d.rail.findIndex(([X,Z],i,a)=>i>0&&(Z-near[1])*(a[i-1][1]-near[1])<=0);
  const [X,Z]=d.rail[i-1],[X1,Z1]=d.rail[i];
  assert(abs(near[0]-(X+(X1-X)*(near[1]-Z)/(Z1-Z)))<.001);
  const angle=atan2(z-near[1],near[0]-x),world=frame(x,z,angle);
  assert(hypot(near[0]-501.80697,near[1]-7544.62487)<.001&&abs(angle-b6.yaw)<.00001);
  const toPlan=({u,U,v,V})=>box(u,U,v,V).map(world);
  const approved=b6.plots.map(t=>({...t,p:toPlan(t)}));
  const yards=b6.yards.flatMap(t=>t.tiles.map(f=>({...f,name:t.name,p:toPlan(f)})));
  assert.equal(approved.length,26);assert.equal(join63.plots.length,11);
  const deviations=join63.plots.flatMap(t=>approved.find(r=>r.key===t.key).p.map(([x,z])=>min(...t.xy.map(([X,Z])=>hypot(X-x,Z-z)))));
  assert(max(...deviations)<.001);
  const section=world([hypot(near[0]-x,near[1]-z),0]);
  const highway=box(0,268,-6,6).map(world);
  const trees=b6.trees.map(([u,v,h,s])=>[...world([u,v]),h,s]);
  const plots=[...approved,...yards,...b6.paving.map(t=>({...t,p:toPlan(t)})),...b6.lanes.map(t=>({...t,p:toPlan(t)}))];
  for(const t of plots)assert(min(...t.p.map(p=>p[0]))>339.798,'West of verge');
  const fields=[
    {use:'cut willow',u:192,U:274,v:-337,V:-221},
    {use:'young trees',u:295,U:350,v:-323,V:-219},
    {use:'nursery extension',u:281,U:287,v:-337,V:-105},
    {use:'west gate',u:274,U:281,v:-255,V:-251},
    {use:'east gate',u:287,U:295,v:-255,V:-251},
  ].map(t=>({...t,p:toPlan(t)}));
  const nearest=(t,[u,v])=>hypot(max(0,t.u-u,u-t.U),max(0,t.v-v,v-t.V));
  const local=([X,Z])=>[(X-x)*cos(angle)-(Z-z)*sin(angle),(X-x)*sin(angle)+(Z-z)*cos(angle)];
  const minimums=fields.map(t=>{
    for(const q of fields)if(t!==q)assert(overlap(t.p,q.p)<.001);
    for(const q of plots)assert(overlap(t.p,q.p)<.001,t.use+' / '+(q.key||q.name||q.id));
    const trees=min(...b6.trees.map(([u,v,h,b])=>nearest(t,[u,v])-b/2));
    const rail=min(...d.rail.map(p=>nearest(t,local(p))))-5.2-4.01;
    const way=min(...d.way.map(p=>nearest(t,local(p))))-12.6-4.01;
    assert(min(trees,rail,way)>0,t.use+' buffer '+[trees,rail,way]);
    return {trees:n(trees),rail:n(rail),way:n(way)};
  });
  assert(fields[2].V===b6.paving.find(t=>t.id==='nursery lane').v);
  assert(d.rail.slice(1).every(([x,z],i)=>hypot(x-d.rail[i][0],z-d.rail[i][1])<8.02));
  assert(d.way.slice(1).every(([x,z],i)=>hypot(x-d.way[i][0],z-d.way[i][1])<8.02));
  const wing=approved.filter(p=>p.key.startsWith('E'));
  assert.equal(wing.length,4);
  return {plots:approved,yards,fields,minimums,trees,section,angle,highway,origin:[x,z],lantern:world([69.465,-1.62]),
    lane:b6.lanes.map(p=>toPlan(p)),paving:b6.paving.map(t=>({id:t.id,p:toPlan(t)})),walks:b6.paths.map(t=>toPlan(t)),
    beds:join63.pads.map(t=>toPlan(t)),drain:join63.drain.world,
    heights:[min(...approved.map(t=>t.h)),max(...approved.map(t=>t.h))],
    metrics:{alignmentErrorMm:n(max(...deviations)*1000,4),sites:approved.length,padSites:deviations.length/4,
      rearSites:b6.yards.length,areaM2:n(sum(approved.map(t=>polyArea(t.p)))),yardM2:n(sum(yards.map(t=>polyArea(t.p)))),
      newBedsM2:n(sum(fields.slice(0,2).map(t=>polyArea(t.p)))),trees:trees.length,accessLength:fields[2].V-fields[2].v}
  };
}
// Test projections in plan at 0.25 m steps. A ray is only used to rule
// out an obvious new intrusion, never to claim a live view result.
function lens(d){
  const cp=cos(28*PI/180),sp=sin(28*PI/180),ca=cos(PI/6),sa=.5;
  const eye=[350+sa*cp*420,10+sp*420,7500+ca*cp*420];
  const world=(u,v)=>{
    const k=tan(25*PI/180)/450,h=(450-v)*k,b=cp+h*sp,f=(eye[1]-10)/(sp-h*cp);
    return [eye[0]+(ca*(u-800)*k-sa*b)*f,eye[2]-(sa*(u-800)*k+ca*b)*f];
  };
  const right=[world(1600,900),world(1600,300)];
  const centre=[350,7500],near=world(0,900);
  const ray=(to,ps)=>{
    const [X,Y,Z]=to;
    const steps=Math.ceil(hypot(X-eye[0],Z-eye[2])*4);
    let q=Infinity;
    for(let i=0;i<=steps;i++){
      const t=i/steps,x=eye[0]+(X-eye[0])*t,y=eye[1]+(Y-eye[1])*t,z=eye[2]+(Z-eye[2])*t;

      for(const p of ps)if(holds(p.p,x,z))q=min(q,y-10-p.h);
    }
    assert(q>0);return isFinite(q)?n(q):'miss';
  };
  const witnesses=[[226,28,7344],[250,89,7573],[254,10.2,7465],[65,100,6844]];
  const checks=d.options.map(t=>witnesses.map(r=>ray(r,[...t.facilities,...t.tops,...t.relief,...d.edge.plots])));
  return {eye,centre,right,near,witnesses,checks};
}
function compare(ref) {
  for(const t of ref.plots)assert(abs(polyArea(t.p)/t.area-1)<.005);
  const [s,h]=ref.plots,[f]=ref.fields;
  assert(inside(f.p,s.p));assert(abs(polyArea(f.p)-f.area)<100);
  const gap=[145.9,180.8],next=[145.9,341.2];
  return {schoolCoverage:n(100*s.footprint/s.area),housingCoverage:n(100*h.footprint/h.area),yardShare:n(f.area/s.area*100),
    schoolWithHousingM2:n(s.area+h.area),schoolWithHousingSpan:[s.span[0]+h.span[0],s.span[1]],frontInterval:n(next[1]-gap[1]),
    combinedStreetShare:n(100*(1-(s.area+h.area)/(next[1]-gap[1])/(509.3-145.9))),denominator:'west road centre to east plot edge, between both street axes'};
}
// Fault injections on copies. Move a lease into the removal list, then
// place a trunk on the gate axis. Both must invalidate each proposal.
function rejectControls(d){
  for(const [i,k] of ['A','B'].entries()){
    const p=d.options[i],host=p.release[0];
    const changed=[{...d.protectedSites[0],guard:[host]},...d.protectedSites.slice(1)];
    assert.throws(()=>option({...d,protectedSites:changed},k),/Unprotected opening/);
    assert.throws(()=>option({...d,trees:[...d.trees,[...p.frame.east,'fault']]},k),/Tree centre/);
  }
}
const saved=process.argv.includes('--saved');
const serialize=data=>JSON.stringify(data,(k,v)=>typeof v==='number'?n(v,7):v);
const d=saved?read('school-plan'):JSON.parse(serialize(await measure()));
d.comparison=compare(ref);
d.edge=edgePlan(d);
d.options=['A','B'].map(k=>option(d,k));
d.lens=lens(d);
rejectControls(d);
console.log(JSON.stringify({baseline:d.bstats,options:d.options.map(p=>p.metrics),edge:d.edge.metrics,near:d.edge.minimums,lens:d.lens,reference:d.comparison},null,2));
mkdirSync(out,{recursive:true});
const save=(ext,s)=>writeFileSync(join(out,'school-plan.'+ext),s);
save('json',serialize(d)+'\n');
save('svg',sheet(d,ref));
execFileSync('rsvg-convert',[join(out,'school-plan.svg'),'-o',join(out,'school-plan.png')]);
