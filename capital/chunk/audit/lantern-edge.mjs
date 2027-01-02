// T-055. The City curb was trimmed for 36 m. The new rounded returns
// account only for the middle of that opening. Follow the actual edges.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const near=(a,b)=>Math.abs(a-b)<1e-5;
function boundary(raw,B){
  const spans=[];
  for(let i=0;i<raw.length;i+=18)if(raw[i+4]>.999){
    for(const j of [0,6,12]){
      const a=i+j,b=i+(j+6)%18;
      if(!near(raw[a],B)||!near(raw[b],B)||near(raw[a+2],raw[b+2]))continue;
      assert(near(raw[a+1],raw[b+1]),'Nonlevel pavement at rim');
      spans.push({a:Math.min(raw[a+2],raw[b+2]),b:Math.max(raw[a+2],raw[b+2]),y:raw[a+1]});
    }
  }
  return spans.sort((p,q)=>p.a-q.a);
}
// All surfaces are emitted as outward-facing triangles. The original
// asphalt is the bottom of the channel. Its back uses the curb itself.
function panel(dst,p,q,r,s,axis,sign){
  for(const [a,b,c] of [[p,q,r],[p,r,s]]){
    const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((v,i)=>v-a[i]);
    const n=[y*w-z*v,z*u-x*w,x*v-y*u],len=Math.hypot(...n);
    assert(len>1e-7&&Math.abs(n[axis])/len>.98,'Degenerate panel');
    const flip=sign*n[axis]<0,N=n.map(t=>(flip?-t:t)/len);
    for(const row of flip?[a,c,b]:[a,b,c])dst.push(...row,...N);
  }
}
export function closeEdge(model){
  const {shapes,params:{B,Z},draws,data}=model;
  const kerb=draws.find(d=>d.mesh==='jb_kerb'),raw=shapes.jb_kerb;
  assert(!shapes.jb_gutter&&!draws.some(d=>d.mesh==='jb_gutter'),'Edge already complete');
  for(const key of ['jb_kerb','jb_walkway','jb_road']){
    const d=draws.find(d=>d.mesh===key);
    assert(d?.count===1);assert.deepEqual(data.slice(d.first*12,d.first*12+7),[0,0,0,0,1,1,1]);
  }
  const street=boundary(shapes.jb_road,B),tops=boundary(shapes.jb_walkway,B);
  assert.equal(street.length,1);
  const {a:left,b:right,y:road}=street[0],top=tops[0].y;
  assert(near(road,10.02)&&near(top-road,.15)&&left<Z&&right>Z);
  const sides=[tops.filter(p=>p.b<=left+1e-5),tops.filter(p=>p.a>=right-1e-5)];
  const runs=sides.map((p,i)=>{
    assert(p.length&&p.every((s,j)=>near(s.y,top)&&(!j||near(p[j-1].b,s.a))));
    const {a}=p[0],{b}=p.at(-1);
    assert(near(a,i?right:Z-18)&&near(b,i?Z+18:left),'Unmatched tangent');
    return {a,b,length:b-a};
  });
  assert.equal(sides.flat().length,tops.length);
  for(let i=0;i<raw.length;i+=18)assert(![i,i+6,i+12].every(j=>near(raw[j],B)),'Existing fascia');
  const strip=[],face=[],width=.24;
  // The precast edge is only 6–12 mm proud of the intact road. Inside
  // each 240 mm strip the two falls meet 170 mm from the vertical toe.
  const profile=[[B-width,.009],[B-.17,.006],[B,.012]];
  const low=(x,z)=>[x,road,z],at=(k,z)=>[profile[k][0],road+profile[k][1],z];
  for(const [i,pieces] of sides.entries()){
    for(const {a,b} of pieces){
      const hi=z=>[B,top,z];
      panel(face,low(B,a),low(B,b),at(2,b),at(2,a),0,-1);
      panel(face,at(2,a),at(2,b),hi(b),hi(a),0,-1);
      for(const k of [0,1])panel(strip,at(k,a),at(k,b),at(k+1,b),at(k+1,a),1,1);
      panel(strip,low(B-width,a),low(B-width,b),at(0,b),at(0,a),0,-1);
    }
    const {a,b}=runs[i];
    for(const z of [a,b])for(const k of [0,1])
      panel(strip,low(profile[k][0],z),low(profile[k+1][0],z),at(k+1,z),at(k,z),2,z===a?-1:1);
  }
  const before=kerb.r;
  for(let i=0;i<face.length;i+=6)
    kerb.r=Math.max(kerb.r,.02+Math.hypot(face[i]-kerb.x,face[i+1]-kerb.y,face[i+2]-kerb.z));
  raw.push(...face);
  shapes.jb_gutter=strip;
  const first=data.length/12;
  assert(Number.isInteger(first));
  data.push(0,0,0,0,1,1,1,8208,.20,.195,.18,.8702);
  draws.push({first,mesh:'jb_gutter',count:1,x:B-width/2,y:road+.006,z:Z,r:18.03});
  return {x:B,road,top,runs,opening:[left,right],width,profile,
    kerbTriangles:face.length/18,gutterTriangles:strip.length/18,newDraws:1,
    kerbRadius:[before,kerb.r],length:runs.reduce((t,p)=>t+p.length,0)};
}

