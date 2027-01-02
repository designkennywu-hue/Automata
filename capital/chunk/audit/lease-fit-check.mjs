// From capital/ run node chunk/audit/lease-fit-check.mjs after [--drive]
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {Box3,Triangle,Vector3} from 'three';
import {courtPaths} from './court-paths.mjs';
const mode=process.argv[2]??'after';
assert(['before','after'].includes(mode));
const folder='/tmp/astra-b13/shops/'+mode;
process.env.ROOT=folder+'/capital';
const {load}=await import('./load.mjs'),{roundTrip}=await import('./civic-routes.mjs');
const {truth}=await import('./truth.mjs');
const {profile}=await import('./view-cost.mjs');
const read=f=>JSON.parse(readFileSync(f,'utf8')),plan=read('research/lease-edge.json');
const {origin:[X,Z],angle:A}=read("chunk/shots/city/B7/survey.json"),{hypot,sin,cos,atan2,abs,min,max}=Math,C=cos(A),S=sin(A);
const at=(u,v)=>[X+C*u+S*v,Z-S*u+C*v],local=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)];
const L=await load('city',8),{world,W,B,prowl:P}=L,mesh=truth(L),eyeMove=L.cameraCollision(W);
const spec=read(process.env.ROOT+'/src/chunk/trial.json');
const base={at,local,y:10},journeys={},eyes={},costs=[];
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const [r]=plan.repair.point,[a,b]=plan.diner.point;
const paths={
  diner:[[0,-2.72],[a,-2.72],[a,1.4],[a,b],[7.09,b],[7.09,1.42],[a,-2.72],[0,-2.72]],
  repair:[[8.2,104.6],[8.2,102.59],[12.24,102.59],[14.49,102.59],[15.82,102.742],[r+.04,102.742],[r+.06,100.3],[r,98.28],
    [r,100.36],[r,102.15],[15.28,102.49],[13.86,102.59],[11.35,102.59],[8.2,102.59],[8.2,104.6]]
};
paths.backout=[...paths.repair.slice(0,6),[r,102.34],...paths.repair.slice(10)];
const apron=[[12.24,14.49,103.46],[14.49,15.45,103.55],[15.45,16.1,103.592],[16.1,18.90,103.635]];
const heading=(p,[x,z])=>atan2(p.p[0]-x,p.p[2]-z);
const xy=p=>local(p.p[0],p.p[2]);
const lowDrive=(p,f,look)=>P.prowl(p,{f,r:0,low:true,look,sport:false,jump:false},B,1/120);
function drive(name,loaded,route=paths[name],reverse=false){
  const start=route[0],goal=plan[name].point,[x,z]=at(...start),h=W.floor(x,z,10.1,.19);
  const p=P.createProwl([x,h+P.PROWL.stand,z],[0,0,0],heading({p:[x,0,z]},at(...route[1])),true);
  const data={loaded,sweeps:0,candidates:0,columns:0,start,goal,ticks:0,closest:10,edge:10,wall:0,high:0,padHeight:0};
  for(const [j,[u,v]] of route.slice(1).entries()){
    const target=at(u,v),i=j+1;
    let n=3000,hold=0;
    while(n-->0){
      B.select(p.p);
      const d=distance(xy(p),[u,v]),look=heading(p,target);
      const reach=.048;
      const go=d<reach?0:min(1,.12+2.5*d);
      const [prevX,,prevZ]=p.p;
      if(reverse&&i>6)lowDrive(p,-go,look+Math.PI);
      else lowDrive(p,go,look);
      if(!p.grip||p.hit>0||!p.p.every(Number.isFinite))throw Error('Hit or fell near '+xy(p));
      const [U,V]=xy(p),speed=hypot(p.v[0],p.v[2]),g=distance([U,V],goal);
      data.ticks++;
      const correction=hypot(p.p[0]-prevX-p.v[0]/120,p.p[2]-prevZ-p.v[2]/120);
      assert(correction<1e-7,'Wall correction '+correction+' near '+xy(p));
      data.high=max(data.high,p.floor-10);
      if(g<data.closest){data.closest=g;data.atGoal=[U,V];data.padHeight=p.floor}
      for(const off of [.62,-.45]){
        const delta=P.ahead(p),Q=p.p.map((x,j)=>x+delta[j]*off);
        const [x,z]=local(Q[0],Q[2]);
        if(P.wall(B,Q,.40,p.floor))data.wall++;
        if(name==='repair'&&x>=12.24){
          const segments=[...apron,[18.86,18.9,101.72]];
          for(const [l,h,k] of segments){
            const spare=hypot(max(0,l-x,x-h),max(0,k-z))-.4;
            if(spare<data.edge){data.edge=spare;data.outer=[data.ticks,U,V,x,z,off,l,k]}
          }
        }
      }
      if(loaded)payload(p,data);
      if(distance(xy(p),[u,v])<reach&&speed<.05){
        if((name==='diner'&&i===3)||(name==='repair'&&i===5)){
          if(hold++<30)continue;
          data.handoff={position:[U,V],speed,error:g,height:p.floor};
        }
        break;
      }
    }
    if(n<0)throw Error('Stall near '+xy(p)+' going to '+[u,v]);
  }
  data.return=distance(xy(p),start);
  if(name==='diner')delete data.edge;
  return data;
}
// The shipping crate in craft-rooms.js has 0.796 m outer end-to-end
// width and projects to z=0.2545. Round out each end and the full height.
// A nose and tail crate bend independently with native roll and flex.
const payloadSize={count:2,width:.80,depth:.51,height:.36,base:.3};
const trialFirst=(world.data.length-spec.data.length)/12;
const nearby=[],last=new WeakMap();
function buildObstacles(){
  const {VERT:V,INDEX:I,MESH}=L;
  const regions=[[-2,10,-5,6],[6,20,95,107]].map(([l,h,n,f])=>
    new Box3().setFromPoints([l,h].flatMap(u=>[n,f].flatMap(v=>[9.99,12.51].map(y=>{
      const [x,z]=at(u,v);return new Vector3(x,y,z);
    })))));
  for(const d of world.draws){
    if(d.first<trialFirst)continue;
    const {first,count}=MESH[d.mesh],id=d.first-trialFirst;
    assert.equal(spec.draws[id].mesh,d.mesh);
    const [x,y,z,yaw,w,h,depth]=world.data.slice(d.first*12,d.first*12+7);
    const c=cos(yaw),s=sin(yaw),vert=k=>{
      const i=I[k]*6,u=V[i]*w,v=V[i+2]*depth;
      return new Vector3(x+c*u+s*v,y+V[i+1]*h,z-s*u+c*v);
    };
    for(let k=first;k<first+count;k+=3){
      const T=new Triangle(vert(k),vert(k+1),vert(k+2)),bounds=new Box3().setFromPoints([T.a,T.b,T.c]);
      if(regions.some(b=>b.intersectsBox(bounds)))nearby.push({T,bounds,id});
    }
  }
  assert(nearby.length>0);
  // Positive control. A crate pushed through the new bearing wall must hit.
  const [x,z]=at(12.38,97.4);
  const buried=new Box3().setFromCenterAndSize(new Vector3(x,11,z),new Vector3(.80,.36,.51));
  assert(nearby.some(a=>a.id===275&&a.bounds.intersectsBox(buried)&&buried.intersectsTriangle(a.T)));
}
function payload(p,data){
  const previous=last.get(p),current=[];
  const {width,depth,height,base}=payloadSize;
  for(const side of [-1,1]){
    const verts=[];
    for(const x of [-width/2,width/2])for(const y of [base,base+height])for(const z of [side*1e-9,side*depth]){
      verts.push(new Vector3(...P.at(p,[x,y,z])));
    }
    const q=new Box3().setFromPoints(verts),index=current.push(q)-1;
    const sweep=q.clone().union(previous?.[index]??q).expandByScalar(.003);
    for(const a of nearby)if(a.bounds.intersectsBox(sweep)){
      data.candidates++;
      if(sweep.intersectsTriangle(a.T))throw Error('Cargo contacts triangle '+a.id+' near '+xy(p));
    }
    const {min:l,max:r}=sweep;
    for(const [x,z] of [[l.x,l.z],[r.x,l.z],[l.x,r.z],[r.x,r.z],[(l.x+r.x)/2,(l.z+r.z)/2]]){
      data.columns++;
      if(W.solid(x,z,l.y,r.y))throw Error('Cargo in collider '+xy(p));
    }
    data.sweeps++;
  }
  last.set(p,current);
}
if(mode==='after')buildObstacles();
if(process.argv.includes('--drive')){
 for(const name of ['diner','repair'])console.log(name,drive(name,true,paths[name],false));
 console.log('backout',drive('repair',true,paths.backout,true));
 process.exit(0);
}

