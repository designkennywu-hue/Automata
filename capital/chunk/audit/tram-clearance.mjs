// node chunk/audit/tram-clearance.mjs [--seed=8] [--all] [--strict] [--former-sites]
// Rail clearance, using the same timetable and heading function as main.js.
// Each timetable interval is a straight translation with a constant yaw.
// Sweep both body and wider roof continuously to each end, including both
// headings at corners. There is no yaw interpolation between intervals in play.
// These are conservative car envelopes. A conflict is a clearance intrusion,
// not proof of contact with an individual panel or an animated passenger.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {along} from '../../src/roads.js';

const args=process.argv.slice(2),seed=Number(args.find(s=>s.startsWith('--seed='))?.slice(7)??8);
assert(Number.isSafeInteger(seed),'Expected integer seed');
const {world:w,VERT,INDEX,MESH,prowl:{PROWL}}=await load('oldtown',seed);
const {tables,movers}=w.traffic,D=w.data;
const former=args.includes('--former-sites'),original={wine:[-50,6646],pottery:[-68,6656]};
const pos=p=>p.map(x=>x.toFixed(3)).join(', ');
const cells=new Map(),bounds=new Map(),sweeps=[];
const cell=(x,z)=>x+z*100000;
const bin=x=>Math.floor(x/8);
const trams=movers.filter(m=>m.mesh.startsWith('ringtram'));
const cars=new Set(trams.map(m=>m.s));
assert(cars.size&&new Set(trams.map(m=>m.path)).size===1,'Missing or changed tram line');
const car=trams[0],T=tables[car.path];
assert(T.closed&&car.v>0,'Expected a closed tram route');
const pieces=trams.filter(m=>m.s===car.s);
for(const s of cars){
  const parts=trams.filter(m=>m.s===s);
  assert.deepEqual(parts.map(m=>m.mesh).sort(),pieces.map(m=>m.mesh).sort(),'Incomplete tram');
  for(const m of parts){
    assert(m.off===car.off&&m.v===car.v&&m.dir===car.dir&&m.y===car.y,'Different tram trajectories');
    assert.deepEqual(m.size,car.size,'Different car sizes');
  }
}

// Match the dimensional adjustment in place() after the room shader edits.
// The small change is important for sign arms and the ends of curved stops.
// This checks the fixed pose. Wind, pedestrian limbs and traffic are excluded.
function expansion(j){
  const f=D[j+7],m=f&15,x=D[j+4],y=D[j+5],z=D[j+6],seed=D[j+11];
  if((f&8192)||(m===7&&(f&64)&&seed>=64&&seed<72)||
      m===6||m===8||m===10||m===14||m===13||m===3||(x===1&&y===1&&z===1))return 0;
  const t=seed*7.313+x*.617+y*.291+z*.473;
  return t-Math.floor(t);
}
// Use indexed vertices, including the overhanging roof. Include every
// moving instance in the line's widest dimension, even if its tint varies.
function extent(mesh){
  if(bounds.has(mesh))return bounds.get(mesh);
  const {first,count}=MESH[mesh],lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
  for(let j=first;j<first+count;j++)for(let k=0;k<3;k++){
    const v=VERT[INDEX[j]*6+k];
    lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);
  }
  const box={lo,hi};
  bounds.set(mesh,box);
  return box;
}
const profiles=['body','roof'].map(name=>{
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
  for(const m of pieces.filter(m=>m.mesh.endsWith('roof')===(name==='roof'))){
    const g=extent(m.mesh),rows=w.draws.filter(d=>d.mover&&d.mesh===m.mesh);
    assert.equal(rows.reduce((n,r)=>n+r.count,0),cars.size,'Invalid drawable tram count');
    for(const r of rows)for(let j=r.first*12;j<(r.first+r.count)*12;j+=12){
      const e=expansion(j);
      for(let k=0;k<3;k++){
        const size=D[j+4+k]+(k===1?.01:.03)*e;
        lo[k]=Math.min(lo[k],size*g.lo[k]);hi[k]=Math.max(hi[k],size*g.hi[k]);
      }
    }
  }
  assert(lo.every(Number.isFinite),'Missing '+name);
  console.log(name,'full dimensions in m',pos(hi.map((v,i)=>v-lo[i])));
  return {name,lo,hi};
});
let distance=0,segments=0,minY=Infinity,maxY=-Infinity;
function at(s){
  const a=[];
  along(T,s,car.off,car.dir,a);
  a[1]+=car.y;
  return a;
}
for(let i=1;i<T.s.length;i++){
  const s0=T.s[i-1],s1=i===T.s.length-1?T.L:T.s[i],ds=s1-s0;
  if(ds===0)continue;
  assert(ds>0,'Non-monotonic timetable');
  // Two interior points avoid reading next segment's orientation at the knot.
  const a=at(s0+ds*.25),b=at(s0+ds*.75);
  assert(Math.abs(a[1]-b[1])<1e-6&&a[3]===b[3],'Nonlinear or graded route interval '+i);
  const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,z=(a[2]+b[2])/2,c=Math.cos(a[3]),s=Math.sin(a[3]);
  const half=Math.hypot(b[0]-a[0],b[2]-a[2]);
  distance+=2*half;segments++;
  for(const g of profiles){
    const lo=[g.lo[0],g.lo[1],g.lo[2]-half],hi=[g.hi[0],g.hi[1],g.hi[2]+half];
    const dx=Math.max(-lo[0],hi[0]),dz=Math.max(-lo[2],hi[2]);
    const ex=Math.abs(c)*dx+Math.abs(s)*dz,ez=Math.abs(s)*dx+Math.abs(c)*dz;
    minY=Math.min(minY,y+lo[1]);maxY=Math.max(maxY,y+hi[1]);
    const q={i,x,y,z,c,s,lo,hi,half,s0,ds,ex,ez,profile:g};
    sweeps.push(q);
    for(let X=bin(x-ex);X<=bin(x+ex);X++)for(let Z=bin(z-ez);Z<=bin(z+ez);Z++){
      const k=cell(X,Z);
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push(q);
    }
  }
}
console.log('Old Town seed',seed,cars.size,'cars,',segments,'segments,',distance.toFixed(2),
  'm per circuit,',(T.L/car.v).toFixed(2),'s at unit traffic speed');

