// Private T-080 CPU comparison. It never reads or builds a page.
import {mkdirSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {snapshot} from './junction-block-base.mjs';
import {fittings} from './linen-finish-clear.mjs';
import {drive} from './linen-entry-drive.mjs';
import {truth} from './truth.mjs';
import {src,hold,read,json,save,digest,ids} from './idle-city-base.mjs';
import {linenSource,linenClose,refineLinen} from './ward-linen-apply.mjs';
const dir='/tmp/astra-b26/linen',stock=join(linenSource,'..'),union='/tmp/astra-b25/union/capital';
const hash=v=>createHash('sha256').update(ArrayBuffer.isView(v)?v:JSON.stringify(v)).digest('hex');
const {abs,cos,sin,tan,hypot,min,max,PI,atan2}=Math,rad=PI/180;
const close=v=>+v.toFixed(5);
hold();
if(!process.argv.includes('--world')){
 mkdirSync(dir,{recursive:true});
 const path=mkdtempSync(dir+'/comparison-'),pair={};
 for(const side of ['before','after']){
  hold();
  const root=snapshot(join(path,side),linenSource);
  const change=refineLinen(root,{eyesOnly:side==='before'});
  execFileSync(process.execPath,[process.argv[1],'--world'],{stdio:'inherit',env:{...process.env,
    ROOT:root,LINEN_TEST:'bench+rail+sign',TMPDIR:path,GOMAXPROCS:'2'}});
  pair[side]={change,...json(join(root,'../study.json'))};
 }
 const {before:a,after:b}=pair;
 assert.deepEqual(a.invariants,b.invariants);
 assert(a.eyes.lnLobby.roof>0&&b.eyes.lnLobby.roof===0&&b.eyes.lnSoffit.roof===0);
 assert.equal(a.eyes.lnLobby.battens,b.eyes.lnLobby.battens);
 assert(b.eyes.lnLobby.soffit>0);
 assert(b.eyes.lnBath.mirror>0&&b.eyes.lnGuest.quilt>0&&b.eyes.lnFront.paint>0);
 assert(b.eyes.lnSilver.mirror>0&&b.eyes.lnHem.quilt>0&&b.eyes.lnPaint.paint>0&&b.eyes.lnSoffit.soffit>0);
 assert(b.stripe.rangeMm<4&&a.stripe.rangeMm>85);
 for(const [k,delta] of [['copies',1],['draws',1],['triangles',28],['patched',6]])assert.equal(b[k],a[k]+delta,k);
 save(dir+'/checks.json',{path,...pair});
 console.log('PASS',path);
}else await check(process.env.ROOT);

async function check(root){
 assert(root.startsWith(dir+'/comparison-'));
 await import('./passage-dom.mjs');
 const {load}=await import('./load.mjs'),L=await load('city',8),{world:w,W,MESH}=L;
 hold();
 const h=w.linenFinish,D=w.data,f=w.linenEntry,changed=!!h.streetPaint,views=w.shotsExtra;
 const packed=i=>Array.from(D.slice(i*12,i*12+12));
 const byId=Object.keys(h.changed).map(Number).sort((a,b)=>a-b);
 const stable=new Float32Array(D.subarray(0,h.start*12)),added=h.added.filter(it=>!['mirror','upper stair limewash'].includes(it.name));
 if(changed)for(const i of h.streetPaint){
  const row=h.changed[i].slice();assert.equal(row[7],0);row[7]=8201;assert.deepEqual(packed(i),row);
  stable.set(h.changed[i],i*12);
 }
 if(changed)for(const t of w.linenHome.added.filter(t=>t.name==='top suspension')){
  const row=h.changed[t.id].slice();assert(abs(row[1]+row[5]-f.y-f.H-3.5)<.00001);
  row[5]=Math.fround(3.444-t.y);assert.deepEqual(packed(t.id),row);
  assert(abs(row[1]+row[5]-f.y-f.H-3.444)<.00001);
  stable.set(h.changed[t.id],t.id*12);
 }
 assert.equal(w.retail.length,1288);
 const fixed=w.draws.filter(d=>d.first<h.start),fleet=fixed.filter(d=>d.mesh.startsWith('drone-'));
 const groups=Object.fromEntries(ids.map(id=>[id,fleet.filter(d=>d.mesh.startsWith('drone-'+id+'-')).length]));
 assert(Object.values(groups).every(n=>n>0),JSON.stringify(groups));
 const support=fittings(L);
 assert.deepEqual(support.hits,[]);assert.deepEqual(support.missing,[]);
 const key='src/fleet.js',code=digest(join(root,key));
 for(const dir of [linenSource,src,union])assert.equal(code,digest(join(dir,key)));
 if(!changed){
  const calc=hash({changed:byId.map(i=>[i-h.start,h.changed[i],packed(i)]),
    added:h.added.map(({id,name,mesh})=>[name,mesh,id-h.start,packed(id)]),lamps:h.lamps,aims:h.aims,
    shots:['lnStreet',...h.shots.filter(id=>!linenClose.includes(id))].map(name=>[name,views[name]])});
  assert.equal(calc,json(stock+'/preview-dom.json').digest);
 }
 const eye=L.cameraCollision(W),poses=Object.entries(views).filter(([k])=>/^(ln|tl)/.test(k));
 const checkEyes=[...w.linenHome.shots,...w.linenRooms.shots,...w.linenNight.shots,...h.shots,...Object.keys(views).filter(t=>/^(tlSeat|tlStand|lnSeat|lnStand|lnRear|lnFrame)-/.test(t))];
 for(const key of checkEyes){
  const {x,y,z}=views[key],q=[x,y,z],p=eye(q,q);
  assert(hypot(...p.map((v,k)=>v-q[k]))<.0001,'shift at '+key+' '+q+' to '+p);
 }
 const nameSet=new Set(h.added.map(q=>q.mesh));
 const draws=w.draws.filter(d=>d.first>=h.start&&nameSet.has(d.mesh));
 const desk=w.threadLane.street;
 const invariants={prefix:hash(stable),added:hash(added.map(o=>[o.mesh,o.name,packed(o.id)])),
   fixedLights:hash(w.lights),dusk:hash(desk.practicals),lampRecords:hash([h.lamps,h.aims]),
   poses:hash(poses),poseCount:poses.length,eyesChecked:checkEyes.length,
   fleet:hash(fleet.map(d=>[d,Array.from(D.slice(d.first*12,(d.first+d.count)*12))])),
   fleetSource:code,groups,retail:hash(w.retail),
   visits:hash(w.interiors.map(f=>[f.property?.id,f.x,f.y,f.z,f.a,f.keys,f.pickup,f.intake,f.cleanup,f.marks]))};
 const records={root,changed,copies:w.copies,draws:draws.length,triangles:draws.reduce((s,d)=>s+d.count*MESH[d.mesh].count/3,0),patched:byId.length,invariants,support};
 // Identify a complete piping boundary in the actual uploaded vertices.
 const mesh=L.MESH.lnPiping,band=[];
 for(let j=mesh.first;j<mesh.first+mesh.count;j++){
  const k=L.INDEX[j]*6,x=L.VERT[k],v=L.VERT[k+2];
  if(abs(x)>.436||v<-.09||v>.1)continue;
  band.push([Math.round(x*32/.87),v]);
 }
 const pts=new Map();for(const [x,v] of band)pts.set(x,min(v,pts.get(x)??Infinity));
 assert.equal(pts.size,33);
 records.stripe={stations:pts.size,rangeMm:close((max(...pts.values())-min(...pts.values()))*1537)};
 hold();
 records.eyes=rayStudy(L);
 console.log(root,records.eyes,records.stripe);
 if(changed){
  records.trips=[];
  for(const kind of ['drive','visits']){
   hold();
   const old=json(stock+'/'+kind+'.json'),trip=drive(L,120,kind==='drive'?null:walk(old.visits));
   assert(trip.ok,JSON.stringify(trip.failure));
   assert.equal(hash(trip.track),hash(old.track));assert.deepEqual(trip.park,old.park);assert.deepEqual(trip.back,old.back);
   assert.equal(trip.ascending.length,14);assert.equal(trip.descending.length,14);
   assert.deepEqual(trip.visits,old.visits);
   const {ticks,metres,park,back,corrected,residual}=trip;
   records.trips.push({kind,ticks,metres,park:park.error,yaw:park.heading,back:back.error,corrected,residual,track:hash(trip.track)});
  }
 }
 save(join(root,'../study.json'),records);
}

// Replay the existing 24 stops with the same low gait and steering as T-075.
function walk(stops){
 return ({f,p,hz,local,speed,act,record,deg})=>stops.map(({name,U,V})=>{
  const [X,Z]=f.at(U,V);
  for(let i=0;i<hz*10;i++){
   const d=hypot(p.p[0]-X,p.p[2]-Z),look=atan2(p.p[0]-X,p.p[2]-Z);
   if(d<.016&&speed()<.001){
    const [u,v]=local();return {name,U,V,error:hypot(U-u,V-v),...record()};
   }
   act(look,d<.016?0:abs(deg(look-p.yaw))>18?.078:min(.56,max(.078,d*1.6)));
  }
  throw Error('Missed '+name);
 });
}

function rayStudy(L){
 const w=L.world,h=w.linenFinish,s=w.linenTrial.found,f=w.linenEntry,D=w.data;
 const G=truth(L,[6,8,10,15],true),res={};
 const key=(x,y,z,m)=>[x,y,z,m].map(close).join(','),table=new Map();
 const enter=(i,name)=>table.set(key(D[12*i],D[12*i+1],D[12*i+2],D[12*i+7]),name);
 enter(s.roof,'roof');
 for(const q of h.added){
  if(q.name==='upper stair limewash')enter(q.id,'soffit');
  if(q.name==='mirror')enter(q.id,'mirror');
  if(q.name.startsWith('hand dyed '))enter(q.id,'quilt');
 }
 for(const i of h.streetPaint??[27452,5800])enter(i,'paint');
 const C=160,R=90;
 for(const k of ['lnBath','lnGuest','lnLobby','lnFront','lnMain','lnSecond','lnSilver','lnHem','lnSoffit','lnPaint']){
  hold();
  const p=w.shotsExtra[k+'-day'],o=[p.x,p.y,p.z],a=p.yaw*rad,b=p.pitch*rad,F=tan(p.fov*rad/2);
  const hits=res[k]={mirror:0,quilt:0,soffit:0,roof:0,battens:0,paint:0},lamp=h.lamps.find(q=>q.name==='landing return 14').data;
  const bounce=[];
  for(let j=0;j<R;j++)for(let i=0;i<C;i++){
   const u=(2*i-C+1)*F/R,v=(R-1-2*j)*F/R,g=cos(b)+sin(b)*v;
   const dir=[-sin(a)*g+cos(a)*u,cos(b)*v-sin(b),-cos(a)*g-sin(a)*u];
   const q=G.ray(o,dir.map(t=>t/hypot(...dir)),20);
   if(!q)continue;
   const {px,py,pz,mat}=q.b,tag=table.get(key(px,py,pz,mat));
   // At the opposite wall, a sliver of roof between vertical battens
   // stays exposed. Keep counting it separately, including in the control.
   if(tag==='roof'&&f.local(q.p[0],q.p[2])[1]>14.712)hits.battens++;
   else if(tag)hits[tag]++;
   if(tag==='soffit'&&k==='lnLobby'){
    const [x,y,z,r,k,,,soft,,,,cut]=lamp,d=hypot(...q.p.map((v,j)=>v-lamp[j])),dot=(q.p[1]-y)/d;
    const t=max(0,min(1,(dot-cut)/.35));
    bounce.push(k*t*t*(3-2*t)*dot*max(0,1-d*d/(r*r))**2/(d*d+soft));
   }
  }
  if(bounce.length)hits.ceilingReturn={min:close(min(...bounce)),max:close(max(...bounce))};
 }
 return res;
}
