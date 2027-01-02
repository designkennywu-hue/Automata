// T-058. Private Wall study. The far level uses a subset of the same
// indices. A face disappears only on the far side of a solid plane.
// The shadow, bounce, collision and motion paths never see this level.
export function farRails({D,M,V,I,draws,one=null}){
 const {sin,cos,hypot,max,abs,min}=Math;
 const ranges=new Map(),variants=new Map(),extra=[],intervals=[];
 if(one!==null&&(!Number.isSafeInteger(one)||one<0))throw Error('Expected one instance ID');
 let lo=Infinity,hi=0;
 const skip=(text)=>{throw Error('Unsafe housing patch '+text)};
 // Keys are the signed axes facing AWAY from a distant eye, in local space.
 function family(name){
  if(variants.has(name))return variants.get(name);
  const m=M[name];
  if(!m||M[name+'~']||m.count%3)skip(name);
  const tris=[],ext=[0,0,0];
  for(let i=m.first;i<m.first+m.count;i+=3){
   const tri=[I[i],I[i+1],I[i+2]],p=tri.map(t=>Array.from(V.slice(t*6,t*6+3),Math.fround));
   for(const pt of p){
    if(pt.length!==3||!pt.every(Number.isFinite))skip(name);
    for(let j=0;j<3;j++)ext[j]=max(ext[j],abs(pt[j]));
   }
   const [a,b,c]=p,u=b.map((v,j)=>v-a[j]),v=c.map((x,j)=>x-a[j]);
   let bit=0;
   // Plane must be exactly constant after vertex quantization. A
   // sloping or rounded surface is in EVERY version.
   for(let j=0;j<3;j++)if(!u[j]&&!v[j]){
    const k=(j+1)%3,h=(j+2)%3,n=u[k]*v[h]-u[h]*v[k];
    if(n)bit=1<<(2*j+(n>0?1:0));
   }
   tris.push({tri,bit});
  }
  const levels=[m];
  for(const x of [0,1,2])for(const y of [0,4,8])for(const z of [0,16,32]){
   const key=x|y|z;
   if(!key)continue;
   const first=I.length+extra.length;
   for(const t of tris)if(!(key&t.bit))extra.push(...t.tri);
   const count=I.length+extra.length-first;
   if(!count)skip(name);
   levels[key]=count===m.count?m:{first,count};
  }
  const f={levels,ext};
  variants.set(name,f);
  return f;
 }
 for(const d of draws){
  if(!/^wshome[0-7]r$/.test(d.mesh))continue;
  if(one!==null&&(one<d.first||one>=d.first+d.count))continue;
  if(d.live!==undefined||d.room||d.mover||d.tenant||!d.count||!d.r)skip(d.mesh);
  const {levels,ext}=family(d.mesh),poses=[];
  for(let j=d.first;j<d.first+d.count;j++){
   if(one!==null&&j!==one)continue;
   const [x,y,z,a,w,h,l,f]=D.slice(j*12,j*12+8);
   if(!(min(w,h,l)>0&&max(abs(x),abs(y),abs(z),w,h,l)<32000&&abs(a)<30)||
       !Number.isInteger(f)||(f&(32|256|1024|4096|4194304|8388608))||[6,8,10,14,15].includes(f&15))skip([j,f]);
   const dx=ext[0]*(w+.031)+.3,dy=ext[1]*(h+.011)+.3,dz=ext[2]*(l+.031)+.3;
   poses.push({x,y,z,dx,dy,dz,c:cos(a),s:sin(a),cut:(120+hypot(dx,dy,dz))**2,j});
   lo=min(lo,j);hi=max(hi,j+1);
  }
  if(ranges.has(d)||intervals.some(([start,end])=>start<=poses.at(-1).j&&end>poses[0].j))skip('overlapping cages');
  ranges.set(d,{levels,poses});
  intervals.push([poses[0].j,poses.at(-1).j+1]);
 }
 if(!ranges.size||(one!==null&&ranges.size!==1))skip('missing or duplicate cages');
 const indices=new Uint32Array(I.length+extra.length);indices.set(I);indices.set(extra,I.length);
 const state={indices,enabled:true,invalid:null,lo,hi,rangeCount:ranges.size,bytes:extra.length*4,
  write(start,n){
   if(!(Number.isSafeInteger(start)&&Number.isSafeInteger(n)&&n>=0))state.invalid='Unknown upload';
   else if(n&&start<hi&&start+n/12>lo&&intervals.some(([a,b])=>start<b&&start+n/12>a))
    state.invalid='Instance upload in cage region';
  },
  begin(eye){
   state.eye=eye;state.saved=state.copies=state.tested=state.changes=0;
   state.active=state.enabled&&!state.invalid&&eye?.length===3&&eye.every(Number.isFinite);
  },
  emit(d,put){
   if(!state.active||d.first>=hi||d.first+d.count<=lo)return false;
   const r=ranges.get(d);
   if(!r||d.live!==undefined||M[d.mesh]!==r.levels[0])return false;
   const [ex,ey,ez]=state.eye;
   let at=d.first,last=0;
   for(const p of r.poses){
    const x=ex-p.x,y=ey-p.y,z=ez-p.z;
    let k=0;
    if(x*x+y*y+z*z>p.cut){
     const u=x*p.c-z*p.s,v=x*p.s+z*p.c;
     k=(u>p.dx?1:u< -p.dx?2:0)|(y>p.dy?4:y< -p.dy?8:0)|(v>p.dz?16:v< -p.dz?32:0);
    }
    if(r.levels[k]===r.levels[0])k=0;
    state.tested++;
    if(k){
     state.copies++;
     // Only during a second diagnostic sweep. Re-submit the complete
     // original cage against the finished depth buffer (strict greater).
     if(state.replay)state.replay.push(r.levels[0].count,1,r.levels[0].first,0,p.j);
     state.saved+=(r.levels[0].count-r.levels[k].count)/3;
    }
    if(k!==last){
     if(p.j>at)put(r.levels[last],p.j-at,at);
     at=p.j;last=k;state.changes++;
    }
   }
   const end=d.first+d.count;
   if(one!==null&&at===one&&last&&one+1<end){
    put(r.levels[last],1,at);at++;last=0;
   }
   put(r.levels[last],end-at,at);
   return true;
  }
 };
 return state;
}
