// From capital/ run node chunk/audit/court-refits.mjs [--replay].
// No game or survey writes. --replay uses the recorded City 8 footprints,
// B7 plinth dimensions and original road geometry from the last full run.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {area,cut,holds,edges,middle} from '../../src/fabric.js';
const read=p=>JSON.parse(readFileSync(p));
const f='research/court-refits',replay=process.argv.includes('--replay');
const {hypot,abs,min,max,round,sin,cos,atan2}=Math;
const n=(a,k=3)=>Number(a.toFixed(k));
const g=p=>p.map(v=>n(v,4));
const delta=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const pairs=p=>p.slice(1).map((b,i)=>[p[i],b]);
const lineAt=([a,b],k,t)=>a[1-k]+(t-a[k])*(b[1-k]-a[1-k])/(b[k]-a[k]);
const meet=([[x,y],[u,v]],[[a,b],[c,d]])=>{
  const n=((a-x)*(d-b)-(b-y)*(c-a))/((u-x)*(d-b)-(v-y)*(c-a));
  return [x+(u-x)*n,y+(v-y)*n];
};
const normal=p=>area(p)<0?p.toReversed():p;
const intersection=(p,b)=>edges(normal(b)).reduce((v,e)=>v.length?cut(v,...e.a,...e.in):[],p);
const intersects=(p,q)=>abs(area(intersection(normal(p),normal(q))))>.001;
const sum=p=>p.reduce((a,b)=>a+b,0);
const segmentDistance=([x,z],[[a,b],[c,d]])=>{
  const u=c-a,v=d-b,t=min(1,max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));
  return hypot(x-a-u*t,z-b-v*t);
};
const margin=(p,q)=>min(...pairs([...q,q[0]]).map(e=>segmentDistance(p,e)));
const dist=(p,q)=>holds(normal(q),...p)?0:margin(p,q);
const trial=read('chunk/shots/city/B7/survey.json'),options=read('research/district-options.json')[0].north[1];
const [west,east]=options.roads.map(l=>l.route);
const C=cos(trial.angle),S=sin(trial.angle),[X,Z]=trial.origin;
const mapWalk=([u,v])=>[X+C*u+S*v,Z-S*u+C*v],local=([x,z])=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C];
async function survey(){
  if(replay)return read(f+'.json').survey;
  const {P,w,plots,specials}=await import('./city-atlas.mjs');
  const c=P[25],town=plots.map((p,id)=>({id,p:p.poly,x:p.x,z:p.z,h:p.height})).filter(b=>plots[b.id].k===25);
  const leases=w.retail.filter(t=>holds(c.p,t.x,t.z));
  const lanes=options.roads.flatMap(l=>l.affected.map(p=>town.find(t=>delta([t.x,t.z],p)<.001).id));
  const keep=town.filter(t=>!lanes.includes(t.id)&&!trial.displaced.some(d=>d.id===t.id));
  const pieces=c.blocks.map(p=>[p]);
  for(const [[x,z],[X,Z]] of [west,east]){
    const D=hypot(X-x,Z-z),nx=(z-Z)/D,nz=(X-x)/D;
    for(const t of keep){
      const s=Math.sign((t.x-x)*nx+(t.z-z)*nz);
      t.p=cut(t.p,x+3*nx*s,z+3*nz*s,nx*s,nz*s);
    }
    pieces.forEach((parts,i)=>pieces[i]=parts.flatMap(p=>[-1,1].map(s=>cut(p,x+3*nx*s,z+3*nz*s,nx*s,nz*s))).filter(p=>area(p)>.5));
  }
  const special=specials.filter(t=>t.k===25),a=read('research/city-options.json').plans[1];
  const regions=[[8,0],[8,1],'s2',[9,0],[9,1],[12,0],[12,1],[13,0],[13,1],16,17,14,15,'s0',...a.parcels.map((p,i)=>'a'+i),28,18,19,21,[20,0],[20,1],[24,0],[24,1],[23,0],[23,1],[25,0],[25,1],[26,0],[26,1],27,'s1',3,2,6,7,11,10,22].map(rec=>typeof rec==='number'?pieces[rec][0]:typeof rec==='string'?rec[0]==='s'?special[rec[1]].poly:a.parcels[rec[1]]:pieces[rec[0]][rec[1]]);

  const collector=[middle(options.collector.slice(0,2)),middle(options.collector.slice(2,4))];
  const junctions=[meet(collector,c.p.slice(0,2)),meet(collector,c.p.slice(2,4))];
  const edge=[...w.T.E.values()].find(e=>e.cells.includes(25)&&e.kind==='main');
  const centre=[edge.a,edge.b].map(k=>[w.T.V[k].x,w.T.V[k].z]).sort((a,b)=>a[0]-b[0]);
  const j=meet(centre,west);
  const line=w.H.lines.find(e=>e.kind==='way'&&e.xz.some(p=>delta(p,j)<10));
  const viaduct=line.xz.flatMap((p,i)=>delta(p,j)<75?[{p,y:line.y[i]}]:[]);
  const scene=[],D=w.data;
  const aisles=w.traffic.tables.findIndex(t=>t.pts.length===6&&
    [t.pts.slice(0,3),t.pts.slice(3,6)].every(([x,y,z])=>centre.some(p=>delta(p,[x,z])<.01)));
  const offsets=[...new Set(w.traffic.movers.filter(t=>t.path===aisles&&t.dir===1).map(t=>t.off))].sort((a,b)=>a-b);
  for(const d of w.draws){
    if(d.mover)continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const [x,y,z,a,b,h,l]=D.slice(i,i+7);
      if(delta([x,z],j)>66||y>19.62||x> -693)continue;
      if(!['leaf','pine','box','car','kerbCap','drainSeat','coverSeat'].includes(d.mesh))continue;
      if(d.mesh==='box'&&h<.6&&l<5)continue;
      const p=rect(-b/2,-l/2,b/2,l/2).map(([u,v])=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]);
      scene.push({mesh:d.mesh,x,z,y,b,h,l,p});
    }
  }
  const island=[...w.draws.filter(d=>d.mesh==='box'&&!d.mover)].flatMap(d=>{
    const result=[];for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const [x,y,z,a,b,h,l]=D.slice(i,i+7);if(b<200||abs(l-14)>.001||abs(.32-h)>.01)continue;
      if(segmentDistance(j,[[x-b/2*cos(a),z+b/2*sin(a)],[x+b/2*cos(a),z-b/2*sin(a)]])<1)result.push({x,z,a,b,h,l,y});
    }
    return result;
  });
  return {boundary:c.p,kerb:c.kerb,lot:c.lot,regions,keep,leases,lanes,centre,j,scene,island,offsets,viaduct,half:line.half,junctions};
}
const measured=await survey();
const {boundary,regions,keep,leases,centre,kerb,lot,j,viaduct,scene,island,junctions,offsets}=measured;
assert.deepEqual([regions.length,keep.length,leases.length],[45,523,117]);
const at=i=>regions[i-1],addresses=i=>leases.filter(t=>holds(at(i),t.x,t.z)),plotsIn=i=>keep.filter(t=>holds(at(i),t.x,t.z));

