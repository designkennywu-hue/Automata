// From capital/ run node chunk/audit/campus-capacity.mjs.
// Numbers only. No world, renderer, cache, generated model or external inputs.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {area,edges,cut,rect} from '../../src/fabric.js';
import {frontage} from '../../src/chunk/frontage.js';

const survey=n=>JSON.parse(readFileSync(new URL('../shots/city/B'+n+'/survey.json',import.meta.url)));
const s=survey(5),kit=survey(7),b=s.boxes;
assert.deepEqual(s.displaced,kit.displaced);
assert.deepEqual(s.existing,kit.existing);
assert.equal(b.length,160);
assert.equal(s.displaced.length,15);
const {abs,min,max,hypot,round}=Math;
const sum=a=>a.reduce((x,y)=>x+y,0),n=x=>+x.toFixed(2),fmt=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,n(v)]));
const dist=([a,c],[x,z])=>hypot(a-x,c-z);
const A=q=>(q.u1-q.u0)*(q.v1-q.v0);
const flats=s.displaced.find(t=>t.id===1771);
const [L,D]=[0,1].map(i=>dist(flats.p[i],flats.p[i+1]));
const {roll,district}=frontage({at:()=>[flats.x,flats.z]});
// Replay only the profile decisions from apartments(), frontage.js:598.
// 4.2 m arcade, then nine 3.1 m upper floors. No geometry calls.
assert.equal(round((flats.height-.18-4.2)/3.1),9);
assert(roll()<(district>-.24?.81:.43));
const first=Math.floor(9*(.47+.22*roll())),second=Math.floor((9+first)/2);
roll(); // wall colour
const retreat=min(5.6,(D-1)*.38)*(.84+.16*roll());
const upper=[first,second-first,9-second].map((count,i)=>L*(D-1-retreat*i/2)*count);
console.log('1771 widths, depths, floors, setbacks',fmt({L,D,first,second,retreat}),upper.map(n));

// Actual site envelopes in the displaced survey. Heights include 0.18 m
// grade. Rear split widths and depths were not captured in the survey.
function before(t){
  const [w,d]=[0,1].map(i=>dist(t.p[i],t.p[i+1])),h=t.height-.18;
  let rooms;
  switch(t.kind){
    case 'flats': rooms=L*(D-3.2)+sum(upper);break;
    case 'house': rooms=(w-.5)*(d-1)*round(h/2.9);break;
    case 'pencil': case 'stairs':
      rooms=w*(d-.6)+w*(d-(t.kind==='stairs'?1.2:0))*round((h-3.3)/3.2); break;
    case 'lofts': rooms=w*d*round(h/3.5); break;
    case 'split lofts': {
      const F=round(h/3.5);
      // Rear has one fewer floor, except a roadside variant with two more.
      // Allow the latter where the front could still have at least 2 floors.
      const depths=[.48,.67], widths=[.51,.68], pairs=[[F,F-1]];
      if(F>=4)pairs.push([F-2,F]);
      const caps=pairs.flatMap(([a,c])=>depths.flatMap(k=>widths.map(j=>w*d*(k*a+(1-k)*j*c))));
      return [min(...caps),max(...caps)];
    }
    default:throw Error(t.kind);
  }
  return [rooms,rooms];
}

