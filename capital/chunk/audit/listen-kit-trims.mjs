// B14 grouped solids. A block is six consecutive quads identified by its
// underside. Never cut a floating facet out of an adjacent shop.
import {mix,area,ext,dot,sub} from './campus-west-mesh.mjs';
import assert from 'node:assert/strict';
const {hypot,abs}=Math,near=(a,b)=>abs(a-b)<.00001;
function remap(faces,o,change){
 if(!change)return faces;
 return faces.map(f=>{
   const P=f.P.map(v=>change(...v.map((x,i)=>x+o[i])).map((x,i)=>x-o[i]));
   const d=p=>p.map((x,i)=>x-P[0][i]),a=d(P[1]),b=d(P[2]);
   const c=a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]);
   const l=hypot(...c),n=c.map(x=>x/l);
   assert(l>1e-7&&n.every(Number.isFinite));
   return {P,N:Array(4).fill(n)};
 });
}
export function remount({m,site,aisle,lift,high}){
 const rails=[],lamps=[],stats={clusters:{},adjustments:{},outboard:[],lampChanges:[]};
 const O=aisle.at(0),gate=aisle.d-5.78,end=aisle.d+5.56;
 const stock=site.buildings[1].p;
 const [a,b]=[mix(stock[1],stock[0],.46),mix(stock[2],stock[3],.46)];
 const slope=(b[0]-a[0])/(b[1]-a[1]);
 // Compress the rice-cake case along its back line. Leave the jamb,
 // shelf heights and viewing face on the original wall. Keep the case
 // attached at the back and the local light above the moving fixture.
 const rice=(x,y,z)=>{
   const Z=5951.88+(z-5952.91)*.62;
   return [x+slope*(Z-z),y,Z];
 };
 const raise=t=>(x,y,z)=>[x,y+t,z];
 const relocate=(s,d,t)=>(x,y,z)=>[x+s*aisle.u[0]+d*aisle.v[0],y+t,z+s*aisle.u[1]+d*aisle.v[1]];
 const shifted=(q,s,d,t)=>relocate(s,d,t)(...q);
 for(let i=5122;i<=5133;i++){
   const label=m.draws[i].mesh,raw=m.rails[label],r=m.data.slice(12*i,12*i+12);
   assert(raw&&label.startsWith('10Arcade')&&raw.length%6===0);
   assert.deepEqual(r.slice(3,7),[0,1,1,1]);
   const origin=[r[0],r[1]-10,r[2]],faces=[];
   for(let j=0;j<raw.length;j+=6){
     const unit=raw.slice(j,j+6),P=unit[0].P.map(([x,,z])=>[x+r[0],z+r[2]]);
     const [[l,u],[v,w]]=ext(P);
     assert(area(P)>1e-7&&(u< -663||l> -653.1),'Ambiguous site '+label+' '+j);
     if(u< -663)continue;
     const h=unit[0].P[0][1]+origin[1],H=unit[1].P[0][1]+origin[1],z=(v+w)/2;
     const q=[(l+u)/2,z],station=aisle.along(q),across=dot(sub(q,O),aisle.v);
     assert(H>h);
     let f,k;
     if(station>aisle.d+1){
       if(near(station,end-.3265)&&H<2.35){
         // Move all fifteen slats as a rigid assembly to the outboard
         // edge of the east gate foot facing the original entrance.
         f=relocate(gate-end+.28,-4.23,0);k='moon';
       }else if(near(H-h,.091)&&(near(H,2.37)||near(H,4.05))){
         f=relocate(gate+1.38-station,0,5.84-H);k='south light';
       }else{
         stats.outboard.push([label,j,station,across,h,H]);continue;
       }
     }else if(abs(station-gate)<.85&&(near(H,4.1)||near(H,4.329))){
       f=raise(high-4.1);k='first arch';
     }else if(near(h,5.037)&&near(H,5.3)||near(h,4.94)&&near(H,5.037)||near(h,4.87)&&near(H,4.94)){
       f=raise(lift);k='soffit';
     }else if(z>5951.32&&z<5954.57&&u< -646.41&&H<3.1401){
       f=rice;k='rice';
     }else if(near(h,1.82)&&near(H,2.51)&&u< -647.5&&z>5939&&z<5982){
       // The four schedule boards were screwed to the solid rear
       // masses. Drop the lower flange onto the retained music stand.
       f=(x,y,z)=>[x,near(y,1.82)?1.69:y,z];k='schedule foot';
     }
     if(f)(stats.adjustments[k]??=[]).push([label,j]);
     faces.push(...remap(unit,origin,f));
   }
   stats.clusters[label]=[faces.length,raw.length];
   if(faces.length)rails.push({i,faces});
 }
 assert.equal(stats.adjustments.moon.length,15);
 assert.equal(stats.adjustments.soffit.length,42);
 assert.equal(stats.adjustments['south light'].length,3);
 assert.equal(stats.adjustments['first arch'].length,3);
 assert.equal(stats.adjustments['schedule foot'].length,4);
 // 18 earlier fixtures are outside block 10. B14's next 32 fixtures
 // belong to the 13 arcade stalls and the roof. Skip 16 theatre lights.
 assert.equal(m.lights.length,71*12);
 for(let i=18;i<71;i++){
   if(i>=50&&i<66)continue;
   const a=m.lights.slice(12*i,12*(i+1)),p=a.slice(0,3);
   assert(p[0]> -653&&p[0]< -622);
   let t;
   if(i===26){assert(abs(p[2]-5952.91)<.25);t=rice(...p);}
   if(i>=44&&i<=49){assert(near(p[1],14.81));t=raise(lift)(...p);}
   if(i>=66&&i<=68){
     const station=aisle.along([p[0],p[2]]);
     assert(station>aisle.d);
     t=shifted(p,gate+1.38-station,0,15.71-p[1]);
   }
   if(i>=69)t=raise(high-4.1)(...p);
   if(t){stats.lampChanges.push({i,before:p,after:t});a.splice(0,3,...t);}
   lamps.push(a);
 }
 return {rails,lamps,stats};
}
