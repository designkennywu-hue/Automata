// T-028. Run from capital with node chunk/audit/edge-blocks.mjs [--pictures].
// Build only in memory. The study uses a fresh City 8 instance for its survey,
// then its own draw list, static mesh buffers and collision index.
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {truth} from './truth.mjs';
import {roundTrip} from './civic-routes.mjs';
// Keep the original study as a standalone CLI. The B6 revision reuses
// every test in this function, with separate outputs and no page changes.
export async function makeEdge(revise){
const repo=fileURLToPath(new URL('../../',import.meta.url)), proof=repo+'chunk/shots/city/B5-edge';
const survey=JSON.parse(readFileSync(repo+'research/edge-section.json','utf8'));
const L=await load('city',8),{world:city,VERT,INDEX,MESH}=L,{rail}=city.H;
const {hypot,cos,sin,atan2,abs,min,max,PI,sqrt,ceil}=Math;
const [X,Z]=survey.existing.rimCentre, [hx,hz]=survey.figures.hit;
const yaw=-atan2(hz-Z,hx-X),C=cos(yaw),S=sin(yaw);
const at=(u,v)=>[X+C*u+S*v,Z-S*u+C*v],local=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)];
const fix=(x,d=3)=>+x.toFixed(d),len=(p,q)=>hypot(...p.map((v,i)=>v-q[i]));
const pairs=arr=>arr.slice(1).map((v,i)=>[arr[i],v]);
const profile=survey.proposed.profile.map(([x,y])=>[(x-X)/C,y-10]);
const high=u=>{
  const [[a,p],[b,q]]=pairs(profile).find(([[a],[b]])=>u>=a&&u<=b)??(u<0?[profile[0],profile[1]]:profile.slice(-2));
  return p+(q-p)*max(0,min(1,(u-a)/(b-a)));
};
const two=Math.PI*2;
const palette={
  city:'b5b2a6',oldRoof:'a2a49e',grove:'96a384',tree:'6c8c6d',shade:'446955',light:'9dad78',sapling:'a6b96c',
  gravel:'c4bda8',walk:'ded3ba',stone:'c1b9a7',road:'62686b',stripe:'e7d59b',rail:'7f7874',beam:'566468',
  pier:'b4b4a7',steel:'495a5e',cream:'eddab6',ochre:'d6964d',terra:'bd694d',brick:'955045',lime:'e3dac7',
  blue:'5a787e',bay:'35505a',teal:'518780',shed:'8da299',glass:'90b7b0',roof:'c5c7b6',orange:'ec9647',
  soil:'ad956c',pond:'76acad',wet:'86a496',timber:'a57555',board:'ecd09c',park:'9aae83'
};
const entries=[],boxes=[],plots=[],routes={},gates=[],lanes=[];
const put=(mesh,x,y,z,a,b,h,d,color,id)=>{
  assert(b>0&&d>0&&h>0&&palette[color]&&MESH[mesh],id+' '+color+' '+mesh);
  entries.push({mesh,x,y,z,a,b,h,d,color,id});
};
function localItem(mesh,u,v,low,b,h,d,col,id,angle=0){
  const [x,z]=at(u,v);put(mesh,x,10+low,z,yaw+angle,b,h,d,col,id);
}
function box(id,u,U,v,V,y,Y,color,enclosed=false){
  assert(u<U&&v<V&&y<Y,id+' dimensions');
  boxes.push({id,u,U,v,V,y,Y,color,enclosed});
  localItem('box',(u+U)/2,(v+V)/2,y,U-u,Y-y,V-v,color,id);
}
const quad=(u,U,v,V)=>[[u,v],[U,v],[U,V],[u,V]],poly=b=>quad(b.u,b.U,b.v,b.V);
const street=profile.at(-1)[0];
// Actual sloping surfaces, registered in the trial process only. Keep the
// same triangle positions for contact and rendering, including at lane joins.
let id=0;
function faces(label,triangles,col){
  const mesh='edgestudy'+id++,first=INDEX.length;
  for(const tri of triangles)for(const p of tri){INDEX.push(VERT.length/6);VERT.push(...p,0,1,0)}
  MESH[mesh]={first,count:INDEX.length-first};
  put(mesh,0,0,0,0,1,1,1,col,label);
}
function top(name,p,h,col){
  const pts=p.map(([u,v])=>{const [x,z]=at(u,v);return [x,10+(typeof h==='number'?h:h(u,v)),z]});
  faces(name,pts.slice(2).map((q,i)=>[pts[0],q,pts[i+1]]),col);
}
const paving=[];
const pave=(id,u,U,v,V,h,c)=>{
  if(!['zebra','stripe','road','walk','apron'].includes(id)&&u>=224)
    paving.push({id,u,U,v,V,c});
  top(id,quad(u,U,v,V),h,c);
};
const fixed=(id,x,X,z,Z,h,c)=>top(id,quad(x,X,z,Z).map(p=>local(...p)),h,c);
// Context is measured, simplified City fabric. Keep the actual railway,
// including its lower girders, edge barriers, overhead wire, piers and caps.
const surveyLimit=([x,z])=>x>-380&&x<1140&&z>6750&&z<8350;
for(const k of ['deck','fastrail','steel']){
  const m=MESH[k],triangles=[];
  for(let i=m.first;i<m.first+m.count;i+=3){
    const p=[0,1,2].map(j=>VERT.slice(6*INDEX[i+j],6*INDEX[i+j]+3));
    const [x,,z]=p[0];
    if(z>7080&&z<8060&&x>347&&abs(city.H.project(rail,[x,z]).off)<9)triangles.push(p);
  }
  assert(triangles.length);faces(k,triangles,k==='fastrail'?'rail':k==='deck'?'pier':'beam');
}
let supports=0;
const existingTrees=[];
for(const [m,x,y,z,a,b,h,d] of city.solids){
  if(!surveyLimit([x,z]))continue;
  if(x>=355&&z>=7230&&z<=8030){
    if(abs(city.H.project(rail,[x,z]).off)<6&&['box','splay'].includes(m)){
      if(m==='splay')supports++;
      put(m,x,y,z,a,b,h,d,y<16.2?'pier':'beam','rail');
    }
  }else if(x<=315&&z>7228&&z<7807&&(m==='leaf'||m==='pine')){
    put(m,x,y,z,a,b,h,d,(existingTrees.length%3===0?'light':existingTrees.length%2?'tree':'shade'),'existing tree');
    existingTrees.push([x,z]);
  }else if(m.startsWith('festival'))put(m,x,y,z,a,b,h,d,m==='festivalShell'?'lime':'stone','stage');
}
assert(supports>=20);
const context=city.log.plots.filter(p=>surveyLimit(p));
const cells=new Map();
for(const [x,y,z,a,b,h,d] of city.solids.filter(([m])=>m==='box').map(p=>p.slice(1))){
  if(y<9.5||h<2.65||min(b,d)<3.5||max(b,d)>160||max(b,d)>min(b,d)*9||!surveyLimit([x,z]))continue;
  const k=Math.floor(x/25)+','+Math.floor(z/25);
  if(!cells.has(k))cells.set(k,[]);
  cells.get(k).push([x,z,y+h-10]);
}
const contextPlots=[];
for(const [x,z,a,b,d] of context){
  let H=0;const r=hypot(b,d)/2;
  for(let i=Math.floor((x-r)/25);i<=Math.floor((x+r)/25);i++)for(let j=Math.floor((z-r)/25);j<=Math.floor((z+r)/25);j++)
    for(const [q,t,h] of cells.get(i+','+j)??[])if(abs((q-x)*cos(a)-(t-z)*sin(a))<=b/2&&abs((q-x)*sin(a)+(t-z)*cos(a))<=d/2)H=max(H,h);
  contextPlots.push([x,z,a,b,d,H]);
  put('box',x,10,z,a,b,H||8.9,d,H>20?'oldRoof':'city','kept');
}
fixed('land',-1800,2400,5400,9600,-.01,'grove');
for(const k of [17,18,32,33]){
  const p=city.P[k];
  for(const [name,poly,z,color] of [['base',p.p,.018,'road'],['kerb',p.kerb,.15,'stone'],['lot',p.lot,.17,k===32?'park':'gravel']])
    top(name,poly.map(q=>local(...q)),z,color);
}
for(const {points,width} of city.P[32].publicPark.paths)for(const [[x,z],[q,t]] of pairs(points)){
  put('box',(x+q)/2,10.09,(z+t)/2,atan2(x-q,z-t),width,.085,hypot(x-q,z-t)+.08,'walk','park path');
}
fixed('rim',X,X+13.8,7250.7,7797,.02,'road');
for(const [z,e] of [[7251,7339],[7349,7508],[7512,7534],[7547,7604],[7610,7689],[7694,7797]])
  fixed('rim walk',X+13.8,X+15.8,z,e,.17,'stone');
