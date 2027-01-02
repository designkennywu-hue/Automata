// K-02. Sample ground routes from the original decision against actual
// collisions in the frozen join. Store the individual segments and samples.
import {src,save,json} from './idle-city-base.mjs';
export function court(L,out){
 const {W,world:w}=L,plan=json(src+'/research/district-options.json')[0];
 const A=json(src+'/research/city-options.json').plans[1];
 const reports=[],round=x=>+x.toFixed(3);
 const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 const middle=(a,b)=>lerp(a,b,.5);
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const pnt=([x,z])=>{
  const y=W.floor(x,z,10.51,.01);
  return (y>=9.87&&y<=10.5&&!W.solid(x,z,y+.09,y+2.04))?1:0;
 };
 function line(label,start,end,width,centre=4){
  const length=distance(start,end),a=(end[0]-start[0])/length,b=(end[1]-start[1])/length;
  const n=Math.ceil(length/.25),hx=width/2,hs=Math.ceil(hx/.25);
  let central=0,clear=0,full=0,longest=0,streak=0,trace=[];
  for(let i=0;i<n;i++){
   const [x,z]=lerp(start,end,(i+.5)/n);
   let all=true,core=true,mid;
   for(let j=-hs;j<=hs;j++){
    const v=j*(hx-.045)/hs,ok=pnt([x-b*v,z+a*v]);
    if(!j)mid=ok;
    if(!ok)all=false;
    if(Math.abs(v)<centre*.5&&!ok)core=false;
   }
   if(mid)central++;
   if(core)clear++;
   if(all)full++;
   streak=core?streak+1:0;longest=Math.max(longest,streak);
   const code=all?3:core?2:mid?1:0;
   if(trace.at(-1)?.[0]!==code)trace.push([code,round(i*length/n)]);
  }
  const result={label,start,end,width,core:centre,length:round(length),samples:n,
   clearAxis:round(length*central/n),clearCore:round(length*clear/n),full:round(length*full/n),
   longest:round(length*longest/n),completeCore:clear===n,trace};
  reports.push(result);
 }
 function band(label,p,core=4){
  if(distance(p[0],p[1])>distance(p[1],p[2]))p=[p[1],p[2],p[3],p[0]];
  const a=middle(p[0],p[1]),b=middle(p[2],p[3]);
  const width=Math.abs((b[0]-a[0])*(p[0][1]-p[1][1])-(b[1]-a[1])*(p[0][0]-p[1][0]))/distance(a,b);
  line(label,a,b,round(width),core);
 }
 line('pilot',A.through[0],A.through.at(-1),8);
 for(const c of plan.north){
  band('collector '+c.k,c.collector);
  c.roads.forEach(({band:p},i)=>band('campus '+c.k+'.'+(i+1),p));
 }
 plan.gaps.forEach(({cell,poly},i)=>band('estate '+cell+'.'+(i+1),poly));
 plan.edge.lanes.forEach((p,i)=>band('edge '+i,p));
 const lots=plan.edge.plots.map(({poly,use,height},i)=>{
  const hits=[];
  for(let k=1;k<=7;k++)for(let j=1;j<=7;j++){
   const [x,z]=lerp(lerp(poly[0],poly[1],j/8),lerp(poly[3],poly[2],j/8),k/8);
   const floor=W.floor(x,z,51,.03);
   hits.push(round(floor-10));
  }
  hits.sort((a,b)=>a-b);
  return {i,poly,use,height,median:hits[24],p90:hits[44],over4:hits.filter(h=>h>=4).length};
 });
 const planParts={};
 for(const field of ['passageTrial','eastStudy','junction63','schoolLanes','paperStreet','listen','courtLights','wardStreet','linenCourt','refuge']){
  const x=w[field];if(!x)continue;
  planParts[field]=Object.fromEntries(Object.entries(x).map(([k,v])=>[k,Array.isArray(v)||ArrayBuffer.isView(v)?{count:v.length}:typeof v==='object'?Object.keys(v||{}).slice(0,12):v]));
 }
 const q={method:'Longitudinal and lateral sample spacing at most 0.25 m. Centreline, central 4 m, and nominal width with 45 mm edge inset. Floor 9.87–10.50 m. Solid test from 0.09 to 2.04 m above local floor. No dynamic traffic. Trace codes 0 blocked axis, 1 axis only, 2 core, 3 full. Edge sample heights are highest static support below Y 51 m. Surface or opening does not establish use.',reports,lots,planParts};
 save(out+'/court.json',q);
 for(const name of ['pilot','collector','campus','estate','edge']){
  const rr=reports.filter(q=>q.label.startsWith(name));
  console.log(name,rr.length,rr.filter(q=>q.completeCore).length,...['length','clearAxis','clearCore','full'].map(k=>round(rr.reduce((a,x)=>a+x[k],0))));
 }
 console.log('Median above 4 m on original parcels',lots.filter(q=>q.median>=4).length);
}
