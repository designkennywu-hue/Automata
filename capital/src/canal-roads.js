// Work in plan coordinates. The same graph feeds the asphalt, clearance
// reservations and traffic. Half edges point outwards from each junction.
const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v);
function graph(roads) {
  const nodes=new Map();
  for(const road of roads) {
    const arms=[road.p,road.p.slice().reverse()].map(p=>{
      const [x,z]=p[0], key=x+','+z;
      if(!nodes.has(key)) nodes.set(key,[]);
      const group=nodes.get(key);
      const arm={road,p,group,angle:Math.atan2(p[1][1]-z,p[1][0]-x)};
      group.push(arm);
      return arm;
    });
    arms[0].other=arms[1]; arms[1].other=arms[0];
  }
  for(const arms of nodes.values()) arms.sort((a,b)=>a.angle-b.angle);
  return nodes;
}

// Very shallow forks can share hundreds of metres of duplicate pavement.
// Retain the wider/longer trunk and move the branch to a real junction
// downstream where the carriageways have room to part.
export function separateForks(roads) {
  const limit=roads.length;
  for(let pass=0;pass<limit;pass++) {
    let best=null;
    for(const arms of graph(roads).values()) for(let i=0;i<arms.length && arms.length>1;i++) {
      let a=arms[i], b=arms[(i+1)%arms.length];
      const angle=(b.angle-a.angle+Math.PI*2)%(Math.PI*2);
      if(angle>.70 || best && angle>=best.angle || a.road===b.road) continue;
      if(a.road.half<b.road.half || a.road.half===b.road.half && a.p.length<b.p.length) [a,b]=[b,a];
      const width=a.road.half+b.road.half;
      let along=0;
      for(let j=1;j<a.p.length-1;j++) {
        along+=dist(a.p[j-1],a.p[j]);
        if(along<60 || dist(a.p[j],a.p.at(-1))<55) continue;
        const k=b.p.findIndex(point=>dist(point,b.p[0])>along+width*.65);
        if(k<1 || k>=b.p.length-1) break;
        const [x,z]=a.p[j], [u,v]=b.p[k];
        const heading=Math.atan2(v-z,u-x), forward=Math.atan2(a.p[j+1][1]-z,a.p[j+1][0]-x);
        const turn=heading-forward;
        if(dist([x,z],[u,v])<width*1.55 || Math.abs(Math.sin(turn))<.78 || Math.cos(turn)<0) continue;
        if(Math.cos(heading-Math.atan2(b.p[k+1][1]-v,b.p[k+1][0]-u))<.48) continue;
        best={a,b,j,k,angle}; break;
      }
    }
    if(!best) break;
    const {a,b,j,k}=best;
    roads.push({...a.road,p:a.p.slice(j)});
    a.road.p=a.p.slice(0,j+1);
    // Ease the bend at the first point beyond the shared section.
    const start=a.p[j], mid=b.p[k], end=b.p[k+1];
    const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
    const left=mix(mid,start,.35), right=mix(mid,end,.45);
    const curve=Array.from({length:6},(_,i)=>mix(mix(left,mid,i/5),mix(mid,right,i/5),i/5));
    b.road.p=[start,...curve,...b.p.slice(k+1)];
  }
  return roads;
}

// Follow the curb around a block. Taking the next clockwise exit from the
// reverse heading is a permutation of directed roads, so every lane belongs
// to exactly one closed route. No respawn or global pathfinding per frame.
export function blockRoutes(roads) {
  const nodes=graph(roads), routes=[];
  for(const arms of nodes.values()) for(const [i,arm] of arms.entries()) {
    arm.other.next=arms[(i+arms.length-1)%arms.length];
    arm.offset=arm.road.half>10 ? 8.55 : 5.25;
  }
  const at=(arm,s,side)=>{
    const [x,z]=arm.p[0], c=Math.cos(arm.angle), d=Math.sin(arm.angle);
    return [x+s*c-side*d,z+s*d+side*c];
  };
  for(const arms of nodes.values()) for(const arm of arms) {
    const back=arm.other, to=arm.next, a=arm.offset, b=to.offset;
    if(back===to) {
      // Turn around inside the apron before the end of a dead street.
      arm.turn=Array.from({length:15},(_,i)=>at(back,11-a*Math.sin(i*Math.PI/14),-a*Math.cos(i*Math.PI/14)));
      continue;
    }
    const theta=(back.angle-to.angle+2*Math.PI)%(2*Math.PI);
    const reach=Math.max(13,Math.max(a,b)/Math.tan(theta/2)+6);
    const exit=Math.min(reach,dist(back.p[0],back.p[1])*.96);
    const entry=Math.min(reach,dist(to.p[0],to.p[1])*.96);
    const p=at(back,exit,-a), q=at(to,entry,b);
    // Tangent control points keep the turn smooth on skew junctions.
    const h=Math.min(.55*dist(p,q),exit,entry);
    const u=at(back,exit-h,-a), v=at(to,entry-h,b);
    arm.turn=Array.from({length:13},(_,i)=>{
      const t=i/12,r=1-t;
      return p.map((x,k)=>r*r*r*x+3*r*r*t*u[k]+3*r*t*t*v[k]+t*t*t*q[k]);
    });
  }
  for(const arms of nodes.values()) for(const first of arms) {
    if(first.used) continue;
    const p=[];
    let arm=first;
    do {
      arm.used=true;
      const path=arm.p;
      for(let i=1;i<path.length-1;i++) {
        const [x,z]=path[i], a=path[i-1], b=path[i+1];
        const dx=b[0]-a[0], dz=b[1]-a[1], k=arm.offset/Math.hypot(dx,dz);
        p.push([x-dz*k,z+dx*k]);
      }
      p.push(...arm.turn);
      arm=arm.next;
    } while(arm!==first);
    p.push(p[0]);
    routes.push(p);
  }
  return routes;
}
