// Keep the real street edges as the frame of reference for every later pass.
// Compact decimetre rings start with the frontage, then run counterclockwise.
export function parcelIndex(source){
  const rings=[], records=[], byBlock=new Map();
  function add(id,p,entry,streetEdges){
    const lot=source.lots[id],block=lot[2], ring=p.slice(entry).concat(p.slice(0,entry));
    const front=ring[0],dx=ring[1][0]-front[0],dz=ring[1][1]-front[1];
    let back=0,deep=-Infinity, corner=0;
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
      const dist=dx*(z+v-2*front[1])-dz*(x+u-2*front[0]);
      if(dist>deep){back=i;deep=dist;}
      if(streetEdges.has(ring[i]))corner|=1<<i;
    }
    const poly=ring.flatMap(([x,z])=>[Math.round(x*10),Math.round(z*10)]);
    const row=[rings.length,ring.length,back,corner,lot[3],(Math.imul(id+1,2654435761)>>>16)%3];
    rings.push(...poly);
    records.push(row);
    const peers=byBlock.get(block)??[];
    for(const other of peers){
      if(!party(ring,other.ring))continue;
      row.push(other.id);other.row.push(id);
    }
    peers.push({id,row,ring});byBlock.set(block,peers);
  }
  return {rings,records,add};
}
// Parallel boundaries within the side setback, overlapping along at least 2 m.
function party(a,b){
  for(let i=0;i<a.length;i++){
    const [x,z]=a[i],[u,v]=a[(i+1)%a.length],dx=u-x,dz=v-z,L=Math.hypot(dx,dz);
    if(L<2)continue;
    for(let j=0;j<b.length;j++){
      const [X,Z]=b[j],[U,V]=b[(j+1)%b.length];
      if(Math.abs(dx*(Z-z)-dz*(X-x))>2.6*L||Math.abs(dx*(V-z)-dz*(U-x))>2.6*L)continue;
      const hi=((X-x)*dx+(Z-z)*dz)/L,lo=((U-x)*dx+(V-z)*dz)/L;
      if(Math.min(hi,L)-Math.max(0,lo)>2)return true;
    }
  }
  return false;
}
