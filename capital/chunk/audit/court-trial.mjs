// From capital: node chunk/audit/court-trial.mjs [--kit|--street] [--pictures] [--page]
// Two independent mass studies at the surveyed coordinates, in temporary City
// builds. Do not edit the live library or remove a plot in the production map.
import {cpSync,copyFileSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync,symlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {cut,edges,area} from '../../src/fabric.js';
const src=dirname(fileURLToPath(new URL('../../package.json',import.meta.url)));
const street=process.argv.includes('--street'),kit=street||process.argv.includes('--kit');
const out=street?'/tmp/astra-b7/street':'/tmp/astra-b6/'+(kit?'kit':'court'),read=p=>readFileSync(p,'utf8');
mkdirSync(out,{recursive:true});
const dir=mkdtempSync(join(out,'study-')),root=join(dir,'capital'),chunk=join(root,'src/chunk');
mkdirSync(join(root,'chunk'),{recursive:true});
cpSync(join(src,'src'),join(root,'src'),{recursive:true});
cpSync(join(src,'../drone/src'),join(dir,'drone/src'),{recursive:true});
for(const [from,to] of [[src,root],[src,dir],[join(src,'../drone'),join(dir,'drone')]])
  symlinkSync(join(from,'node_modules'),join(to,'node_modules'),'dir');
for(const f of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
  copyFileSync(join(src,f),join(root,f));
cpSync(join(src,'chunk/library'),join(root,'chunk/library'),{recursive:true});
// Capture the actual City generator's family at each stand(). These are
// typologies, not lease records. Avoid guessing use from the building height.
const dense=join(chunk,'dense.js');
let code=read(dense);
for(const [expr,family] of [['B.corner(f, y, len','"corner"'],['B.HIGH[t](f, y, len','t'],['B.LOW.house(f,y,len','"house"'],['B.LOW.lofts(front,y,len','"split lofts"'],['B.LOW[t](f, y, len','t']]){
  assert(code.includes(expr),expr);
  code=code.replace(expr,'log.plots.at(-1)[5]='+family+', '+expr);
}
writeFileSync(dense,code);
// Load the instrumented source before either helper imports load.mjs.
process.env.ROOT=root;
const {roundTrip}=await import('./civic-routes.mjs'),{profile}=await import('./view-cost.mjs');
const {plots,w}=await import('./city-atlas.mjs');
const plan=JSON.parse(read(join(src,'research/city-options.json'))).plans.find(p=>p.id==='A');
const [[X,Z],[x1,z1]]=plan.trial,A=Math.atan2(x1-X,z1-Z),C=Math.cos(A),S=Math.sin(A);
const at=(u,v)=>[X+C*u+S*v,Z-S*u+C*v],local=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)];
const old=plots.map((p,id)=>({...p,id,kind:w.log.plots[id][5],p:p.poly.map(pt=>local(...pt))}))
  .filter(({x,z})=>{const [u,v]=local(x,z);return Math.abs(u)<128&&v>-100&&v<235});
