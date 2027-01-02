// Common section for the Mouth apron, the existing cave mains and the canal threshold.
import world from './world-map.json' with {type:'json'};
import {routeGraph} from './chunk/boundaries.js';
import {CAVE,edgeN,caveGround} from './land.js';
import {subdivide} from './canal-plan.js';
const points=p=>Array.from({length:p.length/2},(_,i)=>[p[i*2],p[i*2+1]]);
export {caveGround} from './land.js';
export const caveMains=world.cave.roads.map(([width,p],i)=>{
  const {id,name,outcome,modes}=routeGraph.mains[i];
  return {id,name,modes,kind:outcome,p:points(p),half:Math.min(width/2-.5,width>=24?10.6:7.6)};
});
export const caveLinks=routeGraph.links.filter(l=>l.deck==='cave').map(l=>({...l,p:points(l.p),half:l.width/2}));
export const portals=[];
for(const r of caveMains){
  const points=subdivide(r.p,6);
  for(const [x,z] of points)if(Math.abs(z-edgeN(x))<42){
    const m=r.half+14;
    portals.push([x-m,x+m]);
  }
}
// Reserve both banks through the full thickness of the arched wall.
for(const [x,z] of subdivide(points(world.cave.canal),6)){
  if(Math.abs(z-edgeN(x))>=96)continue;
  const m=world.cave.half+24;
  portals.push([x-m,x+m]);
}
export function openings(ranges){
  const out=[];
  for(const [a,b] of [...ranges,...portals].sort((a,b)=>a[0]-b[0])){
    if(out.length&&a<=out.at(-1)[1]+10)out.at(-1)[1]=Math.max(out.at(-1)[1],b);
    else out.push([a,b]);
  }
  return out;
}

// A descending approach, measured backwards from the through street.
// Reserve the last two spans for a perpendicular, level T landing.
export function approach(fly,ramp){
  let p=points(fly);
  // Fair the imported polyline before sampling the drive deck and its piers.
  for(let pass=0;pass<5;pass++)p=p.map((v,i)=>i<2||i>=p.length-2?v:
    v.map((a,k)=>(p[i-1][k]+2*a+p[i+1][k])/4));
  const [x,z]=p.at(-1), prev=p.at(-2);
  const tangent=[x-prev[0],z-prev[1]], len=Math.hypot(...tangent);
  const dst=ramp.slice(-2), options=caveMains.filter(r=>r.kind==='drive')
    .flatMap(r=>r.p.slice(1,-1).map((b,i)=>({r,b,i})));
  const score=({b})=>Math.hypot(b[0]-dst[0],b[1]-dst[1])+1.7*Math.hypot(b[0]-x,b[1]-z);
  const {r,b,i}=options.sort((a,b)=>score(a)-score(b))[0];
  const a=r.p[i],c=r.p[i+2], tx=c[0]-a[0],tz=c[1]-a[1], d=Math.hypot(tx,tz);
  const side=Math.sign((x-b[0])*tz-(z-b[1])*tx);
  const n=[side*tz/d,-side*tx/d];
  const target=b.map((v,j)=>v+n[j]*(r.half-1));
  const l=Math.hypot(target[0]-x,target[1]-z);
  for(let j=1;j<=12;j++){
    const t=j/12,u=1-t;
    p.push(target.map((v,k)=>[x,z][k]*u*u*(1+2*t)+v*t*t*(1+2*u)
      + l*(t*u*u*tangent[k]/len+u*t*t*n[k])));
  }
  const s=p.map(()=>0);
  for(let j=p.length-2;j>=0;j--)s[j]=s[j+1]+Math.hypot(p[j][0]-p[j+1][0],p[j][1]-p[j+1][1]);
  const bottom=caveGround(...target)+.16, top=CAVE.floor+27;
  const ease=t=>t<.15?t*t/.3:t>.85?.85-(1-t)**2/.3:t-.075;
  const xyz=p.map(([u,v],j)=>{
    // Keep the transverse section above the high side of the apron.
    const deck=bottom+(top-bottom)*ease(Math.min(1,s[j]/590))/.85;
    const shoulder=caveGround(u,v-8)+.24;
    const h=Math.max(deck,shoulder)+Math.max(0,.65-Math.abs(shoulder-deck))**2/2.6;
    return [u,h,v];
  });
  // The blind end in the western rock becomes a return to the nearest
  // downstream gallery junction, inside the current cave envelope.
  const [wx,wz]=p[0], west=caveMains.filter(r=>r.name==='West Gallery')
    .flatMap(r=>[r.p[0],r.p.at(-1)]).filter(([,z])=>z>wz)
    .sort(([x,z],[u,v])=>Math.hypot(x-wx,z-wz)-Math.hypot(u-wx,v-wz))[0];
  const length=Math.hypot(west[0]-wx,west[1]-wz), steps=Math.ceil(length/8);
  const tangentLength=Math.hypot(p[1][0]-wx,p[1][1]-wz);
  const control=p[0].map((v,k)=>v+.52*length*(v-p[1][k])/tangentLength);
  const end=[west[0]-4,west[1]], start=Array.from({length:steps+1},(_,j)=>{
    const t=j/steps,u=1-t;
    return end.map((v,k)=>u**3*p[0][k]+3*u*u*t*control[k]+3*u*t*t*(v-(k?0:length*.46))+t**3*v);
  });
  let run=0;
  const dist=start.map(([x,z],j)=>j?run+=Math.hypot(x-start[j-1][0],z-start[j-1][1]):0);
  const landing=caveGround(...end)+.16;
  const descent=start.map(([x,z],j)=>[x,top+(landing-top)*ease(dist[j]/run)/.85,z]);
  return [{name:'Under expressway',kind:'way',half:12.6,pts:xyz.slice(0,-12)},
    {name:'Mouth ramp',kind:'ramp',half:7.6,pts:xyz.slice(-13)},
    {name:'West Gallery ramp',kind:'ramp',half:7.6,pts:descent}];
}

