// Matched controls, drives, geometry, lighting and startup gate for T-075.
import {truth} from './truth.mjs';
import {drive} from './linen-entry-drive.mjs';
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync,cpSync,symlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir='/tmp/astra-b24/linen-finish-launch',base='/tmp/astra-b23/linen-home',cap=dir+'/capital',source=fileURLToPath(new URL('../../',import.meta.url));
const read=file=>readFileSync(file,'utf8'),json=f=>JSON.parse(read(f)),hash=v=>createHash('sha256').update(v).digest('hex'),digest=f=>hash(readFileSync(f));
const hold=()=>assert(!readdirSync(source+'../Plan/collab').some(s=>/^B\d+\.(ready|reviewing)$/.test(s)),'Pause during live timings');
const save=(name,data)=>{
 const path=dir+'/'+name+'.json',out=JSON.stringify(data,null,2)+'\n';
 if(existsSync(dir+'/pages/city.html'))assert.equal(hash(out),digest(path),name+' changed after freeze');
 else writeFileSync(path,out);
};
const raw='c5d649dc9c31b56f0fb90df8f077de560a12b8ba777e6ce775822e516b876e25';
hold();assert.equal(digest(base+'/pages/city.html'),raw);mkdirSync(dir,{recursive:true});
process.env.LINEN_TEST='bench+rail+sign';process.env.TMPDIR=dir;
const {abs,sin,cos,atan2,PI,tan,hypot,min,max}=Math,rad=PI/180,round=v=>+v.toFixed(5);

process.env.ROOT=cap;
const {load}=await import('./load.mjs'),L=await load('city',8);
hold();
const {world:w,W}=L,h=w.linenFinish,f=w.linenEntry,n=w.linenNight,r=w.linenRooms;
const views=w.shotsExtra,mutable=w.data.slice(0,h.start*12);
for(const [key,state] of Object.entries(h.changed))mutable.set(state,12*key);
assert.equal(hash(mutable),json(base+'/checks.json').scene);
const expected=json('/tmp/astra-b22/linen-rooms/preflight.json');
assert.equal(hash(JSON.stringify(w.retail)),expected.retail);
assert.equal(hash(JSON.stringify(w.interiors.map(f=>[f.property?.id,f.x,f.y,f.z,f.a,f.keys,f.pickup,f.intake,f.cleanup,f.marks]))),expected.visits);
const eye=L.cameraCollision(W);
const positions={};
for(const k of [...w.linenHome.shots,...r.shots,...n.shots,...h.shots,...Object.keys(views).filter(t=>/^(tlSeat|tlStand|lnSeat|lnStand|lnRear|lnFrame)-/.test(t))]){
 const v=views[k],o=[v.x,v.y,v.z],p=eye(o,o),shift=hypot(...o.map((u,i)=>u-p[i]));
 positions[k]={pose:v,shift};
 if(shift>.0001)console.log('Shift',k,shift,f.local(p[0],p[2]),p[1]-34.68);
}
console.log('copies',w.copies,'added',h.added.length,'lamps',h.lamps.length,'changed',Object.keys(h.changed).length);
// The same street route, with an optional visit after the parking stop.
// Only the ordinary low gait, forward input and look direction.
export function outing({r,f,p,hz,local,speed,act,record,deg,P}){
 const {sin,cos,min,max,PI,atan2,hypot,ceil,abs}=Math;
 const stops=[
  ['aisle',8.03,12.24],['kitchen',8.03,10.35],['desk',7.80,8.04],
  ['bath',5.292,8.056],['living',7.669,8.04],
  ['sofa',7.56,6.253],['hall',6.104,5.38],['second door',6.104,3.215],
  ['second',6.619,2.19],['second return',6.106,3.762],['crossing',6.103,5.37],
  ['guest door',4.712,5.716],['third',2.732,5.728],['main door',4.624,5.516],['main threshold',4.614,3.258],
  ['main',4.037,2.194],['main return',4.614,3.747],['turn',4.92,5.309],
  ['hall back',6.116,5.448],['living back',7.52,6.223],['study',7.949,7.79],
  ['kitchen return',8.028,10.794],['entrance',8.028,12.232],['dock',8.52,13.60]
 ];
 const visits=[];
 for(const [name,U,V] of stops){
  const [X,Z]=f.at(U,V);
  let arrived=false,mark=r.corrected;
  for(let i=0;i<hz*10;i++){
   const d=hypot(p.p[0]-X,p.p[2]-Z),look=atan2(p.p[0]-X,p.p[2]-Z);
   if(d<.016&&speed()<.001){arrived=true;break}
   const turn=abs(deg(look-p.yaw))>18;
   act(look,d<.016?0:turn?.078:min(.56,max(.078,d*1.6)));
   if(r.corrected===mark+1){console.log('contact',name,record());mark=-1}
  }
  if(!arrived)throw Error('Cannot reach '+name);
  const [u,v]=local();
  visits.push({name,U,V,error:hypot(U-u,V-v),...record()});
 }
 return visits;
}
import {fittings} from './linen-finish-clear.mjs';
const support=fittings(L);
console.log('Shapes',JSON.stringify(support));
const visit=drive(L,120,outing);
console.log('Visits',visit.ok,visit.ticks,visit.metres,visit.corrected,visit.residual,visit.failure,visit.park?.error,visit.back?.error);

