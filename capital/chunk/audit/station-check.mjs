// Run node chunk/audit/station-check.mjs [before|after] after station-stage --stage.
// No game page or GPU. Check survey coordinates against actual drawn triangles.
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b12/station';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const paths=read(join(dir,'paths.json')),state=process.argv[2];
if(!state){
  for(const key of ['before','after'])execFileSync(process.execPath,[fileURLToPath(import.meta.url),key],{stdio:'inherit'});
  const [a,b]=Object.values(paths).map(({base})=>read(join(base,'check.json')));
  for(const k of ['peopleOmitted','vehiclesOmitted','croppedPaths'])assert.equal(a.stats[k],b.stats[k]);
  assert.deepEqual(a.eyes,b.eyes);
  assert.deepEqual(a.movers,b.movers);
  assert.deepEqual(a.landmarks,b.landmarks);
  assert(!a.errors.length&&!b.errors.length,'See */check.json');
  process.exit(0);
}
assert(['before','after'].includes(state));
const {root,base}=paths[state];
process.env.ROOT=root;
const spec=read(join(root,'src/chunk/exchange.json'));
const {load}=await import(join(src,'chunk/audit/load.mjs'));
const {truth}=await import(join(src,'chunk/audit/truth.mjs'));
const {profile}=await import(join(src,'chunk/audit/view-cost.mjs'));
const {roundTrip}=await import(join(src,'chunk/audit/civic-routes.mjs'));
const scene=await load('wall',8),{world:w,W,B,MESH}=scene;
const V=truth(scene),move=scene.cameraCollision(W);
const {hypot,abs,max,min,PI}=Math,[X,Y,Z]=spec.frame.originXYZ;
const at=(u,v)=>[u+X,v+Z],local=(x,z)=>[x-X,z-Z],coord=([u,v,h])=>[u+X,h+Y,v+Z];
const side={at,local,y:Y};
const errors=[],check=(test,detail)=>{if(!test&&errors.length<30)errors.push(detail)};
const eyeShift={},landmarks={};
assert(w.exchange);
const output={state,stats:w.exchange,errors,draws:w.draws.length,instances:w.copies,eyes:spec.views,eyeShift,landmarks,
  movers:Object.groupBy(w.traffic.movers,v=>v.mesh)};
