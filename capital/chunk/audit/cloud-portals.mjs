// From capital/ run node chunk/audit/cloud-portals.mjs
// Default Cloud Towers layout. Read the finished draw buffers and collision
// world once. Do not invoke either transport generator a second time.
import assert from 'node:assert/strict';
import {load} from './load.mjs';

const {world:w,W}=await load('towers');
const {H,valley:{mouths,roads}}=w;
const {hypot,abs,sin,cos,min,max,ceil}=Math;
const dist=([x,z],[u,v])=>hypot(x-u,z-v);
const fmt=n=>n.toFixed(3);
const at=(x,z)=>'('+fmt(x)+', '+fmt(z)+')';
const ramps=roads.filter(r=>r.kind==='spur');
const cuts=w.T.valleyCuts.filter(c=>c.spur);
assert.equal(mouths.length,6,'Expected four expressway mouths and two railway mouths');
assert.equal(ramps.length,6,'Missing ramp connection');
assert.equal(cuts.length,1,'Expected one direct ramp to the city kerb');

// Restrict the expensive box test to the actual portal structures. Their
// oriented bounds conservatively include the full volume of each haunch.
// W.solid below also checks the surrounding world and the existing viaduct.
const structures=[];
for(const draw of w.draws){
  if(!draw.fringe||!['arch','box','splay'].includes(draw.mesh))continue;
  for(let i=draw.first;i<draw.first+draw.count;i++){
    const j=12*i,x=w.data[j],z=w.data[j+2];
    if(!mouths.some(p=>hypot(p.x-x,p.z-z)<120))continue;
    const [y,rot,width,height,depth]=[1,3,4,5,6].map(k=>w.data[j+k]);
    assert([y,rot,width,height,depth].every(Number.isFinite)&&min(width,height,depth)>0,
      'Invalid portal geometry at instance '+i);
    structures.push({i,mesh:draw.mesh,x,y,z,c:cos(rot),s:sin(rot),width:width/2,depth:depth/2,top:y+height});
  }
}

// Separating axes of the vehicle footprint and of one rotated instance.
// Directions (tx,tz) and (s,c) point along their respective long axes.
function overlaps(o,x,z,tx,tz,halfLength,halfWidth){
  const a=o.x-x,b=o.z-z,dot=abs(o.c*tz+o.s*tx),cross=abs(o.s*tz-o.c*tx);
  return abs(a*tx+b*tz)<=halfLength+cross*o.width+dot*o.depth &&
    abs(a*tz-b*tx)<=halfWidth+dot*o.width+cross*o.depth &&
    abs(a*o.s+b*o.c)<=o.depth+cross*halfWidth+dot*halfLength &&
    abs(a*o.c-b*o.s)<=o.width+dot*halfWidth+cross*halfLength;
}

let boxes=0,columns=0;
const visited=new Set();
function checkPortal(line,end){
  const [x,z]=line.xz[end],sign=end===0?-1:1,[vx,vz]=line.t[end];
  const tag=line.name+' '+at(x,z);
  const p=mouths.find(m=>hypot(m.x-x,m.z-z)<.001);
  assert(p&&!visited.has(p),tag+' missing or duplicate portal');
  visited.add(p);
  assert(p.kind===line.kind&&abs(p.half-line.half)<.001&&abs(p.y-line.y[end])<.001&&
    hypot(p.dx-vx*sign,p.dz-vz*sign)<.00001,tag+' endpoint frame mismatch');
  const rail=line.kind==='rail',local=structures.filter(o=>hypot(o.x-x,o.z-z)<120);
  assert(local.some(o=>o.mesh==='arch'),tag+' missing arched entrance');
  // Use every occupied lateral offset with the maximum coach dimensions
  // allowed by dense.js. The cars do not pitch with the grade. Include
  // both vehicle ends even when the front overhang crosses the wrap plane.
  const movers=w.traffic.movers.filter(v=>v.path===H.lines.indexOf(line));
  const offsets=[...new Set(movers.map(v=>v.off))];
  assert.equal(offsets.length,rail?2:6,tag+' missing traffic lanes');
  const halfWidth=rail?1.45:1.25,halfLength=rail?9.4:6,base=rail?.25:.08,roof=rail?3.96:3.4;
  assert(movers.every(v=>v.size[0]<=2*halfWidth&&v.size[2]<=2*halfLength&&
    v.y>=base&&v.size[1]+v.y<=roof),tag+' update the maximum vehicle envelope');
  let clearance=Infinity,terrainGap=Infinity;
  for(let back=0;back<=60;back+=.5){
    const pos=end===0?back:line.len-back,y=H.high(line,pos);
    const [cx,cz]=H.at(line,pos),[nx,nz]=H.at(line,pos,1);
    const tx=nz-cz,tz=cx-nx;
    for(const off of offsets){
      const [a,b]=H.at(line,pos,off);
      boxes++;
      for(const o of local){
        if(!overlaps(o,a,b,tx,tz,halfLength,halfWidth))continue;
        if(o.y<=y+roof&&o.top>y+base)
          assert.fail(tag+' lane '+off+' at '+at(a,b)+' intersects '+o.mesh+' instance '+o.i);
        if(o.y>y+roof)clearance=min(clearance,o.y-y-roof);
      }
      for(const u of [-halfWidth,0,halfWidth])for(const v of [-halfLength,0,halfLength]){
        const X=a+u*tz+v*tx,Z=b-u*tx+v*tz;
        const gap=y-w.plan.ground.at(X,Z).y;
        terrainGap=min(terrainGap,gap);
        // Exclude the tyre contact strip from the solid column test.
        if(!(gap>0)||W.solid(X,Z,y+base+.19,y+roof))
          assert.fail(tag+' lane '+off+' obstructed at '+at(X,Z)+' terrain gap '+fmt(gap));
        columns++;
      }
    }
  }
  assert(Number.isFinite(clearance)&&clearance>1,tag+' clearance '+clearance);
  console.log(tag,'minimum overhead',fmt(clearance),'m, deck to terrain',fmt(terrainGap),'m');
}
for(const line of H.lines)if(!line.closed&&['way','rail'].includes(line.kind)){
  checkPortal(line,0);
  checkPortal(line,line.xz.length-1);
}
assert.equal(visited.size,mouths.length,'Unmatched portal');

