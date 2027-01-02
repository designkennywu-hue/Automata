// City seed 8, T-018 2c. Numeric planning data only, no City generation.
// From capital/ run node chunk/audit/campus-density.mjs [--data-only].
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {area,edges,cut,holds,rect,middle} from '../../src/fabric.js';

const dir='research/campus-density';
const input=JSON.parse(readFileSync('research/court-refits.json'));
const {survey,blocks,shops,westJunction}=input;
const {min,max,hypot,abs,round,cos,sin,atan2}=Math;
const n=(x,d=2)=>+x.toFixed(d);
const sum=xs=>xs.reduce((s,x)=>s+x,0);
const delta=([x,z],[u,v])=>hypot(x-u,z-v);
const lerp=(a,b,f)=>a.map((x,k)=>x+(b[k]-x)*f);
const orient=p=>area(p)>0?p:p.toReversed();
const overlap=(a,b)=>abs(area(edges(orient(b)).reduce((q,e)=>q.length?cut(q,...e.a,...e.in):[],orient(a))));
const inside=(p,q)=>abs(area(p)-overlap(p,q))<.00005;
const frame=(p,start=0)=>{
  const [a,b,c,d]=p.map((_,i)=>p[(i+start)%4]);
  const at=(u,v)=>lerp(lerp(a,b,u),lerp(d,c,u),v);
  const plate=(u,v,l,h)=>rect(u,v,l,h).map(t=>at(...t));
  return {at,plate};
};
const site=id=>blocks.find(q=>q.id===id);
const metrics=(b,h,name)=>Object.assign(b,{h,label:name||b.label||'',floors:Math.max(1,round(h/3.3))});
function storeys(id,h,names){
  const b=site(id);
  b.buildings.forEach((t,i)=>{
    t.p=orient(t.p);
    metrics(t,t.keep?t.h:h[i],names[i]);
  });
}
storeys(7,[10.2,13.2,13.6,9.9,6.6],['Gallery','Homes','Studio','Costume','Stage']);
storeys(10,[12.8,16,9.9,13.6,16.5],['Practice','Counter','Vinyl','Listening','Archive']);
storeys(36,[13.2,16.5,10.2,9.9,12.8,9.9],['Tools','Pottery','Repair','Store','Glaze','Dispatch']);
storeys(40,[0,0,19.8,16.5,13.2,19.8,9.9,10.2],['Flats','Radio','Engineers','Repair','Coils','Tuning','Supply','Testing']);
storeys(43,[0,0,16.5,13.2,9.9,12.8,9.9],['Repair','Radio','Workshop','Parts','Stores','Counters','Stalls']);

// Upper floors supported by solid building plates. No shifted overhang.
function rise(id,index,h,xy,name){
  const b=site(id),host=b.buildings[index];
  const p=frame(host.p).plate(...xy);
  b.over.push({label:name,p,base:host.h,top:host.h+h,floors:round(h/3.3),support:[index]});
}
rise(7,1,3.2,[.04,.52,.04,.98],'Attic homes');
rise(7,2,3.4,[.22,.97,.1,.9],'Rehearsal');
rise(10,0,3.2,[.03,.89,.03,.43],'Practice suites');
rise(10,4,3.3,[.26,.98,.4,.975],'Archive loft');
rise(36,0,3.3,[.02,.77,.05,.9],'Toolmakers');
rise(36,2,3.4,[.15,.97,.02,.67],'Small repairs');
rise(40,2,6.6,[.06,.89,.07,.88],'Engineering school');
rise(40,5,3.3,[.19,.96,.1,.83],'Lab');
rise(43,2,3.3,[.05,.84,.08,.78],'Studios');
rise(43,3,3.3,[.04,.89,.03,.55],'Cabinets');

