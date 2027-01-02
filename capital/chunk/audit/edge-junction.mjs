// City seed 8. Proposal only. Reuse the measured plans, never load a world.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const src=process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)),repo=join(src,'research');
const out=resolve(process.argv.find(t=>t.startsWith('out='))?.slice(4)||repo);
const {area,intersect,rect,sub,cross,pairs,distance,bar}=await import(join(src,'chunk/audit/campus-west-mesh.mjs'));
const get=n=>JSON.parse(readFileSync(join(repo,'edge-'+n+'.json')));
const {existing,figures:f}=get('section'),b=get('blocks-b6'),d=get('drain'),drain=d.tests.west;
const {abs,max,min,sin,cos,atan2,hypot,PI}=Math,[X,Z]=b.origin;
const theta=atan2(f.hit[1]-Z,f.hit[0]-X),C=cos(theta),S=sin(theta);
const W=([u,v])=>[X+C*u-S*v,Z+S*u+C*v],L=([x,z])=>[C*(x-X)+S*(z-Z),-S*(x-X)+C*(z-Z)];
const num=(x,n=2)=>+x.toFixed(n), closed=p=>[...p,p[0]];
const local=t=>rect(t.u,t.U,t.v,t.V),plan=t=>local(t).map(W);
const A=X-13.8,B=X+13.8,O=X+15.8,T=O+24;
const strip=rect(O,T,7251,7797),over=(a,b)=>abs(area(intersect(a,b)));
const pads=[
 ['Costume',18,49,-224,-160],['North',19,112,-53,-6],
 ['South',19,118,6,39],['Wash',35,66,39,70],
 ['Crate yard',22,122,70,109],['Fig',22,39,148,171]
].map(([id,u,U,v,V])=>({id,u,U,v,V,top:10.38}));
const plots=b.plots.filter(t=>over(plan(t),strip)>.001).map(t=>{
 const xy=plan(t),pad=pads.find(q=>q.u<=t.u&&q.U>=t.U&&q.v<=t.v&&q.V>=t.V);
 assert(pad,t.key);
 const inside=intersect(xy,strip),fill=inside.map(([x])=>.21+.42*(x-O)/24);
 return {...t,xy,inside,area:abs(area(inside)),pad:pad.id,fill:[min(...fill),max(...fill)]};
});
const total=plots.reduce((s,t)=>s+t.area,0);
assert(plots.length===11&&abs(total-2884.80804)<.001);
const slope=([a,b,c,e])=>{
 const grade=(p,q,r)=>21*distance(q,r)/abs(cross(sub(q,p),sub(r,p)));
 return [grade(a,b,c),grade(c,e,a)];
};
const maxGrade=p=>max(...slope(p));
const mouths=b.mouths.map((r,i)=>{
 const [name,z,width]=[['Costume',7344.05418,6.6],['Meadow',7468.44405,3],['Shops',7607,3.2],['Bakery',7691.8,2.8]][i];
 const [,a,c]=r,hi=i===3?24.5:a[0];
 const t=[[O,z-width/2],W([hi,a[1]]),W([hi,c[1]]),[O,z+width/2]];
 const run=min(...slope(t).map(g=>21/g));
 const grades=slope(t),x=hi,v=(a[1]+c[1])/2;
 const centre=[[X-18.4,z],[A,z],[B,z],[O,z],W([x,v])];
 const sides=[z-width/2-.45,z+width/2+.45],ramps=[sides[0]-3.75,...sides,sides[1]+3.75];
 const widthAtSkew=min(...[t[0],t[3]].map((p,j)=>{
   const a=t[1+j],b=t[3-3*j];
   return abs(cross(sub(a,p),sub(b,p)))/distance(p,a);
 }));
 return {name,z,width,centre,top:10.17,ramps,ends:[x,v],poly:t,old:r.map(W),run,grades,widthAtSkew};
});
const verify=q=>{assert(maxGrade(q)<=5,'Fan steeper than 5%');assert(plots.every(p=>over(q,p.xy)<.0001),'Fan under plot')};
for(const t of mouths){verify(t.poly);assert(t.widthAtSkew>2);assert(t.ramps.every(z=>abs(z-existing.parkGates[1][1])>25))}
assert.throws(()=>verify(mouths[3].old),/steeper/);
const [N,M,Q,F]=mouths.map(t=>t.ends);
const routes={
 A1:[N,[21,-196]],A2:[N,[21,-196]],A3:[N,[38.5,-196]],
 B8:[M,[46,-77],[46,-37],[29.5,-37]],C7:[Q,[40,65],[40,74],[32,74]],C10:[Q,[50.5,65]],D1:[F,[30.5,150.4]],
 B1:[[20.75,-4.3],[22,-4.3]],B2:[[20.75,-4.3],[35,-4.3]],C1:[[20.75,4.3],[22,4.3]],C2:[[20.75,4.3],[37,4.3]]
};
for(const [k,p] of Object.entries(routes))p.push(b.gates.find(g=>g.id===k).p);
// The four arcade checks in B6 end inside the arch. Follow them up to the wall.
for(const [id,v] of Object.entries({B1:-9.2,B2:-8,C1:9.1,C2:8.4})){
 const r=routes[id];r.push([r.at(-1)[0],v]);
}
const R=2.5;
const fillets=[-1,1].map(sign=>{
 const vc=sign*(3+R),uc=(B+R-X+S*vc)/C,centre=W([uc,vc]);
 const curve=Array.from({length:17},(_,j)=>{
   const a=PI+sign*(PI/2+sign*theta)*j/16;
   return [centre[0]+R*cos(a),centre[1]+R*sin(a)];
 });
 assert(abs(L(curve.at(-1))[1]-sign*3)<1e-5);
 return {sign,centre,curve};
});
const turn=s=>[L([B+1,Z+s*16]),[17.66,s*9],[17.66,s*5.04],[18.56,s*4.18],[20.75,s*4.18]];
const walk=[...turn(-1),...turn(1).reverse()];
const obstacles=b.boxes.filter(q=>q.y<=.5&&q.Y>1.9);
const sweep=(path,w)=>{
 let blocked=[];
 for(const [a,c] of pairs(path)){
   const seg=bar(a,c,w);
   for(const q of obstacles)if(over(seg,local(q))>.00001)blocked.push(q.id);
 }
 return [...new Set(blocked)];
};
assert.deepEqual(sweep(walk,2),[]);
for(const [k,p] of Object.entries(routes))assert.deepEqual(sweep(p,1.8),[],k);
for(const [a,c] of pairs(walk)){
 const ribbon=bar(a,c,2);
 for(const {curve} of fillets)assert(over(ribbon,curve.map(L))<.0001);
 for(const road of [rect(13,19,-3,3),rect(22.5,50,-3,3)])assert(over(ribbon,road)<.00001);
}
const [[u0,h0],[u1,h1]]=b.profile.slice(1,3);
const high=u=>10+h0+(h1-h0)*max(0,u-u0)/(u1-u0);
const road=[[14,10.02],[19,10.25],[22.5,10.25],[27.5,high(27.5)]];
const grades=pts=>pairs(pts).map(([[u,y],[U,Y]])=>100*(Y-y)/(U-u));
const knuckle=u0+.1*(u1-u0)/(h1-h0);
const wing=[[16.3,10.17],[19,10.25],[knuckle,10.25],[41,high(41)+.13]];
// The first clear arcade ends at |v| 9.1/9.2. Shorten its approach
// progressively at the end of the first shop, ending at |v| 8 on B2.
const apron=u=>{const t=max(0,min(1,(u-19)/10));return [6-.85*t,9-t]};
const fronts=[];
for(const u of [19,29,knuckle,38]){
 const [a,h]=apron(u);
 fronts.push({u,start:a,end:h,low:max(10.25,high(u)+.13),top:10.38});
}
// dz/du of either limiting edge is <= .10, kerb slope <= .00565.
// The gradient magnitude bound uses simultaneous worst-case components.
const maxCross=.13/2.85,limit=100*hypot(maxCross,.00565+.1*maxCross);
assert(limit<5&&max(...grades(road).map(abs),...grades(wing),4)<5);
// Fade back to B6 apron over u 38–41. Maximum normalized ramp difference
// occurs at |v|=8 (new is full, B6 half). The remaining rise decreases.
const residual=10.38-(high(38)+.13);
const transition={u:[38,41],before:[5.15,8],after:[6,10],bound:100*hypot(residual/2.85,.00565+.5*residual/3)};
assert(transition.bound<5);
const z=7371,cut=plots.find(p=>p.key==='A2');
const span=pairs(closed(cut.xy)).filter(([[,a],[,c]])=>(a<z)!==(c<z)).map(([[x,a],[X,c]])=>x+(X-x)*(z-a)/(c-a)).sort((a,b)=>a-b);
const old=x=>10.17-.42*(x-O)/24;
const section={z,span,old:[[O,10.17],[T,9.75]],new:[[B,10.17],[O,10.17],[span[0],10.38],[T,10.38]],fill:span.map(x=>10.38-old(x))};
const inner=X-18.4;
section.rim=[[inner,10.17],[A,10.17],[A,10.02],[B,10.02],[B,10.17],[O,10.17]];
section.shoulder=21/(span[0]-O);
assert(abs(O-B-2)<1e-6&&abs(A-inner-4.6)<1e-6&&section.shoulder<5);
const length=p=>pairs(p).reduce((s,[a,b])=>s+distance(a,b),0);
assert(abs(length(drain.way)-drain.metres)<.0001&&drain.plotClear>3.9&&!drain.touches.length&&drain.reachesGarden);
assert(abs(drain.slope-34/length(drain.way))<.00001);
const report={status:'Proposal only. City 8. Metres, world x east, z south, absolute y. Routes and pads in B6 local u,v.',origin:b.origin,theta,
 kerbs:[A,B],outsideWalk:[B,O],oldVerge:[O,T],tableGrade:4,plots,total,pads,section,mouths,fillets,walk,road,roadGrades:grades(road),wing,wingGrades:grades(wing),transition,fronts,apronGradeBound:limit,
 routes,routeWidth:1.8,walkWidth:2,priority:['crossing','rim through','side streets'],drain};
