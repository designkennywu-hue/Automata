// node chunk/audit/streets.mjs city [seed] [--strict] | --self-test
// Findings are inspection leads. A blind end may be a designed turning court,
// a large block may have private lanes, a raised shell may sit on a transfer
// beam. Record those cases rather than silently passing them.
// Coordinates in results are world X,Y,Z in metres.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';
import {city as coastPlan, away, CANAL} from '../../src/chunk/cove-city.js';
import {natural} from '../../src/chunk/cove-plan.js';
import {smooth} from '../../src/chunk/cove-math.js';
import {TOP, SPANS, level} from '../../src/chunk/under-plan.js';

const names='city town suburb towers future wall oldtown square coast under monument'.split(' ');
const {abs,hypot,min,max,ceil,floor}=Math;
const round=n=>Math.round(n*100)/100;
const xyz=p=>p.map(round);
const mix=(a,b,t)=>a+(b-a)*t;
const at=([x,y,z],[u,v,w],t)=>[mix(x,u,t),mix(y,v,t),mix(z,w,t)];
const distance=(a,b)=>hypot(a[0]-b[0],a[2]-b[2]);
const limits={joinRise:.32,roadGrade:.12,rampGrade:.092,blockSide:350,blockArea:90000,
  smallBlock:250,foundationGap:.45,burial:.7};
function report(){
  const counts={deadEnd:0,detachedNetwork:0,steep:0,blockSize:0,noEntry:0,unreachableLevel:0,
    hanging:0,buried:0},samples={},coverage={};
  function flag(name,sample){
    counts[name]++;
    const a=samples[name]??=[];
    if(a.length<4)a.push(sample);
  }
  return {counts,coverage,samples,flag};
}

// Use the generator's graded profiles, including ramps, overpasses and the
// cave terraces. Map polylines alone lose height and many local streets.
// Follow cove-streets.js, including the two bridge crowns. The simplified
// minimap omits alleys and its first line traces the cove rather than a street.
function coastalRoads(add){
  for(const [i,s] of coastPlan(natural).streets.entries()){
    const offset={avenue:.30,main:.27,street:.22,lane:.18,alley:.16,trail:.3}[s.kind]+i%6*.006;
    const points=[];
    for(let j=1;j<s.p.length;j++){
      const [x,z]=s.p[j-1],[a,b]=s.p[j],n=max(1,Math.round(hypot(a-x,b-z)/5));
      for(let k=j===1?0:1;k<=n;k++){
        const u=mix(x,a,k/n),v=mix(z,b,k/n);
        const deck=s.bridge||s.name==='Beach Road'&&u<420&&v>-80?smooth(46,-17,away(u,v,CANAL.p)-CANAL.w/2):0;
        const y=deck>0?max(natural(u,v),CANAL.bank+.36)+2.7*deck:natural(u,v);
        points.push([u,10+y+offset,6800-v]);
      }
    }
    add(s.name+' '+i,s.kind,s.w/2,points);
  }
}
function roads(w,biome,W){
  const out=[];
  const add=(id,kind,half,points)=>{
    assert(points.length>=2&&points.every(p=>p.every(Number.isFinite))&&half>0,'Invalid road '+id);
    out.push({id,kind,half,points});
  };
  if(biome==='coast')coastalRoads(add);
  if(w.T)for(const [id,e] of w.T.E){
    const half=biome==='town'?[6.2,3.5]:[25,13.8];
    add('edge '+id,e.kind,half[+(e.kind!=='main')],[e.a,e.b].map(i=>{
      const {x,y,z}=w.T.V[i];return [x,y,z];
    }));
  }
  for(const [i,s] of (w.streets||[]).entries()){
    const n=ceil((s.b-s.a)/10);
    add(s.name+' '+i,s.name,s.half,Array.from({length:n+1},(_,j)=>s.P(mix(s.a,s.b,j/n),0)));
  }
  for(const [i,s] of (w.outs||[]).entries())
    add('gate '+i,'main',6.2,s.L.map(([x,z],j)=>[x,s.y[j],z]));
  for(const [i,s] of (w.H?.lines||[]).entries())if(s.kind!=='rail'){
    add(s.name+' '+i,s.kind,s.half,s.xz.map(([x,z],j)=>[x,s.y[j],z]));
    if(w.valley)out.at(-1).portals=w.valley.mouths.filter(m=>m.kind===s.kind);
    // Tangential merges overlap at the shoulders without centreline
    // intersections. Confirm the authored link is still in physical contact.
    if(s.via&&s.xz.some((p,j)=>{
      const q=w.H.project(s.via,p);
      return abs(q.off)<s.half+s.via.half&&abs(w.H.high(s.via,q.s)-s.y[j])<=limits.joinRise;
    }))out.at(-1).via=s.via.name+' '+w.H.lines.indexOf(s.via);
  }
  for(const [i,s] of (w.valley?.roads||[]).entries()){
    const points=s.xz.map(([x,z])=>[x,10.05,z]);
    // cloud-junctions.js cuts the rim 2 m *outside* the carriageway.
    // Follow the actual flush crossing, not a global snapping tolerance.
    for(const first of [true,false]){
      const [x,,z]=first?points[0]:points.at(-1);
      const cut=w.T.valleyCuts.find(c=>hypot(c.x-x,c.z-z)<.005);
      if(!cut)continue;
      const n=cut.side/hypot(1,cut.slope);
      let join;
      for(let j=0;j<=12;j++){
        const X=x+j*.2*n*cut.slope,Z=z-j*.2*n,h=W.floor(X,Z,10.1,.19);
        if(abs(h-10.02)>.07||W.solid(X,Z,10.26,12.34)){join=null;break}
        join=[X,h,Z];
      }
      if(join)first?points.unshift(join):points.push(join);
    }
    add('valley '+i,s.kind,s.half,points);
  }
  if(out.length)return out;
  for(const [i,s] of w.map.lines.entries()){
    if(s.rail)continue;
    const n=2*(TOP+1),span=biome==='under'?SPANS[i-n]:null;
    add('map '+i,span?.kind||'street',s.w/2,s.p.map(([x,z],j)=>{
      // under-biome.js appends SPANS after both banks' level profiles.
      const y=biome==='under'?10+(i<n?level(i<=TOP?-1:1,i%(TOP+1)):span.P[j][2])
        :w.plan.ground.at(x,z).y;
      return [x,y,z];
    }));
  }
  return out;
}