hold();
const direct=drive(L,120);
console.log('Direct',direct.ok,direct.ticks,direct.park,direct.back);
assert(visit.ok&&direct.ok);
for(const [name,run] of [['drive',direct],['visits',visit]]){
 const old=json(base+'/'+name+'.json');
 assert.equal(run.corrected,0);assert.equal(run.residual,0);
 assert.equal(run.ticks,old.ticks);
 assert.equal(run.park.heading,old.park.heading);assert.equal(run.park.error,old.park.error);
 assert.equal(run.back.error,old.back.error);
 assert.deepEqual(run.track.map(o=>o.at),old.track.map(o=>o.at));
 save(name,run);
}
assert(visit.visits.length===24&&visit.visits.every(t=>t.error<.016));
assert.equal(support.hits.length,0);assert.equal(support.missing.length,0);
assert(Object.values(positions).every(q=>q.shift<.001));
hold();
const ref=json(base+'/checks.json');
const asKey=(x,y,z)=>[x,y,z].map(round).join(':');
function lighting(L){
 const w=L.world,n=w.linenNight,dusk=w.threadLane.street.dusk,buffer=w.lights.slice();
 assert.equal(dusk.count,n.oldLampCount+n.lamps.length+w.linenRooms.lamps.length);
 assert(dusk.base+48*dusk.count<=buffer.byteLength);
 const frame=(sky,eye)=>{
  const writes=[];
  w.air({sky});
  w.lamps(eye,(offset,data)=>{
   assert(offset%4===0&&offset>=0&&offset+data.byteLength<=buffer.byteLength,'lamp write out of range');
   buffer.set(data,offset/4);writes.push([offset,data.length]);
  });
  const level=Math.max(0,Math.min(1,(1.75-sky)/1.2)),expected=w.threadLane.street.practicals;
  let energy=0;
  for(let i=0;i<expected.length;i++){
   const rgb=i%12>=4&&i%12<=6;
   const a=buffer[dusk.base/4+i],b=Math.fround(expected[i]*(rgb?level:1));
   assert(a===b,'Dusk row '+i+' has '+a+' expected '+b);
   if(rgb&&i>=n.oldLampCount*12)energy+=a;
  }
  return {sky,writes,power:round(energy)};
 };
 const ln=views['lnSeat-day'],tl=views['tlStand-day'];
 const sample=(sky,p)=>frame(sky,[p.x,p.y,p.z]);
 return [sample(1.9,ln),sample(.4,ln),sample(.4,tl),sample(1.9,ln),sample(.55,ln)];
}
function routeProof(L){
 const {W,world:w}=L,n=w.linenNight,answers=[];
 for(const path of n.routes){
  const {label,points}=path;
  let low=Infinity,high=-Infinity,samples=0;
  const hits=[];
  for(let j=1;j<points.length;j++){
   const a=points[j-1],b=points[j],dx=b[0]-a[0],dz=b[2]-a[2];
   const m=Math.ceil(hypot(dx,dz)/.05);
   for(let i=0;i<=m;i++){
    const f=m?i/m:0;
    for(let k=0;k<=12;k++){
     const u=k?.32*cos(k*PI/6):0,v=k?.32*sin(k*PI/6):0;
     const x=a[0]+f*dx+u,y=a[1]+(b[1]-a[1])*f,z=a[2]+f*dz+v;
     const floor=W.floor(x,z,y,.11);
     if((abs(y-floor)>.015||W.solid(x,z,y+.035,y+1.86))&&hits.length<4)hits.push({j,f,k,x,y,z,floor});
     low=min(low,floor);high=max(high,floor);samples++;
    }
   }
  }
  console.log(label,'route',samples,low,high,hits);assert.equal(hits.length,0);
  answers.push({label,samples,low,high,points});
 }
 return answers;
}
function witness(L){
 const geo=truth(L,[6,8,10,15],true),w=L.world,D=w.data,n=w.linenNight;
 const map=new Map(),shots={};
 // The far clip stops before the rest of the city. Catalogue every new
 // instance and all affected originals by world pivot and material.
 for(const {mesh,first,count} of w.draws)for(let i=first;i<first+count;i++){
  const k=i*12;
  if(abs(D[k]-280)>160||abs(D[k+2]-6890)>160)continue;
  map.set(mesh+':'+asKey(D[k],D[k+1],D[k+2])+':'+D[k+7],i);
 }
 for(const name of ['lnSeat-day','lnStand-day']){
  hold();
  const p=views[name],o=[p.x,p.y,p.z],a=p.yaw*rad,b=p.pitch*rad,f=tan(p.fov*rad/2),found={},ids=new Map();
  let open=0,sky=0,skyline=0,horizon=0;
  function sample(u,v,level){
   const g=cos(b)+sin(b)*v,ray=[-sin(a)*g+cos(a)*u,cos(b)*v-sin(b),-cos(a)*g-sin(a)*u];
   const d=ray.map(t=>t/hypot(...ray)),q=geo.ray(o,d,145);
   if(level){if(!q||q.t>3.5)horizon++;return;}
   if(!q){sky++;open++;return;}
   if(q.t<3.5)return;
   open++;
   const hit=q.b,id=map.get(hit.name+':'+asKey(hit.px,hit.py,hit.pz)+':'+hit.mat);
   const label=id>=w.linenRooms.start+w.linenRooms.added.length/12&&id<w.linenRooms.start+w.linenRooms.added.length/12+w.linenRooms.faces.length?'letter':n.tags[id];
   if(!label)return;
   ids.set(id,(ids.get(id)??0)+1);found[label]=(found[label]??0)+1;
   if(d[1]>0)skyline++;
  }
  for(let j=0;j<90;j++)for(let i=0;i<160;i++)sample((2*i-159)*f/90,(89-2*j)*f/90,false);
  for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++){
   const slope=tan(j*rad)/cos(i*rad),sy=(sin(b)+slope*cos(b))/(cos(b)-slope*sin(b));
   sample(tan(i*rad)*(cos(b)+sin(b)*sy),sy,true);
  }
  console.log(name,{open,sky,horizon,skyline});
  assert(open>=(name.includes('Seat')?8776:9698));
  assert(horizon>=494);
  shots[name]={open,sky,horizon,found,skyline,visible:ids.size};
 }
 return shots;
}

