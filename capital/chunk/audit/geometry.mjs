// Offline triangle check. From capital/ run
// node chunk/audit/geometry.mjs city /tmp/qa entrance inside backroom size=640x360
// "all" renders all the interior bookmarks. A custom view has the form
// name,x,y,z,dist,yaw,pitch,fov using the same units as the library.
// Draws the actual static mesh buffers with a 0.30 m near plane, back-face
// culling and reciprocal depth. Diagnostic colours and edge shading only.
// No GPU shaders, sign atlas, moving traffic, dynamic lights or browser.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { load } from './load.mjs';
import { cameras } from './audit-cameras.mjs';

const [name, dest, ...args] = process.argv.slice(2);
const option = (k, value) => args.find(t => t.startsWith(k+'='))?.slice(k.length+1) ?? value;
const [width, height] = option('size','640x360').split('x').map(Number);
const near = Number(option('near',.30)), far = Number(option('range',64));
if (!/^[a-z]+$/.test(name || '') || !dest || !(near>0 && far>near) ||
    ![width,height].every(n=>Number.isInteger(n) && n>0 && n<=4096)) {
  throw new Error('Use: node chunk/audit/geometry.mjs biome output-folder [all | entrance inside backroom] [size=640x360] [range=64] [seed=8]');
}
const seed = option('seed');
if(seed!=null && !Number.isSafeInteger(Number(seed))) throw new Error('Invalid map seed');
const {world, VERT, INDEX, MESH} = await load(name,seed==null ? undefined : Number(seed),{closedShop:option('shop')==='closed'});
const views = cameras(world, name);
let requested = args.filter(t => !t.includes('='));
if(requested.includes('all')) requested = (world.interiors || []).flatMap(room=>room.keys);
if (!requested.length) requested=['entrance','inside','backroom'];
mkdirSync(dest, {recursive:true});

const {sin,cos,abs,max,min,hypot,ceil,floor,sqrt,PI} = Math;
const D=world.data, n=width*height;
const depth=new Float32Array(n), instance=new Int32Array(n), lit=new Float32Array(n);
// Optional palette proof for Old Town. The face normal length stores
// the finish index on a whole district batch. Keep default diagnostics
// unchanged, including the object and depth buffers used by other tests.
const palettes=name==='oldtown'&&option('palette','')==='ring'?
  (await import('../../src/chunk/ring-look.js')).PALETTES:null;
const colourIds=palettes?new Uint8Array(n):null;
const paletteFor=new Map();
const bounds=new Map();
function shape(mesh) {
  if(bounds.has(mesh)) return bounds.get(mesh);
  const m=MESH[mesh];
  if (!m) throw Error('No mesh '+mesh);
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  let base=Infinity,last=0;
  for(let i=m.first;i<m.first+m.count;i++) {
    const v=INDEX[i]; base=min(base,v); last=max(last,v);
    for(let j=0;j<3;j++){ const t=VERT[v*6+j]; lo[j]=min(lo[j],t); hi[j]=max(hi[j],t); }
  }
  const b={...m,base,last,center:hi.map((x,j)=>(x+lo[j])*.5),half:hi.map((x,j)=>(x-lo[j])*.5)};
  bounds.set(mesh,b); return b;
}

// Clip a triangle crossing the near plane before the perspective divide.
function clip(points) {
  const out=[];
  let a=points.at(-1);
  for (const b of points) {
    if ((a[2]<near)!==(b[2]<near)) {
      const t=(near-a[2])/(b[2]-a[2]);
      out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),near]);
    }
    if(b[2]>=near) out.push(b);
    a=b;
  }
  return out;
}