// Direct before/after geometry audit. Rectangles are expressed in the
// court frame, so the one west-facing panel exchanges its two axes.
function auditGeometry(changes){
  const old=read(folder+'/../before/capital/src/chunk/trial.json');
  const dirty=new Set(changes.modified),list=[];
  assert.equal(old.draws.length,changes.base);
  for(const [i,d] of spec.draws.entries()){
    const edited=dirty.has(i)||i>=changes.base;
    const values=spec.data.slice(i*12,i*12+12);
    if(!edited){
      assert.deepEqual(d,old.draws[i]);
      assert.deepEqual(values,old.data.slice(i*12,i*12+12));
    }
    if(i<275||d.mesh!=='box')continue;
    let [x,y,z,yaw,w,h,depth]=values;
    if(abs(yaw-A)>1e-8){assert(abs(yaw-A-Math.PI/2)<1e-8);[w,depth]=[depth,w]}
    const [u,v]=local(x,z);
    list.push({edited,i,p:[u-w/2,u+w/2,v-depth/2,v+depth/2,y-10,y-10+h]});
  }
  const changed=list.filter(q=>q.edited);
  let checks=0;
  for(const t of changed){
    let touches=0;
    for(const n of list)if(n.i!==t.i){
      const q=[0,2,4].map(k=>min(t.p[k+1],n.p[k+1])-max(t.p[k],n.p[k]));
      assert(min(...q)<1e-6,'Overlap '+t.i+' '+n.i);
      if(min(...q)>-1e-6&&q.filter(x=>x>1e-6).length>=2)touches++;
      checks++;
    }
    assert(touches||t.p[4]<1e-6,'Detached '+t.i);
  }
  // Nosing inner edges define the usable landing. Re-read those from
  // emitted bars rather than relying only on the intended nominal limits.
  for(const [u,h,v] of apron.slice(1)){
    assert(changed.some(({p})=>abs(p[0]-u)+abs(p[1]-h)+abs(p[2]-v)+abs(p[4]-.18)<1e-6));
  }
  const rise=(u,v)=>{const [x,z]=at(u,v);return W.floor(x,z,10.31)-10};
  const ramps={};
  for(const [name,shape] of [['diner','leaseDinerSlope'],['repair','leaseRepairSlope']]){
    const {ramp:[l,r,n,f],axis}=plan[name],u=(l+r)/2,v=(n+f)/2;
    const errors=[];
    for(let k=1;k<50;k++){
      const t=k/50,H=rise(axis?u:l+(r-l)*t,axis?n+(f-n)*t:v);
      errors.push(abs(H-.0005-.1795*t));
    }
    assert(max(...errors)<.001);
    const [o,p]=plan[name].point;
    assert(abs(rise(o,p)-.18)<.001);
    const [P]=spec.rails[shape].map(x=>x.P),axis2=axis?2:0;
    const width=(idx)=>max(...P.map(a=>a[idx]))-min(...P.map(a=>a[idx]));
    ramps[name]={rise:.1795,run:width(axis2),width:width(2-axis2),maxError:max(...errors)};
  }
  const [p,t]=plan.paths.workshop,dx=t[0]-p[0],dz=t[1]-p[1];
  let gap=Infinity;
  for(const {p:[l,,n,f,b]} of changed)if(l>=12&&n>=95&&b<2.85){
    gap=min(gap,(dz*(l-p[0])-dx*(f-p[1]))/hypot(dx,dz)-2);
  }
  assert(gap>0);
  const atGoal=apron.at(-1)[2]-plan.repair.point[1]-.4;
  assert(atGoal>.15);
  const openings={};
  for(const [name,k,y,n,w,d,v] of [
    ['front',0,.06,2.33,2.83,4.49,2.69],['supply',1,.06,2.55,15.87,18.70,4.95],
    ['service',0,.24,2.60,r-1.03,r+1.03,101.61]
  ]){
    for(let i=0;i<41;i++){
      const t=w+.003+(d-w-.006)*i/40;
      const [x,z]=k?at(v,t):at(t,v);
      assert(!W.solid(x,z,10+y,10+n),'Blocked '+name);
    }
    openings[name]={width:d-w,probes:41};
  }
  return {unchanged:old.draws.length-dirty.size,editedBoxes:changed.length,checks,ramps,gap,atGoal,openings};
}

