// Use a static B26 snapshot only. Run from capital/. No trial geometry or rendering.
import {readFileSync as text,writeFileSync as write,readdirSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
assert(!readdirSync('../Plan/collab').some(x=>/^B.*\.(ready|reviewing)$/.test(x)));
const read=p=>JSON.parse(text(p,'utf8')),home='/tmp/astra-b26/viaduct/';
const Q=read('research/viaduct-survey.json'),local=read(home+'local.json'),raw=read(home+'raw.json');
const {abs,hypot,cos,sin,min,max,tan,PI}=Math;
const len=a=>hypot(...a),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],dif=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),turn=a=>[-a[1],a[0]];
const unit=a=>a.map(x=>x/len(a)),norm=([x,y,z])=>[x,z],rot=a=>[cos(a),-sin(a)];
const cam=Q.camera.cameras.viaductDay,O=[cam.x,cam.z],Y=cam.y,dir=rot(cam.yaw*PI/180),fwd=turn(dir).map(x=>-x),p=cam.pitch*PI/180,F=384/tan(cam.fov*PI/360);
const proj=(xz,y)=>{let a=dif(xz,O),d=dot(fwd,a),v=y-Y,t=d*cos(p)-v*sin(p);return [512+dot(dir,a)*F/t,384-(d*sin(p)+v*cos(p))*F/t,t]};
const frame=(o,t)=>({o,t,at:(u,v)=>add(add(o,t,u),turn(t),v),uv:x=>[dot(dif(x,o),t),dot(dif(x,o),turn(t))]});
const roads=Q.ground.map(q=>({...q,...frame(O,unit(dif(q.centre[1],O)))}));
const all=raw.rows.map(r=>({...r,F:frame(norm(r.r),rot(r.r[3]))}));
const rows=all.filter(({r:[x,y,z,a,b,h,d]})=>y+h>10.174&&y<13.61&&b>.005&&d>.005);
const makeRect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
const poly=(f,s)=>makeRect(...s).map(p=>f.at(...p));
const span=(f,P,i)=>{const v=P.map(x=>f.uv(x)[i]);return[min(...v),max(...v)]};
const bounds=(f,P)=>[...span(f,P,0),...span(f,P,1)];
const range=(A,B)=>max(A[0]-B[1],B[0]-A[1]);
for(let s of all)s.P=poly(s.F,[-s.r[4]/2,s.r[4]/2,-s.r[6]/2,s.r[6]/2]);
const sep=(a,b)=>max(...[a,b].flatMap(s=>[0,1].map(i=>range(span(s.F,a.P,i),span(s.F,b.P,i)))));
const pointLine=(x,a,b)=>{const u=dif(x,a),v=dif(b,a);return len(dif(u,v.map(i=>i*max(0,min(1,dot(u,v)/dot(v,v))))))};
const pDist=(P,q)=>min(...P.map((a,i)=>pointLine(q,a,P[(i+1)%P.length])));
const gap=(P,R)=>min(...P.map(x=>pDist(R,x)),...R.map(x=>pDist(P,x)));
const r=(v,n=3)=>typeof v==='number'?+v.toFixed(n):v;
function blockers(F,s,lo=10.305,h=13.6){
 const a={P:poly(F,s),F},X=F.at((s[0]+s[1])/2,(s[2]+s[3])/2);
 let hits=[];
 for(let q of rows){
   if(q.r[1]+q.r[5]<=lo||q.r[1]>=h||len(dif(X,q.F.o))>len([q.r[4],q.r[6]])/2+len([s[1]-s[0],s[3]-s[2]])/2+45)continue;
   let dist=sep(a,q);
   if(dist>0)dist=gap(a.P,q.P);
   hits.push({id:q.id,type:q.mesh,dist,uv:bounds(F,q.P),m:q.r[7],y:[q.r[1],q.r[1]+q.r[5]]});
 }
 return hits.sort((a,b)=>a.dist-b.dist);
}
function floorTriangles(names){
 let tris=[];
 for(const name of names)for(let f of raw.faces[name]||[]){
  const [a,b,c]=f.p,X=norm(a),u=dif(norm(b),X),v=dif(norm(c),X),det=dot(v,turn(u));if(abs(det)<1e-10)continue;
  const [l,h,d,j]=bounds(frame([0,0],[1,0]),f.p.map(norm));
  tris.push((x,z)=>{
   if(x<l||x>h||z<d||z>j)return;
   const t=[x-X[0],z-X[1]],p=dot(v,turn(t))/det,q=dot(t,turn(u))/det;
   if(min(p,q,1-p-q)>-1e-7)return {name,i:f.index,y:a[1]+p*(b[1]-a[1])+q*(c[1]-a[1])};
  })
 }
 return x=>tris.map(f=>f(...x)).filter(Boolean).sort((a,b)=>a.y-b.y);
}
const roof=floorTriangles(['steel','deck']);
// Sutherland–Hodgman clipping of projected triangles in each station frame, retaining y.
// For roof area, keep the actual mesh faces and intersect their projection with each test box.
function overlap(F,s,tri){
 let p=tri.map(t=>[...F.uv(norm(t)),t[1]]);
 for(let i=0;i<4;i++){
   const j=i>>1,f=x=>(x[j]-s[i])*(i%2?-1:1),next=[];
   for(let k=0;k<p.length;k++){
    const a=p[k],b=p[(k+1)%p.length],g=f(a),h=f(b);
    if(g>=0)next.push(a);
    if((g>=0)!=(h>=0))next.push(add(a,dif(b,a),g/(g-h)));
   }
   p=next;
 }
 return p;
}
const area=P=>abs(P.reduce((s,p,i)=>s+dot(turn(p),P[(i+1)%P.length]),0))/2;
// Camera-to-sample visibility against raw static pose extents only. No actors or roads in this test.
function sightBlock(Q,h){
 const dx=dif(Q,O);let best=1,hit=null;
 for(const obj of rows){
   const d=obj.r;if(d[1]>max(h,Y)||d[1]+d[5]<min(h,Y))continue;
   const u=obj.F.uv(O),v=[dot(dx,obj.F.t),dot(dx,turn(obj.F.t)),h-Y];
   u.push(Y-d[1]-d[5]/2);
   let l=0,r=1;
   for(let i=0;i<3;i++){
    const k=d[[4,6,5][i]]/2;
    const a=(-k-u[i])/v[i],b=(k-u[i])/v[i];
    if(abs(v[i])<1e-10){if(abs(u[i])>k){r=-1;break;}continue}
    l=max(l,min(a,b));r=min(r,max(a,b));
    if(r<l)break;
   }
   if(l<=r&&l<best){best=l;hit=[obj.id,obj.mesh];}
 }
 return hit;
}
function roofStats(F,s,y){
 let tris=[];
 for(let mesh of ['steel','deck'])for(let f of raw.faces[mesh]){
   const P=overlap(F,s,f.p),A=area(P);if(A<1e-9)continue;
   tris.push({mesh,index:f.index,A,lo:min(...P.map(x=>x[2])),hi:max(...P.map(x=>x[2]))});
 }
 const nU=Math.ceil((s[1]-s[0])/.25),nV=Math.ceil((s[3]-s[2])/.25),samples=[];
 for(let i=0;i<=nU;i++)for(let j=0;j<=nV;j++){
   const x=F.at(s[0]+(s[1]-s[0])*i/nU,s[2]+(s[3]-s[2])*j/nV);
   const first=roof(x)[0];samples.push({x,first});
 }
 const extra=all.filter(t=>t.r[1]>13.6&&t.r[1]<36&&sep({P:poly(F,s),F},t)<=0).sort((a,b)=>a.r[1]-b.r[1]).slice(0,3);
 const low=tris.sort((a,b)=>a.lo-b.lo)[0];
 const bottom=min(...[low?.lo??Infinity,...extra.map(t=>t.r[1])]);
 return {n:samples.length,nDeck:samples.filter(q=>q.first).length,low,extra:extra.map(t=>[t.id,t.mesh,t.r[1]]),clear:min(bottom-y,Infinity)};
}
function description(name,F,s,y){
 const P=poly(F,s),X=F.at((s[0]+s[1])/2,(s[2]+s[3])/2),size=[s[1]-s[0],s[3]-s[2]],h=blockers(F,s,y+.003,13.6);
 let tracks=[];
 for(let t of roads)for(let c of t.channels){
  const v=c.offset*(t.vertices[0]===25?1:-1),w=c.maxWidth/2;
  const R=poly(t,[-8,100,v-w,v+w]);
  const d=sep({F:t,P:R},{F,P});
  tracks.push([t.path,c.offset,c.maxWidth,d<=0?d:gap(P,R)]);
 }
 const nearby=h.filter(t=>t.dist<=1.2),first=(test)=>h.find(z=>test(z));
 const kerb=Q.kerbs.runs.map(k=>[k.corner,min(...k.points.slice(1).map((p,i)=>gap(P,[k.points[i],p])))]).sort((a,b)=>a[1]-b[1])[0];
 const walkA=(raw.faces.walk||[]).reduce((a,f)=>a+area(overlap(F,s,f.p)),0);
 const sight=[];
 for(const height of [y+.8,y+1.55,y+2.65]){
   const seen=[],hits={};
   let off=0;
   for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){
    const q=F.at(s[0]+size[0]*i/8,s[2]+size[1]*j/8),p=proj(q,height),t=sightBlock(q,height);
    if(p[0]<0||p[0]>=1024||p[1]<0||p[1]>=768||p[2]<=0)off++;
    else if(!t)seen.push(p);else hits[t]=(hits[t]||0)+1;
   }
   sight.push({height,off,seen:seen.length,hits});
 }
 const crossing=roads.flatMap(t=>t.crossings.map(c=>{
   const R=poly(t,[...c.stripe,...[c.vSide*25,c.vSide*7].sort((a,b)=>a-b)]);
   const d=sep({F:t,P:R},{F,P});
   return [t.arm,c.vSide,d<=0?d:gap(P,R)];
 })).sort((a,b)=>a[2]-b[2])[0];
 const foot=Q.columns.map(c=>{
   const rect=frame(c.position,rot(c.yaw)),R=poly(rect,[-c.foot[0]/2,c.foot[0]/2,-c.foot[1]/2,c.foot[1]/2]),d=sep({F:rect,P:R},{F,P});
   return [c.id,d<=0?d:gap(P,R)];
 }).sort((a,b)=>a[1]-b[1])[0];
 return {name,s,frame:{o:F.o,t:F.t},size,y,corners:P,center:X,screen:P.map(q=>proj(q,y+1.55)),area:area(P),walkA,foot,
 kerb,crossing,nearestTrack:tracks.sort((a,b)=>a[3]-b[3])[0],hedge:first(t=>t.id>=78422&&t.id<=78510),car:first(t=>t.type==='car'),
 nearby,intersections:h.filter(t=>t.dist<=0).length,cover:roofStats(F,s,y),sight};
}
const unitBox=(u,v,s)=>[u-s,u+s,v-s,v+s];
const N=roads.find(t=>t.arm==='N'),E=roads.find(t=>t.arm==='E');
function kerbAt(F,u,sg){
 const pts=[];
 for(let corner of Q.kerbs.runs){
  const UV=corner.points.map(x=>F.uv(x));
  for(let j=1;j<UV.length;j++){
   let [a,b]=UV[j-1],[c,d]=UV[j];if((u-a)*(u-c)>0||a===c)continue;
   let t=(u-a)/(c-a),v=b+(d-b)*t;if(v*sg>0)pts.push({u,v,corner:corner.corner,xz:F.at(u,v)});
  }
 }
 return pts.sort((a,b)=>abs(a.v)-abs(b.v))[0];
}
const NE=Q.kerbs.runs.find(q=>q.corner==='NE').points;
const near=[N.at(41.92,27.5),...NE.slice(7,23).map((p,i)=>{
  let x=NE[i+6][0]-NE[i+8][0],z=NE[i+6][1]-NE[i+8][1],k=2.5/Math.hypot(x,z);
  return [p[0]+k*z,p[1]-k*x];
}).reverse(),E.at(37.15,-27.5)];
const press=[[37.15,27.5],[37.15,35],[44.6,49],[44.6,60.6]].map(p=>E.at(...p));press.push([Q.doors.address.x,Q.doors.address.z],Q.doors.address.threshold);
// Each cut is vertical. Keep top-road faces separate from the deck/steel undersides.
function sectionData({MESH,VERT,INDEX}) {
 const names=['fastway','fastring','fastramp'];
 for(const name of names){
  const m=MESH[name],out=raw.faces[name]=[];
  if(!m)continue;
  for(let i=m.first;i<m.first+m.count;i+=3){
   const p=[0,1,2].map(k=>{const j=6*INDEX[i+k];return [VERT[j],VERT[j+1],VERT[j+2]]});
   if(!p.some(a=>abs(a[0]-O[0])<40&&abs(a[2]-O[1])<85))continue;
   out.push({p,index:(i-m.first)/3});
  }
 }
 const unique=t=>t.map(a=>a.y).filter((x,i,A)=>!i||x-A[i-1]>.001),tops=floorTriangles(names);
 const section=[],sectionTop=[],sectionSolids=[];
 for(let i=0;i<=204;i++){
  const u=i/4,p=N.at(u,-.65),low=roof(p),high=tops(p),sol=[];
  section.push([u,...p,unique(low)]);
  sectionTop.push([u,unique(high)]);
  for(const q of all){
   if(!['box','splay'].includes(q.mesh))continue;
   const [a,b]=q.F.uv(p),[,y,,,w,h,d]=q.r;
   const k=max(abs(a)/w,abs(b)/d);
   if(k>.5)continue;
   sol.push([q.id,y+(q.mesh==='splay'?max(0,(k-.30)/.20)*h:0),y+h]);
  }
  if(sol.length)sectionSolids.push([u,sol]);
 }
 return {section,sectionTop,sectionSolids};
}
// Keep the frozen road and camera controls intact. local.json is a centre
// crop, so the four long slabs spanning the crop come from the full survey.
const K=[35,37.70,-3.86,2.56],work='/tmp/astra-b27/viaduct',out='research/viaduct-fit.json';
const aperture=[78458,78459,78460,78461,78462,78463];
const inlet=[278893,278894,278895,278896,278897,278898,278899];
const same=raw.rows.filter(q=>local[q.id]);
assert.deepEqual(raw.rows.filter(q=>!local[q.id]).map(q=>q.id),[13570,13571,15137,15138]);
for(const q of same)assert.deepEqual(local[q.id].r,q.r);
assert.equal(raw.camera.hash,Q.camera.hash);
assert.equal(Q.seed,8);
assert.deepEqual(raw.camera.cameras,Q.camera.cameras);
mkdirSync(work,{recursive:true});
process.env.ROOT=Q.folder+'/capital';process.env.TMPDIR=work;
const {load}=await import('./load.mjs');
const L=await load('city',8),cuts=sectionData(L);
for(const q of raw.rows)assert.deepEqual(Array.from(L.world.data.subarray(12*q.id,12*q.id+12)),q.r);
const kiosk=description('north throat',N,K,10.30);
assert(!kiosk.intersections&&kiosk.cover.nDeck===kiosk.cover.n&&kiosk.nearestTrack[3]>5);
kiosk.board=[11.5,12.3,13.1].map(y=>{
 const screen=[];
 for(let i=0;i<=32;i++){
  const p=N.at(35,-3.86+6.42*i/32),q=proj(p,y);
  assert(!sightBlock(p,y)&&q[0]>0&&q[0]<1024&&q[1]>0&&q[1]<768&&q[2]>0);
  if(i%16===0)screen.push(q.slice(0,2));
 }
 return {y,screen};
});
function corePad(bounds){
 const h=blockers(N,bounds,10.303,13.6).filter(q=>q.dist<=0);
 assert(h.every(q=>aperture.includes(q.id)));
 return {bounds,corners:poly(N,bounds),width:bounds[3]-bounds[2],remove:h.map(q=>q.id)};
}
kiosk.waiting=corePad([37.80,39.96,-3.50,-.60]);
kiosk.aisles=[corePad([35,40.02,-6.5,-3.86]),corePad([35,40.02,2.56,6.5])];
assert(kiosk.aisles.every(q=>q.width>2.1)&&!kiosk.waiting.remove.length);

