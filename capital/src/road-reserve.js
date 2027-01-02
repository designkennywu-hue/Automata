// Index the actual ribbon edges, independently for each physical level. A deck
// above a garden must never punch a hole in the lawn below it.
const cross = (a,b,p) => (b[0]-a[0])*(p[2]-a[2]) - (b[2]-a[2])*(p[0]-a[0]);
const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
const cell = x => Math.floor(x/32);
const key = (i,j) => i*65536+j;
const EPS = 1e-7;

// Subtract one convex road polygon. Keep pieces convex so every surviving
// face can be emitted as a fan. Retain the original heights on sloping lots.
function difference(poly, road, out) {
  for (let i=0; i<road.length; i++) {
    const a=road[i], b=road[(i+1)%road.length];
    if (poly.every(p => cross(a,b,p)<=EPS)) { out.push(poly); return; }
  }
  let inside=poly;
  const start=out.length;
  for (let i=0; i<road.length; i++) {
    const a=road[i], b=road[(i+1)%road.length], keep=[], next=[];
    let p=inside[inside.length-1], u=cross(a,b,p);
    for (const q of inside) {
      const v=cross(a,b,q);
      if ((u<0 && v>0) || (u>0 && v<0)) {
        const cut=mix(p,q,u/(u-v));
        keep.push(cut); next.push(cut);
      }
      if (v<=0) keep.push(q);
      if (v>=0) next.push(q);
      p=q; u=v;
    }
    if (next.length<3) { out.length=start; out.push(poly); return; }
    if (keep.length>=3) out.push(keep);
    inside=next;
  }
}

export function roadReserve() {
  const grid=new Map();
  let stamp=0;
  function add(a,b,c,d=c) {
    if (d!==c && (cross(a,b,c)*cross(c,d,a)<=0 || cross(b,c,d)*cross(d,a,b)<=0 ||
        cross(a,b,c)*cross(b,c,d)<0)) {
      add(a,b,c); add(a,c,d); return;
    }
    const sign=cross(a,b,c);
    if (Math.abs(sign)<EPS) return;
    const p=c===d?[a,b,c]:[a,b,c,d];
    if(sign<0) p.reverse();
    const x0=Math.min(a[0],b[0],c[0],d[0]), x1=Math.max(a[0],b[0],c[0],d[0]);
    const z0=Math.min(a[2],b[2],c[2],d[2]), z1=Math.max(a[2],b[2],c[2],d[2]);
    const r={p,x0,x1,z0,z1,stamp:0};
    for(let i=cell(x0);i<=cell(x1);i++) for(let j=cell(z0);j<=cell(z1);j++) {
      const k=key(i,j);
      if(!grid.has(k)) grid.set(k,[]);
      grid.get(k).push(r);
    }
  }
  function query(a,b,c) {
    const x0=Math.min(a[0],b[0],c[0]), x1=Math.max(a[0],b[0],c[0]);
    const z0=Math.min(a[2],b[2],c[2]), z1=Math.max(a[2],b[2],c[2]);
    const hits=[]; stamp++;
    for(let i=cell(x0);i<=cell(x1);i++) for(let j=cell(z0);j<=cell(z1);j++) {
      const list=grid.get(key(i,j));
      if(list) for(const r of list) {
        if(r.stamp===stamp) continue;
        r.stamp=stamp;
        if(r.x0<=x1 && r.x1>=x0 && r.z0<=z1 && r.z1>=z0) hits.push(r.p);
      }
    }
    return hits;
  }
  function surface(emit,name,a,b,c) {
    const hits=query(a,b,c);
    if(!hits.length) return emit(name,a,b,c,c);
    let pieces=[[a,b,c]];
    for(const r of hits) {
      const next=[];
      for(const part of pieces) difference(part,r,next);
      if(!next.length) return;
      pieces=next;
    }
    for(const p of pieces) for(let i=2;i<p.length;i++)
      if(Math.abs(cross(p[0],p[i-1],p[i]))>EPS) emit(name,p[0],p[i-1],p[i],p[i]);
  }
  // Cut vertical curbs at each side-street mouth, including oblique joins.
  function curb(emit,a,b,depth) {
    let spans=[[0,1]];
    for(const r of query(a,b,b)) {
      let lo=0,hi=1;
      for(let i=0;i<r.length;i++) {
        const p=r[i], q=r[(i+1)%r.length], u=cross(p,q,a), v=cross(p,q,b);
        if(u<=EPS && v<=EPS) { hi=0; break; }
        if(u<0) lo=Math.max(lo,u/(u-v));
        if(v<0) hi=Math.min(hi,u/(u-v));
      }
      if(hi<=lo) continue;
      const rest=[];
      for(const [l,h] of spans) {
        if(l<lo) rest.push([l,Math.min(h,lo)]);
        if(h>hi) rest.push([Math.max(l,hi),h]);
      }
      spans=rest;
      if(!spans.length) return;
    }
    for(const [l,h] of spans) {
      const p=mix(a,b,l), q=mix(a,b,h);
      emit('streetcurb',[p[0],p[1]-depth,p[2]],[q[0],q[1]-depth,q[2]],q,p);
    }
  }
  function contains(x,z) {
    const list=grid.get(key(cell(x),cell(z))), p=[x,0,z];
    return list?.some(r=>r.p.every((a,i)=>cross(a,r.p[(i+1)%r.p.length],p)>=-EPS)) ?? false;
  }
  // Separating axes of the rotated footprint and of each candidate road.
  // Covers a road slicing through the middle even when all four corners miss.
  function overlaps(x,z,angle,width,depth,pad=0,low=-Infinity,high=Infinity) {
    const c=Math.cos(angle), s=Math.sin(angle), a=width/2+pad, b=depth/2+pad;
    const u=Math.abs(c)*a+Math.abs(s)*b, v=Math.abs(s)*a+Math.abs(c)*b;
    const lo=[x-u,0,z-v], hi=[x+u,0,z+v];
    for(const road of query(lo,hi,hi)) {
      if((low!==-Infinity && road.every(p=>p[1]<low)) ||
         (high!==Infinity && road.every(p=>p[1]>high))) continue;
      let clear=false;
      for(let i=0;i<road.length;i++) {
        const p=road[i], q=road[(i+1)%road.length];
        const nx=p[2]-q[2], nz=q[0]-p[0];
        if((x-p[0])*nx+(z-p[2])*nz + a*Math.abs(nx*c-nz*s)+b*Math.abs(nx*s+nz*c)<=EPS) {
          clear=true; break;
        }
      }
      if(clear) continue;
      let sides=15;
      for(const p of road) {
        const h=(p[0]-x)*c-(p[2]-z)*s, k=(p[0]-x)*s+(p[2]-z)*c;
        sides &= (h>=a?1:h<=-a?2:0) | (k>=b?4:k<=-b?8:0);
      }
      if(!sides) return true;
    }
    return false;
  }
  // Convex parcel vs. convex pavement, both at their real elevations.
  function intersects(ring,low=-Infinity,high=Infinity){
    const p=ring.map(([x,z])=>[x,0,z]), xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]);
    const lo=[Math.min(...xs),0,Math.min(...zs)],hi=[Math.max(...xs),0,Math.max(...zs)];
    const clear=(A,B)=>A.some((a,i)=>B.every(b=>cross(a,A[(i+1)%A.length],b)<=EPS));
    return query(lo,hi,hi).some(r=>!r.every(v=>v[1]<low)&&!r.every(v=>v[1]>high)&&!clear(r,p)&&!clear(p,r));
  }
  return {add,surface,curb,contains,overlaps,intersects};
}