// End faces of the cross-links meet the two bearing walls. The longer
// socket polygon is only for builders cutting a recess in the host wall.
for(const [id,k,l,r,a,c,label] of [[10,0,.31,.69,.12,.87,'Skylight'],[40,2,.35,.65,.41,.50,'Radio link']]){
  const b=site(id),q=b.over[0];
  q.socket=q.p;
  q.p=frame(b.region,k).plate(l,r,a,c);
  q.label=label;
  q.support=id===10?[0,1,2,3,4]:[3,5];
  q.floors=id===10?0:1;
}
{
  const b=site(36),r=b.region;
  const {at,plate}=frame([r[2],r[3],r[4],r[0]]);
  // Continuous view from the southern lane through to the stores.
  b.buildings[1].p=plate(.34,.64,.58,1);
  b.routes.push({job:'yard',p:[at(.29,1),at(.29,.39)],width:4});
}


// 24. Orthogonal axes along and inward from the long northern street.
{
  const b=site(24),[D,A,B,C]=b.region;
  const len=delta(A,B),dx=(B[0]-A[0])/len,dz=(B[1]-A[1])/len;
  const pt=(x,z)=>[A[0]+x*dx-z*dz,A[1]+x*dz+z*dx];
  const loc=([x,z])=>[(x-A[0])*dx+(z-A[1])*dz,(z-A[1])*dx-(x-A[0])*dz];
  const move=(x,z,y=0)=>[...pt(x,z),y];
  b.axis={origin:A,along:[dx,dz],inward:[-dz,dx]};
  const r=b.region.map(loc);
  const parcel=(x0,x1,z0,z1)=>edges(r).reduce((p,e)=>cut(p,...e.a,...e.in),rect(x0,x1,z0,z1));
  const lane=b.routes[0].p.map(loc);
  const wing=(side,x0,x1)=>{
    const [a,c]=lane,[u,v]=[a[1]-c[1],c[0]-a[0]].map(k=>k*side/delta(a,c));
    return cut(parcel(x0,x1,7.4,32),a[0]+u*3.08,a[1]+v*3.08,u,v);
  };
  const wingP=(L,R,Z,T)=>rect(L,R,Z,T);
  b.buildings=[];b.over=[];b.access=[];b.accessRoutes={};
  const put=(label,p,h,floors=0)=>{
    const index=b.buildings.length;
    b.buildings.push({label,p:p.map(t=>pt(...t)),h,floors});
    return index;
  };
  put('Bakery',parcel(-8,15,7.4,32),6,2);
  put('Oven hall',parcel(15,31.4,7.4,32),6,2);
  put('Flour store',wing(1,31.4,62),9.6,3);
  put('Kitchens',wing(-1,45,64),13.2,4);
  put('Bistro',parcel(64,79,7.4,32),13.2,4);
  put('Diner',parcel(79,108,7.4,32),13.2,4);
  const pad=(x,X,h,label,z=1,Z=7.4)=>put(label,wingP(x,X,z,Z),h);
  pad(27.4,31.4,6,'Bread landing');
  pad(45.8,49.1,9.6,'Mill landing');
  const abutments=[pad(49.1,49.8,9.2,'West bearing'),pad(59.8,60.5,9.2,'East bearing')];
  pad(60.5,63.8,9.6,'East landing');
  pad(78.2,82.2,13.2,'Bistro landing');
  b.over.push({label:'Mill bridge',p:rect(49.1,60.5,1,7.4).map(q=>pt(...q)),base:9.2,top:9.6,support:abutments,floors:0});
  const stations=[[3.4,27.4,0,6,40],[31.4,45.8,6,9.6,24],[63.8,78.2,9.6,13.2,24]];
  for(const [i,[x,X,y,Y,N]] of stations.entries()){
    for(const kind of ['ramp','stair']){
      const ramp=kind==='ramp',z=ramp?2.6:5.8,x0=ramp?x:X-N*.32;
      b.access.push({kind,width:3.2,base:0,a:move(x0,z,y),b:move(X,z,Y),
        p:rect(x0,X,z-1.6,z+1.6).map(q=>pt(...q)),...(ramp?{}:{steps:N})});
      if(!ramp&&y>0)pad(x,x0,y,'Stair approach '+i,4.2,7.4);
    }
  }
  for(const [kind,z] of [['ramp',2.6],['stair',5.8]]){
    b.accessRoutes[kind]=[
      [-3,z,0],[3.4,z,0],[14.6,z,0],[27.4,z,6],[29.4,z,6],[29.4,12,6],[29.4,z,6],
      [31.4,z,6],[38.12,z,6],[45.8,z,9.6],[47.6,z,9.6],[47.6,9.4,9.6],[43,12,9.6],
      [47.6,9.4,9.6],[47.6,z,9.6],[55,z,9.6],[62,z,9.6],
      [63.8,z,9.6],[70.52,z,9.6],[78.2,z,13.2],[80.2,z,13.2],[80.2,12,13.2]
    ].filter(([x])=>kind==='stair'||![14.6,38.12,70.52].includes(x)).map(q=>move(...q));
  }
  b.stops=[[29.4,12,6],[43,12,9.6],[80.2,12,13.2]].map(q=>move(...q));
  b.idea='Three working roofs above the bakery row.';
  b.detail='Separate stairs and bot ramps reach all three terraces.';
}


