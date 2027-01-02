// T-040. Reuse the B13 drive, load and sign tests verbatim against a
// different draw list. The final guard compares each drive to its approved
// B13 telemetry. The number of broad phase triangles may change at a join.
// From capital run node chunk/audit/lease-join-check.mjs lamp|before|after.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {Box3,Triangle,Vector3} from 'three';
import {courtPaths} from './court-paths.mjs';
const mode=process.argv[2]??'after';
assert(['lamp','before','after'].includes(mode));
const out='/tmp/astra-b14/shops',folder=out+'/'+mode;
const b13=process.env.LEASE_SOURCE??'/tmp/astra-b13/shops';
process.env.ROOT=folder+'/capital';
const {load}=await import('./load.mjs'),{roundTrip}=await import('./civic-routes.mjs');
const {truth}=await import('./truth.mjs');
const {profile}=await import('./view-cost.mjs');
const read=f=>JSON.parse(readFileSync(f,'utf8')),plan=read('research/lease-edge.json');
const {origin:[X,Z],angle:A}=read("chunk/shots/city/B7/survey.json"),{hypot,sin,cos,atan2,abs,min,max}=Math,C=cos(A),S=sin(A);
const at=(u,v)=>[X+C*u+S*v,Z-S*u+C*v],local=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)];
const L=await load('city',8),{world,W,B,prowl:P}=L,mesh=truth(L),eyeMove=L.cameraCollision(W);
const config=read(out+(mode==='lamp'?'/lamp.json':'/join.json'));
const spec=read(process.env.ROOT+'/src/chunk/'+config.file);
assert.deepEqual(world.lights,new Float32Array(spec.lights));
assert(!world.lamps);
assert(world.data.slice(-spec.data.length).every((x,i)=>x===Math.fround(spec.data[i])));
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
if(mode!=='before')buildObstacles();
const prior=read(b13+'/after/checks.json');
const routes=courtPaths(),stats=profile(L,'city',{breakdown:({view,triangles,calls})=>costs.push({view,triangles,calls})});
for(const [k,path] of Object.entries(routes)){
  journeys[k]=roundTrip(L,base,path,['bridge','dye','drying'].includes(k)?17.2:10);
}
assert.deepEqual(journeys,prior.journeys,'Changed B13 journeys');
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

// Static direct component from shaders.js. This comparison deliberately
// excludes material, BRDF, sky, shadow, exposure and post-processing.
function direct(lamps,p,n){
  const sum=[0,0,0];
  for(const l of lamps){
    const d=p.map((k,i)=>l[i]-k),r=hypot(...d);
    if(r>l[3]||r===0)continue;
    const u=d.map(x=>x/r),nl=max(0,n.reduce((s,q,i)=>s+q*u[i],0));
    const angle=-u.reduce((s,q,i)=>s+q*l[8+i],0);
    const k=min(1,max(0,(angle-l[11])/(min(1,l[11]+.35)-l[11])));
    const weight=nl*k*k*(3-2*k)*(1-r*r/l[3]**2)**2/(r*r+l[7]);
    for(let i=0;i<3;i++)sum[i]+=l[4+i]*weight;
  }
  return sum;
}
function checkLight(){
  const lamps=config.accents.map(({name,u,h,v,light})=>{
    const source=point(u,h,v),above=lit.ray(source,[0,1,0],.12),below=lit.ray(source,[0,-1,0],light[3]);
    assert(above&&below&&above.t>.01&&below.t>.23,'Lamp support or falloff '+name);
    return {name,above:above.t,below:below.t};
  });
  const samples={};
  for(const [name,x,h,z,front] of [
    ['counter',6.226,.96,4.753],['handoff',6.416,.714,4.4,true],
    ['stools',5.465,.605,3.92,true],['service',4.772,.96,4.125],
    ['pan',5.829,1.31,5.79],['kitchen',6.721,1.31,5.79],
    ['rearPass',4.45,1,11.992],['repairs',14.66,1.165,101.78]
  ]){
    const n=front?[-S,0,-C]:[0,1,0],p=point(x,h,z);
    const from=p.map((value,i)=>value+n[i]*.009);
    assert(lit.ray(from,n.map(a=>-a),.03),'Missing sample '+name);
    const before=direct(config.originalLamps,p,n),after=direct(config.lights,p,n);
    samples[name]={before,after};
    if(name==='rearPass'||name==='repairs')assert.deepEqual(after,before);
    else assert(after[0]>before[0]&&after[0]>after[1]&&after[1]>after[2],name);
  }
  return {lamps,samples};
}

let lighting;
const lettering=[],labels=[],trips={};
const {lettering:letters}=await import(process.env.ROOT+'/src/chunk/room-signs.js');
letters({save(){},restore(){},fillRect(){},fillText(name){lettering.push(name)}},world);
if(mode!=='before'){
  const previous=mode==='lamp'?prior:read(folder+'/../before/checks.json'),changes=config.changes;
  lighting=checkLight();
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
if(mode!=='before'){
  for(const [key,pair] of Object.entries(trips))for(const [i,leg] of pair.entries()){
    const {candidates,...values}=leg,{candidates:oldCandidates,...saved}=prior.trips[key][i];
    assert.deepEqual(values,saved,'B13 drive changed '+key+' '+i);
  }
  assert.deepEqual(labels,prior.labels);
  for(const [k,g] of Object.entries(prior.marks))for(const i of g.visible)
    assert(marks[k].visible.includes(i),'B13 sign occluded '+k+' '+i);
}
const report={lighting,mode,journeys,clearance,roof,eyes,stats,costs,marks,labels,trips,paths,payloadSize,triangles:nearby.length};
if(mode!=='lamp'){
  const {testRoutes}=await import('./campus-east-check.mjs');
  const campus=read((process.env.LEASE_CAMPUS??'/tmp/astra-b12/campus')+'/checks.json');
  const kit=read(config.source+'/kit.json').kit;
  report.campus=await testRoutes(L,campus.paths);
  report.connector=await testRoutes(L,kit.routes);
  assert.equal(Object.keys(report.campus).length,85);
  assert(Object.keys(report.connector).length>=2);
  assert(Object.values({...report.campus,...report.connector}).every(t=>!t.failure));
  const compare=mode==='after'?read(out+'/before/checks.json'):read(config.source+'/verify.json');
  assert.deepEqual(report.campus,compare.campus??compare.trips);
  assert.deepEqual(report.connector,compare.connector);
  assert.deepEqual(journeys,compare.journeys??compare.street);
  console.log('Campus and arcade controls',Object.keys(report.campus).length,Object.keys(report.connector).length);
}
writeFileSync(folder+'/checks.json',JSON.stringify(report,null,2));
