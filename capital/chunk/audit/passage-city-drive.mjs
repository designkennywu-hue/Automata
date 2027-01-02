// Replay the B15/B16 native drive loop without modifying controller,
// waypoints, 48 mm stop criterion or the swept-cargo and wall probes.
// Rebuild its candidate set from the real source triangles.
import {Box3,Triangle,Vector3} from 'three';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {audit,out,after,scene,read,json,write} from './passage-city-stage.mjs';
import {frame} from './passage-model.mjs';
const L=await scene(after),{world:w,VERT:V,INDEX:I,MESH}=L;
const change=json(out+'/changes.json'),{paths}=change;
const report={nearby:0,drives:{},issues:[]};
const nearby=[],regions=[],cache=new Map(),{max,min,sin,cos,hypot}=Math;
for(const path of Object.values(paths))for(let i=1;i<path.length;i++){
 const region=new Box3().setFromPoints(path.slice(i-1,i+1).map(([x,z])=>new Vector3(x,10.82,z))).expandByScalar(1.85);
 region.min.y=10.32;region.max.y=11.59;regions.push(region);
}
const search=regions.reduce((b,r)=>b.union(r),new Box3());
for(const d of w.draws){
 if(d.mover||d.mesh.startsWith('drone'))continue;
 const m=MESH[d.mesh];if(!m?.count)continue;
 if(!cache.has(d.mesh))cache.set(d.mesh,L.skin.shell(V,I,m.first,m.count));
 const h=cache.get(d.mesh);if(!h)continue;
 for(let id=d.first;id<d.first+d.count;id++){
   const [x,y,z,a,W,H,D]=w.data.subarray(id*12,id*12+7);
   if(y+H*h.hi[1]<search.min.y||y+H*h.lo[1]>search.max.y)continue;
   const R=max(Math.abs(h.lo[0]),Math.abs(h.hi[0]))*W+max(Math.abs(h.lo[2]),Math.abs(h.hi[2]))*D;
   if(!regions.some(r=>x+R>=r.min.x&&x-R<=r.max.x&&z+R>=r.min.z&&z-R<=r.max.z))continue;
   const c=cos(a),s=sin(a),v=k=>{
     const j=I[k]*6,u=V[j]*W,t=V[j+2]*D;
     return new Vector3(x+c*u+s*t,y+V[j+1]*H,z-s*u+c*t);
   };
   for(let k=m.first;k<m.first+m.count;k+=3){
     const T=new Triangle(v(k),v(k+1),v(k+2)),bounds=new Box3().setFromPoints([T.a,T.b,T.c]);
     if(regions.some(r=>r.intersectsBox(bounds)))nearby.push({bounds,T,id});
   }
 }
}
report.nearby=nearby.length;
const p=frame(1674),q=p.at(p.lo-.15,7.025),jamb=change.names.find(t=>t.tag==='last jamb');
const embedded=new Box3().setFromCenterAndSize(new Vector3(q[0],11.56,q[1]),new Vector3(.80,.36,.51));
assert(nearby.some(t=>t.id===jamb.k&&embedded.intersectsTriangle(t.T)),'jamb must stop embedded cargo');
const original=read(audit+'/passage-check.mjs');
const body=original.slice(original.indexOf('const cargo='),original.indexOf("write(dir+'/local.json'"));
assert(body.includes('function drive(')&&body.includes('if(loaded)cargo(p,r,many)'));
const file=after+'/replay.mjs';
writeFileSync(file,`import {Box3,Vector3} from 'three';
export function verify({prowl:P,B,W},nearby,report,change){
const {hypot,min,atan2}=Math,last=new WeakMap();
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
function check(ok,...args){if(!ok)report.issues.push(args)}
${body}
}`);
const {verify}=await import(pathToFileURL(file));
verify(L,nearby,report,change);
write(after+'/drives.json',report);
assert.equal(Object.keys(report.drives).length,32);assert.deepEqual(report.issues,[]);