const crossings=[[7344.05418,6.6],[7607,3.2],[7691.8,2.8]];
for(const [z,w] of crossings){
  for(let x=X-13.6;x<X+13;x+=2.4)fixed('crossing',x,x+1.1,z-w/2,z+w/2,.028,'walk');
  fixed('landing',X+13.8,X+15.8,z-w/2,z+w/2,.17,'stone');
}
for(let z=7254;z<7794;z+=9)fixed('centre',X-.09,X+.09,z,z+4,.026,'stripe');
// Main street shares the B3 road levels. The two sidewalks flatten at
// lane mouths. Local bench heights sit 0.38 m above the original terrain.
const level=.38;
const cuts=[13.59,14,16,19,41,43,49,51,70,72,78,80,117,120,123,224,226,257,260,270,273,street,
  ...profile.slice(1,-1).map(p=>p[0])].sort((a,b)=>a-b);
const curb=(u,q)=>high(u)+.13*max(0,min(1,(u-14)/5,(270-u)/5,(abs(u-(q<0?46:75))-3)/2));
for(const [u,U] of pairs(cuts)){
  if(U-u<.01)continue;
  if(U<=14){
    // The old carriageway continues across the corner. Clip the new
    // carriageway to its paving seam in world coordinates.
    const p=quad(u,U,-6,6).map(([x,v])=>[x===13.59?(13.8-S*v)/C:x,v]);
    top('road',p,x=>high(x),'road');continue;
  }
  pave('road',u,U,-3,3,x=>high(x),'road');
  for(const q of [-1,1]){
    const v=q<0?-6:3,V=q<0?-3:6;
    pave('walk',u,U,v,V,t=>curb(t,q),'walk');
    if(u<119&&U>16){
      const s=q<0?-10:6,e=q<0?-6:10;
      pave('apron',u,U,s,e,(x,t)=>curb(x,q)+(level-curb(x,q))*(abs(t)-6)/4,'stone');
    }
    const kerb=[u,U].map(x=>{const [a,b]=at(x,3*q);return [[a,10+high(x),b],[a,10+curb(x,q),b]]});
    const [[a,b],[c,d]]=kerb;
    faces('kerb',q>0?[[a,b,c],[c,b,d]]:[[a,c,b],[c,d,b]],'stone');
  }
}
for(let u=20;u<268;u+=7)pave('stripe',u,u+3,-.07,.07,t=>high(t)+.008,'stripe');
for(const u of [20,131,243])for(let v=-2.9;v<2.8;v+=.95)pave('zebra',u,u+2.6,v,v+.48,t=>high(t)+.01,'walk');
const legacyBase=entries.length;
function lane(name,u,U,v,V,finish='gravel'){
  lanes.push({name,u,U,v,V,finish});
}
lane('north apron',19,112,-40,-10,'walk');
lane('backcloth',19,40,-53,-40,'walk');
lane('south apron',19,118,10,39,'walk');
lane('work apron',22,122,70,109,'gravel');
lane('wash apron',35,66,39,70,'walk');
lane('gate',18,49,-224,-160,'walk');
lane('fig',22,39,148,171,'walk');
lane('stage lane',43,49,-208,-10,'gravel');
lane('cargo lane',72,78,10,127,'gravel');
lane('bakery link',35,78,124,128,'stone');
lane('orchard walk',35,39,125,155,'stone');
lane('gate walk',18,43,-200,-192,'stone');
lane('meadow walk',20,43,-79,-75,'stone');
lane('work links',22,72,63,67,'stone');
lane('orchard entrance',22,39,148.8,152,'stone');
// Cut out intersections before paving so no two finishes claim a triangle.
const stops=[...new Set(lanes.flatMap(l=>[l.u,l.U]))].sort((a,b)=>a-b);
for(const [u,U] of pairs(stops)){
  const here=lanes.filter(l=>l.u<=u&&l.U>=U);
  for(const [v,V] of pairs([...new Set(here.flatMap(l=>[l.v,l.V]))].sort((a,b)=>a-b))){
    const l=here.findLast(l=>l.v<=v&&l.V>=V);
    if(l)pave(l.name,u,U,v,V,level,l.finish);
  }
}
const mouths=[];
for(const [z,w,u,v,V] of [[7344.05418,6.6,18,-200,-192],[7468.44405,3,20,-79,-75],[7607,3.2,22,63,67],[7691.8,2.8,22,148.8,152]]){
  const start=[local(X+15.8,z-w/2),local(X+15.8,z+w/2)],p=[start[0],[u,v],[u,V],start[1]];
  mouths.push(p);top('mouth',p,x=>x===u?level:.17,'stone');
}
pave('turning yard',268,300,-16,16,u=>high(u)+.009,'stone');
for(const q of [-1,1])for(const [u,U] of pairs([224,profile[3][0],260,265,268])){
  pave('yard forecourt',u,U,q<0?-16:6,q<0?-6:16,(u,v)=>high(u)+.009+(curb(u,q)-high(u))*(16-abs(v))/10,'gravel');
}
for(const [a,b] of pairs([225,profile[3][0],236]))
  pave('drying apron',a,b,-37,-16,u=>high(u)+.009,'gravel');