// Enclosed gross storey proxy. B5 numbered envelope pieces counted only
// where B7 permits occupied floors. Unresolved solid blocks use estimated
// floor counts. Empty receiving slots, display piers and services stay out.
const floorArea=(i,k=1)=>k*A(b[i]);
const count=new Map();
function floor(id,...pieces){
  let m=0;
  for(const [i,k] of pieces){
    assert.equal(b[i].id,id);
    m+=floorArea(i,k);
  }
  count.set(id,m);
}
floor(1709,[0,3]);                 // B7 side wing 1 is a private stair gallery
floor(1710,[2,2],[3,3]);
floor(1721,[4,2],[5,2]);           // double-height hall and partial intake gallery
floor(1720,[6,1],[7,3]);
floor(1685,[9,4],[12,1],[13,1],[15,2]);
floor(1686,[16,2],[17,1],[18,1]);
floor(1699,[20,1]);                // dispatch cage excluded
floor(1698,[21,2],[22,2],[23,1]);
floor(1797);                        // hoist/stair service
floor(1798,[78,3]);                // narrow service return excluded
floor(1812,[79,3],[80,1]);
floor(1813,[81,2]);
floor(1782,[88,2]);                // raised pump room excluded
floor(1783,[90,2],[93,1]);
floor(1771,[98,2],[101,6]);        // receiving, dye shop + 5 upper floors, no cap
const adjust=(id,x)=>count.set(id,count.get(id)+x);
// Measure only clearly identified gallery recesses or partial plates,
// rather than treating every line of glazing as an exact internal wall.
const slabs=kit.boxes.filter(t=>t.id===1721&&abs(t.h-3.87)<.001&&A(t)>10);
assert.equal(slabs.length,1);
adjust(1721,A(slabs[0])-(11.1-.74)*1.52);
adjust(1709,-(5.38-.63)*(1.05+.55));
adjust(1686,4.84*2.66-floorArea(18));
adjust(1699,-1.11*6.4);
adjust(1813,-4.18*1.19);
const cap=kit.boxes.find(t=>t.id===1771&&t.y===28.99&&t.h===32.3);
assert(cap&&abs(A(cap)-4.78*4.1)<1e-5);
adjust(1771,-2.02*4.1);
const rows=s.displaced.map(t=>{
  const [low,high]=before(t),room=count.get(t.id);
  return {id:t.id,low,high,room,minLoss:low-room,maxLoss:high-room};
}).sort((a,b)=>b.minLoss-a.minLoss);
const totals=Object.fromEntries(['low','high','room','minLoss','maxLoss'].map(k=>[k,sum(rows.map(t=>t[k]))]));
const {low,high,room,minLoss,maxLoss}=totals;
console.table(rows.map(fmt));
console.log('Enclosed',fmt(totals),'lost %',[100*minLoss/low,100*maxLoss/high].map(n));
console.log('1771 share %',[100*rows[0].minLoss/maxLoss,100*rows[0].minLoss/minLoss].map(n));
const net=(lo,hi=lo)=>[n(.65*lo),n(.8*hi)];
console.log('Net at 65–80% (same convention)',net(low,high),net(room),net(minLoss,maxLoss));

// Horizontal surface inventories, not additive to the room floor areas.
const floorsAt=(name,y=0)=>sum(b.filter(t=>t.id===name&&t.y===y).map(A));
const canopy=floorsAt('bay',10.83)+floorsAt('awning',10.28);
const terrace=floorArea(81)+floorArea(90)-floorArea(93)+floorArea(99)+floorArea(100)-floorArea(101);
const upperLink=floorsAt('link',6.73);
const steps=sum(b.filter(t=>['stair','descent'].includes(t.id)).map(A));
const landings=floorArea(25)+floorArea(26)-3.72*2.94+floorArea(102);
const privateFlights=2*1.42*.291*18;
const through=(rows)=>{
  // Projection of B5 overhead masses onto the street, excluding anything
  // starting below 2.85 m. Includes pockets and closed-ended receiving bays.
  const xs=[...new Set(rows.flatMap(t=>[t.u0,t.u1]))].sort((a,b)=>a-b);
  let m=0;
  for(let i=1;i<xs.length;i++){
    const x=(xs[i-1]+xs[i])/2,strip=rows.filter(t=>x>t.u0&&x<t.u1);
    const zs=[...new Set(strip.flatMap(t=>[t.v0,t.v1]))].sort((a,b)=>a-b);
    for(let j=1;j<zs.length;j++){
      const z=(zs[j-1]+zs[j])/2;
      const col=strip.filter(t=>z>t.v0&&z<t.v1);
      if(col.length&&col.every(t=>t.y>=2.85))m+=(xs[i]-xs[i-1])*(zs[j]-zs[j-1]);
    }
  }
  return m;
};
const street=sum(b.filter(t=>t.y===0).map(A)),volume=sum(b.map(t=>A(t)*(t.h-t.y)));
assert.equal(n(street),1044.40);
assert.equal(n(volume),10881.28);
console.log('B5 street, volume, open inventories',fmt({street,volume,canopy,terrace,openRoof:terrace-canopy,upperLink,steps,landings,privateFlights,through:through(b)}));
const oldArcades=sum(s.displaced.map(t=>dist(t.p[0],t.p[1])*(t.id===1771?3.2:['stairs','pencil'].includes(t.kind)?.6:0)));
console.log('Old frontage allowance, flats terrace setback, stairs type exterior pads',fmt({oldArcades,oldSetback:L*retreat,pads:4*2.6*1.7}));

// Recovery entirely within surveyed mass. Plinth and solid upper stacks
// would need a new fit-out. Keep occupied rooms, bridges and landings.
const linen=floorArea(102),press=floorArea(9),work=floorArea(79),gateway=floorArea(101);
const fixed=linen+press+work;
assert.equal(b[102].id,'landing');
assert(kit.boxes.some(t=>t.id==='landing'&&t.h===3.6&&abs(A(t)-linen)<1e-5));
assert(b[9].h>=3.8+4*2.9&&b[79].h>=3+3*2.9);
assert.equal(n(kit.boxes.find(t=>t.id===1771&&t.y===28.99&&t.h===32.3).h),32.3);
const extra=fixed+gateway;
console.log('Inside shell',fmt({linen,press,work,fixed,gateway,extra}),net(fixed),net(extra));
console.log('Remaining loss range',net(minLoss-fixed,maxLoss-fixed),net(minLoss-extra,maxLoss-extra));
console.log('Total % recovered',n(100*fixed/maxLoss),n(100*fixed/minLoss),n(100*extra/minLoss));

