// T-012. Test the fit of B3's gravity line against the approved B6
// footprints. All alternatives are plan studies, no new site or utility.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../../research/',import.meta.url));
const read=name=>JSON.parse(readFileSync(dir+name+'.json'));
const {existing:old,proposed:plan}=read('edge-section'),map=read('edge-blocks-b6');
const [x,z]=map.origin,c=Math.cos(map.yaw),s=Math.sin(map.yaw);
const local=([u,v])=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c];
const global=([u,v])=>[x+u*c+v*s,z-u*s+v*c];
const dist=([a,b],[p,q])=>Math.hypot(a-p,b-q);
const length=p=>p.slice(1).reduce((n,r,i)=>n+dist(p[i],r),0);
const bounds=([a,b],{u,v,U,V})=>Math.hypot(Math.max(u-a,a-U,0),Math.max(v-b,b-V,0));
const pond=map.paving.find(q=>q.id==='pond'),lateral=plan.lateral.map(local);
const rain=plan.fields.find(p=>p.id==='rain garden').poly.map(local);
const lineGap=([a,b],[u,v],[U,V])=>{
 const f=Math.max(0,Math.min(1,((a-u)*(U-u)+(b-v)*(V-v))/((U-u)**2+(V-v)**2)));
 return dist([a,b],[u+f*(U-u),v+f*(V-v)]);
};
const rail=old.rail.map(local),site=map.plots.find(p=>p.key==='E2');
const inside=([a,b],poly)=>poly.reduce((odd,[u,v],i)=>{
 const [U,V]=poly[(i+1)%poly.length];
 return (v>b)!==(V>b)&&a<u+(b-v)*(U-u)/(V-v)?!odd:odd;
},false);
const step=.05;
function score(way){
 const metres=length(way),fall=plan.inverts[0]-plan.inverts[1],slope=100*fall/metres;
 let offset=0,clear=Infinity,tree=Infinity,track=Infinity,samples=0,under=0;
 const touches=new Set();
 for(let k=1;k<way.length;k++){
  const a=way[k-1],b=way[k],d=dist(a,b),n=Math.ceil(d/step);
  for(let i=0;i<=n;i++){
   const p=a.map((v,j)=>v+(b[j]-v)*i/n);
   for(const plot of map.plots){
    const gap=bounds(p,plot);
    if(gap===0)touches.add(plot.key);
    clear=Math.min(clear,gap);
   }
   if(i<n&&!bounds(p,site))under+=d/n;
   for(const t of trees)tree=Math.min(tree,dist(t,p)-t[3]/2);
   for(let j=1;j<rail.length;j++)track=Math.min(track,lineGap(p,rail[j-1],rail[j]));
   samples++;
  }
  offset+=d;
 }
 assert(Math.abs(metres-offset)<1e-6);
 // Subtract half the largest possible sample gap from clearance estimates.
 const free=gap=>Math.max(0,gap-step/2);
 const miss=bounds(way.at(-1),pond);
 return {way,world:way.map(global),metres,slope,touches:[...touches],under,miss,
  reachesGarden:inside(way.at(-1),rain),samples,plotClear:free(clear),crownClear:free(tree),
  railAxis:free(track),railEdge:free(track)-old.railHalf,
  levels:way.map((_,j)=>plan.inverts[0]-length(way.slice(0,j+1))*fall/metres)};
}
const trees=map.trees.filter(([u,v])=>u>180&&u<350&&v>-40&&v<110);
const g=lateral[0],end=[pond.u+2,pond.v+1];
const tests={
 original:score(lateral),
 direct:score([g,end]),
 east:score([g,[280,g[1]],[280,38],end]),
 west:score([g,[238,g[1]],[238,38],end])
};
const qualifies=q=>q.slope>.35&&q.railAxis>24&&q.plotClear>=2&&q.crownClear>=1&&q.reachesGarden&&!q.miss;
console.table(Object.fromEntries(Object.entries(tests).map(([key,q])=>[key,
 [q.metres,q.slope,q.plotClear,q.crownClear,q.railAxis,q.under,q.miss].map(v=>v.toFixed(2)).concat(qualifies(q))])));