pave('hall landing',238.2,275.8,-19,-16,u=>high(u)+.009,'gravel');
pave('store landing',244.2,273.8,16,19,u=>high(u)+.009,'gravel');
pave('potting landing',303.2,322.8,-25,-22,u=>high(u)+.009,'walk');
pave('loading apron',300,305,-13,11,u=>high(u)+.009,'stone');
pave('nursery lane',281,287,-105,-16,(u,v)=>high(u)+.009,'gravel');
pave('potting walk',287,327,-22,-17,(u,v)=>high(u)+.009,'walk');
pave('rain walk',288,292,16,45,(u,v)=>high(u)+.009,'walk');
pave('detour',288,377,45,49,(u,v)=>high(u)+.009,'walk');
pave('seed walk',373,377,49,157,(u,v)=>high(u)+.009,'walk');
pave('pond',263,335,58,90,.012,'pond');
// At the gate beyond the track, the open service yard is
// the only van turning space. Side lanes are for handcarts and bicycles.
// A lot's first 4.8 m is commercial space with an independently supported
// recessed shop threshold. Upper levels share a party wall at the pavement.
const lot=(key,use,u,U,v,V,h,finish)=>{
  const t={key,use,u,U,v,V,h,finish};plots.push(t);return t;
};
const gate=(id,p)=>gates.push({id,p});
function shop(key,use,u,U,back,front,n,finish,arcade=2.6,step=0){
  const q=Math.sign(back-front),v=min(back,front),V=max(back,front);
  const h=4.8+2.9*n,m=front+q*arcade,M=4.8+level;
  lot(key,use,u,U,v,V,h,finish);
  box(key,u,U,min(back,m),max(back,m),-.01,M,'bay',true);
  for(const a of [u,U-.7])box(key,a,a+.7,min(m,front),max(m,front),-.01,M,finish);
  if(U-u>13)box(key,(u+U)/2-.31,(u+U)/2+.31,min(m,front),max(m,front),-.01,M,finish);
  const outer=front+q*step;
  box(key,u,U,v,V,M,M+2.9,finish);
  if(n>1)box(key,u,U,min(back,outer),max(back,outer),M+2.9,level+h,finish);
  gate(key,[u+3,front+q*.45]);
}
shop('B1','Lanterns and flats',19,32,-34,-6,4,'terra',3.2,1.6);
shop('B2','Print cooperative',32,43,-32,-6,2,'cream',2);
lot('B3','Paper loft spanning the cart lane',43,49,-23,-6,7.7,'cream');
box('B3',43,49,-23,-6,level+4.8,level+7.7,'cream');
shop('B4','Paper and binding',49,65,-31,-6,3,'teal',2.7,4.4);
shop('B5','Festival office',78,93,-32,-6,2,'brick',3.6,2);
shop('C1','Cycle intake and flats',19,34,26,6,3,'blue',3.1,1.8);
shop('C2','Tailor and flats',34,46,35,6,2,'terra',2.4);
shop('C3','Street kitchen',46,59,26,6,3,'lime',2.8,5);
shop('C4','Freight cooperative',59,72,28,6,1,'ochre',4);
shop('C5','Cart hire',78,96,31,7,2,'teal',3.4,2.5);
// A public stair to the lantern work terrace. The final landing is the
// roof of the dispatch room, carrying a small daylit workroom behind it.
lot('B6','Open finishing terrace',65,78,-32,-20,8.1,'ochre').terrace=4.8;
box('B6',65,78,-32,-20,-.01,level+4.8,'ochre',true);
if(!revise)box('B6',65,73,-32,-27,level+4.8,level+8.1,'cream');
for(let i=0;i<32;i++)box('steps',73.3,77.3,-20+.3*(31-i),-20+.3*(32-i),-.01,level+.15*(i+1),'ochre');
gate('B6',[69,-18]);
function shed(key,use,u,U,v,V,h,color,front=1,sloped=false){
  lot(key,use,u,U,v,V,h,color);
  const feet=u>180?.34:level, roof=feet+h,face=front>0?V:v;
  const inset=face-front*3,back=front>0?v:V;
  box(key,u,U,min(back,inset),max(back,inset),-.01,roof-1,color,true);
  for(const x of [u,U-2.2])box(key,x,x+2.2,min(inset,face),max(inset,face),-.01,roof-1,color);
  box(key,u+2.2,U-2.2,min(inset,face),max(inset,face),roof-2,roof-1,color);
  const divs=sloped?max(2,Math.round((U-u)/10)):1;
  for(let i=0;i<divs;i++){
    const x=u+i*(U-u)/divs,X=u+(i+1)*(U-u)/divs;
    if(!sloped)box(key,x,X,v,V,roof-1,roof,'steel');
    else{
      box(key,x,X,v,V,roof-1,roof-.63,'steel');
      box(key,x+(X-x)*.38,X,v,V,roof-.63,roof,'shed');
    }
  }
  gate(key,[(u+U)/2,face-front*1.2]);
}
shed('B7','Frame workshop',93,112,-33,-7,7.2,'cream',1,true);
shed('C6','Returned crate wash',96,118,7,32,7.2,'shed',-1,true);
shed('B8','Backcloth store',19,40,-53,-40,6.6,'blue');
shed('C7','Bakers’ cooperative',22,42,82,107,7.2,'cream',-1);
shed('C8','Cargo cycle repair',83,122,83,108,7.4,'terra',-1,true);
shed('C9','Cart shed',51,69,84,104,6.8,'blue',-1);
shed('C10','Repair intake',35,66,43,60,6.7,'lime',1);
shop('A1','Costume repair',18,42,-223,-204,2,'terra',2.4,1.5);
shop('A2','Instrument hire',18,34,-160,-187,3,'cream',3,1.4);
shed('A3','Case making',35,42,-187,-163,7.2,'teal',-1);
shed('D1','Growers’ stall',23,38,155,170,5.2,'ochre',-1);
shed('E1','Set assembly',236,278,-47,-16,8.6,'terra',1,true);
shed('E2','Riser store',242,276,16,34,7.2,'blue',-1);
shed('E3','Potting house',301,325,-48,-22,5.6,'glass',1,true);
// A covered loading threshold at the back of the turning yard. Foot
// traffic can continue to the grove on the south side of the gate.
lot('E4','Scenery loading apron',300,307,-13,11,6.4,'ochre');
box('E4',305,307,-13,11,-.01,6.7,'ochre');
for(const v of [-13,-2,10])box('E4',300,300.6,v,v+.6,-.01,6.1,'steel');
box('E4',300,305,-13,11,6.1,6.7,'ochre');
gate('E4',[302,4]);
// A scenery shop can air two rolled drops against the west end of E1.
// Two different payout lengths let the forms read from the railway.
const frame={id:'drops',u:230,U:231.35,v:-35,V:-17.5,top:9.3,stop:[227.3,-23]};
for(const v of [-35,-26.55,-18.1]){
  box('drops',230,231.35,v,v+.6,-.01,.6,'beam');
  box('drops',230.4,231.05,v+.05,v+.55,.6,8.85,'steel');
}
box('drops',230.38,231.08,-35,-17.5,8.85,9.3,'steel');
for(const [v,V,low,finish] of [[-34.4,-26.55,3.5,'lime'],[-25.95,-18.1,1.6,'orange']]){
  box('drops',230.03,231.32,v,V,7.7,8.85,finish);
  box('drops',230.08,230.21,v+.16,V-.16,low,7.7,finish);
  box('drops',230,230.44,v+.06,V-.06,low-.23,low,'brick');
}
const extra=revise?.({at,box,boxes,put,localItem,entries,pave,faces,plots,palette,level,high,curb,routes});
// Working fields and shelter belts use the same measured site as B3.
let seed=165;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const trees=[];
function tree(u,v,h,diam,dark=false){
  const col=dark?'shade':['light','tree','sapling'][Math.floor(3*rand())];
  const [x,z]=at(u,v);
  if(abs(city.H.project(rail,[x,z]).off)<14+diam/2)return;
  if(plots.some(b=>u>b.u-diam/2&&u<b.U+diam/2&&v>b.v-diam/2&&v<b.V+diam/2))return;
  if(lanes.some(b=>u>b.u-1&&u<b.U+1&&v>b.v-1&&v<b.V+1))return;
  const angle=two*rand(),r=diam/2;
  if(x-r<survey.figures.outer||abs(v)<6+r)return;
  if([...lanes,...paving.filter(p=>!['row','beds'].includes(p.id))].some(b=>
    u>b.u-r&&u<b.U+r&&v>b.v-r&&v<b.V+r))return;
  if(extra?.noTree(u,v,r))return;
  trees.push([u,v,h,diam]);
  localItem('leaf',u,v,-.02,diam,h,diam,col,'tree',angle);
}
for(const [u,U,v,V,dx,dz,h] of [[49,117,137,190,9,10,6.2],[220,278,-184,-66,7,8,5.6],[295,353,-188,-65,8,9,7.7],[319,370,112,183,12,11,9.2]]){
  pave('beds',u-3,U+3,v-3,V+3,.02,'soil');
  for(let x=u;x<=U;x+=dx){
    pave('row',x-2.4,x+2.4,v-3,V+3,.03,'wet');
    for(let z=v;z<=V;z+=dz)tree(x+rand(),z+rand(),h+rand(),h*.78);
  }
}
for(const [u,v,r,d,N] of [[34,-122,18,33,28],[91,-95,15,38,42],[34,193,31,14,33],[128,169,19,41,25],[140,68,14,37,25],
  [173,-145,15,73,44],[228,102,10,45,21],[352,3,30,27,38],[411,44,15,102,86],[431,-150,73,143,134],[366,211,164,42,150]]){
  for(let i=0;i<N;i++){
    const a=two*rand(),b=sqrt(rand());
    tree(u+r*cos(a)*b,v+d*sin(a)*b,6+rand()*7,5+rand()*4,i%4===0);
  }
}
for(const x of [128,142,155,203,218])for(const q of [-1,1])tree(x,11*q,6.5+rand(),5.8);
// Crosscuts report the union of physical ground walls. Covered passages,
// open thresholds and stairs never count as enclosed depths.
function slice(boxes,z){
  const runs=[];
  for(const b of boxes){
    const p=poly(b).map(q=>at(...q)),hits=[];
    for(const [[x,w],[u,v]] of pairs([...p,p[0]]))if((w<z)!==(v<z))hits.push(x+(u-x)*(z-w)/(v-w));
    if(hits.length===2&&max(...hits)<500)runs.push([min(...hits),max(...hits)]);
  }
  const union=[];
  for(const r of runs.sort((a,b)=>a[0]-b[0])){
    if(union.length&&r[0]<=union.at(-1)[1]+1e-7)union.at(-1)[1]=max(union.at(-1)[1],r[1]);
    else union.push([...r]);
  }
  const visible=max(0,(union.at(-1)?.[1]??survey.figures.outer)-survey.figures.outer);
  const built=union.reduce((s,[a,b])=>s+b-a,0);
  return {runs:union,outer:visible,built,gaps:visible-built};
}
const before=survey.proposed.sites.filter(s=>s.x<500);
const sections=survey.figures.westDepths.map(({z})=>{
  const old=before.filter(s=>s.z<=z&&s.z+s.d>z),outer=max(survey.figures.outer,...old.map(s=>s.x+s.b))-survey.figures.outer;
  return {z,old:{outer,built:old.reduce((a,s)=>a+s.b,0)},...slice(boxes.filter(b=>b.y<=1.5&&b.Y>1.5&&b.enclosed),z)};
});
for(const [i,b] of boxes.entries())for(const q of boxes.slice(0,i)){
  assert(min(b.Y,q.Y)-max(b.y,q.y)<1e-5||min(b.U,q.U)-max(b.u,q.u)<1e-5||min(b.V,q.V)-max(b.v,q.v)<1e-5,'intersect '+b.id+' '+q.id);
}
// Distance to a polyline can decrease by at most the distance moved.
// Subtract half a sample to bound clearance between samples.
const clearance=t=>min(...pairs([...poly(t),poly(t)[0]]).map(([p,q])=>{
  const n=ceil(len(p,q)*2);
  return min(...Array.from({length:n+1},(_,i)=>abs(city.H.project(rail,at(...p.map((a,j)=>a+(q[j]-a)*i/n))).off)))-rail.half-.25;
}));
const minRail=min(...plots.map(clearance)),frameRail=clearance(frame);
const minRim=min(...plots.flatMap(t=>poly(t).map(p=>at(...p)[0]-survey.figures.outer)));
assert(minRim>1&&sections.every(s=>s.gaps>=0),'outside rim pavement');
assert(frameRail>minRail,'frame setback '+frameRail);
assert(minRail>15,'rail clearance '+minRail);
const data=[],draws=[];
for(const q of entries){
  const first=data.length/12,{mesh,x,y,z,a,b,h,d,color}=q;
  const rgb=palette[color].match(/../g).map(s=>(parseInt(s,16)/255)**2);
  data.push(x,y,z,a,b,h,d,8192+16,...rgb,.4);
  draws.push({mesh,first,count:1,x,z,y:y+h/2,r:hypot(b,h,d)/2});
}
const w={draws,data:new Float32Array(data),copies:entries.length,plan:{barriers:[]}};
const W=L.reach(w,null,()=>9.99),B=L.grounds(W);
const scene={...L,world:w,W,B};
const shots={};
function camera(key,start,end,fov=58){
  const eye=at(...start),look=at(...end),dx=eye[0]-look[0],dz=eye[1]-look[1];
  shots[key]={x:eye[0],y:start[2]+10,z:eye[1],dist:0,yaw:atan2(dx,dz)*180/PI,
    pitch:atan2(start[2]-end[2],hypot(dx,dz))*180/PI,fov};
}
camera('air',[412,238,212],[118,-6,0],54);
camera('streetAir',[155,108,73],[63,-.8,6],48);
camera('junction',[5,-1.2,1.67],[43,0,6.6],68);
camera('shopfront',[29,1.4,1.79],[64,-5,4.5],65);
camera('terrace',[63,2,1.86],[73,-17,4],68);
camera('lookout',[68,-24,6.83],[58,8,4.7],69);
camera('lane',[46,-4,1.75],[46,-37,4.1],65);
camera('railRoad',[154,-1.3,1.91],[228,0,3.8],53);
camera('works',[252,-1.1,1.9],[281,-8,4.1],65);
camera('return',[197,1,1.87],[72,0,3.8],45);
camera('garden',[284,-26,1.84],[281,-97,3.7],58);
const trainPos=city.H.project(rail,at(177,0)).s;
function train(key,delta,off,end){
  const p=city.H.at(rail,trainPos+delta,off);
  camera(key,[...local(...p),city.H.high(rail,trainPos+delta)+1.8-10],end,61);
}
train('trainWest',-22,-2.35,[72,1,3]);
train('trainEast',9,2.35,[277,-4,2]);
extra?.views(camera);
const base={at,local,y:10.02};
routes.cross=[[2,0],[38,0],[78,0],[161,0],[196,0],[268,0],[286,0],[298,0]];
routes.grove=[[2,-1.5],[46,-1.5],[46,-12],[46,-61],[46,-195],[23,-195]];
routes.terrace=[[2,0],[75,0],[75,-8],[75,-18],[75,-23],[69,-23]];
routes.cargo=[[2,0],[75,0],[75,12],[75,73],[99,73],[99,82]];
routes.orchard=[[2,0],[75,0],[75,125],[37,125],[37,150],[26,150]];
routes.assembly=[[198,0],[285,0],[285,-9],[260,-9],[260,-15]];
routes.potting=[[198,0],[284,0],[284,-19],[312,-19]];
routes.backdrop=[[2,0],[frame.stop[0],0],frame.stop];
routes.seed=[[198,0],[290,0],[290,47],[375,47],[375,132]];
for(const {id,p:[x,v]} of gates){
  const path=[[x,0]];
  if(id==='B8')path.splice(0,1,[46,0],[46,-36],[x,-36]);
  if(['C7','C8','C9','C10'].includes(id))path.splice(0,1,[75,0],[75,73],[x,73]);
  if(id.startsWith('A'))path.splice(0,1,[46,0],[46,-195],[x,-195]);
  if(id==='D1')path.splice(0,1,[75,0],[75,125],[37,125],[37,150],[x,150]);
  if(id==='E3')path.splice(0,1,[284,0],[284,-19],[x,-19]);
  if(id==='E4')path.splice(0,1,[286,0],[286,4]);
  routes['gate'+id]=[[2,0],...path,[x,v]];
}
// Approach the three measured crossings from the retained pavement.
for(const [name,[z],end] of [['park',crossings[0],[31,-195]],['shops',crossings[1],[57,65]],['bakery',crossings[2],[31,150]]]){
  routes[name]=[local(X-17,z),local(X,z),local(X+15.6,z),end];
}
// The threshold of a continuous building line is the first full floor
// above the arcade. Verify both location and continuity at that height.
function line(q){
  let u=19;
  for(const b of boxes.filter(b=>(q<0?b.V===-6:b.v===6)&&b.y<6&&b.Y>6).sort((a,b)=>a.u-b.u)){
    if(b.u>u)break;
    u=max(u,b.U);
  }
  return u-19;
}
const fronts={north:line(-1),south:line(1)};
assert.deepEqual(fronts,{north:46,south:53});
const yard={centre:[284,0],side:32,testWidth:2.5,testLength:8,turnRadius:10};
yard.maxCorner=hypot(yard.turnRadius+yard.testWidth/2,yard.testLength/2);
yard.margin=yard.side/2-yard.maxCorner;
assert(yard.margin>4&&plots.every(b=>b.U<=268||b.u>=300||b.v>=16||b.V<=-16));
const tests={routes:{},eyes:{},sections,gateChecks:[],support:0,minRail,minRim,frameRail,treeCount:trees.length,fronts,yard};
for(const [name,route] of Object.entries(routes)){
  try{tests.routes[name]=roundTrip(scene,base,route,10+high(route[0][0]));}
  catch(e){tests.routes[name]={error:e.message};}
}
for(const [key,cam] of Object.entries(shots)){
  const pos=[cam.x,cam.y,cam.z],actual=L.cameraCollision(W)(pos,pos);
  tests.eyes[key]=len(pos,actual);
}
for(const g of gates){
  const [x,z]=at(...g.p),f=W.floor(x,z,10.6),free=!W.solid(x,z,f+.05,f+2.6);
  tests.gateChecks.push({id:g.id,point:g.p,f,free});
}
const physical=truth(scene);
// W.solid expands each point to a 0.4 m wide square, so keep its
// corners off the 0.13 m kerb. Check the last 5 cm with vertical rays.
for(let u=15;u<298;u+=.25)for(const v of [-2.75,0,2.75]){
  const [x,z]=at(u,v),y=W.floor(x,z,10.6);
  assert(abs(y-high(u)-10)<.03&& !W.solid(x,z,y+.08,y+5.5),'road at '+u+' '+v+' y='+y);
  const [r,s]=at(u,Math.sign(v)*2.95);
  assert(!physical.ray([r,y+.08,s],[0,1,0],5.42),'obstruction '+u+' '+v);
  tests.support++;
}
for(const [name,result] of Object.entries(tests.routes))assert(!result.error,name+' '+result.error);
assert(Object.values(tests.eyes).every(n=>n<.025),'camera moved');
assert(tests.gateChecks.length===plots.length-1&&tests.gateChecks.every(g=>g.free&&g.f>=10.12),'gate clearance');
const cost=list=>({instances:list.length,triangles:list.reduce((t,o)=>t+MESH[o.mesh].count/3,0)});
tests.cost={all:cost(entries),addedBuildings:cost(entries.filter(q=>plots.some(p=>p.key===q.id)||q.id==='steps')),
  frame:cost(entries.filter(q=>q.id==='drops')),plants:cost(entries.filter(q=>q.id==='tree')),rail:cost(entries.filter(q=>['rail','deck','steel','fastrail'].includes(q.id)))};
