// T-047 · use the original pose, random state and controller without edits.
// From capital run node chunk/audit/asphalt-episode.mjs [b14|b15|b16]
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
const key=process.argv[2]||'b15',base={b14:'14/shops',b15:'15/walls',b16:'16/windows'}[key];
assert(base);
process.env.ROOT='/tmp/astra-b'+base+'/after/capital';
const {load}=await import('./load.mjs'),{truth}=await import('./truth.mjs'),{crossing}=await import('./solid-starts.mjs');
const w=await load('city',8),{solid,B,prowl}=w,V=truth(w);
const initial=134875118,yaw=3.657957925059813,p=[-530.3816163695213,10.95,5976.224779640957];
const floor=V.ray(p,[0,-1,0],1);
assert.equal(floor.b.name,'landCampus_asphalt');
const hitInfo=h=>h&&{n:h.n,p:h.p,t:h.t,mesh:h.b?.name};
function body(q){
 const [gap,b]=V.near(q),wall=prowl.wall(B,q,.4,10);
 return {q,gap,mesh:b?.name,wall:wall&&{depth:wall.deep,n:wall.n,top:wall.top}};
}
const nose=prowl.ahead({yaw}),parts=[0,.62,-.45].map(d=>body(p.map((x,j)=>x+nose[j]*d)));
// Test all non-degenerate, flat land triangles in world space, including
// triangle orientation. Count the supports strictly inside each footprint.
function surfaces([x,,z]){
 const matches=[];
 const turn=(a,b,u,v)=>(b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(u-a[0]);
 for(const b of V.list(x,z)){
  if(!b.name.startsWith('landCampus_'))continue;
  const {V:vertices,I,order}=b.skin;
  const pt=i=>{
   const j=I[i]*6,u=vertices[j]*b.w,v=vertices[j+2]*b.d;
   return [b.px+b.co*u+b.si*v,b.pz+b.co*v-b.si*u];
  };
  for(const i of order){
   const a=pt(i),c=pt(i+1),d=pt(i+2);
   const area=turn(a,c,...d);if(Math.abs(area)<1e-7)continue;
   if([turn(a,c,x,z),turn(c,d,x,z),turn(d,a,x,z)].every(v=>v/area>0))matches.push({mesh:b.name,triangle:i,up:area<0});
  }
 }
 return matches;
}
function beforeMeet(c,control){
 if(c.grip||c.guided||c.climb)return null;
 const dt=1/120;
 const v=c.v.map((x,i)=>x+[-Math.sin(control.look)*control.f,0,-Math.cos(control.look)*control.f][i]*5*dt);
 const q=c.p.map((x,i)=>x+v[i]*dt-(i===1?10*dt*dt:0));v[1]-=20*dt;
 const g=solid.under(B,q[0],q[2],q[1]),wall=prowl.wall(B,q,prowl.PROWL.radius,q[1]-.7);
 const into=wall&&v.reduce((n,x,i)=>n+x*wall.n[i],0)<0;
 const eligible=v[1]<0&&q[1]-g<=prowl.PROWL.stand*.85;
 return {g,eligible,into:!!into,wall:wall&&[wall.b.cx,wall.b.cz],depth:wall?.deep};
}
function replay(origin,angle){
 let state=initial;
 const rnd=n=>(state=state*16807%2147483647)/2147483647*n;
 assert.equal(rnd(6.28),yaw);
 const c=prowl.createProwl([...origin],[0,0,0],angle),control={f:1,r:0,look:rnd(6.28),sport:false};
 const hits=[],samples=[];
 let was=[...origin];
 for(let k=0;k<960;k++){
  if(k%120===0){control.f=rnd(1)<.8?1:-1;control.look=rnd(6.28);control.sport=rnd(1)<.5;}
  const predicted=k<50&&beforeMeet(c,control);
  prowl.prowl(c,control,B,1/120);
  const raw=[...c.p];
  let g;
  if(!c.climb){
   g=solid.block(B,was,c.p,c.v);if(g){c.p=g.p;c.v=g.v;}
  }
  const h=!c.climb&&crossing(V,was,c.p);
  if(h)hits.push({tick:k,mesh:h.b.name,point:h.p});
  if(k<50){
   const surface=surfaces(c.p);
   assert.equal(surface.length,1);assert.equal(surface[0].mesh,'landCampus_asphalt');assert(surface[0].up);
   assert.equal(solid.floorAt(B,c.p[0],c.p[2]),10);
   assert.equal(solid.under(B,c.p[0],c.p[2],c.p[1]),10);
   if(predicted)assert.equal(c.grip,predicted.eligible&&!predicted.into);
   samples.push({tick:k,at:[...c.p],vy:c.v[1],grip:c.grip,block:!!g,surface:surface[0].triangle,predicted});
  }
  was=[...c.p];
 }
 const suppressed=samples.filter(q=>q.predicted?.eligible&&q.predicted.into).map(q=>q.tick);
 return {origin,angle,hits,suppressed,samples};
}
const original=replay(p,yaw);
assert.deepEqual(original.hits,JSON.parse(readFileSync('chunk/shots/city/B15-walls/b14-episode.json')).hits);
// Parallel drops at four offsets with all three probes clear.
// No change to the scanner, support or PRNG sequence.
const normal=parts[2].wall.n,angle=Math.atan2(normal[2],-normal[0])+Math.PI;
function control(distance){
const clean=p.map((x,i)=>x+distance*normal[i]),centres=[0,.62,-.45].map(d=>clean.map((x,i)=>x+d*prowl.ahead({yaw:angle})[i]));
const gaps=centres.map((q,i)=>{
 const r=i?.4:prowl.PROWL.radius;
 assert(!prowl.wall(B,q,r,10));const gap=V.near(q)[0]-r;assert(gap>0);return gap;
});
const alternate=replay(clean,angle);
return {distance,gaps,...alternate};
}
const tight=control(.22),open=control(.30),near=control(.212),flush=control(.2107666015621176);
for(const r of [original,flush,near]){assert.deepEqual(r.hits.map(h=>h.tick),[36,45]);assert.equal(r.suppressed.length,30);}
for(const r of [tight,open])assert.equal(r.hits.length,0);
const result={key,initial,floor:hitInfo(floor),parts,original,flush,near,tight,open};
const out='/tmp/astra-b16/asphalt';
mkdirSync(out,{recursive:true});
writeFileSync(out+'/'+key+'.json',JSON.stringify(result,null,2)+'\n');
for(const {hits,suppressed,samples,gaps} of [original,flush,near,tight,open])console.log(key,gaps??"original",hits.map(h=>h.tick),suppressed[0],suppressed.at(-1),suppressed.length,Math.min(...samples.map(s=>s.at[1])));
