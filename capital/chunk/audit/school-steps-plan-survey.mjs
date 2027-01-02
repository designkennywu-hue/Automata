// T-064 · plan only. Read the T-062 frozen page and the matching street walks.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {plan,A,ready,frame,repo} from './school-court-base.mjs';
const file=repo+'research/school-steps.json';
const folder='/tmp/astra-b21/school/night-vlDgKO',D0=10;
const read=f=>JSON.parse(readFileSync(f,'utf8')),digest=v=>createHash('sha256').update(v).digest('hex');
const {sin,cos,min,max,round,abs,hypot,PI}=Math, N=(x,d=5)=>+x.toFixed(d);
const extras=[3671,3672,3673,3754,3755,3756,3800,3801,3802];
export const ids=A.relief.map(t=>t.id).concat(extras);
function segment(a,b,d){const m=Math.ceil(abs(b-a)/d);return Array.from({length:m+1},(_,i)=>a+(b-a)*i/m)}
export async function survey(){
 ready(); process.env.ROOT=folder+'/capital';
 const {load}=await import('./load.mjs'),{world:w,W}=await load('city',8); ready();
 const routes=read(folder+'/walks.json'),{data:D}=w;
 assert.equal(routes.errors.length,0);
 const boxes=[],gates=w.T.P[32].publicPark.gates;
 for(const d of w.draws)if(!d.mover&&['box','gable'].includes(d.mesh))for(let i=d.first;i<d.first+d.count;i++){
   const k=i*12,x=D[k],z=D[k+2];
   if(x<0||x>355||z<7520||z>7805||D[k+1]<9.4)continue;
   boxes.push({i,m:d.mesh,r:Array.from(D.subarray(k,k+8))});
 }
 assert.deepEqual(gates.map(p=>p.map(x=>N(x))),plan.park.gates.map(p=>p.map(x=>N(x))));
 const lots=ids.map(id=>{
   const p=plan.plots.find(t=>t.id===id),f=frame([p.x,p.z],p.a);
   assert(w.log.plots[id].every((v,j)=>abs(v-[p.x,p.z,p.a,p.b,p.d][j])<.00001));
   const family=boxes.filter(t=>abs(t.r[0]-p.x)<19&&abs(t.r[2]-p.z)<19).map(({i,m,r:[x,y,z,a,b,h,d,mat]})=>{
     const [u,v]=f.local(x,z);return {i,m,u:N(u),v:N(v),y:N(y-D0),a:N(a-p.a),b:N(b),h:N(h),d:N(d),mat};
   }).filter(t=>abs(t.u)<p.b/2+.002&&abs(t.v)<p.d/2+.002);
   const main=family.filter(t=>t.b>3.5&&t.d>2.6&&t.h>=2.6&&t.m==='box'&&t.y<3.5);
   const panel=family.find(t=>abs(t.h-2.28)<.002&&abs(t.b-1.08)<.002||abs(t.h-2.42)<.002&&abs(t.b-1.24)<.002);
   const front=main.find(t=>t.y<.19&&abs(t.u)<.005);assert(front,'front '+id);
   const b=front.b,d=front.d,v=front.v-d/2;
   const doorFace=panel?panel.v-panel.d/2:v;
   // All old fronts are closed. Stop outside door hardware. New doorway at a
   // blank loft replaces a ribbon and has no existing swinging leaf to retain.
   const samples=[];
   const run=(u,last,bend=0,travel=1.12,radial=false,dense=false)=>{
    const hits=[],floors=[];
    for(const y of segment(doorFace-.28,last,dense?.04:.075)){
     const lateral=bend*min(1,max(0,(doorFace-.29-y)/travel));
     const probe=(width,along)=>{
      if(y+along>doorFace-.24)return;
      const [x,z]=f.at(u+width+lateral,y+along),floor=W.floor(x,z,10.38,.14);
      const blocked=W.solid(x,z,floor+.04,floor+2.05);
      floors.push(floor);
      if(blocked||floor<9.97||floor>10.37)hits.push([N(y),N(width),N(floor)]);
     }
     for(const width of segment(-.50,.50,.1))probe(width,0);
     if(dense){
      for(const r of [.25,.39,.5]){
       const m=r===.50?360:48;
       for(let j=0;j<m;j++)probe(r*cos(2*PI*j/m),r*sin(2*PI*j/m));
      }
     }else if(radial)for(let j=0;j<36;j++)for(const r of [.25,.39,.5])probe(r*cos(j*PI/18),r*sin(j*PI/18));
    }
    return {u:N(u),bend,travel,radial,last:N(last),probes:floors.length,lo:N(min(...floors)),hi:N(max(...floors)),blocked:hits.length,example:hits[0]};
   };
   for(const u of panel?[panel.u]:[1,-1].flatMap(s=>[1,1.38,1.82,2.25].map(q=>s*(b/2-q)))){
     const q=run(u,-p.d/2-1.5,0,1.12,true);
     samples.push(q);
     if(panel&&q.blocked){
      outer:for(const t of [1.18,.85,.6,.42,1.63])for(let off=.1;off<1.75;off+=.1)for(const j of [-1,1]){
       if(run(u,-p.d/2-1.5,N(j*off),t).blocked)continue;
       const shifted=run(u,-p.d/2-1.5,N(j*off),t,true);
       if(!shifted.blocked){samples.push(shifted);break outer}
      }
     }
   }
   const a=samples.find(t=>!t.blocked);
   const dense=run(a.u,-p.d/2-1.5,a.bend,a.travel,true,true);
   if(id===3690){
    assert(dense.blocked>0,'Expected straight approach to clip 260725');
    samples.unshift(run(a.u,-p.d/2-1.5,.10,1.12,true,true));
    assert.equal(samples[0].blocked,0);
   }else assert.equal(dense.blocked,0,'Check approach '+id);
   const nearby=panel&&(id===3690||samples[0].blocked)?boxes.filter(t=>{
    const [u,v]=f.local(t.r[0],t.r[2]);return abs(u-panel.u)<1.65&&abs(v-doorFace+1.5)<1.35;
   }):undefined;
   return {id,main,nearby,panel,doorFace:N(doorFace),samples,dense};
 });
 const shops=plan.protectedSites.map(r=>{
  const a=w.retail.find(t=>t.id===r.id),d=routes.doors[r.id];assert(a&&d&&d.inside>.45);
  for(const k of ['x','z','width','depth'])assert(abs(a[k]-r[k])<.00001);
  assert.equal(a.use,r.use);return {id:r.id,use:r.use,inside:N(d.inside),route:d.route,bend:d.bend,slab:d.frame.slab};
 });
 const prisms=boxes.filter(({m,r:[x,y,z,a,b,h,d]})=>m==='box'&&min(b,d)>2&&h>1.7&&max(b,d)<170&&y<125).map(({i,r})=>[i,...r.slice(0,7).map(v=>N(v,6))]);
 const program=readFileSync(folder+'/capital/src/main.js','utf8');
 assert(program.includes('sunAngle: -128, sunHeight: 34')&&program.includes('sunHeight: 40'));
 return {source:folder,hash:digest(readFileSync(folder+'/pages/city.html')),walks:digest(readFileSync(folder+'/walks.json')),moods:w.moods,prisms,lots,shops};
}
if(process.argv[1]?.endsWith('/school-steps-plan-survey.mjs')){
 const saved=await survey();
 assert.deepEqual(JSON.parse(JSON.stringify(saved)),read(file).survey);
 console.log('Measured bodies and approaches on',saved.lots.length,'checked sites and',saved.shops.length,'addresses');
}
