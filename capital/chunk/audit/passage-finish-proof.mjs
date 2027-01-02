// Camera-space checks against the frozen T-052 control. Read only. Pixel
// coordinates refer to the 1920 by 1080 captures without subpixel TAA jitter.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const {abs,sin,cos,tan,PI,hypot,floor}=Math, rad=PI/180;
const json=file=>JSON.parse(readFileSync(file,'utf8'));
const control='/tmp/astra-b20/link/after';
const cameras=json(control+'/views.json');

function camera({x,y,z,yaw,pitch,fov,dist}){
  assert.equal(dist,0);
  const a=rad*yaw,p=rad*pitch,k=540/tan(rad*fov*.5);
  return {
    project(X,Y,Z){
      X-=x;Y-=y;Z-=z;
      const front=-sin(a)*X-cos(a)*Z,div=cos(p)*front-sin(p)*Y;
      return [960+k*(cos(a)*X-sin(a)*Z)/div,540-k*(sin(p)*front+cos(p)*Y)/div];
    },
    ray(px,py){
      const u=(px-960)/k,v=(540-py)/k,w=cos(p)+v*sin(p);
      return [u*cos(a)-sin(a)*w,v*cos(p)-sin(p),-u*sin(a)-cos(a)*w];
    }
  };
}

function joints(e){
  const [x,Y,z,a,w,h,d]=e.append.slice(98*12,99*12);
  const {project}=camera(cameras.dinerLane);
  const y=Y-.1;
  const row=i=>e.append.slice(i*12,(i+1)*12);
  const width=row(101)[4];
  assert(abs(row(99)[4]+width+row(100)[4]-w)<1e-8);
  assert(abs(w-6.6)<1e-8&&abs(d-9.8)<1e-8&&abs(h-.68)<1e-8);
  const band=Array.from({length:6},(_,i)=>row(101+i));
  let sum=0;
  for(const [X,H,Z,A,W,B,D] of band){
    const u=(X-x)*cos(a)-(Z-z)*sin(a),v=-(X-x)*sin(a)-(Z-z)*cos(a);
    assert(abs(A-a)+abs(W-width)+abs(H-y)+abs(B-.1)+abs(u)+abs(v+d/2-sum-D/2)<1e-7);
    sum+=D;
  }
  assert(abs(sum-d)<1e-8);
  return [1,-1].map(sign=>{
    const u=sign*width/2;
    const at=v=>project(x+u*cos(a)-v*sin(a),y,z-u*sin(a)-v*cos(a));
    const A=at(4.61), B=at(-4.9);
    const expected=sign>0?[946,4,867,423]:[1372,41,978,425];
    assert([...A,...B].every((val,i)=>abs(val-expected[i])<1));
    return {u,start:A,end:B};
  });
}

// The cylinder uses 28 smooth segments. Intersect those faces rather than a
// circle. place() adds a per-dimension offset. Shader UVs are measured before
// that offset, including the switch from local x to z at abs(o.ln.x) > .6.
function pane(D){
  const [x,y,z,a,w,h,d,f,,,,seed]=D;
  assert.equal(f,82);
  assert(abs(x+241.974045)+abs(z-5942.75488)+abs(w-9.3)+abs(d-9.3)+abs(h-23.1)<.001);
  const cam=cameras.drumCourt,{ray}=camera(cam);
  const j=(seed*7.313+w*.617+h*.291+d*.473)%1;
  const local=(X,Z)=>[(cos(a)*X-sin(a)*Z)/(w+j*.03),(sin(a)*X+cos(a)*Z)/(d+j*.03)];
  const [u,v]=local(cam.x-x,cam.z-z);
  function hit(px,py){
    const [dx,dy,dz]=ray(px,py), [du,dv]=local(dx,dz);
    let t=Infinity,k=-1;
    for(let m=0;m<28;m++){
      const b=(m+.5)*PI/14, den=sin(b)*du+cos(b)*dv;
      if(den>=0)continue;
      const r=(cos(PI/28)*.5-sin(b)*u-cos(b)*v)/den;
      if(r>t&&r>0||k===-1&&r>0){t=r;k=m;}
    }
    assert(k>=0&&Number.isFinite(t));
    const U=u+du*t,V=v+dv*t,Y=(cam.y-y+dy*t)*h/(h+j*.01);
    assert(hypot(U,V)<=.500001&&hypot(U,V)>.496);
    const across=abs(2*U)>.6?V*d:U*w;
    return {pixel:[px,py],facet:k,face:[2*U,2*V],local:[U*w,Y,V*d],cell:[floor(across/3),floor(Y/3.5)]};
  }
  const samples=[[1746,88],[1760,126],[1780,70],[1812,48]].map(p=>hit(...p));
  for(const s of samples){
    assert.deepEqual(s.cell,[1,1]);
    assert(s.face[0]<-.6&&s.face[1]>0);
    assert(s.local[1]<6.16&&s.local[2]>3.045);
  }
  const neighbor=hit(1610,155);
  assert.deepEqual(neighbor.cell,[0,1]);
  return {samples,neighbor};
}

export function checkFinishCamera(){
  for(const b of [19,20,21])for(const kind of ['ready','reviewing'])
    assert(!existsSync(new URL(`../../../Plan/collab/B${b}.${kind}`,import.meta.url)),'hold during review');
  const e=json(control+'/capital/src/chunk/passage-city.json');
  const tower=json('/tmp/astra-b18/passages/vicinity.json').find(t=>t.i===203571);
  assert(tower.m==='cyl'&&!e.remove.includes(tower.i)&&!e.modify.some(t=>t.i===tower.i));
  return {joints:joints(e),drum:pane(tower.source)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(checkFinishCamera(),null,2));
