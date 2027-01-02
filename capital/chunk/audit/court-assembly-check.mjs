// Independent B7 survey check. From capital/ run node chunk/audit/court-assembly-check.mjs
// Read-only. No generation of City, controls, rendering context or study page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,Vector3,Triangle,Ray} from 'three';
import {planting} from './court-planting.mjs';
import {signs} from './court-signs.mjs';
import {ground} from './court-ground.mjs';
import {canopy} from './court-canopy.mjs';
const revised=process.argv.includes('--canopy');

const survey=JSON.parse(readFileSync(new URL('../shots/city/B7/survey.json',import.meta.url)));
const {sin,cos,min,max,abs,PI,sqrt}=Math,um=1e-6;
const vec=(...p)=>new Vector3(...p),span=ps=>new Box3().setFromPoints(ps);
const {origin:[U,V],angle}=survey,cs=cos(angle),sn=sin(angle);
const rotate=({x,y,z})=>vec(cs*x+sn*z,y,cs*z-sn*x);
const rounded=p=>{
  const q=rotate(p);
  return vec(Math.fround(q.x+U),Math.fround(q.y+10),Math.fround(q.z+V));
};
const worstDot=[1,1,1];
const records=[],faces=[],hosts=survey.boxes.map(({u0,y,v0,u1,h,v1,id},i)=>({
  id,i,box:new Box3(vec(u0,y,v0),vec(u1,h,v1))
}));
const group=n=>n.startsWith('cwPlantTree')?'PlantTree':n.replace(/(_[a-z]+|Pot|Lip|Soil|Shade|Sun|Fresh|Mount|basalt|shale|sand|limestone|brick|shade|edge|slot|sage|mint|deep)$/,'').slice(2);
// Pavements are emitted separately in court-trial, outside survey.boxes.
const slabs=[[-5.7,12.8,64,79.6,.009],[-2.5,2.5,.7,7.7],[-4,4,7.7,31.6],[-4,1.18,31.6,38],
  [-4,7.3,38,44.6],[2.1,7.3,44.6,51.45],[-4,7.3,51.45,56.8],[-4,4,56.8,64],[4.2,12.2,79.6,100.5],[-4,4,108.55,133.7]]
  .map(([x,X,z,Z,y=.008],i)=>({i,id:'paving',box:new Box3(vec(x,-.012,z),vec(X,y,Z))}));
hosts.push(...slabs);
for(const rec of [...planting(survey),...signs(survey,revised),...ground(survey),...(revised?canopy(survey):[])]){
  const kit=rec.name.startsWith('cwPlant')?0:rec.name.startsWith('cwSign')?1:2;
  const record={name:rec.name,site:group(rec.name),kit,list:[],box:new Box3()};
  const origin=vec(rec.u,rec.y,rec.v);
  records.push(record);
  for(const q of rec.faces){
    const p=q.P.map(v=>vec(...v).add(origin));
    for(const [a,b,c] of [[0,1,2],[0,2,3]]){
      const pts=[p[a],p[b],p[c]],box=span(pts),t=new Triangle(...pts);
      assert(t.getArea()>1e-10);
      const n=new Triangle(...pts.map(rounded)).getNormal(vec());
      for(const j of [a,b,c])worstDot[kit]=min(worstDot[kit],n.dot(rotate(vec(...q.N[j]))));
      const f={pts,box,t,record,i:faces.length};
      record.box.union(box);record.list.push(f);faces.push(f);
    }
  }
}
assert.equal(new Set(records.map(r=>r.name)).size,records.length);
console.log('Rounded normal dot, plant sign ground',worstDot);
assert(worstDot.every(d=>d>0),'Rounded triangles collapsed or inverted');

