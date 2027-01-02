// T-018 2b. From capital run node chunk/audit/campus-trial.mjs [--pages] [--pictures]
// --verify repeats collision checks on staged source without changing the pages.
// Two isolated City 8 mass models from the same atlas. Only /tmp/astra-b9/campus is written.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,cpSync,existsSync,symlinkSync,lstatSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {area,edges,holds,rect} from '../../src/fabric.js';

const src=fileURLToPath(new URL('../../',import.meta.url)),out='/tmp/astra-b9/campus';
const verifyOnly=process.argv.includes('--verify');
if(verifyOnly)assert(!process.argv.includes('--pages')&&!process.argv.includes('--pictures'));
mkdirSync(out,{recursive:true});process.env.TMPDIR=out;
const read=p=>JSON.parse(readFileSync(p,'utf8')),data=p=>read(join(src,p));
const write=(file,obj)=>writeFileSync(file,JSON.stringify(obj,null,2)+'\n');
const ACache=join(out,'atlas.json');
const shot=v=>data('chunk/shots/city/'+v+'/survey.json'),s=shot('B5'),full=shot('B7');
const plan=data('research/city-options.json').plans.find(p=>p.id==='A');
const option=data('research/district-options.json')[0].north[1];
assert.deepEqual(s.origin,full.origin);assert.equal(s.angle,full.angle);
assert.deepEqual(s.displaced.map(b=>b.id),full.displaced.map(b=>b.id));
assert.equal(s.boxes.length,160);assert.equal(plan.parcels.length,8);
const ids=new Set(s.displaced.map(p=>p.id)),[X,Z]=s.origin,A=s.angle,C=Math.cos(A),S=Math.sin(A);
const at=(u,v)=>[X+C*u+S*v,Z-S*u+C*v],local=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)];
const here=p=>local(...p),world=p=>at(...p);
const add=([x,z],[a,b])=>[x+a,z+b],sub=([x,z],[a,b])=>[x-a,z-b],mul=([x,z],t)=>[x*t,z*t];
const dist=(a,b)=>Math.hypot(...sub(a,b)),mid=(a,b)=>mul(add(a,b),.5);
const segment=(a,b,t)=>add(a,mul(sub(b,a),t)),normal=([x,z])=>[-z,x];
const intersect=([a,b],[c,d])=>{
  const det=([x,z],[u,v])=>x*v-z*u;
  return segment(a,b,det(sub(c,a),sub(d,c))/det(sub(b,a),sub(d,c)));
};
const spans=p=>p.slice(1).map((b,i)=>[p[i],b]);
const length=p=>spans(p).reduce((n,[a,b])=>n+dist(a,b),0);
const near=(a,b)=>Math.abs(a-b)<1e-5;
const lineDistance=(q,a,b)=>{
  const [x,z]=sub(b,a),[u,v]=sub(q,a),t=(x*u+z*v)/(x*x+z*z);
  return dist(q,segment(a,b,Math.max(0,Math.min(1,t))));
};
const envelope=p=>[0,1].map(i=>[Math.min(...p.map(q=>q[i])),Math.max(...p.map(q=>q[i]))]);
const separate=(a,b)=>a.some(([l,h],i)=>h<=b[i][0]||l>=b[i][1]);
const round=(v,x=3)=>+v.toFixed(x);
const bb=rect(-1070,120,5670,6380);
const mkFrame=(a,b)=>{
  const d=dist(a,b),u=mul(sub(b,a),1/d),v=normal(u);
  const f=(x,y=0)=>add(a,add(mul(u,x),mul(v,y)));
  return {f,d,box:(x0,x1,z0,z1)=>rect(x0,x1,z0,z1).map(q=>f(...q))};
};

