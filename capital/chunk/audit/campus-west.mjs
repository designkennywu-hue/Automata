// T-018 2c, west branch only. Use the B9 2b source study as a fixed control.
// From capital: node chunk/audit/campus-west.mjs --pages  (or --verify).
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,cpSync,existsSync,symlinkSync,lstatSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {basis,install,area,add,mul,sub,dot,pairs,distance,half,intersect,apart,edges,mix,segment} from './campus-west-mesh.mjs';
import {measure} from './campus-west-check.mjs';
import {fitShop} from './campus-west-shops.mjs';
import {placeBlock} from './campus-west-blocks.mjs';
import {roadStudy} from './campus-west-road.mjs';
const src=fileURLToPath(new URL('../../',import.meta.url));
const b9='/tmp/astra-b9/campus',basisRoot=b9+'/after/capital',out='/tmp/astra-b10/campus';
const flag=x=>process.argv.includes('--'+x),verify=flag('verify');
if(verify)assert(!flag('pages'));
mkdirSync(out,{recursive:true});process.env.TMPDIR=out;
const read=p=>JSON.parse(readFileSync(p,'utf8')),write=(p,d)=>writeFileSync(join(out,p+'.json'),JSON.stringify(d,null,2)+'\n');
const atlas=read(b9+'/atlas.json'),base=read(basisRoot+'/src/chunk/campus-mass.json'),s=read(b9+'/verify.json');
const {survey}=read(join(src,'research/court-refits.json')),density=read(join(src,'research/campus-density.json'));
const blocks=density.blocks.filter(b=>[7,10,24].includes(b.id)),cuts=[1766,2082,2194];
const omit=new Set([...survey.lanes.slice(0,10),2121,'landing',...cuts,...blocks.flatMap(b=>b.old)]);
assert.equal(omit.size,65);assert(omit.has(2066));assert.deepEqual(base.views,s.cameraSet);
const [X,Z]=s.origin,C=Math.cos(s.angle),S=Math.sin(s.angle),world=([u,v])=>[X+C*u+S*v,Z-S*u+C*v];
const path=pts=>pts.map(world),routes=Object.fromEntries(Object.entries(s.paths).map(([k,p])=>[k,path(p)]));
routes.stairs=path([[0,67],[0,75.55],[5.86,75.55],[5.86,81.13],[-4.26,81.13],[-4.26,85.52],[2.6,85.52],[2.6,91.6],[1.66,94.3],[2.6,98],[2.6,111.12],[5.54,111.12],[5.54,123.54],[2.6,123.54],[2.6,127.47],[14.66,127.47],[14.66,131.5],[2.3,131.5],[2.3,136.2]]);
routes.fromSchool=[routes.school[0],...routes.walk,...routes.collector];
const {x,z,nx,nz}=atlas.P[25].collector,axis=[x,z],normal=[nx,nz],offset=p=>dot(sub(p,axis),normal);
const clearance=p=>Math.min(...p.map(q=>Math.abs(offset(q))));
const before=basis(base,atlas,new Set()),after=basis(base,atlas,omit);
const report={corners:[],origin:s.origin,angle:s.angle,dropped:after.dropped,blocks:blocks.map(({id,oldM3,newM3})=>({id,oldM3,newM3}))};
for(const id of cuts){
  const q=atlas.plots[id],n=mul(normal,Math.sign(offset([q.x,q.z])));
  const p=half(q.poly,add(axis,mul(n,5.505)),n);
  after.solid('cut '+id,p,0,q.height,'plaster');
  report.corners.push({id,old:clearance(q.poly),now:clearance(p),m2:area(q.poly)-area(p)});
}
for(const b of blocks)placeBlock(after,b,routes);
report.corners.push({id:2066,old:clearance(atlas.plots[2066].poly),now:Math.min(...after.pieces.filter(p=>p.key.startsWith('block24')).map(t=>clearance(t.p)))});
assert(report.corners.every(q=>q.now>=5.5-1e-5&&q.old<5.5));
report.shops=density.shops.map(q=>fitShop(after,q,world,routes));
report.oldRoad=roadStudy(before,survey,density.westJunction,false,routes);
report.road=roadStudy(after,survey,density.westJunction,true,routes);
report.parked={home09:{route:routes.home09,observations:[
  {turnInset:0,frontZ:5967.40,where:[-731.05,5962.98],target:[-730.59,5962.97],leg:'out'},
  {turnInset:.22,frontZ:5967.40,where:[-731.72,5966.98],target:[-731.72,5967.40],leg:'return'},
  {turnInset:.22,frontZ:5967.28,where:[-730.72,5965.85],target:[-730.59,5967.28],leg:'out'}
]}};
delete routes.home09;
routes.cupFromNorth=[[-342.8,5826.9],...routes.shop29];
routes.linenFromStairs=[...routes.stairs,...routes.shop22.slice(1)];
routes.schoolExtension=[[-734.2,5898.66],...routes.school];
const look=(x,z,h,X,Z,H,fov=65)=>({x,y:h+10,z,dist:0,yaw:Math.atan2(x-X,z-Z)*180/Math.PI,
  pitch:Math.atan2(h-H,Math.hypot(x-X,z-Z))*180/Math.PI,fov,mood:'day'});
