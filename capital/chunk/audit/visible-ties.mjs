// node chunk/audit/visible-ties.mjs city /tmp/qa tailor entrance3 size=320x180 range=48
// Same views and projection as geometry.mjs, including "all" for occupied lots.
// microns=50 selects the largest camera-space Z gap to flag. limit=100 exits
// nonzero above 100 affected pixels in any one view. Both depend on resolution.
// Only the first two DISTINCT static instances along each visible ray count.
// This identifies candidate exposed overlaps. It cannot measure GPU flicker,
// alpha/discard, animated materials or self-intersections inside one instance.
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {name,world,views,requested,width,height,near,far,dest,render} from './geometry.mjs';

const option=(key,fallback)=>Number(process.argv.slice(4).find(a=>a.startsWith(key+'='))?.slice(key.length+1)??fallback);
const microns=option('microns',50),limit=option('limit',Infinity),show=option('show',3);
const seed=option('seed',name==='town'||name==='suburb'?7:8);
if(!Number.isFinite(microns)||microns<0||!(limit===Infinity||Number.isSafeInteger(limit)&&limit>=0)||
    !Number.isSafeInteger(show)||show<0)throw Error('Expected microns, limit and show to be non-negative numbers, with integer pixel and pair counts');
const count=width*height,epsilon=microns*1e-6;
// Keep double precision before geometry.mjs quantizes depth for its PNG.
const front=new Float64Array(count),back=new Float64Array(count);
const first=new Int32Array(count),second=new Int32Array(count);
function sample(i,id,q){
  if(q<=back[i])return;
  if(id===first[i]){
    if(q>front[i])front[i]=q;
  }else if(q>front[i]){
    back[i]=front[i];second[i]=first[i];
    front[i]=q;first[i]=id;
  }else{
    back[i]=q;second[i]=id;
  }
}

const details=new Map(),round=v=>+v.toFixed(6);
function object(id){
  if(!details.has(id)){
    const mesh=world.draws.find(s=>s.first<=id&&id<s.first+s.count).mesh;
    const r=Array.from(world.data.slice(id*12,id*12+12),round);
    details.set(id,{id,mesh,position:r.slice(0,3),yaw:r[3],size:r.slice(4,7),flags:r[7],color:r.slice(8,11),seed:r[11]});
  }
  return details.get(id);
}
// Recover a real inspected point instead of the centre of a bounding box,
// which may be off the surface or hidden by a closer object.
function point(cam,x,y,z){
  const rad=Math.PI/180,a=cam.yaw*rad,p=cam.pitch*rad;
  const slope=2*Math.tan(.5*cam.fov*rad)/height;
  const u=(x+.5-width/2)*slope*z,v=(height/2-y-.5)*slope*z;
  const d=z-cam.dist,f=Math.sin(p)*v+Math.cos(p)*d;
  return [cam.x+Math.cos(a)*u-Math.sin(a)*f,cam.y+Math.cos(p)*v-Math.sin(p)*d,
    cam.z-Math.sin(a)*u-Math.cos(a)*f].map(round);
}
function inspect(token){
  const [key,...params]=token.split(',');
  const [x,y,z,dist,yaw,pitch,fov]=params.map(Number);
  const cam=params.length?{x,y,z,dist,yaw,pitch,fov}:views[key];
  if(!cam||![cam.x,cam.y,cam.z,cam.dist,cam.yaw,cam.pitch,cam.fov].every(Number.isFinite))
    throw Error('Unknown or invalid camera '+token);
  front.fill(0);back.fill(0);first.fill(-1);second.fill(-1);
  render(cam,sample);
  const groups=new Map();
  let pixels=0;
  for(let i=0;i<count;i++){
    if(second[i]<0)continue;
    const distance=1/front[i],delta=1/back[i]-distance;
    if(delta>epsilon)continue;
    pixels++;
    const a=Math.min(first[i],second[i]),b=Math.max(first[i],second[i]),id=a+':'+b;
    const x=i%width,y=Math.floor(i/width);
    if(!groups.has(id))groups.set(id,{pixels:0,box:[x,y,x,y],samplePixel:[x,y],
      sampleWorld:point(cam,x,y,distance),maxMicrons:0,objects:[object(a),object(b)]});
    const g=groups.get(id),B=g.box;
    g.pixels++;g.maxMicrons=Math.max(g.maxMicrons,round(delta*1e6));
    B[0]=Math.min(x,B[0]);B[1]=Math.min(y,B[1]);B[2]=Math.max(x,B[2]);B[3]=Math.max(y,B[3]);
  }
  const pairs=[...groups.values()].sort((a,b)=>b.pixels-a.pixels);
  console.log(name,key,pixels+'/'+count,'pixels within',microns,'µm,',pairs.length,'pairs');
  for(const g of pairs.slice(0,show))console.log('  ',g.pixels,'pixels',
    g.objects.map(o=>o.mesh+' #'+o.id).join(' and '),'near',g.sampleWorld.join(', '),'max',g.maxMicrons,'µm');
  if(pixels>limit)process.exitCode=1;
  return {key,cam,pixels,pairs};
}
const results=requested.map(inspect);
const file=join(dest,name+'-visible-ties.json');
writeFileSync(file,JSON.stringify({name,seed,width,height,near,far,microns,results},null,2)+'\n');
console.log('Report',file);
