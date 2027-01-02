// Tie each descending ramp to a surveyed side of the collector network.
// Traffic routes keep their original chainage. Section widths, tangents,
// heights and the end cut are taken from the generated road at either end.
const {hypot,atan2,ceil,min,max}=Math;
const add=([x,z],[dx,dz],k)=>[x+k*dx,z+k*dz], sub=([x,z],[u,v])=>[x-u,z-v];
const dot=([x,z],[u,v])=>x*u+z*v, length=p=>hypot(...p), normal=([x,z])=>[-z,x];
const unit=p=>p.map(a=>a/length(p));
const mix=(a,b,t)=>add(a,sub(b,a),t);

// Survey anchors select the intended catchment even where an unrelated
// street is closer, e.g. across the viaduct or behind the slip road.
// tip, destination on street, length of the two tangent controls in m.
const sites=[
  [1816,8317,1804,7980,73,117],
  [1632,8035,1631,7983,21,15],
  [1448,7754,1606,7684,81,72],
  [1270,7471], // survey cut through the perimeter walk
  [-1074,5959,-1062,5890,23,24],
  [-1224,5658,-1062,5767,111,192]
];
function street(roads,x,z){
  let best=null,score=36;
  for(const r of roads){
    if(r.kind!=='street')continue;
    const [a,b]=r.xz,t=unit(sub(b,a)),len=length(sub(b,a));
    if(len<26)continue;
    const target=add(a,t,max(12,min(len-12,dot(t,sub([x,z],a)))));
    const d=length(sub(target,[x,z]));
    if(d<score){score=d;best={target,t,half:r.half,road:r};}
  }
  return best;
}
function alignment(L,site,hit,cut){
  const p=L.xz.at(-1),v=L.t.at(-1);
  let q,t,out;
  if(cut){
    q=[cut.x,cut.z];out=[cut.width*.5,cut.width*cut.slope*.5];
    t=unit([cut.slope,-1]);
  }else{
    const n=normal(hit.t);
    t=dot(n,sub(hit.target,p))>0?n:n.map(a=>-a);
    q=add(hit.target,t,-hit.half);
    out=normal(t).map(a=>a*5.5);
  }
  const d=length(sub(q,p)), a=add(p,v,site[4]??d*.34), b=add(q,t,-(site[5]??d*.36));
  const count=max(6,ceil((length(sub(a,p))+length(sub(b,a))+length(sub(q,b)))/8));
  const path=[];let chain=0;
  for(let i=0;i<=count;i++){
    const k=i/count;
    const p0=mix(p,a,k),p1=mix(a,b,k),p2=mix(b,q,k);
    const c=mix(p0,p1,k),e=mix(p1,p2,k);
    const at=i===0?p:i===count?q:mix(c,e,k);
    const side=normal(unit(sub(e,c)));
    if(i)chain+=length(sub(at,path.at(-1).at));
    path.push({at,side,chain});
  }
  const base=L.y.at(-1)+.07, end=cut?10.02:10.05;
  for(const s of path){
    const k=max(0,1-(chain-s.chain)/min(11,chain*.58));
    s.half=L.half+(length(out)-L.half)*k*k;
    const offset=s===path.at(-1)?out:s.side.map(a=>a*s.half);
    s.y=end+(base-end)*max(0,1-s.chain/min(26,chain));
    s.edge=[add(s.at,offset,-1),add(s.at,offset,1)];
  }
  return path;
}
function find(w,site){
  return w.H.drops.find(l=>length(sub(l.xz.at(-1),site))<18&&l.t.at(-1)[1]<-.69);
}
function clearance(p,a,b){
  const d=sub(b,a),t=dot(sub(p,a),d)/(dot(d,d)||1);
  return length(sub(p,add(a,d,max(0,min(1,t)))));
}
function blocked(w,L,roads,hit,p,terrain){
  if([...p.edge,p.at].some(a=>terrain(...a)>p.y-.007))return true;
  // Project onto the actual deck sections. Sparse samples at alternate
  // pier positions miss narrow clashes on the insides of bends.
  for(const [line,j] of w.H.around(...p.at)){
    if(line===L||!line.xz[j+1])continue;
    if(clearance(p.at,line.xz[j],line.xz[j+1])<p.half+line.half)return true;
  }
  for(const r of roads){
    if(r===hit?.road)continue;
    for(let i=1;i<r.xz.length;i++)
      if(clearance(p.at,r.xz[i-1],r.xz[i])<p.half+r.half+.15)return true;
  }
  return false;
}
// Fit the one climbing shoulder before tessellating the valley. The last
// 140 m lie on the level basin, where the precise kerb is fitted later.
export function spurCuts(w){
  const s=sites[0],l=find(w,s);
  if(!l)return [];
  const path=alignment(l,s,{target:s.slice(2,4),t:unit([1,-.022]),half:5});
  return [{xz:path.map(p=>p.at),half:11}];
}
export function spurs(w,roads,lanes,put,terrain){
  const joined=[];
  for(const s of sites){
    const L=find(w,s);
    if(!L)continue;
    const cut=s.length===2?w.T.valleyCuts?.find(c=>c.spur):null;
    const hit=s.length>2?street(roads,s[2],s[3]):null;
    if(!hit&&!cut)continue;
    const path=alignment(L,s,hit,cut);
    const total=path.at(-1).chain;
    // Do not paint on top of another road or across a rising hillside if
    // a changed plan moves a contact. Only the intended kerb may touch.
    if(path.some(p=>blocked(w,L,roads,hit,p,terrain)))continue;
    const xz=path.map(p=>p.at),half=path.at(-1).half;
    const shape={xz,half,kind:'spur',tip:L.xz.at(-1),to:path.at(-1).at};
    roads.push(shape);joined.push(shape);
    const section=(p,i)=>[p.edge[i][0],p.y,p.edge[i][1]];
    const uv=(p,i)=>[i?p.half:-p.half,p.half,p.chain];
    const beam=(a,b,width,bottom,top,mat,color,near)=>{
      const [x,z]=mix(a,b,.5),[dx,dz]=sub(b,a);
      put('box',x,bottom,z,hypot(dx,dz),top-bottom,width,mat,color,
        {rot:atan2(-dz,dx),near,seed:.54});
    };
    let nextLight=total-18,nextPost=12;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      const points=[[a,0],[a,1],[b,1],[b,0]];
      lanes.push({P:points.map(v=>section(...v)),N:points.map(v=>uv(...v))});
      const base=min(a.y,b.y)-.026;
      if(terrain(...a.at)<9.924||terrain(...b.at)<9.924)
        beam(a.at,b.at,2*max(a.half,b.half),base-1.19,base,'raw',[.29,.285,.255]);
      for(const j of [0,1]){
        const from=a.edge[j],to=b.edge[j];
        const inner=min(a.y,b.y),outer=max(a.y,b.y);
        beam(from,to,.218,inner-.24,outer+.086,'stone',[.392,.382,.343],900);
        // One line of amber delineators follows the outside of the curve.
        if(j===0&&b.chain>nextPost&&b.chain<total-19){
          const [x,z]=mix(from,to,.5);
          put('box',x,outer+.086,z,.116,.674,.116,'plain',[.464,.462,.421],{near:440});
          put('box',x,outer+.76,z,.123,.14,.123,'glow',[1,.442,.08],{near:440,seed:.86});
          nextPost+=31;
        }
        // A shielded lantern on the approach to each local street.
        if(j===1&&a.chain<=nextLight&&b.chain>nextLight){
          const [x,z]=mix(from,to,.5),dir=unit(sub(to,from)),rot=atan2(-dir[1],dir[0]);
          const post=(offset,bottom,wide,high,reach,mat,rgb)=>{
            const [u,v]=add([x,z],normal(dir),-offset);
            put('box',u,outer+.086+bottom,v,wide,high,reach,mat,rgb,{rot,near:900,seed:1.48});
          };
          const steel=[.204,.225,.224];
          post(0,0,.139,6.28,.14,'plain',steel);
          post(.91,6.18,.183,.179,2.04,'plain',steel);
          post(1.75,6.07,.602,.223,1.19,'plain',steel);
          post(1.75,5.98,.509,.097,.99,'glow',[1,.82,.65]);
        }
      }
    }
  }
  return joined;
}