console.log({plots:plots.length,total,section,fanGrades:mouths.map(t=>[t.name,num(t.run),num(t.widthAtSkew),num(maxGrade(t.poly))]),apronBound:limit,road:grades(road)});
mkdirSync(out,{recursive:true});
const save=(ext,data)=>writeFileSync(join(out,'edge-junction.'+ext),data);
save('json',JSON.stringify(report,(_,x)=>typeof x==='number'?+x.toFixed(6):x,2)+'\n');

// One sheet. Every plan is in world coordinates, north up.
const ink='#142f37',subtle='#466069',paper='#f9f8f3',muted='#dee5d9',moss='#799479',
 sky='#9fcfdb',coral='#c65431',gold='#e7b654',tan='#efe0c5',rust='#a54426',
 block='#caaa82',steel='#53656a',turq='#006f6b',sea='#b8e1d6',white='#ffffff',dark='#263b43';
const sheet=[`<svg xmlns="http://www.w3.org/2000/svg" width="2500" height="1800" viewBox="0 0 2500 1800">
<title>Ribbon Grove, junction 63 · proposed raised crossings, fill and west drain</title>
<defs><pattern id="p" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="9" height="9" fill="#f1dcb3"/><path d="M0 0V9" stroke="#d7bb80" stroke-width="3"/></pattern>
<marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10 Z" fill="#fff"/></marker>
<marker id="toa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L10 5L0 10 Z" fill="#006f6b"/></marker>
</defs><g font-family="Helvetica, Arial, sans-serif">`];
const emit=t=>sheet.push(t),pts=p=>p.map(q=>q.map(v=>num(v)).join(',')).join(' ');
const text=(x,y,s,size=20,c=ink,weight=400,anchor='start',halo='')=>emit(`<text x="${num(x)}" y="${num(y)}" font-size="${size}" fill="${c}" font-weight="${weight}" text-anchor="${anchor}" ${halo?'paint-order="stroke" stroke="'+halo+'" stroke-width="5" stroke-linejoin="round"':''}>${s}</text>`);
const label=(p,s,n=17,c=ink,a='middle',h=paper)=>text(p[0],p[1]+.32*n,s,n,c,700,a,h);
const poly=(p,c,o='none',w=1)=>emit(`<polygon points="${pts(p)}" fill="${c}" stroke="${o}" stroke-width="${w}"/>`);
const line=(p,c=ink,w=2,d='',m='')=>emit(`<polyline points="${pts(p)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d||'none'}" stroke-linejoin="round" ${m?'marker-end="url(#'+m+')"':''}/>`);
const circle=(p,r,c,stroke='none',w=1)=>emit(`<circle cx="${num(p[0])}" cy="${num(p[1])}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`);
const box=(x,y,w,h,c)=>poly(rect(x,x+w,y,y+h),c);
const rule=(x,y,X)=>line([[x,y],[X,y]],'#aec0bb',1.8);
const head=(x,y,k,t)=>{text(x,y,k,21,coral,700);text(x+56,y,t,28,ink,700)};
let count=0;
const canvas=(left,top,w,h,x,z,k)=>{
 const key='p'+(++count);
 const at=([a,b])=>[left+(a-x)*k,top+(b-z)*k],map=p=>p.map(at),local=p=>map(p.map(W));
 emit(`<clipPath id="${key}"><rect x="${left}" y="${top}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${key})">`);
 box(left,top,w,h,muted);
 return {at,map,local,localAt:p=>at(W(p)),k,done:()=>{emit('</g>');poly(rect(left,left+w,top,top+h),'none','#bec8c0',1.5)}};
};
const scale=(x,y,metres,k)=>{
 box(x-8,y-25,k*metres+83,36,paper);box(x,y-9,k*metres,5,ink);box(x,y-14,2,12,ink);box(x+k*metres-2,y-14,2,12,ink);
 text(x+k*metres+10,y,`${metres} m`,16,ink,700);
};
box(0,0,2500,1800,paper);
text(48,52,'CITY 08     /     SOUTHEAST     •     RIBBON GROVE',21,turq,700);
text(46,119,'Junction 63   /   Keep the walk level',55,ink,700);
text(2450,55,'T-046     •     FLAT PROPOSAL     /     NO BUILD',21,coral,700,'end');
text(2450,110,'World metres    ·    north up    ·    elevations relative to game datum',22,subtle,400,'end');
rule(48,144,2450);
head(48,192,'01','Eleven plots on the old verge');
head(775,192,'02','An east turn with a continuous footway');
const street=(c,z,Z)=>{
 const {map}=c;
 poly(map(rect(X-18.4,O,z,Z)),tan);
 poly(map(rect(A,B,z,Z)),steel);
 for(const x of [A,B])line(map([[x,z],[x,Z]]),dark,2.2);
 line(map([[X,z],[X,Z]]),white,1.8,'10 10');
};
const table=(c,t)=>{
 const {map,k}=c,[a,l,h,e]=t.ramps;
 for(const [v,V] of [[a,l],[h,e]])poly(map(rect(A,B,v,V)), '#8c9b9e');
 poly(map(rect(A,B,l,h)),sea,turq,1.4);
 for(let x=A+.56;x<B-.6;x+=1.28)poly(map(rect(x,x+.52,t.z-t.width/2,t.z+t.width/2)),white);
 poly(map(t.poly),sea,turq,1.7);
 line(map(t.centre),turq,max(2.8,k*.21),'','toa');
};
{
 const c=canvas(48,218,690,1438,266,7300,3.12),{map,local:lm,at,localAt:P}=c;
 poly(map(rect(O,T,7300,7797)),'url(#p)');
 for(const t of pads)poly(map(plan(t)),tan);
 for(const t of b.lanes)poly(map(plan(t)),t.finish==='stone'?'#f2e8cf':tan);
 street(c,7300,7765);
 // Context only. Schematic western arm outside the proposed works.
 line(map([[266,Z],[318,Z]]),steel,29);
 label(at([285,Z]),'West',16,white,'middle',steel);
 poly(lm(rect(13.82,208,-6,6)),tan);poly(lm(rect(13.82,208,-3,3)),steel);
 line(lm([[19,-6],[19,6]]),sea,7);
 for(const t of b.plots)poly(map(plan(t)),'#d0d3c7','#aeb6a7',1);
 for(const t of plots){poly(map(t.xy),block,'#634b37',1.4);poly(map(t.inside),'#db9568','#754d35',1.3)}
 for(const x of [O,T])line(map([[x,7300],[x,7770]]),rust,1.45,'7 6');
 for(const t of mouths)table(c,t);
 for(const [k,path] of Object.entries(routes)){
   line(lm(path),turq,3.6);circle(P(path.at(-1)),3.1,white,turq,1.5);
 }
 for(const t of plots){
   const [x,y]=P([(t.u+t.U)/2,(t.v+t.V)/2]);
   if(['B2','C2','A3'].includes(t.key)){
     line([[x,y],[x+53,y-13],[x+63,y-13]],ink,1.5);circle([x,y],2.5,ink);
     label([x+69,y-13],t.key,19,ink,'start');
   }else label([x,y-(t.key==='A2'?12:0)],t.key,18,ink,'middle','#f5ddbc');
 }
 for(const [i,p] of existing.parkGates.entries())circle(at(p),5,turq,white,2);
 const tag=(pt,s,off=0)=>{const [x,y]=at(pt);line([[x+6,y],[x+26,y+off],[x+39,y+off]],moss,1.5);label([x+45,y+off],s,17,ink,'start')};
 for(const [i,t] of mouths.entries()){
   label(at([310,t.z-6]),['P1','P2','P3','P4'][i],17,turq,'start');
   tag([392,t.z],t.name+'  '+num(maxGrade(t.poly))+'%',i===1?-18:0);
 }
 tag([307,7409.78866],'Keep gate clear');
 for(const q of existing.frontages){circle(at([q.x,q.z]),4.6,coral,white,1.8);label(at([q.x-1.9,q.z-2.75]),q.use,14,rust,'end')}
 line(map([[306,z],[383,z]]),ink,2,'7 5');
 for(const x of [306,383])label(at([x,z]),'A',17);
 label(at([X,7540.36]),'63',19,ink);
 label(at([404,7539.1]),'Lantern works → rail',16);
 label(at([426,7479]),'Meadow',17,subtle);
 label(at([404,7653]),'Return yard',17,subtle);
 label(at([420,7715]),'Fig orchard',17,subtle);
 label(at([X-2,7322]),'N',22,white,'middle',steel);line(map([[X-2,7316],[X-2,7308]]),white,4,'','arr');
 c.done();scale(482,1621,50,c.k);
 text(48,1695,'Orange shows the 2,884.81 m² over the sloping strip.',22,ink,700);
 text(48,1729,'Hatching marks the former 24 m verge. Flat pads extend',20,subtle);
 text(48,1757,'under each full plot. Teal routes reach the gate locations.',20,subtle);
}
{
 const c=canvas(775,218,1070,655,310.35,7522.9,18.52),{map,local:lm,at,localAt:P}=c;
 poly(map(rect(O,T,7519,7568)),'url(#p)');
 poly(lm(rect(13.5,50,-10,10)),tan);street(c,7510,7570);
 // West arm is outside this detail. Show the measured east half only.
 const n=fillets[0].curve,s=fillets[1].curve;
 const r=[...n,W([50,-3]),W([50,3]),...s.slice().reverse()];
 poly(map(r),steel);
 line(map([...n,W([50,-3])]),dark,2.2);
 line(map([...s,W([50,3])]),dark,2.2);
 for(const t of [1,-1]){
   poly(map([[O,Z+18*t],W([19,t*11]),W([19,t*6]),W([19,t*5]),W([15.55,t*5])]),tan);
   const H=[[19,6],[29,5.15],[43,5.15],[43,8],[29,8],[19,9]];
   poly(lm(H.map(([u,v])=>[u,v*t])),'#e9c783');
 }
 for(const q of b.boxes.filter(q=>q.u>=19&&q.u<44&&q.y<.1&&q.Y>3&&q.v<19&&q.V> -19)){
   poly(map(plan(q)),q.enclosed?block:'#856448','#715337',1.7);
 }
 for(const k of ['B1','B2','C1','C2']){
   const q=b.plots.find(q=>q.key===k),g=routes[k],dir=k[0]==='B'?-1:1;
   label(P([(q.u+q.U)/2,dir*12]),k+'   '+kUse(k),17,ink,'middle','#edd5b6');
   line(lm(g),turq,3.3);
   circle(P(g.at(-1)),5,white,turq,2);
 }
 function kUse(k){return {B1:'Lanterns',B2:'Print',C1:'Cycles',C2:'Tailor'}[k]}
 for(const [a,b] of [[14,19],[22.5,27.5]])poly(lm(rect(a,b,-3,3)),'#77888d');
 poly(lm(rect(19,22.5,-3,3)),sea,turq,1.6);
 for(let v=-2.75;v<3;v+=.85)poly(lm(rect(19.32,22.18,v,v+.42)),white);
 line(lm(walk),turq,6.3);
 for(const q of [1,-1])circle(P([20.75,3*q]),5,turq,white,2.5);
 line(map([n[0],s[0]]),'#f6b18e',3.3,'8 6');
 for(const q of [1,-1]){
   line(lm([[33,q*1.52],[q<0?25:38,q*1.52]]),white,4.2,'','arr');
 }
 line(lm([[23.34,-2.78],[23.34,-.17]]),white,4.5);
 line(map([[X-4.2,Z-10],[X-4.2,Z+10]]),white,5,'','arr');
 line(map([[X+4.2,Z+10],[X+4.2,Z-10]]),white,5,'','arr');
 label(at([X,Z]),'63',26,white,'middle',dark);
 label(at([X,Z-12]),'Rim through traffic',18,white,'middle',steel);
 label(at([X,Z+13]),'27.6 m carriageway',18,white,'middle',steel);
 label(P([20.75,1.05]),'10.25',16);
 label(P([16.52,1.59]),'4.6%',15,ink);
 label(P([25.1,1.54]),'3.05%',15,ink);
 label(P([32.8,.03]),'6 m • to the railway',17,white,'middle',steel);
 label(P([26,-4.22]),'3 m walk',16);
 label(P([26,4.25]),'3 m walk',16);
 label(P([23.72,-2.32]),'Stop',15,white,'start',steel);
 label(at([B-1.5,Z+7]),'R 2.5',15);
 label(at([B-1.5,Z-7]),'R 2.5',15);
 label(at([B+1,7525.86]),'10.17',16);
 c.done();scale(805,846,5,c.k);
 text(1882,250,'01   /   Vehicles',24,rust,700);
 const notes=(y,lines)=>lines.forEach((s,i)=>text(1882,y+29*i,s,20,ink));
 notes(288,['Give the north–south rim priority. Stop the', 'east arm before the zebra. Both arms turn', 'only when the crossing and rim are clear.']);
 rule(1882,382,2448);
 text(1882,425,'02   /   Two kerbs',24,rust,700);
 notes(465,['Remove the dotted closure. Round each', 'return at 2.5 m. Raise the road 230 mm in', '5 m, then run level for 3.5 m. Descend to', 'the existing B6 grade in another 5 m.']);
 rule(1882,592,2448);
 text(1882,632,'03   /   Walk first',24,rust,700);
 notes(672,['Turn the 2 m rim path through a 3 m walk.', 'Both kerbs meet the table flush at 10.25.', 'Walk rise is 80 mm over 2.7 m. The amber', 'shop aprons climb to 10.38 at ≤ 4.68%.']);
 box(1882,815,565,57,'#e1ece9');
 text(1903,850,'Corner   •   324.00 E   /   7540.36 S',21,turq,700);
}
head(775,929,'03','Bakery to the fig court');
head(1645,929,'04','West drain past the scenery store');
{
 const c=canvas(775,955,525,371,333.4,7686.2,22.1),{map,at,local:lm,localAt:P}=c;
 poly(map(rect(O,T,7685,7705)),'url(#p)');
 poly(lm(rect(22,39,148,171)),tan);
 poly(lm(rect(23,38,155,170)),block,ink,1.25);
 street(c,7680,7710);table(c,mouths[3]);
 line(lm(routes.D1),turq,4,'','toa');
 line(lm([[22,148.8],[22,152]]),rust,2,'5 4');
 line(lm([[24.5,148.8],[24.5,152]]),turq,4);
 label(at([O-1,7689.41]),'10.17',16);
 label(P([27.95,149.4]),'10.38',16);
 label(at([342.17,7691.01]),'4.16%',15);
 label(P([29,157.55]),'D1  Growers',17);
 label(P([32.48,153.49]),'Open landing',15);
 c.done();scale(794,1306,2,c.k);
 text(1323,994,'P4    /    2.8 m wide',21,rust,700);
 const arr=['Raise the crossing','150 mm to both kerbs.','Use 3.75 m approaches','at 4% on P1–P4.','','Shift the top from','u 22 to 24.50. Replace','the first 2.5 m of apron.','A 5.05 m minimum run','takes the 210 mm rise.'];
 arr.forEach((s,i)=>text(1323,1035+i*29,s,19,ink));
}
{
 const c=canvas(1645,955,465,371,533,7534,4.29),{map,at,local:lm,localAt:P}=c;
 poly(lm(rect(205,329,-6,6)),tan);
 poly(lm(rect(205,329,-3,3)),steel);
 poly(lm(rect(268,300,-16,16)),steel);
 for(const t of b.plots.filter(t=>t.u>210))poly(map(plan(t)),block,ink,1.5);
 poly(map(plan(d.pond)),sky,'#49717b',1.5);
 line(map(drain.world),'#fff',9);
 line(map(drain.world),turq,4.7,'','toa');
 for(const p of drain.world)circle(at(p),4.8,turq,white,1.5);
 label(P([254,24]),'E2',16,ink);
 label(P([275,70]),'Pond',17);
 label(P([225,-2]),'9.40',16);
 label(P([230,38]),'238 / 38',14,ink,'end');
 label(P([232,12]),'238 / 3',14,ink,'end');
 label(P([264,54]),'9.06',16);
 c.done();scale(1665,1305,20,c.k);
 text(2136,994,'Approved route',21,turq,700);
 const arr=['78.07 m to the pond','0.34 m fall   /   0.436%','','From the low grate turn','south, then southeast','at local u 238, v 38.','','Plot gap    3.975 m','Rail edge   39.71 m','Outlet       265 / 59'];
 arr.forEach((s,i)=>text(2136,1035+i*29,s,19,ink));
}
rule(775,1358,2450);
head(775,1408,'05','Section A–A   /   Instrument hire at z 7371.00');
text(2448,1408,'Vertical scale ×10    ·    building cut short',19,subtle,400,'end');
{
 const x=a=>790+(a-305)*24,y=a=>1625-(a-10)*240,P=([a,b])=>[x(a),y(b)],map=p=>p.map(P),stamp=(a,b,s,n=17)=>label(P([a,b]),s,n);
 const [p,q]=span;
 poly(map([[inner,9.52],[370,9.52],[370,10],[T,9.75],[O,10.17],[B,10.17],[B,10.02],[A,10.02],[A,10.17],[inner,10.17]]),'#d8dbcf');
 poly(map([[O,10.17],[p,10.38],[T,10.38],[T,9.75]]),'url(#p)');
 poly(map([[T,9.75],[T,10.38],[369.8,10.38],[369.8,10]]),'#ead7b7');
 poly(map([[p,10.38],[p,10.68],[q,10.68],[q,10.38]]),block,ink,1.5);
 line(map(section.rim),dark,4.5);
 line(map([[O,10.17],[T,9.75]]),rust,3,'8 4');
 line(map([[O,10.17],[p,10.38],[369.8,10.38]]),turq,4.5);
 for(const a of [p,q]){
   line(map([[a,old(a)],[a,10.38]]),ink,1.6);
   for(const h of [old(a),10.38])line(map([[a-.22,h],[a+.22,h]]),ink,1.8);
   stamp(a===p?a+1.91:a-1.95,(10.38+old(a))/2,'+'+num(10.38-old(a))+' m',16);
 }
 stamp((p+q)/2,10.544,'A2   /   16.00 m on a level bed',18);
 stamp((p+q)/2,10.252,'10.38',17);
 stamp(T+1,9.75,'9.75',16);
 stamp(B+1,10.31,'2 m • 10.17',16);
 stamp((O+p)/2,10.505,'3.35%',16);
 stamp(X,10.13,'10.02   /   27.60 m road');
 stamp(X-16,10.32,'4.6 m • 10.17',16);
 stamp(p+6,9.803,'Old verge   −1.75%',16);
 line(map([[O,9.56],[T,9.56]]),subtle,1.6);
 for(const a of [O,T])line(map([[a,9.53],[a,9.59]]),ink,2);
 stamp((O+T)/2,9.56,'24.00 m',16);
 text(779,1772,'Replace the verge mesh under the pads. Join the open shoulder to the sill. Return exposed edges to grade clear of all paths.',20,ink,400);
}
emit('</g></svg>');
save('svg',sheet.join('\n'));
execFileSync('rsvg-convert',['-o',join(out,'edge-junction.png'),join(out,'edge-junction.svg')]);