// s follows the arterial southeast. d is normal to the road towards the campus.
const length=delta(...centre),[u,v]=[0,1].map(k=>(centre[1][k]-centre[0][k])/length);
const onRoad=(s,d)=>[j[0]+s*u+d*v,j[1]+s*v-d*u];
const sd=([x,z])=>[(x-j[0])*u+(z-j[1])*v,(x-j[0])*v-(z-j[1])*u];
const road=sd(kerb[1])[1],limit=sd(lot[1])[1];
const driveX=-737.1,live=offsets.at(-1),r=12,theta=Math.acos(v);
const zAt=(x,d)=>j[1]+((x-j[0])*v-d)/u;
const hit=[driveX,zAt(driveX,live)],end=[driveX,hit[1]-r*Math.tan(theta/2)];
const arc=t=>[driveX+r-r*cos(theta*t),end[1]+r*sin(theta*t)];
const entry=[onRoad(10,live),...Array.from({length:33},(_,i)=>arc(1-i/32)),[driveX,5973]];
const crowns=scene.filter(b=>['pine','leaf'].includes(b.mesh));
const piers=scene.filter(b=>b.mesh==='box'&&b.y<8&&b.h>8&&b.l>3);
const parked=scene.filter(b=>b.mesh==='car'&&abs(sd([b.x,b.z])[1])<7);
const curb=[driveX,zAt(driveX,road)];
const skewWidth=3.4/u;
const pointClearance=(x,z)=>min(...pairs(entry).map(e=>segmentDistance([x,z],e)));
const moveFrom=crowns.find(t=>abs(t.x+738.432)<.01);
const moveTo=onRoad(-45.4,25.9);
const furniture=scene.filter(t=>t.mesh==='box'&&t.h===Math.fround(1.05)&&t.x>=-739&&t.x<=-735&&t.z>=5979&&t.z<5980);
const lamp=scene.find(t=>t.mesh==='box'&&abs(t.x+733.37)<.02&&abs(t.z-5979.857)<.1);
const roadData={
  groundWidth:2*road,reserveWidth:2*limit,deckWidth:2*measured.half,deckY:viaduct[0].y,
  stationDirection:[u,v],campusNormal:[v,-u],vehiclePath:entry,radius:r,bendDeg:theta*180/Math.PI,
  kerb:curb,kerbCut:skewWidth,tangent:arc(1),straight:end,lotEdge:[driveX,zAt(driveX,limit)],
  nominalAxis:j,sidestep:live-measured.half,pierOffsets:piers.map(t=>sd([t.x,t.z])),
  shifts:[{what:'tree and pit',from:[moveFrom.x,moveFrom.z],to:moveTo},
    {what:'lamp',from:[lamp.x,lamp.z],to:[-730,5980.3]}],
  remove:furniture.map(t=>[t.x,t.z])
};
assert.deepEqual(offsets,[9.9,13.2,16.5]);
assert(abs(road-25)<.01&&abs(limit-30)<.01&&island[0].l===14&&piers.length>=4);
assert(viaduct.every(t=>abs(sd(t.p)[1])<.001&&t.y===19.6));
assert(furniture.length===3);
assert(crowns.filter(t=>t!==moveFrom).every(t=>pointClearance(t.x,t.z)-t.b/2>1.7));
assert(min(...entry.map(p=>sd(p)[1]))>measured.half+1.7);
assert(min(...entry.map(p=>sd(p)[1]))>island[0].l/2+1.7);
assert(pointClearance(...moveTo)>5);
console.log('West junction',g(curb),n(skewWidth),n(roadData.bendDeg),g(moveTo));
// Fit each replacement against the retained neighbours. Coordinates below
// use world x,z except at 22, which uses the B7 stair's u,v basis directly.
const ringEdges=p=>pairs([...p,p[0]]);
const station=(i,use)=>addresses(i).find(t=>t.use===use);
const doors=[station(2,'press'),station(9,'ceramics'),station(22,'linen'),station(29,'ceramics')];
const [px,pz]=[doors[0].x,doors[0].z];
const shops=[
  {id:2,name:'School press',p:rect(px-1.7,pz-2.1,px+1.7,pz+2.1),h:4,wall:.14,
    opening:[[px-1.7,pz-.8],[px-1.7,pz+.8]],r:.95,approach:[[-734.1,pz],[px,pz]],
    fit:[[px-1.48,pz-1.9,px+.52,pz-1.32,'Print'],[px+.88,pz-1.9,px+1.48,pz-1.15,'Ink'],
      [px-.95,pz+1.44,px+1.5,pz+1.91,'Pickup']]},
  {id:9,name:'Pottery and packing',p:rect(-732.6,5962,-726.4,5978.8),h:11,wall:.2,
    opening:[[-732.6,5975.9],[-732.6,5977.7]],r:1.05,approach:[[-734.1,5976.8],[-727.778,5976.8]],
    fit:[[-732.28,5962.4,-730.03,5966.8,'Stair'],[-729.1,5962.4,-726.8,5966.8,'Stock'],
      [-729.4,5968,-726.8,5971,'Pack'],[-732.29,5968,-731.7,5974.98,'Rack'],
      [-729.6,5973.85,-726.8,5974.7,'Sales']]},
  {id:22,name:'Linen below the stair',p:rect(12.81,125.65,17.85,133.55),h:3.6,wall:.22,
    opening:[[15.53,133.55],[17.23,133.55]],r:.85,approach:[[2.3,136.2],[16.38,136.2],[16.38,132.43]],
    fit:[[13.15,126.0,14.28,129.1,'Rolls'],[14.57,126,17.49,126.82,'Stock'],
      [13.15,130.4,15.1,131.18,'Fold'],[13.15,132.45,14.98,133.16,'Returns']]},
  {id:29,name:'Cup exchange',p:[[-346.43,5845.4],[-343.89,5845.4],[-344.62,5851.4],[-346.65,5851.4]],h:4,wall:.12,
    opening:[[0,5846.95],[0,5848.55]].map(([_,z])=>[lineAt([[-343.89,5845.4],[-344.62,5851.4]],1,z),z]),
    r:.91,approach:[[-342.8,5847.75],[-345.314,5847.75]],
    fit:[[-346.22,5845.62,-344.28,5846.24,'Display'],[-346.30,5849.2,-344.65,5849.74,'Sales'],
      [-346.4,5850.87,-344.88,5851.16,'Stock']]}
];
const plinth=trial.boxes.find(b=>b.id==='landing'&&b.y===0&&b.h===3.6);
assert.deepEqual(shops[2].p,rect(plinth.u0,plinth.v0,plinth.u1,plinth.v1));
for(const [i,q] of shops.entries()){
  const t=doors[i],walk=q.id===22,project=p=>walk?mapWalk(p):p;
  const lease=walk?local([t.x,t.z]):[t.x,t.z],p=q.p.map(project);
  assert(holds(q.p,...lease));
  assert(p.every(v=>holds(at(q.id),...v)),'outside '+q.id);
  const overlaps=keep.filter(k=>intersects(p,k.p));
  assert(!overlaps.length,q.id+' overlaps '+overlaps.map(b=>b.id));
  const interiors=q.fit.map(a=>rect(...a.slice(0,4)));
  for(const [idx,b] of interiors.entries()){
    assert(b.every(v=>holds(q.p,...v)&&margin(v,q.p)>=q.wall-.001),'fixture at '+q.id+' / '+idx);
    assert(interiors.slice(idx+1).every(t=>!intersects(t,b)));
  }
  const clearance=min(margin(lease,q.p)-q.wall,...interiors.map(r=>dist(lease,r)));
  assert(clearance>=q.r,q.id+' - '+clearance);
  assert(q.opening.every(p=>margin(p,q.p)<.001));
  assert(min(...q.approach.flatMap(pt=>interiors.map(p=>dist(pt,p))))>q.r-.002);
  // 1.40 m clear approach diameter including all four door jambs.
  const walls=ringEdges(q.p).flatMap(([a,b])=>{
    const [x,y]=q.opening;
    if(segmentDistance(x,[a,b])>.001||segmentDistance(y,[a,b])>.001)return [[a,b]];
    return delta(a,x)<delta(a,y)?[[a,x],[y,b]]:[[a,y],[x,b]];
  });
  let jamb=100;
  for(const [a,b] of pairs(q.approach)){
    const steps=Math.ceil(delta(a,b)/.02);
    for(let i=0;i<=steps;i++){
      const h=a.map((t,k)=>t+(b[k]-t)*i/steps);
      jamb=min(jamb,...interiors.map(p=>dist(h,p)),...walls.map(e=>segmentDistance(h,e)));
    }
  }
  assert(jamb>.71,'door '+q.id);
  const fore=q.approach.map(project);
  const blockers=keep.map(b=>b.p);
  if(walk)blockers.push(...trial.boxes.filter(b=>b!==plinth&&b.y<2.85).map(b=>rect(b.u0,b.v0,b.u1,b.v1).map(mapWalk)));
  let next=1e3;
  for(const [a,b] of pairs(fore)){
    const steps=Math.ceil(delta(a,b)/.1);
    for(let i=0;i<=steps;i++){
      const h=a.map((t,k)=>t+(b[k]-t)*i/steps);
      for(const p of blockers)if(delta(p[0],h)<40)next=min(next,dist(h,p));
    }
  }
  assert(next>1.19,'approach '+q.id+' '+next);
  Object.assign(q,{leaseId:t.id,lease,world:[t.x,t.z],oldEnvelope:[t.width,t.depth],gross:area(p),
    minJamb:jamb,insideMargin:clearance,doorWidth:delta(...q.opening),nextSolid:next,worldDoor:q.opening.map(project),footprint:p});
  console.log('Refit',q.id,'area, width, radius, approach',g([q.gross,q.doorWidth,clearance,next]));
}