// Signed separating axes detect even sub-5 cm slivers that lot clipping
// may discard. Opposing edges in contact have separation zero.
const separation=(a,b)=>max(...edges(a).map(e=>min(...b.map(([x,z])=>(e.a[0]-x)*e.in[0]+(e.a[1]-z)*e.in[1]))));
function penetration(a,b){return -max(separation(a,b),separation(b,a))}
const bounds=p=>[min(...p.map(v=>v[0])),min(...p.map(v=>v[1])),max(...p.map(v=>v[0])),max(...p.map(v=>v[1]))];
const disjoint=([x,y,u,v],[a,b,c,d])=>u<a||v<b||c<x||d<y;
// Check all the footprints, every address and the links' structural bearings.
for(const b of blocks){
  const old=survey.keep.filter(t=>b.old.includes(t.id));
  const ground=b.buildings;
  const insideParts=[...ground,...(b.access||[])];
  const others=survey.keep.filter(t=>!b.old.includes(t.id));
  b.doors.forEach(t=>{
    t.host=ground.findIndex(q=>holds(q.p,...t.p));
    assert(t.host>=0,'Uncovered address '+t.id);
  });
  const check=(q,others)=>{
    assert(area(q.p)>0&&inside(q.p,b.region),'Site '+b.id+' '+q.label);
    const box=bounds(q.p);
    for(const r of others)if(!disjoint(box,bounds(r.p)))assert(penetration(q.p,r.p)<1e-6,'Overlap '+b.id+' '+q.label+' '+(r.label||r.id)+' '+penetration(q.p,r.p));
  };
  for(const [i,q] of insideParts.entries())check(q,[...insideParts.slice(0,i),...others]);
  let extra=0;
  for(const [i,q] of b.over.entries()){
    check(q,[...others,...insideParts.filter(t=>(t.h??t.b[2])>q.base+.001),...b.over.slice(0,i).filter(t=>t.top>q.base&&t.base<q.top)]);
    q.bearings=q.support.map(idx=>{
      const t=ground[idx],m=overlap(t.p,q.p);
      if(q.socket){
        assert(t.h>=q.top&&overlap(t.p,q.socket)>.05&&abs(penetration(q.p,t.p))<1e-6);
      }else assert(abs(t.h-q.base)<1e-6&&m>1);
      return n(m);
    });
    if(!q.socket&&q.support.length===1)assert(inside(q.p,ground[q.support[0]].p));
    if(q.floors)extra+=area(q.p)*(q.top-q.base);
  }
  b.oldM2=sum(old.map(t=>area(t.p)));
  b.newM2=sum(ground.map(t=>area(t.p)));
  b.proposedOpen=100*(1-(b.newM2+sum((b.access||[]).map(t=>area(t.p))))/b.site);
  b.height=ground.map(t=>t.h);
  b.oldM3=sum(old.map(t=>area(t.p)*t.h));
  b.newM3=sum(ground.filter(t=>t.floors).map(t=>area(t.p)*t.h))+extra;
  b.volumeRatio=b.newM3/b.oldM3;
  console.log(b.id,'old/new volume',n(b.oldM3),n(b.newM3),n(100*b.volumeRatio),'%');
}

