// City 8, T-012. Read saved plans, then compare against the unmodified source world.
// No model, page or study files are emitted. --plan skips even the current world.
import {readFileSync} from 'node:fs';
import {area,apart,ext,intersect,rect,sub,dot,cross,pairs,distance} from './campus-west-mesh.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../../research/'+n+'.json',import.meta.url),'utf8'));
const {existing:e,proposed:p,figures:f}=read('edge-section'), b=read('edge-blocks-b6');
const {hypot,sin,cos,abs,min,max}=Math;
const [X,Z]=b.origin,[hx,hz]=f.hit,yaw=-Math.atan2(hz-Z,hx-X),C=cos(yaw),S=sin(yaw);
const world=([u,v])=>[X+C*u+S*v,Z-S*u+C*v], local=([x,z])=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)];
const rotate=(x,z,a,w,d)=>rect(-w/2,w/2,-d/2,d/2).map(([u,v])=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]);
const plan=t=>rect(t.u,t.U,t.v,t.V).map(world),cycle=q=>[...q,q[0]];
const from=(q,[a,b])=>{
  const u=sub(b,a),v=sub(q,a),t=min(1,max(0,dot(u,v)/(dot(u,u)||1)));
  return hypot(v[0]-t*u[0],v[1]-t*u[1]);
};
function gap([a,b],[c,d]){
  const u=sub(b,a),v=sub(d,c),p=sub(c,a),k=cross(u,v);
  if(k&&[cross(p,u)/k,cross(p,v)/k].every(t=>t>=0&&t<=1))return 0;
  return min(from(a,[c,d]),from(b,[c,d]),from(c,[a,b]),from(d,[a,b]));
}
const near=(q,r)=>min(...pairs(q).flatMap(i=>pairs(r).map(j=>gap(i,j))));
const overlap=(q,r)=>apart(ext(q),ext(r))?0:abs(area(intersect(q,r)));
const sum=q=>q.reduce((s,x)=>s+x,0),extent=q=>ext(q.flatMap(plan));
// B6 serializes paved beds only when u≥224. Include the two western beds
// from edge-blocks.mjs as well. Each row sits entirely inside one bed.
const beds=[{id:'orchard',u:46,U:120,v:134,V:193},{id:'stock',u:217,U:281,v:-187,V:-63}];
const grounds=[...b.plots,...b.yards],fields=[...grounds,...b.lanes,...b.paths,...b.paving,...beds];
const strip=rect(f.outer,f.outer+24,7251,7797);
const cuts=grounds.map(t=>[t.key||t.name,overlap(plan(t),strip)]).filter(([,s])=>s>.0001);
const mouths=b.mouths.map(q=>{
  // B6 fan 012 and 023, first triangle's high side is 12 and second's low side 03.
  const [a,c,d,h]=q.map(world);
  const slope=(p,r,s)=>21*distance(r,s)/abs(cross(sub(p,r),sub(s,r)));
  return {z:(a[1]+h[1])/2,width:h[1]-a[1],grades:[slope(a,c,d),slope(d,a,h)]};
});
function section(z){
  let runs=[];
  for(const t of b.boxes.filter(t=>t.enclosed&&t.y<=1.5&&t.Y>1.5)){
    const xs=pairs(cycle(plan(t))).filter(([[,a],[,b]])=>(a<z)!==(b<z))
      .map(([[x,v],[y,w]])=>x+(z-v)*(y-x)/(w-v));
    if(xs.length===2&&max(...xs)<500)runs.push([min(...xs),max(...xs)]);
  }
  const span=[];
  for(const [a,c] of runs.sort(([u],[v])=>u-v)){
    if(!span.length||span.at(-1)[1]+1e-6<a)span.push([a,c]);
    else span.at(-1)[1]=max(span.at(-1)[1],c);
  }
  const built=sum(span.map(([u,v])=>v-u)),outer=(span.at(-1)?.[1]??f.outer)-f.outer;
  return [z,outer,built];
}
const sections=b.tests.sections.map(t=>section(t.z));
const store=b.plots.find(t=>t.key==='E2'),pond=b.paving.find(t=>t.id==='pond');
const lat=p.lateral.map(local),[,[a,v],[u,V]]=lat;
const lower=at=>a+(u-a)*(at-v)/(V-v);
const y0=max(v,store.v),y1=min(V,store.V);
const inside=y1>y0&&[lower(y0),lower(y1)].every(x=>x>store.u&&x<store.U);
const drain={lateral:lat,store,underStore:inside?hypot(lower(y1)-lower(y0),y1-y0):null,
  pond,miss:min(...pairs(cycle(plan(pond))).map(s=>from(p.outfall,s)))};
