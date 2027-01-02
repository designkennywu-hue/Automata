// Run from capital/ with node chunk/audit/court-district.mjs. Supply ATLAS_CACHE
// for the archived 2D export if available. No writes to generator or trial.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {area,cut,holds,middle} from '../../src/fabric.js';
const read=p=>JSON.parse(readFileSync(p));
const {P,w,plots,specials}=process.env.ATLAS_CACHE?read(process.env.ATLAS_CACHE):await import('./city-atlas.mjs');
const c=P[25],s=read('chunk/shots/city/B7/survey.json');
const d=read('research/district-options.json')[0],ck=read('research/city-options.json'),a=ck.plans[1],r=d.north[1];
const co=Math.cos(s.angle),si=Math.sin(s.angle),[x,z]=s.origin;
const at=(u,v)=>[x+u*co+v*si,z-u*si+v*co],local=([X,Z])=>[co*(X-x)-si*(Z-z),si*(X-x)+co*(Z-z)];
const ar=p=>p.map(q=>q.map(t=>+t.toFixed(3)));
// Order matches the numbered map. W and E slices are clipped at the actual lane edges.
const town=plots.map((p,id)=>({...p,id})).filter(p=>p.k===25);
const leases=w.retail.filter(t=>holds(c.p,t.x,t.z));
const off=new Set([...s.displaced.map(t=>t.id),...r.roads.flatMap(road=>road.affected.map(([x,z])=>town.find(t=>Math.hypot(t.x-x,t.z-z)<.001).id))]);
const keep=town.filter(t=>!off.has(t.id));
const special=specials.filter(t=>t.k===25);
const trims=[];
const pieces=c.blocks.map(p=>[p]);
for(const {route:[[x,z],[X,Z]]} of r.roads){
  const D=Math.hypot(X-x,Z-z),nx=(z-Z)/D,nz=(X-x)/D;
  const signed=([X,Z])=>(X-x)*nx+(Z-z)*nz;
  assert(leases.every(t=>Math.abs(signed([t.x,t.z]))>3));
  // Option A excludes overlaps <=0.1 m². Clip even these two corners here.
  for(const t of keep){
    const sign=Math.sign(signed([t.x,t.z]));
    const intrusion=3-Math.min(...t.poly.map(p=>sign*signed(p)));
    if(intrusion<=0)continue;
    const p=cut(t.poly,x+3*nx*sign,z+3*nz*sign,nx*sign,nz*sign);
    const lost=area(t.poly)-area(p);
    assert(lost>0&&lost<=.1);
    trims.push({id:t.id,intrusion,lost});t.poly=p;
  }
  pieces.forEach((parts,i)=>pieces[i]=parts.flatMap(p=>[-1,1].map(s=>cut(p,x+3*nx*s,z+3*nz*s,nx*s,nz*s))).filter(p=>area(p)>.5));
}
assert.deepEqual(trims.map(t=>t.id),[2107,2109]);
console.log("Two corner trims",trims);
const index=[[8,0],[8,1],'s2',[9,0],[9,1],[12,0],[12,1],[13,0],[13,1],16,17,14,15,'s0',...a.parcels.map((p,i)=>'a'+i),28,18,19,21,[20,0],[20,1],[24,0],[24,1],[23,0],[23,1],[25,0],[25,1],[26,0],[26,1],27,'s1',3,2,6,7,11,10,22];
const regions=index.map(rec=>typeof rec==='number'?pieces[rec][0]:typeof rec==='string'?rec[0]==='s'?special[rec[1]].poly:a.parcels[rec[1]]:pieces[rec[0]][rec[1]]);
const rehouse=leases.filter(t=>town.some(b=>off.has(b.id)&&holds(b.poly,t.x,t.z)));
const oldBlocks=index.flatMap(i=>typeof i==='number'?[i]:Array.isArray(i)?[i[0]]:[]);
assert.deepEqual([...new Set([...oldBlocks,...ck.indices])].sort((a,b)=>a-b),c.blocks.map((_,i)=>i));
assert.equal(oldBlocks.length,pieces.reduce((sum,parts,i)=>sum+(ck.indices.includes(i)?0:parts.length),0));
assert.equal(regions.length,45);
assert.deepEqual([town.length,keep.length,leases.length,rehouse.length],[559,523,117,4]);
const gap=d.gaps.filter(g=>g.cell===25);
assert.equal(new Set(gap.map(g=>g.centre.join())).size,5);
const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
const ground=s.boxes.filter(b=>b.y<2.85).map(b=>({id:b.id,p:rect(b.u0,b.v0,b.u1,b.v1)}));
const press=rehouse.find(t=>t.use==='press');
const kiosk=rect(press.x-1.7,press.z-2.1,press.x+1.7,press.z+2.1);
assert(kiosk.every(q=>holds(regions[1],...q)));
// All following paths are in the B7 survey frame. Extend only to the street centrelines.
const through=[[0,-3],[0,22],[-1.41,28],[-1.41,41.3],[4.7,41.3],[4.7,54.1],[0,54.1],[0,69],[0,75.58],[8.2,75.58],[8.2,90],[8.2,104.6],[0,104.6],[0,116],[0,136.2],[0,152.2]];
const roof=[[0,67],[0,75.55],[5.86,75.55],[5.86,81.13],[-4.26,81.13],[-4.26,85.52],[2.6,85.52],[2.6,91.6],[1.66,94.3],[2.6,98],[2.6,111.12],[5.54,111.12],[5.54,123.54],[2.6,123.54],[2.6,127.47],[14.66,127.47],[14.66,131.5],[2.3,131.5],[2.3,136.2]];
// Extend each crossing to the exact collector centreline and return to the avenue.
const meet=([[x,y],[u,v]],[[a,b],[c,d]])=>{
  const n=((a-x)*(d-b)-(b-y)*(c-a))/((u-x)*(d-b)-(v-y)*(c-a));
  return [x+(u-x)*n,y+(v-y)*n];
};
const collector=[[0,1].map(k=>(r.collector[0][k]+r.collector[1][k])/2),[0,1].map(k=>(r.collector[2][k]+r.collector[3][k])/2)];
// The lot clipping line is one half street width short of each junction.
// Continue the original alignment up to the public street centrelines.
const junctions=[meet(collector,c.p.slice(0,2)),meet(collector,c.p.slice(2,4))];
const reach=collector.map(([x,z],i)=>Math.hypot(junctions[i][0]-x,junctions[i][1]-z));
assert(reach.every(d=>d>20.4&&d<20.8));
console.log('Collector ends S/N',ar(junctions),reach);
const avenue=c.p.slice(0,2).map(local);
const alley=[[-56,-9.5],[-66.8,66],[-72.3,104.2],[-75.48,127]];
const routes=[[[-212,-26.285],[50.8,2.15]],[[-61.25,26.93],[72.98,57.23]],[[-67,66.28],[85.86,87.48]],[[-72,102.2],[94.75,108.81]],alley,through];
routes[0][0]=meet(routes[0],r.roads[0].route.map(local));
for(const path of routes.slice(0,4))path[1]=meet(path,collector.map(local));
alley.push(meet(alley.slice(-2),avenue));
through[through.length-1]=meet(through.slice(-2),avenue);
for(let i=1;i<4;i++)routes[i][0]=meet(routes[i],alley.slice(i-1,i+1));
alley[0]=meet(alley.slice(0,2),routes[0]);
through[0]=meet(through.slice(0,2),routes[0]);
// For each local connection, check all retained footprints and all B7 solids
// below the 2.85 m plane, including tiny fixtures. A 0.20 m sampling interval
// bounds the unsampled loss of clearance to at most 0.10 m along a segment.
const ring=q=>Array.from(q,(a,i)=>[a,q[(i+1)%q.length]]);
const distance=(p,[a,b])=>{const x=p[0]-a[0],z=p[1]-a[1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,(x*dx+z*dz)/(dx*dx+dz*dz)));return Math.hypot(dx*t-x,dz*t-z)};
const many=[...keep.map(t=>({id:t.id,p:t.poly.map(local)})),...ground];
const polyDist=(p,q)=>holds(q,...p)?0:Math.min(...ring(q).map(g=>distance(p,g)));
function free(path){
  const hits=[];
  for(let i=1;i<path.length;i++){
    const p=path[i-1],q=path[i],n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/.2);
    const nearby=many.filter(m=>[0,1].every(i=>m.p.some(t=>t[i]>Math.min(p[i],q[i])-10)&&m.p.some(t=>t[i]<Math.max(p[i],q[i])+10)));
    let best=100;
    for(let j=0;j<=n;j++){
      const pt=p.map((a,k)=>a+j*(q[k]-a)/n);
      for(const b of nearby){
        const d=polyDist(pt,b.p);
        if(d<best){best=d;hits[i-1]=[+best.toFixed(4),b.id,ar([pt])[0]]}
      }
    }
  }
  return hits;
}

