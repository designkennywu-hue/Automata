// T-092. Which spotlight cones actually reach the B29 deck pixels?
// CPU geometry diagnosis. Confirm with independent 1080p captures.
import {hold,json,digest,save} from './idle-city-base.mjs';
import {paperAim} from './paper-dusk.mjs';
import {truth} from './truth.mjs';
import assert from 'node:assert/strict';
import './passage-dom.mjs';
const base=json('/tmp/astra-b29/paper/built.json');
hold();assert.equal(digest(base.pages+'/city.html'),base.hash);
process.env.ROOT=base.root;
const {load}=await import('./load.mjs'),L=await load('city',8),w=L.world;
const lights=Array.from({length:3},(_,i)=>Array.from(w.lights.slice((218+i)*12,(219+i)*12)));
assert.equal(w.paperStreet.source,218);assert.equal(w.lights.length,221*12);
const V=truth(L),[,x,y,z,,yaw,pitch,fov]=base.terms[2].split(',').map(Number);
const eye=[x,y,z],{sin,cos,PI,tan,hypot}=Math,a=yaw*PI/180,b=pitch*PI/180;
const f=[-sin(a)*cos(b),-sin(b),-cos(a)*cos(b)],u=[-sin(a)*sin(b),cos(b),-cos(a)*sin(b)],r=[cos(a),0,-sin(a)];
const unit=v=>v.map(n=>n/hypot(...v));
const dot=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0);
const ray=(i,j)=>unit(f.map((n,k)=>n+((i+.5-960)*r[k]+(539.5-j)*u[k])*tan(PI*fov/360)/540));
const hit=(l,p)=>{
 const v=p.map((x,i)=>x-l[i]),length=hypot(...v),axis=dot(unit(v),l.slice(8,11));
 return {length,axis,active:length<l[3]&&axis>l[11]};
};
const samples=[];
for(const [i,j] of [[202,22],[240,48],[257,74],[292,132],[311,97],[344,113],[395,175],[424,214],[524,822],[853,860],[1237,266],[1460,153]]){
 const q=V.ray(eye,ray(i,j),120);if(!q)continue;
 const {p,n}=q,cones=lights.map(l=>hit(l,p));
 samples.push({pixel:[i,j],p,n,mesh:q.b.name,material:q.b.mat,cones});
 console.log(i,j,q.b.name,q.b.mat,...p.map(x=>x.toFixed(1)),cones.map(t=>t.length.toFixed(1)+'/'+t.axis.toFixed(2)).join(' '));
}
const revised=lights.map(l=>{const row=l.slice();paperAim(row);return row});
const counts=[0,0,0],support=[0,0,0,0],trial=[0,0,0];
let maximum=-1;
const ground=samples.find(t=>t.pixel[0]===853);
assert(hit(revised[1],ground.p).active);

let pixels=0;
for(let j=0;j<240;j++)for(let i=150;i<450;i++){
 const q=V.ray(eye,ray(i,j),120);if(!q||q.b.name!=='deck')continue;
 revised.forEach((l,k)=>{
  const t=hit(l,q.p);if(t.active)trial[k]++;
  if(t.length<l[3])maximum=Math.max(t.axis,maximum);
 });
 const on=lights.map((l,k)=>{const active=hit(l,q.p).active;if(active)counts[k]++;return active});
 for(let k=0;k<4;k++)if(on.some((x,h)=>x&&h!==k))support[k]++;
 pixels++;
}
console.log({pixels,counts,support,trial,maximum});
assert(pixels>30000&&counts[1]>30000);
assert.deepEqual(support,[counts[1],0,counts[1],counts[1]]);
assert.equal(trial[1],0,'Revised beam still reaches the deck');
assert(ground.p[1]>10&&hit(revised[1],ground.p).axis>.92);

const rooms=w.interiors.filter(t=>Math.hypot(t.x-x,t.z-z)<95).map(t=>[t.title,t.x,t.y,t.z,t.lights.length/12]);
console.log('Near paper40',rooms.slice(0,16));
save('/tmp/astra-b30/lamps/rays.json',{page:base.hash,eye,lights,samples,pixels,counts,omittingEachThenNone:support,revised,trial,maximum,rooms});
