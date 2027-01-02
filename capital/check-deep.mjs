// Run with node check-deep.mjs. Use the current baked city, including meshes
// emitted by the surrounding Capital, rather than the retired two-bank map.
import assert from 'node:assert/strict';
import {buildSquare} from './src/square.js';
import {PLAN} from './src/city.js';
import {planDeep} from './src/canalcity.js';
import {corridors, civicWalks, joinBoulevards, reserveDecks} from './src/canal-plan.js';
import {roadReserve} from './src/road-reserve.js';
import {pylons} from './src/canal-structures.js';

const strip=roadReserve();
strip.add([-10,0,-1],[10,0,-1],[10,0,1],[-10,0,1]);
assert(strip.overlaps(0,3,Math.PI/2,12,1)); // crosses with all corners outside
assert(!strip.overlaps(0,3,0,12,1));
assert(strip.overlaps(11,2,Math.PI/4,1,4));
assert(!strip.overlaps(11,2,-Math.PI/4,1,4));
const lane={w:5,p:[[-40,0],[40,0]],blind:true};
assert.equal(joinBoulevards([lane],[{p:[[45,-50],[45,50]],half:3}],()=>false).length,0);
const cut=civicWalks([lane],[{x:0,z:0,r:10}]);
assert.equal(cut.length,3);
assert.deepEqual(cut[0].p.at(-1),[-14,0]);
assert.deepEqual(cut[1].p[0],[14,0]);
assert.deepEqual(cut[2].p[0],cut[2].p.at(-1));

const city=planDeep(PLAN.canal,PLAN.floor);
const main=corridors(city.roads,[],{lines:[]}).ground;
assert(city.joins.length>1500);
for(const j of city.joins) {
  assert(main.contains(...j.point));
  assert(!(j.end && j.street.blind));
}
assert.equal(city.H.tight.length,0);
assert(city.H.lines.length>0 && city.H.screws.length===2);
for(const line of city.H.lines) {
  assert(line.y.every(Number.isFinite) && line.y.length===line.xz.length);
  assert(line.s.every((s,i)=>!i || s>line.s[i-1]));
}
for(const z of city.legs) assert(!city.corridors.blocked(0,z,0,194,26,1));
for(const [z,xs] of city.slim) for(const x of xs) assert(!city.corridors.blocked(x,z,0,11,11,1));
const w=buildSquare(7,true), deep=w.plan.deep, {tables,movers}=w.traffic;
assert(w.data.every(Number.isFinite));
assert(tables.every(t=>t.L>0 && t.pts.every(Number.isFinite)));
const shapes={};
for(const m of movers) {
  assert(tables[m.path]);
  shapes[m.mesh]=(shapes[m.mesh]||0)+1;
}
const draws=w.draws.filter(d=>d.mover);
assert(draws.every(d=>d.count===shapes[d.mesh]) && draws.length===Object.keys(shapes).length);
for(const {x,z,a,width,depth,kind} of deep.supports)
  assert(!city.corridors.blocked(x,z,a,width,depth,1),kind+' pier '+[x,z]);
for(const [x] of pylons) for(const e of [-1,1])
  assert(deep.supports.some(q=>q.kind==='pylon' && Math.abs(q.x-x)<130 && e*(q.z-PLAN.canal(q.x))>50));
for(const spot of Object.values(city.spots).filter(s=>s.w))
  assert(deep.supports.some(q=>q.kind==='tower' && Math.hypot(q.x-spot.x,q.z-spot.z)<spot.w));
assert(deep.supports.some(q=>q.kind==='pump'));

