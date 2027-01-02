// From capital: node chunk/audit/wall-rooms-plan.mjs --check
// Use --survey for an independent remeasurement in the archived copy.
// Use --probe to print only site evidence without writing a file.
import {measureSite,digest,source,ready} from './wall-rooms-survey.mjs';
import {home,work,basis,paths,drop,radius,num,len,measure} from './wall-rooms-data.mjs';
import {draw} from './wall-rooms-plate.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const {min,max,abs,hypot}=Math;
const args=new Set(process.argv.slice(2)),file=source+'research/wall-rooms';
ready();
const data=args.has('--survey')||args.has('--probe')?await measureSite():JSON.parse(readFileSync(file+'.json')).evidence;
if(args.has('--probe'))process.exit(0);
const fixed=(a,b,why)=>assert(abs(a-b)<.0001,why+' '+a+' vs '+b);
const overlaps=(a,b)=>min(a[2],b[2])-max(a[0],b[0])>1e-6&&min(a[3],b[3])-max(a[1],b[1])>1e-6;
const inside=(a,b)=>a[0]>=b[0]-1e-6&&a[1]>=b[1]-1e-6&&a[2]<=b[2]+1e-6&&a[3]<=b[3]+1e-6;
function planFit(p){
 const groups={...p.existing,...p.preserve,...p.lower},entries=Object.entries(groups);
 for(let i=0;i<entries.length;i++){
  const [k,r]=entries[i];assert(inside(r,[0,0,...p.area]),k+' spills');
  for(const [n,q] of entries.slice(i+1))assert(!overlaps(r,q),k+' and '+n);
 }
 const [x,z,X,Z]=p.lower.dock,wide=max(X-x,Z-z),minor=min(X-x,Z-z);
 fixed((x+X)/2+p.origin[0],p.dockCentre[0],'pad u');
 fixed((z+Z)/2+p.origin[1],p.dockCentre[1],'pad v');
 assert(wide>=drop[0]+.24&&minor>=drop[1]+.24);
 const views=data.sight[p===home?'home':'job'].map(({hit,site})=>{
  const [u,v,y]=p.eye;
  const X=p.origin[0]+.5*(p.window[0]+p.window[2]),q=(X-u)/(hit[0]-u);
  const h=y+q*(hit[2]-y)-p.origin[2],s=v+q*(hit[1]-v)-p.origin[1];
  assert(q>0&&q<1&&s>p.window[1]&&s<p.window[3]&&h>p.sill&&h<p.head,'View misses pane '+[s,h]);
  return {s:num(s),h:num(h),site};
 });
 return {room:num(measure([0,0,...p.area])),head:num(p.soffit-p.origin[2]),pad:[num(wide),num(minor)],spare:[num((wide-drop[0])/2),num((minor-drop[1])/2)],views};
}
const a=planFit(home),b=planFit(work),r=home.ramp,l=home.loft;
const grade=(r.y1-r.y0)/(r.end-r.toe),inset=r.end-home.origin[0];
fixed(grade*7.5,.71,'slope');assert(grade<.0951);
fixed(l.run*(l.steps-1),home.lower.stairs[3]-home.lower.stairs[1],'treads');
fixed(l.edge/l.steps,.17,'rise');
assert(inside(l.bed,l.deck[0])&&inside(l.locker,l.deck[0])&&!overlaps(l.bed,l.locker));
for(const face of l.deck)assert(!overlaps(face,home.lower.stairs)&&!overlaps(face,home.lower.dock));
for(const unit of Object.values(home.bath))assert(inside(unit,home.lower.wet));
const lower=num(a.room-inset*r.outer),upper=num(l.deck.reduce((s,o)=>s+measure(o),0));
const clear=(p,r,h)=>{const dx=max(r[0]-p[0],p[0]-r[2],0),dz=max(r[1]-p[1],p[1]-r[3],0);return hypot(dx,dz)-h};
function margin(lines){
 const furnishings={...work.existing,...work.lower,
  post:[11.1,8.5,11.25,13.5],side:[15.28,8.5,16.66,8.62],back:[11.10,13.37,16.66,13.50]};
 delete furnishings.dock;
 let gap=1e7,n=0;
 for(const line of lines)for(let i=1;i<line.length;i++){
  const from=line[i-1],to=line[i],count=Math.ceil(len([from,to])/.025);
  for(let j=0;j<=count;j++){
   const p=from.map((v,k)=>v+(to[k]-v)*j/count-work.origin[k]);
   if(p[0]>18.07)continue;
   for(const o of Object.values(furnishings))gap=min(gap,clear(p,o,radius));
   n++;
  }
 }
 assert(gap>0,'proposed counter blocks turn '+gap);
 return {stations:n,minToFixedAfterRadius:num(gap)};
}
const staff=margin([paths.job,paths.scale,paths.counter]);
const oldIntake=data.original.intake;
assert.deepEqual(oldIntake.p,[[160,-1060],[110,-1060],[81,-1060]]);
fixed(paths.station[0][0],data.original.start.x,'start u');
fixed(paths.station[0][1]+6360,data.original.start.z,'start v');
for(const line of [paths.crew,paths.job])assert.deepEqual(paths.station.at(-1),line[0]);
assert.deepEqual(paths.crew.at(-1),paths.climb[0]);
assert.deepEqual(paths.climb.at(-1),home.dockCentre);assert.deepEqual(paths.job.at(-1),work.dockCentre);
for(const [name,q] of Object.entries(data.routes)){
 assert.equal(q.collisions,0,name);
 assert.equal(q.unsupportedCentre,0,name+' support');
}
for(const g of [data.atJob,...Object.values(data.atHome)])assert.equal(g.bad,0);
assert.equal(data.rooms.length,5);
assert.equal(data.currentRooms.length,6);
assert.equal(data.currentRooms.filter(q=>q.type==='home').length,1);
for(const k of data.rooms)assert(data.currentRooms.some(q=>q.id===k.id));
assert(data.currentRooms.every(q=>q.at[2]>320&&q.at[2]<321));
assert(data.shortcut.collisions>0&&data.shortcut.contacts[0][1]===-1053);
for(const [dim,expected] of [[r.low[2]-r.low[0],2.4],[r.high[2]-r.high[0],3.32],[home.newGate[3]-home.newGate[1],r.clear],[r.clear,radius*2]])fixed(dim,expected,'landing or gate');
const centreAxis=home.dockCentre[1]-home.origin[1];
assert(home.newGate[1]<=centreAxis-.675&&home.newGate[3]>=centreAxis+.675);
assert(r.high[0]<home.dockCentre[0]-drop[0]/2&&r.high[2]>home.dockCentre[0]+drop[0]/2);
assert(home.lower.shoes[1]>centreAxis+drop[1]/2);
const lengths={toBranch:num(len(paths.station)),toHome:num(len(paths.station)+len(paths.crew)+len(paths.climb)),
 toJob:num(len(paths.station)+len(paths.job)),homeToJob:num(len(paths.crew)+len(paths.climb)+len(paths.job))};