const bounds={grounds:extent(grounds),fields:extent(fields),
  crowns:ext(b.trees.flatMap(([u,v,h,d])=>{const [x,z]=world([u,v]);return [[x-d/2,z-d/2],[x+d/2,z+d/2]]}))};
const report={plan:{bounds,verge:cuts,vergeArea:sum(cuts.map(t=>t[1])),mouths,sections,
  sectionDelta:max(...sections.map(([,x,h],i)=>max(abs(h-b.tests.sections[i].built),abs(x-b.tests.sections[i].outer)))),
  drain,grades:pairs(b.profile).map(([[x,y],[u,v]])=>100*(v-y)/(u-x))}};
const print=()=>console.log(JSON.stringify(report,(_,t)=>typeof t==='number'?+t.toFixed(5):t,2));
if(process.argv.includes('--plan')){print();process.exit(0);}

// Read actual City 8. No replay of the replacement B6 draw list.
const {load}=await import('./load.mjs');
const {world:w,W,VERT,INDEX,MESH,height}=await load('city',8);
const {T,P,H}=w,{rail}=H,hub=T.V[63],axis=p.roads[0].path;
const roads=[...T.E.values()].filter(t=>t.a===63||t.b===63).map(t=>{
  const id=t.a===63?t.b:t.a,{x,z}=T.V[id];
  return {id,x,z,kind:t.kind,cells:t.cells,mouths:t.mouths??[]};
});
const maxShift=(q,r)=>q.length===r.length?max(...q.map((a,i)=>distance(a,r[i]))):null;
const gates=P[32].publicPark.gates.filter(([x])=>x>305);
const shops=w.retail.filter(q=>q.x>33&&q.x<306&&q.z>7559&&q.z<7785);
const fronts=w.retail.filter(q=>q.x>290&&q.z>7559&&q.z<7770).map(({id,use,x,z})=>{
  const t=e.frontages.find(r=>r.id===id&&r.use===use);
  return {id,use,x,z,delta:t?distance([x,z],[t.x,t.z]):null};
});
const plots=w.log.plots.filter(([x,z])=>x>=0&&z>=7540).map(t=>rotate(...t));
const atlas=w.log.plots.map(t=>rotate(...t)).filter(q=>!apart(ext(q),[[270,860],[7250,7810]]));
const outer=max(...plots.flat().map(([x])=>x));
const plotsTouching=atlas.filter(q=>fields.some(t=>overlap(plan(t),q)>.001)).length;
const crossings=b.crossings.map(([z,width],i)=>{
  const path=[[X-18.4,z],[f.outer,z]];
  const obstacles=[];
  for(const [m,x,y,v,a,l,h,d] of w.solids){
    if(x<=X-18.4||x>f.outer+5||abs(v-z)>30||y>13||y+h<=10.17)continue;
    const dist=m==='pine'||m==='leaf'?from([x,v],path)-max(l,d)/2:
      near(path,cycle(rotate(x,v,a,l,d)));
    obstacles.push({m,x,v,y,gap:dist-width/2});
  }
  const nearest=obstacles.sort((a,b)=>a.gap-b.gap)[0],delta=nearest?.gap-p.crossings[i].edgeGap;
  return {z,width,nearest,delta,floor:[-14,-13,13,14].map(u=>W.floor(X+u,z,10.4,.08))};
});
report.context={hub:[hub.x,hub.z],shift:distance([hub.x,hub.z],b.origin),roads,
  parkGates:gates,gateShift:maxShift(gates,e.parkGates),shops:shops.length,fronts,plots:plots.length,
  housingMaxX:outer,plotsTouching,atlasPlots:atlas.length,crossings,
  floor:[0,13,14,15.75,16,20,28,39.7].map(u=>[u,W.floor(X+u,Z,10.4,.08)]),
  base:height(hx,hz)};
