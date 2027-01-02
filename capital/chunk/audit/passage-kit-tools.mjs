// T-059. Fit shop and garden components to the measured T-052 bays.
// Every piece is parameterized by its bounding planes in metres. A small
// number of consecutive ranges keeps each destination independently culled.
import assert from 'node:assert/strict';
import {frame} from './passage-model.mjs';
const palette={
 ink:[8196,.032,.055,.048],steel:[8196,.238,.255,.241],brass:[8196,.60,.335,.108],
 rice:[8393,.78,.682,.484],jade:[8201,.025,.217,.165],tile:[8393,.53,.483,.392],
 vermilion:[8201,.704,.093,.044],oxide:[8393,.252,.084,.038],red:[8201,.325,.043,.023],
 coal:[8192,.025,.026,.018],pine:[8192,.387,.184,.071],lemon:[8201,.982,.527,.069],
 paper:[8192,.972,.867,.659],chalk:[8192,.501,.587,.477],blue:[8201,.024,.106,.131],
 wet:[8393,.139,.115,.081],soil:[8192,.122,.064,.034],tape:[8201,.913,.646,.281]
};
const min=Math.min,max=Math.max;
export function workshop(e,g,host){
 const [x,,z,a,b]=host,A=a-Math.PI/2,c=Math.cos(A),s=Math.sin(A);
 const parcel={A,at:(u,v)=>[x+c*u-s*(v+b/2),z-s*u-c*(v+b/2)],
   local:(X,Z)=>[c*(X-x)-s*(Z-z),-s*(X-x)-c*(Z-z)-b/2]};
 const groups=[],pieces=[],existing=[],issues=[],insets=[];
 const origin=e.expected.copies,old=g.names.length;
 const frames={1674:frame(1674),1677:frame(1677),1736:parcel};
 const base=id=>id===1736?10.19:10;
 const read=i=>{
   const {id,tag}=g.names[i];
   const [X,Y,Z,ang,w,h,d]=e.append.slice(i*12,i*12+7);
   const f=frames[id],[u,v]=f.local(X,Z),y=Y-base(id);
   return {id,tag,i,l:u-w/2,r:u+w/2,p:v-d/2,q:v+d/2,y,t:y+h,u,v,ang};
 };
 for(const d of e.newDraws)if(d.mesh==='box')for(let j=0;j<d.count;j++){
   const i=d.first-origin+j,part=read(i);
   if(Math.abs(part.ang-frames[part.id].A)<.0001)existing[i]=part;
 }
 function group(id,name,draw){
   const f=frames[id],first=pieces.length;
   const box=(tag,l,r,p,q,y,t,col)=>{
     assert(l<r&&p<q&&y<t&&palette[col],name+' '+tag+' '+[l,r,p,q,y,t,col]);
     const u=(l+r)*.5,v=(p+q)*.5,[X,Z]=f.at(u,v),i=g.names.length;
     const seed=.16+.67*((i*173+id)%101)/101;
     e.append.push(X,base(id)+y,Z,f.A,r-l,t-y,q-p,...palette[col],seed);
     g.names.push({id,tag:name+' '+tag,u,v,k:origin+i,from:null});
     pieces.push({...read(i),col});
   };
   const inset=(i,dl,dp)=>{
     const b=existing[i];assert(b.id===id&&/light|lamp|diffuser/.test(b.tag));
     e.append[12*i+4]-=2*dl;e.append[12*i+6]-=2*dp;
     existing[i]=read(i);insets.push({i,dl,dp});
     return b;
   };
   draw({box,inset,f,read});
   const chunk=pieces.slice(first);assert(chunk.length);
   const mid=(a,b)=>(min(...chunk.map(o=>o[a]))+max(...chunk.map(o=>o[b])))*.5;
   const u=mid('l','r'),v=mid('p','q'),y=mid('y','t'),[X,Z]=f.at(u,v);
   const extent=(a,b,c)=>max(Math.abs(a-c),Math.abs(b-c));
   const r=max(...chunk.map(d=>Math.hypot(extent(d.l,d.r,u),extent(d.p,d.q,v),extent(d.y,d.t,y))))+.065;
   const range={mesh:'box',first:origin+old+first,count:chunk.length,x:X,y:y+base(id),z:Z,r};
   e.newDraws.push(range);groups.push({name,...range});
 }
 function report(){
   for(const a of pieces)for(const b of existing.concat(pieces)){
     if(!b||a.i<=b.i||a.id!==b.id)continue;
     const cross=(k,m)=>min(a[m],b[m])-max(a[k],b[k]);
     const depth=min(cross('l','r'),cross('p','q'),cross('y','t'));
     if(depth>.0003)issues.push([a.i,a.tag,b.i,b.tag,depth]);
   }
   for(const a of pieces)if(a.id!==1736){
     const {lo,hi}=frames[a.id];
     assert(a.q<=0||a.p>=13||a.y>=3.62999||a.r<lo+.045||a.l>hi-.045,a.tag+' projects into walk');
   }
   assert.equal(e.append.length,12*g.names.length);
   if(issues.length)console.error(issues.slice(0,16));
   assert.equal(issues.length,0,'kit penetrations');
   // Require a positive-area face path to the existing structure, never
   // support a piece by touching a corner. The old fitted parts are fixed.
   const next=new Set(pieces),roots=existing.filter(Boolean);
   for(let n=0;n<roots.length;n++){
     const a=roots[n];
     for(const b of next){
       if(a.id!==b.id)continue;
       const fit=(lo,hi)=>min(a[hi],b[hi])-max(a[lo],b[lo]);
       const gaps=[fit('l','r'),fit('p','q'),fit('y','t')].sort((x,y)=>x-y);
       if(gaps[0]>=-.0003&&gaps[1]>.0004){
         b.parent=a.i;next.delete(b);roots.push(b);
       }
     }
   }
   if(next.size)console.error('Detached',Array.from(next,p=>[p.i,p.tag]).slice(0,15));
   assert.equal(next.size,0,'detached kit parts');
   return {groups,insets,added:pieces.length,issues,pieces};
 }
 return {group,report};
}