// Keep street colouring at the same physical y as the supporting surface.
// This clipper retains small corners at the band edges and partitions all
// crossings so a thin coplanar stripe never shares pixels with another slab.
const EPS=1e-7;
function half(p,q,n){
  const side=v=>(v[0]-q[0])*n[0]+(v[1]-q[1])*n[1],points=[];
  for(const [i,a] of p.entries()){
    const b=p[(i+1)%p.length],u=side(a),v=side(b);
    if(u>=-EPS)points.push(a);
    if((u>EPS&&v< -EPS)||(u< -EPS&&v>EPS))points.push(segment(a,b,u/(u-v)));
  }
  return points.length>2&&area(points)>1e-8?points:[];
}
function clip(p,edgesQ,rest){
  for(const e of edgesQ){
    if(rest){const other=half(p,e.a,mul(e.in,-1));if(other.length)rest.push(other);}
    p=half(p,e.a,e.in);
    if(!p.length)break;
  }
  return p;
}

async function atlas(){
  if(verifyOnly||process.argv.includes('--cached'))return read(ACache);
  const {P,plots,specials,w}=await import('./city-atlas.mjs');
  const db={P,plots,specials,w:{retail:w.retail},drone:w.draws.filter(d=>d.mesh.startsWith('drone')).map(d=>[d.mesh,d.first,d.count]),
    infra:w.infrastructure.map(({x,y,z,radius,id})=>({x,y,z,radius,id}))};
  writeFileSync(ACache,JSON.stringify(db));return db;
}
const {P,plots,specials,w,drone,infra}=await atlas();
const town=plots.map((p,id)=>({...p,id})).filter(p=>p.k===25);
const c=P[25],leases=w.retail.filter(t=>holds(c.p,t.x,t.z));
assert.equal(town.length,559);assert.equal(leases.length,117);
assert(town.every(q=>q.height>0));assert.equal(ids.size,15);
for(const {id,x,z} of s.displaced){const b=plots[id];assert.equal(b.k,25);assert(dist([x,z],[b.x,b.z])<.001);}
const selected=town.filter(q=>plan.parcels.some(p=>holds(p,q.x,q.z))||ids.has(q.id));
const context=plots.map((p,id)=>({...p,id})).filter(p=>holds(bb,p.x,p.z)&&!ids.has(p.id));
const [a0,b0,a1,b1]=option.collector,inner=[mid(a0,b0),mid(a1,b1)];
const avenue=c.p.slice(0,2),north=c.p.slice(2),collector=[intersect(inner,avenue),intersect(inner,north)];
const extensions=collector.map((p,i)=>dist(p,inner[i]));
assert(extensions.every(d=>d>20.4&&d<20.8));
assert(dist(collector[0],[c.collector.x,c.collector.z])<.003);
const road=mkFrame(...collector),ave=mkFrame(...avenue);
const version22=w.retail.find(p=>p.use==='linen'&&Math.abs(p.x+501.7364)<.001);
assert(version22);const linen=local(version22.x,version22.z);
const landing=s.boxes.find(b=>b.id==='landing');
assert.deepEqual([landing.u0,landing.u1,landing.v0,landing.v1,landing.h],[12.81,17.85,125.65,133.55,3.6]);
assert(holds(rect(landing.u0,landing.u1,landing.v0,landing.v1),...linen));

