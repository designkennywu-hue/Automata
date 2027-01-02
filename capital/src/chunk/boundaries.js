// Two producers, one transverse section. Curve fitting cannot move the last two samples.
import graph from '../route-sections.json' with {type:'json'};
export const routeGraph=graph;
export function atRim(x,z){
  return graph.seams.find(({xyz:p})=>Math.hypot(x-p[0],z-p[2])<24);
}
export function attachRim(L,owner) {
  if(L.kind!=='way')return;
  for(const first of [true,false]){
    const i=first?0:L.xz.length-1,step=first?1:-1,section=atRim(...L.xz[i]);
    if(!section)continue;
    (L.sections??=[]).push(section);
    L.route=section.route;
    L.half=section.width/2;
    L.lanes=section.lanes;
    const [x,y,z]=section.xyz,[tx,tz]=section.tangent,dir=(owner==='canal'?1:-1)*(section.edge==='north'?1:-1);
    const station=j=>dir*(L.s[j]-L.s[i])*step;
    // Ease the heading and the vertical curve independently into the existing alignment.
    for(let j=i;j>=0&&j<L.y.length;j+=step){
      const s=station(j),d=Math.abs(s);
      if(d>=115)break;
      const blend=r=>{const t=Math.max(0,Math.min(1,(d-10)/(r-10)));return t*t*(3-2*t)};
      const u=blend(58),v=blend(115);
      L.xz[j]=[x+tx*s+(L.xz[j][0]-x-tx*s)*u,z+tz*s+(L.xz[j][1]-z-tz*s)*u];
      L.y[j]=y+section.grade*s+(L.y[j]-y-section.grade*s)*v;
    }
    for(let j=i;j>=0&&j<L.y.length&&Math.abs(station(j))<130;j+=step){
      const a=L.xz[Math.max(0,j-1)],b=L.xz[Math.min(L.xz.length-1,j+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
      L.t[j]=j===i?section.tangent:[(b[0]-a[0])/d,(b[1]-a[1])/d];
    }
  }
}

// Retain the outer portion in its own builder. The canyon owns the rest up to
// a lane taper sampled directly on the host edge, even on curved approaches.
function feederNormal([x,z]){
  for(const slip of graph.slips){
    const p=slip.p;
    for(let j=3;j<p.length-3;j+=3)if(Math.hypot(p[j]-x,p[j+2]-z)<.1){
      const dx=p[j+3]-p[j-3], dz=p[j+5]-p[j-1], d=Math.hypot(dx,dz);
      return [dx/d,dz/d];
    }
  }
}
export function rimSlips({line,E,W,project,at,high}){
  for(const slip of graph.slips){
    const {id,p,fromWorld}=slip, host=[E,W].find(L=>L.sections?.some(q=>q.id===slip.seam));
    if(!host)continue;
    const side=fromWorld?1:-1, stations=[];
    for(let i=0;i<p.length;i+=3)stations.push(p.slice(i,i+3));
    if(!fromWorld)stations.reverse();
    const north=host.sections.find(q=>q.id===slip.seam).xyz[2];
    const start=stations.findIndex(v=>v[2]>north)-1;
    if(start<0)throw Error('Missing rim ramp end '+id);
    const xz=[],y=[],rail=[],last=stations.at(-1);
    const run=project(host,[last[0],last[2]]).s;
    const crossing=run>100&&fromWorld;
    // The inside slip passes below the opposing carriageway before climbing.
    // Push it out beyond the fascia before coming up to the running height.
    const push=crossing?170:run>100?70:26;
    const join=host.s.findIndex(s=>s>=run+push);
    const lead=host.s.findIndex(s=>s>=run+push-35);
    const point=(x,h,z)=>{xz.push([x,z]);y.push(h)};
    // Short, parallel feeders start at the same normal as the through deck.
    if(run<=100){
      const edge=at(host,0,side*(host.half+4.6));
      point(edge[0],host.y[0],edge[1]);
    }
    for(let i=start;run>100&&i<stations.length;i++){
      const [x,h,z]=stations[i], q=project(host,[x,z]);
      if(i!==start&&q.s>=host.s[lead])break;
      const u=(i-start)/(stations.length-1-start);
      const s=q.s, extra=crossing?8:3;
      const edge=at(host,s,side*(host.half+3.9+extra));
      const blend=Math.min(1,Math.max(0,(u-.44)/.56)), a=blend*blend*(3-2*blend);
      const deck=high(host,s);
      point(x+(edge[0]-x)*a,crossing?Math.min(h,deck-8.4):h+(deck-h)*a,z+(edge[1]-z)*a);
    }
    const end=xz.length-1, first=host.s.findIndex(s=>s>project(host,xz[end]).s+5);
    const finish=host.s.findIndex(s=>s>=host.s[join]+110);
    for(let j=first;j<=finish;j++){
      const u=Math.min(1,(j-first+1)/(join-first+1)), blend=u*u*(3-2*u);
      const b=at(host,host.s[j],side*(host.half+3.9+(crossing?8:run>100?3:.7)*(1-blend)));
      point(b[0],host.y[j]-(crossing?8.4:0)*(1-blend),b[1]);
      if(j>=join)rail.push([xz.length-1,j]);
    }
    // Limit the sag and crest curves without pulling the merge off its seat.
    for(let n=0;n<10;n++){
      const prev=y.slice();
      for(let i=1;i<rail[0][0];i++)y[i]=(prev[i-1]+2*prev[i]+prev[i+1])*.25;
    }
    const L=line(id,'ramp',xz,{y,route:id,merge:{side,host,rail,fromWorld}});
    L.t[0]=run<=100?host.t[0]:feederNormal(xz[0]).map(v=>fromWorld?v:-v);
    (host.openings??=[]).push({side,first:join,last:finish});
    L.taper=new Map();
    for(const [i,j] of rail){
      L.t[i]=host.t[j];
      const t=(host.s[j]-host.s[join])/(host.s[finish]-host.s[join]);
      L.taper.set(i,1-t*t*(3-2*t));
    }
  }
}

export function feedRim(lines,at,high,project) {
  for(const l of lines){
    if(l.kind!=='ramp')continue;
    for(const first of [true,false]){
      const end=first?0:l.xz.length-1, step=first?1:-1, seam=atRim(...l.xz[end]);
      if(!seam){
        const t=feederNormal(l.xz[end]);
        if(t)l.t[end]=t;
        continue;
      }
      const host=lines.find(r=>r.sections?.includes(seam));
      if(!host)continue;
      const side=Math.sign(project(host,l.xz[end]).off);
      const last=host.sections.includes(seam)&&host.xz.at(-1)[1]===seam.xyz[2]?host.len:0;
      for(let i=end;i>=0&&i<l.xz.length;i+=step){
        const d=Math.abs(l.s[i]-l.s[end]);if(d>148)break;
        const s=last?last-d:d, edge=at(host,s,side*(host.half+4.6));
        const v=Math.min(1,d/148), a=1-v*v*(3-2*v);
        l.xz[i]=l.xz[i].map((x,k)=>x+(edge[k]-x)*a);
        l.y[i]+=(high(host,s)-l.y[i])*a;
      }
      l.t=l.xz.map((p,i)=>{
        if(i===end)return seam.tangent.map(t=>t*(last?step*-1:step));
        const a=l.xz[Math.max(i-1,0)],b=l.xz[Math.min(i+1,l.xz.length-1)],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
        return [(b[0]-a[0])/d,(b[1]-a[1])/d];
      });
    }
  }
}

// Route polylines already carry the physical offset of each slip.
export function mapLine(l) {
  return {p:lanePath(l),w:l.half*2,rail:l.kind==='rail',id:l.route??l.name,heights:l.y,lanes:l.lanes};
}

// Continue into the outside through lane as the slip pavement tapers to zero.
// Reversing the test direction must reverse the same path, not mirror it onto the shoulder.
export function lanePath(l) {
  if(!l.merge)return l.xz;
  const {side,host,rail}=l.merge;
  const path=l.xz.slice();
  for(const [i,j] of rail){
    const outer=host.lanes?.at(-1)??host.half-2.45;
    const shift=side*(outer+(host.half+l.half-outer)*l.taper.get(i));
    const [x,z]=host.xz[j], [dx,dz]=host.t[j];
    path[i]=[x-dz*shift,z+dx*shift];
  }
  return path;
}
