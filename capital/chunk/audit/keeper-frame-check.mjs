// T-083 · occupied launch volume, static geometry only. No changes to flight or collision.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {guarded} from './ward-ledger-stage.mjs';
import {hold,read,json,save} from './idle-city-base.mjs';
import {truth} from './truth.mjs';
import {dir,base,delta} from './keeper-frame.mjs';
const {max,min,abs,hypot,ceil}=Math,plan=json(join(dir,'paths.json'));
const {parts,folder}=plan;
const row=([x,X,z,Z,y,Y])=>({x,X,z,Z,y,Y});
const spans=(a,b)=>['x','z','y'].map(k=>min(a[k.toUpperCase()],b[k.toUpperCase()])-max(a[k],b[k]));
const overlap=(a,b)=>min(...spans(a,b))>1e-7;
const touch=(a,b)=>{const d=spans(a,b);return min(...d)>-1e-7&&d.filter(s=>s>1e-7).length>=2};
const distance=([x,y,z],b)=>hypot(max(b.x-x,0,x-b.X),max(b.z-z,0,z-b.Z),max(b.y-y,0,y-b.Y));
const n=v=>+v.toFixed(6);
async function palm(){
 const {buildPalm}=await import(join(folder,'drone/src/palm-model.js'));
 const {PALM}=await import(join(folder,'drone/src/palm.js'));
 const {root,rotors,gimbal}=buildPalm(),pivots=new Set([gimbal,...rotors.map(r=>r.spin)]);
 root.updateMatrixWorld(true);
 let vertices=0,staticSphere=0,swept=0,foot=0;
 const point=root.position.clone(),pivot=root.position.clone();
 root.traverse(o=>{
   if(!o.isMesh)return;
   let p=o;while(p&&!pivots.has(p))p=p.parent;
   if(p)p.getWorldPosition(pivot);
   const a=o.geometry.attributes.position;
   for(let i=0;i<a.count;i++){
     point.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);
     staticSphere=max(staticSphere,point.length());foot=max(foot,-point.y);
     swept=max(swept,p?pivot.length()+point.distanceTo(pivot):point.length());
     vertices++;
   }
 });
 assert(vertices>1000&&rotors.length===4&&swept<.22&&PALM.radius===.17);
 assert(!read(join(folder,'capital/src/fleet.js')).includes('createPalm'));
 return {vertices,staticSphere:n(staticSphere),swept:n(swept),foot:n(foot),collision:PALM.radius,nativeClear:PALM.clear};
}
async function check(){
 hold();process.env.ROOT=join(folder,'capital');process.env.TMPDIR=dir;
 const flyer=await palm();console.log('Palm',flyer);
 const {load}=await import('./load.mjs'),L=await load('wall',8),{world:w,W}=L;
 const old=json(join(base,delta)),count=Object.values(old.groups).reduce((k,g)=>k+g.boxes.length+g.meshes.length,0);
 const start=w.exchange.first+count;
 const prior=Object.values(old.groups).flatMap(g=>g.boxes.map(b=>row([b.x-154,b.X-154,b.v+1049.6,b.V+1049.6,b.y-.85,b.h-.85])));
 const linked=new Set();
 for(const [i,p] of parts.entries()){
   const j=(start+i)*12,d=w.data;
   assert(abs(d[j]-154-(p.x+p.X)/2)<.0005&&abs(d[j+1]-10.85-p.y)<.0005&&abs(d[j+2]-5310.4-(p.z+p.Z)/2)<.0005);
   assert(abs(d[j+4]-p.X+p.x)<.0001&&abs(d[j+5]-p.Y+p.y)<.0001&&abs(d[j+6]-p.Z+p.z)<.0001);
   for(const q of [...prior,...parts.slice(0,i)])assert(!overlap(p,q),p.name+' / '+(q.name??'existing'));
   if(prior.some(q=>touch(p,q)))linked.add(p);
 }
 for(let i=0;i<parts.length;i++)for(const p of parts)if(parts.some(q=>linked.has(q)&&touch(p,q)))linked.add(p);
 assert.equal(linked.size,parts.length);
 const find=name=>parts.find(p=>p.name===name);
 const gap=[find('port south stile').z-find('port north stile').Z,find('port top').y-find('port base').Y].map(n);
 assert.deepEqual(gap,[.93,.88]);assert.match(read(join(folder,'capital/src/hull.js')),/const R = \.85,/);
 const positives={contacts:linked.size,priorBoxes:prior.length,first:start,port:gap,scoutDeficit:n(1.7-gap[0]),flyer};
 const scene=truth(L,[],true),at=([x,y,z])=>[x+154,y+10.85,z+5310.4];
 const route=[[.61,1.05,5.30],[.61,1.85,5.30],[.61,1.85,5.425],[-2,1.85,5.425]];
 // Feet on the desk. Keep roll and pitch level while close to the surface,
 // withdraw both hands before lift. The 0.22 m horizontal cylinder covers
 // every yaw, including the guards. Use a full sphere above 1.05 m.
 const radius=.22,lift=[.61,.74+flyer.foot,5.30];
 const cylinder=row([.61-radius,.61+radius,5.30-radius,5.30+radius,.74,1.05+radius]);
 const knees=row([.28,.92,5.09,5.90,0,.64]);
 const standing=row([.20,.82,5.70,6.23,0,1.85]),seated=row([.20,.82,5.70,6.23,0,1.38]);
 const body={seated:[seated,knees],standing:[standing]};
 const floor=W.floor(154.61,5315.70,11.59,.08);assert(abs(floor-11.59)<.002);
 for(const obstacle of [...prior,...parts,...body.seated,...body.standing])assert(!overlap(cylinder,obstacle));
 const future=[row([.12,.24,0,2.54,0,4.55]),row([.03,.15,6.23,7.50,0,4.55]),
   row([.03,.15,2.66,6.11,0,.65]),row([.12,.24,2.66,6.11,3.59,4.55]),
   row([1.95,3.52,5.03,7.36,0,2.38]),row([0,5,0,7.5,2.22,2.38])];
 // Opaque surrogate everywhere on the window except the launch port.
 for(const [z,Z,y,Y] of [[2.66,5.15,.75,3.49],[6.08,6.11,.75,3.49],[5.15,6.08,.75,1.40],[5.15,6.08,2.28,3.49]])
   future.push(row([.12,.24,z,Z,y,Y]));
 for(const b of future)assert(!overlap(cylinder,b));
 const stats={samples:0,step:0,actual:Infinity,occupied:{seated:Infinity,standing:Infinity},future:Infinity};
 for(const path of [route,route.slice().reverse()])for(let i=1;i<path.length;i++){
   const p=path[i-1],d=path[i].map((v,k)=>v-p[k]),l=hypot(...d),m=ceil(l/.01);
   stats.step=max(stats.step,l/m);
   for(let j=0;j<=m;j++){
     const pos=p.map((v,k)=>v+d[k]*j/m),a=at(pos);
     const [clear]=scene.near(a);stats.actual=min(stats.actual,clear-radius);
     for(const b of future)stats.future=min(stats.future,distance(pos,b)-radius);
     for(const [key,boxes] of Object.entries(body))for(const b of boxes)
       stats.occupied[key]=min(stats.occupied[key],distance(pos,b)-radius);
     stats.samples++;
   }
 }
 const drift=.035;
 stats.lowerBound=n(min(stats.actual,stats.future,...Object.values(stats.occupied))-stats.step/2-drift);
 assert(stats.lowerBound>.013);
 const result={...positives,lift,route,radius,drift,body,stats};
 console.log(JSON.stringify(result));save(join(dir,'clearance.json'),result);
}
if(process.argv.includes('--worker'))await check();
else await guarded([fileURLToPath(import.meta.url),'--worker']);
