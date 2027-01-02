// From capital/ run node chunk/audit/court-repeat.mjs --self-test or
// node chunk/audit/court-repeat.mjs chunk/shots/city/B6-kit/survey.json [--all]
// Use only the constructed survey. City leases, room markers, discarded
// plots, pictures and the world retained by the test page are never loaded.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {audit} from './repeat.mjs';
const {abs,sin,cos,hypot,min,max,round,PI}=Math,eps=1e-6;
// Half-millimetre centres can straddle the round() boundary after a
// translation. Bias by one nanometre, well below the survey precision.
const mm=x=>round(x*1000+1e-6),fixed=x=>+x.toFixed(3),centre=b=>[b.x,b.y,b.z].map(fixed);
const group=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v);};
const rect=(b,i)=>{
  const {u0,u1,v0,v1,y,h}=b;
  assert([u0,u1,v0,v1,y,h].every(Number.isFinite)&&u1>u0&&v1>v0&&h>y,'Malformed survey box '+i);
  return {...b,i,x:(u0+u1)/2,z:(v0+v1)/2,w:u1-u0,d:v1-v0,H:h-y,c:1,s:0};
};
const span=B=>rect({u0:min(...B.map(b=>b.u0)),u1:max(...B.map(b=>b.u1)),v0:min(...B.map(b=>b.v0)),v1:max(...B.map(b=>b.v1)),y:min(...B.map(b=>b.y)),h:max(...B.map(b=>b.h))});
function survey(s){
  assert(s.boxes.length&&Object.keys(s.views).length,'Missing construction or cameras');
  const [X,Z]=s.origin,A=s.angle,c=cos(A),t=sin(A);
  const B=s.boxes.map(rect),shots=Object.fromEntries(Object.entries(s.views).map(([key,p])=>{
    const x=p.x-X,z=p.z-Z;
    return [key,{...p,x:x*c-z*t,z:z*c+x*t,y:p.y-10,yaw:p.yaw-A*180/PI}];
  }));
  // Existing neighbours are for visibility only. The four polygon points
  // give the actual side directions, including streets crossing at angles.
  const context=(s.existing||[]).map(({height,p})=>{
    assert.equal(p.length,4);
    const [[a,b],[u,v],[q,r],[l,j]]=p,w=hypot(u-a,v-b);
    return {x:(a+q)/2,z:(b+r)/2,w,d:hypot(l-a,j-b),c:(u-a)/w,s:(b-v)/w,y:0,h:height??8.9};
  });
  return {B,shots,context};
}
async function masses(B,shots,limit){
  // repeat.mjs excludes material 8208 in these trials. Feed each actual
  // prism at true size with a single shell finish, leaving its box-size
  // threshold, height bins and repeat.mjs pair rules intact.
  const data=new Float64Array(B.length*12);
  for(const b of B)data.set([b.x,b.y,b.z,0,b.w,b.H,b.d,2,1,1,1,0],b.i*12);
  return audit({world:{shots,data,draws:[{mesh:'box',first:0,count:B.length}]}},{limit:min(B.length,limit)});
}
function support(B){
  const edges=B.map(()=>[]),overlaps=[],sunk=[];
  for(const b of B){
    if(b.y < -eps)sunk.push(b.i);
    for(let i=0;i<b.i;i++){
      const a=B[i],x=min(a.u1,b.u1)-max(a.u0,b.u0);
      if(x< -eps)continue;
      const z=min(a.v1,b.v1)-max(a.v0,b.v0);
      if(z< -eps)continue;
      const y=min(a.h,b.h)-max(a.y,b.y);
      if(y< -eps||(x>eps)+(y>eps)+(z>eps)<2)continue;
      if(min(x,y,z)>eps)overlaps.push([a.i,b.i]);
      edges[i].push(b);edges[b.i].push(a);
    }
  }
  function components(restrict){
    const seen=new Set(),groups=[];
    for(const b of B)if(!seen.has(b)){
      const list=[b];seen.add(b);
      for(const a of list)for(const n of edges[a.i])if(!seen.has(n)&&(!restrict||n.id===b.id)){
        list.push(n);seen.add(n);
      }
      groups.push(list);
    }
    return groups;
  }
  const disconnected=components(false).filter(parts=>!parts.some(b=>b.y<=eps)).map(parts=>({
    first:parts[0].i,id:parts[0].id,n:parts.length,at:centre(span(parts))}));
  return {overlaps,disconnected,sunk,wings:components(true)};
}
function railContacts(B,rails=[]){
  // B7 stores centre lines separately from the boxes. Check for vertical
  // posts with their top centre in the lower half of each 60 mm rail.
  return rails.map(([u,y,U,Y,v])=>{
    assert(U>u&&[u,y,U,Y,v].every(Number.isFinite));
    const contact=B.filter(b=>{
      if(b.x<u-eps||b.x>U+eps||abs(b.z-v)>.03||b.H<.5||max(b.w,b.d)>.15)return false;
      const dy=b.h-(y+(b.x-u)*(Y-y)/(U-u));
      return dy>=-.03-eps&&dy<=eps;
    });
    const ends=[u,U].map(x=>contact.some(b=>abs(x-b.x)<.05));
    return {v,posts:contact.length,ends};
  });
}
function obstructs(b,ex,ey,ez,dx,dy,dz){
  const x=ex-b.x,z=ez-b.z;
  let t0=0,t1=1-1e-7;
  for(let i=0;i<3;i++){
    const p=i===0?x*b.c-z*b.s:i===1?ey-(b.y+b.h)/2:z*b.c+x*b.s;
    const d=i===0?dx*b.c-dz*b.s:i===1?dy:dz*b.c+dx*b.s;
    const r=(i===0?b.w:i===1?b.h-b.y:b.d)/2;
    if(abs(d)<1e-10){if(abs(p)>=r-eps)return false;continue;}
    const t=(-r-p)/d,q=(r-p)/d;
    t0=max(t0,min(t,q));t1=min(t1,max(t,q));
    if(t1<=t0)return false;
  }
  return true;
}
function visibility(B,context,shots){
  const bodies=B.concat(context),cache=new Map();
  const views=Object.entries(shots).map(([name,cam])=>{
    const {x,y,z,dist=0,yaw,pitch,fov}=cam,a=yaw*PI/180,b=pitch*PI/180;
    const s=sin(a),c=cos(a),S=sin(b),C=cos(b),ty=Math.tan(fov*PI/360);
    const ex=x+s*C*dist,ey=y+S*dist,ez=z+c*C*dist;
    const test=(p,u,h,v)=>{
      const dx=u-ex,dz=v-ez,dy=h-ey,k=-dx*s-dz*c,d=k*C-dy*S;
      return d>.1&&abs(dx*c-dz*s)<d*ty*16/9&&abs(dy*C+k*S)<d*ty&&
        !bodies.some(q=>q!==p&&obstructs(q,ex,ey,ez,dx,dy,dz));
    };
    return {name,sees:p=>{
      const h=(p.y+p.h)/2;
      return ((ex<p.u0||ex>p.u1)&&test(p,ex<p.u0?p.u0:p.u1,h,p.z))||
        ((ez<p.v0||ez>p.v1)&&test(p,p.x,h,ez<p.v0?p.v0:p.v1))||
        ((ey<p.y||ey>p.h)&&test(p,p.x,ey<p.y?p.y:p.h,p.z));
    }};
  });
  function sees(p){
    if(!cache.has(p.i))cache.set(p.i,views.filter(v=>v.sees(p)).map(v=>v.name));
    return cache.get(p.i);
  }
  return (A,B)=>{
    const a=new Set(A.flatMap(sees)),b=new Set(B.flatMap(sees));
    return [...a].filter(v=>b.has(v));
  };
}
// Rigid transforms include all four plan rotations and both handednesses.
// Millimetre rounding tolerates floating point seams. Ignore finishes and IDs.
const turns=Array.from({length:8},(_,i)=>({swap:i&1,sx:i&2?-1:1,sz:i&4?-1:1}));
function form(b,{swap,sx,sz}){
  return [sx*(swap?b.z:b.x),b.y,sz*(swap?b.x:b.z),swap?b.d:b.w,b.H,swap?b.w:b.d];
}
function signature(A){
  const o=span(A);
  return turns.map(t=>{
    const [x,y,z]=form(o,t);
    return A.map(b=>{
      const [u,h,v,...size]=form(b,t);
      return [u-x,h-y,v-z,...size].map(mm).join(',');
    }).sort().join('/');
  }).sort()[0];
}
function paired(A,B,shared){
  const a=span(A),b=span(B),d=hypot(a.x-b.x,a.y-b.y,a.z-b.z);
  const views=shared(A,B);
  return {metres:fixed(d),near:d<=150+1e-9,views,pair:[A,B].map(parts=>{
    const ids=[...new Set(parts.map(p=>p.id))],p=span(parts);
    return {id:ids.length===1?ids[0]:ids,first:parts[0].i,n:parts.length,uvy:[p.x,p.z,p.y].map(fixed)};
  })};
}
function copies(groups,shared){
  const classes=new Map(),pairs=[],near=new Set(),far=new Set();
  for(const A of groups)group(classes,signature(A),A);
  for(const list of classes.values())for(const [i,A] of list.entries())for(const B of list.slice(0,i)){
    const p=paired(A,B,shared);
    if(!p.near&&!p.views.length)continue;
    const seen=p.near?near:far;
    seen.add(A);seen.add(B);pairs.push(p);
  }
  return {near:near.size,camera:far.size,pairs};
}
// Detect repeated portions even when the rest of the address is different.
// Vote for a common 3D translation using boxes with identical extents.
// Connected groups prevent two unrelated details from inflating the score.
function pieces(B,shared){
  const index=new Map(),found=new Map(),key=(w,h,d)=>[w,h,d].map(mm).join('/');
  for(const b of B)group(index,key(b.w,b.H,b.d),b);
  for(const t of turns){
    const votes=new Map();
    for(const b of B){
      const [x,y,z,w,H,d]=form(b,t);
      for(const a of index.get(key(w,H,d))||[]){
        if(a.i===b.i)continue;
        group(votes,[a.x-x,a.y-y,a.z-z].map(mm).join(','),[a,b]);
      }
    }
    for(const matches of votes.values()){
      if(matches.length<6)continue;
      // Only disjoint instances. Include internal repeats, e.g. paired
      // shutters, but exclude a mirrored object matched with itself.
      const active=new Set(matches);
      for(const row of active){
        active.delete(row);const run=[row];
        for(const [p] of run)for(const q of active){
          const [r]=q;
          if(max(p.u0-r.u1,r.u0-p.u1,p.v0-r.v1,r.v0-p.v1,p.y-r.h,r.y-p.h)>.081)continue;
          run.push(q);active.delete(q);
        }
        if(run.length<6)continue;
        const A=run.map(t=>t[0]),D=run.map(t=>t[1]);
        if(new Set([...A,...D]).size!==2*A.length)continue;
        const id=[A,D].map(L=>L.map(b=>b.i).sort((x,y)=>x-y).join(',')).sort().join('|');
        if(found.has(id))continue;
        const a=span(A);
        if(max(a.w,a.H,a.d)<.6)continue;
        found.set(id,{A,D,span:[a.w,a.d,a.H].map(fixed)});
      }
    }
  }
  const kept=[];
  for(const r of [...found.values()].sort((a,b)=>b.A.length-a.A.length)){
    if(kept.some(q=>r.A.concat(r.D).every(p=>q.set.has(p))))continue;
    kept.push({...r,set:new Set([...r.A,...r.D])});
  }
  return kept.map(({A,D,span})=>({...paired(A,D,shared),span})).filter(p=>p.near||p.views.length);
}
export async function check(s,limit=6){
  const {B,shots,context}=survey(s),{wings,...faults}=support(B);
  const rails=railContacts(B,s.bridgeRails);
  if(rails.length)faults.unanchoredEnds=rails.filter(r=>!r.ends.every(Boolean)).map(r=>r.v);
  const grouped=new Map();
  for(const b of B)group(grouped,b.id,b);
  const addresses=[...grouped].filter(([id])=>Number.isInteger(id)).map(([,parts])=>parts);
  const shared=visibility(B,context,shots),mass=await masses(B,shots,limit);
  const shells=copies(addresses,shared),detached=wings.filter(g=>{
    const p=span(g);return max(p.w,p.d)>=2.5&&min(p.w,p.d)>=1.5&&p.H>=2.5;
  });
  const separate=copies(detached,shared),parts=pieces(B,shared);
  const visible=parts.filter(p=>p.views.length);
  return {coverage:{boxes:B.length,addresses:addresses.length,wings:detached.length,
      cameras:Object.keys(shots).length,context:context.length,mass:mass.coverage.building},
    counts:{buildingNear:shells.near,buildingCamera:shells.camera,wingNear:separate.near,wingCamera:separate.camera,
      massNear:mass.counts.buildingNear,massCamera:mass.counts.buildingCamera,
      partPairs:parts.length,partPairsInView:visible.length},
    faults,rails,samples:{building:shells.pairs.slice(0,limit),wing:separate.pairs.slice(0,limit),
      mass:[...mass.samples.buildingNear,...mass.samples.buildingCamera].slice(0,limit),
      parts:visible.concat(parts.filter(p=>!p.views.length)).slice(0,limit)}};
}
async function selfTest(){
  const views={eye:{x:0,y:12,z:0,yaw:0,pitch:0,fov:70}},fixture={origin:[0,0],angle:0,views};
  function model(id,x,v,flip=false){
    const place=(u,w,y,h,d,z)=>({id,u0:x+(flip?-u-w:u),u1:x+(flip?-u:u+w),y,h,v0:v+z,v1:v+z+d,finish:id%2?'red':'gray'});
    return [place(-3,6,0,5,4,0),...Array.from({length:7},(_,i)=>place(-2+i*.245,.218,1,2,.1,4))];
  }
  const left=model(1,-10,-35),right=model(2,10,-35,true);
  const a=await check({...fixture,boxes:left.concat(right)});
  assert.equal(a.counts.buildingNear,2);assert.equal(a.counts.massNear,2);
  assert(a.counts.partPairsInView>0&&a.samples.building[0].views.includes('eye'));
  const far=await check({...fixture,boxes:[...model(1,-90,-200),...model(2,90,-200)]});
  assert.equal(far.counts.buildingNear,0);assert.equal(far.counts.buildingCamera,2);
  const changed=right.map((b,i)=>i?b:{...b,u1:b.u1+1});
  const edited=await check({...fixture,boxes:[...left,...changed,{id:'float',u0:1,u1:2,v0:1,v1:2,y:4,h:5}]});
  assert.equal(edited.counts.buildingNear,0);assert.equal(edited.faults.disconnected.length,1);
  assert(edited.counts.partPairsInView>0);
  const hidden=await check({...fixture,boxes:[...left,...right,{id:3,u0:1,u1:12,v0:-18,v1:-17,y:0,h:20}]});
  assert.equal(hidden.samples.building[0].views.length,0);
  assert.equal(hidden.counts.buildingNear,2);
  // Use the real east ward in a second fixture. Remove the original
  // neighbour list and add a recoloured mirrored copy 150 metres away.
  const kit=JSON.parse(readFileSync(new URL('../shots/city/B6-kit/survey.json',import.meta.url)));
  const wing=kit.boxes.filter(b=>b.id===1798),mid=span(wing).x;
  const copy=wing.map(p=>({...p,id:99,finish:'clay',u0:mid*2+150-p.u1,u1:mid*2+150-p.u0}));
  const real=await check({...kit,existing:[],boxes:wing.concat(copy)});
  assert.equal(wing.length,123);assert.equal(real.counts.buildingNear,2);
  assert.equal(real.samples.building[0].metres,150);
  assert.deepEqual(real.faults,{overlaps:[],disconnected:[],sunk:[]});
  const posts=[0,1].map(u=>rect({u0:u-.025,u1:u+.025,v0:-.025,v1:.025,y:0,h:1+u}));
  const rail=[[0,1,1,2,0]];
  assert.deepEqual(railContacts(posts,rail)[0].ends,[true,true]);
  assert.deepEqual(railContacts(posts.slice(1),rail)[0].ends,[false,true]);
  console.log('PASS mirrored recolour, 123-box B6 clone at 150 m, same-view beyond 150 m, altered shell with repeated parts, detached support, missing rail post and occlusion');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2);
  if(args.includes('--self-test'))await selfTest();
  for(const file of args.filter(a=>!a.startsWith('--')))
    console.log(JSON.stringify({file,...await check(JSON.parse(readFileSync(file)),args.includes('--all')?Infinity:6)},null,2));
}
