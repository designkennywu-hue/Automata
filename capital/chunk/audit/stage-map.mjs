// Render the three orthographic projections and City crossing ledger.
// No scene, drawing order, material or camera changes.
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {deflateSync,crc32} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {src,json} from './idle-city-base.mjs';
import assert from 'node:assert/strict';
const biome=process.argv[2],city=biome==='city',root='/tmp/astra-b42/'+biome,out=src+'/chunk/shots/'+biome+'/B42';
const sheet=json(root+'/planes.json'),views=json(out+'/cameras.json');
assert.equal(sheet.hash,views.hash);
const ink='#142f42',steel='#456174',fire='#cc482e',teal='#007665',navy='#164b76',white='#ffffff',cream='#f9f8f2';
const text=(x,y,s,size=24,color=ink,bold=0,align='start')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold?700:400}" text-anchor="${align}" fill="${color}">${s}</text>`;
const rect=(x,y,w,h,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`;
const line=(x,y,u,v,c,w=2)=>`<path d="M${x},${y}L${u},${v}" stroke="${c}" stroke-width="${w}"/>`;
const dot=(x,y,r,c,edge=white,b=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="${b}"/>`;
function output(name,w,h,svg){
 const file=root+'/'+name+'.svg';
 write(file,`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" font-family="Helvetica Neue,Arial,sans-serif" width="${w}" height="${h}">${rect(0,0,w,h,cream)}${svg}</svg>`);
 execFileSync('rsvg-convert',['-o',out+'/'+name+'.png',file]);
}
const u32=x=>{const b=Buffer.alloc(4);b.writeUInt32BE(x);return b};
function chunk(id,data){const bytes=Buffer.concat([Buffer.from(id),data]);return Buffer.concat([u32(data.length),bytes,u32(crc32(bytes))])}
const fill=['#f3f0e8','#e5e1d6','#cc8e59','#92b699','#cbd2ce','#abc0c6','#7699ad','#426886','#173952'];
const colors=fill.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)));
function raster({slug,nx,ny}){
 const tag=read(root+'/'+slug+'.id'),b=read(root+'/'+slug+'.top'),top=new Float32Array(b.buffer,b.byteOffset,nx*ny);
 const dat=Buffer.alloc(ny*(nx*3+1));let i=0,k=0;
 for(let z=0;z<ny;z++){
  dat[k++]=0;
  for(let x=0;x<nx;x++,i++){
   const h=top[i]-10,t=tag[i];
   const id=t===4?(h<1.7?4:h<12?5:h<36?6:h<90?7:8):t;
   const shade=t>1&&x&&z?Math.max(-27,Math.min(15,(2*top[i]-top[i-1]-top[i-nx])*2)):0;
   for(const c of colors[id])dat[k++]=Math.round(Math.max(0,Math.min(255,c+shade)));
  }
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u32(nx),u32(ny),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(dat)),chunk('IEND',Buffer.alloc(0))]).toString('base64');
}
const [M,A,B]=sheet.output;
const W=2460,H=2080;
const head=(title,hint)=>rect(0,0,W,158,ink)+text(56,46,'WORLD SURVEY     /     K–02     •     SEED 08     /     B41 AS BUILT',21,'#9ee2cf',1)+text(54,121,title,59,white,1)+text(W-52,110,hint,27,white,0,'end');
const location=(p,x,y,w)=>{const m=w/p.w;return {x,y,w,m,h:m*p.h,X:u=>x+(u-p.x)*m,Z:v=>y+(v-p.z)*m}};
function picture(p,t){
 return rect(t.x-2,t.y-2,t.w+4,t.h+4,'#b4c1c5')+`<image x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" xlink:href="data:image/png;base64,${raster(p)}"/>`;
}
function scale(t,dist){
 const {x,y,h,m}=t,w=m*dist;
 return rect(x+12,y+h-69,w+140,55,white)+rect(x+28,y+h-40,w,6,ink)+rect(x+28,y+h-48,3,14,ink)+rect(x+26+w,y+h-48,3,14,ink)+text(x+w+39,y+h-32,dist+' m',22,ink,1);
}
const cityData=city&&json(out+'/court.json');
function over(t){
 const {X,Z}=t;
 let s='';
 for(const r of cityData.reports){
  const a=r.start,b=r.end;
  const point=d=>[X(a[0]+(b[0]-a[0])*d/r.length),Z(a[1]+(b[1]-a[1])*d/r.length)];
  s+=line(...point(0),...point(r.length),white,8);
  r.trace.forEach(([code,d],i)=>s+=line(...point(d),...point(r.trace[i+1]?.[1]??r.length),code>1?teal:fire,5));
 }
 return s;
}
const frame=location(M,55,205,city?1565:1360),R=city?1680:1480,L=W-R-54;
let s=head(city?'City   /   Streets and open ground':'Garrison Wall   /   Two sides of the wall',city?'2.16 × 2.24 km     •     north up':'5 × 6 km     •     north up');
s+=picture(M,frame);
for(const [j,p] of [A,B].entries()){
 const T=location(p,R,274+j*827,Math.min(L,693*p.w/p.h));
 const title=city?['A    North campuses','B    Southeast edge'][j]:['A    Gate to dome','B    Valley floor and rims'][j];
 s+=text(R,T.y-24,title,35,ink,1)+picture(p,T);
 if(city)s+=`<clipPath id="p${j}">${rect(T.x,T.y,T.w,T.h,white)}</clipPath><g clip-path="url(#p${j})">${over(T)}</g>`;
 s+=scale(T,100);
 const {X,Z,m}=frame,x=X(p.x),y=Z(p.z);
 s+=rect(x,y,p.w*m,p.h*m,'none','stroke="white" stroke-width="7"')+rect(x,y,p.w*m,p.h*m,'none','stroke="'+teal+'" stroke-width="4"')+rect(x-1,y-1,43,43,teal)+text(x+20,y+30,j?'B':'A',27,white,1,'middle');
 s+=text(R,T.y+T.h+40,city?['Original Plan A routes through cells 24 and 25','Original service lanes over the later edge scheme'][j]:['The gate changes locally. The large blocks continue on either side.','A long straight shaft divides two continuous high shoulders.'][j],23,steel);
}
for(const [i,q] of views.shots.entries()){
 if(!i)continue;
 const x=frame.X(q.x),y=frame.Z(q.z),a=-q.yaw*Math.PI/180,c=i<=2?navy:i<=5?fire:ink;
 s+=line(x,y,x+Math.sin(a)*44,y-Math.cos(a)*44,white,11)+line(x,y,x+Math.sin(a)*44,y-Math.cos(a)*44,c,6)+dot(x,y,19,c,white,3)+text(x,y+8,i,23,white,1,'middle');
}
s+=scale(frame,500);
const tags=[[2,'Street / deck'],[3,'Plants'],[5,'2–12 m'],[6,'12–36 m'],[7,'36–90 m'],[8,'90 m +']];
tags.forEach(([n,k],i)=>s+=rect(55+240*i,1890,36,27,fill[n])+text(102+240*i,1913,k,24,ink,1));
s+=text(55,1966,'1–2   Skyline       3–5   Road       6–8   Ground         /         Stems show direction. Heights above Y = 10 m.',26,ink,1);
s+=text(55,2017,'Topmost static surfaces at '+M.unit+' m per sample, insets 0.5 m. Overhead decks hide streets below. Small props and vehicles omitted.',23,steel);
if(city)s+=rect(R,1890,36,26,teal)+text(R+51,1912,'4 m clear',24,ink,1)+rect(R+229,1890,36,26,fire)+text(R+278,1912,'Blocked',24,ink,1)+text(R,1966,'Sampled at ground level on the original axes.',23,steel)+text(R,2017,'A clear stretch alone does not prove a street.',23,steel);
output('map',W,H,s);
if(!city)process.exit(0);