const witnesses=witness(L);
for(const [k,q] of Object.entries(witnesses)){
 const old=ref.witnesses[k];
 for(const name of ['open','sky','horizon','skyline'])assert.equal(q[name],old[name],k+' '+name);
 assert.equal(q.found.letter,old.found.letter);
}
const staff=routeProof(L),lights=lighting(L);
assert.deepEqual(staff,ref.staff);
const constants=h.lamps.filter(o=>o.mode==='day'),adjusted=h.lamps.filter(o=>o.mode!=='day');
for(const [j,rec] of constants.entries())assert.deepEqual(w.lights.slice(h.lightBase+12*j,h.lightBase+12*(j+1)),new Float32Array(rec.data));
assert.deepEqual(adjusted.map(k=>k.mode).sort(),[0,1,2,3,4]);
const scene=hash(w.data),before=json(dir+'/materials.json'),after=json(dir+'/after-materials.json');
assert.equal(after.scene,scene);
assert.equal(before.scene,ref.scene);
for(const name of [...h.shots.filter(k=>k.endsWith('-day')),'lnStair-day','lnLobby-night','lnHatch-day','lnSeat-day','lnStand-day','lnKitchen-day','lnEntry-day'])assert.deepEqual(after.summary[name].bad,{});
const matt=[...twinIndices()];
function* twinIndices(){
 const tt=w.linenTrial;
 for(const [i,key] of tt.rows.entries())if(['sill backing','head backing','head','pier','below','end'].includes(key[0])&&key[1]>10)yield tt.start+i;
}
const colors=matt.map(i=>w.data.slice(i*12+7,i*12+12));
assert(colors.length>=6);
for(const q of colors)assert.deepEqual(q,colors[0]);
const changed=Object.keys(h.changed).map(Number),primitiveCount=h.added.reduce((sum,r)=>sum+L.MESH[r.mesh].count/3,0),draws=w.draws.filter(t=>t.first>=h.start);
const sources=['/src/chunk/interiors.js',...['model','approach','rooms','life'].map(k=>'/src/chunk/linen-finish-'+k+'.js')].map(p=>[p,digest(cap+p)]);
const bounds={first:h.start,copies:w.copies,extra:h.added.length,primitiveCount,draws:draws.length,changed:changed.length,aliases:Object.keys(w.linenHome.aliases).length};
console.log(bounds,'lights',constants.length,adjusted.length,'eyes',Object.keys(positions).length);