function cross(F,u){
 const north=F===N,width=3.8,edges=[u-width/2,u+width/2],signs=[-1,1];
 const sign=v=>[...edges,...(v<0?[-29.70,-25]:[25,29.70])];
 const profiles=signs.map(s=>[edges[0],u,edges[1]].map(t=>kerbAt(F,t,s)));
 const landings=profiles.map((p,i)=>{
  const bounds=sign(signs[i]),setback=max(...p.map(q=>abs(q.v)))+.02;
  bounds[i===0?3:2]=signs[i]*setback;
  const corners=poly(F,bounds),covered=raw.faces.walk.reduce((a,f)=>a+area(overlap(F,bounds,f.p)),0);
  assert(abs(area(corners)-covered)<.001);
  return {bounds,corners,covered};
 });
 const signals=signs.flatMap(s=>[5.95,25.90].map(d=>{
  const v=d*s,t=u+(north&&d>7?-2.4:2.4),y=d>7?10.17:10.30;
  const hits=blockers(F,unitBox(t,v,.16),y+.003,13.60).filter(q=>!aperture.includes(q.id));
  assert(hits[0].dist>0);
  const lip=d>7?d-abs(kerbAt(F,t,s).v):6.50-d;
  return {u:t,v,xz:F.at(t,v),y,lip,nearest:[hits[0].id,hits[0].dist]};
 }));
 const center=F.at(u,0),hedges=north?aperture:[],drain=north?[]:inlet,caps=north?[431685,431723]:[431702,431740];
 const required=[...hedges,...drain,...caps],median=[F.median.base,F.median.top];
 const band={F,P:poly(F,[...edges,-29.7,29.7])};
 const low=all.filter(q=>q.r[1]+q.r[5]>10.015&&q.r[1]<12.3&&sep(q,band)<0&&!median.includes(q.id))
   .map(q=>({id:q.id,mesh:q.mesh,uv:bounds(F,q.P),y:[q.r[1],q.r[1]+q.r[5]]}));
 // Bounds of a kerb casting use instance scales. Its actual top is only 11 mm
 // above the walk, and the first cap face is inset by .0013 of its length.
 assert(low.every(q=>required.includes(q.id)));
 assert([...hedges,...caps,...drain.slice(0,1)].every(id=>low.some(q=>q.id===id)));
 const spanClearance=blockers(F,[u-.00001,u+.00001,-29.7,29.7],10.173,12.3).filter(q=>!median.includes(q.id));
 const shafts=spanClearance.filter(q=>Q.columns.some(c=>c.id===q.id)),car=spanClearance.find(q=>q.type==='car');
 const first=spanClearance.find(q=>!required.includes(q.id));
 const conflicts=spanClearance.filter(q=>q.dist<1.07).map(q=>q.id).sort();
 assert.deepEqual(conflicts,north?[78460,78461]:[]);
 assert(first.dist>1.07&&shafts[0].dist>1.07&&car.dist>1.07);
 const narrow=blockers(F,[...edges,-29.7,29.7],10.173,12.3).filter(q=>!required.includes(q.id)&&!median.includes(q.id))[0];
 const clearance={radius:1.07,centerlineBefore:conflicts,nearestRemaining:first,nearestBand:narrow,shaft:shafts[0],car};
 return {u,width,center,kerbs:profiles.map(a=>a[1].xz),profiles,medianEdges:signs.map(s=>F.at(u,s*7)),
   landings,signals,hedges,caps,drain,low,clearance};
}
const crossings={N:cross(N,41.92),E:cross(E,37.15)};
const shifted=[33.37,34.23,24.968,25.005];
const inletHits=all.filter(q=>q.r[1]+q.r[5]>10.015&&q.r[1]<10.16&&sep(q,{F:E,P:poly(E,shifted)})<=0);
assert(!inletHits.length);
crossings.E.inletCheck={bounds:shifted,point:E.at(33.8,24.993),kerbs:[33.37,34.23].map(u=>kerbAt(E,u,1))};
// Sweep the unobstructed links only. Crossing the moving roadway is conditional
// on the proposed protection and is deliberately outside this verification.
const routes={NE:near,Press:press};
function routeStats(path){
 let total=0,hits=0,tests=0,ys={},maxRise=0,inside=[];
 const nearby=rows.filter(q=>q.r[1]<12.23&&q.r[1]+q.r[5]>10.31&&
   !['kerbCap','kerbJoint','drainGrid','drainSeat','coverSeat','coverIron','coverTread'].includes(q.mesh));
 for(const C of Object.values(crossings))for(const p of C.signals){
   const F=C===crossings.N?N:E;
   nearby.push({F,P:poly(F,unitBox(p.u,p.v,.16)),id:'signal '+C.u+' '+p.v});
 }
 const distances=[];
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],d=dif(b,a),length=len(d),segments=Math.ceil(length/.10),basis=frame(a,unit(d));
  total+=length;
  // A narrow oriented rectangle also catches segments passing right through
  // a box. Otherwise take the exact minimum segment-to-rectangle distance.
  const test={F:basis,P:poly(basis,[0,length,-.00001,.00001])};
  for(const q of nearby){
   const g=sep(q,test);if(g>4)continue;
   distances.push({id:q.id,index:j-1,gap:g<=0?0:gap(q.P,[a,b])});
  }
  let prev=null;
  for(let i=0;i<=segments;i++){
   const center=add(a,d,i/segments);
   for(let k=0;k<=8;k++)for(let n=0;n<max(1,k*8);n++){
    const angle=2*PI*n/max(1,k*8),[x,z]=add(center,[cos(angle),sin(angle)],1.07*k/8);
    const y=L.W.floor(x,z,10.35,.08);
    ys[y.toFixed(3)]=(ys[y.toFixed(3)]??0)+1;
    if(k===0){if(prev!==null)maxRise=max(maxRise,abs(prev-y));prev=y;}
    if(y<10.1||y>10.31||L.W.solid(x,z,10.31,12.23)){if(inside.length<3)inside.push([x,z,y]);hits++;}
    tests++;
   }
  }
 }
 distances.sort((a,b)=>a.gap-b.gap);
 return {length:total,tests,hits,inside,maxRise,ys,nearest:distances.slice(0,4)};
}
const links={NE:routeStats(near),Press:routeStats(press)};
const data={folder:Q.folder,seed:Q.seed,origin:O,axes:{N:N.t,E:E.t},camera:cam,
 observed:raw.rows.length,matchingLocal:same.length,kiosk,crossings,routes,links,...cuts};
const clean=JSON.stringify(data,(k,v)=>r(v,6),1)+'\n';
console.log(JSON.stringify({links,inlet:crossings.E.inletCheck},(k,v)=>r(v,5)));
for(const s of Object.values(links))assert(s.hits===0&&s.nearest[0].gap>=1.07);
if(process.argv.includes('--verify'))assert(clean===text(out,'utf8'),'Frozen fit data changed');
else write(out,clean);
