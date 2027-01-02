// Run after court-trial.mjs --pictures. Sections cut actual trial volumes.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../shots/city/B5/',import.meta.url)),dir='/tmp/astra-b5/court';
const s=JSON.parse(readFileSync(join(dir,'survey.json'))),{existing,boxes}=s;
const paper='#faf8f1',ink='#132d38',faint='#c2cdc9',blue='#466c7a',accent='#ad4727',teal='#007d70',gold='#f3b53a';
const data=['<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1510" viewBox="0 0 1800 1510">'];
const emit=x=>data.push(x),r=(x,y,w,h,c,edge='none')=>emit(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${edge}"/>`);
const poly=(p,color,stroke='none',width=1)=>emit(`<polygon points="${p.map(a=>a.join(',')).join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="${width}"/>`);
const line=(p,color=ink,width=1,dash='none')=>emit(`<polyline points="${p.map(a=>a.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linejoin="round"/>`);
const t=(x,y,label,size=20,color=ink,bold=400,anchor='start')=>emit(`<text x="${x}" y="${y}" fill="${color}" font-family="Helvetica Neue,Arial,sans-serif" font-size="${size}" font-weight="${bold}" text-anchor="${anchor}">${label}</text>`);
const c=(x,y,r,color)=>emit(`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`);
r(0,0,1800,1510,paper);
r(0,0,1800,130,ink);t(48,50,'CITY    /    CAMPUS     +     CELL 25                                           MASS STUDY      05',20,'#c6d7d9',600);
t(46,103,'Court Walk',47,paper,700);t(390,100,'An open corner and a high walk across the south road',32,paper,500);
t(1745,97,'SEED  08',23,gold,600,'end');
const map=([u,v])=>[165+11*v,492-11*u];
emit('<clipPath id="plan"><rect x="45" y="175" width="1710" height="622"/></clipPath><g clip-path="url(#plan)">');
r(45,175,1710,622,'#ecebe3');
for(const q of existing)poly(q.p.map(map),q.height>=35?'#879a9e':faint,paper,1.6);
const rect=(a,b,d,e)=>[[a,d],[b,d],[b,e],[a,e]].map(map);
poly(rect(-5.7,12.8,64,79.6),'#f9dc9d');
const color=b=>['stair','mat','bench','link','descent','awning'].includes(b.id)?gold:b.h<=4?'#90a6aa':b.h<11?'#567987':ink;
for(const b of [...boxes].sort((a,b)=>a.h-b.h)){
  const bridge=b.u0<0&&b.u1>5&&b.y>0;
  if(bridge)continue;
  poly(rect(b.u0,b.u1,b.v0,b.v1),color(b),paper,b.id==='stair'?.6:1.1);
}
for(const b of boxes.filter(b=>b.y>0&&b.u0<0&&b.u1>5))line([...rect(b.u0,b.u1,b.v0,b.v1),map([b.u0,b.v0])],accent,3,'7 4');
const walk=[[0,-6],[0,22],[-1.41,28],[-1.41,41.3],[4.7,41.3],[4.7,54.1],[0,54.1],[0,75.58],[8.2,75.58],[8.2,104.6],[0,104.6],[0,140]];
line(walk.map(map),paper,12);line(walk.map(map),teal,6);
line([[0,75.58],[5.86,75.58],[5.86,81.13],[-4.26,81.13],[-4.26,85.52],[2.6,85.52],[2.6,91.6],[1.66,94.3]].map(map),accent,4,'9 4');
line([[1.66,94.3],[2.6,98],[2.6,111.12],[5.54,111.12],[5.54,123.54],[2.6,123.54],[2.6,127.47],[14.66,127.47],[14.66,131.5],[2.3,131.5],[2.3,136.2]].map(map),accent,5,'9 4');
for(const [i,p] of [[1,[0,5]],[2,[0,41.3]],[3,[0,75.58]],[4,[1.65,94.3]],[5,[8.2,104.6]],[6,[0,125.5]]]){
  const [x,y]=map(p);c(x,y,17,i===4?accent:teal);t(x,y+7,i,19,paper,700,'middle');
}
for(const q of s.retail){const a=s.angle,dx=q.x-s.origin[0],dz=q.z-s.origin[1];const [x,y]=map([Math.cos(a)*dx-Math.sin(a)*dz,Math.sin(a)*dx+Math.cos(a)*dz]);c(x,y,8,paper);c(x,y,5,accent)}
emit('</g>');
for(const [p,str] of [[0,'NORTH'],[40.77,'40.8 m'],[75.58,'75.6 m'],[104.6,'104.6 m'],[133.713,'SOUTH']]){
  const [x]=map([0,p]);line([[x,796],[x,815]],ink,2);t(x,842,str,19,ink,600,'middle')
}
r(55,189,235,73,paper);t(72,216,'EAST ↑      10 m',17,ink,600);r(73,231,110,7,ink);r(128,231,55,7,blue);
r(55,718,486,61,paper);r(75,740,24,19,faint);t(107,757,'Kept',18);r(177,740,24,19,blue);t(209,757,'Replanned',18);c(348,749,6,accent);t(364,757,'Existing shop door',18);
t(50,912,'01    Narrow entry',26,ink,700);t(50,945,'5 m at the mouth. The west wall steps back at 7.7 m.');
t(642,912,'02    Dogleg at the bay',26,ink,700);t(642,945,'Two staggered corners leave 5.18 m clear.');
t(1222,912,'03    Stair court',26,ink,700);t(1222,945,'The walk turns east across 288.6 m².');
t(50,1002,'04    Roof approach',26,ink,700);t(50,1035,'A 24-step run turns back in two shorter flights.');
t(642,1002,'05    Bridge terrace',26,ink,700);t(642,1035,'The high walk crosses above the south lane.');
t(1222,1002,'06    South gateway',26,ink,700);t(1222,1035,'Two flights lead down from the +7.2 m deck.');
line([[46,1077],[1754,1077]],faint,2);
function section(x,title,v,scale,span,levels){
  const y=1403,X=u=>x+260+u*scale,Y=h=>y-h*scale;
  t(x,1130,title,23,ink,700);
  for(const b of boxes.filter(b=>b.v0<=v&&b.v1>v))r(X(b.u0),Y(b.h),(b.u1-b.u0)*scale,(b.h-b.y)*scale,color(b),paper);
  line([[x,y],[x+521,y]],ink,3);
  for(const [u,h,label] of levels)t(X(u),Y(h)-9,label,16,ink,600,'middle');
  const [a,b]=span;line([[X(a),1419],[X(a),1437],[X(b),1437],[X(b),1419]],teal,2);
  t(X((a+b)/2),1467,(b-a).toFixed(1)+' m',20,teal,700,'middle');
}
section(48,'At 34 m   /   First bend',34,14,[-4,1.18],[[-5,8,'8.0'],[8.3,14.3,'14.3']]);
section(641,'At 96 m   /   Workshop and landing',96,13.5,[4.2,12.2],[[1.9,7.2,'7.2'],[15.6,14.9,'14.9']]);
section(1230,'At 125 m   /   Bridge over the walk',125,7.15,[-4,4],[[11,32.3,'32.3'],[-2,10.5,'10.5']]);
emit('</svg>');
mkdirSync(root,{recursive:true});writeFileSync(join(root,'court.svg'),data.join('\n')+'\n');
execFileSync('rsvg-convert',['-o',join(root,'court.png'),join(root,'court.svg')]);
for(const f of ['survey','checks'])copyFileSync(join(dir,f+'.json'),join(root,f+'.json'));
for(const key of ['North','First','Turn','Stair','Roof','South'])copyFileSync(join(dir,'after/city-court'+key+'.png'),join(root,'court'+key+'.png'));