// Preserve every inherited Linen and Thread Lane bookmark and day/night aliases.
for(const [k,p] of Object.entries(before.cameras))assert.deepEqual(after.cameras[k],p,k);
for(const key of h.shots)if(key.endsWith('-day')){
 const night=key.replace('-day','-night');
 assert.deepEqual(views[night],{...views[key],mood:'night'});
}
for(const [id,old] of Object.entries(w.linenHome.aliases)){
 assert.equal(w.linenHome.changed[id][7],old);
 assert.equal(w.data[id*12+7],8397+(old&16));
}
assert.equal(Object.keys(w.linenHome.aliases).length,203);
const railNear=[],railGeometry=w.linenHome.added.filter(t=>t.mesh==='lnRake').map(({id})=>{
 const k=id*12,B=w.data,vertices=[];
 const [u,v]=f.local(B[k],B[k+2]),a=B[k+3]-f.a;
 const mesh=L.MESH.lnRake;
 for(let j=mesh.first;j<mesh.first+mesh.count;j++){
  const n=6*L.INDEX[j],X=L.VERT[n]*B[k+4],Z=L.VERT[n+2]*B[k+6];
  vertices.push(u+cos(a)*X+sin(a)*Z);
 }
 // Nominal reference is the continuous central spine. Track projected
 // clearance in the actual Float32 rail including the end vertices.
 const lo=min(...vertices),hi=max(...vertices),width=u<2.05?1.89-hi:lo-2.21;
 assert(width>1.602);
 return {id,lo,hi,width};
});
assert.equal(railGeometry.length,14);
function sample(u,v,y,H,tolerance,flight=0){
 const [x,z]=f.at(u,v),level=W.floor(x,z,y+.03,.02);
 assert(abs(level-y)<tolerance,'Floor '+[u,v,y,level]);
 if(W.solid(x,z,level+.025,level+H)){
  // reach.js adds a 200 mm radius for triangle skins, but zero for boxes.
  // Keep the original station, report every inflated contact, and establish
  // that only the continuous rail is within 200 mm. A 100 mm survey margin
  // from this line to the outer edge of a 1.6 m stair is intentional.
  const {kind,skin,C,X0,Z0,NX,from,list,wide}=W.raw,j=Math.floor((z-Z0)/C)*NX+Math.floor((x-X0)/C);
  const candidates=[...Array.from(list.subarray(from[j],from[j+1])),...wide(x,z)].filter(q=>q>=0&&kind[q]>7);
  const ids=[...new Set(candidates)].filter(i=>L.skin.within(skin(i),x,z,.2,level+.025,level+H));
  const records=ids.map(i=>w.linenHome.added[i-w.linenHome.start]);
  assert(flight>0&&ids.length===1&&records.every(t=>t?.mesh==='lnRake'),'Non-rail obstruction '+[u,v,y,flight,...ids]);
  assert(!L.skin.within(skin(ids[0]),x,z,.1,level+.025,level+H),'Rail obstructs width');
  const {lo,hi}=railGeometry.find(o=>o.id===ids[0]);
  const dx=max(lo-u,u-hi);
  assert(dx>.102&&dx<.20);
  railNear.push({flight,id:ids[0],u,v,dx});
 }
}
let stair=0,bay=0,doors=0,turn=0;
for(const g of f.flights)for(let j=0;j<11;j++)for(let k=-7;k<=7;k++){
 sample(g.u+k*.1,g.from+(g.to-g.from)*(j+.5)/11,g.upper-(10-j)*g.rise,2.1,.002,g.j);
 stair++;
}
for(let j=0;j<22;j++)for(let k=0;k<49;k++){sample(7.32+.05*k,13.075+.05*j,f.y+f.H,1.55,.015);bay++}
for(const [i,[a,b,x,Y]] of expected.gatesOpened.entries())for(let j=0;j<=55;j++){
 const u=a+.005+(b-a-.01)*j/55;
 sample(i===0?u:x,i===0?x:u,Y,2.42,.002);doors++;
}
// 1.02 m sweep and 50 mm parking tolerance at the centre of the dock.
for(let j=0;j<=24;j++)for(let i=0;i<360;i++){
 const u=8.52+1.07*j*cos(i*rad)/24,v=13.60+1.07*j*sin(i*rad)/24;
 sample(u,v,f.y+f.H,1.03,.024);turn++;
}
// Fragment direct-light term. Measure the installed practicals separately
// from the sky and the material response. No exposure or colour grading.
function directRed(u,y,v,dx,dy,dz,night){
 const [X,Z]=f.at(u,v),Y=f.y+f.H+y;
 const x=dx*cos(f.a)+dz*sin(f.a),z=dz*cos(f.a)-dx*sin(f.a);
 let red=0;
 for(const {mode,data} of h.lamps.concat(h.aims)){
  if(!night&&mode!=='day')continue;
  const [p,q,r,R,k,,,soft,i,j,t,cut]=data,d=hypot(p-X,q-Y,r-Z);
  if(d>=R)continue;
  const nn=max(0,(x*(p-X)+dy*(q-Y)+z*(r-Z))/d);
  const axis=(i*(X-p)+j*(Y-q)+t*(Z-r))/d;
  const a=max(0,min(1,(axis-cut)/(min(cut+.35,1)-cut)));
  red+=nn*k*a*a*(3-2*a)*(1-d*d/(R*R))**2/(d*d+soft);
 }
 return round(red);
}
const probes={main:[1.93,.626,1.631,0,1,0],second:[8.617,.623,1.372,0,1,0],guest:[1.428,.627,5.131,0,1,0],bath:[6.052,.827,9.491,0,1,0],washer:[4.639,.914,9.449,0,1,0],step:[1.077,-24.52,15.882,0,1,0],stair:[3.01,-3.5,13.24,0,1,0],landing:[1.73,0,13.6,0,1,0],
 lobby:[5.31,.009,13.53,0,1,0],cook:[6.946,.92,10.854,0,1,0],
 table:[9.191,.759,11.077,0,1,0],desk:[9.631,.727,7.513,0,1,0],sofa:[8.354,1.918,3.98,0,0,1]};
