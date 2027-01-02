// T-061. Read-only B18 geometry. Trace the near field analytically, with
// production joinery faces in both positions. Never mutate L or its instances.
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const plan=JSON.parse(readFileSync(new URL('../../research/linen-plan.json',import.meta.url)));
const {survey:P}=plan,{shell:F,eyeV,eyeU}=P;
function allowed(){
 for(const n of [18,19,20,21]) for(const stage of ['ready','reviewing']){
  const marker=new URL('../../../Plan/collab/B'+n+'.'+stage,import.meta.url);
  assert(!existsSync(marker),'Review underway, retry later');
 }
}
allowed();
const root=process.env.ROOT='/tmp/astra-b18/linen/capital';
const {load}=await import(pathToFileURL(root+'/chunk/audit/load.mjs'));
const L=await load('city',8),{world:w,skin,W,VERT,INDEX,MESH}=L,D=w.data;
const check=()=>assert.equal(createHash('sha256').update(D).digest('hex'),P.sourceHash);
check();allowed();
const {PI,abs,min,max,cos,sin,hypot,tan,floor}=Math,C=cos(F.a+PI),S=sin(F.a+PI),U=F.width,Y=F.H;
const rnd=n=>+n.toFixed(5);
const uv=(x,z)=>[(x-F.x)*C-(z-F.z)*S+U/2,(x-F.x)*S+(z-F.z)*C+7.5];
assert.deepEqual(plan.inside,[.2,.2,U-.2,14.8]);
assert(hypot(w.log.plots[540][0]-F.x,w.log.plots[540][1]-F.z)<.05);
assert(w.retail.some(r=>r.id===P.lease.id&&r.use==='linen'));
const parts=new Map(),lookup=new Map();
// Include static meshes even when their nominal centre lies elsewhere.
// Cache mesh-local absolute coordinate limits, then use actual vertices.
for(const d of w.draws){
 const name=d.mesh,m=MESH[name];
 if(d.mover||/^(land|drone)/.test(name)||!m?.count) continue;
 if(!lookup.has(name)){
  let X=0,Z=0,lo=Infinity,hi=-Infinity;
  for(let j=m.first;j<m.first+m.count;j++){
   const p=INDEX[j]*6;
   X=max(X,abs(VERT[p]));Z=max(Z,abs(VERT[p+2]));lo=min(lo,VERT[p+1]);hi=max(hi,VERT[p+1]);
  }
  lookup.set(name,{X,Z,lo,hi,m});
 }
 const B=lookup.get(name);
 for(let i=d.first;i<d.first+d.count;i++){
  const q=i*12,x=D[q],y=D[q+1],z=D[q+2],b=D[q+4],h=D[q+5],t=D[q+6];
  if(y+max(B.hi*h,B.lo*h)<Y-.01||y+min(B.hi*h,B.lo*h)>Y+8)continue;
  if(hypot(x-F.x,z-F.z)>11+hypot(b*B.X,t*B.Z))continue;
  const r=D[q+3]-(F.a+PI),c=cos(r),s=sin(r),[u,v]=uv(x,z);
  let possible=false,tu=Infinity,tv=Infinity,ty=Infinity,Tu=-Infinity,Tv=-Infinity,Ty=-Infinity;
  let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity;
  for(let j=m.first;j<m.first+m.count;j++){
   const p=INDEX[j]*6,X=VERT[p]*b,Z=VERT[p+2]*t,a=u+c*X+s*Z,e=v-s*X+c*Z;
   if((j-m.first)%3===0){tu=tv=ty=Infinity;Tu=Tv=Ty=-Infinity;}
   const level=y+VERT[p+1]*h;
   tu=min(tu,a);Tu=max(Tu,a);tv=min(tv,e);Tv=max(Tv,e);ty=min(ty,level);Ty=max(Ty,level);
   if((j-m.first)%3===2&&Tu>=-.78&&tu<=U+.78&&Tv>=-.4&&tv<=15.4&&Ty>=Y-.01&&ty<=Y+8)possible=true;
   u0=min(u0,a);u1=max(u1,a);v0=min(v0,e);v1=max(v1,e);
  }
  if(!possible)continue;
  if(!B.shape)B.shape=skin.shell(VERT,INDEX,m.first,m.count);
  parts.set(i,{i,name,plan:[u0,u1,v0,v1],y0:y+B.lo*h,y1:y+B.hi*h,b,h,t,
    geom:skin.stand(B.shape,...D.subarray(q,q+7))});
 }
}
for(const a of parts.values())console.log(a.i,a.name,...[...a.plan,a.y0,a.y1].map(rnd));
const get=i=>parts.get(i),core=get(14245),top=get(14247),wood=get(508093),fold=get(503878);
for(const i of [14245,14246,14247,14248,503247,503878,508093]){
 const a=P.objects[i];assert.equal(get(i).name,a.name);
 assert.deepEqual([...D.slice(12*i,12*i+8)],[a.x,a.y,a.z,a.a,a.b,a.h,a.d,a.m]);
}
assert(abs(core.y1-top.y0)<1e-5&&abs(core.y1-Y-3.5)<1e-5);
const move=L.cameraCollision(W),lift=P.frame.lift,a=P.objects[wood.i];
const v0=a.v-.405*a.b,v1=a.v+.405*a.b,bottom=a.y+lift+.066*a.h,head=a.y+lift+.936*a.h;
assert(abs(head-Y-P.frame.head)<.0001&&abs(bottom-Y-P.frame.sill)<.0001);
assert(wood.y1+lift<get(503247).y0);
console.log('cut v0 v1 y0 y1 margin',[v0,v1,bottom,head,get(503247).y0-wood.y1-lift].map(rnd));
const q=12*core.i,phase=h=>D[q+11]*7.313+core.b*.617+h*.291+core.t*.473;
console.log('material',D[q+7], 'seed',D[q+11], 'approx. render top for full / shortened', [core.h,Y-core.y0].map(h=>rnd(core.y0+h+.01*(phase(h)-floor(phase(h))))));
allowed();
const rad=PI/180,t=5*rad,f=tan(53*rad/2);
for(const ref of P.survey){
 const {eye,h}=ref,[x,y,z]=eye;
 assert(hypot(...uv(x,z).map((k,i)=>k-[eyeU,eyeV][i]))<1e-6);
 const level=W.floor(x,z,Y,.15),final=move(eye,eye),offset=hypot(...final.map((v,j)=>v-eye[j]));
 console.log(ref.pose,'eye',eye,'W.floor',level,'raw camera move',final,'offset',rnd(offset));
 assert(level<Y-24&&offset>2,'no longer the unopened solid host');
 const T=()=>({n:0,core:0,reveal:0,wood:0,fold:0,other:0,open:0,withDesk:0});
 const grid=T(),horizon=T();
 const row=(sx,sy,k)=>{
  ++k.n;
  const du=cos(t)+sin(t)*sy,dy=cos(t)*sy-sin(t),dv=sx;
  const g=[C*du+S*dv,dy,C*dv-S*du],n=hypot(...g),d=g.map(v=>v/n),far=(U+.78-eyeU)*n/du;
  const hit=(a,p=eye)=>skin.hit(a.geom,p,d,far);
  if(hit(core))k.core++;
  for(const pos of [U-.2,U]){
   const l=(pos-eyeU)/du,b=y+dy*l,v=eyeV+dv*l;
   if(b<bottom||b>head||v<v0||v>v1){k.reveal++;return;}
  }
  const eye0=[x,y-lift,z];
  if(hit(wood,eye0)){k.wood++;return;}
  if(hit(fold,eye0)){k.fold++;return;}
  for(const a of parts.values())if(a!==core&&a!==wood&&a!==fold&&hit(a)){k.other++;return;}
  k.open++;
  if(h+dy*(P.desk[1]-eyeU)/du>P.desk[2])k.withDesk++;
 };
 for(let j=0;j<90;j++)for(let i=0;i<160;i++)row((2*i-159)*f/90,(89-2*j)*f/90,grid);
 for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++){
  const slope=tan(j*rad)/cos(i*rad),sy=(sin(t)+slope*cos(t))/(cos(t)-slope*sin(t));
  row(tan(i*rad)*(cos(t)+sin(t)*sy),sy,horizon);
 }
 for(const [r,p] of [[grid,ref],[horizon,ref.horizon]]){
  console.log(ref.pose,r);
  assert.equal(r.core,r.n);assert.equal(r.other,0);
  assert.equal(r.n,r.reveal+r.wood+r.fold+r.other+r.open);
  assert.equal(r.withDesk,p.open);
 }
}
check();
