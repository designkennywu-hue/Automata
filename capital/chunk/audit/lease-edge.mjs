// Offline plan checks only. Run from capital with node chunk/audit/lease-edge.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const B7=read('chunk/shots/city/B7/survey.json');
const B11=read('chunk/shots/city/B11-west/checks.json');
const R=read('research/campus-register.json');
const survey=read('research/court-refits.json').survey;
const {origin:[X,Z],angle}=B7;
const {sin,cos,hypot,abs,max,min,ceil}=Math,c=cos(angle),s=sin(angle);
const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];
const world=([u,v])=>[X+c*u+s*v,Z-s*u+c*v];
const distance=([a,b],[c,d])=>hypot(c-a,d-b);
const box=([a,b,l,h])=>[[a,l],[b,l],[b,h],[a,h]];
const pair=(p,q)=>p.map((v,i)=>v-q[i]);
const dot=([a,b],[c,d])=>a*c+b*d;
const row=t=>[t.u0,t.u1,t.v0,t.v1].map(v=>+v.toFixed(7));
const near=([x,y],[l,r,t,b])=>hypot(max(0,l-x,x-r),max(0,t-y,y-b));
const parts=p=>p.map((a,i)=>[a,p[(i+1)%p.length]]);
function foot(p,[a,b]){
  const d=pair(b,a),k=min(1,max(0,dot(pair(p,a),d)/dot(d,d)));
  return distance(p,a.map((m,i)=>m+k*d[i]));
}
function extent(p,e){
  const d=pair(e[1],e[0]),a=p.map(q=>dot(q,[-d[1],d[0]])/hypot(...d));
  return [min(...a),max(...a)];
}
function gap(p,q){
  const edges=[...parts(p),...parts(q)];
  const separate=edges.some(e=>{
    const [a,b]=extent(p,e),[c,d]=extent(q,e);
    return b<c||d<a;
  });
  return separate?min(...p.flatMap(a=>parts(q).map(e=>foot(a,e))),...q.flatMap(a=>parts(p).map(e=>foot(a,e)))):0;
}
const paths=Object.fromEntries(['school','workshop','walk'].map(k=>[k,B11.paths[k].map(local)]));
const margin=(p,key)=>min(...box(p).map(q=>foot(q,paths[key])))-2;
function lease(id,front,inside){
  const r=R.leases.find(t=>t.plot===id),q=survey.leases.find(t=>t.id===r.lease);
  const point=local([q.x,q.z]);
  assert(distance(point,r.B7.uv)<.0001&&abs(q.y-10.18)<1e-6);
  const signs=[r.sign.index,...r.secondary].map(k=>{
    const [x,z,y,a,w,d,slot]=R.source.frontages[k];
    return {index:k,slot,uv:local([x,z]),bottom:y-10,worldYaw:a,w,d,h:w/4};
  });
  assert.deepEqual(signs.map(t=>t.slot),[front,inside]);
  return {id,lease:q.id,use:q.use,job:q.work,oldM2:r.oldM2,point,world:[q.x,q.z],y:q.y,signs};
}
const diner=lease(1710,36,52),repair=lease(1812,63,63);
const [a,b]=diner.point,[r,t]=repair.point;
assert.deepEqual(B7.boxes.filter(o=>o.y<1&&o.h>.1&&o.u0<a&&o.u1>a&&o.v0<b&&o.v1>b).map(row),[[7.37,7.6,2.6,7.7]]);
assert(B7.boxes.some(o=>o.id===1812&&o.u0===12.2&&o.u1===18.9&&o.v0===95.8&&o.v1===102.1&&o.y===0&&o.h===11.7));
assert.equal(B11.west.blocked.length,0);
const controls=Object.fromEntries(['shop2','shop9','shop22','shop29','walk','workshop'].map(k=>{
  const trip=B11.trips[k];assert(trip&&trip.offset<.35);return [k,trip];
}));
const references=Object.fromEntries(Object.entries(B11.west.counts).filter(([k])=>k.startsWith('bay-')));
assert.equal(Object.keys(references).length,4);
const seats=B7.boxes.filter(o=>o.id===1710&&abs(o.y-.437)<1e-6&&abs(o.h-.49)<1e-6);
const keep=seats.filter(o=>o.u0<6);
assert.equal(seats.length,8);assert.equal(keep.length,6);
const opening=(raw,reveal,height)=>({raw,reveal,net:raw[1]-raw[0]-2*reveal,height});
// Finish thickness and raised edges included in net widths. Ground y=10.
// Rectangle order u0,u1,v0,v1. The diner is a serving corner open at
// the front and side. The machine has its own approach beside the stools.
Object.assign(diner,{
  ramp:[a-.914,a+.914,-.05,2.2],pad:[5.95,a+.914,2.2,4.4],
  lip:.04,axis:1,grade:.18/2.25,run:2.25,
  door:opening([2.78,4.54],.05,2.44),receiving:opening([15.82,18.75],.05,2.64),
  pickup:opening([a-.914,a+.914],.04,2.44-.18),
  seats:{former:seats.length,retained:keep.map(row)},
  edits:{wallCut:[7.37,7.60,2.60,4.40],bench:[4.54,5.81,3.88,4.53],curtainEnd:5.89},
  path:[[0,-2.72],[a,-2.72],[a,-.05],[a,2.2],[a,b],[7.12,b]],
  customer:[[0,1.6],[3.66,1.6],[3.66,3.59]],
  supply:[[0,17.24],[5.7,17.24]],
  turns:[[7.12,b,1.07]],flat:[5.99,a+.874,2.2,4.4],
  signMounts:[[4.834,2.6,2.779,'north'],[4.61,11.89,2.45,'west']],
  witnesses:[['approach',a,-1.7,1.55,a,b,.94],['street',2.2,-2,1.55,4.834,2.6,3.02],
    ['counter',.1,4.15,1.5,5.08,4.15,.96],['kitchen',.2,11.89,1.55,4.61,11.89,2.77]]
});
Object.assign(repair,{
  ramp:[12.24,14.49,101.72,103.46],pad:[14.49,18.9,101.72,103.55],
  lip:.04,axis:0,grade:.18/2.25,run:2.25,
  door:opening([r-1.08,r+1.08],.05,2.46),
  rampClear:opening([101.72,103.46],.04,2.46),
  wall:.20,south:101.72,outer:[12.2,18.9,95.8,101.72],
  room:[12.4,18.70,96,101.52],
  fixtures:{rack:[12.42,12.98,96.12,99.92],bench:[13.09,16.36,96.05,96.79],returns:[15.12,15.82,98.95,100.90]},
  path:[[8.2,104.6],[8.2,102.59],[12.24,102.59],[14.49,102.59],[15.83,102.39],[r,102.39],[r,98.28]],
  addressSpur:[[14.49,102.59],[15.83,t],[r,t]],
  turns:[[r,102.39,1.07],[r,98.28,1.07]],
  signMounts:[[r,101.72,2.78,'south'],[14.36,96,1.80,'south']],
  witnesses:[['apron',r,105.8,1.55,r,101.72,2.95],['lane',9,104.4,1.50,r,101.72,1.2],
    ['bench',r,100.42,1.73,14.36,96,2.1],['return',r,98.28,.53,r,103.5,.53]]
});
// The original B7 counter and corner supports obstruct a straight arrival.
// Only the explicitly listed cuts, seats and curtain ends are subtracted.
const screens=[];
for(const q of B7.boxes)if(q.h>.035&&q.y<2.01){
  const p=row(q);
  if(q.id===1710){
    if(p[0]===7.37&&p[2]===2.6)p[2]=4.40;
    if(p[0]>=6&&p[2]>=3&&p[3]<3.6&&q.h<.5)continue;
    if(p[0]>=4.5&&p[2]>=3.88&&p[3]<=4.53&&q.h<=.96)p[1]=5.81;
  }
  if(q.id!==1812)screens.push(p);
}
const [left,right]=repair.door.raw;
screens.push([12.2,12.4,95.8,101.72],[18.7,18.9,95.8,101.72],[12.4,18.7,95.8,96],
  [12.4,left+.05,101.52,101.72],[right-.05,18.7,101.52,101.72],...Object.values(repair.fixtures));