// Recompute ground clearance after adding the raised landings and yard gap.
function distance([x,z],[u,v],[X,Z]){
  const a=X-u,c=Z-v,t=min(1,max(0,((x-u)*a+(z-v)*c)/(a*a+c*c)));
  return hypot(u+t*a-x,v+t*c-z);
}
function trace(path,pitch,visit){
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],s=Math.ceil(delta(a,b)/pitch);
    for(let k=0;k<=s;k++)visit(lerp(a,b,k/s));
  }
}
for(const b of blocks){
  const parts=[...b.buildings,...(b.access||[])].map(t=>({...t,ring:edges(t.p)}));
  for(const r of b.routes){
    let side=Infinity;
    trace(r.p,.1,q=>{
      for(const t of parts){
        assert(!holds(t.p,...q),'Blocked route '+b.id);
        side=min(side,...t.ring.map(e=>distance(q,e.a,e.b)));
      }
    });
    assert(side>=r.width/2+.05,'Narrow route '+b.id);
    r.minToSide=side;
    r.overhead=b.id===24?9.2:b.id===40?6.4:b.id===10?5.3:null;
  }
  console.log('Ground gaps',b.id,b.routes.map(t=>n(t.minToSide)));
}

// Sample above every route point and a complete turning ring. Check
// support on slopes within their rise over the radius plus one nosing.
// On the flat terrace stops require the entire ring to be level.
{
  const t=site(24),flats=[...t.buildings,...t.over.map(q=>({...q,h:q.top}))];
  const surfaces=[...flats,...t.access].map(q=>({...q,planes:edges(q.p)}));
  for(const q of t.access){
    const d=delta(q.a,q.b),h=q.b[2]-q.a[2];
    if(q.steps)assert(abs(d/q.steps-.32)<1e-6&&abs(h/q.steps-.15)<1e-6);
    else assert(h/d<.250001);
    assert(abs(area(q.p)-d*q.width)<1e-5);
  }

  function floor(p){
    let h=0;
    for(const q of surfaces){
      if(q.planes.some(e=>(p[0]-e.a[0])*e.in[0]+(p[1]-e.a[1])*e.in[1]<-1e-7))continue;
      if(q.h){h=max(h,q.h);continue;}
      const u=q.b[0]-q.a[0],v=q.b[1]-q.a[1],f=((p[0]-q.a[0])*u+(p[1]-q.a[1])*v)/(u*u+v*v);
      const g=q.steps?Math.ceil(f*q.steps-1e-6)/q.steps:f;
      h=max(h,q.a[2]+(q.b[2]-q.a[2])*g);
    }
    return h;
  }
  const ring=(p,d)=>Array.from({length:24},(_,i)=>floor([p[0]+d*cos(Math.PI*i/12),p[1]+d*sin(Math.PI*i/12)]));
  t.test=[];
  for(const [kind,path] of Object.entries(t.accessRoutes)){
    let samples=0,maxRise=0,length=0;
    for(let i=1;i<path.length;i++)length+=delta(path[i],path[i-1]);
    trace(path,.1,p=>{
      const dev=abs(floor(p)-p[2]);
      const edge=max(...ring(p,1.1).map(h=>abs(h-p[2])));
      assert(dev<.15001&&edge<.68,kind+' height at '+p+' '+dev+' edge '+edge);
      samples++;maxRise=max(maxRise,dev);
    });
    for(const p of t.stops){
      assert(path.some(v=>delta(v,p)<1e-6));
      assert(ring(p,1.3).every(h=>abs(h-p[2])<1e-5));
    }
    t.test.push({kind,samples,maxRise,length});
  }
  console.log('Landing and access probes',t.test);
}
const total=Object.fromEntries(['oldM2','newM2','oldM3','newM3'].map(k=>[k,sum(blocks.map(b=>b[k]))]));
console.log('all',total);
assert(total.newM3>=total.oldM3);
const replaced=blocks.flatMap(b=>b.old);
const study=JSON.parse(readFileSync('chunk/shots/city/B7/survey.json'));
const walkIds=new Set(study.displaced.map(t=>t.id));
const other=JSON.parse(readFileSync('chunk/shots/city/B5/survey.json'));
assert.deepEqual(walkIds,new Set(other.displaced.map(t=>t.id)));
assert.equal(walkIds.size,15);
assert.equal(new Set(replaced).size,105);
assert.equal(replaced.length,105);
assert(replaced.every(id=>!walkIds.has(id)));
const original=JSON.parse(readFileSync('research/court-refits.json'));
const normalized=sum(original.blocks.flatMap(q=>q.buildings.map(t=>abs(area(t.p)))));
assert.equal(n(normalized),8612.21);
assert.equal(n(site(43).newM2),1357.17);
const stage=site(7).buildings.find(t=>t.label==='Stage');
const noStage=total.newM3-stage.h*area(stage.p);
assert(noStage>=total.oldM3);
console.log('Distinct IDs, walk / other / combined',walkIds.size,replaced.length,new Set([...walkIds,...replaced]).size);
console.log('Prior plan corrected m² / 43 m² / current volume without stage',n(normalized),n(site(43).newM2),n(noStage));
const schema={units:'m',frame:'City 8. x east, z south. y relative to street (world y 10).',
  p:'Convex [x,z][] positive signed area. Lists do not repeat the first point.',
  buildings:'Extrude p from 0 to h. floors 0 for access supports. keep marks an original mass.',
  over:'Extrude p from base to top. support holds zero-based buildings indices. socket is the optional longer wall recess, never an additional shape.',
  routes:'[x,z] centreline in p, full clear width at grade.',
  access:'24 only. Extrude downward to base, rise from a to b [x,z,y]. p ordered a−normal, b−normal, b+normal, a+normal. N equal treads where steps given.',
  accessRoutes:'24 only. Ground to high roof [x,z,y] with turn-outs to three stops. Reverse exactly for return.',
  shops:'footprint and worldDoor in [x,z]. Shop 22 also has local B7 p, fit, opening and approach, as in court-refits.json.'};
