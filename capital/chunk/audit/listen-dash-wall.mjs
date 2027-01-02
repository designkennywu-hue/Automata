// Recover the closed polyhedron from the draw, not from a plan polygon.
import assert from 'node:assert/strict';
const {min,max,hypot,abs}=Math;
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((q,x,i)=>q+x*b[i],0);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const unit=x=>x.map(t=>t/hypot(...x));
export function assessWall(w,V,run){
 const c=run.hits[0],normal=c.hit.n,hit=c.hit.p;
 const walls=V.list(hit[0],hit[2]).filter(t=>t.name===c.hit.mesh);
 assert.equal(walls.length,1);
 const [s]=walls,{V:points,I,order}=s.skin;
 const vertex=i=>{
  const j=I[i]*6,X=points[j]*s.w,Y=points[j+1]*s.h,Z=points[j+2]*s.d;
  return [s.px+s.co*X+s.si*Z,s.py+Y,s.pz+s.co*Z-s.si*X];
 };
 const vertices=[],edges=new Map(),triangles=[],vertexIndex=new Map();
 function id(p){
  const key=JSON.stringify(p);
  if(!vertexIndex.has(key)){vertexIndex.set(key,vertices.length);vertices.push(p);}
  return vertexIndex.get(key);
 }
 for(const index of order){
  const [a,b,c]=[0,1,2].map(i=>vertex(index+i)),v=[a,b,c].map(id);
  for(let j=0;j<3;j++){
   const x=v[j],y=v[(j+1)%3],key=[min(x,y),max(x,y)].join(':');
   if(!edges.has(key))edges.set(key,[]);
   edges.get(key).push(Math.sign(x-y));
  }
  const n=cross(sub(b,a),sub(c,a));assert(hypot(...n)>.0001);
  triangles.push({p:a,n:unit(n)});
 }
 assert([...edges.values()].every(r=>r.length===2&&r[0]+r[1]===0),'unpaired edge');
 const centre=hit.map((_,i)=>vertices.reduce((total,v)=>total+v[i],0)/vertices.length);
 const outward=triangles.filter(t=>dot(sub(t.p,centre),t.n)>0);
 assert.equal(outward.length,triangles.length,'face winding');
 const gap=q=>max(...triangles.map(t=>dot(sub(q,t.p),t.n)));
 for(const v of vertices)assert(gap(v)<1e-6,'non-convex envelope');
 const delta=sub(c.raw,c.was),length=hypot(...delta),d=unit(delta);
 const surface=w.solid.ray(w.B,c.was,d,length);
 assert(surface&&abs(surface.t-c.hit.t)<1e-7,'collision and visible face disagree');
 assert(abs(gap(hit))<1e-6&&gap(c.was)>0&&gap(c.raw)<0,'not an entering hit');
 assert.equal(c.block,null);assert(length>.0001&&length<.004);
 const inward=normal.map(n=>-n),start=hit.map((x,i)=>x+.0001*inward[i]);
 const [t]=w.skin.hit(s,start,inward,25),width=t+.0001;
 const nearest=V.near(run.first.p);
 assert(nearest[1]===s&&abs(gap(run.first.p)-nearest[0])<1e-7);
 assert(run.first.overlaps.every(q=>q.bounds.every((x,i)=>x===[s.x0,s.x1,s.z0,s.z1,s.y0,s.y1][i])));
 const gaps=run.track.map(pt=>gap(pt.slice(0,3)));
 return {faces:triangles.length,vertices,pairedEdges:edges.size,outward:outward.length,
  thickness:width,launchGap:gap(run.first.p),beforeGap:gap(c.was),afterGap:gap(c.raw),
  swept:length,collisionRay:surface.t,visualRay:c.hit.t,insideTicks:gaps.filter(x=>x<0).length,
  deepest:min(...gaps),endGap:gaps.at(-1),normal};
}