const cross=json(out+'/crossings.json'),net=json(root+'/network.json');
assert.equal(cross.hash,sheet.hash);
const {rows,stats:q}=cross;
let cs=head('City   /   Crossing faults','Painted approaches     •     both ends of 82 streets');
const t=location({x:-1020,z:5730,w:1850,h:2140},52,200,1525),{X,Z}=t;
cs+=rect(t.x,t.y,t.w,t.h,'#edf0e9');
const pts=p=>p.map(([x,z])=>X(x)+','+Z(z)).join(' ');
for(const {lot} of net.cells)cs+=`<polygon points="${pts(lot)}" fill="#fffefa" stroke="#bac6c3" stroke-width="1"/>`;
for(const {p,kind} of net.roads)cs+=`<polyline points="${pts(p)}" fill="none" stroke="${kind==='main'?'#bccbd1':'#d2dcdf'}" stroke-width="${(kind==='main'?50:27.6)*t.m}"/>`;
const nodes=new Map();
for(const e of rows){
 const col=e.centreMatch===0?'#ad2742':e.offset>.01?'#be650a':navy;
 for(const h of e.ends){
  const x=X(h.outer[0]),z=Z(h.outer[1]);
  cs+=line(x,z,X(h.inner[0]),Z(h.inner[1]),col,5);
  cs+=dot(x,z,4.9,h.ramp>0?teal:col,white,1);
  if(h.pavementOrRamp<95)cs+=dot(x,z,12,'none',ink,3);
 }
 nodes.set(e.i,e.base);
}
for(const [id,[x,z]] of nodes){
 cs+=dot(X(x),Z(z),14,ink,white,1.6)+text(X(x),Z(z)+6,id,16,white,1,'middle');
}
cs+=scale(t,250);
const x=1640;
cs+=text(x,274,'No approach meets 95% at both kerbs',36,ink,1);
for(const [j,[color,count,label]] of [
 ['#ad2742',q.split,'Pairs with no overlap at the road axis'],
 ['#be650a',q.offset-q.split,'Pairs with only partial overlap'],
 [navy,q.arms-q.offset,'Aligned pairs with raised kerbs'],
 [teal,q.partial,'Outer ends with some dropped kerb'],
 [ink,nodes.size,'Nodes, labelled by generator ID']
].entries()){
 const y=360+j*67;
 cs+=dot(x+11,y-9,10,color)+text(x+40,y,count,32,color,1)+text(x+110,y,label,26,ink);
}
cs+=text(x,740,'How to read this map',31,ink,1);
for(const [i,l] of ['Each coloured segment follows one painted half.','Dots mark its pavement end. A gap in the middle','shows a median. The ring at node 4 marks the','uncertain landing on the arm towards node 51.','Find an arm by its two node numbers in the ledger.'].entries())cs+=text(x,795+i*39,l,25,steel);
cs+=text(x,1064,'Print island   /   node 25',33,ink,1);
for(const [a,e] of rows.filter(e=>e.arm).sort((a,b)=>b.arm.localeCompare(a.arm)).entries()){
 const y=1134+a*257,start=Math.min(...e.ends.map(h=>h.lo),e.arm==='N'?40.02:35.25)-.4;
 const sc=u=>x+185+(u-start)*50;
 cs+=text(x,y,(e.arm==='N'?'North  ':'East  ')+e.id+'     /     '+e.offset.toFixed(2)+' m stagger',26,ink,1);
 const u=e.arm==='N'?41.92:37.15;
 for(const [k,h] of e.ends.entries()){
  const base=y+32+k*62;
  cs+=text(x,base+24,'Side '+(k?'+':'−'),22,steel,1)+rect(sc(h.lo),base,(h.hi-h.lo)*50,28,fire);
  cs+=rect(sc(Math.max(u-1.9,h.lo)),base,Math.max(0,Math.min(u+1.9,h.hi)-Math.max(u-1.9,h.lo))*50,28,teal);
  cs+=text(W-72,base+24,h.islandRamp.toFixed(1)+'%',24,ink,1,'end');
 }
 cs+=rect(sc(u-1.9),y+20,190,116,'none','stroke="'+teal+'" stroke-width="3"');
}
for(const [i,l] of ['Outline   3.80 m island opening','Bars   3.64 m of paint along each street','Green   overlap with the island ramp','Station increases to the right, away from node 25.'].entries())cs+=text(x,1660+i*43,l,25,steel,i===2);
cs+=text(x,1930,'Static geometry only. Traffic is uncontrolled.',25,ink,1);
cs+=text(55,2026,'Ground network     /     Each direction in crossings.md gives world coordinates and both kerb and island tests. No speed or safety inference.',25,steel);
output('crossings',W,H,cs);
