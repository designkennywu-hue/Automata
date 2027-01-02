// T-066. Stage only in a new private copy, preserve all approved B21 switches.
import {readFileSync,readdirSync,writeFileSync,existsSync,cpSync,mkdirSync,symlinkSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {drive} from './linen-entry-drive.mjs';
const source=fileURLToPath(new URL('../../',import.meta.url)),rooms=process.argv.includes('--rooms'),dir='/tmp/astra-b22/linen-'+(rooms?'rooms':'sealed'),parent='/tmp/astra-b21/linen',cap=dir+'/capital';
const args=new Set(process.argv.slice(2)),read=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),
 save=(f,v)=>writeFileSync(dir+'/'+f+'.json',JSON.stringify(v,null,2)+'\n'),hash=d=>createHash('sha256').update(d).digest('hex'),
 digest=f=>hash(readFileSync(f)),inside='/src/chunk/interiors.js',night='/src/chunk/linen-night.js',entry='/src/chunk/linen-entry.js';
const held=()=>assert(!readdirSync(source+'../Plan/collab').some(s=>/^B\d+\.(ready|reviewing)$/.test(s)),'Pause while live timings are running');
const locked=json(parent+'/final.json'),selected='bench+rail+sign',old=json(parent+'/qa-'+selected+'.json').compareTo;
const checkBase=()=>{
 held();
 assert.equal(locked.snapshot,'1940932265140fa216b5b67fc3c13bc9a5d8f9e116c3d8fcfa3a12daad65278b');
 assert.equal(digest(parent+'/pages/city.html'),locked.snapshot);
 assert.equal(digest(parent+'/capital'+night),locked.helper);
 assert.equal(digest(parent+'/qa-'+selected+'.json'),locked.reports[selected]);
};
checkBase();
const base=read(parent+'/capital'+inside),needle="  if(name==='city')linenNight(world);";
assert(base.split(needle).length===2);
const rootEntry="import {linenEntry} from './linen-entry.js';\n"+base.replace(needle,needle+"\n  if(name==='city')linenEntry(world);");
const injected=rooms?"import {linenRooms} from './linen-rooms.js';\n"+rootEntry.replace("  if(name==='city')linenEntry(world);","  if(name==='city')linenEntry(world);\n  if(name==='city')linenRooms(world);"):rootEntry;
const roomFile='/src/chunk/linen-rooms.js';
const roomModel=rooms?read(source+'chunk/audit/linen-entry-rooms.mjs').replaceAll('../../src/chunk/','./'):'';
const model=read(source+'chunk/audit/linen-entry-model.mjs').replaceAll('../../src/chunk/','./');
if(args.has('--stage')){
 assert(!existsSync(dir+'/drive.json'),'Preserve the first drive');
 if(!existsSync(cap)){
  mkdirSync(dir,{recursive:true});
  for(const p of ['capital','drone'])cpSync(parent+'/'+p,dir+'/'+p,{recursive:true,verbatimSymlinks:true});
  symlinkSync(source+'node_modules',dir+'/node_modules','dir');
  mkdirSync(dir+'/pages');
 }
 if(rooms)writeFileSync(cap+roomFile,roomModel);
 writeFileSync(cap+entry,model);writeFileSync(cap+inside,injected);
}
if(rooms)assert.equal(read(cap+roomFile),roomModel);
assert.equal(read(cap+inside),injected);assert.equal(read(cap+entry),model);
for(const file of [night,'/src/chunk/linen-trial.js','/src/reach.js','/src/ground.js'])assert.equal(digest(cap+file),digest(parent+'/capital'+file));
for(const s of ['prowl','solid','crawl','skin'])assert.equal(digest(dir+'/drone/src/'+s+'.js'),digest(parent+'/drone/src/'+s+'.js'));
process.env.LINEN_TEST=selected;process.env.ROOT=cap;process.env.TMPDIR=dir;
const {abs,min,max,hypot}=Math;
function preflight(L){
 const {world:w,W}=L,f=w.linenEntry,{at,y,H,q}=f;
 const ref=json('/tmp/astra-b20/linen/settings.json');
 assert.equal(f.start,old.copies);assert.equal(w.linenRooms?.start??w.copies,f.start+f.records.length);
 const cut=w.data.slice(0,f.start*12),row=ref.anchors.shell.data.slice();
 if(rooms)for(const [id,data] of Object.entries(w.linenRooms.changed))cut.set(data,12*id);
 row[5]=24.5;cut.set(row,q*12);
 assert.equal(hash(cut),old.digest,'B21 transformed unexpectedly');
 assert.equal(hash(JSON.stringify(w.retail)),old.retail);
 assert.equal(hash(JSON.stringify(w.interiors.map(f=>[f.property?.id,f.x,f.y,f.z,f.a,f.keys,f.pickup,f.intake,f.cleanup,f.marks]))),old.stops);
 assert.equal(hash(JSON.stringify(Object.fromEntries(Object.keys(ref.poses).map(k=>[k,w.shotsExtra[k]])))),old.poses);
 const move=L.cameraCollision(W);
 for(const name of ['lnSeat','lnStand','tlSeat','tlStand'])for(const time of ['day','night']){
  const p=w.shotsExtra[name+'-'+time],eye=[p.x,p.y,p.z];
  assert(hypot(...move(eye,eye).map((t,i)=>t-eye[i]))<.001,'Eye shifted at '+name);
 }
 if(rooms){
  const launch={};
  for(const k of w.linenRooms.shots){
   const p=w.shotsExtra[k],eye=[p.x,p.y,p.z],delta=hypot(...move(eye,eye).map((t,j)=>t-eye[j]));
   launch[k]=delta;
   if(delta>.001)console.log('Camera clearances',k,delta);
  }
  assert(max(...Object.values(launch))<.001);
 }
 const overlaps=[];
 const pieces=f.records.concat((w.linenRooms?.rows??[]).map(([k,u,U,v,V,a,b])=>[k,u,U,v,V,a+H,b+H]));
 for(const [i,a] of pieces.entries())for(const b of pieces.slice(i+1)){
  if(min(...[1,3,5].map(k=>min(a[k+1],b[k+1])-max(a[k],b[k])))>1e-7)overlaps.push([a[0],b[0]]);
 }
 assert.deepEqual(overlaps,[]);
 function sample(u,v,h,clear=1.55){
  const [x,z]=at(u,v),level=W.floor(x,z,h+.018,.025);
  assert(abs(h-level)<.002,'Floor '+[u,v,h,level]);
  assert(!W.solid(x,z,h+.025,h+clear),'Obstruction '+[u,v,h,clear]);
 }
 let stair=0,bay=0,gates=0;
 for(const g of f.flights){
  for(let j=0;j<11;j++)for(let k=-7;k<=7;k++){
   sample(g.u+k*.1,g.from+(g.to-g.from)*(j+.5)/11,g.upper-(10-j)*g.rise,2.1);stair++;
  }
 }
 for(let j=0;j<22;j++)for(let k=0;k<49;k++){sample(7.32+.05*k,13.075+.05*j,y+H);bay++}
 const gatesOpened=[[.31,1.72,14.918,y+.025],[12.76,14.44,4.0,y+H],[12.84,14.36,6.55,y+H]];
 for(const [i,[a,b,x,h]] of gatesOpened.entries())for(let j=0;j<=55;j++){
  const u=a+.005+(b-a-.01)*j/55;
  sample(i===0?u:x,i===0?x:u,h,2.42);gates++;
 }
 return {parent:locked.snapshot,model:digest(cap+entry),scene:hash(w.data),retail:old.retail,visits:old.stops,
 copies:w.copies,extra:f.records.length,stair,bay,gates,gatesOpened,joins:f.joins,risers:f.flights.length*11,flights:f.flights};
}
if(args.has('--preflight')||args.has('--drive')){
 held();
 const {load}=await import('./load.mjs'),L=await load('city',8);
 held();const result=preflight(L);console.log('PASS',result.copies,result.extra,result.stair,result.bay,result.gates);
 if(rooms)result.rooms={file:digest(cap+roomFile),windows:L.world.linenRooms.windows,lamps:L.world.linenRooms.lamps,finish:L.world.linenRooms.finish};
 if(args.has('--preflight')){
  assert(!existsSync(dir+'/drive.json'));save('preflight',result)
 }
 if(args.has('--drive')){
  assert.deepEqual(result,json(dir+'/preflight.json'));
  const run=drive(L,120);
  console.log({ok:run.ok,metres:run.metres,seconds:run.seconds,park:run.park,back:run.back,failure:run.failure,contacts:run.corrected,peak:run.residual});
  if(existsSync(dir+'/drive.json'))assert.deepEqual(JSON.parse(JSON.stringify(run)),json(dir+'/drive.json'));
  else save('drive',run);
  if(!run.ok)process.exitCode=1;
 }
}
if(args.has('--cpu')){
 held();const names=['lnEntry','lnKitchen','lnHall','lnSeat','lnStand','lnRear','lnStair','lnLobby','lnStairRow','lnBackRow','lnKontor'].map(k=>k+'-day');
 execFileSync(process.execPath,[source+'chunk/audit/geometry.mjs','city',dir+'/cpu','seed=8','size=960x540','range=320',...names],{cwd:cap,stdio:'inherit'});
}
if(args.has('--build')){
 held();assert.equal(digest(cap+entry),json(dir+'/preflight.json').model);
 assert(!existsSync(dir+'/pages/city.html'),'Keep the frozen page');
 execFileSync(process.execPath,['chunk/build.mjs','city',dir+'/pages'],{cwd:cap,stdio:'inherit'});
}
checkBase();