for(const [k,v] of Object.entries(output.movers))output.movers[k]=v.length;
assert(w.draws.every(d=>Number.isInteger(d.first)&&d.count>=0&&d.first+d.count<=w.copies));
assert(w.data.every(Number.isFinite));
for(const [k,s] of Object.entries(spec.views)){
  const p=[s.x,s.y,s.z],q=move(p,p);
  eyeShift[k]=hypot(...p.map((x,i)=>x-q[i]));
  check(eyeShift[k]<.025,['eye',k,eyeShift[k]]);
}
// Shoot straight at the known features, independent of the framing of
// the new cameras. Compare the original hit name and distance in both.
for(const [key,o,p] of [
  ['ring',[0,-1250,630],[0,-1250,390]],['wall',[0,-100,540],[0,-100,310]],
  ['dome',[-596,670,430],[-596,670,1]],['gate',[0,731,430],[0,731,1]]
]){
  const a=coord(o),h=V.ray(a,[0,-1,0],o[2]-p[2]);
  landmarks[key]=h&&[h.b.name,+h.t.toFixed(3)];
  check(!!h,['landmark',key]);
}
const project=profile({...scene,world:{...w,shots:spec.views,shotsExtra:{}}},'wall');
output.drawCost=project;
const sight={};output.sight=sight;
function see(key,name,target,u,v,k,n){
  const {x,y,z}=spec.views[key],p=[x,y,z];let visible=0;
  for(let i=0;i<k;i++)for(let j=0;j<n;j++){
    const end=target.map((a,l)=>a+u[l]*(i/(k-1)-.5)+v[l]*(j/(n-1)-.5));
    const d=coord(end).map((a,l)=>a-p[l]),L=hypot(...d);
    if(!V.ray(p,d.map(a=>a/L),L-.06))visible++;
  }
  sight[name]=[visible,k*n];
}
see('exchangePlatform','square',[138,-1106,.22],[28,0,0],[0,36,0],17,19);
see('exchangeGround','canopy',[137,-1128.8,5.12],[0,3.8,0],[0,0,.55],14,5);
see('exchangeWest','beam',[-92.3,-1106,17.45],[0,19,0],[0,0,2],24,8);
see('exchangeRoad','scale',[108,-951,6],[19.5,0,0],[0,0,.84],20,4);
see('exchangeLink','winch',[-79,-1113.5,19.6],[0,2.8,0],[0,0,2],9,9);
if(state==='after'){
  const {contacts}=await import('./station-contact.mjs');
  output.contacts=await contacts(scene,spec,src);
  for(const row of output.contacts.hard)check(false,['oldContact',row.group,row.mesh,row.at]);
  output.trips={};
  for(const [key,{p,y}] of Object.entries(spec.paths)){
    try{output.trips[key]=roundTrip(scene,side,p,Y+y)}
    catch(e){output.trips[key]={failure:e.message};check(false,['Prowl',key,e.message])}
  }
  const {bridge}=read(join(src,'research/wall-exchange.json'));
  const tests=output.clearance={bridge:0,under:0,stairs:0,worst:0};
  function test(u,v,h,ceiling,key){
    const start=coord([u,v,h+.4]),target=Y+h;
    const t=V.ray(start,[0,-1,0],.8);
    const floor=W.floor(start[0],start[2],target+.06,.1);
    const delta=max(abs((t?.t??12)-.4),abs(floor-target));
    tests.worst=max(delta,tests.worst);
    check(delta<.002,[key,u,v,h,delta,t?.b?.name]);
    const blocked=V.ray(coord([u,v,h+.08]),[0,1,0],ceiling-.08);
    check(!blocked,['clearance',key,u,v,h,blocked?.b?.name]);tests[key]++;
  }
  for(const [x,v,y] of bridge.points)for(const s of [-3.8,0,3.8])test(x,v+s,y,3.35,'bridge');
  for(const x of [-27.9,-26,-24.1,21.1,26,30.9])for(let j=0;j<21;j++)test(x,bridge.v-5+j*.5,.14,4,'under');
  for(const {dir,hi,x} of spec.steps)for(let i=0;i<70;i++)for(const a of [-1.73,0,1.73])
    test(x+a,hi+dir*(.32*(i+.5)+(i>=35?4:0)),10.5-i*.148,2.4,'stairs');
  // Test the full proposed traffic lane across each straight flight.
  tests.climb=0;
  for(const [u,v,h] of spec.ramp){
    if(u<96||u>296||![-625.6,-600.6,-575.6,-550.6].includes(v))continue;
    for(const sign of [-1,1])for(const lateral of [-3.65,0,3.65])test(sign*u,v+lateral,h,4.7,'climb');
  }
  tests.bays=0;
  for(let j=0;j<6;j++)for(const q of [-5,0,5])test(112+j*21+q,-608.4,.10,5.9,'bays');
  for(const x of [167,187])for(const q of [-4,0,4])test(x+q,-633.4,.10,4.2,'bays');
  const {vehicles}=await import('./station-drive.mjs');
  const {dropSpot}=await import(join(src,'src/drop.js'));
  const cam=w.shots.exchangeStart,eye=[cam.x,cam.y,cam.z];
  const slot=Object.keys(w.shots).indexOf('exchangeStart');
  const start=dropSpot({W,land:W.ground,cam,eye});
  output.home={slot,start,floor:W.floor(cam.x,cam.z,cam.y)};
  check(slot>=0&&start.p.every((v,i)=>abs(eye[i]-v)<.001)&&abs(output.home.floor-10.14)<.001,['spawn',output.home]);
  output.fromStation=await vehicles(scene,V,src,true);
  for(const [key,r] of Object.entries(output.fromStation))check(r.ok,['station motion',key,r]);
  output.vehicles=await vehicles(scene,V,src);
  for(const [key,r] of Object.entries(output.vehicles))check(r.ok,['motion',key,r]);
}
writeFileSync(join(base,'check.json'),JSON.stringify(output,null,2)+'\n');
console.log(state,output.stats,output.sight,output.landmarks,'errors',errors.slice(0,9));
if(output.trips)console.log('trips',Object.keys(output.trips).length,'clearance',output.clearance);
process.exitCode=errors.length?1:0;
