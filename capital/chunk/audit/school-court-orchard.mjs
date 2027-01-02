// Clip each crop to the existing, triangulated ground before adding the
// 55 mm field bed. All positions use the measured B6 rail crossing frame.
import assert from 'node:assert/strict';
import {edge,fields} from './school-court-base.mjs';
const {min,max,hypot}=Math;
export function orchard(model,{raw,face},land){
 const soil=land.map(t=>t.map(([x,y,z])=>[...fields.local(x,z),y]));
 const cross=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x);
 const height=(u,v)=>{
   const p=[u,v];
   for(const [a,b,c] of soil){
     const d=cross(a,b,c),i=cross(p,b,c)/d,j=cross(a,p,c)/d,k=1-i-j;
     if(min(i,j,k)>-1e-7)return i*a[2]+j*b[2]+k*c[2];
   }
   throw Error('Off land '+[u,v]);
 };
 const point=(u,v,y)=>{const [x,z]=fields.at(u,v);return [x,y,z]};
 const clip=(p,a,b)=>{
   const q=[];
   for(const [i,s] of p.entries()){
     const t=p.at(i-1),x=cross(a,b,s),y=cross(a,b,t);
     if((x<0)!==(y<0))q.push(t.map((v,k)=>v+(s[k]-v)*y/(y-x)));
     if(x>=0)q.push(s);
   }
   return q;
 };
 const link=model.shapes.jb_gravel,weld=[];
 for(let i=0;i<link.length;i+=6){
   const [u,v]=fields.local(link[i],link[i+2]);
   if(Math.abs(v+105)<.002&&u>280.99&&u<287.01)weld.push([u,link[i+1]]);
 }
 assert.equal(new Set(weld.map(([u])=>Math.round(u))).size,2);
 weld.sort(([a],[b])=>a-b);
 const grade=u=>weld[0][1]+(u-281)/6*(weld.at(-1)[1]-weld[0][1]);
 const finish=(u,v,y)=>y+.055+max(0,(v+145)/40)*(grade(u)-y-.055);
 const val=(u,v,y)=>y+.055;
 const quad=(l,r,t,b)=>[[l,t],[r,t],[r,b],[l,b]];
 const areas={};
 function bed(label,color,p,f=val){
   let amount=0;
   for(const tri of soil){
     let q=tri;
     for(let i=0;i<p.length&&q.length;i++)q=clip(q,p.at(i-1),p[i]);
     if(q.length<3)continue;
     const pts=q.map(([u,v,y])=>point(u,v,f(u,v,y)));
     face('court'+label,color,pts,[0,1,0]);
     for(let i=2;i<q.length;i++)amount+=Math.abs(cross(q[0],q[i-1],q[i]))*.5;
   }
   assert(amount>0,label);
   areas[label]=(areas[label]||0)+amount;
 }
 function bank(a,b,n,f=val){
   const dir=[Math.cos(fields.a)*n[0]+Math.sin(fields.a)*n[1],0,-Math.sin(fields.a)*n[0]+Math.cos(fields.a)*n[1]];
   const len=hypot(a[0]-b[0],a[1]-b[1]),N=Math.ceil(len/1.4);
   let prev;
   for(let i=0;i<=N;i++){
     const [u,v]=a.map((x,k)=>x+(b[k]-x)*i/N),y=height(u,v);
     const q=[point(u,v,y-.007),point(u,v,f(u,v,y))];
     if(prev)face('courtBanks','947558',[...prev,q[1],q[0]],dir);
     prev=q;
   }
 }
 const trees=[];
 for(const [index,t] of edge.fields.slice(0,2).entries()){
   const {u,U,v,V}=t,n=Math.round((U-u)/9),width=(U-u)/n;
   for(let i=0;i<n;i++){
     const x=u+width*i;
     bed('Sward'+index,index?'96ab68':'95a75e',quad(x,x+width-2,v,V));
     bed('Cut'+index,index?'c4b877':'acb773',quad(x+width-2,x+width,v,V));
     for(let j=0,z=v+4;z<=V-3;z+=index?7:8,j++){
       const r=0.5+.5*Math.sin(i*766+j*123),b=(index?2.6:4.1)+.5*r,h=(index?3.1:6.3)+r*1.25;
       const X=x+3.6,Y=height(X,z)+.055,[wx,wz]=fields.at(X,z);
       raw('leaf',[wx,Y,wz,i+j*2,b,h,b,8388639,...(index?[.22,.42,.13]:[.20,.34,.13]),.14+.75*r]);
       trees.push({u:X,v:z,b,h,y:Y});
     }
   }
   const sides=quad(u,U,v,V);
   for(const i of [0,1,2,3]){
     const a=sides[i],b=sides[(i+1)%4],normal=[[0,-1],[1,0],[0,1],[-1,0]][i];
     if(i===(index?3:1)){
       bank([a[0],v],[a[0],-255],normal);bank([a[0],-251],[a[0],V],normal);
     }else bank(a,b,normal);
   }
 }
 const [lane,l,r]=edge.fields.slice(2);
 for(const t of [l,r]){
   bed('Lane','c4b294',quad(t.u,t.U,t.v,t.V));
   for(const z of [t.v,t.V])bank([t.u,z],[t.U,z],[0,z===t.v?-1:1]);
 }
 const breaks=[lane.v,-255,-251,-145,...Array.from({length:10},(_,k)=>-141+k*4)];
 for(let i=1;i<breaks.length;i++){
   const v=breaks[i-1],V=breaks[i];
   bed('Lane','c4b294',quad(281,287,v,V),finish);
   if(v!==-255)for(const x of [281,287])bank([x,v],[x,V],[x===281?-1:1,0],finish);
 }
 bank([281,-337],[287,-337],[0,-1]);
 // The nursery entrance joins the old plinth at both measured corners.
 const fill=model.shapes.jb_fill,keep=[];
 for(let i=0;i<fill.length;i+=18){
   if([i,i+6,i+12].every(j=>{
     const [u,v]=fields.local(fill[j],fill[j+2]);return u>280.99&&u<287.01&&Math.abs(v+105)<.002;
   }))continue;
   keep.push(...fill.slice(i,i+18));
 }
 assert.equal((fill.length-keep.length)/18,2);
 model.shapes.jb_fill=keep;
 // Hay is a reservation in the B19 drawing. Its western edge follows
 // the sampled railway with an 18 m offset. Leave 4 m to the willow.
 const axis=planRail();
 const margin=z=>{
   const i=axis.findIndex(t=>t[1]>=z);assert(i>0);
   const [x,v]=axis[i-1],[X,V]=axis[i];
   return x+(X-x)*(z-v)/(V-v)+18;
 };
 const line=(z,j)=>margin(z)+(188-margin(z))*j/8;
 for(let v=-335;v< -225;v+=5){
   for(let i=0;i<8;i++){
     const q=[[line(v,i),v],[line(v,i+1),v],[line(v+5,i+1),v+5],[line(v+5,i),v+5]];
     bed('Hay'+(i%2),i%2?'d2b06a':'b9a059',q);
   }
   bank([line(v,0),v],[line(v+5,0),v+5],[-1,.25]);
 }
 bank([188,-335],[188,-225],[1,0]);
 for(const z of [-335,-225])bank([margin(z),z],[188,z],[0,z===-335?-1:1]);
 assert(Math.abs(areas.Lane-1452)<.002&&Math.abs(areas.Sward0+areas.Cut0-9512)<.002&&Math.abs(areas.Sward1+areas.Cut1-5720)<.002);
 return {areas,trees,join:weld,oldCaps:2};
}
import {plan} from './school-court-base.mjs';
function planRail(){return plan.rail.map(t=>fields.local(...t)).sort((a,b)=>a[1]-b[1])}