const track=rail.xz.filter(([,z])=>z>7170&&z<7880);
const piers=w.solids.filter(([m,x,y,z,a,l,h,d])=>m==='splay'&&x>370&&z>7200&&z<7850&&abs(d-8.84)<.001)
  .map(([,x,y,z,a,l,h,d])=>({x,z,cap:rotate(x,z,a,l,d),shaft:rotate(x,z,a,1.9,2.6),
    shaftPresent:w.solids.some(([m,u,,v,g,j,,k])=>m==='box'&&u===x&&v===z&&j===1.9&&k===2.6&&abs(sin(g-a))<.0001)}))
  .sort((a,b)=>a.z-b.z);
const sep=(path,w,part)=>min(...piers.map(t=>near(path,cycle(t[part]))))-w/2;
const nearestFootprint=q=>min(...q.map(t=>near(track,cycle(plan(t)))))-rail.half;
let soffit=Infinity;
for(const tag of ['steel','deck']){
  const m=MESH[tag];
  for(let i=m.first;i<m.first+m.count;i++){
    const j=INDEX[i]*6;
    if(abs(VERT[j]-hx)<18&&abs(VERT[j+2]-hz)<22)soffit=min(soffit,VERT[j+1]);
  }
}
function paving(x){
  const u=(x-X)/C,[[a,y],[c,v]]=pairs(b.profile).find(([[l],[h]])=>u>=l&&u<=h);
  return 10.15+y+(v-y)*(u-a)/(c-a);
}
const maxPaving=max(paving(hx-12),paving(hx+12));
report.rail={points:track.length,half:rail.half,shift:maxShift(track,e.rail),pierCount:piers.length,
  missingShafts:piers.filter(t=>!t.shaftPresent).length,capShift:maxShift(piers.flatMap(t=>t.cap),e.piers.flatMap(t=>t.cap)),
  shaft:sep(axis,12,'shaft'),cap:sep(axis,12,'cap'),straight:sep(e.old,12,'cap'),duct:sep(p.duct,p.ductWidth,'shaft'),
  soffit,maxPaving,headroom:soffit-maxPaving,plotGap:nearestFootprint(b.plots),yardGap:nearestFootprint(b.yards),
  gapToWalk:bounds.grounds[0][0]-f.outer};
const objs=[];
for(const [m,x,y,z,a,l,h,d] of w.solids){
  const r=hypot(l,d)/2;
  if(x+r<f.outer||x-r>860||z+r<7250||z-r>7810||y+h<=10||y>15.5)continue;
  if(!overlap(rotate(x,z,a,l,d),rect(f.outer,860,7250,7810)))continue;
  const q=rotate(x,z,a,l,d);
  objs.push({m,x,y,z,l,h,d,intersects:fields.filter(t=>overlap(q,plan(t))>.001).map(t=>t.key||t.name||t.id),
    inLane:near(cycle(q),axis)<6,rail:abs(H.project(rail,[x,z]).off)<6&&['box','splay'].includes(m)});
}
const concerns=objs.filter(t=>t.intersects.length||t.inLane);
report.objects={nearby:objs.length,rail:objs.filter(t=>t.rail).length,overlaps:concerns.length,first:concerns.slice(0,8),
  other:objs.filter(t=>!t.rail).slice(0,6)};
print();