// Minimum triangle distance from point-face, edge-edge and crossing tests.
// An edge may pierce a face without any vertex touching that face.
const ray=new Ray(),a=vec(),b=vec(),c=vec();
function gap2(p,q){
  let d=Infinity;
  for(const [r,s] of [[p,q],[q,p]])for(let i=0;i<3;i++){
    const x=r.pts[i],y=r.pts[(i+1)%3],L=x.distanceToSquared(y);
    d=min(d,s.t.closestPointToPoint(x,a).distanceToSquared(x));
    ray.set(x,c.subVectors(y,x).normalize());
    if(ray.intersectTriangle(...s.pts,false,a)&&x.distanceToSquared(a)<=L+1e-15)return 0;
    if(r===p)for(let j=0;j<3;j++){
      const d2=ray.distanceSqToSegment(s.pts[j],s.pts[(j+1)%3],a,b);
      if(x.distanceToSquared(a)<=L)d=min(d,d2);
    }
  }
  return max(0,d);
}
const face=(...p)=>({pts:p,t:new Triangle(...p)});
const flat=z=>face(vec(0,0,z),vec(1,0,z),vec(0,1,z));
assert(abs(gap2(flat(0),flat(.001))-1e-6)<1e-12);
assert.equal(gap2(flat(0),face(vec(.23,.19,-1),vec(.23,.19,1),vec(1,1,1))),0);
const sq=x=>max(0,x)**2;
function separation(a,b){
  return sq(max(a.min.x-b.max.x,b.min.x-a.max.x))+sq(max(a.min.y-b.max.y,b.min.y-a.max.y))+
    sq(max(a.min.z-b.max.z,b.min.z-a.max.z));
}
const slabTotals={};
for(const r of records.filter(r=>r.kit===2)){
  // For each record actually reaching the pavement, require its entire
  // projected base rectangle to sit on a slab with exactly that top.
  if(/deep$|sage$|mint$/.test(r.name))continue;
  if(r.name==='cwGroundDrainedge'){
    const slot=records.find(r=>r.name==='cwGroundDrainslot');
    assert(abs(r.box.min.y-slot.box.max.y)<um&&abs(r.box.max.y-.0135)<um);
    continue;
  }
  const slab=slabs.find(({box:b})=>abs(b.max.y-r.box.min.y)<um&&r.box.min.x>=b.min.x-um&&r.box.max.x<=b.max.x+um&&
    r.box.min.z>=b.min.z-um&&r.box.max.z<=b.max.z+um);
  assert(slab,r.name+' off paving');
  const y=slab.box.max.y;
  slabTotals[y]=(slabTotals[y]||0)+1;
}
console.log('Records on grade',slabTotals);
for(const [i,j] of [[0,1],[0,2],[1,2]]){
 let best=Infinity,pair;
 for(const p of records)if(p.kit===i)for(const q of records)if(q.kit===j&&separation(p.box,q.box)<best){
  for(const f of p.list)if(separation(f.box,q.box)<best)for(const g of q.list)if(separation(f.box,g.box)<best){
    const d=gap2(f,g);
    if(d<best){best=d;pair=[p.name,q.name]}
  }
 }
 console.log('Closest surfaces',pair,sqrt(best),'m');
 assert(best>um*um,'Cross-kit contact');
}

// Wall-to-surface connectivity measured on emitted triangles, including
// clipped corners, open relief backs and uncapped pot feet. A touching
// vertex or edge counts. This proves geometric contact only.
const parent=faces.map(f=>f.i);
const root=i=>i===parent[i]?i:parent[i]=root(parent[i]);
const link=(i,j)=>{parent[root(i)]=root(j)};
const vertices=new Map();
for(const f of faces)for(const p of f.pts){
  const key=p.toArray().map(x=>Math.round(x*1e8)).join(',');
  if(vertices.has(key))link(f.i,vertices.get(key));else vertices.set(key,f.i);
}
const byX=[...faces].sort((p,q)=>p.box.min.x-q.box.min.x);
for(let i=0;i<byX.length;i++){
  const f=byX[i];
  for(let j=i+1;j<byX.length&&byX[j].box.min.x<=f.box.max.x+um;j++){
    const g=byX[j];
    if(separation(f.box,g.box)>um*um||root(f.i)===root(g.i))continue;
    if(gap2(f,g)<=um*um)link(f.i,g.i);
  }
}

const seated=new Set(),bearing={},intrusions=new Set();
for(const {box,i,id} of hosts){
  const touch=box.clone().expandByScalar(um),inside=box.clone().expandByScalar(-um);
  for(const r of records)if(touch.intersectsBox(r.box))for(const f of r.list){
    if(!touch.intersectsBox(f.box)||!touch.intersectsTriangle(f.t))continue;
    if(!inside.isEmpty()&&inside.intersectsTriangle(f.t))intrusions.add(r.name+' #'+i);
    seated.add(root(f.i));
    (bearing[r.site]??=new Set()).add(id+' #'+i);
  }
}
const loose=faces.filter(f=>!seated.has(root(f.i)));
console.log('Count',records.length,faces.length,'triangles, contact components',new Set(parent.map(root)).size);
for(const [i,name] of ['plant','sign','ground'].entries()){
  const rs=records.filter(r=>r.kit===i),fs=rs.flatMap(r=>r.list);
  console.log(name,rs.length,fs.length,'triangles, components',new Set(fs.map(f=>root(f.i))).size);
}
console.log('Support boxes',Object.fromEntries(Object.entries(bearing).map(([s,v])=>[s,[...v]])));
console.log('Inside B7 boxes',intrusions,'unconnected faces',loose.length,[...new Set(loose.map(f=>f.record.name))]);