// Two counterfactual overhangs. Only sample numeric intervals, never
// construct City features. Test sky from the affected parts of the route,
// including the upper stair and the protected avenue approach.
const overhang=[
 {name:'north above private stair',i:1,range:[-7.88,-4,7.7,18.5,6.8,10.2],m2:A(b[1])},
 {name:'south beyond dye shop',i:101,range:[7.85,17.85,125.65,132.5,11.44,25.48],m2:(4*10+7.98)*6.85}
];
const angular=[];
for(let a=0;a<360;a+=15)for(const alt of [30,45,60,75]){
  const slope=Math.tan(alt*Math.PI/180);
  angular.push([Math.cos(a*Math.PI/180)/slope,Math.sin(a*Math.PI/180)/slope]);
}
angular.push([0,0]);
const probes=[];
function sample(name,points){
  const path=points.map(([x,z,y=0])=>[x,z,y+1.6]);
  for(let i=1;i<path.length;i++){
    const a=path[i-1],c=path[i],steps=Math.ceil(dist(a,c));
    for(let j=0;j<steps;j++)probes.push({name,pt:a.map((v,i)=>v+j*(c[i]-v)/steps)});
  }
  probes.push({name,pt:path.at(-1)});
}
sample('walk',[[0,-3],[0,22],[-1.41,28],[-1.41,41.3],[4.7,41.3],[4.7,54.1],[0,54.1],[0,69],[0,75.58],[8.2,75.58],[8.2,90],[8.2,104.6],[0,104.6],[0,116],[0,136.2],[0,152.2]]);
sample('roof and stairs',[[2.6,98,7.2],[2.6,111.12,7.2],[5.54,111.12,7.2],[5.54,123.54,7.2],[2.6,123.54,7.2],[2.6,127.47,7.2],[5.85,127.47,7.2],[12.81,127.47,3.6],[14.66,127.47,3.6],[14.66,131.5,3.6],[12.81,131.5,3.6],[5.85,131.5],[2.3,131.5],[2.3,136.2]]);
sample('avenue approach',[[2.3,136.2],[16.38,136.2]]);
const footprint=t=>rect(t.u0,t.u1,t.v0,t.v1);
const prior=[...s.existing.map(t=>({p:t.p,y:0,h:t.height})),...b.map(t=>({p:footprint(t),y:t.y,h:t.h}))].map(t=>({...t,r:edges(t.p)}));
// Intersect an ascending line with the vertical extent and planar halfspaces.
function occludes([x,z,y],[dx,dz],obstacle){
  let lo=max(.001,obstacle.y-y),hi=obstacle.h-y;
  if(hi<=lo)return false;
  for(const {a:[u,v],in:[nx,nz]} of obstacle.r){
    const q=nx*(x-u)+nz*(z-v),r=nx*dx+nz*dz;
    if(abs(r)<1e-9){if(q<0)return false;continue;}
    if(r>0)lo=max(lo,-q/r);else hi=min(hi,-q/r);
    if(hi<=lo)return false;
  }
  return true;
}
for(const {name,range:[l,r,t,d,y,h],m2} of overhang){
  const p=rect(l,r,t,d),test=[{r:edges(p),y,h}];
  if(l===7.85)test.push({r:edges(rect(9.87,r,t,d)),y:h,h:28.99});
  const overlaps=prior.filter(q=>q.h>y&&q.y<test.at(-1).h&&area(q.r.reduce((p,e)=>p.length?cut(p,...e.a,...e.in):[],p))>.0001);
  assert.equal(overlaps.length,0);
  let touched=0,worst=0,pt,loss=0;
  const byRoute={};
  for(const {name:route,pt:q} of probes){
    const blocked=angular.filter(v=>test.some(t=>occludes(q,v,t))&&!prior.some(t=>occludes(q,v,t))).length;
    if(!blocked)continue;
    touched++;loss+=blocked;
    byRoute[route]=(byRoute[route]||0)+1;
    if(blocked>worst){worst=blocked;pt=q.map(n);}
  }
  assert(touched>0);
  console.log(name,{gross:n(m2),probes:probes.length,rays:angular.length,touched,byRoute,loss,worst,pt});
}