function network(lines,bounds,{coverage,flag}){
  const buckets=new Map(),ends=[],links=lines.map(()=>new Set());
  let longest=0,meters=0,segments=0,portals=0,peak=0;
  function join(a,b){links[a].add(b);links[b].add(a)}
  // Intersections between interiors of polylines count only at the same
  // grade. A crossing freeway must not make a disconnected lane pass.
  function crossing(a,b){
    if(a.i===b.i||links[a.i].has(b.i))return;
    const det=a.dx*b.dz-a.dz*b.dx;
    if(abs(det)<1e-7)return;
    const x=b.p[0]-a.p[0],z=b.p[2]-a.p[2];
    const u=(x*b.dz-z*b.dx)/det,v=(x*a.dz-z*a.dx)/det;
    if(u<0||u>1||v<0||v>1)return;
    if(abs(mix(a.p[1],a.q[1],u)-mix(b.p[1],b.q[1],v))<=limits.joinRise)join(a.i,b.i);
  }
  const cell=x=>floor(x/64);
  for(const [i,{points,id,half,kind}] of lines.entries()){
    let worst=0,where,length=0;
    for(let k=1;k<points.length;k++){
      const p=points[k-1],q=points[k],len=distance(p,q);
      const grade=abs(p[1]-q[1])/max(.001,len);
      if(grade>worst){worst=grade;where=xyz(p)}
      if(len<.001)continue;
      length+=len;segments++;
      const s={p,q,i,dx:q[0]-p[0],dz:q[2]-p[2],len,half};
      for(let x=cell(min(p[0],q[0])-half-1);x<=cell(max(p[0],q[0])+half+1);x++)
        for(let z=cell(min(p[2],q[2])-half-1);z<=cell(max(p[2],q[2])+half+1);z++){
          const key=x+','+z;
          if(!buckets.has(key))buckets.set(key,[]);
          const list=buckets.get(key);
          for(const t of list)crossing(s,t);
          list.push(s);
        }
    }
    if(worst>(kind==='ramp'?limits.rampGrade:limits.roadGrade)+1e-5)
      flag('steep',{id,at:where,gradePct:round(100*worst)});
    peak=max(peak,worst);longest=max(longest,length);meters+=length;
    if(distance(points[0],points.at(-1))<.6&&abs(points[0][1]-points.at(-1)[1])<=limits.joinRise)continue;
    for(const p of [points[0],points.at(-1)])ends.push({i,p});
  }
  const ids=new Map(lines.map((line,i)=>[line.id,i]));
  for(const [i,line] of lines.entries())if(line.via&&ids.has(line.via))join(i,ids.get(line.via));
  for(const {i,p} of ends){
    let match=false;
    for(const s of buckets.get(cell(p[0])+','+cell(p[2]))||[]){
      if(s.i===i)continue;
      const t=min(1,max(0,((p[0]-s.p[0])*s.dx+(p[2]-s.p[2])*s.dz)/s.len**2));
      const q=at(s.p,s.q,t);
      if(distance(p,q)>s.half+.35||abs(p[1]-q[1])>limits.joinRise)continue;
      join(i,s.i);match=true;
    }
    if(match)continue;
    const {x0,z0,size}=bounds;
    if(lines[i].portals?.some(m=>hypot(m.x-p[0],m.z-p[2],m.y-p[1])<.01)){portals++;continue}
    if(p[0]<=x0||p[0]>=x0+size||p[2]<=z0||p[2]>=z0+size){portals++;continue}
    flag('deadEnd',{id:lines[i].id,at:xyz(p)});
  }
  const seen=new Set(),groups=[];
  for(let i=0;i<lines.length;i++)if(!seen.has(i)){
    const group=new Set([i]);
    for(const j of group){seen.add(j);for(const k of links[j])group.add(k)}
    groups.push([...group]);
  }
  groups.sort((a,b)=>b.length-a.length);
  for(const g of groups.slice(1)){
    const line=lines[g[0]];
    flag('detachedNetwork',{id:line.id,at:xyz(line.points[0]),roads:g.length});
  }
  Object.assign(coverage,{roads:lines.length,segments,roadMetres:round(meters),components:groups.length,
    ends:ends.length,offMapEnds:portals,longestRoad:round(longest),maxGradePct:round(peak*100)});
}