// Same lines as court-district. The school path begins at the school
// frontage. Its western continuation into the future west lane is 2c.
const cm=collector.map(here),av=avenue.map(here);
const west=[[-56,-9.5],[-66.8,66],[-72.3,104.2],[-75.48,127]];
const lateral=[[[-212,-26.285],[50.8,2.15]],[[-61.25,26.93],[72.98,57.23]],[[-67,66.28],[85.86,87.48]],[[-72,102.2],[94.75,108.81]]];
lateral[0][0]=intersect(lateral[0],[[-171,0],[-171,-35]]);
for(const p of lateral)p[1]=intersect(p,cm);
for(let i=1;i<4;i++)lateral[i][0]=intersect(lateral[i],west.slice(i-1,i+1));
west.push(intersect(west.slice(-2),av));west[0]=intersect(west.slice(0,2),lateral[0]);
const walk=[[0,-3],[0,22],[-1.41,28],[-1.41,41.3],[4.7,41.3],[4.7,54.1],[0,54.1],[0,69],[0,75.58],[8.2,75.58],[8.2,90],[8.2,104.6],[0,104.6],[0,116],[0,136.2],[0,152.2]];
walk[0]=intersect(walk.slice(0,2),lateral[0]);walk[15]=intersect(walk.slice(-2),av);
const upper=[[0,67],[0,75.55],[5.86,75.55],[5.86,81.13],[-4.26,81.13],[-4.26,85.52],[2.6,85.52],[2.6,91.6],[1.66,94.3],[2.6,98],[2.6,111.12],[5.54,111.12],[5.54,123.54],[2.6,123.54],[2.6,127.47],[14.66,127.47],[14.66,131.5],[2.3,131.5],[2.3,136.2]];
const reserved=[[2.3,136.2],[16.38,136.2]];
const floorRoutes={school:lateral[0],arcade:lateral[1],tea:lateral[2],workshop:lateral[3],west,walk,collector:cm,avenue:[walk.at(-1),cm[0]],reserved};
const routes={...floorRoutes,stairs:upper,fromSchool:[lateral[0][0],...walk,cm[0],cm[1]]};
const keep=town.filter(t=>!ids.has(t.id));
const project=q=>q.map(here);
const existing=keep.map(t=>({id:t.id,p:project(t.poly)}));
const block=b=>rect(b.u0,b.u1,b.v0,b.v1);
const ground=[...existing,...s.boxes.filter(b=>b.y<2.85).map(b=>({id:b.id,p:block(b)}))];
const guard=ground.map(t=>({...t,b:envelope(t.p),ring:edges(t.p)}));
function checkPath(path){
  let best=Infinity,atPoint,id,n=0;
  for(const [a,b] of spans(path)){
    const count=Math.ceil(dist(a,b)*5);
    const window=envelope([a,b]).map(([l,h])=>[l-12,h+12]);
    const close=guard.filter(t=>!separate(window,t.b));
    for(let i=0;i<=count;i++){
      const q=segment(a,b,i/count);n++;
      for(const t of close){
        const clearance=holds(t.p,...q)?0:Math.min(...t.ring.map(e=>lineDistance(q,e.a,e.b)));
        if(clearance<best){best=clearance;id=t.id;atPoint=q;}
      }
    }
  }
  return {n,min:round(best,4),id,atPoint};
}
const checks=Object.fromEntries(Object.entries(floorRoutes).map(([k,p])=>[k,checkPath(p)]));
console.log('plans',selected.length,keep.length,extensions,'walk',length(walk),'gaps',checks);
assert(near(round(length(walk),2),182.90));
for(const [key,{min}] of Object.entries(checks))assert(min>(key==='reserved'?1.3:2.2),key);
const collectorCorners=[];
for(const t of keep){
  const {x,z,nx,nz}=c.collector;
  const d=Math.min(...t.poly.map(([u,v])=>Math.abs((u-x)*nx+(v-z)*nz)));
  if(d<5.5)collectorCorners.push({id:t.id,intrusion:round(5.5-d,6),remaining:round(d-3.8,6)});
}
assert.deepEqual(collectorCorners.map(t=>t.id),[1766,2066,2082,2194]);
const toCheck=existing.map(t=>({p:t.p,id:t.id,b:envelope(t.p)}));
for(const [i,b] of s.boxes.entries()){
  const p=block(b),lim=envelope(p);
  for(const t of toCheck)if(!separate(lim,t.b))assert(area(clip(p,edges(t.p)))<.001,'Adjacent plot '+t.id);
  for(const q of s.boxes.slice(0,i))assert(Math.min(b.h,q.h)-Math.max(b.y,q.y)<.00001||
    Math.min(b.u1,q.u1)-Math.max(b.u0,q.u0)<.00001||Math.min(b.v1,q.v1)-Math.max(b.v0,q.v0)<.00001,'Overlap '+i);
}

