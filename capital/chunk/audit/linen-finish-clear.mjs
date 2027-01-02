// Geometric sanity checks. Work from the packed centres in the private scene,
// including replacement slots. Keep rotated furniture oriented in the test.
export function fittings(L){
 const {world:w}=L,{linenFinish:h,linenHome:prior,linenEntry:f,linenRooms:r,linenTrial:t}=w,d=w.data;
 const A=new Map(),{cos,sin,abs,min,max,PI,hypot}=Math;
 const add=(i,label,mesh,traced)=>{
  const k=i*12,[u,v]=f.local(d[k],d[k+2]),y=d[k+1]-f.y-f.H,a=d[k+3]-f.a;
  const X=d[k+4]/2,H=d[k+5],Z=d[k+6]/2;
  const c=cos(a),s=sin(a),ax=[[c,-s], [s,c]];
  const b={i,label,mesh,u,v,y,Y:y+H,X,Z,ax,a,traced};
  A.set(i,b);
 };
 f.records.forEach(([name],j)=>add(f.start+j,name,'box',false));
 t.rows.forEach(([name],j)=>add(t.start+j,name,'box',false));
 r.rows.forEach(([name],j)=>add(r.start+j,name,'box',false));
 add(f.q,'main shell','box',false);add(t.found.roof,'roof','box',false);
 for(const [i,name] of Object.entries(prior.renamed))add(+i,name,'box',false);
 for(const item of prior.added)add(item.id,item.name,item.mesh,false);
 for(const [i,name] of Object.entries(h.renamed))add(+i,name,'box',true);
 for(const item of h.added)add(item.id,item.name,item.mesh,true);
 const nodes=Array.from(A.values()),links=new Map(nodes.map(b=>[b,[]])),hits=[];
 function test(a,b){
  const Y=min(a.Y,b.Y)-max(a.y,b.y);
  if(Y<-.002)return;
  const u=a.u-b.u,v=a.v-b.v;
  const reach=(b,x,z)=>b.X*abs(x*b.ax[0][0]+z*b.ax[0][1])+b.Z*abs(x*b.ax[1][0]+z*b.ax[1][1]);
  const q=[...a.ax,...b.ax].map(([x,z])=>reach(a,x,z)+reach(b,x,z)-abs(u*x+v*z)),gap=min(Y,...q);
  if(gap<-.002)return;
  links.get(a).push(b);links.get(b).push(a);
  if(gap>.00055&&a.mesh==='box'&&b.mesh==='box')hits.push([a.i,a.label,b.i,b.label,gap]);
 }
 for(const [j,a] of nodes.entries())for(const b of nodes.slice(j+1))if(a.traced||b.traced)test(a,b);
 const ok=new Set(nodes.filter(b=>!b.traced));
 for(const a of ok)for(const b of links.get(a))ok.add(b);
 const missing=nodes.filter(b=>!ok.has(b)).map(b=>[b.i,b.label]);
 return {hits,missing,checked:nodes.filter(b=>b.traced).length};
}
