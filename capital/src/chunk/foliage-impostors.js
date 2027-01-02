import {relief} from './foliage-volume.js';
// Axis-aligned impostors, in tree space. No camera tracking or view switches.
// Rasterize each close specimen from the front, side and top during startup.
// RG stores a normal in the projected plane. B stores occluded leaf lightness
// or zero for wood. The fragment shader can relight it as the sun moves.
export function project(faces,axis,masks,size){
  const pixels=new Uint8Array(size*size*4),zBuffer=new Float32Array(size*size).fill(-2);
  const {min,max,floor,ceil,abs}=Math;
  for(const {P,N} of faces){
    const points=P.map(([x,y,z],i)=>{
      const [u,v,layer]=N[i];
      const a=axis===1?z:x,b=axis===2?z:y-.5,d=axis===0?z:axis===1?x:y;
      return [(a/1.22+.5)*size,(.5-b/1.22)*size,d,u,v,Math.floor(layer),...(layer>=8?relief(layer):[u,v,layer,1])];
    });
    for(let k=1;k<=2;k++){
      const A=points[0],B=points[k],C=points[k+1];
      const ux=B[0]-A[0],uy=B[1]-A[1],vx=C[0]-A[0],vy=C[1]-A[1];
      const det=ux*vy-uy*vx;
      if(abs(det)<.002)continue;
      const left=max(0,floor(min(A[0],B[0],C[0]))),right=min(size,ceil(max(A[0],B[0],C[0])));
      const top=max(0,floor(min(A[1],B[1],C[1]))),base=min(size,ceil(max(A[1],B[1],C[1])));
      const spray=A[5]>=8;
      const level=abs(det)<65?4:abs(det)<420?3:2;
      const tex=spray?masks[A[5]-8][level]:null,dim=size>>level;
      for(let y=top;y<base;y++)for(let x=left;x<right;x++){
        const X=x+.5-A[0],Y=y+.5-A[1],i=(X*vy-Y*vx)/det,j=(Y*ux-X*uy)/det,h=1-i-j;
        if(i<0||j<0||h<0)continue;
        const d=B[2]*i+C[2]*j+A[2]*h,p=y*size+x;
        if(zBuffer[p]>=d)continue;
        const dst=p*4;
        if(spray){
          const u=min(dim-1,floor(dim*(B[3]*i+C[3]*j+A[3]*h)));
          const v=min(dim-1,floor(dim*(B[4]*i+C[4]*j+A[4]*h)));
          const off=4*(u+v*dim);
          if(tex[off+3]<104)continue;
          const sky=h*A[9]+i*B[9]+j*C[9];
          const gain=(.53+.53*sky)*(.95+.11*tex[off+2]/255);
          pixels[dst+2]=min(255,40+.84*tex[off]*gain);
        }else{
          pixels[dst+2]=0;
        }
        const u0=axis===1?8:6,v0=axis===2?8:7;
        pixels[dst]=128+126*(h*A[u0]+i*B[u0]+j*C[u0]);
        pixels[dst+1]=128+126*(h*A[v0]+i*B[v0]+j*C[v0]);
        pixels[dst+3]=255;zBuffer[p]=d;
      }
    }
  }
  return pixels;
}