assert(tests.original.touches.includes('E2')&&tests.original.miss>5);
assert(!qualifies(tests.east)&&!qualifies(tests.direct)&&qualifies(tests.west));
writeFileSync(dir+'edge-drain.json',JSON.stringify({origin:map.origin,yaw:map.yaw,pond,tests},(_,x)=>typeof x==='number'?+x.toFixed(5):x,2)+'\n');
// A measured plan with both the approved E2 mass and the previous line.
const navy='#162f43',pine='#12645c',rust='#ae4531',slate='#475e6b';
const parts=['<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1060" viewBox="0 0 1500 1060" role="img"><title>Junction 63. A route west of the riser store.</title><rect width="1500" height="1060" fill="#fbfaf4"/>'];
const X=u=>70+(u-216)*8,Y=v=>235+(v+10)*8;
const txt=(x,y,t,n=22,fill=navy,w=400,align='start')=>parts.push(`<text x="${x}" y="${y}" font-family="Helvetica,Arial,sans-serif" font-size="${n}" font-weight="${w}" text-anchor="${align}" fill="${fill}">${t}</text>`);
const block=(a,b,c,d,fill)=>parts.push(`<rect x="${X(a)}" y="${Y(c)}" width="${8*(b-a)}" height="${8*(d-c)}" fill="${fill}"/>`);
const path=(points,color,width,dash='')=>parts.push(`<polyline points="${points.map(([u,v])=>X(u)+','+Y(v)).join(' ')}" stroke="${color}" stroke-width="${width}" fill="none" ${dash?'stroke-dasharray="'+dash+'"':''}/>`);
txt(66,56,'CITY   /   08      •      JUNCTION 63      /      T-012',22,pine,700);
txt(65,122,'A shorter route around the scenery store',49,navy,700);
txt(68,165,'Southeast edge   /   Plan study in metres   /   Original grate and invert levels retained',25,slate);
parts.push('<defs><clipPath id="plot"><rect x="70" y="235" width="935" height="745"/></clipPath></defs><g clip-path="url(#plot)">');
block(216,334,-10,84,'#e0e6cc');
block(216,300,-6,6,'#b8c1c1');
for(const a of map.paving)if(a.U>216&&a.v<84&&a.V>0)block(a.u,a.U,a.v,a.V,a.id==='pond'?'#9bcbd7':'#dccfb3');
path([...rain,rain[0]],'#5f8b66',2.5,'6 6');
for(const t of trees)parts.push(`<circle cx="${X(t[0])}" cy="${Y(t[1])}" r="${4*t[3]}" fill="#97b182"/>`);
for(const p of map.plots)if(p.U>216&&p.v<84&&p.V>0)block(p.u,p.U,p.v,p.V,navy);
path(tests.east.way,'#9a805e',3.5,'10 9');path(lateral,rust,6,'12 7');path(tests.west.way,pine,8);
for(const [u,v] of tests.west.way)parts.push(`<circle cx="${X(u)}" cy="${Y(v)}" r="8" stroke="${pine}" stroke-width="4" fill="#fff"/>`);
parts.push('</g>');
txt(X(220),Y(.15),'From junction 63',19,navy,700);
txt(X(244),Y(23),'E2',25,'white',700);txt(X(244),Y(28),'Riser store',20,'white');
txt(X(284),Y(2),'Yard',20,navy,700,'middle');
txt(X(232),Y(11),'Grate',20,pine,700,'end');
txt(X(242),Y(38),'4 m from E2',18,pine,700);
txt(X(256),Y(62),'Old outlet',20,rust,700,'end');
txt(X(268),Y(65),'Proposed outlet',20,pine,700);
txt(X(293),Y(74),'Rain pond',25,navy,700);
block(216.1,246,71.5,81.6,'#f7f7ec');path([[219,78],[239,78]],navy,4);
for(const u of [219,229,239]){path([[u,77.4],[u,78.6]],navy,3);txt(X(u),Y(76.2),String(u-219),18,navy,400,'middle')}
for(const [y,title,color,copy] of [
 [263,'Earlier line',rust,['Crosses 18 m of E2 and','stops 5.77 m short of the pond.']],
 [416,'East detour','#835e36',['Clear of the store, but the','111.67 m run falls only 0.30%.']],
 [569,'West detour',pine,['78.07 m with a 0.34 m fall.','The grade is 0.44%, above','the 0.35% design target.']],
 [774,'Still to check',navy,['Confirm the pond bed, outlet','height, cover under the road','and storm water capacity','before any ground work.']]]){
 txt(1058,y,title,28,color,700);copy.forEach((line,i)=>txt(1058,y+42+32*i,line,22,slate));
}
txt(70,1025,'Local east points right. The dotted green line marks the earlier rain garden. The filled pond follows the approved block study.',19,slate);
parts.push('</svg>');
writeFileSync(dir+'edge-drain.svg',parts.join('\n')+'\n');
execFileSync('rsvg-convert',[dir+'edge-drain.svg','-o',dir+'edge-drain.png']);