const data={blocks,shops,westJunction,total,schema};
const serialized=JSON.stringify(data)+'\n';
try{ if(readFileSync(dir+'.json','utf8')!==serialized)writeFileSync(dir+'.json',serialized); }
catch(e){if(e.code!=='ENOENT')throw e;writeFileSync(dir+'.json',serialized)}
if(process.argv.includes('--data-only'))process.exit(0);
const W=3480,H=3040,out=[],add=p=>out.push(p);
const ink='#132F45',paper='#FAF9F5',muted='#3F5B68',red='#B73C21',teal='#006A60',mint='#99CFBB',
  gold='#F9C361',light='#EBEEE9',blue='#57788E',purple='#5C3C84',sea='#26766C';
const num=t=>String(t).padStart(2,'0');
const label=(x,y,t,sz=26,c=ink,w=500,a='start',more='')=>add(`<text x="${x}" y="${y}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="${sz}" font-weight="${w}" text-anchor="${a}" fill="${c}" ${more}>${String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`);
const xy=p=>p.map(v=>v.map(t=>n(t,2)).join(',')).join(' ');
const poly=(p,fill,c='none',sw=1,more='')=>add(`<polygon points="${xy(p)}" fill="${fill}" stroke="${c}" stroke-width="${sw}" ${more}/>`);
const box=(x,y,w,h,...a)=>poly(rect(x,x+w,y,y+h),...a);
const line=(p,c,w=1,dash='none',more='')=>add(`<polyline points="${xy(p)}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" fill="none" stroke-linejoin="round" ${more}/>`);
const dot=(x,y,r,c,b='none',s=1)=>add(`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="${s}"/>`);
const open=(id,x,y,w,h)=>add(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">`);
const badge=(x,y,t,c=teal,r=27)=>{dot(x,y,r,c,paper,3);label(x,y+r*.34,num(t),r*.98,paper,700,'middle')};
function tag(x,y,t,c=ink,sz=23){
  const w=t.length*.55*sz+30;
  box(x-w/2,y-sz*.78,w,sz*1.52,c);
  label(x,y+sz*.34,t,sz,paper,600,'middle');
}
function arrow(a,b,c=ink,w=4,l=14){
  const L=delta(a,b),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
  line([a,b],c,w);
  poly([b,[b[0]-u*l+v*l*.55,b[1]-v*l-u*l*.55],[b[0]-u*l-v*l*.55,b[1]-v*l+u*l*.55]],c);
}
function scale(x,y,k,m){
  box(x,y,k*m,8,ink);box(x+k*m/2,y+2,k*m/2-2,4,paper);
  label(x,y-9,m+' m',22,ink,600);
}
function numbered(x,y,t,c=ink,size=42){
  label(x,y,t,size,c,700);
}
add(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
box(0,0,W,H,paper);

const metric=v=>round(v).toLocaleString('en-US');
const note=(x,y,text)=>label(x,y,text,28,muted,500);
const title=(x,y,text)=>label(x,y,text,40,ink,700);
const growth=n(100*(total.newM3/total.oldM3-1),1);
label(66,66,'CITY 08     /     CAMPUS 25     •     T–018      /      2C',30,teal,700);
label(62,155,'Working roofs and six denser blocks',74,ink,700);
label(W-65,91,metric(total.oldM3)+' → '+metric(total.newM3)+' m³   /   +'+growth+'%',51,ink,700,'end');
label(W-65,147,'Building envelopes only     •     Stairs, ramps and open links excluded',30,muted,500,'end');
box(62,194,W-124,2,muted);
badge(98,264,24,teal,32);
label(155,281,'Bakers’ steps',49,ink,700);
label(594,278,'The bakery, bistro and diner share three working terraces.',34,muted,500);
const main=site(24),{origin,along,inward}=main.axis;
label(W-65,278,metric(main.oldM3)+' → '+metric(main.newM3)+' m³',33,muted,600,'end');
const uv=([x,z])=>[along,inward].map(([a,c])=>(x-origin[0])*a+(z-origin[1])*c);
const scale24=27.3;
const pt=([x,z])=>[217+x*scale24,424+z*scale24],world=p=>pt(uv(p));
const deck=['#47827B','#316976','#345576'];
box(62,333,3356,903,light);
const q=main.routes[0];
line(q.p.map(world),'#AAAFA7',scale24*q.width);
poly(main.region.map(world),'#F1EEE1',muted,3);
line(q.p.map(world),'#D9D7CB',scale24*q.width);
const groundView=main.routes[0].p.map(world);
for(const t of main.buildings){
  const idx=[6,9.6,13.2].indexOf(t.h);
  poly(t.p.map(world),t.floors?deck[idx]:'#C0C9C4',paper,2.3);
}
for(const t of main.over)poly(t.p.map(world),gold,ink,1.6);
line(groundView,ink,5,'14 7');
arrow(lerp(...groundView,.90),groundView[1],ink,5,21);
for(const t of main.access){
  poly(t.p.map(world),t.steps?'#E9DDED':'#EAD1C1',paper,2);
  if(t.steps)for(let i=1;i<t.steps;i++){
    const [a,b,c,d]=t.p.map(world);
    line([lerp(a,b,i/t.steps),lerp(d,c,i/t.steps)],purple,1.2);
  }
}
for(const [j,[name,path]] of Object.entries(main.accessRoutes).entries()){
  const color=j?purple:red;
  const direct=path.filter(p=>uv(p)[1]<6.1).map(world);
  line(direct,paper,13);line(direct,color,6);
  for(const t of main.access.filter(t=>t.kind===name))arrow(world(t.a),world(t.b),color,6,25);
  tag(230,pt([0,j?5.8:2.6])[1],j?'STAIRS':'BOT',color,23);
}
for(const [i,t] of main.stops.entries()){
  const p=world(t),x=uv(t)[0];
  const s=[29.4,47.6,80.2][i];
  const shaft=[pt([s,2.6]),pt([s,5.8]),...(i===1?[pt([s,9.4])]:[]),p];
  line(shaft,paper,7,'11 6');
  dot(...p,15,gold,paper,4);
}
for(const t of main.doors)dot(...world(t.p),11,red,paper,4);
for(const [x,z,name] of [[7,15,'Bakery'],[22.6,15,'Ovens'],[38.3,15,'Flour store'],[60.2,14.4,'Kitchen'],[71.5,14.4,'Bistro'],[88.2,14.4,'Diner']]){
  label(...pt([x,z]),name,32,paper,600,'middle');
}
for(const [x,z,h] of [[15,20.1,'6.00 m'],[38.6,19.4,'9.60 m'],[75,18.45,'13.20 m']])
   tag(...pt([x,z]),h,ink,31);
for(const [x,u,y] of [[15.4,'24 m ramp',.5],[38.6,'14.4 m ramp',.5],[71,'14.4 m ramp',.5]]){
  label(...pt([x,y-.72]),u,27,red,650,'middle');
}
tag(...pt([54.7,-.31]),'Bridge',ink,25);
tag(...pt([48,26.5]),'4 m through lane',ink,25);
tag(...pt([1.8,28.42]),'Collector',muted,26);
const arrowNorth=(x,y,angle)=>{
  const v=[-sin(angle),-cos(angle)];
  arrow([x-v[0]*22,y-v[1]*22],[x+v[0]*41,y+v[1]*41],ink,4,19);
  label(x+v[0]*69,y+v[1]*69+8,'N',27,ink,700,'middle');
};
arrowNorth(3285,512,atan2(along[1],along[0]));
scale(2990,1156,scale24,10);
label(3090,733,'25% grade',32,red,700);
label(3090,786,'3.2 m ramp',27,ink,600);
label(3090,867,'88 steps',32,purple,700);
label(3090,917,'3.2 m stair',27,ink,600);
dot(2582,1187,12,gold,ink,2);label(2610,1196,'Roof stop',27,ink,550);
dot(2801,1187,12,red,paper,2);label(2828,1196,'Shop address',27,ink,550);

// Unfold the circulation at true scale. Express each tread in profile.
const section=([s,y])=>[217+s*scale24,1710-y*scale24];
const topRamp=main.access.filter(t=>!t.steps),topStair=main.access.filter(t=>t.steps);
const secLine=flights=>{
  const pts=[[0,0]];
  for(const t of flights){
    const a=uv(t.a)[0],b=uv(t.b)[0],y=t.a[2],Y=t.b[2];
    pts.push([a,y]);
    if(t.steps)for(let i=0;i<t.steps;i++){
      const h=y+.15*(i+1);pts.push([a+.32*i,h],[a+.32*(i+1),h]);
    }
    else pts.push([b,Y]);
  }
  pts.push([82.2,13.2]);
  return pts;
};
title(65,1311,'North frontage section');
const bot=secLine(topRamp),foot=secLine(topStair);
poly([...bot,[82.2,0]].map(section),'#E1E8E6');
poly(rect(49.8,59.8,0,9.2).map(section),paper);
line([[0,0],[82.2,0]].map(section),ink,3);
line(bot.map(section),red,5);
line(foot.map(section),purple,4);
for(const [x,y,name] of [[29.4,6,'6.0 m'],[47.6,9.6,'9.6 m'],[80.2,13.2,'13.2 m']]){
  const [a,b]=section([x,y]);
  dot(a,b,10,gold,ink,2);
  label(a,b-27,name,30,ink,650,'middle');
}
for(const [x,y,name] of [[21,1,'40'],[42,5,'24'],[74,8,'24']])
  label(...section([x,y]),name+' steps',27,purple,600,'middle');
label(...section([54.8,5.2]),'9.2 m clear',31,ink,600,'middle');
label(...section([54.8,3.9]),'10 m span',26,muted,500,'middle');
title(2652,1400,'How to reach the roofs');
note(2652,1460,'Approach from the collector side.');
note(2652,1510,'Follow the dashes to each roof stop.');
note(2652,1560,'Stairs rise 150 mm per 320 mm tread.');
note(2652,1610,'The bot ramps climb one metre in four.');
note(2652,1660,'Keep the ground lane open to deliveries.');
box(62,1773,W-124,2,muted);

label(62,1840,'The neighbouring blocks',43,ink,700);
label(3420,1837,'Heights in metres     /     Light blue  •  base     /     Dark blue  •  upper floors     /     Ink  •  retained     /     Gold  •  link',29,muted,500,'end');
{
  const x=65,y=1888;
  title(x,y+40,'Six sites in campus 25');
  box(x,y+70,1072,286,light);
  const map=([x,z])=>[177+(x+944)*.96,1961+(z-5802)*.96];
  poly(survey.boundary.map(map),'#D9DCD2',muted,1.6);
  poly(survey.lot.map(map),paper);
  for(const t of survey.regions)poly(t.map(map),'#D9E2DD',paper,1);
  for(const t of blocks){
    poly(t.region.map(map),mint,teal,2);
    badge(...map(middle(t.region)),t.id,t.id===24?red:teal,20);
  }
  line(survey.junctions.map(map),muted,6);
  arrowNorth(x+1015,y+213,0);
  label(x,y+401,'First trial    /    07, 10 and 24',32,ink,550);
  label(x,y+450,'Second trial    /    36, 40 and 43',28,muted,550);
}
const descriptions={
  7:['Step back the homes above the gallery court.','Keep a 4 m school path west of the stage.'],
  10:['A skylight spans the sheltered record hall.','Keep the 6 m passage open after hours.'],
  36:['A 6.34 m gap reveals the working yard.','Keep both north gates for handcarts.'],
  40:['Raise the engineering school behind the old pair.','Leave 6.4 m below the test room.'],
  43:['The two old shop houses frame the parts market.','Keep the 4 m diagonal shortcut.']
};
for(const [i,b] of blocks.filter(t=>t.id!==24).entries()){
  const x=65+1144*((i+1)%3),y=1888+Math.floor((i+1)/3)*524;
  badge(x+26,y+27,b.id,teal,25);
  title(x+68,y+40,b.name);
  label(x+1073,y+39,metric(b.oldM3)+' → '+metric(b.newM3)+' m³',28,muted,550,'end');
  const r=b.region;
  const [a,c]=b.id===36?r.slice(2,4):b.id===7?r.slice(0,2):r.slice(1,3);
  const ang=atan2(c[1]-a[1],c[0]-a[0]);
  const N=([x,z])=>[(x-a[0])*cos(ang)+(z-a[1])*sin(ang),(z-a[1])*cos(ang)-(x-a[0])*sin(ang)];
  const U=r.map(q=>N(q)[0]),V=r.map(q=>N(q)[1]),k=min(857/(max(...U)-min(...U)),246/(max(...V)-min(...V)));
  const at=q=>{
    const [u,v]=N(q);
    return [x+473+(u-(min(...U)+max(...U))/2)*k,y+213+(v-(min(...V)+max(...V))/2)*k];
  };
  box(x,y+70,1072,286,light);
  poly(r.map(at),paper,muted,2);
  for(const t of b.buildings)poly(t.p.map(at),t.keep?ink:'#84A6B9',paper,2);
  for(const t of b.over)poly(t.p.map(at),t.socket?gold:'#375E7A',t.socket?'#A77513':paper,1.4);
  for(const q of b.routes){
    line(q.p.map(at),teal,5,'9 5');
    if(q.job!=='yard')arrow(at(lerp(q.p.at(-2),q.p.at(-1),.75)),at(q.p.at(-1)),teal,3.5,17);
    else arrow(at(lerp(q.p[0],q.p[1],.58)),at(q.p[1]),red,5,21);
  }
  for(const [i,t] of b.buildings.entries()){
    const rise=b.over.find(q=>!q.socket&&q.support[0]===i);
    const p=rise||t,[X,Y]=at(middle(p.p));
    const h=n(p.top||p.h,1);
    label(X,Y+8,h,23,rise||t.keep?paper:ink,700,'middle');
  }
  for(const t of b.doors)dot(...at(t.p),8,red,paper,2);
  arrowNorth(x+982,y+196,ang);
  scale(x+929,y+307,k,10);
  label(x,y+401,descriptions[b.id][0],30,ink,550);
  label(x,y+450,descriptions[b.id][1],28,muted,550);
}
box(62,2915,W-124,2,muted);
label(62,2988,'Surveyed City 8 footprints     •     13 addresses retained     •     Covered walks and stair volumes do not contribute to the building target.',31,muted,550);
add('</svg>');
execFileSync('rsvg-convert',['-f','png','-o',dir+'.png'],{input:out.join('\n'),maxBuffer:5e6});
