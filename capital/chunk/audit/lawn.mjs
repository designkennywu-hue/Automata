// Rebuild the reported park and rasterize a short strip from the actual
// world, index buffer, tile LODs and grass instance data. Simplified daylight,
// a flat reference surface and no post-processing. Use --png to save the
// study. On macOS this also samples luminance from the game’s grass texture.
import {load} from './load.mjs';
import {drawRanges,markRanges,cameraTest} from '../../src/draw-ranges.js';
import {submitLawn,limits,counts,curvedStart} from '../../src/chunk/foliage-lawn.js';
import {turfWeight} from '../../src/chunk/planting-weight.js';
import {strict as assert} from 'node:assert';
import {deflateSync,crc32} from 'node:zlib';
import {writeFileSync} from 'node:fs';
const {world:w,MESH,VERT,INDEX}=await load('city'),D=w.data;
const {sin,cos,tan,floor,ceil,max,min,abs,hypot,sqrt}=Math,fract=x=>x-floor(x);
const x0=-456,z0=6823,tiles=[];
const turf=w.draws.filter(d=>d.mesh==='turfBlades');
for(const d of turf)for(let i=d.first;i<d.first+d.count;i++){
  const j=i*12;
  if(hypot(D[j]-x0,D[j+2]-z0)<16)tiles.push(j);
}
assert(tiles.length);
const ground=D[tiles[0]+1]+.002;
const roots=new Uint16Array(16*16);
let footprint=0;
for(const j of tiles){
  const X=D[j],Z=D[j+2],R=D[j+4]/2;
  for(let x=X-R;x<X+R;x++)for(let z=Z-R;z<Z+R;z++){
    if(x<x0-8||x>=x0+8||z<z0-8||z>=z0+8)continue;
    footprint++;
  }
  const a=D[j+3];
  const area=R*R;
  for(let n=0;n<counts[2]*area;n++){
    const tri=n<curvedStart*area?n:curvedStart*area+(n-curvedStart*area)*3;
    const p=INDEX[(R===1?MESH.turfBladesClose:MESH.turfEdgeClose).first+tri*3]*6;
    const x=floor(X+2*R*(fract(VERT[p+3]+.5+fract(a*2.712))-.5))-x0+8;
    const z=floor(Z+2*R*(fract(VERT[p+4]+.5+fract(a*.973))-.5))-z0+8;
    if(x>=0&&x<16&&z>=0&&z<16)roots[x+16*z]++;
  }
}
assert.equal(footprint,256);
assert(min(...roots)>800&&max(...roots)<1000);
console.log('16 by 16 m plot, populated squares, min and max close roots per square metre',
  roots.filter(x=>x>0).length,min(...roots),max(...roots));
const ranges=drawRanges({data:D,draws:turf},MESH,VERT,INDEX,true);
const width=1256,height=640,ratio=width/height;
const tilt=.425,ca=cos(tilt),sa=sin(tilt),eyeY=ground+.98,ty=tan(23*Math.PI/180),tx=ty*ratio;
const reach=max(.6,.36/ty),vp=[1/tx,0,0,0,0,ca/ty,0,-sa,0,-sa/ty,0,-ca];
for(let i=0;i<4;i++)vp.push(-x0*vp[i]-eyeY*vp[4+i]-z0*vp[8+i]);
const visible=cameraTest(vp,hypot(1,1/tx),hypot(1,1/ty));
markRanges(ranges,x0,eyeY,z0,reach);
const runs=[],queue={push(m,n,i){runs.push([m,n,i]);}};
for(const d of ranges)if(visible(d))submitLawn(d,D,MESH,x0,eyeY,z0,reach,visible,queue);
const tris=runs.reduce((t,[m,n])=>t+m.count*n/3,0);
console.log('Lawn batches, submitted triangles, all close comparison',
   runs.length,tris,runs.reduce((t,[m,n])=>t+(m.first===MESH.turfEdgeClose.first?MESH.turfEdgeClose:MESH.turfBladesClose).count*n/3,0));