const report={
  units:'Metres. Room-local rectangles [u0,v0,u1,v1] increase east and south. Origins [u,v,h]. Paths and sights in site axes. World [u,10+h,6360+v].',
  basis,home,work,paths,drop,radius,lengths,metrics:{
   house:{...a,lower,upper,total:num(lower+upper),below:num(l.edge-l.thick),above:num(a.head-l.edge),rise:num(r.y1-r.y0),run:num(r.end-r.toe),inset:num(inset),percent:num(grade*100),referenceM2:num(.3048**2*basis.home.ft2),referenceHeight:num(.3048*basis.home.clearFt)},
   job:{...b,booth:num(measure(work.booth)),staff}
  },evidence:data};
ready();
const json=JSON.stringify(report,null,2)+'\n',svg=draw(report);
const png=execFileSync('rsvg-convert',[],{input:svg,maxBuffer:8<<20});
assert.equal(png.subarray(1,4).toString(),'PNG');
console.log(lengths,report.metrics);
if(args.has('--check')){
 assert.equal(digest(json),digest(readFileSync(file+'.json')));
 assert.equal(digest(png),digest(readFileSync(file+'.png')));
 console.log('PASS',digest(png));
}else {writeFileSync(file+'.json',json);writeFileSync(file+'.png',png)}