// B7 rails are not in the box list. Include the 60 mm sloping sections
// from court-trial as a separate check by shearing into their local boxes.
const {u,v0,v1,y0,rise}=survey.upper;
const rails=[[-3.05,4.65,4.2,1.05,79.68],[-3.05,4.65,4.2,1.05,82.54],...survey.bridgeRails,[v0,y0,v1,y0+rise,u,true]];
const railHits=new Set();
for(const [x,y,X,Y,z,swap] of rails){
  const boundary=new Box3(vec(x,-.03,z-.03),vec(X,.03,z+.03));
  const broad=new Box3(vec(x,min(y,Y)-.03,z-.03),vec(X,max(y,Y)+.03,z+.03));
  if(swap)for(const p of [broad.min,broad.max])[p.x,p.z]=[p.z,p.x];
  for(const r of records)if(broad.intersectsBox(r.box))for(const f of r.list)if(broad.intersectsBox(f.box)){
    const t=new Triangle(...f.pts.map(p=>{
      const i=swap?p.z:p.x;
      return vec(i,p.y-y-(i-x)*(Y-y)/(X-x),swap?p.x:p.z);
    }));
    if(boundary.intersectsTriangle(t))railHits.add(r.name);
  }
}
console.log('Sloping rails',rails.length,'hits',railHits);

// All distinct continuous branches in B7. Conservatively enclose each line
// in its rectangular sweep. On stairs use the entire 0 to 7.2 m rise.
const runs=[
  [0,0,[[0,-3],[0,22],[-1.41,28],[-1.41,41.3],[4.7,41.3],[4.7,54.1],[0,54.1],[0,69],[0,75.58],[8.2,75.58],[8.2,90],[8.2,104.6],[0,104.6],[0,116],[0,136.2]]],
  [0,0,[[0,2],[-1.41,28],[-1.41,40.77],[4.8,40.77],[4.8,33.9]]],
  [0,0,[[-.75,105.2],[-.75,96.7]]],[0,0,[[-1.61,75.58],[-1.61,88.2]]],
  [0,0,[[0,40.9],[-1.25,40.9],[-1.25,48.32]]],[0,0,[[4.7,41.3],[4.7,53.1],[5.5,53.1],[5.5,55.77]]],
  [0,0,[[0,67],[0,75.55],[5.86,75.55],[5.86,81.13]]],
  [0,7.2,[[5.86,81.13],[-4.26,81.13],[-4.26,85.52],[2.6,85.52],[2.6,91.6]]],
  [7.2,7.2,[[2.6,91.6],[1.66,94.3],[2.6,98],[2.6,111.12],[5.54,111.12],[5.54,123.54],[2.6,123.54],[2.6,127.47]]],
  [7.2,7.2,[[14.3,123.54],[-.65,123.54],[-.65,126.3]]],
  [7.2,7.2,[[2.6,127.47],[5.85,127.47]]],
  [0,7.2,[[5.85,127.47],[14.66,127.47],[14.66,131.5],[2.3,131.5],[2.3,136.2]]]
];
function sweep(radius){
  const hits=new Set();let n=0;
  for(const [bottom,top,path] of runs)for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[X,Z]=path[j];n++;
    const B=new Box3(vec(min(x,X)-radius,bottom,min(z,Z)-radius),vec(max(x,X)+radius,top+2.6,max(z,Z)+radius));
    for(const r of records)if(B.intersectsBox(r.box)&&r.list.some(f=>B.intersectsTriangle(f.t)))hits.add(r.name);
  }
  return {n,hits:[...hits]};
}
console.log('Path',sweep(1.2));
assert(sweep(1.7).hits.length,'Displaced square missed obstructions');