// Clip the rendered static triangle against each moving part's swept prism.
// Keeping a point on the clipped polygon gives an actual place to inspect.
function clip(poly,k,limit,sign){
  const next=[];
  let a=poly.at(-1);
  for(const b of poly){
    const da=sign*(a[k]-limit),db=sign*(b[k]-limit);
    if((da<0)!==(db<0))next.push(a.map((v,i)=>v+(b[i]-v)*da/(da-db)));
    if(db>=0)next.push(b);
    a=b;
  }
  return next;
}
function intrusion(q,tri){
  const {x,y,z,s,c,lo,hi}=q;
  let p=tri.map(([X,Y,Z])=>[(X-x)*c-(Z-z)*s,Y-y,(Z-z)*c+(X-x)*s]);
  for(let k=0;k<3;k++){
    if(!p.length)return;
    p=clip(p,k,lo[k],1);
    if(!p.length)return;
    p=clip(p,k,hi[k],-1);
  }
  if(!p.length)return;
  const [u,h,v]=p[0].map((_,k)=>p.reduce((a,b)=>a+b[k],0)/p.length);
  const hit=[x+u*c+v*s,y+h,z+v*c-u*s];
  // At constant direction, increasing path coordinate moves towards -local z.
  // Stay on this side of a heading discontinuity when replaying a contact.
  const t=q.half?Math.max(1e-7,Math.min(1-1e-7,.5-car.dir*v/(2*q.half))):.5;
  const travel=q.s0+t*q.ds;
  const seconds=((car.dir*(travel-car.s)%T.L)+T.L)%T.L/car.v;
  const [X,Y,Z,yaw]=at(car.s+car.dir*car.v*seconds);
  const U=hit[0]-X,V=hit[2]-Z,C=Math.cos(yaw),S=Math.sin(yaw);
  assert([U*C-V*S,hit[1]-Y,V*C+U*S].every((v,k)=>
    q.profile.lo[k]-1e-5<=v&&v<=q.profile.hi[k]+1e-5),
    'Replay missed reported contact on interval '+q.i);
  return {hit,seconds,part:q.profile.name,segment:q.i};
}
const issues=[],instances={},shopKeys=Object.keys(original);
const report=(label,source,contact)=>{
  const [x,y,z]=contact.hit;
  const area=label||((x>-85&&x<-40&&z>6631&&z<6668)?'Tram terraces':'elsewhere');
  issues.push({area,source,...contact});
};
const ownedBy=d=>w.interiors.find(f=>shopKeys.includes(f.type)&&d.tenant&&Math.hypot(f.x-d.x,f.z-d.z)<.05);
function shift(f){
  if(!former||!f)return [0,0];
  return [original[f.type][0]-f.x,original[f.type][1]-f.z];
}
if(former)console.log('Reconstruction only. Current shop meshes translated to their former centres.');
for(const draw of w.draws){
  if(draw.mover||draw.mesh==='land')continue;
  const site=ownedBy(draw),[dx,dz]=shift(site);
  if(former&&!site)continue;
  const label=site?.type||(draw.tenant?'street additions':null);
  const mesh=draw.mesh,{first,count}=MESH[mesh],{lo,hi}=extent(mesh);
  if(label)instances[label]=(instances[label]||0)+draw.count;
  for(let j=draw.first*12;j<(draw.first+draw.count)*12;j+=12){
    const x=D[j]+dx,y=D[j+1],z=D[j+2]+dz,extra=expansion(j);
    const W=D[j+4]+.03*extra,H=D[j+5]+.01*extra,L=D[j+6]+.03*extra;
    if(y+Math.min(H*lo[1],H*hi[1])>maxY||y+Math.max(H*lo[1],H*hi[1])<minY)continue;
    const c=Math.cos(D[j+3]),s=Math.sin(D[j+3]);
    const cx=x+c*W*(lo[0]+hi[0])/2+s*L*(lo[2]+hi[2])/2;
    const cz=z-s*W*(lo[0]+hi[0])/2+c*L*(lo[2]+hi[2])/2;
    const ex=(Math.abs(W*c)*(hi[0]-lo[0])+Math.abs(L*s)*(hi[2]-lo[2]))/2;
    const ez=(Math.abs(W*s)*(hi[0]-lo[0])+Math.abs(L*c)*(hi[2]-lo[2]))/2;
    const candidates=new Set();
    for(let i=bin(cx-ex);i<=bin(cx+ex);i++)for(let k=bin(cz-ez);k<=bin(cz+ez);k++)
      for(const q of cells.get(cell(i,k))||[])
        if(Math.abs(q.x-cx)<=q.ex+ex&&Math.abs(q.z-cz)<=q.ez+ez)candidates.add(q);
    if(!candidates.size)continue;
    const vertex=i=>{
      const k=INDEX[i]*6,u=VERT[k]*W,v=VERT[k+2]*L;
      return [x+c*u+s*v,y+VERT[k+1]*H,z+c*v-s*u];
    };
    // Baked blocks can span several streets. Record a distinct witness at
    // each rail location instead of attributing a whole block to one wall.
    const baked=mesh.startsWith('ringbake'),seen=new Set();
    for(let i=first;i<first+count;i+=3){
      const a=vertex(i),b=vertex(i+1),e=vertex(i+2);
      if(Math.min(a[1],b[1],e[1])>maxY||Math.max(a[1],b[1],e[1])<minY)continue;
      const x0=Math.min(a[0],b[0],e[0]),x1=Math.max(a[0],b[0],e[0]);
      const z0=Math.min(a[2],b[2],e[2]),z1=Math.max(a[2],b[2],e[2]);
      for(const q of candidates){
        if(x0>q.x+q.ex||x1<q.x-q.ex||z0>q.z+q.ez||z1<q.z-q.ez||seen.has(q.i))continue;
        const contact=intrusion(q,[a,b,e]);
        if(!contact)continue;
        report(label,mesh+' #'+j/12,contact);
        seen.add(q.i);break;
      }
      if(seen.size&&!baked)break;
    }
  }
}
let markers=0;
for(const type of shopKeys){
  const f=w.interiors.find(g=>g.type===type);
  assert(f&&instances[type]>0,'No geometry for '+type);
  const [dx,dz]=shift(f);
  for(const m of f.property.fixtures){
    const p=[m.x+dx,m.y,m.z+dz];
    markers++;
    for(const q of cells.get(cell(bin(p[0]),bin(p[2])))||[]){
      const contact=intrusion(q,[p,p,p]);
      if(contact){report(type,'fixture '+m.role,contact);break;}
    }
  }
}
// A painted pad is low enough for a tram to pass straight over it. Also
// test the free landing disc up to the height of a docked Prowl.
if(!former){
  assert.deepEqual(w.infrastructure.map(p=>p.role).sort(),['charge','locker']);
  for(const pad of w.infrastructure){
    assert(pad.radius>=PROWL.radius&&pad.machines.includes('prowl'),'Invalid pad '+pad.id);
    for(const q of sweeps){
      const {x,y,z,s,c,lo,hi}=q;
      const U=pad.x-x,V=pad.z-z;
      // Bias contact just inside the clip volume to avoid round-off when
      // transforming the same edge back from world coordinates.
      const u=Math.max(lo[0]+1e-9,Math.min(hi[0]-1e-9,U*c-V*s));
      const v=Math.max(lo[2]+1e-9,Math.min(hi[2]-1e-9,V*c+U*s));
      const H0=Math.max(pad.y,y+lo[1]),H1=Math.min(pad.y+PROWL.stand+PROWL.radius,y+hi[1]);
      if(H0>H1||Math.hypot(u-(U*c-V*s),v-(V*c+U*s))>pad.radius)continue;
      const p=[x+u*c+v*s,(H0+H1)*.5,z+v*c-u*s];
      report('street additions','occupied '+pad.id,intrusion(q,[p,p,p]));
      break;
    }
  }
  console.log('Checked occupied pad discs',w.infrastructure.length);
}
console.log('Checked shop and street instances',instances,'and',markers,'fixture markers');
for(const area of new Set(issues.map(q=>q.area))){
  const group=issues.filter(q=>q.area===area);
  console.log(area,group.length,'clearance conflicts');
  for(const q of args.includes('--all')?group:group.slice(0,5))
    console.log(area,q.source,q.part,'at',pos(q.hit),'segment',q.segment,'first car',q.seconds.toFixed(4),'s');
}
// Existing unrelated scenery is listed separately. Strict mode includes it.
const local=issues.filter(q=>q.area!=='elsewhere');
console.log('Shop, street and Terraces conflicts',local.length,'all reported',issues.length);
process.exitCode=(args.includes('--strict')?issues:local).length?1:0;