function blocks(cells,{coverage,flag}){
  let largest=0;
  for(const [index,{poly,use}] of cells.entries()){
    let twice=0,side=0;
    for(const [i,[x,z]] of poly.entries()){
      const [u,v]=poly[(i+1)%poly.length];
      twice+=x*v-z*u;side=max(side,hypot(x-u,z-v));
    }
    const area=abs(twice)/2;
    largest=max(largest,area);
    if(area>limits.blockArea||area<limits.smallBlock||side>limits.blockSide)
      flag('blockSize',{index,use,xz:poly[0]?.map(round),m2:round(area),longestSide:round(side)});
  }
  coverage.cells=cells.length;
  coverage.largestCellM2=cells.length?round(largest):null;
}

// For building-scale boxes near grade, inspect the actual foot of the shell
// at each corner. A wall, plinth or column immediately below the corner
// qualifies as support. A roof, raised podium or buried foundation is not
// itself a ground-floor shell. Only report penetration on sloping sites.
function footings({world:w,W},r){
  let shells=0,slopes=0;
  const D=w.data;
  for(const d of w.draws){
    if(d.mesh!=='box'||d.mover)continue;
    for(let j=d.first;j<d.first+d.count;j++){
      const i=j*12,x=D[i],y=D[i+1],z=D[i+2],a=D[i+3],u=D[i+4],h=D[i+5],v=D[i+6];
      if(h<3.6||min(u,v)<4||max(u,v)>125||abs(y-w.plan.ground.at(x,z).y)>3.5)continue;
      shells++;
      const c=Math.cos(a),s=Math.sin(a),corners=[];
      for(const m of [-.465,.465])for(const n of [-.465,.465]){
        const X=x+c*m*u+s*n*v,Z=z-s*m*u+c*n*v;
        corners.push({X,Z,ground:w.plan.ground.at(X,Z).y});
      }
      const heights=corners.map(p=>p.ground);
      if(max(...heights)-min(...heights)<.18)continue;
      slopes++;
      const low=corners.filter(({X,Z,ground})=>y-ground>limits.foundationGap&&
        !W.solid(X,Z,y-limits.foundationGap,y-.012)).sort((a,b)=>a.ground-b.ground)[0];
      const high=corners.sort((a,b)=>b.ground-a.ground)[0];
      const witness=p=>({mesh:'box',instance:j,at:xyz([p.X,y,p.Z]),terrain:round(p.ground)});
      if(low)r.flag('hanging',witness(low));
      if(high.ground-y>limits.burial&&min(...heights)<y+.3)r.flag('buried',witness(high));
    }
  }
  Object.assign(r.coverage,{shells,slopingShells:slopes});
}

