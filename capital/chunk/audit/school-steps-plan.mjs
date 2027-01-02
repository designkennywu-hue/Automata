// B21 · City seed 8 · planning envelope only. Never edits the private scene.
// node chunk/audit/school-steps-plan.mjs [--survey] [--check]
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const digest=q=>createHash('sha256').update(q).digest('hex');
import {execFileSync} from 'node:child_process';
import {plan,A,frame,ready,repo} from './school-court-base.mjs';
import {survey,ids} from './school-steps-plan-survey.mjs';
import {draw} from './school-steps-plan-plate.mjs';
ready();
const out=repo+'research/school-steps', json=JSON.parse(readFileSync(out+'.json','utf8')), site=process.argv.includes('--remeasure')?await survey():json.survey;
if(process.argv.includes('--survey'))assert.deepEqual(JSON.parse(JSON.stringify(await survey())),site);
const {sin,cos,min,max,round,abs,tan,hypot,PI}=Math, N=(x,d=3)=>+x.toFixed(d),R=PI/180;
const sum=l=>l.reduce((s,v)=>s+v,0);
const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
const poly=(f,x,z,b,d)=>rect(x-b/2,z-d/2,x+b/2,z+d/2).map(p=>f.at(...p));
function apart(P,Q){
 for(const p of [P,Q])for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[X,Z]=p[(i+1)%p.length];
   const span=a=>a.map(([u,v])=>((u-x)*(Z-z)-(v-z)*(X-x))/hypot(X-x,Z-z));
   const a=span(P),b=span(Q);
   if(max(...a)<min(...b)+.0004||max(...b)<min(...a)+.0004)return true;
 }
 return false;
}
const boxDistance=(p,[x,z])=>{
 const [u,v]=frame([p.x,p.z],p.a).local(x,z);
 return hypot(max(0,abs(u)-p.b/2),max(0,abs(v)-p.d/2));
};
const assertDoors=t=>{
 const protectedIds=plan.protectedSites.flatMap(s=>s.guard);
 for(const p of t){
  assert(!protectedIds.includes(p.id)&&!A.release.includes(p.id),'Registered shop or cut '+p.id);
  assert(A.links.every(r=>apart(p.p,r.strip)),p.id+' vs route');
 }
};
const stairs={width:2.90,length:6.29,wall:.20,divider:.10,flight:1.20,landing:1.35,tread:.29,
 ground:{rise:4.02,risers:24},upper:{rise:3.1,risers:20},assumedSoffit:.32};
