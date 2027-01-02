// Same-scale measured plans for T-037. Run after arcade-home-plan.mjs.
// The wall lines and furnishings follow the existing artist-authored shells.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const base=fileURLToPath(new URL('../../research/arcade-home',import.meta.url));
const q=JSON.parse(readFileSync(base+'.json','utf8')),s=64;
const ink='#183447',deep='#0d635e',pale='#dbede7',clay='#ac5034',rose='#edc4a7',paper='#fffcf5',muted='#476275',dust='#e0e8e9',blue='#d7eaf0',amber='#f6c354',wood='#dfbf96',brass='#ae7c49';
const body=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1830 1370" width="1830" height="1370" role="img" aria-labelledby="name desc">
<title id="name">Two rented homes over working shops</title>
<desc id="desc">Same-scale second-floor plans for Thread Lane and Bencao Hall. The new dock reservation at Bencao is to the right of the central aisle. Both façades face the lower edge.</desc>
<defs><marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${deep}"/></marker></defs>`];
const add=x=>body.push(x);
function text(x,y,t,n=21,c=ink,w=400,a='start',space=0){
 add(`<text x="${x}" y="${y}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="${w}" font-size="${n}" fill="${c}" text-anchor="${a}" letter-spacing="${space}">${t}</text>`);
}
const rect=(x,y,w,h,fill,b='none',r=0,k=1)=>add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${b}" stroke-width="${k}"/>`);
const path=(d,c=ink,k=2,other='')=>add(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${k}" ${other}/>`);
rect(0,0,1830,1370,paper);
rect(0,0,1830,141,ink);
text(57,45,'CITY   /   08       •       HOUSING STUDY       /       T-037',19,'#a7d5c8',700,'start',2.2);
text(55,105,'Moving up above the arcade',48,paper,700);
text(1776,65,'SAME SCALE    /    LEVEL 2',19,'#a7d5c8',700,'end',1.6);
text(1776,105,'Both street fronts face down the page',23,paper,400,'end');
path('M1030 173V1217','#b7c8cb',1.5);
for(const [x,id,title,sub] of [[58,'01','Thread Lane','Tailor’s flat     /     One bedroom     /     '+q.area.thread.toFixed(1)+' m²'],[1080,'02','Bencao Hall','Arcade flat     /     Two bedrooms     /     '+q.area.arcade.toFixed(1)+' m²']]){
 text(x,204,id,26,clay,700);
 text(x+58,205,title,36,ink,700);
 text(x,244,sub,23,muted);
}
function draw(origin,top,z0){
 const X=x=>origin+s*x,Y=z=>top+s*(z-z0);
 const box=(x,z,w,h,c=wood,b='none',r=0)=>rect(X(x),Y(z),w*s,h*s,c,b,r,1.5);
 const mark=(x,z,t,n=18,c=ink)=>text(X(x),Y(z)+n*.33,t,n,c,600,'middle');
 const line=(p,c=ink,k=.098,attrs='')=>path('M'+p.map(([x,z])=>X(x)+' '+Y(z)).join('L'),c,k*s,attrs);
 const sash=(a,z,b)=>{line([[a,z],[b,z]],deep,.071);line([[a,z-.09],[b,z-.09]],deep,.024)};
 const stair=(x,z,w,l,n)=>{box(x,z,w,l,'#f1f5f4',muted);for(let i=1;i<n;i++)line([[x,z+l*i/n],[x+w,z+l*i/n]],muted,.024)};
 const bed=(x,z,w,h)=>{box(x,z,w,h,rose,brass,6);box(x+.095,z+.11,w-.19,.376,paper,'none',6);box(x+.04,z+.61,w-.08,.10,'#c8845a')};
 const dock=(x,z,w,h)=>{box(x,z,w,h,amber,clay,4);mark(x+w/2,z+h/2,'D',23)};
 const aim=(p)=>line(p,deep,.052,'stroke-dasharray="9 5" marker-end="url(#arrow)"');
 const dim=(l,r,z,t)=>{
  const y=Y(z);path('M'+X(l)+' '+(y+8)+'v-16v8H'+X(r)+'v-8v16',muted,1.3);
  rect((X(l)+X(r))/2-51,y-16,102,31,paper);mark((l+r)/2,z,t,18,muted);
 };
 return {X,Y,box,mark,line,sash,stair,bed,dock,aim,dim};
}
{
 const {X,Y,box,mark,line,sash,stair,bed,dock,aim,dim}=draw(511,325,-5.942);
 dim(-6.945,3.356,-6.50,'10.30 m');dim(3.356,6.998,-6.50,'3.64 m');
 box(-6.945,-5.942,10.301,7.701,'#f8f1e2');
 box(-6.945,-5.942,5.869,4.209,'#f6e6d9');
 box(-1.076,-5.942,4.432,2.702,blue);
 box(-6.945,1.759,10.301,1.83,pale);
 box(3.356,-5.942,3.642,9.531,dust);
 bed(-6.088,-5.513,2.388,2.321);mark(-4.9,-3.89,'Bedroom');
 box(-2.156,-3.586,.948,1.564);box(-.928,-5.865,.812,.846,'#fff',muted,5);
 box(2.458,-5.823,.864,1.465,'#acccd7',muted,4);
 mark(.04,-4.42,'Laundry',16);mark(2.15,-3.94,'Bath');
 box(-1.045,-3.147,2.418,.722);mark(.07,-2.8,'Kitchen',17);
 box(.099,-1.335,1.793,.813,wood,brass,7);mark(.99,-.91,'Table',16);
 box(-3.502,-1.517,2.094,.76,'#a5c4bd',deep,7);mark(-2.44,-1.14,'Living');
 box(-6.933,-.285,.455,1.95);
 add(`<g transform="translate(${X(-5.7)} ${Y(.328)}) rotate(78)">`);rect(-72.45,-24.68,144.9,49.36,wood,brass,3);add('</g>');
 box(-5.225,-.10,.58,.55,'#a5c4bd',deep,6);
 mark(-4.38,-.45,'Desk B');box(-6.912,1.976,.752,1.287,dust,muted);
 stair(3.574,-2.42,1.692,3.87,13);stair(5.274,-2.42,1.706,3.87,13);
 mark(5.25,-3.49,'Half landing');mark(5.2,2.55,'Stair landing');
 mark(5.18,-5.17,'Service wall',17,muted);
 line([[-6.945,3.589],[-6.945,-5.942],[6.998,-5.942],[6.998,3.589]]);
 line([[3.459,-5.942],[3.459,1.538]]);line([[3.562,-4.518],[6.998,-4.518]]);
 line([[-6.94,-1.733],[-5.166,-1.733]]);line([[-2.985,-1.733],[-1.076,-1.733],[-1.076,-3.928]]);
 line([[-1.076,-5.678],[-1.076,-5.94]]);line([[1.132,-5.942],[1.132,-3.24],[-1.003,-3.24]]);line([[2.844,-3.24],[3.34,-3.24]]);
 sash(-6.94,1.744,.854);sash(2.959,1.744,3.356);line([[-6.94,3.516],[6.998,3.516]],muted,.065);
 line([[5.26,1.495],[6.998,1.495]],muted,.052);
 dock(-3.45,1.935,2.4,1.05);mark(1.06,2.52,'Balcony');
 aim([[-4.934,.172],[-6.37,3.73]]);mark(-4.47,4.04,'Sewing room across the lane',18,deep);
}
{
 const {box,mark,line,sash,stair,dock,aim,dim}=draw(1416,325,-13.818);
 const r=q.area.inner/2;
 dim(-r,r,-14.375,'9.09 m');
 box(-r,-13.818,2*r,13.818,'#f8f1e2');
 box(-r,-13.818,2*r,3.995,'#f6e6d9');
 box(-1.04,-13.818,2.08,2.189,blue);
 box(-1.04,-11.629,2.08,1.806,'#f8f1e2');
 box(-r,-9.737,r-1.379,7.061,dust);
 box(-r,-1.24,2*r,1.24,pale);
 box(-.35,-10.684,1,9.954,'#cfe6da');
 for(const [side,z,w] of [[-1,-12.405,1.75],[1,-12.713,1.185]]){
   box(side*3.29-1.03,z-w/2,2.06,w,rose,brass,5);
   box(side*4.404-.0665,z-w/2-.055,.133,w+.11,brass);
   for(const j of side<0?[-1,1]:[0])box(side*3.997-.2,z+j*.374-.327,.4,.654,paper,'none',4);
   box(side*3.58-.065,z-w/2,.13,w,'#c8845a');
 }
 box(3.886,-11.2655,.594,1.343,wood,brass,3);box(3.387,-10.739,.44,.44,'#a5c4bd',deep,5);
 box(-4.51,-10.95,.6,1.07);
 mark(-2.57,-10.62,'Double',18);mark(2.49,-10.62,'Single',18);
 mark(0,-12.62,'Bath',18);
 stair(-4.53,-8.087,1.497,3.251,12);stair(-2.97,-8.087,1.497,3.251,12);
 mark(-3.006,-8.87,'Half landing',17);mark(-3.025,-3.62,'Private stair',18);
 box(-1.309,-9.48,.447,4.68,wood);box(3.762,-9.502,.76,4.379,wood);
 box(3.935,-6.326,.46,.65,blue,muted);box(3.92,-8.24,.491,.928,muted);
 mark(2.35,-8.71,'Galley');
 box(1.64,-7.747,.844,1.672,wood,brass,6);
 for(let x of [1.21,2.43])for(let z of [-7.55,-6.71])box(x,z,.468,.486,'#a5c4bd',deep,6);
 mark(2.072,-5.59,'Dining');
 box(1.32,-4.696,2.735,2.761,'#f1dac5');
 box(3.442,-4.533,.982,2.401,'#a5c4bd',deep,6);
 for(let [u,v,w] of [[2.582,-3.125,.905],[2.959,-3.96,.603]])box(u-w/2,v-w/2,w,w,wood,brass,28);
 mark(2.996,-1.919,'Sitting room',17);
 box(-4.317,-1.969,2.773,.606,wood,brass,3);
 box(-3.179,-2.46,.498,.5,'#a5c4bd',deep,5);
 line([[-r,0],[-r,-13.818],[r,-13.818],[r,0]]);
 for(let k of [-1,1]){
   line([[k*r,-9.823],[k*1.039,-9.823],[k*1.039,-9.905]]);
   line([[k*1.039,-11.488],[k*1.039,-13.818]]);
   line([[k*1.039,-11.629],[k*.55,-11.629]]);
   sash(k*1.104,-13.818,k*3.795);
 }
 line([[-r,-9.657],[-1.452,-9.657],[-1.452,-4.415]]);
 line([[-r,-2.745],[-1.452,-2.745],[-1.452,-2.785]]);
 line([[-r,-.105],[r,-.105]],clay,.066);sash(-r,-1.243,-.65);sash(.95,-1.243,r);
 for(let x of [-4.41,-1.461,1.589,4.41])box(x-.148,-.32,.296,.32,clay);
 mark(-1.996,-2.23,'Desk',15);
 mark(2.97,-.717,'Loggia',17);
 aim([[-2.93,-2.28],[-2.93,.162]]);
 mark(-.44,.35,'Camellia delivery street',18,deep);
 dock(q.candidate.cx-.525,q.candidate.cz-1.2,1.05,2.4);
}
path('M58 1010H964','#b7c8cb',1.5);
text(58,1056,'WHAT CHANGES UPSTAIRS',17,clay,700,'start',1.6);
text(58,1104,'A second bedroom with its own study desk.',27,ink,600);
text(58,1145,'Bencao adds 12 m² inside. Its desk looks between two screens.',22,muted);
text(58,1180,'The proposed bay crosses the rug edge, clear of the 1 m aisle.',22,muted);
path('M58 1250H1776','#b7c8cb',1.5);
rect(58,1282,36,36,amber,clay,4);
text(76,1308,'D',21,ink,700,'middle');text(108,1307,'Dock   2.40 × 1.05 m',20,ink,600);
rect(373,1282,36,36,'#cfe6da');text(424,1307,'Clear aisle',20);
path('M568 1300H630',deep,3,'stroke-dasharray="8 5" marker-end="url(#arrow)"');text(646,1307,'Desk view',20);
text(800,1307,'Left   Existing bay',20,muted);text(1015,1307,'Right   Proposed bay',20,muted);
for(let i=0;i<5;i++)rect(1421+i*s,1291,s,16,i%2===0?ink:paper,ink);
text(1421,1281,'0',18,ink,400,'middle');text(1485,1281,'1',18,ink,400,'middle');
text(1741,1281,'5 m',18,ink,400,'middle');
add('</svg>');
writeFileSync(base+'.svg',body.join('\n')+'\n');
execFileSync('rsvg-convert',[base+'.svg','-o',base+'.png']);