// Independent of placement decisions, check final street-height volumes.
// Ignore small furnishings, vehicles, thin skins and overhead spans.
const hits=[];
let checked=0;
for(const [mesh,x,y,z,a,u,h,v,mat] of w.whole) {
  if(y>PLAN.floor+6 || y+h<PLAN.floor+2 || Math.abs(x)>7500 || z<3000 || z>5600 ||
    u<2 || v<2 || h<3 || mat==='vehicle' || mat==='leaf') continue;
  checked++;
  if(city.corridors.ground.overlaps(x,z,a,u-.2,v-.2)) hits.push([mesh,mat,x,z,u,h,v]);
}
console.log({checked,conflicts:hits.length,joins:city.joins.length,supports:deep.supports.length,refitted:deep.log.refitted});
assert(checked>10000);
assert.equal(hits.length,0,JSON.stringify(hits.slice(0,10)));

// Reserve the travelled width, excluding the parapet and lamp sockets.
// Reject intrusion between pavement and 4.6 m, even from a different level.
const lanes=roadReserve(), obstructions=[];
reserveDecks(lanes,city.H,-.7);
let elevatedChecked=0, signs=0;
for(const [mesh,x,y,z,a,width,h,depth,mat] of w.whole) {
  if(!city.inside(x,z)) continue;
  if(mat==='shopSign') signs++;
  if(y+h<PLAN.floor+2 || y>150 || h<1.3 || width<.6 || depth<.6 ||
     width>2000 || mat==='vehicle') continue;
  elevatedChecked++;
  if(lanes.overlaps(x,z,a,width,depth,0,y-4.6,y+h-.15))
    obstructions.push([mesh,mat,x,y,z,width,h,depth]);
}
console.log({elevatedChecked,obstructions:obstructions.length,signs});
assert(elevatedChecked>10000 && signs>1000);
assert.equal(obstructions.length,0,JSON.stringify(obstructions.slice(0,8)));

// A ramp may share its parent at the nose, never as the grade separates.
for(const l of city.H.lines.filter(l=>l.kind==='ramp' && l.drop)) {
  const parent=l.from||l.to;
  l.xz.forEach((point,i)=>{
    const q=city.H.project(parent,point);
    if(q.end || Math.abs(q.off)>parent.half+l.half-.3) return;
    const delta=Math.abs(l.y[i]-city.H.high(parent,q.s));
    assert(delta<=1 || delta>=7.6,'diverging decks overlap at '+point);
  });
}

// Canal east freight yard. Both opposing service lanes must reach the road,
// including the one that used to stop eleven metres short of the asphalt.
for(const [x,z] of [[2400,4677.2],[2435,4679.7]]) {
  const s=city.streets.find(s=>s.p.some(p=>p[0]===x && p[1]===z));
  assert(s && [s.p[0],s.p.at(-1)].some(([u,v])=>Math.hypot(u-2419,v-4679)<9 && main.contains(u,v)));
}
for(const [x,z,, ,arms] of city.corridors.nodes) {
  for(const a of arms) for(const b of arms)
    if(a!==b) assert(a.dx*b.dx+a.dz*b.dz<Math.cos(Math.PI/6),'overlapping fork '+[x,z]);
}
const routes=tables.filter(t=>t.boulevard);
assert(routes.length>1);
let points=0;
for(const {closed,pts} of routes) {
  assert(closed);
  assert.deepEqual(pts.slice(0,3),pts.slice(-3));
  for(let i=3;i<pts.length;i+=3){
    const x=pts[i-3],z=pts[i-1],dx=pts[i]-x,dz=pts[i+2]-z,len=Math.hypot(dx,dz);
    assert(len>0);
    const next=i+3<pts.length ? i+3 : 3;
    assert(dx*(pts[next]-pts[i])+dz*(pts[next+2]-pts[i+2])>0,'traffic doubles back at '+[x,z]);
    for(let j=0;j<len;j++) for(const offset of [-1.3,0,1.3]) {
      const u=x+(dx*j-dz*offset)/len,v=z+(dz*j+dx*offset)/len;
      assert(main.contains(u,v),'off road '+[u,v]);
      points++;
    }
  }
}
console.log({routes:routes.length,points});