assert(abs(stairs.width-2*(stairs.wall+stairs.flight)-stairs.divider)<1e-6);
for(const k of ['ground','upper']){
 const a=stairs[k];
 a.step=N(a.rise/a.risers,4);a.run=N((a.risers/2-1)*stairs.tread);
 a.stackClear=N(a.rise-stairs.assumedSoffit-a.step);
 assert(a.step<=.17&&a.run+2*(stairs.wall+stairs.landing)<=stairs.length+1e-6&&a.stackClear>2.5);
}
function design(q,i){
 const p=plan.plots.find(s=>s.id===q.id),F=frame([p.x,p.z],p.a);
 const orig=A.relief[i],j=i-21;
 if(orig)assert(orig.id===q.id);
 const group=orig?.group??11+Math.floor(j/3);
 // Five-six-four in front of the park. The two southern shoulders
 // face in increasing plot order. This is a per-address schedule.
 const floors=orig?round((orig.h-4.2)/3.1)+1:[5,6,4,4,6,5,4,6,5][j];
 const height=N(4.20+(floors-1)*3.10),bodies=q.main;
 const base=bodies.find(s=>s.y<.20&&abs(s.u)<.005),cap=bodies.find(s=>s.y>3)||base;
 const rear=bodies.find(s=>s!==base&&s!==cap),kind=q.panel?.b===1.08?'house':q.panel?'shutter':'loft';
 const old=kind==='house'?round(base.h/2.9):kind==='loft'?round(base.h/3.50):1+round(cap.h/3.15);
 assert(old<floors&&abs(p.h-cap.y-cap.h)<.002,'Old cap on '+p.id);
 if(kind==='shutter')assert(abs(base.h-3.3)<.001&&[3815,3816].includes(p.id));
 else assert(abs(base.h-old*(kind==='house'?2.90:3.5))<.001);
 const rearFloors=rear?round(rear.h/3.5):null;
 if(rear)assert(abs(rearFloors*3.5-rear.h)<.001&&kind==='loft');
 const a=q.samples.find(s=>!s.blocked);
 assert(a&&a.radial&&a.lo>9.97&&a.hi<10.37,'Outside approach on '+q.id);
 const lo=max(base.u-base.b/2,cap.u-cap.b/2), hi=min(base.u+base.b/2,cap.u+cap.b/2);
 const start=max(base.v-base.d/2,cap.v-cap.d/2), end=min(base.v+base.d/2,cap.v+cap.d/2);
 const cross=end-start<stairs.length;
 const b=cross?stairs.length:stairs.width,d=cross?stairs.width:stairs.length;
 const x0=a.u<0?lo:hi-b,V=cross?x0+(a.u<0?1.55:b):x0+b;
 const doorClear=N((q.panel?.b??1.08)-.10);
 // The door opens to the first landing. Across the plot, the first
 // landing occupies one end. 20 cm reserved on both external faces.
 const doorStart=cross&&a.u>0?V-1.55:x0;
 const margin=min(a.u-doorClear/2-doorStart-echelon(a.u<0,cross),V-a.u-doorClear/2-echelon(a.u>=0,cross));
 function echelon(outer,side){return side&&!outer?0:.20}
 assert(x0>=lo-.0001&&x0+b<=hi+.0001&&start+d<end+.0001,'Stair fit '+q.id);
 assert(margin>=-.0001,'First landing '+q.id+' margin '+margin);
 const point=F.at(a.u,q.doorFace);
 const route=[[a.u+a.bend,a.last],[a.u+a.bend,q.doorFace-.29-a.travel],[a.u,q.doorFace-.29],[a.u,q.doorFace-.28]].map(pt=>F.at(...pt));
 const core=rect(x0,start,x0+b,start+d).map(pt=>F.at(...pt));
 const filled=poly(F,cap.u,cap.v,cap.b,cap.d);
 const door={kind,existingPanel:q.panel?.i??null,point,clear:doorClear,margin,route,probe:a};
 const grossAdded=N((floors-old)*cap.b*cap.d,1);
 return {num:i+1,id:q.id,group,block:p.block,kind,old,floors,oldH:p.h,height,
   retainedRear:rear?{id:rear.i,floors:rearFloors,h:N(rear.y+rear.h),p:poly(F,rear.u,rear.v,rear.b,rear.d)}:null,
   base:base.i,cap:cap.i,x:p.x,z:p.z,a:p.a,frontWidth:N(cap.b),depth:N(cap.d),p:filled,door,
   stair:{p:core,cross,reserve:[N(hi-lo-b),N(end-start-d)],flights:2*(floors-1),risers:24+20*(floors-2)},
   extension:[...F.at(cap.u,cap.v),p.a,cap.b,cap.d,10+cap.y+cap.h,10+height],grossAdded};
}
const lots=site.lots.map(design);
assert.deepEqual(lots.map(t=>t.id),ids);assert.equal(new Set(ids).size,30);
assertDoors(lots);assert.throws(()=>assertDoors([{id:plan.protectedSites[0].guard[0]}]),/Registered shop/);
for(const p of lots)for(const q of plan.plots)if(p.id!==q.id)
 assert(apart(p.p,q.p),'Interference '+p.id+' vs '+q.id);
const old=site.prisms.map(([i,x,y,z,a,b,h,d])=>({i,x,z,a,b,d,y,Y:y+h})),
  changed=lots.map(p=>{const [x,z,a,b,d,y,Y]=p.extension;return {i:p.id,x,z,a,b,d,y,Y}});
const shops=site.shops.map(s=>{
 let gap=Infinity,other;
 for(const t of lots){
  const [x,z,a,b,d]=t.extension,check=q=>{
   const g=boxDistance({x,z,a,b,d},q);
   if(g<gap){gap=g;other=t.id}
  };
  for(let i=1;i<s.route.length;i++){
   const [X,Z]=s.route[i-1],[U,V]=s.route[i],steps=Math.ceil(hypot(X-U,Z-V)/.025);
   for(let k=0;k<=steps;k++)check([X+(U-X)*k/steps,Z+(V-Z)*k/steps]);
  }
  const r=s.slab;
  assert(apart(t.p,poly(frame([r.x,r.z],r.a),0,0,r.b,r.l)),'Shop slab '+s.id+' vs '+t.id);
 }
 return {id:s.id,gap:N(gap),nearestLot:other};
});
const least=shops.toSorted((a,b)=>a.gap-b.gap)[0];
assert(least.gap>.50,'Check route for '+least.id);