// The production movement loop from civic-routes checks the same Prowl
// body out and back at 120 Hz. Upper visits starting on a disconnected
// floor do not establish access from street level.
function entrances(scene,r,drive=roundTrip){
  const {world:w}=scene;
  let entries=0,flights=0,visits=0;
  for(const f of w.interiors){
    const id=f.property.id;
    function run(name,route,base,rise,issue){
      try{
        assert(route?.length>=2,'No route');
        // The approach can begin on a lower sloping street. Use the
        // measured floor there, but still require the actual interior datum.
        const origin=scene.W.floor(...f.at(...route[0]),base+.1,.19);
        assert(abs(origin-base)<1,'No approach floor within one metre');
        const {turnHeight}=drive(scene,f,route,origin);
        assert(abs(turnHeight-base-rise)<.24,'Incorrect landing height '+round(turnHeight));
      }catch(e){
        const [x,z]=route?.length?f.at(...route[0]):[f.x,f.z];
        r.flag(issue,{id,name,at:xyz([x,base,z]),reason:e.message});
      }
    }
    entries++;
    run('entry',f.route,f.y,0,'noEntry');
    if(f.freightRoute){entries++;run('freight',f.freightRoute,f.y,0,'noEntry')}
    for(const {x,y,z,dir,run:span,rise} of f.flights||[]){
      flights++;
      run('flight',[[x,z-dir*.874],[x,z+dir*(span+1.193)]],f.y+y,rise,'unreachableLevel');
    }
    const tours=f.apartmentTours?.length?f.apartmentTours:f.upperRoute?[{route:f.upperRoute}]:[];
    for(const {route,title} of tours){
      visits++;
      const start=route[0]?.[2]??f.upperFloor,end=route.at(-1)?.[2]??f.upperFloor;
      if(start>.32&&!f.flights?.some(s=>abs(s.y+s.rise-start)<.24))
        r.flag('unreachableLevel',{id,at:xyz([f.x,f.y+start,f.z]),reason:'Upper tour starts above the entry without a connecting flight'});
      run(title||'upper',route,f.y+start,end-start,'unreachableLevel');
    }
  }
  Object.assign(r.coverage,{sites:w.interiors.length,entries,flights,upperTours:visits});
}

// The two Garrison switchbacks are solid meshes outside the road graph.
// Read the four actual slopes, including their scale and rotation. The
// landing between runs still needs a continuous drive check.
function rampGrades({world:w,VERT,INDEX,MESH},r){
  const D=w.data;
  r.coverage.hangarRamps=[];
  for(const d of w.draws)if(/^wkramp[AB][LR]$/.test(d.mesh)){
    const mesh=MESH[d.mesh];
    for(let id=d.first;id<d.first+d.count;id++){
      const o=id*12,a=D[o+3],top=new Map();
      for(let j=mesh.first;j<mesh.first+mesh.count;j++){
        const v=INDEX[j]*6,u=VERT[v]*D[o+4],y=VERT[v+1]*D[o+5]+D[o+1];
        top.set(u,max(y,top.get(u)??-Infinity));
      }
      const span=[...top.keys()].sort((a,b)=>a-b),lo=span[0],hi=span.at(-1);
      assert(hi>lo,'Invalid hangar ramp span');
      const grade=abs(top.get(hi)-top.get(lo))/(hi-lo);
      const point=u=>xyz([D[o]+u*Math.cos(a),top.get(u),D[o+2]-u*Math.sin(a)]);
      const sample={id:d.mesh,at:point(lo),to:point(hi),gradePct:round(100*grade)};
      r.coverage.hangarRamps.push(sample);
      if(grade>limits.rampGrade)r.flag('steep',sample);
    }
  }
}

