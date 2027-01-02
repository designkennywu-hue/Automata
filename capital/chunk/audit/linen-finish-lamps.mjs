// Isolate each fixture's contribution at the ceiling. This is the
// nn*red*cone*w*w/(r²+soft) coefficient from src/shaders.js, before
// reflectance, contact shading, exposure and light from other sources.
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync,cpSync,symlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir='/tmp/astra-b24/linen-finish-launch',base='/tmp/astra-b23/linen-home',cap=dir+'/capital',source=fileURLToPath(new URL('../../',import.meta.url));
const read=file=>readFileSync(file,'utf8'),json=f=>JSON.parse(read(f)),hash=v=>createHash('sha256').update(v).digest('hex'),digest=f=>hash(readFileSync(f));
const hold=()=>assert(!readdirSync(source+'../Plan/collab').some(s=>/^B\d+\.(ready|reviewing)$/.test(s)),'Pause during live timings');
const save=(name,data)=>writeFileSync(dir+'/'+name+'.json',JSON.stringify(data,null,2)+'\n');
const raw='c5d649dc9c31b56f0fb90df8f077de560a12b8ba777e6ce775822e516b876e25';
hold();assert.equal(digest(base+'/pages/city.html'),raw);mkdirSync(dir,{recursive:true});
process.env.LINEN_TEST='bench+rail+sign';process.env.TMPDIR=dir;
const {abs,sin,cos,atan2,PI,tan,hypot,min,max}=Math,rad=PI/180,round=v=>+v.toFixed(5);