const views={...base.views,
  westTurn:look(-723.5,6011,1.62,-737.1,5990,1.3,64),
  westAerial:look(-713,6045,53,-737.1,5980,1,51),
  westLane:look(-758,5835,76,-711,5903,2,60),
  press02:look(-736.7,5828.45,1.58,-732.80,5833.2,1.57,57),
  wares09:look(-737.3,5981,1.63,-732.6,5976.80,1.61,66),
  linen22:look(...world([16.68,136.52]),1.49,...world([16.25,132.18]),1.59,69),
  cups29:look(-341.4,5844.49,1.58,-344.45,5847.98,1.63,68),
  stage07:look(-698.15,5903.3,1.57,-685.1,5930.42,3,61),
  arcade10:look(-640.23,5908.6,1.56,-638.54,5949,6.25,68),
  terrace24:look(-425,5863,45,-419,5904,5.3,53),
  millRamp:look(-467.55,5924.75,1.58,-440.29,5910.94,5.41,59)};
before.state.views=after.state.views=views;report.cameraSet=views;report.paths=routes;
function solidCheck(m){
  const all=[...m.retained],overlaps=[];
  for(const q of m.pieces){
    for(const t of all){
      const dy=Math.min(q.h,t.h)-Math.max(q.y,t.y);
      if(dy<.00001||apart(q.lim,t.lim))continue;
      const hit=intersect(q.p,t.p),a=Math.abs(area(hit));
      if(a<.00001)continue;
      // A raked parapet shares a plane with its ramp. Check all its vertices.
      if(q.key==='block24 parapet'&&t.key==='block24 cart ramp'){
        const e=segment(t.p[0],t.p[1]);
        assert(q.p.every((p,i)=>Math.abs(q.foot[i]-(t.low+(t.h-t.low)*e.along(p)/e.d))<.0001));continue;
      }
      overlaps.push([q.key,t.key,a,dy,hit[0]]);
    }
    all.push(q);
  }
  const intrusions=Object.entries(views).flatMap(([k,{x,z,y}])=>all.filter(q=>q.y+.001<y-10&&q.h>y-10&&
    edges(q.p).every(e=>dot(sub([x,z],e.a),e.in)>-.22)).map(q=>[k,q.key]));
  return {overlaps,intrusions,draws:m.state.draws.length,added:m.pieces.length,retained:m.retained.length};
}
for(const [label,m] of Object.entries({before,after})){
  report[label]=solidCheck(m);
  console.log(label,JSON.stringify(report[label]).slice(0,1800));
}
console.log('Road',report.road);
write('geometry',report);
if(flag('math'))process.exit();
function stage(folder,spec){
  const root=join(folder,'capital'),chunk=join(root,'src/chunk');
  mkdirSync(join(root,'chunk'),{recursive:true});
  cpSync(join(basisRoot,'src'),join(root,'src'),{recursive:true});
  cpSync(join(basisRoot,'../drone/src'),join(folder,'drone/src'),{recursive:true});
  for(const p of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(basisRoot,p),join(root,p));
  cpSync(join(basisRoot,'chunk/library'),join(root,'chunk/library'),{recursive:true});
  for(const [dir,p] of [[folder,src],[root,src],[join(folder,'drone'),join(src,'../drone')]]){
    const dest=join(dir,'node_modules');if(!existsSync(dest))symlinkSync(join(p,'node_modules'),dest,'dir');
  }
  const file=join(chunk,'interiors.js'),raw=readFileSync(file,'utf8'),hook='function campusMass(w){';
  assert.equal(raw.split(hook).length,2);
  writeFileSync(join(chunk,'campus-mass.json'),JSON.stringify(spec));
  writeFileSync(file,raw.replace(hook,hook+install));
  return root;
}
function ranges(snap,spec){
  const {world:w,MESH}=snap;
  assert.deepEqual(w.shotsExtra,views);assert.equal(w.draws.length,spec.draws.length+atlas.drone.length);
  assert.deepEqual(w.draws.slice(-atlas.drone.length).map(d=>[d.mesh,d.first,d.count]),atlas.drone);
  assert.deepEqual(w.infrastructure.map(({x,y,z,radius,id})=>({x,y,z,radius,id})),atlas.infra);
  let tris=0;
  for(const d of w.draws){
    assert(d.first>=0&&d.count>0&&Number.isFinite(d.first+d.count)&&d.first+d.count<=w.copies&&MESH[d.mesh]?.count,d.mesh);
    if(!d.mesh.startsWith('drone'))tris+=MESH[d.mesh].count*d.count/3;
  }
  const move=snap.cameraCollision(snap.W),eyes={};
  for(const [name,cam] of Object.entries(views)){
    const p=[cam.x,cam.y,cam.z];eyes[name]=Math.hypot(...move(p,p).map((v,k)=>v-p[k]));
  }
  console.log('Eyes',eyes);
  const cam=views.poster,spawn=snap.dropSpot({W:snap.W,land:()=>10,cam,eye:[cam.x,cam.y,cam.z]});
  for(let i=0;i<160;i++){
    const x=spawn.p[0]-Math.sin(spawn.yaw)*i*.5,z=spawn.p[2]-Math.cos(spawn.yaw)*i*.5;
    assert(Math.abs(snap.W.floor(x,z,10.3)-10)<.001&&!snap.W.solid(x,z,10.06,13.5),'No launch way '+i);
  }
  return {tris,eyes,spawn,droneRanges:atlas.drone.length,publicSites:atlas.infra.length};
}
async function probe(snap){
  const {W}=snap,{roundTrip}=await import('./civic-routes.mjs'),identity=(x,z)=>[x,z],frame={local:identity,at:identity,y:10};
  const trips={};
  for(const [name,p] of Object.entries(routes)){
    const [x,z]=p[0];
    try{
      const t=roundTrip(snap,frame,p,W.floor(x,z,10.4));
      const metres=pairs(p).reduce((n,[a,b])=>n+distance(a,b),0);
      trips[name]={...t,metres};
      console.log(name,t.turnHeight.toFixed(3),t.offset.toFixed(3),metres.toFixed(2));
    }catch(e){trips[name]={failure:e.message};console.error('Failed',name,e.message);}
  }
  return trips;
}
for(const [label,m] of Object.entries({before,after})){
  if(label==='before'&&flag('fast'))continue;
  const folder=join(out,label),root=verify?join(folder,'capital'):stage(folder,m.state);
  if(verify){
    // Compare serialized bytes so -0 in the generated yaw matches the JSON 0.
    const staged=readFileSync(join(root,'src/chunk/campus-mass.json'),'utf8');
    assert(staged===JSON.stringify(m.state),'Staged volumes differ from survey');
    const hook='function campusMass(w){',source=readFileSync(join(basisRoot,'src/chunk/interiors.js'),'utf8');
    assert(readFileSync(join(root,'src/chunk/interiors.js'),'utf8')===source.replace(hook,hook+install),'Staged injection drift');
  }
  process.env.ROOT=root;
  const {load}=await import('./load.mjs?campusWest='+label),snap=await load('city',8);
  Object.assign(report[label],ranges(snap,m.state));
  if(label==='after'){
    report.measured=measure(snap,blocks,report.shops,world,routes,views);
    console.log('Surface checks',report.measured.counts,'exceptions',report.measured.blocked.length,report.measured.blocked.slice(0,2));
    report.trips=await probe(snap);
  }
  if(flag('pages')||verify){
    if(!verify)execFileSync(process.execPath,['chunk/build.mjs','city',folder],{cwd:root,stdio:'inherit'});
    const stat=lstatSync(join(folder,'city.html'));assert(stat.isFile()&&stat.size>0);report[label].pageBytes=stat.size;
  }
  write(verify?'verify':'checks',report);
}
assert(Object.values(report.trips).every(r=>!r.failure));
for(const t of [report.before,report.after]){
  assert.equal(t.overlaps.length,0);assert.equal(t.intrusions.length,0);
  if(t.eyes)assert(Math.max(...Object.values(t.eyes))<.025);
}
assert.equal(report.road.van.length,0);
assert.equal(report.measured.blocked.length,0);
for(const k of ['ramp','stair'])for(const [suffix,y] of [['To1',16],['To2',19.6],['24',23.2]])
  assert(Math.abs(report.trips[k+suffix].turnHeight-y)<.002);
for(const [i,{r,threshold,point}] of report.shops.entries()){
  const t=report.trips['shop'+density.shops[i].id];
  assert(distance(t.turnPoint,point)+.42<r&&Math.abs(t.turnHeight-threshold-10)<.002);
}
assert(Math.abs(report.trips.linenFromStairs.rise-7.2)<.002);