const checks=routes.map(path=>free(path).sort((a,b)=>a[0]-b[0])[0]);
assert(checks.every(([dist])=>dist>2.2));
console.log('Boundary m',ar(c.p),'area',area(c.p),'m²');
for(const [i,route] of routes.entries())console.log('Walk',i+1,ar(route.map(p=>at(...p))),'nearest m / ID / local sample',checks[i]);
console.log('Refit',town.filter(t=>off.has(t.id)).map(t=>t.id));
console.log('Keep doors',rehouse.map(t=>[t.use,t.x,t.z]));
// Colour indicates principal ground use. Proposed heights include retained tall exceptions.
const groups={H:['Homes','#C4D5C6'],M:['Markets & food','#F4DBA6'],W:['Workshop & shop','#C8DBE8'],C:['School & offices','#D6CDE4'],G:['Open ground','#B4D596'],K:['Court Walk','#8AD1C5']};
const schedule=[
  ['M','Market & bread','6–45'],['W','Press kiosk','4'],['C','School & playing field','14'],
  ['W','Repair & linen','7–37'],['G','Cycle forecourt','0'],['W','Print & gallery','7–37'],
  ['H','Homes & gallery','6–13'],['H','Lane houses','6–9'],['M','Produce & ceramics','7–38'],
  ['M','Records & snacks','6–13'],['M','Coffee & ceramics','6–17'],['W','Linen & gallery','6–42'],
  ['W','Repair & dispatch','9–38'],['H','West housing court','18'],['K','Binder & box office','7–14'],
  ['K','Diner & piano room','6–14'],['K','Press arcade','7–19'],['K','Tapes & lockers','6–14'],
  ['K','Hoist & repair roof','4–13'],['K','Tea & ceramics','8–15'],['K','Pump house & linen','6–49'],
  ['K','Dye room & sewing','6–50'],['M','Records & food hall','6–46'],['M','Bakery & bistro','6–14'],
  ['M','Diner & linens','6–14'],['M','Bistro & studios','7–20'],['G','Rain garden','0'],
  ['G','Waiting green','0'],['W','Pottery & bakery','6–43'],['W','Print & gallery','9–42'],
  ['H','Lane houses','9'],['W','Linen shops','6–13'],['H','Apartments','9–19'],
  ['W','Records & repair','6–14'],['G','Planted tip','0'],['W','Pottery & repair','6–14'],
  ['M','Grocer & espresso','6–50'],['H','East housing court','15–28'],['M','Cafés & repair','6–33'],
  ['W','Radio workshop','6–39'],['M','Food & linen','7–18'],['W','Street services','6–43'],
  ['W','Electronics','6–13'],['W','Music & print','6–33'],['C','Office tower','95']
];
for(const [i,poly] of regions.entries()){
  const h=keep.filter(t=>holds(poly,t.x,t.z)).map(t=>t.height);
  const range=schedule[i][2].split('–').map(Number);
  assert(h.every(y=>Math.round(y)>=range[0]&&Math.round(y)<=range.at(-1)),i+1);
  if(process.argv.includes('--polygons'))console.log(i+1,schedule[i],ar(poly));
}
const W=3000,H=2240,ink='#162F43',muted='#536875',green='#006D64',orange='#C44923',gold='#FFC34C',paper='#FBFAF6';
const out=[],add=s=>out.push(s);
add('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">');
const num=i=>String(i).padStart(2,'0');
const box=(x,y,w,h,fill)=>add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`);
const txt=(x,y,t,size=24,color=ink,weight=500,pos='start',style='')=>add(`<text font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" x="${x}" y="${y}" fill="${color}" text-anchor="${pos}" ${style}>${t.replaceAll('&','&amp;')}</text>`);
const points=ps=>ps.map(p=>p.join(',')).join(' ');
const poly=(ps,fill,stroke='none',width=1,style='')=>add(`<polygon points="${points(ps)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${style}/>`);
const line=(ps,col,width=1,dash='')=>add(`<polyline points="${points(ps)}" fill="none" stroke="${col}" stroke-linejoin="round" stroke-width="${width}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`);
const dot=(x,y,r,fill,stroke='none',sw=1)=>add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);
const seal=(x,y,i,detail=false)=>{
  const active=i>=15&&i<=22;
  dot(x,y,detail?22:19,active?green:paper,active?paper:ink,2.2);
  txt(x,y+(detail?9:8),num(i),detail?24:21,active?paper:ink,700,'middle');
};
function scale(x,y,px,metres){
  box(x,y,px,9,ink); box(x+px/2,y+2,px/2-2,5,paper);
  txt(x,y-11,'0',21,ink,600);txt(x+px,y-11,metres+' m',21,ink,600,'end');
}
const open=(id,x,y,w,h)=>add(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">`);
function sheet(pt,k,detail=false){
  const draw=(p,...args)=>poly(p.map(pt),...args),road=(p,...args)=>line(p.map(pt),...args);
  const path=(p,...args)=>road(p.map(q=>at(...q)),...args);
  draw(c.p,'#E0DFD9');
  ring(c.p).forEach(([a,b],i)=>road([a,b],'#DADBD6',k*(i===1?60:36.8)));
  draw(c.lot,'#FFFDF7');
  regions.forEach((p,i)=>draw(p,groups[schedule[i][0]][1],'#87989A',1.3));
  draw(r.collector,'#ADB7B6');
  for(let i=0;i<2;i++){
    road([collector[i],junctions[i]],'#ADB7B6',k*11);
    road([collector[i],junctions[i]],ink,2,'7 5');
    dot(...pt(junctions[i]),k*2.4,paper,ink,1.8);
  }
  for(const l of w.H.lines.filter(l=>l.kind==='way'))road(l.xz,'#A6AFB6',k*12);
  for(const b of keep)draw(b.poly,'#344F66','#526E7D',detail?1.5:1,'fill-opacity=".24"');
  for(const b of town.filter(t=>off.has(t.id)))draw(b.poly,'#FFF5DE',orange,detail?2:1.8,'fill-opacity=".45" stroke-dasharray="7 4"');
  for(const q of gap)draw(q.poly,paper,green,2);
  for(const l of r.roads){road(l.route,'#FFF5E8',k*6+5);road(l.route,orange,k*6);road(l.route,'#FFDDC1',2,'8 5')}
  for(const b of ground)draw(b.p.map(p=>at(...p)),ink);
  draw(kiosk,ink);
  road([...c.p,c.p[0]],ink,2.3,'16 8');
  for(const [i,p] of routes.entries()){
    const width=i===5?(detail?12:6.5):(detail?7:3.8);
    path(p,paper,width+3);
    path(p,green,width,i===5?'':'12 6');
  }
  if(detail){
    path(roof,'#714017',9);path(roof,gold,5.5);
    for(const q of [roof[0],roof.at(-1)])dot(...pt(at(...q)),7,gold,ink,2);
  }
  for(const t of leases)dot(...pt([t.x,t.z]),detail?6:3.8,ink,paper,1.3);
  for(const t of rehouse)dot(...pt([t.x,t.z]),detail?12:9,'none',orange,3);
  regions.forEach((p,i)=>{
    if(detail&&(i<14||i>21))return;
    const [u,v]=pt(middle(p));seal(u,v,i+1,detail);
  });
}
box(0,0,W,H,paper);
txt(60,50,'CITY   /   SEED 8      •      DISTRICT 25      •      T–018   /   PLAN A',24,green,700);
txt(60,123,'Court Walk and the campus streets',69,ink,700);
txt(2940,72,'18.29 ha     /     45 blocks and open sites',38,ink,600,'end');
txt(2940,118,'Street centrelines bound the district     •     North up',27,muted,500,'end');
box(60,157,2880,1022,'#F2F1EB');
const pt=([x,z])=>[60+(x+973)*3.12,157+(z-5784)*3.12];
open('map',60,157,2880,1022);
sheet(pt,3.12);
add('</g>');
const angle=(x,y,text,deg=0,size=23)=>txt(x,y,text,size,ink,700,'middle',`transform="rotate(${deg} ${x} ${y})"`);
angle(1080,238,'NORTH  /  CITY LIMIT      36.8 m',2.16);
angle(2170,1156,'SOUTH AVENUE     /     TO 24     •     36.8 m',2.97);
angle(2878,733,'EAST     /     TO 27     •     36.8 m',90);
angle(491,639,'ELEVATED WAY     /     60 m',48.15);
txt(2884,214,'N',26,ink,700,'middle');
poly([[2884,226],[2868,281],[2884,269],[2900,281]],ink);
scale(106,1119,312,100);
const ctx=pt([-610,5894]),end=pt([-398,6078]);
poly(rect(...ctx,...end),'none',green,2,'stroke-dasharray="4 8"');
const legend=[['#A6B2B6','Retain footprint'],['#FFE5D2','Recast footprint'],[ink,'New buildings'],[orange,'New lane  6 m'],['#ADB7B6','Collector  11 m'],[green,'Walks'],[gold,'Roof route'],[ink,'Shop'],[orange,'Door reserve'],[paper,'Passage']];
let xx=63;
legend.forEach(([color,name],i)=>{
  const yy=1236;
  if(i<5)poly(rect(xx,yy-24,xx+39,yy+2),color,i===1?orange:'#909FA7',2,i===1?'stroke-dasharray="6 3"':'');
  if(i===5||i===6)line([[xx,yy-11],[xx+41,yy-11]],color,8,i===5?'9 4':'');
  if(i===9)poly(rect(xx,yy-24,xx+39,yy+2),paper,green,2);
  if(i===7||i===8)dot(xx+20,yy-11,i===7?7:12,i===7?ink:paper,color,3);
  txt(xx+53,yy,name,27,ink,500);
  xx+=[328,340,316,290,326,185,235,161,258,208][i];
});
box(60,1275,2880,2,'#97A6AA');
txt(60,1340,'Court Walk    /    161 m on foot',38,ink,700);
const k=4.03,detail=([x,z])=>[60+(x+610)*k,1371+(z-5894)*k];
open('inset',60,1371,855,741);sheet(detail,k,true);add('</g>');
scale(70,2155,20*k,20);
txt(907,2161,'Dashed paths connect to the collector',26,muted,500,'end');
txt(984,1340,'Ground use and roof heights',38,ink,700);
txt(2940,1338,'Metres above grade    /    rounded',27,muted,500,'end');
let hx=984;
for(const [i,[t,col]] of Object.values(groups).entries()){
  box(hx,1371,33,27,col);txt(hx+44,1395,t,26,ink,600);
  hx+=[225,337,383,389,317,260][i];
}
for(let i=0;i<45;i++){
  const [g,name,h]=schedule[i],xx=984+669*Math.floor(i/15),yy=1421+49*(i%15);
  box(xx,yy,58,45,groups[g][1]);txt(xx+29,yy+32,num(i+1),26,ink,700,'middle');
  txt(xx+76,yy+32,name,28,ink,500);txt(xx+610,yy+32,h,28,ink,700,'end');
  box(xx+70,yy+46,540,1,'#BCC9C9');
}
txt(60,2213,'T–016 streets   +   B7 ground survey     /     Hollow dots mark the two collector junctions. Orange rings reserve four shop entrances for refitting. Heights include retained towers.',25,muted);
add('</svg>');
execFileSync('rsvg-convert',['-f','png','-o','research/court-district.png'],{input:out.join('\n')});