// Tiny static visibility estimate. Only test pixels covered by a kit face.
// Store nearest hit for each kit separately, then test the same camera ray
// against boxes and rail sections. No lighting, AA, texturing or page.
function tree(items){
  const box=new Box3();
  for(const r of items)box.union(r.box);
  const size=box.getSize(vec());
  if(items.length<=6)return {box,items};
  const d=size.x>size.y&&size.x>size.z?'x':size.y>size.z?'y':'z';
  const mid=i=>i.box.min[d]+i.box.max[d];
  items.sort((a,b)=>mid(a)-mid(b));
  const i=items.length>>1;
  return {box,kids:[tree(items.slice(0,i)),tree(items.slice(i))]};
}
const scene=tree([...hosts]);
const railBoxes=rails.map(([lo,y,hi,Y,z,swap])=>({
  box:new Box3(vec(lo,-.03,z-.03),vec(hi,.03,z+.03)),slope:(Y-y)/(hi-lo),lo,y,swap
}));
function blocked(origin,direction,distance){
  ray.set(origin,direction);
  const hit=box=>ray.intersectBox(box,a)&&a.distanceToSquared(origin)<distance**2;
  function inside(node){
    if(!node.box.containsPoint(origin)&&!hit(node.box))return false;
    return node.items?node.items.some(r=>hit(r.box)):node.kids.some(inside);
  }
  if(inside(scene))return true;
  for(const {box,slope,lo,y,swap} of railBoxes){
    const x=swap?origin.z:origin.x,d=swap?direction.z:direction.x;
    b.set(x,origin.y-y-slope*(x-lo),swap?origin.x:origin.z);
    c.set(d,direction.y-slope*d,swap?direction.x:direction.z);
    if(ray.set(b,c).intersectBox(box,a)&&a.distanceToSquared(b)<distance**2*c.lengthSq())return true;
  }
  return false;
}
function kitHit(o,d,limit){
  ray.set(o,d);
  for(const r of records)if(ray.intersectsBox(r.box))for(const f of r.list)
    if(ray.intersectTriangle(...f.pts,false,a)&&a.distanceToSquared(o)<limit**2)return r.name;
  return null;
}
let groundChecks=0,roofChecks=0;
const upRay=vec(0,1,0),walk=runs[0][2];
for(let i=1;i<walk.length;i++){
  const [x,z]=walk[i-1],[X,Z]=walk[i],l=Math.hypot(X-x,Z-z),n=Math.ceil(l*4);
  for(let k=0;k<=n;k++)for(const offset of [-1.8,0,1.8]){
    const o=vec(x+(X-x)*k/n+offset*(Z-z)/l,.07,z+(Z-z)*k/n-offset*(X-x)/l);
    assert(!kitHit(o,upRay,2.78),'B7 clearance at '+o.toArray());
    groundChecks++;
  }
}
for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){
  assert(!kitHit(vec(.15+.2*i,7.26,92.7+.2*j),upRay,4.14));
  roofChecks++;
}
console.log('B7 clearance, roof',groundChecks,roofChecks);
const rad=PI/180,W=640,H=360;
const cameras=Object.entries(survey.views).map(([key,{x,y,z,yaw,pitch,fov}])=>
  [key,vec((x-U)*cs-(z-V)*sn,y-10,(x-U)*sn+(z-V)*cs),yaw-angle/rad,pitch,fov]);
// Preserve the B7 intended sightlines separately from in-frame visibility.
let sight=0,open=0,newBlocks=0;
function samples(key,n,m,target){
  const eye=cameras.find(c=>c[0]===key)[1];let kept=0;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const d=vec(...target(i,j)).sub(eye),L=d.length();
    sight++;d.normalize();
    if(blocked(eye,d,L-.055))continue;
    open++;
    const hit=kitHit(eye,d,L);
    if(hit)newBlocks++;else kept++;
  }
  console.log('Sight',key,kept,'/',n*m);
}
samples('courtNorth',33,9,(i,j)=>[-5.4+.55*i,.15+.26*j,75.58]);
samples('courtFirst',16,13,(i,j)=>[4.05+.21*i,.1+.4*j,56.8]);
samples('courtTurn',24,4,(i,j)=>[4.2-(i+.5)*7.25/24,(i+1)*.15+.04,[79.61,80.25,81.18,82.3][j]]);
samples('courtStair',12,3,(i,j)=>[-3.05+(i+.5)*.31,3.6+.15*(i+1)+.04,[84.11,85,86.2][j]]);
samples('courtTurn',15,1,i=>[-3.8+.25*i,11.09,90.76]);
samples('courtRoof',23,1,i=>[-3.8+.2*i,10.45,121.8]);
for(const v of [99.06,97.96])samples('courtSouth',38,22,(i,j)=>[-2.6+.1*i,.05+.1*j,v]);
console.log({sight,open,newBlocks});
assert.equal(newBlocks,0);
// Extra local witnesses, in addition to the B7 camera list.
cameras.push(['teaCustomer',vec(11.0594,1.26,70.92),-90,-7,68],['repairCustomer',vec(-4.265,1.55,74),180,-14,66],
  ['sewingLook',vec(5.54,8.7,116.021),-90,13,66],['roofLook',vec(2.6,8.7,99.34),90,7,66],
  ['northToe',vec(0,1.55,8.75),-90,20,66],['teaToe',vec(8.2,1.55,75.58),0,9,66]);
