import {join} from 'node:path';
import assert from 'node:assert/strict';
import {repo,work,baseline,survey,base,plan,X,Z,A,B,O,T,world,utils,save,preserved} from './junction-block-base.mjs';
const {distance,rect,pairs,sub,dot,ext,area,intersect}=utils;
process.env.ROOT=baseline();
const {load}=await import(join(repo,'chunk/audit/load.mjs'));
const {world:w,W,MESH,VERT,INDEX}=await load('city',8);
const {abs,min,max,hypot,cos,sin}=Math;
assert(distance([w.T.V[63].x,w.T.V[63].z],[X,Z])<.0001);
assert.deepEqual(w.P[32].publicPark.gates.filter(([x])=>x>305).map(p=>p.map(n=>+n.toFixed(5))),survey.existing.parkGates);
const shops=w.retail.filter(q=>q.x>290&&q.z>7559&&q.z<7770);
assert.equal(shops.length,5);
const fronts=shops.map(({id,use,x,z})=>{
  const t=survey.existing.frontages.find(r=>r.id===id&&r.use===use);
  assert(t&&distance([t.x,t.z],[x,z])<.0001,'Changed shop '+id);
  return {id,use,x,z};
});
const tracks=w.H.rail.xz.filter(([,z])=>z>7170&&z<7880);
assert.equal(tracks.length,survey.existing.rail.length);
assert(tracks.every((p,i)=>distance(p,survey.existing.rail[i])<.0001));
const gap=(p,a,b)=>{
  const u=sub(b,a),v=sub(p,a),t=min(1,max(0,dot(u,v)/(dot(u,u)||1)));
  return hypot(v[0]-t*u[0],v[1]-t*u[1]);
};
const crossings=plan.mouths.map(({name,z,width})=>{
  const a=[A-4.6,z],b=[O,z],near=[];
  for(const [mesh,x,y,t,r,l,h,d] of w.solids){
    if(abs(t-z)>28||x<284||x>O+15||y>13||y+h<=10.185)continue;
    if(mesh==='leaf'||mesh==='pine')near.push({mesh,x,y,t,d,h,gap:gap([x,t],a,b)-max(l,d)/2-width/2});
    else{
      const p=rect(-l/2,l/2,-d/2,d/2).map(([u,v])=>[x+u*cos(r)+v*sin(r),t+v*cos(r)-u*sin(r)]);
      const mask=rect(A-4.6,O,z-width/2,z+width/2);
      const corners=q=>pairs([...q,q[0]]);
      const dist=abs(area(intersect(mask,p)))>0?-1:min(...p.flatMap(t=>corners(mask).map(s=>gap(t,...s))),...mask.flatMap(t=>corners(p).map(s=>gap(t,...s))));
      near.push({mesh,x,y,t,d,h,gap:dist});
    }
  }
  const sites=near.sort((a,b)=>a.gap-b.gap);
  return {name,z,width,sites:sites.slice(0,6),tree:sites.find(q=>/leaf|pine/.test(q.mesh))};
});
const trees=base.trees.map(([u,v,h,d])=>{const [x,z]=world([u,v]);return {u,v,h,d,x,z}});
for(const [i,t] of crossings.entries()){
  const fan=plan.mouths[i].poly;
  const list=trees.map(q=>({...q,gap:min(...pairs([...fan,fan[0]]).map(s=>gap([q.x,q.z],...s)))-q.d/2}));
  t.proposed=list.sort((a,b)=>a.gap-b.gap)[0];
}
assert(crossings.every(t=>t.tree.gap>0&&t.sites[0].gap>0&&t.proposed.gap>0));
const lanes=[];
for(const [i,t] of w.traffic.tables.entries()){
  if(t.pts.length!==6||abs(t.pts[0]-X)>.0001||abs(t.pts[3]-X)>.0001)continue;
  const movers=w.traffic.movers.filter(m=>m.path===i);
  lanes.push({i,p:[...t.pts],n:movers.length,count:Object.keys(Object.groupBy(movers,m=>m.mesh)),offsets:[...new Set(movers.map(m=>m.off))]});
}
// Keep the original terrain triangles at full precision. This copy is
// solely for seating the tree roots in the private model. No City terrain
// is rewritten. Draw transforms must be identity in this surveyed patch.
const land=[];
const d=w.draws.filter(d=>d.mesh==='land');
assert.equal(d.length,1);assert.equal(d[0].count,1);
const offset=d[0].first*12;
assert.deepEqual([...w.data.slice(offset,offset+7)],[0,0,0,0,1,1,1]);
const m=MESH.land;
for(let j=m.first;j<m.first+m.count;j+=3){
  const q=[0,1,2].map(k=>[...VERT.slice(INDEX[j+k]*6,INDEX[j+k]*6+3)]);
  if(q.every(t=>t[0]<310)||q.every(t=>t[0]>870)||q.every(t=>t[2]<7200)||q.every(t=>t[2]>7840))continue;
  land.push(q);
}
assert(land.length>30);
save(join(work,'land.json'),land);
const result={fronts,preserved:preserved(w),crossings,lanes,vehicles:w.traffic.movers.length,draws:w.draws.length,people:w.people,lights:w.lights.length,trafficTables:w.traffic.tables.length,shots:Object.keys(w.shots||w.shotsExtra),meshes:{}};
for(const name of ['waylane','junction','approach','walk','curb','verge','land','stripes']){
  const m=MESH[name];if(!m)continue;
  let n=0;
  for(let i=m.first;i<m.first+m.count;i+=3){
    const k=INDEX[i]*6;if(VERT[k]>301&&VERT[k]<373&&VERT[k+2]>7300&&VERT[k+2]<7760)n++;
  }
  result.meshes[name]=n;
}
save(join(work,'survey.json'),result);
console.log(result.vehicles, result.draws, crossings.map(t=>[t.name,t.sites[0],t.tree,t.proposed]));
