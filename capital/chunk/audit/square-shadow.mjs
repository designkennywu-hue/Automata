// node chunk/audit/square-shadow.mjs
// CPU reference for the two added near-map tests only. No GPU timings.
// Verify the animation envelope, both static mesh variants, and exclusion
// against explicit corners of the snapped projection in both travel directions.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {drawRanges,visibleRoomSpan,inShadowMap,markRanges} from '../../src/draw-ranges.js';

const {world:w,MESH,VERT,INDEX}=await load('square');
const {abs,sin,cos,PI,max,min,hypot}=Math;
const draws=drawRanges(w,MESH,VERT,INDEX,true);
const casters=draws.filter(d=>d.casters),D=w.data;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const rad=angle=>angle*PI/180;

function vertices(key,visit){
  const m=MESH[key];
  for(let i=m.first;i<m.first+m.count;i++){
    const j=INDEX[i]*6;
    visit(VERT[j],VERT[j+1],VERT[j+2]);
  }
}
// Check the position shader's extremes rather than any one wave phase.
// A raised hand can extend or tilt farther than the rest pose.
for(const name of ['person','dot','speck','clump']){
  vertices(name,(x,y,z)=>{
    assert(abs(x)<=1&&y>=0&&y<=1&&abs(z)<=1, [name,x,y,z].join(' '));
    for(const v of [y,1.60-y-.03,1.60-y+.03]){
      assert(2*1.06*abs(v)<4);
      const reach=abs(x)*max(1,abs(1+.10*(v-.8)/.36))+.05*y;
      assert(hypot(reach,z)<2);
    }
  });
}
for(const c of w.chunks){
  const b=c.shadowBox;
  assert(b);
  for(let j=c.first*12;j<(c.first+c.count)*12;j+=12){
    assert.equal(D[j+7],22);
    assert(abs(D[j+4])<=1&&abs(D[j+5])<=2&&abs(D[j+6])<=1);
    assert(abs(D[j]-b.x)+2<=b.rx&&abs(D[j+1]-b.y)+4<=b.ry&&abs(D[j+2]-b.z)+2<=b.rz);
  }
}
let poses=0,checked=0,skipped=0,verticesChecked=0;
for(const d of casters){
  assert(!d.mover&&!d.room);
  const {parts}=d.casters;
  let at=d.first;
  for(const b of parts){
    assert.equal(b.first,at);
    at=b.end;
    for(let j=b.first*12;j<b.end*12;j+=12){
      const a=D[j+3],flags=D[j+7]|0;
      assert(!(flags&(32|256|1024|4194304|8388608)));
      assert(![6,8,10,14].includes(flags&15));
      for(const mesh of [d.mesh,d.mesh+'~'])if(MESH[mesh]){
        vertices(mesh,(u,v,t)=>{
          // The slight dimensional jitter in place() is affine in e.
          for(const e of [0,1]){
            const x=u*(D[j+4]+.03*e),z=t*(D[j+6]+.03*e);
            assert(abs(D[j]+cos(a)*x+sin(a)*z-b.x)<=b.rx);
            assert(abs(D[j+1]+v*(D[j+5]+.01*e)-b.y)<=b.ry);
            assert(abs(D[j+2]+cos(a)*z-sin(a)*x-b.z)<=b.rz);
            verticesChecked++;
          }
        });
      }
    }
  }
  assert.equal(at,d.first+d.count);
}