const after=process.argv.includes('--after');
process.env.ROOT=after?cap:base+'/capital';
const {load}=await import('./load.mjs'),L=await load('city',8),w=L.world,f=w.linenEntry,h=w.linenHome;
hold();
const targets=[];
for(const l of h.lamps){
 const {name}=l,landing=name.startsWith('landing '),portal=['lobby fill','lift night'].includes(name);
 let ceiling=landing?.239:portal?3.408:['cooker','inside daylight','picture','studio','colour','charge light'].includes(name)?3.407:name==='threshold'?-21.771:0;
 if(!ceiling)continue;
 const [X,Y,Z]=l.data,H=landing?ceiling:ceiling+f.y+f.H-Y;
 const a=l.data,old=a[11],cut=hypot(a[8],a[10])+.002;
 const [u,v]=f.local(X,Z),axis=atan2(a[10],a[8]);
 function red(x,z,c){
  const d=hypot(x,z,H),j=(a[8]*x+a[9]*H+a[10]*z)/d;
  const t=max(0,min(1,(j-c)/(min(c+.35,1)-c)));
  return H/d*a[4]*t*t*(3-2*t)*(max(0,1-d*d/a[3]**2))**2/(d*d+a[7]);
 }
 const counter=after?w.linenFinish.aims.find(q=>q.name===name).data[11]:cut;
 const trace={name,where:[u,v,H].map(round),old,cut:round(counter),dead:null,peak:0,radius:null,repaired:0};
 for(let i=0;i<72;i++)for(let j=0;j<150;j++){
  const theta=i*PI/36+axis,r=j*.02,x=cos(theta)*r,z=sin(theta)*r,A=red(x,z,old);
  if(A>0)trace.dead=min(trace.dead??r,r);
  if(A>trace.peak){trace.peak=A;trace.radius=r}
  trace.repaired=max(trace.repaired,red(x,z,counter));
 }
 assert.equal(trace.repaired,0);
 assert(counter>hypot(a[8],a[10]));
 trace.peak=round(trace.peak);trace.radius=round(trace.radius);trace.dead=round(trace.dead);
 targets.push(trace);
}
const view=[targets[1],...targets.slice(14)].map(({name,dead,radius,peak,repaired})=>({name,dead,radius,peak,repaired}));
console.table(view);console.log(targets.length,'fixtures');
const id=after?'lamps-after':'lamps-before',out={targets};
// Is the extra light actually falling on a visible surface? Sample world
// triangles under the porch instead of assuming a flat continuation.
if(after){
 const {truth}=await import('./truth.mjs'),G=truth(L,[6,8,10,15],true);
 const F=w.linenFinish,p=w.shotsExtra['lnFront-night'],eye=[p.x,p.y,p.z],N=f.y+f.H;
 const red=((u,y,v,dx,dy,dz,lamps)=>{
 const [X,Z]=f.at(u,v),Y=f.y+f.H+y;
 const x=dx*cos(f.a)+dz*sin(f.a),z=dz*cos(f.a)-dx*sin(f.a);
 let red=0;
 for(const {mode,data} of lamps){

  const [p,q,r,R,k,,,soft,i,j,t,cut]=data,d=hypot(p-X,q-Y,r-Z);
  if(d>=R)continue;
  const nn=max(0,(x*(p-X)+dy*(q-Y)+z*(r-Z))/d);
  const axis=(i*(X-p)+j*(Y-q)+t*(Z-r))/d;
  const a=max(0,min(1,(axis-cut)/(min(cut+.35,1)-cut)));
  red+=nn*k*a*a*(3-2*a)*(1-d*d/(R*R))**2/(d*d+soft);
 }
 return round(red);
}
);
 const sum=a=>a.reduce((x,y)=>x+y,0),materials={},values=[],old=[];
 for(let j=0;j<=10;j++)for(let k=0;k<=8;k++){
  const u=.411+.117*j,v=15.061+.152*k,[x,z]=f.at(u,v);
  const q=G.ray([x,f.y+.3,z],[0,-1,0],1);
  if(!q)continue;
  const y=q.p[1]-N;
  materials[q.b.mat]=(materials[q.b.mat]||0)+1;
  old.push(red(u,y,v,0,1,0,h.lamps));
  values.push(red(u,y,v,0,1,0,F.lamps.concat(F.aims)));
 }
 out.street={materials,hits:values.length,old:round(sum(old)/values.length),mean:round(sum(values)/values.length),min:round(min(...values))};
 console.log('Pavement',out.street);
 // truth() skips tiny slivers. Include every separate address stroke
 // explicitly and compare its depth with the first architectural return.
 const mesh=L.MESH.box,S=L.skin.shell(L.VERT,L.INDEX,mesh.first,mesh.count);
 const letters=F.added.filter(o=>o.name==='8A ink');
 let clear=0,visible=0;
 for(const rec of letters){
  const k=rec.id*12,b=L.skin.stand(S,...w.data.slice(k,k+7));
  const to=[w.data[k],w.data[k+1]+w.data[k+5]/2,w.data[k+2]],delta=to.map((x,i)=>x-eye[i]),d=hypot(...delta),dir=delta.map(x=>x/d);
  const hit=L.skin.hit(b,eye,dir,d+.01);assert(hit);
  const q=G.ray(eye,dir,d+.01);
  if(!q||hit[0]<=q.t+.0001)clear++;
  const c=cos(p.yaw*rad),s=sin(p.yaw*rad),a=cos(p.pitch*rad),z=sin(p.pitch*rad);
  const Z=-s*dir[0]-c*dir[2],Y=a*dir[1]+z*Z,X=c*dir[0]-s*dir[2],D=a*Z-z*dir[1],t=tan(p.fov*rad/2);
  if(D>0&&abs(X)<D*t*16/9&&abs(Y)<D*t)visible++;
 }
 out.address={total:letters.length,clear,visible};console.log('Address',out.address);
 assert.equal(clear,13);assert.equal(visible,13);
 const ceiling={};let n=0;
 for(let i=0;i<=24;i++)for(let j=0;j<=26;j++){
  const [x,z]=f.at(4.08+i*.104,3.98+.107*j),q=G.ray([x,N+2.58,z],[0,1,0],.839);
  assert(q,'Hall ceiling hole');
  ceiling[q.b.mat]=(ceiling[q.b.mat]||0)+1;n++;
 }
 out.hall={ceiling,n};console.log('Hall',out.hall);
}
if(!existsSync(dir+'/pages/city.html'))save(id,out);
else assert.deepEqual(out,json(dir+'/'+id+'.json'));