// Block rules operate in fractions of true site edges. 36 uses a four-corner
// inscribed shape, leaving the clipped west corner open. Retained towers and
// repair houses use their original measured orientation and shell height.
const ids={7:[0,1,2,3],10:[0,1,2,3],24:[1,2,3,0],36:[2,3,4,0],40:[2,3,0,1],43:[1,2,3,0]};
const frame=id=>{
 const region=regions[id-1], [a,b,c,d]=ids[id].map(k=>region[k]);
 const evalAt=(r,s)=>[0,1].map(i=>(a[i]*(1-r)+b[i]*r)*(1-s)+(d[i]*(1-r)+c[i]*r)*s);
 return {region,evalAt};
};
const blocks=[];
function study(id,name,idea,detail,build){
  const {region,evalAt}=frame(id),old=plotsIn(id);
  const p=t=>evalAt(...t);
  const plan={id,name,idea,detail,region,old:old.map(t=>t.id),buildings:[],routes:[],over:[]};
  const volume=(h,xy,label='')=>plan.buildings.push({h,p:xy.map(p),label});
  const bar=(h,l,t,r,b,label)=>volume(h,rect(l,t,r,b),label);
  const saved=key=>{
    const {h,p}=old.find(t=>t.id===key);
    plan.buildings.push({h,p,keep:key});
  };
  const join=(top,base,xy)=>plan.over.push({top,base,p:xy.map(p)});
  const path=(width,xy,job='walk')=>plan.routes.push({width,p:xy.map(p),job});
  build({bar,volume,saved,join,path});
  const b=plan.buildings;
  for(const [i,t] of b.entries()){
    assert(t.p.every(q=>holds(region,...q)||margin(q,region)<1e-7),'outside block '+id);
    assert(!b.slice(i+1).some(u=>intersects(u.p,t.p)),id+' collision');
    assert(keep.filter(t=>!old.includes(t)).every(other=>!intersects(other.p,t.p)),id+' hits retained neighbour');
  }
  plan.doors=addresses(id).map(t=>{
    const host=b.find(t1=>holds(normal(t1.p),t.x,t.z));
    assert(host,'lost '+id+' '+t.use);
    return {id:t.id,p:[t.x,t.z],use:t.use,host:b.indexOf(host)};
  });
  for(const link of plan.routes){
    let best=100;
    for(const [a,z] of pairs(link.p)){
      const steps=Math.ceil(delta(a,z)/.1);
      for(let i=0;i<=steps;i++){
        const h=a.map((t,k)=>t+(z[k]-t)*i/steps);
        best=min(best,...b.map(t=>dist(h,t.p)));
      }
    }
    assert(best>=link.width/2+.05,'route '+id+' '+best);
    link.minToSide=best;
  }
  const m2=t=>sum(t.map(x=>area(x.p)));
  Object.assign(plan,{site:area(region),oldM2:m2(old),newM2:m2(b),height:b.map(t=>n(t.h,1)),
     proposedOpen:100*(1-m2(b)/area(region)),kept:b.filter(t=>t.keep).map(t=>t.keep)});
  console.log('Block',id,'sites / m² / open % / paths',old.length,g([plan.site,plan.oldM2,plan.newM2,plan.proposedOpen,...plan.routes.map(t=>t.minToSide)]));
  blocks.push(plan);
}
study(7,'School theatre','A gallery opens onto an outdoor stage.','4 m school path through to the south lane.',({bar,path})=>{
  bar(9,.015,0,.25,.59,'Gallery');bar(13,.015,.59,.41,.96,'Homes');
  bar(11,.70,.015,.97,.54,'Studio');bar(9,.77,.54,.97,.96);
  bar(6,.54,.71,.77,.96,'Stage');
  path(4,[[.47,0],[.47,1]]);
});
study(10,'Listening arcade','A skylit record hall with two open ends.','Covered walk stays open after the shutters close.',({bar,join,path})=>{
  bar(10,0,.025,.31,.38);bar(13,0,.38,.31,.68,'Counter');
  bar(9,0,.68,.31,.98,'Vinyl');bar(7,.69,.075,.97,.52);
  bar(12,.69,.52,.97,.89);
  join(7.1,5.3,rect(.28,.12,.72,.87));
  path(6,[[.5,0],[.5,1]]);
});
study(24,'Bakers’ steps','Three terraces rise from the collector.','A slot between ovens leads out to the rear.',({bar,path})=>{
  bar(6,0,.34,.26,1,'Bread');bar(6,.05,.04,.26,.34);
  bar(10,.26,.14,.49,.96);bar(14,.56,.10,.82,1,'Bistro');
  bar(10,.82,.32,1,1,'Diner');bar(7,.82,.10,.93,.32);
  path(4,[[.525,0],[.525,1]]);
});
study(36,'Kiln yard','A recessed working court for fragile loads.','Two gates keep trolleys behind the shops.',({bar,path})=>{
  bar(8,0,.53,.24,1,'Tools');bar(14,.24,.58,.64,1,'Pottery');
  bar(10,.64,.53,.98,1,'Repair');bar(6,.28,.01,.72,.24,'Store');
  bar(8,.015,.04,.12,.40);bar(7,.9,.015,.99,.43);
  path(4,[[.2,0],[.2,.39],[.81,.39],[.81,0]],'cart');
});
study(40,'Radio bridge','Two test rooms share a clear span.','Keep the tall pair facing the avenue.',({bar,saved,join,path})=>{
  saved(1727);saved(1746);
  bar(17,.03,.04,.35,.35);bar(13,0,.35,.35,.56,'Repair');
  bar(9,.65,.08,.96,.34);bar(15,.65,.34,.96,.56,'Tuning');
  bar(8,.05,.69,.28,.81);bar(10,.78,.69,.96,.84);
  join(10,6.4,rect(.32,.41,.68,.50));
  path(5,[[.5,0],[.5,.623],[1,.623]]);
});
study(43,'Repair pocket','Keep two little houses at the lane exit.','A diagonal path opens into the parts market.',({bar,volume,saved,path})=>{
  saved(1921);saved(1923);
  volume(13,[[.01,.025],[.37,.025],[.21,.67],[.01,.67]]);
  volume(9,[[.32,.98],[.53,.98],[.53,.20],[.49,.20]]);
  bar(6,.55,.02,.77,.28);bar(9,.79,.02,.975,.30);
  bar(8,.54,.59,.64,.98);
  path(4,[[.44,0],[.26,.81],[.26,1]]);
});