const displaced=old.filter(p=>plan.crossedPlotCentres.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<.01)||[1698,1798,1812].includes(p.id));
assert.equal(displaced.length,15);
const retail=(w.retail||[]).filter(p=>{
  const [u,v]=local(p.x,p.z);return Math.abs(u)<21&&v>-4&&v<139;
});
console.log('retail',retail.length);
console.log(displaced.map(p=>[p.id,p.kind].join('/')).join(' '));
const boxes=[],palette={sun:[1,.707,.25],linen:[.97,.92,.75],base:[.47,.45,.42],brick:[.49,.266,.18],plaster:[.69,.63,.51],slate:[.197,.301,.321],clay:[.61,.383,.27],stair:[.80,.53,.24],court:[.65,.61,.51],way:[.36,.40,.39]};
const box=(id,u0,u1,v0,v1,y,h,finish='plaster')=>{
  assert(h>y&&v1>v0&&u1>u0);
  boxes.push({id,u0,u1,v0,v1,y,h,finish});
};
// A recessed threshold and two stacked pairs fit beside the first side lane.
box(1709,-7.88,-2.5,.7,7.7,0,10.2,'brick');
box(1709,-7.88,-4,7.7,18.5,0,6.8,'brick');
box(1710,2.5,7.6,2.6,7.7,0,7.1,'plaster');
box(1710,4,7.6,7.7,19,0,10.5,'plaster');
box(1721,-6.43,-4,28.3,35.8,0,8,'slate');
box(1721,4,15.1,23.2,31.6,0,11.6,'clay');
box(1720,6.2,14.1,31.6,38,0,4,'brick');
box(1720,1.18,14.1,31.6,38,4,14.3,'brick');
box(1720,1.18,3.25,31.6,38,0,4,'slate');
// A western shadow pocket and a low receiving shelf before the open court.
box(1685,-11.1,-4,44.6,52.6,0,15.4);
// Hollow the shop corner, retaining a solid return behind it to screen
// the court from the mouth. Leave the open side of the arcade facing the walk.
box(1685,-4,-2.72,44.6,49.88,0,4.15,'brick');
box(1685,-4,1.7,49.88,51.45,0,4.15,'brick');
box(1685,-4,.18,44.6,49.88,4.15,7.4,'slate');
box(1685,-4,1.7,49.88,51.45,4.15,7.4,'slate');
box(1685,-.3,.18,44.6,45.08,0,4.15,'clay');
box(1685,-11.1,-5.9,52.6,56.8,0,7.4);
box(1686,7.3,9.4,46.6,56.8,0,8.1,'slate');
box(1686,4,9.4,56.8,60.1,0,4.96,'sun');
box(1686,4,9.4,56.8,60.1,4.96,8.1,'linen');
box(1699,-5.87,-4,57.2,64,0,7.4,'brick');
box(1699,-11.1,-4,46.2,52.6,15.4,18.6,'brick');
box(1698,4,16.6,61.6,64,0,8.1,'clay');
box(1698,12.8,16.6,64,73.2,0,8.1,'clay');
box(1698,6,15,61.7,69,8.1,11.4,'clay');
// Offset 8.2 m at the stair court. The terrace is one level up.
box(1698,6.2,6.83,68.05,68.68,0,8.1,'slate');
// The first stair is open to the whole court. The return rises across it
// and turns toward the roof, leaving the edge of the terrace in view.
box(1797,-5.6,-3.05,79.6,84.1,0,3.6,'brick');
box(1797,-5.6,4.2,84.1,87.04,0,3.6,'brick');
box(1797,-5.6,4.2,87.04,90.34,0,3.6,'brick');
box(1797,.67,4.2,84.1,87.04,3.6,5.4,'plaster');
for(let i=0;i<24;i++){
  const run=7.25/24;
  box('stair',4.2-run*(i+1),4.2-run*i,79.6,82.64,0,.15*(i+1),'stair');
}
for(let i=0;i<12;i++){
  box('stair',-3.05+.31*i,-3.05+.31*(i+1),84.1,87.04,3.6,3.6+.15*(i+1),'stair');
  box('stair',1.25,4.2,87.04+.275*i,87.04+.275*(i+1),3.6,5.4+.15*(i+1),'stair');
}
box(1798,12.2,14,80.2,92.8,0,11.7,'slate');
box(1798,12.2,18.9,92.8,95.8,0,11.7,'slate');
box(1812,12.2,18.9,95.8,102.1,0,11.7);
box(1812,12.2,18.9,94,102.1,11.7,14.9,'brick');
box(1813,-3.85,4.2,90.34,100.5,0,7.2,'slate');
// A high open-sided maintenance canopy over the west bench and a landing
// mat beside it. Destination only. No charge or repair behaviour.
box('bench',-3.6,-2.25,92,96.3,7.2,8.06,'stair');
box('bay',-3.85,-3.6,91,98,7.2,10.83,'brick');
box('bay',-.81,-.46,97.65,98,7.2,10.83,'slate');
box('bay',-3.85,-.18,90.76,98.4,10.83,11.35,'stair');
box('bay',-3.6,-2.25,91,91.4,7.2,10.83,'brick');
box('mat',.1,3.4,92.65,95.95,7.2,7.21,'stair');
// Keep the 48.8 m tower. The southern address spans both piers.
// Carry a high walk over the cross street. The transfer over the east
// pier lands on the gateway deck, opposite a two-flight public stair.
box(1782,-8.8,-4,109.5,118.64,0,6.9,'clay');
box(1782,-8.8,-6.15,113.8,118.64,6.9,10.6,'brick');
box(1783,4,9,109.5,119.78,0,7.11,'brick');
box(1783,4,7.4,109.5,119.78,7.11,7.2,'stair');
box(1783,7.4,9,109.5,119.78,7.11,7.2,'brick');
box(1783,7.5,9,109.5,115.2,7.2,10.4,'brick');
box('link',1.05,4.2,100.5,109.5,6.73,7.2,'stair');
box('link',1.05,4,109.5,112.7,6.73,7.2,'stair');
box('link',4,7.4,119.78,121.55,6.73,7.2,'stair');
box(1771,-4.22,-4,121.55,132.65,0,6.9,'slate');
box(1771,4,17.85,121.55,125.65,0,6.9,'slate');
box(1771,-4.22,17.85,121.55,125.65,6.9,7.2,'clay');
box(1771,-4.22,5.85,125.65,129.5,6.9,7.2,'clay');
box(1771,7.85,17.85,121.55,125.65,7.2,32.3);
box('landing',12.81,17.85,125.65,133.55,0,3.6,'brick');
for(let i=0;i<24;i++){
  const a=5.85+.29*i;
  box('descent',a,a+.29,125.65,129.5,0,7.2-.15*(i+1),'clay');
  box('descent',a,a+.29,129.5,133.55,0,.15*(i+1),'stair');
}
// The open roof over the gateway is visible from the workshop at eye level.
box('awning',-3.6,-3.2,122.1,128.9,7.2,10.28,'slate');
box('awning',.02,.42,128.5,128.9,7.2,10.28,'brick');
box('awning',-3.85,.88,121.8,129.2,10.28,10.64,'sun');
box('awning',-3.2,-1.84,123.6,127.4,7.2,8.24,'clay');
// A low parapet turns the eye toward the second reach of the walk.
box('link',1.05,1.21,100.5,112.7,7.2,7.57,'clay');
box('link',4.04,4.2,100.5,109.5,7.2,7.57,'clay');
box('link',1.21,4.16,112.54,112.7,7.2,7.57,'clay');
box('link',4,4.16,112.7,121.55,7.2,7.57,'clay');
box('link',7.24,7.4,115.2,121.55,7.2,7.57,'clay');
if(kit)(await import('./court-kit.mjs')).courtKit(boxes,palette,{slopeUpper:street});
let bridgeRails=[];
if(street){
  (await import('./court-mouth.mjs')).courtMouth(boxes,palette);
  (await import('./court-arcade.mjs')).courtArcade(boxes,palette);
  const gateway=await import('./court-bridge.mjs');
  gateway.courtBridge(boxes,palette);
  bridgeRails=gateway.bridgeRails;
  assert(bridgeRails.length>0);
  // The approved floor routes, uses and destinations do not move with detail.
  for(const b of boxes)assert(b.u0<b.u1&&b.v0<b.v1&&b.y<b.h&&palette[b.finish],JSON.stringify(b));
}
const kept=old.filter(p=>!displaced.includes(p));
const poly=b=>[[b.u0,b.v0],[b.u1,b.v0],[b.u1,b.v1],[b.u0,b.v1]];
const clip=(p,q)=>edges(q).reduce((b,e)=>b.length?cut(b,...e.a,...e.in):b,p);
const conflicts=[];
for(const [i,b] of boxes.entries()){
  for(const q of kept){
    const p=clip(q.p,poly(b));
    if(p.length&&area(p)>.01)conflicts.push([b.id,q.id,area(p)]);
  }
  for(const q of boxes.slice(0,i)){
    if(Math.min(b.h,q.h)-Math.max(b.y,q.y)>.001&&Math.min(b.u1,q.u1)-Math.max(b.u0,q.u0)>.001&&Math.min(b.v1,q.v1)-Math.max(b.v0,q.v0)>.001)conflicts.push([b.id,q.id]);
  }
}
console.log('intersections',conflicts.slice(0,10));
const camera=(u,v,y,yaw,pitch,fov=66)=>{const [x,z]=at(u,v);return {x,y:y+10,z,dist:0,yaw:yaw+A*180/Math.PI,pitch,fov,mood:'day'}};
const views={courtNorth:camera(.2,-5.45,1.55,180,-12),courtFirst:camera(-.42,38.5,1.45,211,-8),
  courtTurn:camera(0,62,.95,190,-10),courtStair:camera(10.1,73.9,1.65,132,-13),
  courtRoof:camera(1.1,99.42,8.7,176,12),courtSouth:camera(-.1,136.2,1.6,0,-11),
  courtBridge:camera(5.5,118.45,8.7,203,13),
  courtLanding:camera(14.7,131.65,5.16,77,19),
  kitClose:camera(-1.71,77.39,1.52,181,-7,76),kitMid:camera(1.24,69.38,1.59,176,-10,70),
  kitLong:camera(3.9,42.1,13.55,174,14,44),kitLift:camera(.63,92.49,8.54,39,-6,69),
  courtAir:camera(35,14,92,147,55,69)};
