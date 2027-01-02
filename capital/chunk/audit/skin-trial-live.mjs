// T-051. A camera-dependent containment test for *whole* static wall skins.
// This module is imported by the temporary Wall copy and its CPU checker only.
// Use a rectangle strictly inside one opaque box as a witness. Its extrusion
// away from the eye is convex. All points of the padded target bounds must
// lie strictly inside that volume, behind the rectangle and past near clip.
const {abs,min,max,sin,cos,sqrt}=Math;
const eligible=d=>!d.room&&!d.mover&&!d.tenant&&!d.crown&&d.live===undefined&&d.count>0;
const staticFlags=m=>!(m&(32|256|1024|4096|4194304))&&![6,8,10,14,15].includes(m&15);
const opaque=m=>[0,1,65,129,193,194,195].includes(m&~16);
const fits=(p,n)=>Number.isSafeInteger(p)&&p>=0&&Number.isSafeInteger(n)&&n>0;
const PAD=.14;
function bounds(d,M,V,I,D){
  const mesh=M[d.mesh];
  if(!mesh||!mesh.count||M[d.mesh+'~']||!fits(d.first,d.count))return;
  // Validate the normalized unit-mesh contract, including possible thin slabs.
  for(let i=mesh.first;i<mesh.first+mesh.count;i++){
    const o=6*I[i];
    if(!(abs(V[o])<=.50001&&V[o+1]>=-.00001&&V[o+1]<=1.00001&&abs(V[o+2])<=.50001))return;
  }
  const b=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
  for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
    const x=D[i],y=D[i+1],z=D[i+2],a=D[i+3],w=D[i+4],h=D[i+5],l=D[i+6],m=D[i+7];
    if(!staticFlags(m)||!(min(w,h,l)>0&&max(abs(x),abs(y),abs(z),w,h,l)<32000&&abs(a)<30))return;
    // place() adds <.03 m per horizontal scale and <.01 m in height.
    const c=abs(cos(a)),s=abs(sin(a));
    const dx=(c*(w+.031)+s*(l+.031))*.501+PAD,dz=(s*(w+.031)+c*(l+.031))*.501+PAD;
    b[0]=min(b[0],x-dx); b[1]=min(b[1],y-PAD-.001*h); b[2]=min(b[2],z-dz);
    b[3]=max(b[3],x+dx); b[4]=max(b[4],y+1.001*h+PAD+.011); b[5]=max(b[5],z+dz);
  }
  return b;
}
function block(d,id,D){
  const i=id*12,x=D[i],y=D[i+1],z=D[i+2],a=D[i+3],w=D[i+4],h=D[i+5],l=D[i+6],m=D[i+7];
  if(abs(sin(2*a))>2e-6||!opaque(m)||!(h>=18&&min(w,l)>=2.8&&max(w,l,h)>=70&&max(abs(x),abs(y),abs(z),w,h,l)<32000&&abs(a)<30))return;
  // Fit an axis-aligned solid *inside* the rotated box. Nominal dimensions
  // are a lower bound because the shader's static scale jitter is positive.
  const c=abs(cos(a)),s=abs(sin(a)),dx=c>=s?w:l,dz=c>=s?l:w;
  const scale=.5/max((dx*c+dz*s)/w,(dx*s+dz*c)/l);
  const rx=dx*scale-PAD,ry=h*.5-PAD,rz=dz*scale-PAD;
  if(min(rx,ry,rz)<1)return;
  // Never trust a shrunken core across the near plane. Require the entire
  // drawn box (including possible positive shader jitter) within its buffer.
  if(Math.hypot((c*(w+.032)+s*(l+.032))*.5-rx,PAD+.012,(c*(l+.032)+s*(w+.032))*.5-rz)>.5)return;
  const C=[x,y+.5*h,z],R=[rx,ry,rz];
  return {d,id,C,R,faces:[0,1,2].map(axis=>({id,axis,j:(axis+1)%3,k:(axis+2)%3,score:0}))};
}
// A normalized cone in slope coordinates. Use the endpoint of each depth
// interval that is least favourable to containment, even across zero.
function covered(b,q){
  const {axis:i,sign:jSign,depth,origin}=q;
  const a=jSign>0?b[i]-origin:origin-b[i+3];
  if(a<=depth+.05)return false;
  const c=jSign>0?b[i+3]-origin:origin-b[i],j=q.j,k=q.k;
  return b[j]-q.ej>q.l*(q.l>0?c:a)&&b[j+3]-q.ej<q.r*(q.r>0?a:c)&&
    b[k]-q.ek>q.b*(q.b>0?c:a)&&b[k+3]-q.ek<q.t*(q.t>0?a:c);
}
function project(o,eye,fwd){
  const {C,R}=o,dx=C[0]-eye[0],dy=C[1]-eye[1],dz=C[2]-eye[2];
  // Keep the complete inner solid ahead of the near plane. Exclude a
  // containing wall and all candidates at a grazing camera crossing.
  const gap=fwd[0]*dx+fwd[1]*dy+fwd[2]*dz-abs(fwd[0])*R[0]-abs(fwd[1])*R[1]-abs(fwd[2])*R[2];
  if(!(gap>2))return null;
  let best=null;
  for(let a=0;a<3;a++){
    const q=o.faces[a],j=q.j,k=q.k,sign=C[a]>eye[a]?1:-1;
    const depth=sign*(C[a]-eye[a])-R[a];
    if(!(depth>1))continue;
    const x=C[j]-eye[j],y=C[k]-eye[k],r=depth*depth+x*x+y*y;
    const score=R[j]*R[k]*depth/(r*sqrt(r));
    if(!(score>.00001)||best&&score<=best.score)continue;
    q.ej=eye[j];q.ek=eye[k];q.origin=eye[a];q.depth=depth;q.sign=sign;
    q.l=(x-R[j])/depth;q.r=(x+R[j])/depth;q.b=(y-R[k])/depth;q.t=(y+R[k])/depth;
    q.score=score;best=q;
  }
  return best;
}
export function skinTest({world,draws,M,V,I,mode='all',debug=false}){
  const D=world.data,cores=[],targets=[],touched=new Uint32Array(D.length/12+1),faces=[];
  const init=performance.now(),frames=[];
  const state={enabled:mode!=='off',mode:mode==='one'?'one':'all',frames,
    reset(){frames.length=0;},invalid:null,
    write(first,length){
      if(state.invalid)return;
      const end=first+Math.ceil(length/12);
      if(!(Number.isInteger(first)&&first>=0&&length>=0&&end<touched.length))state.invalid='write bounds';
      else if(touched[end]!==touched[first])state.invalid='instance write '+first+'–'+end;
    }
  };
  for(const d of draws){
    if(!eligible(d))continue;
    if(d.mesh==='box'&&!M['box~']&&M.box.count===36){
      for(let i=d.first;i<d.first+d.count;i++){
        const o=block(d,i,D);
        if(o){cores.push(o);touched[i]=1;}
      }
    }else if(/^wmskin_[0-9]+$/.test(d.mesh)){
      const b=bounds(d,M,V,I,D);
      if(!b)continue;
      targets.push({d,b,triangles:d.count*M[d.mesh].count/3});
      touched.fill(1,d.first,d.first+d.count);
    }
  }
  // Constant-time invalidation, even for long traffic writes.
  for(let i=touched.length-1;i>0;i--)touched[i]=touched[i-1];
  touched[0]=0;for(let i=1;i<touched.length;i++)touched[i]+=touched[i-1];
  state.coreCount=cores.length;state.targetCount=targets.length;
  state.setupMs=performance.now()-init;
  let tick=0;
  if(debug){state.candidates=cores;state.targets=targets;}
  state.begin=(cam,keep,frame)=>{
    const t0=performance.now(),eye=cam.eye,fwd=cam.fwd;
    const current=++tick,mode=state.mode,active=state.enabled&&!state.invalid&&
      (mode==='one'||mode==='all')&&eye?.length===3&&fwd?.length===3&&
      eye.every(Number.isFinite)&&fwd.every(Number.isFinite);
    let tested=0,skipped=0,triangles=0;
    faces.length=0;
    if(active)try{
      for(let i=0;i<cores.length;i++){
        const o=cores[i],d=o.d;
        if(!eligible(d)||d.r&&!keep(d))continue;
        const q=project(o,eye,fwd);
        if(q)faces.push(q);
      }
      faces.sort((a,b)=>b.score-a.score);
      faces.length=min(faces.length,mode==='one'?1:96);
      for(let i=0;i<targets.length;i++){
        const target=targets[i],d=target.d;
        if(!eligible(d)||d.r&&!keep(d))continue;
        tested++;
        for(let j=0;j<faces.length;j++){
          const q=faces[j];
          if(!covered(target.b,q))continue;
          d.skinTick=current;skipped++;triangles+=target.triangles;
          if(debug){target.tick=current;target.by=q.id;}
          break;
        }
      }
    }catch(e){state.invalid=String(e);skipped=triangles=0;}
    const row={frame,eye:Array.from(eye),enabled:!!(active&&!state.invalid),mode,skipped,triangles,
      tested,cores:faces.length,first:faces[0]?.id,ms:0};
    if(frames.length>=600)frames.shift();
    frames.push(row);row.ms=performance.now()-t0;
    return row.enabled&&row.skipped?current:0;
  };
  return state;
}