const prior=read((process.env.LEASE_BASE??'/tmp/astra-b12/court')+'/journey.json');
const routes=courtPaths(),stats=profile(L,'city',{breakdown:({view,triangles,calls})=>costs.push({view,triangles,calls})});
for(const [k,path] of Object.entries(routes)){
  journeys[k]=roundTrip(L,base,path,['bridge','dye','drying'].includes(k)?17.2:10);
}
assert.deepEqual(journeys,prior.journeys,'Changed original B12 journeys');
for(const [name,p] of Object.entries({...prior.eyes,...spec.views})){
  const eye=[p.x,p.y,p.z],shift=hypot(...eyeMove(eye,eye).map((q,i)=>q-eye[i]));
  assert(shift<.025,'Camera hit '+name+' '+shift);
  eyes[name]={...p,shift};
}
let clearance=0,roof=0;
for(const [i,end] of routes.through.slice(1).entries()){
  const start=routes.through[i],dx=end[0]-start[0],dz=end[1]-start[1],d=hypot(dx,dz),n=Math.ceil(d*4);
  for(let k=0;k<=n;k++)for(const off of [-1.8,0,1.8]){
    const u=start[0]+dx*k/n+off*dz/d,v=start[1]+dz*k/n-off*dx/d,[x,z]=at(u,v);
    assert(!W.solid(x,z,10.07,12.85)&&!mesh.ray([x,10.07,z],[0,1,0],2.78),'Obstruction '+u+', '+v);
    clearance++;
  }
}
for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){
  const [x,z]=at(.15+.2*i,92.7+.2*j);
  assert(abs(W.floor(x,z,17.24)-17.2)<.025&&!W.solid(x,z,17.26,21.4));roof++;
}
assert.equal(clearance,prior.clearance);assert.equal(roof,prior.roof);
const lit=truth(L,[],true),survey=read('chunk/shots/city/B7/survey.json');
function point(u,h,v){const [x,z]=at(u,v);return [x,10+h,z]}
function witness(k){const {x,y,z}=eyes[k];return [x,y,z]}
function trace(o,p){
  const d=p.map((x,i)=>x-o[i]),s=hypot(...d);
  const hit=lit.ray(o,d.map(x=>x/s),s+.023);
  return {error:hit?hit.t-s:Infinity,name:hit?.b.name,mat:hit?.b.mat};
}
const witnesses={
  Fold:witness('courtNorth'),Echo:witness('courtFirst'),Dew:point(5.5,1.53,74),
  Rill:witness('courtSouth'),Mend:point(.12,1.52,69.6),Up:point(.12,1.52,77.6),
  Tea:point(13-2*cos(14*Math.PI/180),1.26,70.92)
};
const {signs}=await import(process.env.ROOT+'/src/chunk/cw-signs.mjs');
const marks={};
for(const g of signs(survey,true).filter(r=>/_rice$|Up_pine$/.test(r.name))){
  const id=g.name.split('_')[0].slice(6),eye=witnesses[id],visible=[];
  for(const [i,{P}] of g.faces.entries()){
    const centre=[g.u,g.y,g.v].map((x,j)=>x+P.reduce((s,p)=>s+p[j]/P.length,0));
    const hit=trace(eye,point(...centre));
    if(abs(hit.error)<.0008)visible.push(i);
  }
  marks[id]={faces:g.faces.length,count:visible.length,visible};
}
assert.equal(Object.keys(marks).length,7);
let geometry;
const lettering=[],labels=[],trips={};
const {lettering:letters}=await import(process.env.ROOT+'/src/chunk/room-signs.js');
letters({save(){},restore(){},fillRect(){},fillText(name){lettering.push(name)}},world);
if(mode==='after'){
  const previous=read(folder+'/../before/checks.json'),changes=read(folder+'/../changes.json');
  geometry=auditGeometry(changes);
  for(const [k,entry] of Object.entries(previous.marks)){
    for(const i of entry.visible)assert(marks[k].visible.includes(i),'Lost '+k+' face '+i);
  }
  for(const [i,g] of changes.signs.entries()){
    const target=['fitDiner','fitHatch','fitRepair','fitService'][i],eye=witness(target);
    const label=lettering[g.slot-32];
    assert.equal(label,['CANTINA','ORDER HERE','REPAIRS','REPAIRS'][i]);
    const o=trialFirst+g.index;
    assert.equal(world.data[12*o+11],g.slot);
    let visible=0,samples=0;
    const [u,v]=g.anchor,west=g.face==='west',dir=g.face==='north'?-1:1;
    for(let j=0;j<17;j++)for(let k=0;k<5;k++){
      const off=g.w*((j+.5)/17-.5),h=g.y+g.h*(k+.5)/5;
      const p=west?point(u-g.d/2,h,v+off):point(u+off,h,v+dir*g.d/2);
      const hit=trace(eye,p);
      if(abs(hit.error)<.001&&hit.mat===71)visible++;
      samples++;
    }
    assert.equal(visible,samples,target+' label blocked');
    labels.push({target,slot:g.slot,label,visible,samples});
  }
  for(const [key,path] of Object.entries(paths)){
    const reverse=key==='backout',name=reverse?'repair':key;
    trips[key]=[false,true].map(loaded=>{
      const q=drive(name,loaded,path,reverse);
      assert(q.handoff.error<.35&&q.handoff.speed<.05&&q.return<.35);
      assert(abs(q.handoff.height-10.18)<.001&&q.wall===0);
      if(name==='repair')assert(q.edge>.15);
      if(loaded)assert(q.sweeps===q.ticks*2&&q.columns===q.ticks*10);
      return q;
    });
  }
}
const counts=Object.fromEntries(Object.entries(marks).map(([k,g])=>[k,g.count]));
console.log(mode,Object.keys(journeys).length,'prior trips',Object.keys(eyes).length,'eyes',clearance,roof,counts,labels);
for(const [k,[empty,loaded]] of Object.entries(trips))
  console.log(k,loaded.handoff.error,loaded.return,loaded.edge,loaded.sweeps,loaded.columns);
assert(Object.values(marks).every(t=>t.count>0));
const report={geometry,mode,journeys,clearance,roof,eyes,stats,costs,marks,labels,trips,paths,payloadSize,triangles:nearby.length};
writeFileSync(folder+'/checks.json',JSON.stringify(report,null,2));