if(street)Object.assign(views,{
  dyeDesk:camera(5.54,123.54,8.7,-90,2,74),
  bookshop:camera(.1,3.65,1.5,90,-6,72),diner:camera(.1,4.15,1.5,-90,-4,74),
  mouthWalk:camera(.16,8.8,.88,16,-9,76),
  lanePress:camera(4.61,47.9,1.57,132,-10,72),
  arcadeDesk:camera(-.94,45.95,1.1,181,1,76),
  beaconBay:camera(4.66,51.45,1.6,204,-10,69),
  stairDown:camera(2.78,126.42,8.82,264,14,76)
});
// First post stands 371 mm beyond the first riser at y=6.62.
const upper=street?{u:4.13,v0:87.04,v1:90.34,y0:6.62-.371*.3/.55,rise:1.8}:null;
const index={palette,bridgeRails,upper,displaced:displaced.map(({id,kind,x,z,height,p})=>({id,kind,x,z,height,p})),retail,boxes,views,
  origin:[X,Z],angle:A,length:plan.throughLengthM,existing:kept.map(({id,height,p})=>({id,height,p}))};
const save=(name,data)=>writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2)+'\n');
save('survey',index);
assert(!conflicts.length);
assert.equal(retail.length,7);
assert(displaced.every(q=>q.kind&&boxes.some(b=>b.id===q.id)));
// Verify unbroken width along the four straight legs, including the short
// cross link by the third junction. Each polygon includes the inside turn.
const strips=[[-2.5,2.5,0,7.7],[-4,4,7.7,31.6],[-4,1.18,31.6,38],[-4,7.3,38,44.6],[2.1,7.3,44.6,51.45],[-4,7.3,51.45,56.8],[-4,4,56.8,64],[-4,4,64,79.6],[-4,12.2,71.6,79.6],
 [4.2,12.2,75.6,104.6],[-4,12.2,100.6,108.6],[-4,4,104.6,133.713]];
