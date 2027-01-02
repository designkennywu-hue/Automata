// Compare the private additions to the original retained scene. A broad
// base slab may wrap old viaduct feet. Enumerate those joins separately.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
export async function contacts({world:w,VERT,INDEX,MESH,skin},spec,src){
  const {Vector3,Box3,Triangle}=await import(pathToFileURL(join(src,'node_modules/three/build/three.module.js')));
  const pt=(...p)=>new Vector3(...p),box=(x,y,v,X,h,V)=>new Box3(pt(x,y,v),pt(X,h,V));
  const [u0,y0,v0]=spec.frame.originXYZ;
  const bounds=[],shapes=new Map(),data=w.data;
  // Record by mesh slot, independent of a graze between two tags.
  for(const [group,items] of Object.entries(spec.groups))for(const q of items.boxes){
    const b=box(q.x,q.y,q.v,q.X,q.h,q.V).expandByScalar(-.002);
    if(!b.isEmpty())bounds.push({group,b});
  }
  const cohort=new Box3();
  bounds.forEach(({b})=>cohort.union(b));
  const roots=new Map(),joins=[],hard=[],soft=new Set([6,8,10,15]);
  let n=0,triangles=0;
  for(const draw of w.draws){
    const mesh=MESH[draw.mesh];
    if(draw.mover||!mesh?.count||draw.mesh.startsWith('drone')||draw.mesh.startsWith('land'))continue;
    let shape;
    for(let i=draw.first;i<Math.min(w.exchange.first,draw.first+draw.count);i++){
      const o=i*12,m=data[o+7],x=data[o]-u0,y=data[o+1]-y0,v=data[o+2]-v0;
      if(soft.has(m&15)||m&4096||m&32||y>25||y< -100)continue;
      if(!shape){
        if(!shapes.has(draw.mesh))shapes.set(draw.mesh,skin.shell(VERT,INDEX,mesh.first,mesh.count));
        shape=shapes.get(draw.mesh);
      }
      const a=skin.stand(shape,x,y,v,data[o+3],data[o+4],data[o+5],data[o+6]);
      const ext=box(a.x0,a.y0,a.z0,a.x1,a.y1,a.z1);
      if(!ext.intersectsBox(cohort))continue;
      const candidates=bounds.filter(q=>q.b.intersectsBox(ext));
      if(!candidates.length)continue;
      n++;
      const at=k=>{
        const j=INDEX[k]*6,A=VERT[j]*a.w,B=VERT[j+1]*a.h,C=VERT[j+2]*a.d;
        return pt(x+a.co*A+a.si*C,y+B,v+a.co*C-a.si*A);
      };
      for(const j of shape.order){
        const t=new Triangle(at(j),at(j+1),at(j+2)),tb=new Box3().setFromPoints([t.a,t.b,t.c]);
        if(!tb.intersectsBox(cohort))continue;
        triangles++;
        for(const {group,b} of candidates){
          const tag=i+'/'+group;
          if(roots.has(tag)||!tb.intersectsBox(b)||!b.intersectsTriangle(t))continue;
          const row={group,mesh:draw.mesh,index:i,at:[x,y,v],box:[b.min.toArray(),b.max.toArray()]};
          roots.set(tag,row);
          (group==='paving'&&b.max.y<.16?joins:hard).push(row);
        }
      }
    }
  }
  return {retainedCandidates:n,triangles,joins,hard};
}
