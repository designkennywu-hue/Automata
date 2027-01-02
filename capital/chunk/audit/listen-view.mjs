// Find a low, open pavement view of the first shops, a clear route through
// both gates and multiple distances. Run on a disposable source assembly.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {json,ready,save} from './school-court-base.mjs';
import {truth} from './truth.mjs';
import {paths,streetLens} from './listen-stage.mjs';
import {segment} from './campus-west-mesh.mjs';
import {block} from './listen-doors.mjs';
import './passage-dom.mjs';
const {root,folder}=json(paths);
ready();process.env.ROOT=root;
const {load}=await import('./load.mjs'),L=await load('city',8),G=truth(L,[],true);
const {hypot,cos,sin,tan,PI,max,min,abs}=Math;
const lane=segment(...block.routes[0].p),directions=[];
const check=L.cameraCollision(L.W);
function screen(t){
 const o=[t.x,t.y,t.z],a=t.yaw*PI/180,p=t.pitch*PI/180,k=tan(t.fov*PI/360);
 const far=[],near=[],shop=new Set(),halves=[0,0];
 const look=(u,v)=>{
   const h=k*(1-2*v),w=k*(2*u-1)*16/9,b=cos(p)+sin(p)*h;
   const r=[cos(a)*w-sin(a)*b,cos(p)*h-sin(p),-sin(a)*w-cos(a)*b];
   return G.ray(o,r.map(t=>t/hypot(...r)),101);
 };
 const axis=look(.5,.5)?.t??101;
 if(axis<13)return;
 let signs=0,sky=0,cover=0,obstruct=0,pave=0;
 for(let i=0;i<45;i++)for(let j=0;j<25;j++){
   const u=(i+.5)/45,v=(j+.5)/25,q=look(u,v);
   if(!q){sky++;continue}
   const d=q.t,m=q.b.name;
   if(d<2.25)obstruct++;
   if(d>34)far.push(d);
   else if(d<8)near.push(d);
   if(m.startsWith('land')){pave++;continue;}
   if(!m.startsWith('listen_'))continue;
   cover++;shop.add(m);halves[i<22?0:1]++;
   if(/sign|lamp|glass/i.test(m))signs++;
 }
 if(Math.min(...halves)<24||cover<180||obstruct>100||sky>510)return;
 const rank=(cover*.3+min(...halves)*.5+min(95,far.length)*1.6+min(55,signs)*2.4+
   min(25,shop.size)*6+min(95,near.length)*.19-min(255,abs(pave-306))*.3-
   obstruct*2-abs(sky-132)*.25-abs(axis-62)*.5);
 return {t,axis,rank,cover,pave,signs,sky,obstruct,halves,far:far.length,near:near.length,types:shop.size};
}
for(const setback of [4.2,6.8,9.5,12.3])for(const width of [-5.2,-3.4,-1.55,0,2.15,4.2,6.1]){
 ready();
 const [x,z]=lane.at(-setback,width),o=[x,11.76,z],gap=G.near(o)[0],safe=check(o,o);
 if(gap<.7||hypot(...o.map((v,i)=>v-safe[i]))>.001||L.W.solid(x,z,10.39,12.34))continue;
 for(const [to,lead,rise,fov] of [[22,0,4.1,62],[31,.65,4.6,55],[45,0,3.77,51],[14,-.75,3.82,67]]){
   const aim=lane.at(to,lead),q=screen(streetLens(x,z,...aim,1.6,rise,fov).listenStreet);
   if(q)directions.push({...q,gap,setback,width,to,lead,rise,fov});
 }
}
directions.sort((a,b)=>b.rank-a.rank);
const select=[];
for(const v of directions)if(select.every(t=>hypot(t.t.x-v.t.x,t.t.z-v.t.z)>2.6)&&select.length<4)select.push(v);
assert(select.length>=2,'Need more than one clear perspective');
save(join(folder,'options.json'),{select,directions});
for(const {t,width,setback,to,cover,axis,rank} of select)
 console.log(width,setback,to,cover,axis.toFixed(1),rank.toFixed(1),[t.x,t.z,t.yaw,t.pitch,t.fov].map(v=>+v.toFixed(2)));