// Intersect the exported alignments once. Reserve a clear span over the
// channel and towpaths, with a parabolic easing at either end of each grade.
const channel=points(world.cave.canal);
export const crossings=[];
for(const r of caveMains){
  for(let i=1;i<r.p.length;i++){
    const [x,z]=r.p[i-1],dx=r.p[i][0]-x,dz=r.p[i][1]-z,l=Math.hypot(dx,dz);
    for(let j=1;j<channel.length;j++){
      const [u,v]=channel[j-1],a=channel[j][0]-u,b=channel[j][1]-v,D=dx*b-dz*a;
      if(Math.abs(D)<1e-6)continue;
      const t=((u-x)*b-(v-z)*a)/D,s=((u-x)*dz-(v-z)*dx)/D;
      if(t<0||t>=1||s<0||s>=1)continue;
      const span=(world.cave.half+4)*l*Math.hypot(a,b)/Math.abs(D);
      crossings.push({id:r.id,x:x+dx*t,z:z+dz*t,c:dx/l,s:dz/l,span,half:r.half});
    }
  }
}
const ease=d=>d<0?0:d<16?d*d/32:d-8;
function rise(d){
  // 6.85 m over 148 m, with 16 m vertical curves and 5.2% peak.
  return Math.max(0,6.85*(1-(ease(d)-ease(d-132))/132));
}
export function streetLevel(x,z){
  const base=caveGround(x,z);
  for(const b of crossings){
    const dx=x-b.x,dz=z-b.z,v=Math.abs(dx*b.s-dz*b.c);
    if(v>b.half+62)continue;
    const d=Math.abs(dx*b.c+dz*b.s)-b.span;
    if(d>148)continue;
    // The deck is level across the carriageway. Foot links land on it
    // and descend to the adjoining lower quay.
    const start=v-b.half;
    const blend=Math.max(0,Math.min(1,start/45));
    const u=dx*b.c+dz*b.s;
    return base+(caveGround(b.x+b.c*u,b.z+b.s*u)+rise(d)-base)*(1-blend);
  }
  return base;
}