// Diagnostics share the exact camera, clipping and rasterisation path.
export {paint,png,name,world,VERT,INDEX,MESH,views,requested,width,height,near,far,dest,depth,instance};
export function render(cam,onSample) {
  const angle=PI/180, a=angle*cam.yaw, p=angle*cam.pitch;
  const ca=cos(a), sa=sin(a), cp=cos(p), sp=sin(p);
  const eyeX=cam.x+sa*cp*cam.dist, eyeY=cam.y+sp*cam.dist, eyeZ=cam.z+ca*cp*cam.dist;
  const sy=Math.tan(cam.fov*angle*.5), sx=sy*width/height;
  const fx=hypot(1,sx), fy=hypot(1,sy), k=height/(2*sy);
  let finish=0;
  let tris=0, clipped=0, objects=0, id=0;
  depth.fill(0); lit.fill(0); instance.fill(-1);
  function tri(x0,y0,z0,x1,y1,z1,x2,y2,z2) {
    if(max(z0,z1,z2)<near || min(z0,z1,z2)>far)return;
    if(min(z0,z1,z2)<near){
      const t=clip([[x0,y0,z0],[x1,y1,z1],[x2,y2,z2]]);
      for(let i=2;i<t.length;i++)tri(...t[0],...t[i-1],...t[i]);
      clipped++;return;
    }
    // Coordinates have positive Z forward. Transform the geometric face
    // normal into this left-handed basis for neutral diffuse shading.
    const u=x1-x0,v=y1-y0,w=z1-z0,r=x2-x0,s=y2-y0,t=z2-z0;
    const nx=w*s-v*t,ny=u*t-w*r,nz=v*r-u*s;
    if(nx*x0+ny*y0+nz*z0>=0)return;
    const q0=1/z0,q1=1/z1,q2=1/z2;
    const ax=width*.5+x0*k*q0,ay=height*.5-y0*k*q0;
    const bx=width*.5+x1*k*q1,by=height*.5-y1*k*q1;
    const cx=width*.5+x2*k*q2,cy=height*.5-y2*k*q2;
    const l=max(0,ceil(min(ax,bx,cx)-.5)),h=min(width-1,floor(max(ax,bx,cx)-.5));
    const top=max(0,ceil(min(ay,by,cy)-.5)),bottom=min(height-1,floor(max(ay,by,cy)-.5));
    if(h<l||bottom<top)return;
    const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
    if (area>=-1e-9)return;
    const iA=(cy-ay)/area,iB=(ay-by)/area,jA=(ax-cx)/area,jB=(bx-ax)/area;
    const len=sqrt(nx*nx+ny*ny+nz*nz);
    const light=.44+.15*(cp*ny-sp*nz)/len+.68*max(0,(-.49*nx+.74*ny-.45*nz)/len);
    for(let y=top;y<=bottom;y++){
      let A=(l+.5-ax)*iA+(y+.5-ay)*jA,B=(l+.5-ax)*iB+(y+.5-ay)*jB;
      for(let x=l,index=l+y*width;x<=h;x++,index++,A+=iA,B+=iB){
        if(A<0||B<0||A+B>1)continue;
        const q=q0+(q1-q0)*A+(q2-q0)*B;
        if(onSample&&q>=1/far)onSample(index,id,q);
        if(q>depth[index]&&q>=1/far){ depth[index]=q; instance[index]=id; lit[index]=light; if(colourIds)colourIds[index]=finish; }
      }
    }
    tris++;
  }
  let tmp=new Float64Array(0);
  for(const batch of world.draws){
    if(batch.mover||batch.mesh.startsWith('drone')||!batch.count)continue;
    const paints=palettes?.[batch.mesh.match(/^ringbake([a-z]+)_/)?.[1]];
    finish=0;
    const tree=batch.mesh==='leaf'||batch.mesh==='pine';
    const key=batch.mesh+'Close'+batch.first%3;
    const useTree=tree&&MESH[key]&&batch.count<=400&&
      Math.hypot(batch.x-eyeX,batch.y-eyeY,batch.z-eyeZ)<batch.r+56;
    const parked=batch.mesh==='car'&&MESH.carClose&&Math.hypot(batch.x-eyeX,batch.y-eyeY,batch.z-eyeZ)<batch.r+54;
    const m=shape(parked?'carClose':useTree?key:batch.mesh); if(!m.count)continue;
    const [X,Y,Z]=m.center,[U,V,W]=m.half;
    for(id=batch.first;id<batch.first+batch.count;id++){
      if(paints)paletteFor.set(id,paints);
      const o=id*12, flag=D[o+7];
      if(flag&(32|256|1024))continue; // flying ship, drone and dynamic debris
      const x=D[o]-eyeX, y=D[o+1]-eyeY, z=D[o+2]-eyeZ;
      const c=cos(D[o+3]),s=sin(D[o+3]);
      const ex=D[o+4],ey=D[o+5],ez=D[o+6];
      // Match the static vertex path, including the anti-z-fight expansion.
      // Cloth, characters, particles and custom finishes skip this adjustment.
      const material=flag&15;
      const t=D[o+11]*7.313+ex*.617+ey*.291+ez*.473;
      const d=(flag&8192)||(flag===71&&D[o+11]>=64&&D[o+11]<72)||material===3||material===13||material===6||material===8||material===10||material===14||
        (ex===1&&ey===1&&ez===1)?0:t-floor(t);
      const w=ex+.03*d,h=ey+.01*d,l=ez+.03*d;
      const r=sqrt((U*w)**2+(V*h)**2+(W*l)**2);
      const tx=x+c*X*w+s*Z*l,ty=y+Y*h,tz=z+c*Z*l-s*X*w;
      const ahead=-sa*tx-ca*tz,dist=cp*ahead-sp*ty;
      if(dist+r<near||dist-r>far||abs(ca*tx-sa*tz)>sx*dist+r*fx||abs(sp*ahead+cp*ty)>sy*dist+r*fy)continue;
      objects++;
      const count=(m.last-m.base+1)*3;
      if(tmp.length<count)tmp=new Float64Array(count);
      for(let i=m.base*6,k0=0;i<(m.last+1)*6;i+=6,k0+=3){
        const vx=VERT[i]*w,vy=VERT[i+1]*h+y,vz=VERT[i+2]*l;
        const xx=x+c*vx+s*vz,zz=z+c*vz-s*vx,front=-sa*xx-ca*zz;
        tmp[k0]=ca*xx-sa*zz;tmp[k0+1]=sp*front+cp*vy;tmp[k0+2]=cp*front-sp*vy;
      }
      for(let i=m.first;i<m.first+m.count;i+=3){
        const j=(INDEX[i]-m.base)*3,b=(INDEX[i+1]-m.base)*3,c0=(INDEX[i+2]-m.base)*3;
        if(paints){
          const k=INDEX[i]*6+3;
          finish=Math.round(hypot(VERT[k],VERT[k+1],VERT[k+2]));
        }
        tri(tmp[j],tmp[j+1],tmp[j+2],tmp[b],tmp[b+1],tmp[b+2],tmp[c0],tmp[c0+1],tmp[c0+2]);
      }
    }
  }
  return {objects,tris,clipped};
}

