// Find long inner boulevards under the lower expressway. The terminal
// takes the curb lane, leaving the three through lanes and sidewalk intact.
export function connectCity(T,{M:main,B,line,at,high,project,height}){
  const ramps=[], roads=[...T.E.values()].filter(e=>e.kind==='main'&&e.l>=226);
  const central=roads.filter(e=>e.a===T.hub||e.b===T.hub);
  const fallback=roads.filter(e=>e.gate===undefined&&(T.gates.includes(e.a)||T.gates.includes(e.b))).sort((a,b)=>b.l-a.l);
  const candidates=(central.length?central:fallback).concat(roads.filter(e=>e.gate!==undefined && [e.a,e.b].includes(e.gate)));
  for(const road of candidates){
    const outer=road.gate!==undefined;
    const M=outer && T.gates.indexOf(road.gate)%2 ? B : main;
    const origin=outer?road.gate:central.length?T.hub:T.gates.includes(road.a)?road.a:road.b;
    // Avoid consecutive merges at the same junction when a short inner
    // grid already used this gate as its downtown approach.
    if(outer && ramps.some(r=>r.host===M && [r.street.a,r.street.b].includes(origin)))continue;
    const v=T.V[origin],next=T.V[road.a===origin?road.b:road.a];
    const hub=project(M,[v.x,v.z]);
    const t=[(next.x-v.x)/road.l,(next.z-v.z)/road.l];
    const dir=Math.sign(project(M,[next.x,next.z]).s-hub.s);
    if(Math.abs(project(M,[next.x,next.z]).s-hub.s)<.8*road.l)continue;
    if(outer && Math.abs(project(M,[next.x,next.z]).off)>10)continue;
    const available=Math.max(0,road.l-250);
    for(const side of [-1,1]){
      const entry=side<0, offset=outer||central.length||!entry?0:Math.min(44,available);
      const street=(s,w)=>[v.x+t[0]*s-t[1]*side*w,v.z+t[1]*s+t[0]*side*w];
      const finish=Math.min(road.l-51,entry?208:198);
      const mouth=street(offset+finish,21.6),centre=street(offset+finish,16.5);
      const foot=height(...mouth)+.02;
      const path=[],y=[];
      const ease=u=>u*u*(3-2*u);
      for(let i=0;i<=56;i++){
        const s=2+(finish-2)*i/56;
        const station=hub.s+(s+offset)*dir;
        const w=ease(Math.min(1,(s-2)/64));
        const deck=at(M,station,side*dir*9.8);
        const shoulder=street(offset+s,21.6);
        const p=deck.map((a,k)=>a+(shoulder[k]-a)*w);
        const u=Math.max(0,(s-45)/(finish-45)), k=.105;
        const a=Math.min(u,1-u),r=(a<k?a*a/(2*k):a-k/2)/(1-k);
        const h=high(M,station);
        path.push(p);y.push(h+(foot-h)*(u<.5?r:1-r));
      }
      if(y.some((h,i)=>i && Math.abs(h-y[i-1])>.092*Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])))continue;
      if(entry){path.reverse();y.reverse();}
      const L=line(entry?'City entrance':'City exit','ramp',path,2.85,{
        arm:outer?2+T.gates.indexOf(origin):dir>0?0:1,entry,mouth,centre,oneway:true,drop:true,host:M,inline:true,
        street:road,from:entry?road:M,to:entry?M:road
      });
      L.y=y;ramps.push(L);
    }
  }
  return ramps;
}

// A column must fit entirely inside a median, or entirely off the street.
// At junctions every intersecting street has veto power.
export function roadClearance(T,rule){
  const spans=[...T.E.values()].map(e=>{
    const a=T.V[e.a],b=T.V[e.b];
    return {x:a.x,z:a.z,dx:(b.x-a.x)/e.l,dz:(b.z-a.z)/e.l,
      length:e.l,half:rule[e.kind].half,median:e.kind==='main'?7:0};
  });
  return (x,z,r)=>spans.every(e=>{
    const u=x-e.x,v=z-e.z,s=u*e.dx+v*e.dz,offset=Math.abs(u*e.dz-v*e.dx);
    if(s>34+r && s<e.length-34-r && offset+r<=e.median)return true;
    const past=Math.max(0,-s,s-e.length);
    return past*past+offset*offset>(e.half+r+.55)**2;
  });
}

// Clip the actual parapet edge against nearby deck triangles in plan and
// elevation. Merely testing a sample could erase two whole spans at a fork.
export function exposed(H,L,a,b){
  let spans=[[0,1]];
  const cut=(p,q,r)=>{
    const dx=q[0]-p[0],dz=q[2]-p[2],ex=r[0]-p[0],ez=r[2]-p[2], det=dx*ez-dz*ex;
    if(Math.abs(det)<1e-7)return;
    function coords(v){
      const x=v[0]-p[0],z=v[2]-p[2], u=(x*ez-z*ex)/det,w=(z*dx-x*dz)/det;
      const h=v[1]-p[1]-u*(q[1]-p[1])-w*(r[1]-p[1]);
      return [u,w,1-u-w,.65+h,.65-h];
    }
    const A=coords(a), B=coords(b);
    let lo=0,hi=1;
    for(let k=0;k<A.length;k++){
      if(A[k]<0 && B[k]<0)return;
      if(A[k]<0)lo=Math.max(lo,A[k]/(A[k]-B[k]));
      if(B[k]<0)hi=Math.min(hi,A[k]/(A[k]-B[k]));
    }
    if(lo>=hi)return;
    const next=[];
    for(const [x,y] of spans){
      if(x<lo) next.push([x,Math.min(lo,y)]);
      if(y>hi) next.push([Math.max(x,hi),y]);
    }
    spans=next;
  };
  for(const [O,j] of H.around(a[0],a[2])){
    if(!spans.length)break;
    if(O===L || O.kind==='rail'||!O.xz[j+1]||Math.abs(O.y[j]-a[1])>3)continue;
    const edge=(i,d)=>[O.xz[i][0]-O.t[i][1]*d,O.y[i],O.xz[i][1]+O.t[i][0]*d];
    const p=edge(j,-O.half), q=edge(j+1,-O.half), r=edge(j+1,O.half), s=edge(j,O.half);
    cut(p,q,r);cut(p,r,s);
  }
  return spans.filter(([u,v])=>v-u>1e-5);
}