// Check the road surface, including along both shoulders. A bare patch
// at y=10 is a failure even when the collision fallback returns ground.
function probe(tag,x,z,throat=false){
  const y=W.floor(x,z,10.1,.3),terrain=w.plan.ground.at(x,z).y;
  if(!(y>=10.01&&y<=(throat?10.195:10.23)&&y>terrain+.005)
    ||W.solid(x,z,throat?10.24:10.25,throat?14.35:14.48))
    assert.fail(tag+' at '+at(x,z)+' floor '+y+' ground '+terrain+' or blocked headroom');
}
function collectorEdge([x,z]){
  return roads.some(({kind,xz:[[a,b],[c,d]],half})=>{
    if(kind!=='street')return false;
    const u=c-a,v=d-b,t=((x-a)*u+(z-b)*v)/(u*u+v*v);
    return t>0&&t<1&&abs(hypot(x-a-t*u,z-b-t*v)-half)<.002;
  });
}
const connected=new Set();
let rim=0,surface=0,throats=0,total=0;
for(const {xz} of ramps){
  const ramp=H.drops.find(line=>dist(line.xz.at(-1),xz[0])<.001);
  assert(ramp&&!connected.has(ramp),'Disconnected or duplicate ramp at '+at(...xz[0]));
  connected.add(ramp);
  const tag='Ramp '+H.lines.indexOf(ramp),[x,z]=xz.at(-1);
  const city=hypot(x-cuts[0].x,z-cuts[0].z)<.001;
  if(city)rim++;
  else assert(collectorEdge([x,z]),tag+' misses collector edge '+at(x,z));
  const points=[...ramp.xz.slice(-3,-1),...xz];
  let length=0,tx,tz;
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i],l=hypot(c-a,d-b);
    assert(l>.001&&Number.isFinite(l),tag+' invalid section '+i);
    if(i>2)length+=l;
    tx=(c-a)/l;tz=(d-b)/l;
    const steps=ceil(l/.38);
    // Sample each join on both normals to cover the two edges of a turn.
    for(let j=0;j<=steps;j++)for(let k=-5;k<=5;k++){
      const s=j/steps,u=k*.68;
      probe(tag,a+(c-a)*s-tz*u,b+(d-b)*s+tx*u);
      surface++;
    }
  }
  // Continue through the actual join, at 10 cm intervals. The rim needs
  // another 11.5 m to cross the footway and reach the original lanes.
  for(let i=-60;i<=(city?157:42);i++)for(let k=-26;k<=26;k++){
    probe(tag+' throat',x+(tx*i-tz*k)*.1,z+(tz*i+tx*k)*.1,true);
    throats++;
  }
  console.log(tag,fmt(length),'m to',city?'rim':'collector',at(x,z));
  total+=length;
}
assert.equal(rim,1,'Missing rim connection');
console.log(visited.size,'portals,',boxes,'vehicle envelopes,',columns,'clearance probes');
console.log(connected.size,'ramps,',fmt(total),'m,',surface,'surface probes,',throats,'throat probes');
