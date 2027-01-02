// T-074, identify the triangle under the problem pixels at both datums.
import {join} from 'node:path';
import {mkdirSync} from 'node:fs';
import {ready,save,json} from './school-court-base.mjs';
import {truth} from './truth.mjs';
import './passage-dom.mjs';
const out='/tmp/astra-b26/hall',mode=process.argv[2]||'before';
ready();mkdirSync(out,{recursive:true});
const old=mode==='source',base='/tmp/astra-b24/listen/market-hlaii4';
const folder=old?'/tmp/astra-b14/arcade':mode==='before'?base:json(out+'/paths.json').folder;
process.env.ROOT=folder+'/capital';
const {load}=await import('./load.mjs');
const L=await load('city',8),G=truth(L,[],true),{world:w}=L;
const {cos,sin,hypot,tan,PI}=Math;
const poses=json(base+'/b25-lenses.json').all;
const eyes=Object.fromEntries(['arcadeNear','arcade10','listenStreet'].map(name=>[name,poses[name]]));
function ray(t,u,v){
 const a=t.yaw*PI/180,p=t.pitch*PI/180,k=tan(t.fov*PI/360);
 const h=k*(1-2*v),w=k*(2*u-1)*16/9,b=cos(p)+sin(p)*h;
 const r=[cos(a)*w-sin(a)*b,cos(p)*h-sin(p),-sin(a)*w-cos(a)*b];
 const hit=G.ray([t.x,t.y-(old?.21:0),t.z],r.map(x=>x/hypot(...r)),165);
 if(!hit)return null;
 const {b:body,t:d,n,p:point}=hit;
 return {name:body.name,mat:body.mat,d,n,point,box:[body.x0,body.x1,body.y0,body.y1,body.z0,body.z1]};
}
const caps={},sky=[];
for(const [name,t] of Object.entries(eyes)){
 const m=new Map();
 for(let j=0;j<90;j++)for(let i=0;i<160;i++){
   const q=ray(t,(i+.5)/160,(j+.5)/90);if(!q)continue;
   const id=q.name+'-'+q.mat+'-'+q.box[0].toFixed(2);
   if(!m.has(id))m.set(id,{...q,nHits:0,top:0});
   const a=m.get(id);a.nHits++;if(j<26)a.top++;
 }
 caps[name]=[...m.values()].sort((a,b)=>b.top-a.top);
 console.log(name,caps[name].slice(0,5).map(q=>[q.name,q.mat,q.top,+q.d.toFixed(2)]));
}
for(let i=0;i<=20;i++){
 const x=.455+i*.0045;
 sky.push([x,...[.465,.505,.545,.575].map(v=>ray(eyes.arcade10,x,v))]);
}
const rows=[];
for(const d of w.draws){
 if(d.mover||d.mesh.startsWith('drone'))continue;
 for(let i=d.first;i<d.first+d.count;i++){
  const x=w.data[i*12],z=w.data[i*12+2],y=w.data[i*12+1];
  if(y<9||y>32)continue;
  if(x> -658&&x< -612&&z>5977&&z<6038||x> -647&&x< -632&&z>5906&&z<5914||d.mesh.startsWith('listen_'))
    rows.push({i,mesh:d.mesh,r:Array.from(w.data.slice(i*12,i*12+12))});
 }
}
save(join(out,mode+'.json'),{folder,caps,rows,sky});
