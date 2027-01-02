// T-065. Independent, read-only local checks. Reads stage.json by default.
// node chunk/audit/city-join-theatre-check.mjs [path/to/stage.json]
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {testFile} from './city-join-theatre.mjs';
import {area,intersect,rect,edges,segment,dot,sub} from './campus-west-mesh.mjs';
import {placeBlock} from './campus-west-blocks.mjs';
import {json,frame,ready,repo} from './school-court-base.mjs';
import {truth} from './truth.mjs';
const file=process.argv[2]||testFile,mode=process.argv[3]||'theatre';
const {root,base,luna,folder}=Object.assign({},json(testFile),json(file)),old=mode==='luna',native=mode==='native';
const model=json(join(root,'src/chunk/theatre.json'));
const source=json(join(luna,'src/chunk/campus-mass.json'));
const campus=json(join(repo,'research/campus-density.json')).blocks.find(b=>b.id===7);
const {abs,min,max,sin,cos,hypot}=Math;
const routes={};placeBlock({solid(){}},campus,routes);
const pilot={at:(x,z)=>[x,z],local:(x,z)=>[x,z]};
const out={mode,folder},issues=[];
function control(key){
 ready();
 return JSON.parse(execFileSync(process.execPath,[process.argv[1],file,key],
    {env:{...process.env,GOMAXPROCS:'2'},encoding:'utf8',maxBuffer:4000000}));
}
ready();
const original=mode==='theatre'?control('luna'):null;
const prior=mode==='theatre'?control('native'):null;
process.env.ROOT=old?luna:native?base.root:root;
if(!old)await import('./passage-dom.mjs');
const {load}=await import('./load.mjs'),{roundTrip}=await import('./civic-routes.mjs');
const L=await load('city',8),{world:w,W}=L,D=w.data;
const row=i=>Array.from(D.subarray(12*i,12*i+12));
const first=w.theatre?.first??w.copies;
const mock={moveMany(at,a){if(!old)assert(at>=first&&at+a.length/12<=w.copies);D.set(a,at*12)}};
const shot=w.shotsExtra.stage07;
const near=(a,b,e=.001)=>abs(a-b)<e;
const T=truth(L,[],true);
if(!old){
 const slabs=[],structures=[],s=json(join(json(testFile).folder,'../site07.json')),live=new Map();
 const localSolids=new Set();
 const signature=(mesh,r)=>mesh+' '+r.slice(0,7).map(Math.fround).join(' ');
 for(const q of w.solids)if(abs(q[1]+697)<85&&abs(q[3]-5920)<60)
   localSolids.add(signature(q[0],q.slice(1,8)));
 out.cutSolids=model.cut.filter(t=>localSolids.has(signature(t.mesh,t.r))).length;
 for(const i of [22271,22272,22273,22274,22275,22959,34005,270415]){
   const mesh=i===270415?'cyl':'box',prior=[...s.rows,...s.outside].find(t=>t.i===i);
   assert(localSolids.has(signature(mesh,row(i))),'Missing utility solid '+i);
   assert.equal(localSolids.has(signature(mesh,prior.r)),native,'Old utility solid '+i);
 }
 for(const d of w.draws)if(!d.mover)for(let i=d.first;i<d.first+d.count;i++){
   const k=i*12,x=D[k],z=D[k+2];
   if(abs(x+697)<85&&abs(z-5920)<60)live.set(i,d.mesh);
   if(!['box','gable','frust'].includes(d.mesh))continue;
   const a=D[k+3],y=D[k+1],b=D[k+4],h=D[k+5],l=D[k+6];
   if(y+h<10.21||y>27.25||abs(x+697)>48+(b+l)/2||abs(z-5920)>26+(b+l)/2){
     if(abs(x+697)>85||abs(z-5920)>60)continue;
   }
   if(near(h,.09)&&b>5&&y>10&&y<10.21)slabs.push({x,y,z,a,b,h,l,i});
   if(h<.02||y+h<10.21||y>27.25)continue;
   const f=frame([x,z],a);
   structures.push({id:i,kind:d.mesh,p:rect(-b/2,b/2,-l/2,l/2).map(q=>f.at(...q)),lo:y,hi:y+h});
 }
 const shops=w.retail.filter(t=>t.x>=-756&&t.x<=-638&&t.z>=5883&&t.z<5956);
 assert.equal(shops.length,5);out.leases={};
 for(const r of shops){
   // The pre-arcade theatre control identifies shop 2028 by slab depth.
   // T-074 shortened the back, preserving the marker, angle and front.
   const revised=w.listen&&r.id==='bay--6520-59537';
   let depth=r.depth+.6;
   if(revised){
     const part=json(join(root,'src/chunk/listen.json')).edits.find(e=>e.i===33930);
     assert.equal(prior.leases[r.id].slab,part.i);
     assert(near(part.r[6],depth)&&near(part.r[4],r.width)&&near(part.next[6],3.917841));
     assert.deepEqual(row(part.i),part.next.map(Math.fround));
     depth=part.next[6];
   }
   const candidates=slabs.filter(t=>hypot(t.x-r.x,t.z-r.z)<10&&near(t.b,r.width)&&near(t.l,depth));
   assert.equal(candidates.length,1,r.id);
   const t=candidates[0],f=frame([r.x,r.z],t.a),[u,v]=f.local(t.x,t.z),edge=v-t.l*.5;
   assert(near(edge,0));
   // Replay the exact same approach. The updated back wall changes the
   // quantized front edge by 25 micrometres at this world coordinate.
   const entry=revised?prior.leases[r.id].entry:edge;
   if(revised){
     assert(t.i===33930&&near(edge,entry,.00003));
     out.stockroomEdge={id:r.id,edge,entry,difference:edge-entry};
   }
   const inside=roundTrip(L,f,[[0,entry-1.55],[0,entry],[0,entry+1.55]],r.y);
   assert(inside.turnPoint[1]>1.2);
   const width=r.use==='gallery'?2:1.5;
   let n=0,lo=Infinity,hi=-Infinity,clear=0;
   for(let i=0;i<=52;i++)for(let j=-24;j<=24;j++){
     const [x,z]=f.at(width*j/48,entry-1.55+.05*i);
     const floor=W.floor(x,z,10.47,.045);
     assert(floor>9.97&&floor<10.4&&!W.solid(x,z,floor+.045,floor+2.05),r.id+' '+i+' '+j);
     lo=min(lo,floor);hi=max(hi,floor);n++;
   }
   for(let j=-7;j<=7;j++){
     const [x,z]=f.at(j*.07,entry-1.55),hit=T.ray([x,11.7,z],[sin(t.a),0,cos(t.a)],2.6);
     assert(!hit,'Blocked sight through '+r.id);clear++;
   }
   out.leases[r.id]={use:r.use,x:r.x,z:r.z,y:r.y,width:r.width,depth:r.depth,slab:t.i,entry,inside,n,lo,hi,clear};
 }
 if(!native){
   const deleted=new Set(model.cut.map(t=>t.i)),fleet=w.draws.filter(t=>t.mesh.startsWith('drone-')).length;
   const map=i=>i<275065?i:i+fleet;
   let retained=0;
   for(const t of s.rows){
     const i=map(t.i);
     if(deleted.has(t.i)){assert(!live.has(i));continue}
     assert.equal(live.get(i),t.mesh);
     if(i!==22275)assert.deepEqual(row(i),t.r);
     retained++;
   }
   out.retained=retained;
   // Preserve the assembly when a mast moves. The cross arm may move
   // with the mast or stay put if the mast shifts inside it.
   const original=i=>[...s.rows,...s.outside].find(t=>t.i===i).r;
   const before=original(22273),after=row(22273);
   const move=[after[0]-before[0],after[2]-before[2]];
   for(const i of [22273,34005,270415]){
     const a=original(i),b=row(i);
     assert.equal(live.get(i),i===270415?'cyl':'box');
     assert(near(b[0]-a[0],move[0])&&near(b[2]-a[2],move[1]),i+' detached');
     const expected=a.with(0,b[0]).with(2,b[2]);
     if(i===22273&&w.wardStreet){
       // T-080 combines the B25 repaint with the approved theatre move.
       // Require both operations, including the exact hardware finish.
       assert(w.schoolCoats.post.includes(i));
       assert.deepEqual(w.schoolLanes.changed[i],expected);
       expected.splice(7,4,...[8265,.193,.218,.217].map(Math.fround));
     }
     assert.deepEqual(expected,b);
   }
   const cross=row(22959),bar=frame([cross[0],cross[2]],cross[3]);
   const [u,v]=bar.local(after[0],after[2]);
   assert(abs(u)<.15&&abs(v)<.9&&W.solid(after[0],after[2],11,12));
   if(hypot(...move)>.25)assert(!W.solid(before[0],before[2],11,12),'Old utility post still solid');
   for(const i of [22271,22272,22274,22275]){
     const a=original(i),b=row(i),left=i<22273?1:-1;
     assert.equal(live.get(i),'box');
     const [u,v]=bar.local(b[0],b[2]);
     assert(near(u+left*b[4]/2,0)&&near(abs(v),.7),'Cable misses crossarm '+i);
     const at=r=>frame([r[0],r[2]],r[3]).at(-left*r[4]/2,0);
     assert(hypot(...sub(at(a),at(b)))<.001,'Cable misses next pole '+i);
     assert.deepEqual(a.with(0,b[0]).with(2,b[2]).with(4,b[4]),b);
   }
   out.poleMove=move;
   assert(near(hypot(...move),1.15));
   const volumes=[];
   for(const [id,{p}] of Object.entries(model.volumes)){
     const draw=w.draws.find(d=>d.mesh===id);assert(draw&&draw.first>=first&&draw.count===1);
     const [x,y,z,a,b,h,d]=row(draw.first);
     assert.deepEqual([a,b,h,d],[0,1,1,1]);
     const ring=p.map(([u,,v])=>[u+x,v+z]);
     assert(area(ring)>0);
     assert(p.every(t=>near(t[3],p[0][3])&&near(t[1],p[0][1])));
     const lo=y+p[0][3],hi=y+p[0][1];
     const mesh=L.MESH[id],vertices=[];
     for(let k=mesh.first;k<mesh.first+mesh.count;k++){
       const j=L.INDEX[k]*6;
       vertices.push([x+L.VERT[j],y+L.VERT[j+1],z+L.VERT[j+2]]);
     }
     const corners=ring.flatMap(([x,z])=>[[x,lo,z],[x,hi,z]]);
     const covers=(a,b)=>a.every(q=>b.some(r=>q.every((v,j)=>near(v,r[j]))));
     assert(covers(corners,vertices)&&covers(vertices,corners),'Drawn volume '+id);
     volumes.push({id,p:ring,lo,hi});
     const crossed=area(ring)-abs(area(intersect(ring,s.region)));
     const gap=min(...edges(s.region).flatMap(e=>ring.map(q=>dot(sub(q,e.a),e.in))));
     if(gap<-.001)issues.push({outside:id,crossed,gap});
   }
   assert.equal(volumes.length,11);
   const clearance=(a,b)=>max(...edges(a).map(e=>min(...b.map(q=>-dot(sub(q,e.a),e.in)))));
   // Positive separation, negative penetration on the best separating axis.
   const sep=(a,b)=>max(clearance(a,b),clearance(b,a));
   const gallery=structures.filter(t=>[22016,22019,33706,33708,33709,33710,33711,203836,208427,208428].includes(t.id));
   assert.equal(gallery.length,10);
   let gap=Infinity,closest,pairs=0;
   for(const [i,v] of volumes.entries())for(const s of [...volumes.slice(i+1),...structures]){
     const dy=min(v.hi,s.hi)-max(v.lo,s.lo);
     if(dy<.001)continue;
     const d=sep(v.p,s.p);pairs++;
     if(v.id==='western3'&&gallery.includes(s)&&d<gap){gap=d;closest=s.id}
     if(d>=-.001)continue;
     const p=intersect(v.p,s.p);
     issues.push({a:v.id,b:s.id,dy,depth:-d,area:abs(area(p))});
   }
   out.structure={gap,closest,pairs,issues};
   console.log('Structure',out.structure);
 }
}
if(!native){
 const shift=old?0:.21;
 for(const k of ['stage07','stage07-day','stage07-night']){
   const v=source.views[k];assert.deepEqual(w.shotsExtra[k],{...v,y:v.y+shift});
 }
 const eye=[shot.x,shot.y,shot.z];assert(T.near(eye)[0]>.8);
 out.walks={};
 for(const [id,path] of Object.entries(routes)){
   const [x,z]=path[0],base=W.floor(x,z,10.4);
   out.walks[id]=roundTrip(L,pilot,path,base);
 }
 const axis=segment(...routes.pass7);let n=0,lo=Infinity,hi=-Infinity,maxGroundError=0;
 for(let i=0;i<=160;i++)for(let j=-10;j<=10;j++){
   const [x,z]=axis.at(axis.d*i/160,j*.20),floor=W.floor(x,z,10.4);
   const top=T.ray([x,floor+.06,z],[0,1,0],2.79);
   const bottom=T.ray([x,floor+.06,z],[0,-1,0],.25);
   maxGroundError=max(maxGroundError,bottom?abs(bottom.p[1]-floor):1);
   if(top||W.solid(x,z,floor+.06,floor+2.85))issues.push({pass:[x,z,floor],obstacle:top?.b.name});
   n++;lo=min(lo,floor);hi=max(hi,floor);
 }
 out.mainWalk={n,lo,hi,maxGroundError};
 const pane=old?w.draws[source.roomHours.luna.index].first:first+model.stats.refs[source.roomHours.luna.index];
 const [x,y,z,a]=row(pane),c=cos(a),s=sin(a);
 const view=V=>{
   const hit=(dst,maxRange=1)=>{
     const delta=dst.map((q,i)=>q-eye[i]),n=hypot(...delta),h=V.ray(eye,delta.map(t=>t/n),n+maxRange);
     return [h?.b.name??'miss',h?.t??0];
   };
   const pane=(u,h)=>hit([x+u*c+s*.068,y+h,z-u*s+c*.068],.05)[0];
   const window={};
   for(let i=-69;i<=69;i++)for(let j=0;j<=80;j++){
     const name=pane(i*.02,.105+j*.02);window[name]=(window[name]||0)+1;
   }
   const face=campus.buildings.find(t=>t.label==='Stage').p,stage=[];
   for(let i=1;i<20;i++)for(let j=1;j<=10;j++){
     const p=face[0].map((q,k)=>q+(face[1][k]-q)*i/20);
     stage.push(hit([p[0],10+shift+.25+j*.46,p[1]],10));
   }
   const lamp=pane(-1.083,1.167);
   window[lamp]=(window[lamp]||0)+1;
   return {window,lamp,stage};
 };
 const initial=D.slice(first*12);
 out.day=view(T);
 w.lightWindows(mock,'night');
 out.night=view(truth(L,[],true));
 w.lightWindows(mock,'day');
 assert.deepEqual(D.slice(first*12),initial);
 if(out.day.lamp!=='box'||out.night.lamp!=='cwLunaFold_light')
   issues.push({lamp:[out.day.lamp,out.night.lamp]});
}
if(mode!=='theatre'){assert.deepEqual(issues,[]);console.log(JSON.stringify(out));process.exit(0)}
assert.deepEqual(out.leases,prior.leases);
assert.equal(out.mainWalk.n,original.mainWalk.n);
assert(out.mainWalk.lo>=10.15&&out.mainWalk.hi<=10.22);
for(const [key,trip] of Object.entries(out.walks)){
 const baseline=original.walks[key];
 assert.deepEqual(trip.turnPoint,baseline.turnPoint,key);
 assert.equal(trip.offset,baseline.offset,key);
 assert(near(trip.rise-baseline.rise,.05));
 assert(near(trip.turnHeight-baseline.turnHeight,key==='pass7' ? .19 : .21));
}
assert.equal(prior.cutSolids,w.theatre.removedSolids);
assert.equal(out.cutSolids,0);
// The immutable approval belongs to the original Luna study, even when
// the test runs from a private copy with the current fleet.
const accepted=json(join(json(testFile).luna,'../../verify.json'));
console.log('Routes',original.walks,out.walks,'aisle',out.mainWalk);
console.log('Leases',Object.entries(out.leases).map(([k,t])=>[k,t.use,t.n,t.lo,t.hi,t.inside.offset]));
for(const key of ['day','night']){
 const prev=original[key],v=out[key];
 assert.deepEqual(prev.window,accepted[key].found);
 const changed=v.stage.map(([mesh,d],i)=>[mesh,d,...prev.stage[i]]).filter(([a,x,b,y])=>a!==b||!near(x,y));
 console.log(key,prev.window,v.window,'stage rays changed',changed.length,changed.slice(0,4));
 if(changed.length)issues.push({key,stageRays:changed.length});
 if(Object.keys({...v.window,...prev.window}).some(n=>v.window[n]!==prev.window[n]))
   issues.push({key,window:v.window});
 out[key]={window:v.window,lamp:v.lamp,changed:changed.length};
}
console.log('Check results',issues.length,issues.slice(0,6));
assert.deepEqual(issues,[]);
console.log(JSON.stringify(out));