const area=b=>(b.U-b.u)*(b.V-b.v);
tests.area={outline:plots.reduce((n,t)=>n+area(t),0),enclosed:boxes.filter(t=>t.enclosed).reduce((n,t)=>n+area(t),0)};
const file=repo+'research/edge-blocks';
const study={origin:[X,Z],yaw,profile,plots,boxes,gates,lanes,mouths,crossings,paving,trees,frame,shots,routes,tests,
  contextPlots:contextPlots.filter(s=>s[0]>185&&s[1]>7250&&s[1]<7810),palette};
if(revise)return {study,scene,physical,entries,palette,extra,cost,clearance,at,repo,survey};
writeFileSync(file+'.json',JSON.stringify(study,(k,v)=>typeof v==='number'?fix(v,5):v,2)+'\n');
console.log(JSON.stringify({trips:tests.routes,eyes:tests.eyes,gates:tests.gateChecks.filter(s=>!s.free),support:tests.support,minRail,plots:plots.length,trees:trees.length}));
if(process.argv.includes('--pictures')){
  mkdirSync(proof,{recursive:true});
  const {render}=await import('./edge-blocks-render.mjs');
  const selected=process.argv.includes('--quick')||process.argv.some(a=>a.startsWith('--views='));
  const temp=mkdtempSync(join(tmpdir(),'astra-edge-'));
  await render({scene,shots,entries,palette,proof:temp});
  if(selected)console.log('Diagnostic views',temp);
  else{
    // Extrude the prior flat plan in the same cameras. No earlier 3D
    // model existed. Exclude the new buildings and all proposed trees.
    const comparison=entries.slice(0,legacyBase).filter(p=>p.id!=='apron');
    const finishes=['terra','cream','teal','terra','teal','cream','blue','terra','shed','terra','ochre','terra','blue','glass'];
    for(const [i,b] of survey.proposed.sites.entries()){
      comparison.push({mesh:'box',id:b.id,x:b.x+b.b/2,z:b.z+b.d/2,y:9.99,
        a:0,b:b.b,h:b.h+.39,d:b.d,color:finishes[i]});
    }
    for(const r of survey.proposed.roads.slice(1))for(const [[x,z],[u,v]] of pairs(r.path)){
      comparison.push({mesh:'box',id:r.id,x:(x+u)/2,z:(z+v)/2,y:9.99,a:atan2(u-x,v-z),
        b:r.width,h:.39,d:hypot(u-x,v-z)+r.width*.42,color:'walk'});
    }
    await render({scene,shots:{oldStreet:shots.streetAir,oldJunction:shots.junction},entries:comparison,palette,proof:temp});
    for(const n of ['streetAir','junction','terrace','railRoad','trainWest','trainEast'])
      copyFileSync(join(temp,n+'.png'),join(proof,n+'.png'));
    const {drawStudy}=await import('./edge-blocks-sheet.mjs');
    drawStudy({study,survey,temp,proof,file});
    rmSync(temp,{recursive:true,force:true});
  }
}

}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await makeEdge();
