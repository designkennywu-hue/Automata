// Wall 8. The browser inserts one instance per extra model part before
// dronegrit. Its independent *index* shift must be handled by the caller.
import assert from 'node:assert/strict';
export function nodeFirst(first,count,{firstInstance:start,parts}){
  assert([first,count,start,parts].every(Number.isSafeInteger)&&Math.min(first,count,start,parts)>=0);
  if(first+count<=start)return first;
  if(first>=start+parts)return first-parts;
  assert(first>=start&&first+count<=start+parts,'Instance span crosses browser-only boundary');
  return null; // No Node transform for a browser-only pool part.
}
export function motionMask(world){
  const m=new Uint8Array(world.copies);
  for(const d of world.draws)if(d.mover||d.live!==undefined||d.mesh.startsWith('drone'))
    m.fill(1,d.first,d.first+d.count);
  for(const d of world.chunks||[])m.fill(1,d.first,d.first+d.count);
  return m;
}
// Exact closest point on the selected static triangle surface. Query the
// placed mesh, never its pivot, which may be kilometres from a long wall.
export function surfaceDistance(L,eye){
  const {skin,VERT,INDEX,world:{data:D}}=L,cache=new Map();
  return (mesh,index)=>{
    if(!cache.has(mesh))cache.set(mesh,skin.shell(VERT,INDEX,mesh.first,mesh.count));
    const i=index*12;
    assert(i>=0&&i+12<=D.length&&mesh.count>0);
    const m=D[i+7]&15,w=D[i+4],h=D[i+5],d0=D[i+6];
    // Static place() scale jitter from the frozen page. CPU float32
    // approximates shader arithmetic. Angles, axes and eye are world-space.
    let j=0;
    if((w!==1||h!==1||d0!==1)&&![6,8,10,14,13,3].includes(m)){
      const f=Math.fround,mul=(a,b)=>f(a*f(b));
      const a=f(mul(D[i+11],7.313)+f(f(mul(w,.617)+mul(h,.291))+mul(d0,.473)));
      j=a-Math.floor(a);
    }
    const b=skin.stand(cache.get(mesh),D[i],D[i+1],D[i+2],D[i+3],w+.03*j,h+.01*j,d0+.03*j);
    const [d]=skin.near(b,eye,1e6);
    assert(d>=0&&d<1e6);
    return d;
  };
}