const cam=(u,v,y,yaw,pitch,fov)=>{const [x,z]=at(u,v);return {x,y:y+10,z,dist:0,yaw:yaw+A*180/Math.PI,pitch,fov,mood:'day'};};
const slope=Math.atan2(av[0][1]-av[1][1],av[0][0]-av[1][0])*180/Math.PI;
const launch=segment(av[1],av[0],.237);
const views={
  poster:cam(...launch,1.8,-90-slope,-4,69),
  campusGround:s.views.courtNorth,
  campusRoad:cam(-2.9,149.6,1.63,-6,-12,60),
  campusAir:cam(56,201,161,19,49,46),
  campusLink:cam(149,135,65,66,27,49),
  campusStair:cam(8.2,75.58,1.59,126,-13,74),
  campusBend:s.views.courtFirst,
  campusSouth:s.views.courtSouth
};
assert(Object.values(views).every(v=>v.mood==='day'));
const skyColors={...s.palette,ground:[.38,.385,.36],board:[.55,.491,.391],road:[.178,.202,.201],vehicle:[.228,.268,.264],
  foot:[.507,.491,.437],court:[.714,.594,.401],lane:[.553,.526,.454],strip:[.853,.82,.666],
  amber:[.791,.518,.161],field:[.254,.419,.286],rod:[.757,.117,.044],ivory:[.887,.836,.711],
  backA:[.51,.483,.429],backB:[.458,.455,.423],backC:[.49,.482,.448],backD:[.417,.438,.42]};
const staff=[[2.85,-.28],[-5.7,133.98]];
for(const p of staff){
  assert(plots.every(q=>!holds(q.poly,...world(p))));
  assert(ground.every(q=>!holds(q.p,...p)));
  for(const [key,path] of Object.entries(floorRoutes))for(const [a,b] of spans(path))
    assert(lineDistance(p,a,b)>(key==='reserved'?1.36:2.18),'Staff impedes '+key);
}

function paving(after){
  let cells=[{p:bb,key:'ground',lim:envelope(bb)}];
  function surface(key,p){
    const lines=edges(p),lim=envelope(p);
    if(area(p)<.00001)return;
    const next=[];
    for(const q of cells){
      if(separate(lim,q.lim)||!clip(q.p,lines).length){next.push(q);continue;}
      const fragments=[];clip(q.p,lines,fragments);
      for(const r of fragments)next.push({p:r,key:q.key,lim:envelope(r)});
    }
    next.push({p,key,lim});cells=next;
  }
  const stripe=(a,b,width,col,extra=0)=>{
    const {box,d}=mkFrame(a,b);surface(col,box(-extra,d+extra,-width/2,width/2));
  };
  const path=(p,width,col,extra=0)=>{for(const [a,b] of spans(p))stripe(world(a),world(b),width,col,extra);};
  // Keep the real school and housing plots. No new arrangement outside 15–22.
  surface('lane',c.lot);
  for(const p of c.blocks)surface('board',p);
  for(const q of specials.filter(q=>q.k===25))surface('field',q.poly);
  for(const [i,b] of c.p.entries()){
    const e=c.p[(i+1)%4],width=i===1?60:36.8;
    stripe(b,e,width,'foot',width/2);
  }
  for(const q of lateral)path(q,4,'foot');
  path(west,4,'foot',.32);
  if(after){
    path(walk,4.12,'court',1.92);
    surface('court',rect(-5.6,12.2,73.3,79.6).map(world));
    surface('court',rect(-4,4,64,73.3).map(world));
    surface('court',rect(4.2,12.2,79.6,100.5).map(world));
    surface('court',rect(-3.99,12.2,100.5,108.6).map(world));
    surface('court',rect(-4,4,108.6,133.55).map(world));
  }
  const ends=after?collector:inner;
  stripe(...ends,11,'foot');
  stripe(...ends,7.6,'vehicle');
  for(const [i,b] of c.p.entries()){
    const e=c.p[(i+1)%4],width=i===1?50:27.6;
    stripe(b,e,width,'road',width/2);
  }
  const band=(o,x,z,n,h,k)=>surface(k,o.box(x,x+n,z,z+h));
  // Both arterial intersections and the crosswalk in line with the court
  // share the same setout. Keep the collector at its surveyed station.
  const station=(f,q)=>dist(f.f(0),q);
  const courtX=station(ave,world(walk.at(-1))),junctionX=station(ave,collector[0]);
  for(const x of [courtX,junctionX-14.6]){
    for(let j=0;j<28;j++)band(ave,x-2,-13.14+j*.956,4,.434,'strip');
  }
  for(let x=32;x<ave.d-25;x+=8){
    if(Math.abs(x+2-courtX)<6||Math.abs(x+2-junctionX)<23)continue;
    for(const z of [-9.2,-4.6,4.6,9.2])band(ave,x,z-.076,3.64,.152,'strip');
    for(const z of [-.196,.072])band(ave,x,z,8,.124,'amber');
  }
  const meets=lateral.map(q=>station(road,world(q[1])));
  for(const x of meets)for(let j=0;j<9;j++)band(road,x-1.5,-3.562+j*.84,3,.408,'strip');
  for(let x=25;x<road.d-22;x+=6)
    if(meets.every(t=>Math.abs(t-x)>4))band(road,x-1.5,-.065,3,.13,'strip');
  const coverage=cells.reduce((m,b)=>m+area(b.p),0);
  assert(Math.abs(coverage-area(bb))<.01,'Pavement coverage '+coverage+' vs '+area(bb));
  const patches={};
  for(const q of cells){
    const p=q.p.map(here);
    for(let i=1;i<p.length-1;i++){
      const tri=[p[0],p[i+1],p[i]];
      if(-area(tri)>.0000001)(patches[q.key]??=[]).push(tri);
    }
  }
  return {coverage,patches};
}

