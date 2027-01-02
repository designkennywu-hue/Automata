// T-062 · City 8. Private study only. No target path comes from a CLI.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
export const repo=fileURLToPath(new URL('../../',import.meta.url));
export const out='/tmp/astra-b20/school',control='/tmp/astra-b18/linen/capital',
  rim='/tmp/astra-b17/junction/after-B9d8Bb/capital';
export const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),save=(p,o)=>writeFileSync(p,JSON.stringify(o)+'\n');
export function ready(){
 const pending=readdirSync(join(repo,'../Plan/collab')).find(k=>/^B\d+\.(ready|reviewing)$/.test(k));
 assert(!pending,'Hold for '+pending);
}
export const plan=json(join(repo,'research/school-plan.json')),A=plan.options[0],edge=plan.edge;
assert.equal(A.variant,'A');
export function frame([X,Z],a){
 const c=Math.cos(a),s=Math.sin(a);
 return {a,at:(u,v)=>[X+u*c+v*s,Z-u*s+v*c],local:(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]};
}
export const east=frame(A.frame.east,A.frame.eastAngle),fields=frame(edge.origin,edge.angle);
export const views={schoolair:{x:350,y:10,z:7500,dist:420,yaw:30,pitch:28,fov:50,mood:'day'}};
function eye(key,u,v,y,U,V,Y,fov){
 const [x,z]=east.at(u,v),[a,b]=east.at(U,V);
 views[key]={x,y,z,dist:0,yaw:Math.atan2(x-a,z-b)*180/Math.PI,pitch:Math.atan2(y-Y,Math.hypot(a-x,b-z))*180/Math.PI,fov,mood:'day'};
}
eye('schoolRoad',22,-34.5,11.87,-2,-21,13.8,72);
eye('schoolYard',28,-8,11.87,3,-20,13.5,69);
eye('courtStart',20,0,11.87,20,-24,11.87,70);
for(const k of ['schoolair','schoolRoad','schoolYard'])views[k+'Night']={...views[k],mood:'night'};
export const keys=Object.keys(views).filter(k=>k!=='courtStart');
export const daytime=keys.filter(k=>!k.endsWith('Night'));
export function extend(model){
 const rows=new Map(),parts=[];
 const raw=(mesh,r,part)=>{
   if(!rows.has(mesh))rows.set(mesh,[]);
   rows.get(mesh).push({r,part});
   if(part)parts.push(part);
 };
 const pigment=hex=>hex.match(/../g).map(v=>(parseInt(v,16)/255)**2);
 function box(label,u,U,v,V,y,Y,color,mat=0,seed=.4){
   assert(U>u&&V>v&&Y>y,label);
   const [x,z]=east.at((u+U)/2,(v+V)/2);
   raw('box',[x,y,z,east.a,U-u,Y-y,V-v,mat,...pigment(color),seed],{label,u,U,v,V,y,Y});
 }
 const fans=new Map();
 function face(mesh,col,pts,normal,mat=16){
   if(!fans.has(mesh))fans.set(mesh,{col,mat,packed:[]});
   const {packed}=fans.get(mesh);
   for(let i=2;i<pts.length;i++){
     let [a,b,c]=[pts[0],pts[i-1],pts[i]];
     const [x,y,z]=b.map((n,k)=>n-a[k]),[X,Y,Z]=c.map((n,k)=>n-a[k]),q=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],r=Math.hypot(...q);
     if(r<1e-8)continue;
     const flip=q.reduce((s,t,j)=>s+t*normal[j],0)<0,N=q.map(t=>t/r*(flip?-1:1));
     for(const p of flip?[a,c,b]:[a,b,c])packed.push(...p,...N);
   }
 }
 function finish(){
   function append(mesh,records,feed){
     const first=model.data.length/12,lo=[Infinity,Infinity,Infinity],hi=lo.map(t=>-t);
     feed((x,y,z)=>[x,y,z].forEach((p,i)=>{lo[i]=Math.min(lo[i],p);hi[i]=Math.max(hi[i],p)}));
     const [x,y,z]=lo.map((p,k)=>(p+hi[k])*.5);
     const r=.02+.5*Math.hypot(...hi.map((p,k)=>p-lo[k]));
     for(const {r:row,part} of records){
       if(part)part.i=model.data.length/12;
       model.data.push(...row);
     }
     model.draws.push({mesh,first,count:records.length,x,y,z,r});
   }
   for(const [name,list] of rows)
     append(name,list,fit=>{for(const {r:[x,y,z,,u,h,v]} of list){
       const r=.5*Math.hypot(u,v);fit(x-r,y,z-r);fit(x+r,y+h,z+r)
     }});
   for(const [mesh,{col,mat,packed:p}] of fans){
     assert(!model.shapes[mesh]);model.shapes[mesh]=p;
     append(mesh,[{r:[0,0,0,0,1,1,1,mat,...pigment(col),.56]}],fit=>{for(let k=0;k<p.length;k+=6)fit(p[k],p[k+1],p[k+2])});
   }
   assert(model.data.every(Number.isFinite));
   return parts;
 }
 return {raw,box,face,finish};
}
