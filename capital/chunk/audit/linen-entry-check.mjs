import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
const dir='/tmp/astra-b22/linen-rooms',parent='/tmp/astra-b21/linen';
const json=f=>JSON.parse(readFileSync(f,'utf8'));
const {abs,sin,cos,atan2,PI,tan,hypot,min,max}=Math,rad=PI/180,round=v=>+v.toFixed(5);
const hold=()=>assert(!readdirSync(new URL('../../../Plan/collab/',import.meta.url)).some(s=>/^B\d+\.(ready|reviewing)$/.test(s)),'Pause during review');
hold();process.env.ROOT=dir+'/capital';process.env.LINEN_TEST='bench+rail+sign';
const {load}=await import('./load.mjs'),L=await load('city',8);
const views=L.world.shotsExtra; hold();
const hash=d=>createHash('sha256').update(d).digest('hex');
assert.equal(hash(L.world.data),json(dir+'/preflight.json').scene);
const page=hash(readFileSync(dir+'/pages/city.html'));
assert.equal(page,'775be06eb88a0c72ab70d58548c37d4841cfb7d12d477ae8c20597d4532ff00b');
function proof(name,result){
 const path=dir+'/'+name+'.json',data=JSON.parse(JSON.stringify({...result,page}));
 if(existsSync(path))assert.deepEqual(data,json(path));
 else writeFileSync(path,JSON.stringify(data,null,2)+'\n');
}
const asKey=(x,y,z)=>[x,y,z].map(round).join(':');
function lighting(L){
 const w=L.world,n=w.linenNight,dusk=w.threadLane.street.dusk,buffer=w.lights.slice();
 assert.equal(dusk.count,n.oldLampCount+n.lamps.length+w.linenRooms.lamps.length);
 assert(dusk.base+48*dusk.count<=buffer.byteLength);
 const frame=(sky,eye)=>{
  const writes=[];
  w.air({sky});
  w.lamps(eye,(offset,data)=>{
   assert(offset%4===0&&offset>=0&&offset+data.byteLength<=buffer.byteLength,'lamp write out of range');
   buffer.set(data,offset/4);writes.push([offset,data.length]);
  });
  const level=Math.max(0,Math.min(1,(1.75-sky)/1.2)),expected=w.threadLane.street.practicals;
  let energy=0;
  for(let i=0;i<expected.length;i++){
   const rgb=i%12>=4&&i%12<=6;
   const a=buffer[dusk.base/4+i],b=Math.fround(expected[i]*(rgb?level:1));
   assert(a===b,'Dusk row '+i+' has '+a+' expected '+b);
   if(rgb&&i>=n.oldLampCount*12)energy+=a;
  }
  return {sky,writes,power:round(energy)};
 };
 const ln=views['lnSeat-day'],tl=views['tlStand-day'];
 const sample=(sky,p)=>frame(sky,[p.x,p.y,p.z]);
 return [sample(1.9,ln),sample(.4,ln),sample(.4,tl),sample(1.9,ln),sample(.55,ln)];
}
function routeProof(L){
 const {W,world:w}=L,n=w.linenNight,answers=[];
 for(const path of n.routes){
  const {label,points}=path;
  let low=Infinity,high=-Infinity,samples=0;
  const hits=[];
  for(let j=1;j<points.length;j++){
   const a=points[j-1],b=points[j],dx=b[0]-a[0],dz=b[2]-a[2];
   const m=Math.ceil(hypot(dx,dz)/.05);
   for(let i=0;i<=m;i++){
    const f=m?i/m:0;
    for(let k=0;k<=12;k++){
     const u=k?.32*cos(k*PI/6):0,v=k?.32*sin(k*PI/6):0;
     const x=a[0]+f*dx+u,y=a[1]+(b[1]-a[1])*f,z=a[2]+f*dz+v;
     const floor=W.floor(x,z,y,.11);
     if((abs(y-floor)>.015||W.solid(x,z,y+.035,y+1.86))&&hits.length<4)hits.push({j,f,k,x,y,z,floor});
     low=min(low,floor);high=max(high,floor);samples++;
    }
   }
  }
  console.log(label,'route',samples,low,high,hits);assert.equal(hits.length,0);
  answers.push({label,samples,low,high,points});
 }
 return answers;
}
function staticShots(L){
 const {world:w}=L,n=w.linenNight,move=L.cameraCollision(L.W),stats={};

 for(const k of [...Object.keys(views).filter(k=>/^(lnSeat|lnStand|tlSeat|tlStand)-/.test(k)),...w.linenRooms.shots,...n.shots]){
  const v=w.shotsExtra[k],eye=[v.x,v.y,v.z],delta=hypot(...move(eye,eye).map((t,i)=>t-eye[i]));
  stats[k]={eye,shift:round(delta)};
  if(delta>.001)console.log('Correction',k,delta);
  assert(delta<.001,k+' camera drift');
 }
 return stats;
}
function witness(L){
 const geo=truth(L,[6,8,10,15],true),w=L.world,D=w.data,n=w.linenNight;
 const map=new Map(),shots={};
 // The far clip stops before the rest of the city. Catalogue every new
 // instance and all affected originals by world pivot and material.
 for(const {mesh,first,count} of w.draws)for(let i=first;i<first+count;i++){
  const k=i*12;
  if(abs(D[k]-280)>160||abs(D[k+2]-6890)>160)continue;
  map.set(mesh+':'+asKey(D[k],D[k+1],D[k+2])+':'+D[k+7],i);
 }
 for(const name of ['lnSeat-day','lnStand-day']){
  hold();
  const p=views[name],o=[p.x,p.y,p.z],a=p.yaw*rad,b=p.pitch*rad,f=tan(p.fov*rad/2),found={},ids=new Map();
  let open=0,sky=0,skyline=0,horizon=0;
  function sample(u,v,level){
   const g=cos(b)+sin(b)*v,ray=[-sin(a)*g+cos(a)*u,cos(b)*v-sin(b),-cos(a)*g-sin(a)*u];
   const d=ray.map(t=>t/hypot(...ray)),q=geo.ray(o,d,145);
   if(level){if(!q||q.t>3.5)horizon++;return;}
   if(!q){sky++;open++;return;}
   if(q.t<3.5)return;
   open++;
   const hit=q.b,id=map.get(hit.name+':'+asKey(hit.px,hit.py,hit.pz)+':'+hit.mat);
   const label=id>=w.linenRooms.start+w.linenRooms.added.length/12&&id<w.linenRooms.start+w.linenRooms.added.length/12+w.linenRooms.faces.length?'letter':n.tags[id];
   if(!label)return;
   ids.set(id,(ids.get(id)??0)+1);found[label]=(found[label]??0)+1;
   if(d[1]>0)skyline++;
  }
  for(let j=0;j<90;j++)for(let i=0;i<160;i++)sample((2*i-159)*f/90,(89-2*j)*f/90,false);
  for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++){
   const slope=tan(j*rad)/cos(i*rad),sy=(sin(b)+slope*cos(b))/(cos(b)-slope*sin(b));
   sample(tan(i*rad)*(cos(b)+sin(b)*sy),sy,true);
  }
  console.log(name,{open,sky,horizon,found,skyline});
  assert(open>=(name.includes('Seat')?8776:9698));
  assert(horizon>=494);
  shots[name]={open,sky,horizon,found,skyline,visible:ids.size};
 }
 return shots;
}