function paint() {
  const row=1+width*3,raw=Buffer.alloc(height*row), sky=[153,182,202];
  const visible=new Map(), steps=[-1,1,-width,width,-3,3,-3*width,3*width];
  for(let i=0;i<n;i++){
    const id=instance[i], j=1+3*i+floor(i/width);
    if(id<0){raw.set(sky,j);continue;}
    visible.set(id,(visible.get(id)||0)+1);
    const at=id*12,flag=D[at+7],material=flag&15,z=1/depth[i];
    const emission=material===7 && !(flag&64)?max(.52,min(3,D[at+11])):0;
    let contact=0;
    if(i%width>=3&&i%width<width-3) for(const t of steps){
      const q=depth[i+t];
      if(q>depth[i]*1.018)contact+=min(1,4*depth[i]/q);
    }
    const diffuse=lit[i]*(1-.10*contact),fog=min(.85,z/far*.65);
    const paint=colourIds&&paletteFor.get(id)?.[colourIds[i]-1];
    for(let c=0;c<3;c++){
      const albedo=paint?paint[c]:(material===13&&!(flag&8192))?.087:D[at+c+8];
      const v=max(0,albedo)*(diffuse+emission),tone=255*sqrt(min(1,v*1.42/(1+.65*v)));
      raw[j+c]=tone+(sky[c]-tone)*fog;
    }
  }
  const mid=floor(height/2)*width+floor(width/2);
  return {raw,stats:{visible:visible.size,center:instance[mid],metres:depth[mid]?+(1/depth[mid]).toFixed(2):null,
    largest:[...visible.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id,p])=>[id,Math.round(p*100/n)])}};
}

function png(file,raw){
  function chunk(tag,bytes){
    const length=Buffer.alloc(4),checksum=Buffer.alloc(4);
    length.writeUInt32BE(bytes.length);
    const contents=Buffer.concat([Buffer.from(tag),bytes]);
    checksum.writeUInt32BE(crc32(contents));
    return Buffer.concat([length,contents,checksum]);
  }
  const hdr=Buffer.alloc(13); hdr.writeUInt32BE(width);hdr.writeUInt32BE(height,4);hdr[8]=8;hdr[9]=2;
  writeFileSync(file,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',hdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}

if (import.meta.url===pathToFileURL(process.argv[1]).href) for (const t of requested) {
  const [key,...params]=t.split(',');
  const [x,y,z,dist,yaw,pitch,fov]=params.map(Number);
  const cam=params.length?{x,y,z,dist,yaw,pitch,fov}:views[key];
  if(!/^[\w-]+$/.test(key)||!cam||![cam.x,cam.y,cam.z,cam.dist,cam.yaw,cam.pitch,cam.fov].every(Number.isFinite)) throw Error('Invalid or unavailable camera '+t);
  const info=render(cam), {raw,stats}=paint();
  const file=join(dest,name+'-'+key+'.png'); png(file,raw);
  console.log(file,JSON.stringify({...info,...stats}));
}
