import {blocks} from './look.js';
import { MESH, VERT, INDEX, reserve, releasePool } from '../mesh-pool.js';
import { dress } from '../../capital/src/chunk/dress.js';
import { setLand, height } from '../land.js';
import { shell, ready, stand, levels } from '../../drone/src/skin.js';

export async function compile(report){
 // Headless Chrome can cancel a subrequest while the initial document
 // is still loading. Wait for that document to finish before streaming.
 if(document.readyState!=='complete')await new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
 const data=await fetch(new URL('world.bin.gz',location.href),{cache:'no-store'});
 if(!data.ok)throw Error('Map unavailable ('+data.status+')');
 report(15,'Reading the ground');
 const raw=await new Response(data.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 window.maia.source='served';
 return unpack(report,raw);
}
export async function unpack(report,raw){
 const bytes=new DataView(raw).getUint32(0,true);
 const plan=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,bytes)));
 let pos=(7+bytes)&~3;
 const floorTiles=new Map(),roadTiles=new Map(),draws=[],instances=[],objects=[];
 const cell=x=>Math.floor((x+7000)/400),key=(x,z)=>cell(x)*100+cell(-z);
 function surface(x,z){
  const tile=floorTiles.get(key(x,z));let best=-1e5;
  if(tile)for(const b of tile)levels(b,x,z,0,2000,h=>{if(h>best)best=h});
  return best>-1e4?best:293.6;
 }
 setLand(surface,plan.fortAccess);
 if(plan.format!==73)throw Error('Rebuild the region for this page');
 const groups=[];
 let done=0,vi=VERT.length,ii=INDEX.length;
 reserve(plan.stats.vertices,plan.stats.triangles);
 for(const [name,nv,ni,ranges] of plan.meshes){
  const coords=new Float32Array(raw,pos,nv*6);pos+=coords.byteLength;
  const indices=new Uint32Array(raw,pos,ni);pos+=indices.byteLength;
  const [kind]=name.split('_'),ground=kind==='ground',first=ii,base=vi/6;
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let j=0;j<coords.length;j+=6){
   const x=coords[j],y=coords[j+1],z=coords[j+2];
   x0=Math.min(x,x0);y0=Math.min(y,y0);z0=Math.min(z,z0);
   x1=Math.max(x,x1);y1=Math.max(y,y1);z1=Math.max(z,z1);
   for(let c=0;c<6;c++)VERT[vi++]=coords[j+c];
  }
  for(let j=0;j<indices.length;j++)INDEX[ii++]=base+indices[j];
  const mesh='maia_'+name,m=MESH[mesh]={first,count:ni};
  // Both representations stay resident. Reach builds collision from
  // the original cell, even while the skyline draws a distant proxy.
  if(kind==='distant')continue;
  const x=(x1+x0)/2,y=(y1+y0)/2,z=(z1+z0)/2,rx=x1-x+.02,ry=y1-y+.02,rz=z1-z+.02;
  const d={mesh,first:instances.length/12,count:1,x,y,z,rx,ry,rz,r:Math.hypot(rx,ry,rz),fixed:true};
  if(kind==='near')d.near=560; // fences and other small things are only drawn nearby
  if(kind==='city')groups.push({d,full:mesh,far:mesh.replace('maia_city_','maia_distant_'),reduced:false});
  draws.push(d);instances.push(0,0,0,0,1,1,1,1048592+(ground||kind==='rim'?4096:0),.35,.35,.35,.8);
  if(kind==='rim')continue;
  if(ground){
   const s=shell(VERT,INDEX,m.first,m.count);ready(s,160);
   const piece=stand(s,0,0,0,0,1,1,1);
   for(let i=cell(x0-.01);i<=cell(x1+.01);i++)for(let j=cell(-z1-.01);j<=cell(-z0+.01);j++){
    const bin=i*100+j;
    if(!floorTiles.has(bin))floorTiles.set(bin,[]);
    floorTiles.get(bin).push(piece);
   }
  }else {
   objects.push(d);
   // Index only the running faces. A roof or the underside of a bridge
   // must never be sampled as the track under a tyre.
   let start=m.first;
   for(const [source,triangles]of ranges){
    if(/^(motor|ramp)\d+$/.test(source)){
     const s=shell(VERT,INDEX,start,triangles*3);ready(s,100);
     const deck=stand(s,0,0,0,0,1,1,1);
     for(let i=cell(deck.x0-.01);i<=cell(deck.x1+.01);i++)for(let j=cell(-deck.z1-.01);j<=cell(-deck.z0+.01);j++){
      const bin=i*100+j;
      if(!roadTiles.has(bin))roadTiles.set(bin,[]);
      roadTiles.get(bin).push(deck);
     }
    }
    start+=triangles*3;
   }
  }
  if(++done%48===0){report(22+Math.floor(35*done/plan.meshes.length),'Building the blocks');await new Promise(r=>setTimeout(r,0))}
 }
 if(pos!==raw.byteLength||vi!==VERT.length||ii!==INDEX.length)throw Error('Incomplete map');
 const w=dress({blocks,draws,data:new Float32Array(instances),plan:{ground:{at:height}},axis:null,chunks:[],lights:new Float32Array(12),pillars:new Float32Array(12),shafts:0,staggerSun:true,stats:plan.stats,inventory:plan,maiaObjects:objects});
 w.copies=w.data.length/12;
 w.groups=groups;
 w.selectCells=([x,y,z])=>{
  for(const group of groups){
   const d=group.d,dx=Math.max(0,Math.abs(x-d.x)-d.rx),dz=Math.max(0,Math.abs(z-d.z)-d.rz),dy=Math.max(0,y-d.y-d.ry);
   const limit=group.reduced?2100:2290;
   const far=dx*dx+dy*dy+dz*dz>limit*limit;
   if(far!==group.reduced){d.mesh=far?group.far:group.full;group.reduced=far}
  }
 };
 w.materialRanges=plan.meshes.map(([name,nv,ni,sources])=>[MESH['maia_'+name].first,ni,sources.length]);
 function track(x,z,base,limit){
  const tile=roadTiles.get(key(x,z));let best=base;
  if(tile)for(const b of tile){
   if(x<b.x0||x>b.x1||z<b.z0||z>b.z1||b.y0>limit||b.y1<=best)continue;
   levels(b,x,z,best,limit,h=>{if(h>best&&h<=limit)best=h});
  }
  return best;
 }
 w.wheelDeck=(x,z,base,limit)=>{
  const best=track(x,z,base,limit);
  if(best>limit-1.8||!roadTiles.has(key(x,z)))return best;
  // At an exact tile edge the single ray can miss both float32 faces.
  // Bridge a seam only between opposite points on the same running deck.
  for(const [dx,dz]of [[.002,0],[0,.002]]){
   const a=track(x-dx,z-dz,base,limit),b=track(x+dx,z+dz,base,limit);
   if(a>best&&b>best&&Math.abs(a-b)<.002)return (a+b)/2;
  }
  return best;
 };
 // The entire page belongs to a single trip. Drop the CPU geometry now,
 // even if the browser keeps the detached document pending collection.
 w.release=()=>{
  groups.length=0;floorTiles.clear();roadTiles.clear();setLand(()=>0);
  releasePool();
  w.inventory=null;w.maiaObjects=null;w.draws.length=0;w.data=null;
 };
 return w;
}