const WN=W*H,depths=[0,1,2].map(()=>new Float64Array(WN)),owners=[0,1,2].map(()=>new Int32Array(WN));
const peak={},loss=[],observed=new Set();
for(const [key,eye,yaw,pitch,fov] of cameras){
  const y=yaw*rad,p=pitch*rad,F=H*.5/Math.tan(fov*rad*.5);
  const right=vec(cos(y),0,-sin(y)),front=vec(-sin(y)*cos(p),-sin(p),-cos(y)*cos(p)),up=vec().crossVectors(right,front);
  const dir=vec(),offset=vec(),tmp=vec();
  const each={};
  for(const z of depths)z.fill(0);
  function project(P){
    offset.subVectors(P,eye);
    const z=offset.dot(front);
    if(z<=.05)return null;
    return [W*.5+F*offset.dot(right)/z,H*.5-F*offset.dot(up)/z,1/z];
  }
  for(const f of faces){
    if(f.t.getNormal(tmp).dot(offset.subVectors(eye,f.pts[0]))<=0)continue;
    const points=f.pts.map(project);
    if(points.includes(null))continue;
    const [[x,y,z],[X,Y,Z],[s,t,u]]=points;
    const l=max(0,Math.ceil(min(x,X,s)-.5)),r=min(W-1,Math.floor(max(x,X,s)-.5));
    const lo=max(0,Math.ceil(min(y,Y,t)-.5)),hi=min(H-1,Math.floor(max(y,Y,t)-.5));
    if(l>r||lo>hi)continue;
    const area=(X-x)*(t-y)-(s-x)*(Y-y);
    if(abs(area)<1e-14)continue;
    const at=owners[f.record.kit],depth=depths[f.record.kit];
    for(let j=lo;j<=hi;j++)for(let i=l;i<=r;i++){
      const v=((i+.5-x)*(t-y)-(j+.5-y)*(s-x))/area;
      const w=((j+.5-y)*(X-x)-(i+.5-x)*(Y-y))/area;
      if(v<0||w<0||v+w>1)continue;
      const q=z+(Z-z)*v+(u-z)*w,k=j*W+i;
      if(q>depth[k]){depth[k]=q;at[k]=f.i}
    }
  }
  function count(z,other,id){
    if(!z)return;
    const r=faces[id].record;
    if(blocked(eye,dir,dir.length()/z-1e-6))return;
    const info=each[r.site]??={visible:0,lost:0,ink:0,lostInk:0};
    const ink=+(/_rice$|Up_pine$/.test(r.name));
    if(other>z){info.lost++;info.lostInk+=ink}
    else{info.visible++;info.ink+=ink}
  }
  const [leafZ,signZ,pavingZ]=depths;
  for(let k=0;k<WN;k++)if(signZ[k]||leafZ[k]||pavingZ[k]){
    dir.copy(front).addScaledVector(right,(k%W+.5-W*.5)/F).addScaledVector(up,(H*.5-(k/W|0)-.5)/F);
    count(signZ[k],max(leafZ[k],pavingZ[k]),owners[1][k]);
    count(leafZ[k],max(signZ[k],pavingZ[k]),owners[0][k]);
    count(pavingZ[k],max(signZ[k],leafZ[k]),owners[2][k]);
  }
  const report=[];
  for(const [name,r] of Object.entries(each)){
    if(r.visible)observed.add(name);
    if(r.visible>(peak[name]?.visible??0)&&Object.hasOwn(survey.views,key))peak[name]={key,...r};
    if(r.lost)loss.push({key,name,...r});
    report.push(name+' '+r.visible+(name.startsWith('Sign')?' ('+r.ink+')':''));
  }
  console.log(key,report.join(', ')||'none');
}
console.log('Peak samples per site',peak,'cross-occlusion',loss);
console.log('Missing from standard eyes',[...observed].filter(k=>!peak[k]));
assert.deepEqual(observed,new Set(records.map(r=>r.site)),'No visible sample from any eye');
assert.equal(loss.reduce((n,r)=>n+r.lostInk,0),0,'Detail from another kit covers a sign mark');
assert.equal(intrusions.size+loose.length+railHits.size+sweep(1.2).hits.length,0);