const close=([u,v])=>min(...screens.map(q=>near([u,v],q)));
// Stations every 20 mm, subtract half a sample from the nearest wall
// or fitting. The result bounds a centreline tube, not a swept vehicle.
function test(line,allowance=.42){
  let clearance=Infinity,at,points=0;
  for(const [i,A] of line.slice(0,-1).entries()){
    const B=line[i+1],n=ceil(distance(A,B)/.02);
    for(let j=0;j<=n;j++){
      const q=A.map((x,k)=>x+(B[k]-x)*j/n),d=close(q);points++;
      if(d<clearance){clearance=d;at=q}
    }
  }
  assert(clearance-.01>=allowance,'Blocked route '+at+' clearance '+clearance);
  return {points,wallOrFixtureMin:clearance-.01,near:at};
}
function edge(p,id){
  return gap(box(p),B7.existing.find(t=>t.id===id).p);
}
function facts(q,key,ids){
  const p=[q.ramp,q.pad];
  for(const [x,y,z] of q.turns)assert(close([x,y])>z);
  const laneGap=min(...p.map(a=>margin(a,key)));
  const next=Object.fromEntries(ids.map(id=>[id,min(...p.map(q=>edge(q,id)))]));
  const nextB7=min(...nextValues(p));
  function nextValues(p){return B7.existing.map(t=>min(...p.map(q=>gap(box(q),t.p))))}
  assert(nextB7>0&&laneGap>0);
  const corridorGap=min(...p.map(r=>r[0]-(key==='school'?2.5:12.2)));
  assert(corridorGap>0);
  const g=q.ramp,qAxis=q.axis;
  assert(abs(g[qAxis*2+1]-g[qAxis*2]-q.run)<1e-6);
  assert((q.addressSpur??q.path).some(p=>distance(p,q.point)<1e-6));
  return {next,laneGap,corridorGap,nextB7,path:test(q.path),
    turnRadii:q.turns.map(([x,y])=>close([x,y])),worldRoute:q.path.map(world)};
}
diner.check=facts(diner,'school',[1711,1712]);
repair.check=facts(repair,'workshop',[1811,1784,1785]);
repair.check.addressSpur=test(repair.addressSpur);
diner.check.customer=test(diner.customer);
diner.check.supply=test(diner.supply);
const flatClear=([x,y],B)=>min(x-B[0],B[1]-x,y-B[2],B[3]-y);
diner.check.levelRadius=flatClear(diner.turns[0],diner.flat);
repair.check.levelRadius=min(
  103.55-.04-102.39,hypot(102.39-101.72,repair.door.net/2),18.7-r);