const tally={sites:blocks.length,original:sum(blocks.map(q=>q.old.length)),kept:sum(blocks.map(q=>q.kept.length)),
  leases:sum(blocks.map(q=>q.doors.length)),siteM2:sum(blocks.map(q=>q.site)),oldM2:sum(blocks.map(q=>q.oldM2)),newM2:sum(blocks.map(q=>q.newM2))};
assert.equal(tally.leases,13);
const data={survey:measured,westJunction:roadData,shops,blocks,tally};
writeFileSync(f+'.json',JSON.stringify(data)+'\n');
console.log('Six areas',tally);
const W=3600,H=3280,out=[],add=p=>out.push(p);
const ink='#152F42',paper='#FAFAF6',muted='#4C6570',red='#AD4222',teal='#006A60',mint='#99CFBB',
  gold='#F6C65B',light='#EBEEE9',roadCol='#DADBD6',grey='#9EAEB2';
const num=t=>String(t).padStart(2,'0');
const label=(x,y,t,sz=26,c=ink,w=500,a='start',more='')=>add(`<text x="${x}" y="${y}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="${sz}" font-weight="${w}" text-anchor="${a}" fill="${c}" ${more}>${String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`);
const xy=p=>p.map(v=>v.map(t=>n(t,2)).join(',')).join(' ');
const poly=(p,fill,c='none',sw=1,more='')=>add(`<polygon points="${xy(p)}" fill="${fill}" stroke="${c}" stroke-width="${sw}" ${more}/>`);
const box=(x,y,w,h,...a)=>poly(rect(x,y,x+w,y+h),...a);
const line=(p,c,w=1,dash='none',more='')=>add(`<polyline points="${xy(p)}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" fill="none" stroke-linejoin="round" ${more}/>`);
const dot=(x,y,r,c,b='none',s=1)=>add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="${s}"/>`);
const open=(id,x,y,w,h)=>add(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">`);
const badge=(x,y,t,c=teal,r=27)=>{dot(x,y,r,c,paper,3);label(x,y+r*.34,num(t),r*.98,paper,700,'middle')};
function tag(x,y,t,c=ink,sz=23){
  const w=t.length*.55*sz+30;
  box(x-w/2,y-sz*.78,w,sz*1.52,c);
  label(x,y+sz*.34,t,sz,paper,600,'middle');
}
function arrow(a,b,c=ink,w=4,l=14){
  const L=delta(a,b),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
  line([a,b],c,w);
  poly([b,[b[0]-u*l+v*l*.55,b[1]-v*l-u*l*.55],[b[0]-u*l-v*l*.55,b[1]-v*l+u*l*.55]],c);
}
function scale(x,y,k,m){
  box(x,y,k*m,8,ink);box(x+k*m/2,y+2,k*m/2-2,4,paper);
  label(x,y-9,m+' m',22,ink,600);
}
function numbered(x,y,t,c=ink,size=42){
  label(x,y,t,size,c,700);
}
add(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
box(0,0,W,H,paper);
label(62,59,'CITY     /     08       •       CAMPUS DISTRICT 25       •       T–018     /     2A',30,teal,700);
numbered(58,146,'Court Walk    /    Six blocks around the campus',ink,74);
label(3535,79,'101 building footprints to replace',40,ink,650,'end');
label(3535,137,'Four shop refits    •    One new ground junction    •    Plan for review',31,muted,500,'end');
const map=([x,z])=>[62+(x+967)*2.67,195+(z-5787)*2.67];
open('district',62,195,2440,863);
box(62,195,2440,863,light);
for(const [i,[a,b]] of ringEdges(boundary).entries())line([a,b].map(map),roadCol,2.67*(i===1?60:36.8));
poly(boundary.map(map),roadCol);
poly(lot.map(map),paper);
for(const [i,p] of regions.entries()){
  const special=[3,14,38].includes(i+1),walk=i>=14&&i<=21;
  poly(p.map(map),special?'#DBE8C9':walk?'#DEDFEA':'#E3E5DF','#8DA0A4',1.2);
}
for(const l of [west,east]){
  const p=l===west?[[west[0][0],curb[1]],l.at(-1)]:l;
  line(p.map(map),'#D8815E',6*2.67);
}
line(junctions.map(map),'#84959B',11*2.67);
line(centre.map(map),'#9DABAF',25.2*2.67);
line(centre.map(map),paper,2,'16 7');
line(entry.map(map),paper,7);line(entry.map(map),red,4);
const changed=new Set(blocks.flatMap(t=>t.old));
for(const b of keep)if(!changed.has(b.id))poly(b.p.map(map),'#B9C5C8','#8C9DA6',.8);
for(const b of trial.boxes.filter(b=>b.y<2.85))poly(rect(b.u0,b.v0,b.u1,b.v1).map(mapWalk).map(map),ink);
for(const q of blocks){
  poly(q.region.map(map),mint,teal,3);
  for(const b of q.buildings)poly(b.p.map(map),b.keep?ink:'#548F86',teal,1.3);
}
for(const t of leases)dot(...map([t.x,t.z]),3.4,paper,muted,1);
for(const b of blocks)badge(...map(middle(b.region)),b.id);
for(const [i,q] of shops.entries()){
  const [x,y]=map(q.world),[dx,dy]=[[-9,-99],[104,49],[5,101],[-4,-105]][i];
  line([[x,y],[x+dx,y+dy]],red,3.2);dot(x,y,8,red,paper,2);badge(x+dx,y+dy,q.id,red);
}
const [jx,jz]=map(curb);
dot(jx,jz,34,'none',red,4);
line([[jx-35,jz],[jx-129,jz+61],[jx-247,jz+61]],red,3);
tag(jx-186,jz+61,'West entry',red);
tag(...map([-681,5873]),'School');
tag(...map([-555,5877]),'West court');
tag(...map([-243,5904]),'East court');
tag(...map([-161,6045]),'Office');
tag(...map([-531,5998]),'Court Walk',ink);
tag(...map([-416,6063]),'Collector',muted,21);
tag(...map([-722,5902]),'6 m',red,20);
tag(...map([-349,5916]),'6 m',red,20);
scale(94,1017,2.67,100);
arrow([2453,291],[2453,233],ink,4,18);
label(2453,325,'N',24,ink,700,'middle');
add('</g>');
numbered(2555,230,'The van turns in at ground level',ink,44);
const J=([x,z])=>[2555+(x+769)*11,262+(z-5972)*11];
open('join',2555,262,981,645);
box(2555,262,981,645,'#F2EFE3');
line(centre.map(J),roadCol,50*11);
const offset=d=>[onRoad(-100,d),onRoad(100,d)].map(J);
line(offset(limit),ink,2);
line(offset(road),paper,5);
line(offset(0),'#BCC8CB',25.2*11);
for(const side of [-1,1]){
  line(offset(side*12.6),muted,2,'9 6');
  for(const a of offsets)line(offset(side*a),paper,2,'14 8');
}
const islandAt=sd([island[0].x,island[0].z])[0]+island[0].b/2;
line([onRoad(-100,0),onRoad(islandAt,0)].map(J),'#82928E',14*11);
for(const b of [...parked,...piers])poly(b.p.map(J),b.mesh==='car'?'#DCE3E4':ink,'#465866',1.6);
for(const b of crowns)if(b!==moveFrom)dot(...J([b.x,b.z]),13,teal,paper,1.6);
dot(...J(moveTo),13,teal,paper,1.6);
dot(...J([moveFrom.x,moveFrom.z]),14,'none',red,3);
arrow(J([moveFrom.x,moveFrom.z]),J(moveTo),teal,3,13);
for(const d of [0,1]){
  const x=d===0?-738.8:-735.2,X=d===0?-735.4:-733;
  poly([[x,5968],[X,5968],[X,zAt(X,d===0?22:27)],[x,zAt(x,d===0?22:27)]].map(J),d===0?'#C5B4A2':mint);
}
line([onRoad(-58,28.5),onRoad(16,28.5)].map(J),teal,2.8,'10 6');
line(entry.map(J),paper,12);line(entry.map(J),red,7);
arrow(J([driveX,5980]),J([driveX,5974]),red,7,22);
arrow(J(onRoad(16,live)),J(onRoad(8,live)),red,7,22);
tag(3340,320,'Northbound',red,25);
tag(3353,382,'3.4 m drive  +  2.2 m walk',ink,22);
line([[3165,382],J([-734.1,5984])],ink,2);
tag(3340,520,'12 m radius',red);
line([[3240,520],J(arc(.5))],red,2);
tag(2740,799,'25.2 m deck above',muted);
line([[2957,790],J(onRoad(-24,0))],ink,2);
tag(2707,853,'Parking and piers stay');
tag(...J(onRoad(12,16.5)),'NW',red,18);
add('</g>');
label(2555,957,'Ground road     50 m      /      Island     14 m      /      Footway     5 m',27,ink,650);
label(2555,1004,'Open 5.10 m of kerb. Keep the footway level across the turn.',27,muted);
label(2555,1046,'Move one tree and lamp. The deck has no new ramp.',27,muted);

box(62,1091,3474,2,'#8C9DA3');
numbered(62,1158,'Four doors at the original addresses',ink,47);
label(3535,1157,'Red dot   /   lease point     •     Dashed ring   /   turning space     •     Teal   /   approach',28,muted,550,'end');
const intents=[
 ['West shutter on the school lane','Copy bench and pickup drawers'],
 ['West entrance on the lane','Shop below two storeys of homes'],
 ['South door on the avenue','Retain stair and 3.60 m landing'],
 ['East shutter beside the bakery','Display, sales and tray storage']
];
for(const [index,q] of shops.entries()){
  const x=62+880*index,xc=x+413;
  open('s'+index,x,1185,837,918);
  badge(x+29,1224,q.id,red,27);
  numbered(x+77,1237,q.name,ink,37);
  open('fixture'+index,x,1310,837,583);
  const k=[110,34,50,89][index],mid=middle(q.p),pt=([a,b])=>[xc+(a-mid[0])*k,(index===2?1521:1600)+(b-mid[1])*k];
  const [a,b]=q.p[0],[u,h]=q.p[2];
  const R=(p,...args)=>poly(p.map(pt),...args);
  const L=(p,...args)=>line(p.map(pt),...args);
  if(index===0||index===1){
    R(rect(-735.2,b-20,-733,h+20),mint);
    R(rect(-738.8,b-20,-735.4,h+20),roadCol);
    const [[X,Y]]=q.opening.map(pt);
    if(index===1)tag(X-81,Y-160,'Walk',teal,20);
  }
  if(index===2){
    R(rect(5,134.99,20,137.4),mint);
    for(let i=0;i<8;i++)R(rect(12.81-(i+1)*.305,125.65,12.81-i*.305,133.55),'#D7DEE0',muted,1.2);
    line([pt([10.4,129.5]),pt([12.8,129.5])],ink,3);
    tag(...pt([11.42,127.5]),'Stair',ink,21);
  }
  if(index===3){
    const edge=at(29).slice(1,3);
    const side=t=>lineAt(edge,1,t);
    R([[side(b-10),b-10],[side(b-10)+2.2,b-10],[side(h+10)+2.2,h+10],[side(h+10),h+10]],mint);
    const other=keep.find(t=>t.id===2120);
    R(other.p,'#D9E0E2',muted,2);
    tag(...pt([-347.89,5849]),'Bakery',ink,22);
  }
  R(q.p,'#F3E9CF',ink,max(5,k*q.wall));
  for(const [x0,y0,x1,y1,text] of q.fit){
    R(rect(x0,y0,x1,y1),'#9AAEB9',ink,1.5);
    const [X,Y]=pt([(x0+x1)/2,(y0+y1)/2]),turn=(x1-x0)*k<70&&(y1-y0)*k>60;
    const sz= min(22,((turn?y1-y0:x1-x0)*k)/(text.length*.63));
    label(X,Y+sz*.34,text,sz,ink,650,'middle',turn?`transform="rotate(-90 ${X} ${Y})"`:'');
  }
  if(index===1){
    const stair=[[-732.6,5962.65],[-732.6,5964.05]];
    L(stair,paper,10);L(stair,teal,3);
  }
  L(q.opening,paper,max(12,k*q.wall*1.3));L(q.opening,teal,4);
  const [X,Y]=pt(q.lease);
  add(`<circle cx="${X}" cy="${Y}" r="${q.r*k}" fill="none" stroke="${teal}" stroke-width="3" stroke-dasharray="9 6"/>`);
  L(q.approach,teal,5);
  dot(X,Y,8.3,red,paper,2);
  add('</g>');
  label(x,1297,intents[index][0],27,muted);
  box(x,1895,837,204,paper);
  scale(x+720,1954,k,index===0?1:index===1?3:1);
  const desc=['3.40 × 4.20 m','6.20 × 16.80 m','5.04 × 7.90 m','2.54 → 2.03 × 6 m'][index];
  label(x,1950,desc+'    /    '+n(q.gross,1)+' m²',31,ink,650);
  label(x,2003,'Door '+q.doorWidth.toFixed(2)+' m    •    Turn Ø '+(2*q.r).toFixed(2)+' m',28,teal,650);
  label(x,2051,intents[index][1],27,muted);
  add('</g>');
}
box(62,2101,3474,2,'#8C9DA3');
numbered(62,2172,'Six replacements',ink,47);
label(3535,2171,'Blue   /   new buildings      •      Ink   /   retained      •      Gold   /   overhead      •      Red   /   addresses      •      Heights in metres',27,muted,550,'end');
for(const [i,b] of blocks.entries()){
  const x=62+(i%3)*1170,y=2210+Math.floor(i/3)*497;
  badge(x+28,y+28,b.id);
  numbered(x+76,y+41,b.name,ink,38);
  const [ax,az]=middle(b.region),r=b.region;
  const long=[10,40].includes(b.id);
  // Put the long edge along the page and show north explicitly.
  const [p,q]=b.id===36?r.slice(2,4):b.id===43?r.slice(1,3):b.id===24?r.slice(1,3):long?[r[1],r[2]]:r.slice(0,2);
  const angle=atan2(q[1]-p[1],q[0]-p[0]);
  const N=([x,z])=>[(x-ax)*cos(angle)+(z-az)*sin(angle),(z-az)*cos(angle)-(x-ax)*sin(angle)];
  const B=b.region.map(N),l=min(...B.map(a=>a[0])),w=max(...B.map(a=>a[0]))-l,t=min(...B.map(a=>a[1])),h=max(...B.map(a=>a[1]))-t;
  const k=min(880/w,245/h),pt=p=>{const [u,v]=N(p);return [x+495+(u-l-w/2)*k,y+208+(v-t-h/2)*k]};
  box(x,y+67,1124,283,light);
  poly(b.region.map(pt),paper,muted,2.2);
  for(const t of b.buildings)poly(t.p.map(pt),t.keep?ink:'#688E9F',paper,1.6);
  for(const o of b.over)poly(o.p.map(pt),gold,'#AC7C20',2,'fill-opacity=".76" stroke-dasharray="7 5"');
  for(const st of b.routes){
    const ps=st.p.map(pt);
    line(ps,teal,4,'9 5');
    arrow(ps.at(-2).map((a,k)=>.18*a+.82*ps.at(-1)[k]),ps.at(-1),teal,3,13);
  }
  for(const t of b.buildings){
    const [cx,cy]=pt(middle(t.p));
    if(t.p.map(pt).some(p=>delta(p,[cx,cy])<17))continue;
    label(cx,cy+8,round(t.h),23,paper,700,'middle');
  }
  for(const t of b.doors)dot(...pt(t.p),8,red,paper,2);
  const nx=x+1046,ny=y+162;
  arrow([nx+sin(angle)*17,ny+cos(angle)*17],[nx-sin(angle)*35,ny-cos(angle)*35],ink,4,15);
  label(nx-sin(angle)*55,ny-cos(angle)*55+8,'N',23,ink,700,'middle');
  scale(x+998,y+310,k,10);
  label(x,y+396,b.idea,29,ink,650);
  label(x,y+439,b.detail,26,muted,500);
  label(x+1119,y+39,b.old.length+' → '+b.buildings.length+' footprints',25,muted,550,'end');
}
box(62,3172,3474,2,'#8C9DA3');
label(62,3237,'Planning geometry only. The coloured routes reserve clear ground. Door positions, support and vehicle movements still require a side-by-side trial.',29,muted,500);
add('</svg>');
execFileSync('rsvg-convert',['-f','png','-o',f+'.png'],{input:out.join('\n'),maxBuffer:5e6});
