// ROOT=/path/to/capital node chunk/audit/party-support.mjs
// Exercise only two fit-outs. Coordinates stay in full-precision local metres.
// No whole-world scans, collision proxy boxes or camera work.
import {dirname,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const root=process.env.ROOT||resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const read=name=>import(pathToFileURL(resolve(root,'src',name+'.js')));
const {roomMeshes}=await read('chunk/room-mesh');
const {kit}=await read('chunk/room-kit');
const {workplace}=await read('chunk/workplaces');
const {VERT,INDEX,MESH}=await read('meshes');
roomMeshes();
const mm=x=>Math.round(x*1e6)/1000;
const near=(a,b)=>Math.abs(a-b)<1e-7;
const at=(o,x,z)=>near(o.x,x)&&near(o.z,z);
const above=(a,b)=>a.y-b.y;
const contacts=new WeakMap();
function triangles(o){
  if(contacts.has(o))return contacts.get(o);
  const {first,count}=MESH[o.mesh],c=Math.cos(o.a),s=Math.sin(o.a);
  const t=[],point=k=>{
    const j=INDEX[k]*6,u=o.w*VERT[j],v=o.d*VERT[j+2];
    return [o.x+c*u+s*v,o.z+c*v-s*u,o.y+o.h*VERT[j+1]];
  };
  for(let i=first;i<first+count;i+=3){
    const p=[point(i),point(i+1),point(i+2)],A=p[0],B=p[1],C=p[2];
    const cross=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);
    if(Math.abs(cross)<1e-14)continue;
    const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
    const du=((B[2]-A[2])*(C[1]-A[1])-(C[2]-A[2])*(B[1]-A[1]))/cross;
    const dv=((C[2]-A[2])*(B[0]-A[0])-(B[2]-A[2])*(C[0]-A[0]))/cross;
    t.push({p:cross>0?p:[A,C,B],up:cross<0,x0:Math.min(...xs),x1:Math.max(...xs),
      z0:Math.min(...zs),z1:Math.max(...zs),y:(x,z)=>A[2]+du*(x-A[0])+dv*(z-A[1])});
  }
  contacts.set(o,t);return t;
}
// Clip projected triangles. Their height difference is affine and reaches
// its minimum at a vertex of the shared polygon, including edge contacts.
function gap(a,b){
  const top=triangles(a).filter(t=>t.up),bottom=triangles(b).filter(t=>!t.up);
  let low=Infinity;
  for(const A of top)for(const B of bottom){
    if(A.x1<B.x0||B.x1<A.x0||A.z1<B.z0||B.z1<A.z0)continue;
    let polygon=B.p;
    for(let i=0;i<3&&polygon.length;i++){
      const [x,z]=A.p[i],[u,v]=A.p[(i+1)%3],next=[];
      const side=p=>(u-x)*(p[1]-z)-(v-z)*(p[0]-x);
      for(let j=0;j<polygon.length;j++){
        const P=polygon[j],Q=polygon[(j+1)%polygon.length],s=side(P),t=side(Q);
        if(s>=-1e-14)next.push(P);
        if(s*t<0)next.push([P[0]+(Q[0]-P[0])*s/(s-t),P[1]+(Q[1]-P[1])*s/(s-t)]);
      }
      polygon=next;
    }
    for(const [x,z] of polygon)low=Math.min(low,B.y(x,z)-A.y(x,z));
  }
  return low;
}
function room(type,jobSeed){
  const f={type,x:0,y:0,z:0,a:0,at:(x,z)=>[x,z],mark(){}};
  const S={biome:'city',type,jobSeed,plan:{},flip:1,H:3.36,partition:type==='party'?-.69:-.78,accent:[.4,.4,.4]};
  const K=kit(f,0,S);assert(workplace(f,S,K));
  const rows=[];
  for(const {mesh,rows:data} of K.groups.values())for(let i=0;i<data.length;i+=12){
    const [x,y,z,a,w,h,d]=data.slice(i,i+7);
    rows.push({mesh,x,y,z,a,w,h,d});
  }
  const dishes=rows.filter(o=>o.mesh==='inDish').sort(above),groups=new Map();
  for(const o of dishes){
    const k=[o.x,o.z,o.w,o.h,o.d,o.a].join(',');
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(o);
  }
  const stacks=[];
  for(const parts of groups.values()){
    if(parts.length<2)continue;
    const a=parts[0],pitch=-gap(a,a);
    const gaps=parts.slice(1).map((o,i)=>mm(gap(parts[i],o)));
    // Independent base check. A broad collision column can miss a thin shelf,
    // drain or serving tray. Check a real upward face under the foot.
    const bases=rows.filter(o=>['box','cyl'].includes(o.mesh)&&o.y<a.y&&
      Math.abs(o.y+o.h-a.y)<.1&&Math.abs(o.x-a.x)<=o.w/2&&Math.abs(o.z-a.z)<=o.d/2);
    const baseGap=Math.min(...bases.map(o=>gap(o,a)));
    stacks.push({at:[a.x,a.z].map(x=>+x.toFixed(5)),count:parts.length,pitch:mm(pitch),base:mm(baseGap),gaps});
  }
  return {rows,dishes,stacks,items:f.cleanup.items};
}
const faults=[];
function check(seed,part,value){
  if(!Number.isFinite(value)||Math.abs(value)>.02)faults.push({seed,part,mm:value});
}
const count={stacks:0,joins:0};
for(let seed=1;seed<=3;seed++){
  const {rows,dishes,stacks,items}=room('party',seed),quick=room('quick',seed);
  const summary={seed,party:stacks,quick:quick.stacks};
  for(const t of [...stacks,...quick.stacks]){
    count.stacks++;
    count.joins+=t.gaps.length;
    check(seed,'base '+t.at,t.base);
    for(const v of t.gaps)check(seed,'stack '+t.at,v);
  }
  const sink=dishes.find(o=>near(o.w,.266));
  const drain=rows.find(o=>o.mesh==='cyl'&&near(o.w,.058)&&near(o.y,.721));
  summary.sinkOffset=mm(Math.hypot(sink.x-drain.x,sink.z-drain.z));
  check(seed,'drain off centre',summary.sinkOffset);
  if(seed===1){
    const task=items.find(i=>i.id==='leftovers'),dish=dishes.find(o=>at(o,task.u,task.v));
    const fruit=rows.filter(o=>o.mesh==='inFruit'&&Math.hypot(o.x-dish.x,o.z-dish.z)<.18).sort(above);
    assert.equal(fruit.length,6);
    summary.fruit=fruit.map(o=>mm(gap(dish,o)));
    for(const g of summary.fruit)check(seed,'fruit',g);
    const ladle=dishes.find(o=>near(o.w,.084)),board=rows.find(o=>at(o,3.416,.234));
    summary.ladle=mm(gap(board,ladle));
    check(seed,'ladle to board',summary.ladle);
    const cabinets=rows.filter(o=>o.mesh==='box'&&near(o.z,.108)&&(near(o.w,.358)||near(o.w,.368)));
    summary.speakerJoints=[];
    for(const x of new Set(cabinets.map(o=>o.x))){
      const strips=cabinets.filter(o=>near(o.x,x)).sort(above);
      assert(strips.length>1);
      const offsets=strips.map((o,i)=>mm(o.y-(i?strips[i-1].y+strips[i-1].h:0)));
      offsets.forEach(g=>check(seed,'speaker',g));
      summary.speakerJoints.push(offsets);
    }
    assert.equal(summary.speakerJoints.length,2);
    const landing=quick.items.find(o=>o.id==='landing');
    const upper=quick.dishes.filter(o=>at(o,landing.u,landing.v)).at(-1);
    const broth=quick.rows.find(o=>o.mesh==='cyl'&&at(o,upper.x,upper.z)&&o.y>upper.y);
    summary.landing={topDish:mm(upper.y),liquidStart:mm(broth.y-upper.y),
      liquidTop:mm(broth.y+broth.h-upper.y),radius:mm(broth.w/2)};
    check(seed,'liquid centre to well',mm(broth.y-upper.y-upper.h*.27));
    const sticks=quick.rows.filter(o=>o.mesh==='box'&&near(o.w,.011)&&near(o.h,.011)&&near(o.a,.39));
    assert.equal(sticks.length,6);
    summary.sticks=sticks.map(o=>mm(Math.min(...quick.rows.filter(t=>t.mesh==='inHoop'&&
      near(t.y+t.h,o.y)&&Math.abs(t.x-o.x)<.03).map(t=>gap(t,o)))));
    summary.sticks.forEach(g=>check(seed,'chopstick to rim',g));
  }else if(seed===2){
    const cups=quick.rows.filter(o=>o.mesh==='inCup'&&near(o.w,.109));
    assert.equal(cups.length,2);
    summary.stems=cups.map(cup=>{
      const chain=quick.rows.filter(o=>o.mesh==='cyl'&&at(o,cup.x,cup.z)&&o.y<cup.y).sort(above);
      assert.equal(chain.length,2);
      return [mm(chain[1].y-chain[0].y-chain[0].h),mm(gap(chain[1],cup))];
    });
    summary.stems.flat().forEach(g=>check(seed,'glass',g));
  }
  if(seed!==2){
    const base=rows.find(o=>o.mesh==='box'&&near(o.w,.606)&&near(o.d,.567));
    const vessel=rows.find(o=>at(o,3.376,-.201)&&near(o.w,seed===1?.431:.324));
    // The cylinder primitive is open below. Test the flat foot plane.
    summary.hob=mm(seed===1?gap(base,vessel):vessel.y-base.y-base.h);
    check(seed,'induction plate',summary.hob);
  }
  console.log(JSON.stringify(summary));
}
console.log(JSON.stringify({...count,faults}));
if(count.stacks!==14||count.joins!==48||faults.length)process.exitCode=1;
