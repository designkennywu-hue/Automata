// Exact lower envelope of the B17 pavement touching each new footing.
// All B17 top meshes are in world space. Clip in the shop frame so that
// even an internal change of slope falls among the measured vertices.
import assert from 'node:assert/strict';
export function pavement(model,local){
 const triangles=[];
 for(const name of ['jb_walk','jb_stone','jb_walkway','jb_verge','jb_gravel','jb_ramp']){
   const d=model.draws.find(t=>t.mesh===name),m=model.shapes[name];
   const transform=model.data.slice(12*d.first,12*d.first+7);
   assert.deepEqual(transform,[0,0,0,0,1,1,1]);
   for(let i=0;i<m.length;i+=18){
     if(m[i+4]<.3)continue;
     const p=[i,i+6,i+12].map(j=>[...local([m[j],m[j+2]]),m[j+1]-10]);
     const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
     const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...zs),t=Math.max(...zs);
     if(l<70&&r>=18&&b<36&&t>=-36)triangles.push({p,l,r,b,t});
   }
 }
 const clip=(points,i,sign,end)=>{
   const q=[];
   for(const [k,a] of points.entries()){
     const b=points.at(k-1);
     const inside=sign*(a[i]-end)>=0;
     if(inside!==(sign*(b[i]-end)>=0)){
       const f=(end-b[i])/(a[i]-b[i]);
       q.push(b.map((v,j)=>v+f*(a[j]-v)));
     }
     if(inside)q.push(a);
   }
   return q;
 };
 return (u,U,v,V)=>{
   let low=Infinity,high=-Infinity,area=0;
   for(const row of triangles){
     if(row.r<=u||row.l>=U||row.t<=v||row.b>=V)continue;
     let points=row.p;
     for(const [i,a,b] of [[0,u,U],[1,v,V]]){
       points=clip(points,i,1,a);points=clip(points,i,-1,b);
     }
     if(points.length<3)continue;
     let weight=0;
     for(const [i,a] of points.entries()){
       const b=points.at(i-1);weight+=(a[0]-u)*(b[1]-v)-(a[1]-v)*(b[0]-u);
     }
     if(Math.abs(weight)<1e-11)continue;
     area+=Math.abs(weight)/2;
     for(const a of points){low=Math.min(low,a[2]);high=Math.max(high,a[2])}
   }
   return {low,high,fraction:area/((U-u)*(V-v))};
 };
}