const light=lighting(L),eyes=staticShots(L),staff=routeProof(L),counts=witness(L);
console.log(light.map(x=>x.power));
const old=json(parent+'/qa-bench+rail+sign.json').shots;
for(const k of Object.keys(counts))for(const key of ['open','sky','horizon'])assert.equal(counts[k][key],old[k][key],k+' '+key);

for(const k of Object.keys(counts))assert.equal(counts[k].found.letter,old[k].found.letter,k+' letter hits');
const w=L.world,r=w.linenRooms,n=w.linenNight,d=w.data;
const frame=d[12*w.linenTrial.found.frame+1];
assert.equal(r.windows.length,7);
for(const {id} of r.windows){
 assert.equal(d[id*12+1],frame);
 assert(abs(d[id*12+1]-r.changed[id][1]-1.394)<.001);
}
assert.equal(r.faces.length,71);
assert.equal(r.lamps.length,13);
assert.equal(r.finish.length,4);
for(const i of r.finish)assert.equal(d[i*12+7],8397);
const shed=n.site.shed,c=cos(shed.A),s=sin(shed.A);
function wall(v,Y){
 const u=shed.r-.14,x=shed.x+c*u+s*v,y=shed.y+Y,z=shed.z-s*u+c*v;
 function value([a,b,d,R,red,G,B,soft,i,j,k,cut]){
  const r=hypot(a-x,b-y,d-z);
  if(r>=R)return 0;
  const normal=(-c*(a-x)+s*(d-z))/r;
  const cone=(i*(x-a)+j*(y-b)+k*(z-d))/r;
  const t=max(0,min(1,(cone-cut)/(min(cut+.35,1)-cut)));
  return red*max(0,normal)*t*t*(3-2*t)*(1-r*r/(R*R))**2/(r*r+soft);
 }
 const beams=r.lamps.filter(t=>t.label==='mending wall');
 const originals=n.lamps.filter(l=>l.label==='bench');
 assert.equal(originals.length,3);
 const before=originals.reduce((a,t)=>a+value([...t.pos,t.r,...t.col.map(u=>u*t.k),.53,0,-1,0,-.46]),0);
 const after=before+beams.reduce((a,t)=>a+value(t.data),0);
 return {v,Y,before,after};
}
const washers=[1.897,3.60,6.04].flatMap(v=>[1.2,1.94].map(y=>wall(v,y)));
assert(washers.every(v=>v.before===0&&v.after>.2));
console.log(washers,r.rows.length,r.start,r.changed&&Object.keys(r.changed).length);
proof('outside',{counts,light,eyes,staff,washers,windows:r.windows,fixtures:r.rows.length});