// Compute a paired shadow difference on the same survey grid. Both scenes
// include all existing rectangular occluders, even on the candidate lots.
// Only additional upper storeys can contribute to the difference.
const practice=A.yards[0].p;
const roads=[
 {name:'Collector',a:[169.4425,7564.8],b:[169.4425,7778.8],width:5.6},
 {name:'North lane',a:[175,7588.6],b:[304,7589],width:3.5},
 {name:'Market lane',a:[175,7692.3],b:[304,7686.4],width:4.0},
 {name:'Green lane',a:[117.4,7565],b:[108.5,7657],width:3.8},
 {name:'South edge',a:[34,7792.8],b:[305,7787.8],width:5.6}
];
for(const r of roads){
 const [x,z]=r.a,[X,Z]=r.b,a=Math.atan2(z-Z,X-x);
 r.length=N(hypot(X-x,Z-z));r.p=poly(frame([(x+X)/2,(z+Z)/2],a),0,0,r.length,r.width);
 r.conflicts=lots.filter(q=>!apart(q.p,r.p)).map(q=>q.id);
}
function hull(p){
 p=p.toSorted((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const half=d=>{
  const h=[];
  for(const t of d){
   while(h.length>=2){
    const [x,z]=h.at(-2),[X,Z]=h.at(-1);
    if((X-x)*(t[1]-z)-(Z-z)*(t[0]-x)>0)break;
    h.pop();
   }
   h.push(t);
  }
  return h.slice(0,-1);
 };
 return half(p).concat(half(p.toReversed()));
}
const shadeFoot=(s,az,el)=>{
 const {x,z,a,b,d,y,Y}=s,pt=poly(frame([x,z],a),0,0,b,d);
 return hull([y,Y].flatMap(h=>pt.map(([u,v])=>{
  const offset=max(0,h-10.20)/tan(el*R);
  return [u-sin(az*R)*offset,v-cos(az*R)*offset];
 })));
};
function hashGrid(az,el,m){
 ready();
 const x0=15,z0=7540,nx=310/m,nz=264/m,grid=new Uint16Array(nx*nz);
 function mark(poly,mask){
  const lo=max(0,Math.ceil((min(...poly.map(p=>p[1]))-z0)/m-.5)),hi=min(nz,Math.ceil((max(...poly.map(p=>p[1]))-z0)/m-.5));
  for(let k=lo;k<hi;k++){
   const y=z0+(k+.5)*m;let a=Infinity,b=-Infinity;
   for(let j=0;j<poly.length;j++){
    const [u,v]=poly[j],[U,V]=poly[(j+1)%poly.length];
    if(v<=y&&y<V||V<=y&&y<v){const x=u+(U-u)*(y-v)/(V-v);a=min(a,x);b=max(b,x)}
   }
   const left=max(0,Math.ceil((a-x0)/m-.5)),right=min(nx,Math.ceil((b-x0)/m-.5));
   for(let j=left;j<right;j++)grid[k*nx+j]|=mask;
  }
 }
 mark(plan.cell.lot,1);
 for(const p of plan.plots)if(p.id!==3650)mark(p.p,2);
 for(const p of A.facilities)mark(p.p,2);
 mark(practice,4);
 for(const t of old)mark(shadeFoot(t,az,el),8);
 for(const t of changed)mark(shadeFoot(t,az,el),16);
 for(let i=0;i<roads.length;i++)mark(roads[i].p,32<<i);
 const totals=Array.from({length:roads.length+2},()=>({n:0,old:0,add:0}));
 const increment=(row,v)=>{row.n++;if(v&8)row.old++;else if(v&16)row.add++};
 for(const v of grid){
  if(v&2)continue;
  if(v&1)increment(totals[0],v);if(v&4)increment(totals[1],v);
  if(v>=32)for(let k=0;k<roads.length;k++)if(v&(32<<k))increment(totals[2+k],v);
 }
 const result=totals.map((t,i)=>({name:['open within lot','practice yard',...roads.map(t=>t.name)][i],area:N(t.n*m*m,1),coveredBefore:N(t.old*m*m,1),
  coveredAfter:N((t.old+t.add)*m*m,1),newShade:N(t.add*m*m,1),before:N(t.old/t.n*100,2),after:N((t.old+t.add)/t.n*100,2)}));
 // Save scanline runs as exact plan coordinates only for the printed day.
 const runs=[];
 if(m===.25&&el===34)for(let k=0;k<nz;k++){
  let start=-1;
  for(let j=0;j<=nx;j++){
   const v=j===nx?0:grid[k*nx+j],lit=(v&27)===17;
   if(lit&&start===-1)start=j;
   else if(!lit&&start!==-1){runs.push([x0+start*m,z0+k*m,(j-start)*m]);start=-1}
  }
 }
 return {az,el,m,result,runs};
}
const sun=hashGrid(-128,34,.25),other=hashGrid(-128,40,.25),coarse=hashGrid(-128,34,.50);
const shade={sun:{...sun,runs:undefined},alternate:{...other,runs:undefined},coarse:{...coarse,runs:undefined}};
function castFrom(p,d,t) {
 const {x,z,a,b,y,Y}=t,F=frame([x,z],a),[X,Z]=F.local(p[0],p[2]),[U,V]=F.local(p[0]+d[0],p[2]+d[2]);
 let lo=0,hi=1;
 for(const [v,r,minv,maxv] of [[X,U-X,-b/2,b/2],[Z,V-Z,-t.d/2,t.d/2],[p[1],d[1],y,Y]]){
  if(abs(r)<1e-9){if(v<minv||v>maxv)return false;continue}
  const l=(minv-v)/r,h=(maxv-v)/r;
  lo=max(lo,min(l,h));hi=min(hi,max(l,h));if(lo>=hi)return false;
 }
 return true;
}
const sees=(p,q,set)=>!set.some(t=>castFrom(p,q.map((u,j)=>u-p[j]),t));
const daySun=[sin(-128*R)/tan(34*R),1,cos(-128*R)/tan(34*R)];
const positions=site.shops.map(s=>{
 const a=s.route.at(-2),b=s.route.at(-1),p=[a[0]+(b[0]-a[0])*.1,11.45,a[1]+(b[1]-a[1])*.1];
 const q=p.map((t,k)=>t+150*daySun[k]),clear=sees(p,q,old);
 return {id:s.id,p,directBefore:clear,directAfter:clear&&sees(p,q,changed)};
});
for(const r of roads){
 const lines=[10.2,18.9].map(y=>{
  const n=Math.ceil(r.length),points=[];
  for(let i=0;i<n;i++){
   const v=(i+.5)/n, [x,z]=r.a.map((x,k)=>x+v*(r.b[k]-x)),p=[x,y,z];
   points.push(!sees(p,plan.lens.eye,old)?0:sees(p,plan.lens.eye,changed)?2:1);
  }
  const read=k=>points.filter(q=>q>=k).length;
  let longest=0,active=0;
  for(const q of points){active=q===2?active+1:0;longest=max(active,longest)}
  return {y,probes:n,visibleBefore:read(1),visibleAfter:read(2),longest:N(longest*r.length/n,1)};
 });
 r.lines=lines;
}
const metrics={lots:lots.length,old:sum(lots.map(p=>p.old)),floors:sum(lots.map(p=>p.floors)),gain:N(sum(lots.map(p=>p.grossAdded)),1),
 stairArea:N(lots.length*stairs.width*stairs.length,1),minMargin:N(min(...lots.map(p=>p.door.margin))),
 approachSamples:sum(site.lots.map(p=>(p.id===3690?p.samples[0]:p.dense).probes)),bends:lots.filter(q=>q.door.probe.bend).map(p=>p.id),
 nearestShop:least,minInside:N(min(...site.shops.map(s=>s.inside))),shadedDoors:positions.filter(r=>r.directBefore&&!r.directAfter).map(t=>t.id)};
const report={title:'City 8 · T-064 plan · 30 controlled heights in cell 33',coordinate:'Survey metres [x,z]. Lot height from 10 m. Extension [x,z,yaw,width,depth,baseY,topY].',metrics,stairs,lots,shops,positions,shade,roads,survey:site};
if(process.argv.includes('--remeasure')){
 const ignore=p=>p.map(q=>q.id===3690?{...q,door:null}:q);
 assert.deepEqual(JSON.parse(JSON.stringify(ignore(lots))),ignore(json.lots));
}
const data=JSON.stringify(report,null,2)+'\n';
console.log(metrics,sun.result,roads.map(r=>[r.name,r.conflicts,r.lines]));
ready();
if(!process.argv.includes('--numbers')){
 const svg=draw({plan,A,lots,metrics,shade,roads,sun,site});
 const png=execFileSync('rsvg-convert',[],{input:svg,maxBuffer:8<<20});assert.equal(png.subarray(1,4).toString(),'PNG');
 if(process.argv.includes('--check')){
  assert.equal(digest(data),digest(readFileSync(out+'.json')));assert.equal(digest(png),digest(readFileSync(out+'.png')));
  console.log('PASS',digest(png));
 }else {writeFileSync(out+'.json',data);writeFileSync(out+'.png',png)}
}