// Emit from the very same cross-sections as the road, including on bends.
export function bridgeEdge(A,B,{flip,face,barriers,guard}){
  const mid=(p,q)=>[(p[0]+q[0])/2,(p[2]+q[2])/2];
  const [x,z]=mid(A[0],B[1]),h=(A[0][1]+B[1][1])/2-caveGround(x,z);
  if(h<.34)return;
  const down=([a,y,b],d)=>[a,y-d,b],n='streetcurb';
  const [a,c]=A,[b,d]=B,low=.95;
  face(n,down(a,low),down(c,low),down(d,low),down(b,low));
  for(const [p,q,r,s] of [[a,b,c,d],[d,c,b,a]]){
    face(n,p,q,down(q,low),down(p,low));
    if(h<.85)continue;
    const [u,v]=mid(p,q);
    if(caveLinks.some(link=>link.p.some(pt=>Math.hypot(pt[0]-u,pt[1]-v)<10)))continue;
    const inset=(p,r,t)=>[p[0]+(r[0]-p[0])*t,p[1],p[2]+(r[2]-p[2])*t];
    const i=inset(p,r,.029),j=inset(q,s,.029),P=down(p,-1.2),Q=down(q,-1.2),I=down(i,-1.2),J=down(j,-1.2);
    face(n,P,Q,q,p); face(n,i,j,J,I); flip(n,P,Q,J,I);
    guard(barriers,inset(p,r,.0145),inset(q,s,.0145),.44,1.2);
  }
}
export function bankSupports(frame,reserved){
  for(const b of crossings)for(const side of [-1,1])for(let d=b.span+3;d<=b.span+128;d+=36){
    const x=b.x+side*d*b.c,z=b.z+side*d*b.s,y=caveGround(x,z),h=streetLevel(x,z)-y-.72;
    if(h<.4)continue;
    const f=frame(x,z,Math.atan2(-b.s,b.c)),rock=[.29,.29,.27];
    // Frame the lower road with two outboard footings and a full cap.
    const span=reserved && z>=3000 ? b.half+3.2 : 4;
    for(const i of [-1,1]) {
      const offset=i*span,[X,Z]=f.at(0,offset),base=caveGround(X,Z);
      f('box',0,base-.8,offset,4.6,1.2,3.1,'stone',rock);
      f('box',0,base+.2,offset,2.2,Math.max(.25,y+h-.8-base),2.2,'stone',rock);
    }
    f('box',0,y+h-.84,0,3,.89,Math.max(b.half*1.85,2*span+2.5),'stone',[.38,.37,.33]);
  }
}

// Links drawn between opposite towpaths cross the channel at a different
// level. Keep the middle clear for craft and land each flight on the bank.
export function quayCrossing(link,frame){
  if(link.outcome!=='walk'||link.p.length!==2)return false;
  const [[x,z],[u,v]]=link.p,dx=u-x,dz=v-z,L=Math.hypot(dx,dz);
  const mx=(x+u)/2,mz=(z+v)/2;
  if(!channel.some(([a,b])=>Math.hypot(a-mx,b-mz)<10))return false;
  const f=frame(mx,mz,Math.atan2(-dz,dx)),deck=Math.max(caveGround(x,z),caveGround(u,v))+6.95;
  const rail=[.19,.31,.31],rim=[.55,.28,.105],stone=[.39,.37,.32];
  const landing=9,width=link.half*2,paths=[[],[]];
  const tread=(s,top,d,h,open=false)=>{
    f('box',s,top-h,0,d+.025,h,width,'stone',stone,{seed:.51});
    for(const side of [-1,1]){
      const at=side*(width/2-.105);
      f('box',s,top-.05,at,d+.035,.38,.21,'stone',rail,{seed:.51});
      f('box',s,top+1,at,d+.036,.13,.21,'plain',rim,{seed:.51});
      if(!open)f('box',s,top+.3,at,.085,.78,.085,'plain',rail,{seed:.51});
    }
  };
  tread(0,deck,landing*2,.76,true);
  for(let s=-8;s<=8;s+=1.6)for(const e of [-1,1])
    f('box',s,deck+.3,e*(link.half-.105),.12,.8,.12,'plain',rail,{seed:.51});
  for(const side of [-1,1]){
    const bank=side<0?caveGround(x,z):caveGround(u,v),base=bank+.22;
    const n=Math.ceil((deck-base)/.18),d=(L/2-landing)/n;
    const path=paths[side<0?0:1];
    for(let j=0;j<n;j++){
      const top=base+(deck-base)*j/n,s=side*(L/2-(j+.5)*d);
      tread(s,top,d,.7);
      const [a,b]=f.at(s,0);path.push([a,top,b]);
    }
    const [a,b]=f.at(side*(landing-.2),0);
    path.push([a,deck,b]);
    for(const k of [-1,1])f('box',side*10,bank-.4,k*1.42,.95,deck-bank-.63,.85,'ribs',rail,{seed:.51});
    f('box',side*9.2,deck-1.12,0,2.8,.53,width,'stone',stone,{seed:.51});
    f('box',side*9.2,deck-1.22,0,.22,.12,width,'glow',[.98,.37,.075],{seed:2});
  }
  link.steps=paths[0].concat(paths[1].reverse());
  return true;
}
