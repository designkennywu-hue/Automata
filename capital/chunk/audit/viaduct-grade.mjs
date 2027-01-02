// T-104. Run after scatter and the ordinary fitted street hardware, once at
// build time. No random calls, road edits, new textures or per-frame work.
export function droppedLips(w,site,M,V,I,lay){
 const [X,Z]=site.origin;
 const {abs,min,max,hypot}=Math;
 const frames=['N','E'].map((arm,i)=>{
  const [c,s]=site.axes[arm],u=i?37.15:41.92;
  const at=(u,v,y)=>[X+c*u-s*v,y,Z+s*u+c*v];
  const along=p=>c*(p[0]-X)+s*(p[2]-Z),right=p=>c*(p[2]-Z)-s*(p[0]-X);
  return {arm,at,along,right,lo:u-1.90,hi:u+1.90,c,s};
 });
 const [N,E]=frames;
 const state=w.refuge={moved:[],patches:[],replaced:0};
 // Do not trust the numerical address on another build, even at the same
 // seed. Test all twelve values and require a unique match of the right mesh.
 const byX=new Map(),ids={};
 for(const q of site.rows){
  const key=Math.fround(q.r[0]);
  if(!byX.has(key))byX.set(key,[]);
  byX.get(key).push(q);
 }
 for(const d of w.draws)for(let i=d.first;i<d.first+d.count;i++){
  const candidates=byX.get(w.data[i*12]);
  if(!candidates)continue;
  for(const q of candidates)if(q.mesh===d.mesh&&q.r.every((x,k)=>w.data[i*12+k]===Math.fround(x))){
   if(ids[q.id]||d.mover||d.live!=null)throw Error('Unstable island record '+q.id);
   ids[q.id]={d,i};
  }
 }
 if(Object.keys(ids).length!==site.rows.length)throw Error('Incomplete island inventory '+Object.keys(ids).length);
 const row=id=>w.data.subarray(12*ids[id].i,12*ids[id].i+12);
 const updates=[];
 function move(id,F,u,v,width){
  const {d,i}=ids[id],r=row(id),old=Array.from(r),[x,,z]=F.at(u,v,0);
  r[0]=x;r[2]=z;if(width!=null)r[4]=width;
  updates.push({old,r,id,n:0});
  if(d.r!=null)d.r=max(d.r,hypot(x-d.x,r[1]+r[5]/2-d.y,z-d.z)+hypot(r[4],r[5],r[6])/2+.01);
  state.moved.push({id,i,u,v,width});
 }
 for(let k=0;k<6;k++){
  move(78458+k,N,50.04+3.1*(k>>1),k%2?-3.21:3.21);
  for(const id of [26124+k,26136+k])row(id)[7]=65;
 }
 for(const [F,cap,joint] of [[N,431685,431723],[E,431702,431740]]){
  for(const id of [cap,joint]){
   const r=row(id),end=F.along(r)+r[4]/2,start=F.hi+.30;
   move(id,F,(start+end)/2,F.right(r),end-start);
  }
 }
 const shift=33.80-E.along(row(278893));
 for(let j=0;j<7;j++){
  const id=278893+j,r=row(id);move(id,E,E.along(r)+shift,E.right(r));
 }
 // Keep both original island layers in their slots on the long side.
 // The short nose and dropped strip are separate, local, solid pieces.
 const extra=[],draws=[];
 function append(name,r,x,y,z,radius){
  const first=w.copies+extra.length/12;
  extra.push(...r);draws.push({mesh:name,first,count:1,x,y,z,r:radius});
  w.solids.push([name,...r.slice(0,7),'plain']);
 }
 function unit(a,b,c){
  const u=b.map((v,k)=>v-a[k]),v=c.map((x,k)=>x-a[k]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const l=hypot(...n);return l<1e-9?null:n.map(x=>x/l);
 }
 for(const F of frames){
  const {lo,hi,arm,at}=F;
  for(const id of arm==='N'?[13568,13569]:[13570,13571]){
   const r=row(id),u=F.along(r),start=u-r[4]/2,end=u+r[4]/2;
   if(start>lo-.6||end<hi+60)throw Error('Median section');
   const body=Array.from(r),p=at((lo+start)/2,0,r[1]);body[0]=p[0];body[2]=p[2];body[4]=lo-start;
   append('box',body,p[0],p[1]+body[5]/2,p[2],hypot(body[4],body[5],body[6])/2+.01);
   move(id,F,(hi+end)/2,0,end-hi);
  }
  const name='printRefuge'+arm,faces=[];
  const center=at((lo+hi)*.5,0,10);
  const point=(u,v,y)=>at(u,v,y).map((x,i)=>x-center[i]);
  function quad(a,b,c,d){
   const n=unit(a,b,c);if(!n)throw Error(name);
   faces.push({P:[a,b,c,d],N:[n,n,n,n]});
  }
  // 280 mm rise in 3.45 m with a broad level landing. Keep the
  // retaining faces on both ends of the cut below the old grass level.
  for(const [v,h,VV,H] of [[-7,10.023,-3.55,10.30],[-3.55,10.30,3.55,10.30],[3.55,10.30,7,10.023]]){
   quad(point(lo,v,h),point(lo,VV,H),point(hi,VV,H),point(hi,v,h));
   if(h===H)continue;
   for(const u of [lo,hi]){
    const sign=VV<=0?-1:1;
    for(const [a,b,cap] of [[3.55,6.5,10.30],[6.5,7,10.22]]){
     const height=t=>10.30-(t-3.55)*.277/3.45;
     const ps=[point(u,sign*a,height(a)),point(u,sign*b,height(b)),point(u,sign*b,cap),point(u,sign*a,cap)];
     if((u===lo)===(sign>0))ps.reverse();
     if(a===3.55&&ps[0][1]===ps[3][1]){ps[3]=ps[2];}
     quad(...ps);
    }
   }
  }
  lay(name,faces);append(name,[...center,0,1,1,1,65,.354,.33,.287,.388],...center,7.33);
 }
 const data=new Float32Array(w.data.length+extra.length);
 data.set(w.data);data.set(extra,w.data.length);w.data=data;w.copies=data.length/12;w.draws.push(...draws);
 // Update any auxiliary contact boxes as well as the exact draw geometry.
 const index=new Map();
 for(const m of updates){
  const k=Math.fround(m.old[0]);if(!index.has(k))index.set(k,[]);index.get(k).push(m);
 }
 for(const b of w.solids){
  const list=index.get(Math.fround(b[1]));if(!list)continue;
  for(const m of list)if(m.old.slice(0,7).every((x,i)=>abs(x-b[i+1])<.001)){
   for(const j of [0,2,4])b[j+1]=m.r[j];m.n++;
  }
 }
 state.contacts=updates.map(({id,n})=>[id,n]);
 // Grade only local triangles in the existing walk and curb. Clip in
 // road coordinates so the entry follows the rounded corner exactly.
 function split(P,dist){
  let a=P.at(-1),d=dist(a);const sides=[[],[]];
  for(const b of P){
   const e=dist(b);
   if((e>1e-7&&d< -1e-7)||(e< -1e-7&&d>1e-7)){
    const p=a.map((x,k)=>x+(b[k]-x)*d/(d-e));sides[0].push(p);sides[1].push(p);
   }
   if(e>=-1e-7)sides[0].push(b);
   if(e<= 1e-7)sides[1].push(b);
   a=b;d=e;
  }
  return sides.filter(p=>p.length>=3);
 }
 for(const name of ['walk','curb']){
  const m=M[name],patch=new Map(),tri=[];
  for(let i=m.first;i<m.first+m.count;i+=3){
   const x=V[I[i]*6],z=V[I[i]*6+2];if(abs(x-X)>65||abs(z-Z)>65)continue;
   const p=[0,1,2].map(k=>V.slice(I[i+k]*6,I[i+k]*6+3));
   if(!unit(...p))continue; // original fan may have a degenerate half
   for(const F of frames)for(const side of [-1,1]){
    const u=F.along,v=p=>F.right(p)*side,{lo,hi}=F;
    if(p.every(q=>u(q)<lo-.30)||p.every(q=>u(q)>hi+.30)||p.every(q=>v(q)<24.93)||p.every(q=>v(q)>27.16))continue;
    if(p.some(q=>q[1]>10.19||q[1]<9.94))throw Error('Grade datum');
    let pieces=[p];
    for(const dist of [q=>u(q)-lo+.30,q=>u(q)-lo,q=>u(q)-hi,q=>u(q)-hi-.30,q=>v(q)-25.27,q=>v(q)-27.16])
      pieces=pieces.flatMap(set=>split(set,dist));
    const start=tri.length;
    for(const part of pieces){
     const a=part.map(q=>{
      const k=max(0,min(1,(u(q)-lo+.30)/.30,(hi+.30-u(q))/.30,(27.16-v(q))/1.89));
      return [q[0],q[1]-(q[1]>10.1?.147*k:0),q[2]];
     });
     for(let k=1;k<a.length-1;k++){
      const P=[a[0],a[k],a[k+1],a[k+1]],n=unit(...P);
      if(n)tri.push({P,N:[n,n,n,n]});
     }
    }
    if(start===tri.length||patch.has(i))throw Error('Invalid apron '+JSON.stringify([name,i,p,patch.has(i)]));
    patch.set(i,[start,tri.length]);
   }
  }
  if(!patch.size)throw Error('Missing '+name+' entry');
  // Replace just the affected index spans, keeping one draw per existing
  // street mesh. No mesh or instance ordering changes.
  const tail=I.length;
  lay('apronTmp',tri);delete M.apronTmp;
  const newIndices=I.splice(tail),change=newIndices.length-patch.size*3;
  const before=m.first+m.count;
  for(const [i,[a,b]] of [...patch].reverse())I.splice(i,3,...newIndices.slice(a*3,b*3));
  for(const mesh of new Set(Object.values(M)))if(mesh.first>=before)mesh.first+=change;
  m.count+=change;
  state.patches.push({name,faces:patch.size,triangles:tri.length});state.replaced+=patch.size;
 }
}