for(const [u0,u1,v0,v1] of strips){
  const q=poly({u0,u1,v0,v1});
  for(const b of [...kept,...boxes.filter(b=>b.y<2.85)]){
    const p=clip(b.p||poly(b),q);
    assert(!p.length||area(p)<.005,'Narrow edge at '+b.id+' along '+v0+' to '+v1);
  }
}
const {load}=await import('./load.mjs');
const {truth}=await import('./truth.mjs');
const material=16+8192;
// A single swept section per side follows the slope through every post.
// Coordinates in metres keep slope normals correct under the unit transform.
function handrail(width=7.25,rise=-3.6){
  const pts=[];
  for(let i=0;i<8;i++){
    const u=i&1?width/2:-width/2;
    pts.push([u,Math.abs(rise)/2+u*rise/width+(i&2?.06:0),i&4?.03:-.03]);
  }
  return [[4,5,7,6],[1,0,2,3],[5,1,3,7],[0,4,6,2],[6,7,3,2],[0,1,5,4]].map(indices=>{
    const P=indices.map(i=>pts[i]),[o,a,b]=P;
    const v=a.map((x,i)=>x-o[i]),w=b.map((x,i)=>x-o[i]);
    const n=v.map((_,i)=>v[(i+1)%3]*w[(i+2)%3]-w[(i+1)%3]*v[(i+2)%3]);
    return {P,N:P.map(()=>n.map(t=>t/Math.hypot(...n)))};
  });
}
const railLines=[79.68,82.54];
function study(after){
  const data=[],draws=[];
  function place(x,z,a,width,depth,bottom,top,color){
    const first=data.length/12;
    data.push(x,10+bottom,z,a,width,top-bottom,depth,material,...color,.29);
    draws.push({first,count:1,mesh:'box',x,y:10+(bottom+top)/2,z,r:Math.hypot(width,top-bottom,depth)/2+.02});
  }
  const rect=(u0,u1,v0,v1,y,h,finish)=>place(...at((u0+u1)/2,(v0+v1)/2),A,u1-u0,v1-v0,y,h,palette[finish]);
  rect(-210,210,-200,310,-.3,0,'way');
  for(const p of kept){
    const col=displaced.includes(p)?palette.clay:palette.base;
    place(p.x,p.z,p.a,p.b,p.d,0,p.height??8.9,col);
  }
  if(after){
    for(const b of boxes)rect(b.u0,b.u1,b.v0,b.v1,b.y,b.h,b.finish);
    rect(-5.7,12.8,64,79.6,-.012,.009,'court');
    for(const [u0,u1,v0,v1] of [[-2.5,2.5,.7,7.7],[-4,4,7.7,31.6],[-4,1.18,31.6,38],[-4,7.3,38,44.6],[2.1,7.3,44.6,51.45],[-4,7.3,51.45,56.8],[-4,4,56.8,64],[4.2,12.2,79.6,100.5],[-4,4,108.55,133.7]])
      rect(u0,u1,v0,v1,-.012,.008,'base');
  }
  if(!after){
    const previous=JSON.parse(read(join(src,'chunk/shots/city',street?'B6-court':kit?'B5-kit':'B5','survey.json')));
    for(const [key,col] of Object.entries(previous.palette))palette[key]??=col;
    assert.deepEqual(previous.origin,[X,Z]);
    for(const b of previous.boxes)rect(b.u0,b.u1,b.v0,b.v1,b.y,b.h,b.finish);
    rect(-5.7,12.8,64,79.6,-.012,.009,'court');
    for(const [a,b,c,d] of [[-2.5,2.5,.7,7.7],[-4,4,7.7,31.6],[-4,1.18,31.6,38],[-4,7.3,38,44.6],[2.1,7.3,44.6,51.45],[-4,7.3,51.45,56.8],[-4,4,56.8,64],[4.2,12.2,79.6,100.5],[-4,4,108.55,133.7]])
      rect(a,b,c,d,-.012,.008,'base');
  }
  if(kit&&after)for(const v of railLines){
    const [x,z]=at(.575,v),first=data.length/12;
    data.push(x,11.02,z,A,1,1,1,material,...palette.kIron,.29);
    draws.push({first,count:1,mesh:'courtRail',x,y:12.85,z,r:4.11});
  }
  const rails={};
  if(kit&&after)rails.courtRail=handrail();
  if(after)for(const [u0,y0,u1,y1,v] of bridgeRails){
    assert(u1>u0&&[u0,y0,u1,y1,v].every(Number.isFinite));
    const [x,z]=at((u0+u1)/2,v),first=data.length/12;
    const mesh='bridgeRail'+first;
    rails[mesh]=handrail(u1-u0,y1-y0);
    data.push(x,10+Math.min(y0,y1)-.03,z,A,1,1,1,material,...palette.kIron,.29);
    draws.push({first,count:1,mesh,x,y:10+(y0+y1)/2,z,r:Math.hypot(u1-u0,y1-y0)/2+.07});
  }
  if(after&&upper){
    const {u,v0,v1,y0,rise}=upper,[x,z]=at(u,(v0+v1)/2),first=data.length/12;
    rails.upperRail=handrail(v1-v0,rise);
    data.push(x,10+y0-.03,z,A-Math.PI/2,1,1,1,material,...palette.kIron,.29);
    draws.push({first,count:1,mesh:'upperRail',x,y:10+y0+rise/2,z,r:Math.hypot(v1-v0,rise)/2+.07});
  }
  return {data,draws,views,rails};
}
const shell=join(chunk,'interiors.js'),raw=read(shell),needle='  return world;\n}';
assert.equal(raw.split(needle).length,2);
const file=join(chunk,'trial.json');
const install=`import trial from './trial.json';
import {lay as layCourt} from '../meshes.js';
function installCourtTrial(w){
  for(const [name,faces] of Object.entries(trial.rails))layCourt(name,faces);
  // Replacement applies only to the private test page. Preserve index ranges
  // for the engine and load just the mass study into the draw and contact lists.
  const d=new Float32Array(w.data.length+trial.data.length);
  d.set(w.data);d.set(trial.data,w.data.length);
  // Keep engine-owned motion history. An empty range gives a non-finite
  // copy offset in engine.js. The fixtures add no visible buildings.
  const drones=w.draws.filter(d=>d.mesh.startsWith('drone'));
  w.draws=trial.draws.map(q=>({...q,first:q.first+w.data.length/12})).concat(drones);
  w.data=d;w.copies=d.length/12;w.plan.barriers=[];
  w.plan.ground.at=()=>({y:10});
  w.chunks=[];w.shafts=0;
  // Storage bindings require space for at least one complete light record.
  // The study removes all City lamps. An updater for the Thread Lane
  // workroom otherwise writes 96 bytes at offset 192 into 48 bytes.
  w.lamps=undefined;
  w.lights=new Float32Array(12);w.pillars=new Float32Array(12);
  w.shots=trial.views; w.shotsExtra=trial.views;
}
`;
writeFileSync(shell,install+raw.replace(needle,"  if(name==='city')installCourtTrial(world);\n"+needle));
const report={};
const base={local,at,y:10};
import {courtPaths} from './court-paths.mjs';
const routes=courtPaths(kit,street);
for(const state of ['before','after']){
  const after=state==='after',spec=study(after);
  writeFileSync(file,JSON.stringify(spec));
  const L=await load('city',8),{world,W}=L;
  assert.equal(world.draws.filter(d=>d.mesh==='box'||Object.hasOwn(spec.rails,d.mesh)).length,spec.draws.length);
  const history=world.draws.filter(d=>/^drone/.test(d.mesh)&&!/^drone(grit|dot|ring|skid|trail|streak)$/.test(d.mesh));
  assert(history.length&&history.every(d=>Number.isFinite(d.first+d.count)&&d.first>=0&&d.first+d.count<=world.copies));
  assert.equal(world.lamps,undefined);
  assert(world.lights.byteLength>=48&&world.pillars.byteLength>=48);
  const {topViews}=profile(L,'city');
  report[state]={instances:spec.draws.length,triangles:12*spec.draws.length,topViews};
  const mesh=truth(L),move=L.cameraCollision(W);
  // Sample homologous destinations. Rays stop just short of each target.
  function sight(cam,points){
    const {x,y,z}=views[cam],eye=[x,y,z];
    let count=0;
    for(const [u,v,h] of points){
      const [a,b]=at(u,v),delta=[a-x,10+h-y,b-z],d=Math.hypot(...delta);
      if(!mesh.ray(eye,delta.map(q=>q/d),d-.055))count++;
    }
    return [count,points.length];
  }
  const court=[],steps=[],rise=[],bay=[];
  for(let i=0;i<=32;i++)for(let j=0;j<=8;j++)court.push([-5.4+i*.55,75.58,.15+j*.26]);
  for(let i=0;i<24;i++)for(const v of [79.61,80.25,81.18,82.3])steps.push([4.2-(i+.5)*7.25/24,v,(i+1)*.15+.04]);
  for(let i=0;i<12;i++)for(const v of [84.11,85,86.2])rise.push([-3.05+(i+.5)*.31,v,3.6+(i+1)*.15+.04]);
  const beacon=[],bridge=[];
  for(let i=0;i<16;i++)for(let j=0;j<13;j++)beacon.push([4.05+i*.21,56.8,.1+j*.4]);
  for(let i=0;i<23;i++)bridge.push([-3.8+i*.2,121.8,10.45]);
  for(let i=0;i<15;i++)bay.push([-3.8+i*.25,90.76,11.09]);
  report[state].sight={beacon:sight('courtFirst',beacon),bridge:sight('courtRoof',bridge),fromNorth:sight('courtNorth',court),fromTurn:sight('courtTurn',steps),returnFlight:sight('courtStair',rise),canopy:sight('courtTurn',bay)};
  if(after){
    report.routes={};
    for(const [k,path] of Object.entries(routes)){
      try{report.routes[k]=roundTrip(L,base,path,['bridge','dye','drying'].includes(k)?17.2:10)}catch(e){report.routes[k]={failure:e.message}}
    }
    const tests=report.tests={clearance:0,roof:0,failures:[],eyes:{}};
    if(kit){
      let samples=0,worst=0;
      for(const v of railLines)for(let i=0;i<145;i++){
        const u=4.2-(i+.5)*.05,[x,z]=at(u,v);
        const top=11.08+(4.2-u)*3.6/7.25;
        const hit=mesh.ray([x,top+.08,z],[0,-1,0],.16);
        assert(hit&&hit.b.name==='courtRail','Missing guard at '+u+' / '+v);
        worst=Math.max(worst,Math.abs(hit.t-.08));samples++;
      }
      for(const [u0,y0,u1,y1,v] of bridgeRails){
        const n=Math.ceil((u1-u0)*20);
        for(let i=0;i<n;i++){
          const t=(i+.5)/n,top=10.03+y0+(y1-y0)*t,[x,z]=at(u0+(u1-u0)*t,v);
          const hit=mesh.ray([x,top+.08,z],[0,-1,0],.16);
          assert(hit&&hit.b.name.startsWith('bridgeRail'),'Missing gateway rail at '+[i,v]);
          worst=Math.max(worst,Math.abs(hit.t-.08));samples++;
        }
      }
      if(upper){
        const {u,v0,v1,y0,rise}=upper;
        for(let i=0;i<66;i++){
          const t=(i+.5)/66,top=10.03+y0+rise*t,[x,z]=at(u,v0+(v1-v0)*t);
          const hit=mesh.ray([x,top+.08,z],[0,-1,0],.16);
          assert.equal(hit?.b.name,'upperRail','Missing upper guard at '+i);
          worst=Math.max(worst,Math.abs(hit.t-.08));samples++;
        }
      }
      assert(worst<.001);
      tests.rails={samples,worst};
    }
    const check=(name,pass,point)=>{
      tests[name]++;
      if(!pass&&tests.failures.length<20)tests.failures.push([name,...point]);
    };
    for(const [a,b] of routes.through.slice(1).map((b,i)=>[routes.through[i],b])){
      const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz),n=Math.ceil(d*4);
      for(let k=0;k<=n;k++)for(const off of [-1.8,0,1.8]){
        const u=a[0]+dx*k/n+off*dz/d,v=a[1]+dz*k/n-off*dx/d,[x,z]=at(u,v);
        check('clearance',!W.solid(x,z,10.07,12.85)&&!mesh.ray([x,10.07,z],[0,1,0],2.78),[u,v]);
      }
    }
    for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){
      const [x,z]=at(.15+.2*i,92.7+.2*j);
      check('roof',Math.abs(W.floor(x,z,17.24)-17.2)<.025&&!W.solid(x,z,17.26,21.4),[x,z]);
    }
    for(const [k,s] of Object.entries(views)){
      const eye=[s.x,s.y,s.z],shift=Math.hypot(...move(eye,eye).map((q,i)=>q-eye[i]));
      tests.eyes[k]=shift;
    }
    console.log('returns',report.routes,'checks',tests.clearance,tests.roof,tests.failures.slice(0,3),'eyes',tests.eyes);
  }
  if(process.argv.includes('--pictures')){
    execFileSync(process.execPath,[join(src,'chunk/audit/geometry.mjs'),'city',join(out,state),'size=1440x810','range=260',...Object.keys(views)],{cwd:src,env:{...process.env,ROOT:root},stdio:'inherit'});
  }
  if(after&&process.argv.includes('--page')){
    const pages=join(out,'pages');mkdirSync(pages,{recursive:true});
    execFileSync(process.execPath,[join(root,'chunk/build.mjs'),'city',pages],{cwd:root,stdio:'inherit'});
  }
}
save('checks',report);
assert(report.after.sight.fromNorth[0]===0);
assert(report.after.sight.beacon[0]>100&&report.after.sight.bridge[0]>14);
assert(Math.abs(report.routes.bridge?.turnHeight-10)<.03);
assert(report.after.sight.fromTurn[0]&&report.after.sight.canopy[0]);
assert(!Object.values(report.routes).some(r=>r.failure));
assert(Math.abs(report.routes.roof.rise-7.2)<.05&&!report.tests.failures.length);
assert(Math.max(...Object.values(report.tests.eyes))<.025);
