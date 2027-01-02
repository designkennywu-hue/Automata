// node chunk/audit/overlap.mjs city [seed] [--all] [--strict] | --self-test
// Inspect *generated* instances. These are candidates for inspection, never an
// automatic deletion list. All units are metres. X/Z rotation follows room-sites.js.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { load } from './load.mjs';

const round=n=>Math.round(n*1000)/1000;
const freestanding=/^(inCup|inPot|inJar|inCask|inBowl|inFlask|inRiceBag|inTeaDrum|inDish|car|coach)$/;
function shape(kind,mesh,id,x,y,z,a,w,h,d) {
  const c=Math.cos(a),s=Math.sin(a);
  return {kind,mesh,id,x,y,z,w,h,d,c,s,
    ex:(Math.abs(c)*w+Math.abs(s)*d)/2,ez:(Math.abs(s)*w+Math.abs(c)*d)/2};
}
function entities({data:D,draws,interiors=[]}) {
  const objects=[];
  for(const draw of draws) {
    const {mesh,first,count}=draw;
    if(draw.mover || mesh!=='box'&&!freestanding.test(mesh)) continue;
    for(let id=first;id<first+count;id++){
      const i=id*12, flag=D[i+7], w=D[i+4],h=D[i+5],d=D[i+6];
      if(flag&(32|256|1024|2048|4096) || Math.min(w,h,d)<=0 || D[i+1]<-800)continue;
      // Structural massing only. Rails, facades, mounted signs and thin
      // partitions can meet their host. They still support other objects.
      let kind='prop';
      if(mesh==='box'){
        if(!draw.tenant && !(flag&8192) && [0,1,2,9].includes(flag&15) &&
            Math.min(w,d)>=4 && h>=3 && Math.max(w,d)<=165)kind='building';
        else if(!(draw.tenant && (flag&8192) && Math.min(w,d)>=.33 && Math.max(w,d)<=2.8 &&
            h>=.5 && h<=2.25 && Math.min(w,d)*h>=.26))continue;
      }
      objects.push(shape(kind,mesh,id,D[i],D[i+1],D[i+2],D[i+3],w,h,d));
    }
  }
  for(const [i,f] of interiors.entries()){
    // A lease has a known 8.4 × 7.2 base. For custom addresses without a
    // measured volume do not invent a footprint. Still check their props.
    if(!f.volume&&!f.lease)continue;
    const {w,d,H,center}=f.volume??{w:8.4,d:7.2,H:3.36,center:0};
    const [x,z]=f.at(0,center??0);
    objects.push(shape('room',f.title,'site-'+i,x,f.y,z,f.a,w,H,d));
  }
  return objects;
}
function penetration(a,b) {
  const dy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
  const dx=b.x-a.x,dz=b.z-a.z;
  if(dy<=0||Math.abs(dx)>=a.ex+b.ex||Math.abs(dz)>=a.ez+b.ez)return 0;
  // Project both rectangles on both pairs of edge normals (SAT).
  const C=Math.abs(a.c*b.c+a.s*b.s),S=Math.abs(a.c*b.s-a.s*b.c);
  return Math.min(dy,(a.w+b.w*C+b.d*S)/2-Math.abs(dx*a.c-dz*a.s),
    (a.d+b.d*C+b.w*S)/2-Math.abs(dx*a.s+dz*a.c),
    (b.w+a.w*C+a.d*S)/2-Math.abs(dx*b.c-dz*b.s),
    (b.d+a.d*C+a.w*S)/2-Math.abs(dx*b.s+dz*b.c));
}
const describe=b=>({kind:b.kind,mesh:b.mesh,id:b.id,at:[b.x,b.y,b.z].map(round)});
function scan(objects,floor,limit) {
  const grid=new Map(), counts={buildings:0,rooms:0,props:0,intrusions:0,floating:0,sunk:0},
    samples={},coverage={buildings:0,rooms:0,props:0,support:0,noFloor:0,joins:0,
      supportedStacks:0,stackExamples:[]};
  function log(key,a,b,delta){
    counts[key]++;
    const s=samples[key]??=[];
    if(s.length<limit)s.push({...describe(a),...(b?{other:describe(b)}:{}),metres:round(delta)});
  }
  for(const b of objects){
    coverage[b.kind+'s']++;
    const seen=new Set();
    for(let ix=Math.floor((b.x-b.ex)/16);ix<=Math.floor((b.x+b.ex)/16);ix++)
    for(let iz=Math.floor((b.z-b.ez)/16);iz<=Math.floor((b.z+b.ez)/16);iz++){
      const k=ix+','+iz;
      if(!grid.has(k))grid.set(k,[]);
      const bucket=grid.get(k);
      for(const a of bucket){
        if(seen.has(a))continue;
        seen.add(a);
        if(a.kind==='room'&&b.kind==='prop'||b.kind==='room'&&a.kind==='prop')continue;
        const delta=penetration(a,b);
        if(delta<=0)continue;
        const small=Math.min(a.w,a.d,a.h,b.w,b.d,b.h);
        // Small overlaps of the base of nested plates and tiny contact seams
        // are intentional. Rooms own their furnishings. A deep intrusion by
        // structural mass into the usable room remains a candidate.
        const tolerance=a.kind==='prop'||b.kind==='prop'?Math.max(.006,.20*small):.16;
        const nested=a.mesh==='inDish'&&b.mesh==='inDish'&&Math.hypot(a.x-b.x,a.z-b.z)<.02&&Math.abs(a.y-b.y)>.003;
        if(delta<=tolerance||nested){coverage.joins++;continue;}
        log(a.kind===b.kind?a.kind+'s':'intrusions',b,a,delta);
      }
      bucket.push(b);
    }
  }
  // A tower can continue through a belt course or an inserted mass. Its
  // roof lies above the column search ceiling. Check the base against the
  // complete structural index in either draw order. Keep SAT candidates
  // separate, since some of these connections still need review.
  function hostAt(b,x,z,up){
    const bucket=grid.get(Math.floor(x/16)+','+Math.floor(z/16));
    return bucket?.find(a=>{
      if(a===b||a.kind!=='building'||a.y>=b.y||a.y+a.h<=b.y+up)return false;
      const dx=x-a.x,dz=z-a.z;
      return Math.abs(dx*a.c-dz*a.s)<a.w/2 && Math.abs(dx*a.s+dz*a.c)<a.d/2;
    });
  }
  for(const b of objects){
    if(b.kind==='room')continue;
    // Sample below the top of this object, so its own surface is never
    // counted as support. Use the game's collision columns, including
    // elevated decks and custom triangle floors. A corner can bear weight.
    const big=b.kind==='building', vehicle=/^(car|coach)$/.test(b.mesh);
    const eps=big?.30:vehicle?.125:.022;
    const up=Math.min(b.h*.8,big?1.6:vehicle?.5:.18);
    const levels=[],base=[];
    for(const [u,v] of [[0,0],[-1,-1],[1,-1],[-1,1],[1,1]]){
      const x=b.x+.32*(b.c*u*b.w+b.s*v*b.d),z=b.z+.32*(b.c*v*b.d-b.s*u*b.w);
      if(big)base.push([x,z]);
      const y=floor(x,z,b.y,up,b);
      if(Number.isFinite(y)&&y>-9998)levels.push(y);
      if(!big&&!vehicle&&Math.abs(y-b.y)<=eps)break;
    }
    if(!levels.length){coverage.noFloor++;continue;}
    coverage.support++;
    const gap=b.y-Math.max(...levels);
    if(gap>eps){
      let host;
      for(const [x,z] of base)if((host=hostAt(b,x,z,up)))break;
      if(host){
        coverage.supportedStacks++;
        if(coverage.stackExamples.length<limit)coverage.stackExamples.push({id:b.id,host:host.id,at:describe(b).at});
      }else log('floating',b,null,gap);
    }
    // Embed footings and walls in uneven terrain. Report only when every
    // sample lies below the supporting surface beyond the foundation margin.
    const buried=Math.min(...levels)-b.y;
    if(buried>eps&&levels.length===5)log('sunk',b,null,buried);
  }
  return {counts,samples,coverage};
}
function supports({W,grounds,skin}){
  // W.floor includes the query object's own triangles (e.g. an axle 23 cm
  // off the road). Reuse the collision index, excluding that instance only.
  const B=grounds(W,undefined,true);
  return (x,z,y,up,subject)=>{
    const ceiling=y+up;
    // Terrain is a support even if the whole base was placed below grade.
    // Keep the upward search limit for overlapping floors and overhead decks.
    let best=W.ground(x,z);
    if(!Number.isFinite(best))best=-9999;
    function take(h){if(h<=ceiling&&h>best)best=h;}
    const own=W.raw.kind[subject.id]===8?W.raw.skin(subject.id):null;
    for(const b of B.list(x,z)){
      if(b===own||b.y0>ceiling||b.y1<best||x<b.x0||z<b.z0||x>b.x1||z>b.z1)continue;
      if(b.skin){skin.levels(b,x,z,best,ceiling,take);continue;}
      if(b.c!==undefined){
        const dx=x-b.cx,dz=z-b.cz,u=(dx*b.c-dz*b.s)/b.hw,v=(dx*b.s+dz*b.c)/b.hd;
        if(Math.abs(u)>1||Math.abs(v)>1||b.round&&u*u+v*v>1)continue;
      }
      take(b.tilt?b.tilt(x,z):b.y1);
    }
    return best;
  };
}
export async function audit(L,{all=false}={}) {
  return scan(entities(L.world),supports(L),all?Infinity:5);
}
function selfTest(){
  const box=(x,y,z=0,a=0,w=5,h=5,d=6,flag=1)=>[x,y,z,a,w,h,d,flag,0,0,0,0];
  const room=(x,title)=>({title,lease:'market',at:()=>[x,0],a:0,y:0});
  const rows=[box(0,0),box(5,0),box(2,0,2,.55),box(15,0,0,0,.16,2,7),
    box(0,2,3,0,2,1,.05,71),box(20,.4),box(30,-.7),
    box(47,0,0,0,.5,.5,.5),box(47.1,0,0,0,.5,.5,.5),box(50,.15,0,0,.4,.6,.4),box(52,-.08,0,0,.3,.4,.3)];
  const world={data:rows.flat(),draws:[{mesh:'box',first:0,count:7},{mesh:'inPot',first:7,count:4}],
    interiors:[room(100,'A'),room(106,'B'),room(0,'C')]};
  const r=scan(entities(world),()=>0,10);
  assert.equal(r.counts.buildings,2); assert.equal(r.counts.rooms,1); assert.equal(r.counts.props,1);
  assert.equal(r.counts.floating,2);assert.equal(r.counts.sunk,2);assert.ok(r.counts.intrusions);
  assert.ok(!JSON.stringify(r.samples).includes('"id":4,'));
  const strip=x=>shape('building','box',0,x,0,0,Math.PI/4,1,4,12);
  assert.ok(penetration(strip(0),strip(2))<=0);
  assert.equal(scan([strip(0)],()=>.12,1).counts.sunk,0);
  const buried=shape('prop','inPot',0,0,-.26,0,0,.5,.5,.5);
  const ground=supports({W:{ground:()=>0,raw:{kind:[0]}},grounds:()=>({list:()=>[]})});
  assert.equal(scan([buried],ground,1).counts.sunk,1);
  // City 8. The host continues 52 m above this floor. A second mass on
  // the same axis above the actual roof must still fail. A diagonal near
  // miss inside the host's axis-aligned bounds must also remain visible.
  const stack=(id,x,y,z,w,h,d)=>shape('building','box',id,x,y,z,-2.36866,w,h,d);
  const host=stack(11312,316.733,28.107,7044.748,44.64,78.243,27.075);
  const belt=stack(11359,316.733,53.927,7044.748,45.44,3.6,27.875);
  const floating=stack(11360,316.733,107,7044.748,6,4,6);
  const miss=stack(11361,336.733,53.927,7064.748,6,4,6);
  for(const order of [[host,belt],[belt,host]]){
    const s=scan([...order,floating,miss],()=>28.107,10);
    assert.equal(s.coverage.supportedStacks,1);
    assert.equal(s.coverage.stackExamples[0].host,11312);
    assert.equal(s.counts.buildings,1,'Deep overlap still reported');
    assert.deepEqual(s.samples.floating.map(p=>p.id),[11360,11361]);
  }
  console.log('PASS overlap: planted intersections, buried and floating props and buildings, rotated separation, joins, City 11359 supported inside 11312 in either order');
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const [biome='city',seed]=process.argv.slice(2).filter(s=>!s.startsWith('--'));
  if(process.argv.includes('--self-test')) selfTest();
  else{
    const r=await audit(await load(biome,seed==null?undefined:+seed),{all:process.argv.includes('--all')});
    console.log(JSON.stringify(r,null,2));
    if(process.argv.includes('--strict')&&Object.values(r.counts).some(Boolean))process.exitCode=1;
  }
}