// Read-only CLI. Reconstruct exactly what survives Float32 vertex upload.
// No page build, no generator invocation and no output files.
function verify(before,model,m){
  const {x,road,top,runs,width,profile}=m;
  const f=Math.fround,ground=f(road),X=f(x),lowX=f(x-width);
  const original=before.shapes.jb_kerb.length;
  const faces=arr=>{
    const t=[];
    for(let j=0;j<arr.length;j+=18)t.push([0,6,12].map(k=>arr.slice(j+k,j+k+6).map(f)));
    return t;
  };
  const wall=faces(model.shapes.jb_kerb.slice(original)),gutter=faces(model.shapes.jb_gutter);
  const span=(t,k)=>[Math.min(...t.map(p=>p[k])),Math.max(...t.map(p=>p[k]))];
  assert.deepEqual(model.data.slice(0,before.data.length),before.data);
  assert.deepEqual(model.shapes.jb_kerb.slice(0,original),before.shapes.jb_kerb);
  for(const [key,t] of Object.entries(before.shapes))if(key!=='jb_kerb')assert.deepEqual(model.shapes[key],t);
  for(const [i,d] of before.draws.entries())
    assert.deepEqual({...model.draws[i],r:d.r},d);
  const cap=boundary(before.shapes.jb_walkway,x);
  const extents=[];
  for(const [key,list] of [['jb_kerb',wall],['jb_gutter',gutter]]){
    const draw=model.draws.find(d=>d.mesh===key);
    for(const t of list){
      const [a,b,c]=t,A=b.map((v,i)=>v-a[i]),B=c.map((v,i)=>v-a[i]);
      const n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];
      const area=Math.hypot(...n)/2;
      assert(area>0&&n.reduce((s,v,i)=>s+v*a[i+3],0)>1.999*area,'Reversed or degenerate');
      for(const [u,y,z] of t){
        assert(Math.hypot(u-draw.x,y-draw.y,z-draw.z)<draw.r);
        assert(u>=lowX&&u<=X&&y>=ground&&y<=f(top));
      }
      const [l,h]=span(t,2);
      assert(runs.some(({a,b})=>f(a)<=l&&h<=f(b)),'Road mouth obstructed');
      if(key==='jb_kerb'){
        assert(t.every(p=>p[0]===X&&p[3]===-1));
        const edge=t.filter(p=>p[1]===f(top));
        if(edge.length===2)extents.push([l,h]);
      }else if(Math.abs(a[4])<.1)assert(t.some(p=>p[1]===ground),'Floating gutter end');
      else assert(t.every(p=>p[1]-ground>.00599),'Gutter coplanar with road');
    }
  }
  assert.deepEqual(extents,cap.map(({a,b})=>[f(a),f(b)]),'Missing pavement edge');
  // Test interior points offset from seams. Each probe must hit exactly
  // one face. A doubled strip or an omitted triangle cannot pass.
  function hit(t,i,j,u,v){
    const [a,b,c]=t,D=(b[i]-a[i])*(c[j]-a[j])-(b[j]-a[j])*(c[i]-a[i]);
    if(Math.abs(D)<1e-9)return;
    const l=((u-a[i])*(c[j]-a[j])-(v-a[j])*(c[i]-a[i]))/D;
    const h=((b[i]-a[i])*(v-a[j])-(b[j]-a[j])*(u-a[i]))/D;
    if(l<0||h<0||l+h>1)return;
    return a[1]*(1-l-h)+b[1]*l+c[1]*h;
  }
  let samples=0,clear=Infinity,worst=0;
  const topFaces=gutter.filter(t=>t[0][4]>.98);
  const pixels={};
  for(const view of ['junction','junctionTurn']){
    const {x:cx,y:cy,z:cz,pitch,yaw,fov}=before.views[view],rad=Math.PI/180;
    const sa=Math.sin(yaw*rad),ca=Math.cos(yaw*rad),sp=Math.sin(pitch*rad),cp=Math.cos(pitch*rad);
    const k=540/Math.tan(fov*.5*rad);
    pixels[view]=runs.map(({a,b})=>{
      const visible=[];
      for(let j=0;j<500;j++){
        const dx=x-cx,dy=road+.08-cy,dz=a+(j+.5)/500*(b-a)-cz;
        const depth=-(sa*dx+ca*dz)*cp-dy*sp;
        const u=960+k*(ca*dx-sa*dz)/depth,v=540-k*(cp*dy-sp*(sa*dx+ca*dz))/depth;
        if(depth>0&&u>=0&&u<1920&&v>=0&&v<1080)visible.push([u,v]);
      }
      return visible.length?[span(visible,0).map(Math.round),span(visible,1).map(Math.round)]:null;
    });
  }
  for(const {a,b} of runs)for(let i=0;i<250;i++){
    const z=f(a)+(f(b)-f(a))*(i+.391)/250;
    for(let j=0;j<21;j++){
      const y=ground+(f(top)-ground)*(j+.217)/21,u=lowX+(X-lowX)*(j+.373)/21;
      assert.equal(wall.filter(t=>hit(t,2,1,z,y)!=null).length,1,'Fascia gap or duplicate');
      const h=topFaces.map(t=>hit(t,0,2,u,z)).filter(v=>v!=null);
      assert.equal(h.length,1,'Gutter gap or duplicate');
      const p=u<profile[1][0]?0:1,[[r,y0],[s,y1]]=profile.slice(p);
      const surface=road+y0+(u-r)*(y1-y0)/(s-r);
      worst=Math.max(worst,Math.abs(h[0]-surface));clear=Math.min(clear,h[0]-ground);
      samples++;
    }
  }
  assert(worst<.00001&&clear>.00599);
  return {samplesPerSurface:samples,minExposedTopClearance:clear,worstProfileError:worst,
    projectedSlotMidlines1080p:pixels};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const file=process.argv[2]||'/tmp/astra-b19/lantern/trial-zfL2OA/after/capital/src/chunk/junction63.json';
  const old=JSON.parse(readFileSync(file,'utf8')),candidate=structuredClone(old);
  const metrics=closeEdge(candidate),checks=verify(old,candidate,metrics);
  assert.throws(()=>closeEdge(candidate),/already complete/);
  candidate.shapes.jb_kerb.splice(-18);
  assert.throws(()=>verify(old,candidate,metrics),/Missing pavement edge|Fascia gap/);
  console.log(JSON.stringify({metrics,checks,negative:['second insertion','missing face']},null,2));
}