export async function audit(L,{biome=new URLSearchParams(globalThis.location?.search).get('biome')||'city',seed}={}){
  assert(names.includes(biome),'Unknown biome '+biome);
  const r=report(),w=L.world;
  const lines=roads(w,biome,L.W);
  network(lines,w.map,r);
  if(biome==='wall')rampGrades(L,r);
  // Post-expansion map cells include individual Cloud Towers buildings.
  // Compare blocks only, never the individual building footprints.
  blocks(w.P?w.P.map(c=>({poly:c.p,use:c.use})):w.map.cells,r);
  footings(L,r);
  entrances(L,r);
  const notes=['Ground trips start at published approaches, not a citywide dock search. Only enterable sites have room routes.',
    'Blind ends include turning courts. Large cells can contain private alleys. Grounding covers near-grade box shells on slopes.'];
  if(biome==='under')notes.push('No block polygons. Map covers terraces and spans, omits the market lanes.');
  if(biome==='coast')notes.push('No block polygons. Heights from cove-streets profiles, including the canal crossings.');
  if(['oldtown','square'].includes(biome))notes.push('Map lines use terrain grades. Verify decks and bridges separately.');
  if(['oldtown','square'].includes(biome))notes.push('Some map cells mark districts and civic reserves.');
  if(biome==='wall')notes.push('Road graph covers the lower front grid and main highways. Separate mesh grades cover rear ramp runs only. Valley and interior links remain unproven.');
  if(biome==='towers')notes.push('Valley spurs use the valley datum. Verify portal joins against cloud-portals.mjs.');
  return {counts:r.counts,samples:r.samples,coverage:{biome,seed,...r.coverage,limits,notes}};
}

function selfTest(){
  const clean=report(),bad=report();
  const line=(id,...points)=>({id,points,kind:'road',half:3});
  const town=[line('through',[-40,0,0],[40,0,0]),line('cross',[0,0,-40],[0,0,40])];
  const bounds={x0:-35,z0:-35,size:70};
  network(town,bounds,clean);
  network([...town,line('cul-de-sac',[5,0,0],[5,0,20]),line('overpass',[-40,8,-8],[40,22,-8])],bounds,bad);
  assert.equal(bad.counts.deadEnd,1);
  assert.equal(bad.counts.detachedNetwork,1);
  assert.equal(bad.counts.steep,1);
  const cell=l=>({poly:[[0,0],[l,0],[l,50],[0,50]]});
  blocks([cell(100)],clean);
  blocks([cell(500),cell(1)],bad);
  assert.equal(bad.counts.blockSize,2);
  function shell(slope,support){
    const data=[0,0,0,0,10,6,12,0,0,0,0,0];
    return {world:{draws:[{mesh:'box',first:0,count:1}],data,plan:{ground:{at:x=>({y:slope*x})}}},
      W:{solid:()=>support}};
  }
  footings(shell(.11,true),clean);
  footings(shell(.3,false),bad);
  const site={property:{id:'test'},x:0,y:0,z:0,at:(x,z)=>[x,z],route:[[0,2],[0,-2]],
    flights:[{x:0,y:0,z:0,dir:1,run:4,rise:3}]};
  const scene={world:{interiors:[site]},W:{floor:()=>0}};
  const simulator=(_,f,route)=>({turnHeight:route[1][1]>0?3:0});
  entrances(scene,clean,simulator);
  site.route=[];site.flights[0].rise=6;
  entrances(scene,bad,simulator);
  for(const key of Object.keys(bad.counts)){
    assert.equal(clean.counts[key],0,key+' false positive');
    assert(bad.counts[key]>0,key+' missed injected fault');
  }
  console.log(JSON.stringify({selfTest:'streets',control:clean.counts,injected:bad.counts}));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2);
  if(args.includes('--self-test'))selfTest();
  else{
    const [biome='city',value]=args.filter(v=>v!=='--strict'),seed=Number(value??(/^(town|suburb)$/.test(biome)?7:8));
    assert(names.includes(biome)&&Number.isSafeInteger(seed),'Expected a biome and optional integer seed');
    const result=await audit(await load(biome,seed),{biome,seed});
    console.log(JSON.stringify(result,null,2));
    if(args.includes('--strict')&&Object.values(result.counts).some(Boolean))process.exitCode=1;
  }
}