assert(tris>0&&tris<170000);
if(!process.argv.includes('--png'))process.exit(0);
// The production JPEG's first panel is the base colour. Read it only for
// the optional CPU study. The tests do not need a platform image decoder.
async function loadGrass(){
  const {STRIPS,SIZE}=await import('../../src/textures.js');
  const {execFileSync}=await import('node:child_process');
  const {mkdtempSync,readFileSync,rmSync}=await import('node:fs');
  const {tmpdir}=await import('node:os'),{join}=await import('node:path');
  const dir=mkdtempSync(join(tmpdir(),'lawn-'));
  let bmp;
  try{
    const input=join(dir,'strip.jpg'),output=join(dir,'strip.bmp');
    writeFileSync(input,Buffer.from(STRIPS[7],'base64'));
    execFileSync('sips',['-s','format','bmp',input,'--out',output]);
    bmp=readFileSync(output);
  }finally{rmSync(dir,{recursive:true,force:true});}
  const offset=bmp.readUInt32LE(10),height=bmp.readInt32LE(22);
  assert(bmp.readUInt16LE(28)===24&&abs(height)===SIZE&&bmp.readUInt32LE(18)===SIZE*4);
  const mips=[new Float32Array(SIZE*SIZE)];
  const lin=Float32Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
  for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
    const o=offset+3*((height<0?y:SIZE-y-1)*4*SIZE+x);
    mips[0][y*SIZE+x]=.25*lin[bmp[o+2]]+.60*lin[bmp[o+1]]+.15*lin[bmp[o]];
  }
  for(let n=SIZE;n>1;n/=2){
    const prev=mips.at(-1),smaller=new Float32Array(n*n/4);
    for(let y=0;y<n;y+=2)for(let x=0;x<n;x+=2){
      const i=x+n*y;
      smaller[y/2*(n/2)+x/2]=(prev[i]+prev[i+1]+prev[i+n]+prev[i+n+1])*.25;
    }
    mips.push(smaller);
  }
  const mean=mips.at(-1)[0];
  return function sample(u,v,level){
    const n=SIZE>>level,tex=mips[level],x=fract(u)*n-.5,y=fract(v)*n-.5;
    const x0=floor(x)&(n-1),y0=floor(y)&(n-1),x1=(x0+1)%n,y1=(y0+1)%n;
    const a=fract(x),b=fract(y);
    return ((tex[y0*n+x0]*(1-a)+tex[y0*n+x1]*a)*(1-b)+(tex[y1*n+x0]*(1-a)+tex[y1*n+x1]*a)*b)/mean;
  };
}
const sample=process.platform==='darwin'?await loadGrass():null;
function groundLight(X,Z,d){
  const mid=turfWeight(X*5,Z*5),base=.87+.16*mid+.10*turfWeight(X*9,Z*9);
  if(!sample)return base;
  const u=X+.23*(mid-.5)+1.14*(turfWeight(X*.27,Z*.27)-.5);
  const v=Z+.23*(turfWeight(Z*4,X*4)-.5)+1.14*(turfWeight(Z*.31,X*.31)-.5);
  const level=min(9,max(0,Math.round(Math.log2(d*ty*512/H*max(1,d/4)))));
  const a=sample(u/2.83,-v/2.83,level),b=sample((.857493*u-.514496*v)/1.91+.137,-(.514496*u+.857493*v)/1.91-.396,level);
  const w=min(1,max(0,(mid-.20)/.60));
  const grain=1+(a*(1-w)+b*w-1)*.9*(1+1.2*w*(1-w));
  return base*min(2.1,max(.26,grain));
}
const scale=2,W=width*scale,H=height*scale,depth=new Float32Array(W*H);
const rgb=new Uint8ClampedArray(W*H*3),light=[.38,.79,.48];
function paint(index,wet,lum){
  const mix=.13+.74*wet;
  const c=[.116-.071*mix,.126-.029*mix,.047-.014*mix];
  for(let i=0;i<3;i++)rgb[index*3+i]=255*sqrt(c[i]*lum*2.2);
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const dx=((x+.5)*2/W-1)*tx,dy=(1-(y+.5)*2/H)*ty,d=(eyeY-ground)/max(.001,sa-ca*dy);
  const X=x0+d*dx,Z=z0-d*(ca+sa*dy),index=y*W+x;
  const g=turfWeight(X,Z);
  depth[index]=d;
  paint(index,g,groundLight(X,Z,d));
}
function project(j,k){
  const r=INDEX[k]*6,t=VERT[r+1],a=D[j+3];
  const u=fract(VERT[r+3]+.5+fract(a*2.712)),v=fract(VERT[r+4]+.5+fract(a*.973));
  const X=D[j]+(u-.5)*D[j+4]-x0,Z=D[j+2]+(v-.5)*D[j+6]-z0,Y=D[j+1]-eyeY;
  const dist=hypot(X,Y,Z),grade=floor(VERT[r+5]),rank=fract(VERT[r+5]);
  const end=limits[grade]*reach*(.68+.32*rank);
  if(dist>=end)return null;
  const q=min(1,max(0,(end-dist)/(.27*end))),fade=q*q*(3-2*q);
  const growth=((1-u)*D[j+8]+u*D[j+9])*(1-v)+((1-u)*D[j+10]+u*D[j+11])*v;
  const seed=fract(rank*63.311+a*1.395),h=(.048+.064*growth)*(.82+.36*seed);
  const dx=(VERT[r]-VERT[r+3])*2,dz=(VERT[r+2]-VERT[r+4])*2;
  const x=X+dx*cos(a)+dz*sin(a),z=Z+dz*cos(a)-dx*sin(a),y=Y+t*h*fade;
  const d=-sa*y-ca*z;
  if(d<.25)return null;
  const nx=fract(rank*31.91)-.5,nz=fract(seed*17.71)-.5,ny=.71+.25*max(0,t);
  const sun=max(0,(nx*light[0]+ny*light[1]+nz*light[2])/hypot(nx,ny,nz));
  const lum=(.45+.74*sun)*(.49+.79*min(1,max(0,t)))*(.76+.44*seed);
  return [W*.5*(1+x/(tx*d)),H*.5*(1-(ca*y-sa*z)/(ty*d)),1/d,growth,lum];
}
for(const [m,count,first] of runs)for(let i=first;i<first+count;i++)
for(let k=m.first;k<m.first+m.count;k+=3){
  const A=project(i*12,k);if(!A)continue;
  const B=project(i*12,k+1),C=project(i*12,k+2);
  if(!B||!C)continue;
  const ux=B[0]-A[0],uy=B[1]-A[1],vx=C[0]-A[0],vy=C[1]-A[1],det=ux*vy-uy*vx;
  if(abs(det)<.001)continue;
  const l=max(0,floor(min(A[0],B[0],C[0]))),r=min(W,ceil(max(A[0],B[0],C[0])));
  const low=max(0,floor(min(A[1],B[1],C[1]))),high=min(H,ceil(max(A[1],B[1],C[1])));
  for(let y=low;y<high;y++)for(let x=l;x<r;x++){
    const X=x+.5-A[0],Y=y+.5-A[1],b=(X*vy-Y*vx)/det,c=(Y*ux-X*uy)/det,a=1-b-c;
    if(min(a,b,c)<0)continue;
    const d=1/(a*A[2]+b*B[2]+c*C[2]),idx=y*W+x;
    if(d>=depth[idx])continue;
    depth[idx]=d;
    paint(idx,A[3],a*A[4]+b*B[4]+c*C[4]);
  }
}
const pixels=Buffer.alloc((width*3+1)*height);
for(let y=0;y<height;y++)for(let x=0;x<width;x++)for(let c=0;c<3;c++){
  const i=(y*2*W+2*x)*3+c;
  pixels[y*(width*3+1)+1+x*3+c]=(rgb[i]+rgb[i+3]+rgb[i+W*3]+rgb[i+W*3+3])/4;
}
function uint(x){let k=Buffer.alloc(4);k.writeUInt32BE(x);return k}
function chunk(txt,data){
  const body=Buffer.concat([Buffer.from(txt),data]);
  return Buffer.concat([uint(data.length),body,uint(crc32(body))]);
}
writeFileSync(new URL('Lawn.png',import.meta.url),Buffer.concat([
  Buffer.from([137,80,78,71,13,10,26,10]),
  chunk('IHDR',Buffer.concat([uint(width),uint(height),Buffer.from([8,2,0,0,0])])),
  chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]));

