// T-084. This draws the existing ground layer and a proposal only.
// World east is right. In the detail, north road chainage increases up.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {hold,json} from './idle-city-base.mjs';
hold();
const q=json('research/viaduct-survey.json'),f=json('research/viaduct-fit.json'),A=f.kiosk;
const [X,Z]=q.origin,[N,E]=[q.ground[1],q.ground[2]];
assert.deepEqual(q.origin,f.origin.map(t=>+t.toFixed(5)));
assert.equal(q.columns.length,33);
assert.deepEqual([N.arm,E.arm],['N','E']);
assert.deepEqual([f.crossings.N.u,f.crossings.E.u],[41.92,37.15]);
assert.deepEqual(A.waiting.bounds,[37.8,39.96,-3.5,-.6]);
const c={ink:'#142f3d',blue:'#176179',green:'#006b54',muted:'#44616a',paper:'#f7f5ee',fog:'#e4ede8',white:'#fffefa',
 stone:'#aec0bb',road:'#ced9d9',through:'#e3ada0',car:'#a04031',island:'#a2cbb3',shop:'#ffac32',post:'#233c47',steel:'#50717c',gold:'#ffc258'};
const W=2760,H=1840,s=[],put=x=>s.push(x),D=x=>+x.toFixed(2);
const text=(x,y,t,n=25,fill=c.ink,b=500,a='start',extra='')=>put('<text x="'+D(x)+'" y="'+D(y)+'" font-size="'+n+'" fill="'+fill+'" font-weight="'+b+'" text-anchor="'+a+'" '+extra+'>'+t.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>');
const cap=(x,y,t,col=c.muted,size=21)=>text(x,y,t,size,col,700,'start','letter-spacing="2"');
const mid=(x,y,t,n=23,col=c.ink,b=700)=>text(x,y,t,n,col,b,'middle');
const rect=(x,y,w,h,col,st='none',d=1)=>put('<rect x="'+D(x)+'" y="'+D(y)+'" width="'+D(w)+'" height="'+D(h)+'" fill="'+col+'" stroke="'+st+'" stroke-width="'+d+'"/>');
const pts=p=>p.map(a=>a.map(D).join(',')).join(' ');
const poly=(p,col,st='none',d=1)=>put('<polygon points="'+pts(p)+'" fill="'+col+'" stroke="'+st+'" stroke-width="'+d+'"/>');
const path=(p,col,d=2,dash='none')=>put('<polyline points="'+pts(p)+'" fill="none" stroke="'+col+'" stroke-width="'+d+'" stroke-dasharray="'+dash+'" stroke-linejoin="round"/>');
const line=(x,y,X,Y,col,d=2,dash)=>path([[x,y],[X,Y]],col,d,dash);
const dot=(x,y,r,col,st='none',d=2)=>put('<circle cx="'+D(x)+'" cy="'+D(y)+'" r="'+r+'" fill="'+col+'" stroke="'+st+'" stroke-width="'+d+'"/>');
function number(x,y,t,col=c.ink){dot(x,y,20,col,c.white,3);mid(x,y+8,t,23,c.white)}
const corners=(a,b,e,g)=>[[a,e],[a,g],[b,g],[b,e]];
const axis=(r,u,v)=>[X+u*r.axis[0]-v*r.axis[1],Z+u*r.axis[1]+v*r.axis[0]];
function arrow(a,b,col,w=4,h=14){
 path([a,b],col,w);
 const [x,y]=b,t=Math.atan2(y-a[1],x-a[0]);
 poly([b,...[-1,1].map(k=>[x-h*Math.cos(t+k*.52),y-h*Math.sin(t+k*.52)])],col);
}
put('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" font-family="Helvetica Neue, Arial, sans-serif">');
rect(0,0,W,H,c.paper);rect(0,0,W,178,c.ink);
cap(58,51,'CITY    /    HUB 25      +      GROUND PLAN    /    08',c.gold,22);
text(55,131,'The night edition',70,c.white,750);
text(790,81,'A print stall on the north island gives the dark junction a destination.',35,c.white,600);
text(790,131,'Cross to collect a proof, then carry it around the corner to the Press delivery door.',29,'#c3ddd8',400);
text(2695,52,'T–084',22,c.gold,700,'end');
const headers=['01    The ground today','02    Two protected crossings','03    The counter and refuge'];
for(const [i,x] of [52,948,1844].entries()){
 text(x,245,headers[i],38,c.ink,750);
 text(x,284,['Half-crossings stop at raised islands.','Proposed stops hold traffic clear of the walk.','North island rotated to the road axis.'][i],25,c.muted);
}
function plan(x0,y0,study){
 const n=852,k=6.36;
 const xy=([x,z])=>[x0+n/2+(x-X)*k,y0+n/2+(z-Z)*k];
 const at=(r,u,v)=>xy(axis(r,u,v));
 const band=(r,a,b,l,h,col,st='none',w=1)=>poly(corners(a,b,l,h).map(([u,v])=>at(r,u,v)),col,st,w);
 const stripe=(r,a,b,l,h,col)=>{for(let v=l;v<h;v+=1.15)band(r,a,b,v,Math.min(h,v+.56),col)};
 const clip='site'+x0;
 put('<clipPath id="'+clip+'"><rect x="'+x0+'" y="'+y0+'" width="'+n+'" height="'+n+'"/></clipPath><g clip-path="url(#'+clip+')">');
 rect(x0,y0,n,n,c.road);
 for(const a of q.kerbs.runs){
  const right=a.corner.includes('E'),down=a.corner.includes('S');
  const p=a.points.map(xy);
  poly([...p,[x0+(right?n+300:-300),y0+(down?n+300:-300)]],c.fog);
  path(p,c.white,3);
 }
 for(const [i,x,z,ang,b,d] of q.plots){
   const t=Math.cos(ang),u=Math.sin(ang);
   poly(corners(-b/2,b/2,-d/2,d/2).map(([p,q])=>xy([x+p*t+q*u,z-p*u+q*t])),c.stone,c.white,1.5);
 }
 for(const r of q.ground){
  for(const side of [-1,1])band(r,0,88,side*8.25,side*18.15,c.through);
 }
 for(const r of q.ground){
  for(const a of r.channels){
   const v=a.offset*(r.vertices[0]===25?1:-1),dir=a.dir*(r.vertices[0]===25?1:-1);
   path([at(r,0,v),at(r,83,v)],'#b96859',1.35,'7 6');
   for(const u of [24,52])arrow(at(r,u-1.3*dir,v),at(r,u+1.3*dir,v),c.car,2.6,11);
  }
  band(r,34,84,-7,7,c.island,c.white,2);
  for(const j of r.median.furniture){
   if(study&&f.crossings.N.hedges.includes(j.id))continue;
   const [x,y,z,a,b,h,d]=j.pose,t=Math.cos(a),u=Math.sin(a);
   poly(corners(-b/2,b/2,-d/2,d/2).map(([p,q])=>xy([x+p*t+q*u,z-p*u+q*t])),j.mesh==='car'?'#697f87':h>1.5?'#5d928d':'#6ea287');
  }
  const cr=study&&f.crossings[r.arm];
  if(cr){
   const a=cr.u-1.90,b=cr.u+1.90;
   band(r,a,b,-28,28,c.white);
   stripe(r,a,b,-25,-7,c.green);stripe(r,a,b,7,25,c.green);
   for(const l of cr.landings)poly(l.corners.map(xy),'#bfe1ce',c.green);
   for(const sig of cr.signals)dot(...xy(sig.xz),5.5,c.shop,c.ink,2.5);
  }else for(const h of r.crossings){
   const [u,U]=h.stripe,v=h.vSide;
   stripe(r,u,U,v===1?7:-25,v===1?25:-7,c.white);
   if(!study&&['N','E'].includes(r.arm))path([at(r,h.centre,v*6),at(r,h.centre,v*25)],c.blue,2.2,'6 4');
  }
 }
 for(const t of q.columns){
   const [x,z]=t.position,[b,d]=t.foot??t.shaft,a=t.yaw;
   poly(corners(-b/2,b/2,-d/2,d/2).map(([u,v])=>xy([x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)])),c.post,c.white,1.3);
 }
 const label=(x,y,t,color=c.ink)=>{
   const wid=t.length*12.9+28;
   rect(x-wid/2,y-23,wid,35,c.white);
   mid(x,y+2,t,21,color);
 };
 const [ox,oy]=xy([X,Z]);
 if(study){
  const r=[axis(N,41.92,-27.5),axis(N,41.92,0),...f.routes.NE,axis(E,37.15,0),...f.routes.Press].map(xy);
  path(r,c.white,11);path(r,c.green,5.2);
  for(const a of [at(N,41.92,-27.5),xy(f.routes.Press.at(-1))])dot(...a,9,c.green,c.white,3);
  for(const side of [-1,1])arrow(at(N,41.92,side*14-1),at(N,41.92,side*14+1),c.green,4,14);
  arrow(at(E,37.15,12),at(E,37.15,15),c.green,4,14);
  poly(A.corners.map(xy),c.shop,c.ink,2);
  const [jx,jy]=xy(A.center);
  line(jx,jy+6,jx,jy+46,c.ink,2);label(jx,jy+70,'Print stall');
  const [dx,dy]=r.at(-1);line(dx-4,dy,dx-74,dy,c.ink);label(dx-126,dy+6,'Press');
  number(ox,oy,'1');number(...at(N,41.92,-27.5),'2');number(...at(E,37.15,4.5),'3');
  for(const [i,j] of [[0,21],[29,34],[43.82,51]])path([at(N,i,-.65),at(N,j,-.65)],c.ink,1.8,'7 7');
  label(...at(N,53,-.65),'A′');label(ox-45,oy+13,'A');
 }else{
  label(...at(N,51,0),'2.86 m offset',c.car);
  label(...at(E,42,14),'5.48 m offset',c.car);
  label(...at(West,50,0),'West');label(...at(South,48,0),'South');
  const fan=[-4,32,68].map(a=>xy([X-Math.sin(a*Math.PI/180)*29,Z-Math.cos(a*Math.PI/180)*29]));
  for(const j of [0,2])path([[ox,oy],fan[j]],c.ink,1.8,'5 6');
  number(ox,oy,'1');label(ox,oy+51,'B1 eye');
 }
 arrow([x0+37,y0+76],[x0+37,y0+33],c.ink,3,16);mid(x0+37,y0+25,'N',20);
 rect(x0+19,y0+n-54,193,40,c.white);
 line(x0+27,y0+n-33,x0+27+20*k,y0+n-33,c.ink,5);
 for(const i of [0,10,20])line(x0+27+i*k,y0+n-41,x0+27+i*k,y0+n-25,c.ink,3);
 text(x0+160,y0+n-26,'20 m',18,c.ink,700);
 put('</g>');rect(x0,y0,n,n,'none',c.stone,1.5);
}
const West=q.ground[0],South=q.ground[3];
plan(52,310,false);plan(948,310,true);
function detail(){
 const x=2270,y=919,k=44;
 const p=(u,v)=>[x+k*v,y-k*(u-35)];
 const area=([u,U,v,V],t,outline='none',d=1)=>rect(x+k*v,y-k*(U-35),(V-v)*k,(U-u)*k,t,outline,d);
 rect(1844,310,852,852,c.road);
 area([34,48.84,-7,7],c.island,c.ink,2);
 area([34.5,48.84,-6.5,6.5],'#cfe6d1',c.green,1);
 for(const side of [-1,1]){
  const a=side*8.25,b=side*9.68;
  area([33,48.84,Math.min(a,b),Math.max(a,b)],c.through);
  for(let j=0;j<2;j++)area([44.3,48.82,side*(5.9-1.2*j)-.35,side*(5.9-1.2*j)+.35],'#81ab90');
  for(let j=0;j<3;j++)area([34.1,34.45,side*(1.2+j*2.4)-.53,side*(1.2+j*2.4)+.53],c.shop);
 }
 const T=q.columns.find(t=>t.id===13476);
 const local=([a,b])=>p((a-X)*f.axes.N[0]+(b-Z)*f.axes.N[1],(b-Z)*f.axes.N[0]-(a-X)*f.axes.N[1]);
 const pier=(dims,fill)=>poly(corners(-dims[0]/2,dims[0]/2,-dims[1]/2,dims[1]/2).map(([a,b])=>local([T.position[0]+a*Math.cos(T.yaw)+b*Math.sin(T.yaw),T.position[1]-a*Math.sin(T.yaw)+b*Math.cos(T.yaw)])),fill,c.white,2);
 pier(T.foot??T.shaft,c.steel);pier(T.shaft,c.ink);
 text(2010,394,'Keep pier 13476',24,c.ink,700);line(2200,389,2260,398,c.ink,2);
 area([40.02,43.82,-9.68,9.68],c.white);
 for(const v of [-9.5,-8.5,-7.5,7,8,9])area([40.02,43.82,v,v+.42],'#77bba7');
 area([37.7,40.02,-6.5,6.5],'#b3dbce');
 for(const a of A.aisles)area(a.bounds,'#b1d3b8',c.green,1);
 area(A.waiting.bounds,'#e5f1e6',c.green,2);
 const [x1,y1]=p(38.88,-2.05);
 dot(x1,y1,1.07*k,'none',c.green,1.6);
 mid(x1,y1+6,'WAIT',19,c.green);
 const [x2,y2]=p(41.92,0);
 arrow([1870,y2],[2670,y2],c.green,6,24);
 path([[x1,y2],[x1,y1-45]],c.green,4);
 mid(x,y2-28,'3.80 m flush passage',27,c.green);
 mid(x+129,y2+46,'To the Press   →',23,c.green);
 for(const sig of f.crossings.N.signals.filter(t=>Math.abs(t.v)<7)){
   dot(...p(sig.u,sig.v),10,c.gold,c.ink,3);
 }
 area([35,37.7,-3.86,2.56],c.shop,c.ink,3);
 area([37.25,37.7,-3.86,2.56],c.ink);
 area([35.02,35.13,-3.7,2.4],c.white);
 for(const v of [-2.05,.65])dot(...p(37.48,v),6,c.gold,c.white);
 mid(x-.65*k,y-62,'PRINT',28,c.ink);
 mid(x-.65*k,y-26,'6.42 × 2.70 m',21);
 mid(...p(36,-5.18),'2.64 m',22,c.green);
 mid(...p(36,4.53),'3.94 m',22,c.green);
 text(2281,726,'2.90 × 2.16 m',22,c.ink,650);text(2281,756,'collection bay',21,c.muted);
 rect(1844,966,852,196,c.white);
 cap(1872,1006,'SOUTH FACE    /    NORTH COUNTER',c.green,18);
 text(1872,1049,'A backlit proof faces traffic. Two hooded lamps light',24);
 text(1872,1081,'the counter and the waiting bay. Keep both side paths',24);
 text(1872,1113,'clear. Pull six hedge blocks back from the cut.',24);
 rect(1844,310,852,852,'none',c.stone,1.5);
}
detail();
const legend=[[52,c.through,'Moving traffic'],[355,c.island,'Island'],[556,c.fog,'Pavement / parcels'],[948,c.post,'Support'],[1188,c.green,'Ground bot'],[1462,c.shop,'Kiosk / signals']];
for(const [x,col,label] of legend){rect(x,1194,33,23,col,c.muted);text(x+46,1215,label,23,c.ink,600)}
text(1844,1215,'Level the side aisles and the collection bay with the walk.',23,c.muted);
line(52,1254,2696,1254,c.stone);
function section(){
 const x=70,y=1730,k=15.1,p=(u,z)=>[x+u*k,y-(z-10.02)*k];
 cap(52,1300,'A–A′    /    NORTH ISLAND     ·     SAME SCALE ON BOTH AXES');
 const surfaces=f.sectionTop;
 for(const hi of [false,true]){
   const up=[],lo=[];
   for(const [i,[u,,,z]] of f.section.entries()){
     const plane=surfaces[i][1].filter(h=>hi?h>28:h<28);
     if(!plane.length)continue;
     const base=z.filter(h=>hi?h>28:h<28);
     if(!base.length)continue;
     lo.push(p(u,Math.min(...base)));up.push(p(u,Math.max(...plane)));
   }
   poly([...up,...lo.reverse()],c.steel,c.ink,1.8);
   path(up,c.ink,4);
 }
 for(const [u,parts] of f.sectionSolids)for(const [id,l,h] of parts)if(l>15&&h<36){
   const [a,b]=p(u,h);rect(a,b,k/4+.1,(h-l)*k,c.steel);
 }
 rect(x,y,51*k,16,c.stone);line(x,y,x+51*k,y,c.ink,2.4);
 for(const [l,h] of [[34,37.7],[43.82,51]])rect(p(l,0)[0],p(0,10.30)[1],(h-l)*k,.28*k,c.green);
 const [a,b]=p(35,13.4);rect(a,b,2.7*k,3.1*k,c.shop,c.ink,2);
 line(a,b,a+2.7*k,b,c.ink,5);
 dot(...p(0,11.72),5,c.ink);
 line(...p(0,11.72),...p(35,12.3),c.green,2,'8 6');
 for(const [u,h,bottom] of [[4,17.70,10.02],[32,33.14,10.30]]){
   const [X,Y]=p(u,h),[,Y2]=p(u,bottom);
   line(X,Y,X,Y2,c.blue,2);for(const v of [Y,Y2])line(X-7,v,X+7,v,c.blue,3);
   text(X+12,(Y+Y2)/2-3,(h-bottom).toFixed(2)+' m',23,c.blue,700);
 }
 text(74,1415,'Upper roadway',21,c.muted,650);
 text(72,1548,'Lower deck',21,c.muted,650);
 text(662,1652,'3.10 m kiosk',21,c.ink,650);line(649,1652,a+18,b,c.ink);
 for(const [u,t] of [[0,'0'],[10,'10'],[20,'20'],[30,'30'],[40,'40'],[50,'50 m']])mid(p(u,0)[0],1776,t,20,c.muted);
 text(52,1812,'Section follows the sign, 0.65 m west of the road axis.',21,c.muted);
}
section();
line(899,1296,899,1799,c.stone);
cap(949,1300,'CROSSING WORKS     /     PLAN ONLY');
const notes=[
 ['Keep all lanes and supports','Each 50 m arm has three active tracks per direction.','No vehicles park or turn in the new waiting area.'],
 ['Align both halves','Cut 3.80 m through the 0.28 m island rise. Lower each','0.15 m kerb over 1.80 m. Move the east drain 1.62 m.'],
 ['Hold traffic before release','Stop every conflicting track, confirm the band is clear,','then release one half. Wait on the island if needed.']
];
for(let i=0;i<notes.length;i++){
 const y=1366+i*150,[a,b,d]=notes[i];
 text(949,y,a,28,c.ink,700);text(949,y+40,b,24,c.muted);text(949,y+73,d,24,c.muted);
}
text(949,1812,'Signals, turn protection and stopping distances still need testing.',21,c.car,650);
rect(1808,1282,888,530,c.ink);
cap(1845,1333,'THREE PLANNED VIEWS    /    SEED 8',c.gold);
const views=[
 ['From the B1 eye','Keep the curving decks in frame. A warm proof','sheet should stand out below the dark soffit.'],
 ['Across the north crossing','At bot height, follow the green walk signal to the','counter. Keep the waiting bay out of the through line.'],
 ['Turn towards the Press','From the east refuge, follow the apron around the','pier. A hooded light marks the Press delivery door.']
];
for(let i=0;i<views.length;i++){
 const y=1396+i*145,[a,b,d]=views[i];
 number(1866,y-8,String(i+1),c.blue);
 text(1907,y,a,29,c.white,700);text(1907,y+38,b,25,'#dceae8');text(1907,y+71,d,25,'#dceae8');
}
put('</svg>');
const data=execFileSync('rsvg-convert',[],{input:s.join('\n'),maxBuffer:8<<20});
const file='research/viaduct-plan.png';
if(process.argv.includes('--check'))assert.deepEqual(data,readFileSync(file));else writeFileSync(file,data);
console.log('Sheet',W,H,data.length);