assert(diner.check.levelRadius>=1.07&&repair.check.levelRadius>=1.07);
assert(repair.check.turnRadii.every(x=>x>=1.07));
repair.check.toEdgeAtAddress=103.55-.04-t;
assert(repair.check.toEdgeAtAddress>.42);
// The approach route ends at an address. Turning discs must fit on
// the level landing. At the exact repair address approach east and reverse.
const contact=(q,dir,rect)=>{
  const drops=[-.62,.45].map(off=>q.point.map((x,j)=>x+dir[j]*off));
  return min(...drops.map(q=>flatClear(q,rect)))-.40;
};
diner.check.deckEdgeSpare=contact(diner,[0,1],diner.flat);
repair.check.deckEdgeSpare=contact(repair,[1,0],[14.49,18.86,101.72,103.51]);
for(const q of [diner,repair]){
  assert(q.check.deckEdgeSpare>0);
  assert(q.door.net>=1.6&&q.door.height>=2.2);
  for(const [i,[u,v,y,direction]] of q.signMounts.entries()){
    const sign=q.signs[i],a=direction==='west'?v:u;
    const [left,right,low,high]=q===diner?(i?[9.88,13.91,2.33,3.31]:[2.78,7.37,2.67,3.28]):
      (i?[12.4,18.7,.18,3.40]:[12.20,18.90,2.64,3.40]);
    assert(a-sign.w/2>=left&&a+sign.w/2<=right&&y>=low&&y+sign.h<=high);
    sign.newBearingMargin=min(a-sign.w/2-left,right-a-sign.w/2,y-low,high-y-sign.h);
  }
}
const offset=([x,z])=>foot([x,z],paths.workshop)-2;
const alt={straightRamp:[r-.87,r+.87,102.1,104.35],offsetAtToe:offset([r,104.35]),
  dinerLowerLanding:[6.35,7.6,2.60,4.40]};
assert(alt.offsetAtToe<0);
alt.dinerEdgeGap=7.6-a;
assert(alt.dinerEdgeGap<.4);
repair.check.grossM2=(18.9-12.2)*(101.72-95.8);
repair.check.insideM2=(18.7-12.4)*(101.52-96);
repair.check.freeM2=repair.check.insideM2-Object.values(repair.fixtures).reduce((s,[x,y,p,q])=>s+(y-x)*(q-p),0);
const summary={frame:{origin:B7.origin,angle,rect:'u0 u1 v0 v1',axes:'u v in local metres, h above world y10',signMount:'u v bottom facing, at back of sign',witness:'name u v h targetU targetV targetH'},
  controls,references,paths,diner,repair,alt};
writeFileSync('research/lease-edge.json',JSON.stringify(summary,(_,v)=>typeof v==='number'?+v.toFixed(6):v,2)+'\n');
console.log(JSON.stringify([diner.check,repair.check,alt],(_,v)=>typeof v==='number'?+v.toFixed(4):v));