const lightSamples=Object.fromEntries(Object.entries(probes).map(([k,p])=>[k,[directRed(...p,false),directRed(...p,true)]]));
console.log({stair,bay,doors,turn,lightSamples,near:railNear.length});
for(const v of Object.values(lightSamples))assert(v[0]>.01&&v[1]>=v[0]);
// Sample the new doorways on their finished thresholds too.
const internal=[];
for(const [key,a,b,x,axis] of [['main',3.95,5.28,3.86,0],['second',5.5,6.7,3.86,0],['guest',5.13,6.31,3.96,1],['bath',7.31,8.51,6.58,1]]){
 for(let j=0;j<=60;j++){const t=a+.005+(b-a-.01)*j/60;sample(axis?x:t,axis?t:x,f.y+f.H,2.34,.012);}
 internal.push({name:key,width:round(b-a),samples:61});
}
for(const {id} of h.added)assert(!(w.data[12*id+7]&8192)||((w.data[12*id+7]&207)!==5),'agg '+id);
for(const {name,mode,data} of h.aims){
 const start=mode==='day'?w.linenHome.lightBase+12*h.aims.filter(k=>k.mode==='day').findIndex(k=>k.name===name):w.threadLane.street.practicals.length-12*(10-mode);
 const expected=mode==='day'?new Float32Array(data):data;
 assert.deepEqual((mode==='day'?w.lights:w.threadLane.street.practicals).slice(start,start+12),expected,name);
}
const result={internal,control:raw,scene,sources,ok:true,bounds,constant:constants.length,adjusted:adjusted.length,cameras:Object.keys(before.cameras).length,positions,witnesses,colors:matt,support,staff,lights,stair,bay,doors,turn,lightSamples,railNear,railGeometry,receipts:[digest(dir+'/drive.json'),digest(dir+'/visits.json')]};
if(existsSync(dir+'/pages/city.html')){
 const locked=json(dir+'/final.json');
 assert.equal(locked.page,digest(dir+'/pages/city.html'));
 assert.equal(locked.checks,digest(dir+'/checks.json'));
 assert.equal(locked.materials,digest(dir+'/after-materials.json'));
 assert.deepEqual(json(dir+'/checks.json'),JSON.parse(JSON.stringify(result)));
}
else save('checks',result);
