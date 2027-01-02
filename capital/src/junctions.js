// Build the asphalt boundary from the edge pairs of incoming surface roads.
// A through segment stays narrow. A T retains a straight back curb. Flyovers
// and tunnels belong to separate networks and must not be passed in here.
function hull(points) {
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  function half(points) {
    const side=[];
    for(const p of points) {
      while(side.length>1 && cross(side.at(-2),side.at(-1),p)<=1e-7) side.pop();
      side.push(p);
    }
    side.pop();
    return side;
  }
  points.sort((a,b)=>a[0]-b[0] || a[1]-b[1]);
  return half(points).concat(half(points.reverse()));
}

export function junctions(roads, tolerance, elevation, emit) {
  const nodes=[];
  for(const {p,half} of roads) for(const end of [false,true]) {
    const [x,z]=end?p.at(-1):p[0];
    const [u,v]=end?p.at(-2):p[1];
    const len=Math.hypot(u-x,v-z);
    if(len<.001) continue;
    let node=nodes.find(n=>Math.hypot(n[0]-x,n[1]-z)<tolerance);
    if(!node) {
      node=[x,z,0,0,[]];
      nodes.push(node);
    }
    node[2]++;
    node[3]=Math.max(node[3],half);
    node[4].push({x,z,dx:(u-x)/len,dz:(v-z)/len,half,len});
  }
  for(const [x,z,count,width,arms] of nodes) {
    if(count<2) continue;
    const points=[];
    for(const {x,z,dx,dz,half,len} of arms) {
      const reach=Math.min(len,count===2?width*.65:width+2);
      for(const offset of [-half,half]) for(const s of [0,reach])
        points.push([x+dx*s-dz*offset,z+dz*s+dx*offset]);
    }
    const edge=hull(points).map(([a,b])=>[a,elevation(a,b),b]);
    const center=[x,elevation(x,z),z];
    for(let i=0;i<edge.length;i++) emit(center,edge[i],edge[(i+1)%edge.length]);
  }
  return nodes;
}