// Use the same Float32 coefficients as the near-depth render pass.
function projection(eye,az,el,r){
  const a=rad(az),e=rad(el),u=[cos(a),0,-sin(a)],v=[-sin(a)*sin(e),cos(e),-cos(a)*sin(e)];
  const delta=2*r/3072,snap=n=>Math.round(dot(n,eye)/delta)*delta;
  const m=new Float32Array([u[0]/r,v[0]/r,0,0,u[1]/r,v[1]/r,0,0,u[2]/r,v[2]/r,0,0,-snap(u)/r,-snap(v)/r,0,1]);
  const keep=b=>{
    const ok=inShadowMap(m,b);
    checked++;
    if(!ok){
      let left=true,right=true,above=true,below=true;
      for(let j=0;j<8;j++){
        const x=b.x+(j&1?b.rx:-b.rx),y=b.y+(j&2?b.ry:-b.ry),z=b.z+(j&4?b.rz:-b.rz);
        const a=m[0]*x+m[4]*y+m[8]*z+m[12],b1=m[1]*x+m[5]*y+m[9]*z+m[13];
        left&&=a< -1;right&&=a>1;above&&=b1>1;below&&=b1< -1;
      }
      assert(left||right||above||below,'a rejected caster reaches the depth map');
      skipped++;
    }
    return ok;
  };
  // This is the engine's pre-existing unsnapped broad phase. Never count
  // a draw that it was going to drop anyway.
  const broad=d=>[u,v].every(n=>{
    const s=abs(dot(n,[d.x,d.y,d.z])-dot(n,eye));
    return s<r+d.r&&s<=r+d.rx*abs(n[0])+d.ry*abs(n[1])+d.rz*abs(n[2]);
  });
  return {keep,broad};
}
function sample({x,y,z,yaw,pitch=0,fov=64},az,el,r=45){
  const eye=[x,y,z],{keep,broad}=projection(eye,az,el,r);
  const a=rad(yaw),b=rad(pitch),th=Math.tan(rad(fov)/2);
  const fwd=[-sin(a)*cos(b),-sin(b),-cos(a)*cos(b)],right=[cos(a),0,-sin(a)],up=[-sin(a)*sin(b),cos(b),-cos(a)*sin(b)];
  markRanges(draws,x,y,z,max(.6,.36/th));
  let crowd=0,staticParts=0;
  for(const c of w.chunks){
    const far=hypot(c.x-x,y,c.z-z),q=[c.x-x,c.y-y,c.z-z],w=dot(q,fwd);
    if(far>=340||w<=-c.r||abs(dot(q,right))>=(w*th+c.r)*1975/1194||abs(dot(q,up))>=w*th+c.r)continue;
    if(!keep(c.shadowBox))crowd+=c.count*MESH[far<60?'person':far<264?'dot':'speck'].count/3;
  }
  for(const d of casters){
    if(d.far||!broad(d))continue;
    const g=d.casters;
    const count=visibleRoomSpan(g,keep)?g.end-g.first:0;
    for(const b of g.parts)if(!count||b.first<g.first||b.end>g.end)assert(!keep(b));
    staticParts+=(d.count-count)*MESH[d.mesh].count/3;
  }
  poses++;
  // Before adjacent span fusion. A merged draw may retain a middle gap.
  return {crowd,staticParts};
}
for(const name of ['pstface','pstaisle','museum','exhibition','conservation']){
  const q=sample(w.shotsExtra[name],-128,34);
  console.log(name,'eligible near-map triangle savings before run merging',q);
  if(name.startsWith('pst'))assert(q.staticParts>20000);
  else assert(q.crowd>500000);
}
const routes=w.highStreet.filter(([,from,to])=>['exhibition','conservation'].includes(from)&&to.startsWith('pst'));
assert.equal(routes.length,2);
for(const [label,,,path] of routes)for(const backwards of [false,true]){
  const points=backwards?path.slice().reverse():path;
  let n=0,crowd=0,parts=0;
  for(let i=1;i<points.length;i++){
    const [x,z,y]=points[i-1],[X,Z,Y]=points[i];
    const steps=max(1,Math.ceil(hypot(X-x,Z-z)/2)),yaw=Math.atan2(x-X,z-Z)*180/PI;
    for(let j=0;j<=steps;j++)for(const [az,el,r] of [[-128,34,45],[-101,18,45],[-62,38,45],[-62,84,45],[48,3,45],[-62,21,490]]){
      const t=j/steps;
      const res=sample({x:x+(X-x)*t,y:y+(Y-y)*t+1.65,z:z+(Z-z)*t,yaw},az,el,r);
      n++;crowd+=res.crowd;parts+=res.staticParts;
    }
  }
  console.log(label,backwards?'reverse':'forward',{poses:n,crowd,parts});
}
assert(skipped>0);
console.log({poses,checked,skipped,verticesChecked,crowdChunks:w.chunks.length,staticRuns:casters.length});