function scene(after){
  const data=[],draws=[],mat=8192+16;
  function addDraw(mesh,x,z,a,w,l,y,h,tint){
    assert(skyColors[tint]&&h>y&&w>0&&l>0);
    const first=data.length/12;
    data.push(x,10+y,z,a,w,h-y,l,mat,...skyColors[tint],.29);
    draws.push({mesh,first,count:1,x,y:10+(y+h)/2,z,r:Math.hypot(w,l,h-y)/2+.015});
  }
  function box(u,v,W,D,y,h,tint){addDraw('box',...at(u,v),A,W,D,y,h,tint);}
  const ground=paving(after);
  for(const tint of Object.keys(ground.patches)){
    addDraw('landCampus_'+tint,X,Z,A,1,1,0,1,tint);
    draws.at(-1).r=905;
  }
  for(const q of context)addDraw('box',q.x,q.z,q.a,q.b,q.d,0,q.height??8.9,['backA','backB','backC','backD'][q.id%4]);
  for(const [u,v] of staff){
    box(u,v,.36,.36,0,.09,'slate');
    for(let k=0;k<8;k++)box(u,v,.152,.152,k===0?.09:k*.25,(k+1)*.25,k%2?'ivory':'rod');
  }
  const from=data.length/12;
  if(after)for(const b of s.boxes)
    box((b.u0+b.u1)/2,(b.v0+b.v1)/2,b.u1-b.u0,b.v1-b.v0,b.y,b.h,b.finish);
  else for(const {id} of s.displaced){
    const q=plots[id],tint=s.boxes.find(b=>b.id===id&&b.y===0)?.finish||'brick';
    addDraw('box',q.x,q.z,q.a,q.b,q.d,0,q.height,tint);
  }
  return {draws,data,views,from,ground};
}
const report={origin:s.origin,angle:A,approvedPlan:plan.id,collector,inner,extensions,collectorCorners,walkMetres:length(walk),staff,linen,landing,
  selected:selected.map(q=>q.id),retainedCampus:keep.length,otherMasses:context.length,leaseCount:leases.length,removed:[...ids],
  cameraSet:views,paths:floorRoutes,checks};
