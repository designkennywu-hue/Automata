// Offline orthographic shadow map and perspective depth buffer of the same
// study triangles used by reach(). This module has no DOM or live page.
import {writeFileSync} from 'node:fs';
import {crc32,deflateSync} from 'node:zlib';
import {join} from 'node:path';
const {sqrt,hypot,floor,ceil,abs,min,max,cos,sin,tan,exp,PI}=Math;
const clamp=(v,a=0,b=1)=>min(b,max(a,v));
function png(file,w,h,raw){
  const chunk=(key,data)=>{
    const body=Buffer.concat([Buffer.from(key),data]),out=Buffer.alloc(body.length+8);
    out.writeUInt32BE(data.length);body.copy(out,4);out.writeUInt32BE(crc32(body),body.length+4);return out;
  };
  const head=Buffer.alloc(13);head.writeUInt32BE(w);head.writeUInt32BE(h,4);head[8]=8;head[9]=2;
  writeFileSync(file,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',head),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
// Rasterize to a single floating depth buffer. Shadow depth is y, eye depth
// is reciprocal distance along the camera axis. Use pixel centre samples.
function raster(w,h,depth,visible){
  return (id,x0,y0,q0,x1,y1,q1,x2,y2,q2)=>{
    const l=max(0,ceil(min(x0,x1,x2)-.5)),r=min(w-1,floor(max(x0,x1,x2)-.5));
    const a=max(0,ceil(min(y0,y1,y2)-.5)),b=min(h-1,floor(max(y0,y1,y2)-.5));
    if(l>r||a>b)return;
    const U=x1-x0,V=y1-y0,G=x2-x0,H=y2-y0,d=U*H-G*V;
    if(abs(d)<1e-8)return;
    const i=H/d,j=-G/d,m=-V/d,n=U/d;
    for(let y=a;y<=b;y++){
      let s=(l+.5-x0)*i+(y+.5-y0)*j,t=(l+.5-x0)*m+(y+.5-y0)*n;
      for(let x=l,k=y*w+l;x<=r;x++,k++,s+=i,t+=m){
        if(s<0||t<0||s+t>1)continue;
        const z=q0+s*(q1-q0)+t*(q2-q0);
        if(z>depth[k]){depth[k]=z;if(visible)visible[k]=id}
      }
    }
  };
}
export function render({scene,shots,entries,palette,proof}){
  const {VERT,INDEX,MESH}=scene;
  const quick=process.argv.includes('--quick'),W=quick?832:1440,H=W*9/16,aa=quick?1:2,w=W*aa,h=H*aa;
  const N=quick?2100:4096,k=N/630,S=new Float32Array(N*N);
  const sunX=-.72,sunZ=.59,inverse=1/hypot(1,sunX,sunZ);
  const cast=raster(N,N,S),sx=(x,y)=>(x-129-(y-10)*sunX)*k,sz=(z,y)=>(z-7218-(y-10)*sunZ)*k;
  const triangles=[];
  for(const e of entries){
    const {x,y,z,a,b,h,d,color}=e,c=cos(a),s=sin(a),mesh=MESH[e.mesh],rgb=palette[color].match(/../g).map(t=>parseInt(t,16));
    const vert=i=>{
      const j=INDEX[i]*6,u=b*VERT[j],v=d*VERT[j+2];
      return [x+c*u+s*v,y+h*VERT[j+1],z-s*u+c*v];
    };
    for(let i=mesh.first;i<mesh.first+mesh.count;i+=3){
      const [x0,y0,z0]=vert(i),[x1,y1,z1]=vert(i+1),[x2,y2,z2]=vert(i+2);
      const u=x1-x0,v=y1-y0,t=z1-z0,r=x2-x0,m=y2-y0,n=z2-z0;
      let A=v*n-t*m,B=t*r-u*n,C=u*m-v*r;
      const mag=hypot(A,B,C);if(mag<1e-8)continue;
      A/=mag;B/=mag;C/=mag;
      triangles.push({x0,y0,z0,x1,y1,z1,x2,y2,z2,A,B,C,rgb,id:e.id});
      cast(0,sx(x0,y0),sz(z0,y0),y0,sx(x1,y1),sz(z1,y1),y1,sx(x2,y2),sz(z2,y2),y2);
    }
  }
  console.log('Trial triangles',triangles.length);
  const depth=new Float32Array(w*h),visible=new Int32Array(w*h),draw=raster(w,h,depth,visible);
  const requested=process.argv.find(s=>s.startsWith('--views='))?.slice(8).split(',');
  for(const [name,cam] of Object.entries(shots)){
    if(requested&&!requested.includes(name))continue;
    const near=.16,c=cos(cam.yaw*PI/180),s=sin(cam.yaw*PI/180),cp=cos(cam.pitch*PI/180),sp=sin(cam.pitch*PI/180);
    const f=h/(2*tan(cam.fov*PI/360)),X=cam.x,Y=cam.y,Z=cam.z;
    const fx=w/(2*f),fy=h/(2*f);
    depth.fill(0);visible.fill(-1);
    const project=(id,a,b,c,d,e,g,i,j,k)=>{
      draw(id,w/2+f*a/c,h/2-f*b/c,1/c,w/2+f*d/g,h/2-f*e/g,1/g,w/2+f*i/k,h/2-f*j/k,1/k);
    };
    for(let id=0;id<triangles.length;id++){
      const tri=triangles[id],x=tri.x0-X,y=tri.y0-Y,z=tri.z0-Z;
      const u=tri.x1-X,v=tri.y1-Y,t=tri.z1-Z,r=tri.x2-X,m=tri.y2-Y,n=tri.z2-Z;
      const a=-s*x-c*z,b=-s*u-c*t,d=-s*r-c*n;
      const q0=cp*a-sp*y,q1=cp*b-sp*v,q2=cp*d-sp*m;
      if(max(q0,q1,q2)<near)continue;
      const x0=c*x-s*z,x1=c*u-s*t,x2=c*r-s*n,y0=sp*a+cp*y,y1=sp*b+cp*v,y2=sp*d+cp*m;
      if((x0>fx*q0&&x1>fx*q1&&x2>fx*q2)||(x0< -fx*q0&&x1< -fx*q1&&x2< -fx*q2)||
        (y0>fy*q0&&y1>fy*q1&&y2>fy*q2)||(y0< -fy*q0&&y1< -fy*q1&&y2< -fy*q2))continue;
      if(min(q0,q1,q2)>=near){project(id,x0,y0,q0,x1,y1,q1,x2,y2,q2);continue}
      const p=[[x0,y0,q0],[x1,y1,q1],[x2,y2,q2]],out=[];
      let last=p[2];
      for(const pt of p){
        if((last[2]<near)!==(pt[2]<near)){
          const k=(near-last[2])/(pt[2]-last[2]);
          out.push([last[0]+(pt[0]-last[0])*k,last[1]+(pt[1]-last[1])*k,near]);
        }
        if(pt[2]>=near)out.push(pt);
        last=pt;
      }
      for(let i=2;i<out.length;i++)project(id,...out[0],...out[i-1],...out[i]);
    }
    const raw=Buffer.alloc(H*(1+3*W)),sky=[222,229,225];
    const distant=name==='air'?1220:620;
    const contacts=[-aa,aa,-aa*w,aa*w,-aa*3,aa*3,-3*aa*w,3*aa*w];
    const count=new Map();
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      let R=0,G=0,B=0;
      for(let j=0;j<aa;j++)for(let i=0;i<aa;i++){
        const px=x*aa+i,py=y*aa+j,idx=py*w+px,id=visible[idx];
        if(id<0){
          const k=clamp(((h/2-py)/f*cp-sp)*1.65);
          R+=sky[0]-83*k;G+=sky[1]-43*k;B+=sky[2]-19*k;continue;
        }
        const t=triangles[id],q=1/depth[idx],u=(px+.5-w/2)/f*q,v=(h/2-py-.5)/f*q;
        const forward=q*cp+v*sp,dx=c*u-s*forward,dy=cp*v-sp*q,dz=-s*u-c*forward;
        const sign=(dx*t.A+dy*t.B+dz*t.C)>0?-1:1;
        const a=t.A*sign,b=t.B*sign,d=t.C*sign;
        const dot=(sunX*a+b+sunZ*d)*inverse;
        const xx=X+dx,yy=Y+dy,zz=Z+dz;
        const U=sx(xx,yy),V=sz(zz,yy),p=floor(U),z=floor(V);
        let direct=max(0,dot);
        if(direct&&p>=1&&p<N-1&&z>=1&&z<N-1){
          // Compare each shadow sample to the current face's plane at the
          // centre of that texel. A fixed depth bias bands all vertical walls.
          const f=inverse/(dot*k);
          let occluded=0,weight=0;
          for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
            const du=p+i+.5-U,dv=z+j+.5-V,w=(1.5-abs(du))*(1.5-abs(dv));
            weight+=w;
            if(S[p+i+(z+j)*N]>yy-(du*a+dv*d)*f+.018)occluded+=w;
          }
          direct*=1-.96*occluded/weight;
        }
        let edge=0;
        if(px>aa*3&&px<w-aa*3&&py>aa*3&&py<h-aa*3)for(const step of contacts){
          const closer=depth[idx+step]*q;
          if(closer>1.018)edge+=min(1,3/closer);
        }
        const tone=(.71+.117*b+.415*direct)*(1-.029*edge);
        const haze=1-exp(-q/distant), [r,g,l]=t.rgb;
        R+=r*(tone+.03*direct)*(1-haze)+sky[0]*haze;
        G+=g*(tone+.018*(1-direct))*(1-haze)+sky[1]*haze;
        B+=l*(tone+.065-.095*direct)*(1-haze)+sky[2]*haze;
        if(i===0&&j===0)count.set(t.id,(count.get(t.id)??0)+1);
      }
      const pos=y*(3*W+1)+1+x*3;
      raw[pos]=min(255,R/(aa*aa));raw[pos+1]=min(255,G/(aa*aa));raw[pos+2]=min(255,B/(aa*aa));
    }
    png(join(proof,name+'.png'),W,H,raw);
    console.log(name,[...count.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6));
  }
}
