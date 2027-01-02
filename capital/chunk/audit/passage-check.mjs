// Run after staging. Reconstruct the private trial in the actual loader.
// No control changes. Every return is simulated, including pivots in place.
import assert from 'node:assert/strict';
import {Box3,Triangle,Vector3} from 'three';
import {root,frame,model} from './passage-model.mjs';
import {json,data,write,atlas} from './campus-join-model.mjs';
import {ranges} from './campus-east-check.mjs';
import {truth} from './truth.mjs';
const dir=root+'/after',spec=json(model(dir)),change=json(dir+'/changes.json');
process.env.ROOT=dir+'/capital';process.env.TMPDIR=root;
const {load}=await import('./load.mjs'),L=await load('city',8);
const {W,world:w,prowl:P,B,VERT:V,INDEX:I,MESH}=L,geo=truth(L),lit=truth(L,[],true);
const {abs,sin,cos,max,min,atan2,hypot}=Math;
const sites=[frame(1674),frame(1677)],diner=sites[0];
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const leases=data('research/campus-register.json').leases;
const report={sites:{},drives:{},lamps:[],panels:[],leases:0,issues:[]};
function check(ok,...args){if(!ok)report.issues.push(args)}
assert.deepEqual(w.lights,new Float32Array(spec.lights));
assert(w.data.slice(-spec.data.length).every((v,i)=>v===Math.fround(spec.data[i])));
for(const t of leases){
  const p=w.retail.find(a=>a.id===t.lease);
  if(p&&t.use===p.use&&distance(t.point,[p.x,p.z])<.001)report.leases++;
  else check(false,'address',t.lease,p?.use,p?.x,p?.z);
}
assert.equal(leases.length,117);
for(const t of diner.signs){
  const {k}=change.sites[1674].find(s=>s.tag==='original '+t.instance);
  const raw=spec.data.slice(k*12,k*12+12),p=diner.q.lease.signs.find(s=>s.index===t.index);
  const [u,v]=diner.local(raw[0],raw[2]);
  check(raw[7]===71&&raw[11]===p.slot&&hypot(u-p.next,v-p.d)<.001,'panel',t.index,u,v);
  report.panels.push({id:t.index,slot:raw[11],u,v});
}
const fixtures={inSeat:12,inCup:9,inDish:6,inShade:3};
for(const [name,n] of Object.entries(fixtures)){
  const q=change.sites[1674].filter(t=>t.mesh===name).length;
  check(q===n,'diner fittings',name,q);
}
for(const q of change.lamps){
  const back=lit.ray(q.at,[0,1,0],.15),hit=lit.ray(q.at,[0,-1,0],q.r);
  report.lamps.push({name:q.name,back:back?.t,down:hit?.t});
  check(back&&hit&&hit.t>.6,'lamp',q.name,back?.t,hit?.t);
}
for(const f of sites){
  const r=report.sites[f.id]={samples:0,low:99,high:0,head:null,blocked:0,doorSamples:0};
  const sample=(u,v,height)=>{
    const [x,z]=f.at(u,v),floor=W.floor(x,z,10.38,.05),A=geo.ray([x,10.38,z],[0,-1,0],.42);
    const H=geo.ray([x,10.28,z],[0,1,0],7),collider=W.solid(x,z,10.28,height);
    if(!A||abs(A.p[1]-floor)>.003||collider||H&&H.p[1]<height){
      if(!r.blocked)check(false,'blocked',f.id,u,v,floor,A?.p[1],!!collider,H?.p[1]);
      r.blocked++;
    }
    return {floor,H};
  };
  for(let i=0;i<60;i++)for(let j=0;j<130;j++){
    const u=f.lo+.05+i*.1,v=.05+j*.1;
    const {floor,H}=sample(u,v,13.628);
    if(floor<10.199){r.seams??=[]; r.seams.push([u,v,floor]);}
    r.samples++;r.low=min(r.low,floor);r.high=max(r.high,floor);
    if(H)r.head=min(H.p[1]-floor,r.head??Infinity);
  }
  for(const door of f.q.lease?.doors??[])for(let i=0;i<=10;i++)for(let j=0;j<7;j++){
    sample(door.clear[0]+.005+i*1.77/10,2.88+j*.11,12.4);
    r.doorSamples++;
  }
  check(!r.seams?.length,'surface crack',f.id,r.seams?.length);
  console.log(f.id,{...r,seams:r.seams?.slice(0,3)},r.seams?.length);
}
const camera=ranges(L,spec,atlas);
check(Math.max(...Object.values(camera.corrections))<.025,'camera');
report.camera=camera;
console.log('Static',report.leases,report.issues.slice(0,6));
const trialFirst=(w.data.length-spec.data.length)/12,nearby=[],last=new WeakMap();
const extent=new Box3(new Vector3(-625,10.01,5828),new Vector3(-200,12.52,5967));
for(const d of w.draws){
  if(d.first<trialFirst)continue;
  const id=d.first-trialFirst,{first,count}=MESH[d.mesh];
  assert.equal(spec.draws[id].mesh,d.mesh);
  const [x,y,z,a,W,H,D]=w.data.slice(d.first*12,d.first*12+7);
  const c=cos(a),s=sin(a);
  const vertex=k=>{
    const ix=I[k]*6,u=V[ix]*W,v=V[ix+2]*D;
    return new Vector3(x+c*u+s*v,y+V[ix+1]*H,z-s*u+c*v);
  };
  for(let k=first;k<first+count;k+=3){
    const T=new Triangle(vertex(k),vertex(k+1),vertex(k+2)),bounds=new Box3().setFromPoints([T.a,T.b,T.c]);
    if(bounds.intersectsBox(extent))nearby.push({bounds,T,id});
  }
}
const cut=change.sites[1674].find(t=>t.tag==='last jamb');
const test=diner.at(diner.lo-.15,7.025);
const buried=new Box3().setFromCenterAndSize(new Vector3(test[0],11.56,test[1]),new Vector3(.80,.36,.51));
assert(nearby.some(a=>a.id===cut.k&&buried.intersectsTriangle(a.T)),'positive control');
report.triangles=nearby.length;
const cargo=(p,r,many)=>{
  const prev=last.get(p),current=[];
  for(const side of [-1,1]){
    const pts=[];
    for(const x of [-.4,.4])for(const y of [.30,.66])for(const z of [side*1e-9,side*.51])
      pts.push(new Vector3(...P.at(p,[x,y,z])));
    const box=new Box3().setFromPoints(pts),i=current.push(box)-1;
    const swept=box.clone().union(prev?.[i]??box).expandByScalar(.003);
    for(const a of many)if(a.bounds.intersectsBox(swept)){
      r.candidates++;
      if(swept.intersectsTriangle(a.T))throw Error('load hit triangle '+a.id+' at '+p.p);
    }
    const {min:l,max:h}=swept;
    for(const [x,z] of [[l.x,l.z],[h.x,l.z],[l.x,h.z],[h.x,h.z],[(l.x+h.x)*.5,(l.z+h.z)*.5]]){
      if(W.solid(x,z,l.y,h.y))throw Error('load hit solid '+x+', '+z);
      r.columns++;
    }
    r.sweeps++;
  }
  last.set(p,current);
};
function drive(path,loaded,r){
  const start=path[0],[x,z]=start,h=W.floor(x,z,10.38,.05);
  const yaw=([x,z],[u,v])=>atan2(x-u,z-v);
  const p=P.createProwl([x,h+P.PROWL.stand,z],[0,0,0],yaw(start,path[1]),true),xy=()=>[p.p[0],p.p[2]];
  const region=new Box3().setFromPoints(path.flatMap(([x,z])=>[10,12.51].map(y=>new Vector3(x,y,z)))).expandByScalar(2);
  const many=nearby.filter(a=>a.bounds.intersectsBox(region));
  const pts=path.slice(1).concat(path.slice(0,-1).reverse());
  for(const [j,goal] of pts.entries()){
    let n=4500;
    while(n-->0){
      B.select(p.p);
      const pre=xy(),d=distance(pre,goal),f=d<.048?0:min(1,.12+2.5*d);
      P.prowl(p,{f,r:0,look:yaw(pre,goal),low:true,sport:false,jump:false},B,1/120);
      if(!p.grip||p.hit||!p.p.every(Number.isFinite))throw Error('loss of contact '+xy());
      const correction=hypot(p.p[0]-pre[0]-p.v[0]/120,p.p[2]-pre[1]-p.v[2]/120);
      if(correction>1e-7)throw Error('push '+correction+' at '+xy());
      for(const off of [-.45,.62]){
        const dir=P.ahead(p),q=p.p.map((x,i)=>x+dir[i]*off);
        if(P.wall(B,q,.4,p.floor))throw Error('wall at '+xy()+' near '+goal);
      }
      if(loaded)cargo(p,r,many);
      r.ticks++;
      const error=distance(xy(),goal);
      if(error<.048&&hypot(p.v[0],p.v[2])<.05){
        r.halts.push({point:xy(),error,floor:p.floor});
        if(j===path.length-2)r.far=error;
        break;
      }
    }
    if(n<0)throw Error('stall '+xy()+' toward '+goal);
  }
  r.back=distance(start,xy());
}
for(const [name,path] of Object.entries(change.paths))for(const loaded of [false,true]){
  const key=name+(loaded?'Loaded':''),r=report.drives[key]={loaded,ticks:0,halts:[],candidates:0,columns:0,sweeps:0};
  try{drive(path,loaded,r)}catch(e){r.failure=e.message;check(false,key,r.failure)}
  console.log(key,r.ticks,r.back,r.failure??'OK');
}
write(dir+'/local.json',report);
assert.deepEqual(report.issues,[]);