// Volumes are solid proxies, with no allowance for rooms or floor counts.
const size=b=>(b.u1-b.u0)*(b.v1-b.v0);
report.change={
  oldGround:s.displaced.reduce((n,b)=>n+area(b.p),0),
  newGround:s.boxes.filter(b=>b.y===0).reduce((n,b)=>n+size(b),0),
  oldVolume:s.displaced.reduce((n,b)=>n+area(b.p)*b.height,0),
  newVolume:s.boxes.reduce((n,b)=>n+size(b)*(b.h-b.y),0)
};
const specs=[scene(false),scene(true)];
for(const q of specs)console.log('Geometry',q.draws.length,q.ground.coverage,Object.keys(q.ground.patches),Object.values(q.ground.patches).flat().length);
const injection=`import campus from './campus-mass.json';
import {lay as campusLay} from '../meshes.js';
function campusMass(w){
  for(const [key,rows] of Object.entries(campus.ground.patches)){
    const up=[0,1,0];
    const faces=rows.map(t=>{
      const P=t.map(([u,v])=>[u,0,v]);P.push(P[2]);return {P,N:[up,up,up,up]};
    });
    campusLay('landCampus_'+key,faces);
  }
  const d=new Float32Array(w.data.length+campus.data.length);
  d.set(w.data);d.set(campus.data,w.data.length);
  const keep=w.draws.filter(b=>b.mesh.startsWith('drone'));
  w.draws=campus.draws.map(t=>({...t,first:t.first+w.data.length/12})).concat(keep);
  w.data=d;w.copies=d.length/12;
  w.chunks=[];w.plan.barriers=[];w.shafts=0;
  // The massing pavement is a tessellated plane at exactly this height.
  w.plan.ground.at=()=>({y:10});w.foundationGround=()=>10;
  // No retained building lamps in a model with replacement blocks.
  // Original allocations and all drone history slots retain their offsets.
  w.lamps=undefined;w.lights.fill(0);w.pillars.fill(0);
  w.shots=campus.views;w.shotsExtra=campus.views;
}
`;
function stage(folder,spec){
  const root=join(folder,'capital'),chunk=join(root,'src/chunk');
  mkdirSync(join(root,'chunk'),{recursive:true});
  cpSync(join(src,'src'),join(root,'src'),{recursive:true});
  cpSync(join(src,'../drone/src'),join(folder,'drone/src'),{recursive:true});
  for(const p of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(src,p),join(root,p));
  cpSync(join(src,'chunk/library'),join(root,'chunk/library'),{recursive:true});
  for(const [dir,p] of [[folder,src],[root,src],[join(folder,'drone'),join(src,'../drone')]]){
    const dest=join(dir,'node_modules');
    if(!existsSync(dest))symlinkSync(join(p,'node_modules'),dest,'dir');
  }
  const file=join(chunk,'interiors.js'),raw=readFileSync(file,'utf8'),end='  return world;\n}';
  assert.equal(raw.split(end).length,2,'Unexpected end of inhabit()');
  writeFileSync(join(chunk,'campus-mass.json'),JSON.stringify(spec));
  writeFileSync(file,injection+raw.replace(end,"  if(name==='city')campusMass(world);\n"+end));
  return root;
}
function verifyRanges(scene,spec){
  const {world:w,MESH}=scene;
  assert.deepEqual(w.shotsExtra,views);assert.equal(w.draws.length,spec.draws.length+drone.length);
  assert.deepEqual(w.draws.slice(-drone.length).map(d=>[d.mesh,d.first,d.count]),drone);
  assert.deepEqual(w.infrastructure.map(({x,y,z,radius,id})=>({x,y,z,radius,id})),infra);
  let tris=0;
  for(const d of w.draws){
    assert(d.first>=0&&d.count>0&&Number.isFinite(d.first+d.count)&&d.first+d.count<=w.copies&&MESH[d.mesh]?.count,d.mesh);
    if(!d.mesh.startsWith('drone'))tris+=MESH[d.mesh].count*d.count/3;
  }
  const move=scene.cameraCollision(scene.W),eyes={};
  for(const [name,cam] of Object.entries(views)){
    const p=[cam.x,cam.y,cam.z];
    eyes[name]=Math.hypot(...move(p,p).map((v,k)=>v-p[k]));
  }
  console.log('Eye corrections',eyes);
  const cam=views.poster,spawn=scene.dropSpot({W:scene.W,land:()=>10,cam,eye:[cam.x,cam.y,cam.z]});
  for(let i=0;i<160;i++){
    const x=spawn.p[0]-Math.sin(spawn.yaw)*i*.5,z=spawn.p[2]-Math.cos(spawn.yaw)*i*.5;
    assert(Math.abs(scene.W.floor(x,z,10.3)-10)<.001&&!scene.W.solid(x,z,10.06,13.5),'No launch way '+i);
  }
  assert(Math.max(...Object.values(eyes))<.025,'Camera clips');
  let tested=0,blocked=0;
  for(const [a,b] of spans(walk)){
    const count=Math.ceil(dist(a,b)*4);
    for(let i=0;i<=count;i++){
      const [x,z]=world(segment(a,b,i/count));
      if(scene.W.solid(x,z,10.07,12.85))blocked++;
      tested++;
    }
  }
  return {tris,eyes,spawn,draws:spec.draws.length,plotsOrFixtures:spec.draws.length-spec.from,droneRanges:drone.length,publicSites:infra.length,
    pavementM2:spec.ground.coverage,walkSamples:{tested,blocked}};
}
async function probe(snap){
  const {W}=snap,{truth}=await import('./truth.mjs'),geo=truth(snap);
  const {roundTrip}=await import('./civic-routes.mjs'),base={local,at,y:10};
  const status={samples:{},land:0,landing:0,trips:{}};
  for(const [label,path] of Object.entries(floorRoutes)){
    let samples=0;
    for(const [a,b] of spans(path)){
      const n=Math.ceil(dist(a,b)*4),v=mul(normal(sub(b,a)),1/dist(a,b)),e=label==='reserved'?1.2:1.8;
      for(let j=0;j<=n;j++)for(const t of [0,e,-e]){
        const [u,vv]=add(segment(a,b,j/n),mul(v,t)),[x,z]=at(u,vv);
        const floor=W.floor(x,z,10.08);
        assert(Math.abs(floor-10)<.001&&!W.solid(x,z,10.07,12.85)&&!geo.ray([x,10.07,z],[0,1,0],2.78),'Path obstruction '+label+' '+[u,vv]);
        if(t===0){
          const hit=geo.ray([x,10.08,z],[0,-1,0],.12);
          assert(hit&&Math.abs(hit.p[1]-floor)<.001,'Missing paving '+label+' '+[u,vv]);
          status.land++;
        }
        samples++;
      }
    }
    status.samples[label]=samples;
  }
  for(let i=0;i<11;i++)for(let j=0;j<15;j++){
    const [x,z]=at(13.01+i*.46,125.85+j*.52);
    assert(Math.abs(W.floor(x,z,13.7)-13.6)<.001&&W.solid(x,z,10.10,13.53));
    status.landing++;
  }
  for(const [name,path] of Object.entries(routes)){
    try{status.trips[name]=roundTrip(snap,base,path);}
    catch(e){status.trips[name]={failure:e.message};}
    console.log(name,status.trips[name]);
  }
  if(!verifyOnly)write(join(out,'routes.json'),status);
  assert(Object.values(status.trips).every(x=>!x.failure));
  assert(Math.abs(status.trips.stairs.rise-7.2)<.025);
  return status;
}
for(const [idx,state] of ['before','after'].entries()){
  const folder=join(out,state),spec=specs[idx],root=verifyOnly?join(folder,'capital'):stage(folder,spec);
  if(verifyOnly)assert.deepEqual(read(join(root,'src/chunk/campus-mass.json')),spec);
  process.env.ROOT=root;
  const {load}=await import('./load.mjs?campus='+state),loaded=await load('city',8);
  const metrics=report[state]=verifyRanges(loaded,spec);
  if(idx)report.probe=await probe(loaded);
  if(process.argv.includes('--pages')||verifyOnly){
    if(!verifyOnly)execFileSync(process.execPath,['chunk/build.mjs','city',folder],{cwd:root,stdio:'inherit'});
    const stat=lstatSync(join(folder,'city.html'));assert(stat.isFile()&&stat.size>0);
    metrics.pageBytes=stat.size;
  }
  if(process.argv.includes('--pictures'))
    execFileSync(process.execPath,[join(src,'chunk/audit/geometry.mjs'),'city',join(folder,'proof'),'size=1280x720','range=640',...Object.keys(views)],{cwd:src,stdio:'inherit'});
  write(join(out,verifyOnly?'verify.json':'checks.json'),report);
}
assert.equal(report.after.plotsOrFixtures-report.before.plotsOrFixtures,145);
assert(report.before.walkSamples.blocked>400&&report.after.walkSamples.blocked===0);
console.log('PASS campus 15–22',out);
