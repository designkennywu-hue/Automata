import {roadReserve} from './road-reserve.js';
import {junctions} from './junctions.js';

export function subdivide(p,step) {
  const points=[p[0]];
  for(let i=1;i<p.length;i++) {
    const [x,z]=p[i-1], dx=p[i][0]-x, dz=p[i][1]-z;
    const n=Math.ceil(Math.hypot(dx,dz)/step);
    for(let j=1;j<=n;j++) points.push([x+dx*j/n,z+dz*j/n]);
  }
  return points;
}

// Identical offsets for the placement pass and the renderer.
export function ribbonEdge(p,h,y) {
  const loop=p.length>2 && p[0][0]===p.at(-1)[0] && p[0][1]===p.at(-1)[1];
  return p.map(([x,z],i)=>{
    const a=p[i-1]??(loop?p.at(-2):p[0]), b=p[i+1]??(loop?p[1]:p.at(-1));
    const dx=b[0]-a[0], dz=b[1]-a[1], k=h/(Math.hypot(dx,dz)||1);
    return [[x+dz*k,y,z-dx*k],[x-dz*k,y,z+dx*k]];
  });
}
function reserve(index,p,h) {
  const edge=ribbonEdge(p,h,0);
  for(let i=1;i<p.length;i++) index.add(edge[i-1][0],edge[i][0],edge[i][1],edge[i-1][1]);
}

// The subdivision plan ends local streets at the outside of the sidewalk.
// Project each approach onto its own surface boulevard. No snapping to the
// rail, ramps, parallel frontage roads, or the closed end of a blind alley.
export function joinBoulevards(streets,roads,blocked) {
  const segments=new Map(), bin=x=>Math.floor(x/64), key=(i,j)=>i*65536+j;
  for(const {p,half} of roads) for(let i=1;i<p.length;i++) {
    const [x,z]=p[i-1], [u,v]=p[i], len=Math.hypot(u-x,v-z);
    if(len<.01) continue;
    const seg={x,z,dx:(u-x)/len,dz:(v-z)/len,len,half};
    for(let a=bin(Math.min(x,u)-29);a<=bin(Math.max(x,u)+29);a++)
      for(let b=bin(Math.min(z,v)-29);b<=bin(Math.max(z,v)+29);b++) {
        const id=key(a,b);
        if(!segments.has(id)) segments.set(id,[]);
        segments.get(id).push(seg);
      }
  }
  const joins=[], surface=roadReserve();
  for(const r of roads) reserve(surface,subdivide(r.p,9),r.half);
  for(const street of streets) {
    if(street.kind==='link') continue;
    const {p}=street;
    for(const end of [0,1]) {
      if(end && street.blind) continue;
      const [x,z]=end?p.at(-1):p[0], [u,v]=end?p.at(-2):p[1];
      const length=Math.hypot(x-u,z-v);
      if(length<.01) continue;
      const ax=(x-u)/length, az=(z-v)/length;
      let best=null;
      for(const seg of segments.get(key(bin(x),bin(z)))||[]) {
        const {dx,dz,len,half}=seg;
        const t=Math.max(0,Math.min(len,(x-seg.x)*dx+(z-seg.z)*dz));
        const X=seg.x+t*dx-x, Z=seg.z+t*dz-z, dist=Math.hypot(X,Z), gap=dist-half;
        if(gap<-.1) { best=null; break; }
        if(gap>15 || (best && gap>=best.gap)) continue;
        const cos=(ax*X+az*Z)/dist;
        if((gap>10 && cos<.85) || cos<.34 || Math.abs(dx*az-dz*ax)<.33) continue;
        // Blend skewed approaches back towards the perpendicular, staying
        // inside the original street corridor at the property line.
        const along=(gap+1.4)/Math.max(.75,cos);
        const ex=x+ax*along+X/dist*(gap+1.4-along*cos);
        const ez=z+az*along+Z/dist*(gap+1.4-along*cos);
        if(!surface.contains(ex,ez) || blocked((x+ex)/2,(z+ez)/2) || blocked(ex,ez)) continue;
        if(gap>10 && [.2,.4,.6,.8].some(t=>blocked(x+t*(ex-x),z+t*(ez-z)))) continue;
        best={gap,point:[ex,ez],start:[x,z],street,end,normal:[X/dist,Z/dist]};
      }
      if(!best) continue;
      if(end) p.push(best.point); else p.unshift(best.point);
      joins.push(best);
    }
  }
  return joins;
}

// Use the same normals and elevations as pave, including the closing turn.
export function reserveDecks(index,H,pad=0) {
  for(const l of H.lines) {
    const edge=(i,q)=>{
      const [x,z]=l.xz[i], [dx,dz]=l.t[i], v=q*(l.half+pad);
      return [x-dz*v,l.y[i],z+dx*v];
    };
    for(let i=1;i<l.xz.length;i++)
      index.add(edge(i-1,-1),edge(i,-1),edge(i,1),edge(i-1,1));
  }
}

export function corridors(roads,streets,H,approaches=[]) {
  const ground=roadReserve(), elevated=roadReserve();
  for(const s of streets) reserve(ground,s.p,s.w/2-.18);
  for(const r of roads) reserve(ground,subdivide(r.p,9),r.half);
  for(const r of approaches) reserve(ground,r.p,r.half);
  const nodes=junctions(roads,6,()=>0,ground.add);
  reserveDecks(elevated,H,1);
  const blocked=(...args)=>ground.overlaps(...args)||elevated.overlaps(...args);
  return {ground,elevated,blocked,nodes};
}

// Carry lanes around a civic site. Split at both circle crossings even
// when a single long segment spans the whole site. Leave the trunk roads
// and elevated network untouched.
export function civicWalks(streets,sites) {
  let routes=streets;
  const walks=[];
  for(const {x,z,r} of sites) {
    const next=[], radius=r+4;
    let cuts=0;
    for(const s of routes) {
      const pieces=[];
      let line=[];
      const flush=()=>{if(line.length>1) pieces.push(line); line=[];};
      let changed=false;
      for(let i=1;i<s.p.length;i++) {
        const a=s.p[i-1], b=s.p[i], u=a[0]-x, v=a[1]-z;
        const dx=b[0]-a[0], dz=b[1]-a[1], len=dx*dx+dz*dz;
        if(len<1e-8) continue;
        if(!line.length) line.push(a);
        const t=-(u*dx+v*dz)/len, h=(radius*radius-(u+dx*t)**2-(v+dz*t)**2)/len;
        if(h<=0 || t+Math.sqrt(h)<=0 || t-Math.sqrt(h)>=1) { line.push(b); continue; }
        changed=true;
        const at=f=>[a[0]+f*dx,a[1]+f*dz];
        const lo=t-Math.sqrt(h), hi=t+Math.sqrt(h);
        if(lo>1e-5) line.push(at(lo));
        flush();
        if(hi<.99999) line=[at(hi),b];
      }
      if(!changed) { next.push(s); continue; }
      flush(); cuts++;
      for(const p of pieces) next.push({...s,p});
    }
    if(cuts) {
      const n=Math.ceil(radius*.65), p=[];
      for(let i=0;i<n;i++) p.push([x+radius*Math.cos(i*2*Math.PI/n),z+radius*Math.sin(i*2*Math.PI/n)]);
      p.push(p[0]);
      walks.push({p,w:7,kind:'walk',id:'walk-'+walks.length,blind:false,market:false});
    }
    routes=next;
  }
  return [...routes,...walks];
}
