// From capital: node chunk/audit/parking-test.mjs [--rail-only | path/to/dense-before.js]
// Build the control with City parking disabled in a disposable copy. All other
// sources (including the tea marker fix) and all three seed-8 loads match.
import {cpSync,mkdirSync,readFileSync,writeFileSync,rmSync,mkdtempSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {load} from './load.mjs';
import {audit as overlap} from './overlap.mjs';
import {audit as repeat} from './repeat.mjs';
import {cityLeases} from '../../src/chunk/city-blocks.js';
import {railParking} from '../../src/chunk/city-parking.js';
import {cityCars} from '../../src/chunk/city-cars.js';
import assert from 'node:assert/strict';
const here=fileURLToPath(new URL('../../',import.meta.url));
async function control(before){
  const scratch=mkdtempSync(join(tmpdir(),'parking-test-')),root=join(scratch,'capital');
  const saved=process.env.ROOT;
  try{
    symlinkSync(join(here,'../drone'),join(scratch,'drone'),'dir');
    mkdirSync(join(root,'chunk'),{recursive:true});
    for(const dir of ['chunk/library','node_modules'])symlinkSync(join(here,dir),join(root,dir),'dir');
    cpSync(join(here,'chunk/drones.mjs'),join(root,'chunk/drones.mjs'));
    cpSync(join(here,'src'),join(root,'src'),{recursive:true});
    const file=join(root,'src/chunk/library.js'),library=readFileSync(file,'utf8');
    const original=library.replace("import {railParking} from './city-parking.js';\n",'').replace('city(seed,{parking:railParking()})','city(seed)');
    assert(!original.includes('railParking')&&original!==library,'Review parking opt-in in library.js');
    // The rail-only control retains all T-023 guards and disables only bay reservations.
    if(before==='--rail-only'){
      writeFileSync(file,library.replace('parking:railParking()','parking:{...railParking(),tryPark:()=>true}'));
    }else{
      writeFileSync(file,original);
      if(before)cpSync(resolve(before),join(root,'src/chunk/dense.js'));
    }
    process.env.ROOT=root;
    const {load}=await import('./load.mjs?parking-control');
    return await load('city',8);
  }finally{
    if(saved===undefined)delete process.env.ROOT;
    else process.env.ROOT=saved;
    rmSync(scratch,{recursive:true,force:true});
  }
}

// Independently clip a car footprint to the four sides of the shop. This also
// detects a bumper over the line when the centre is still outside the shop.
function footprint([x,z,a,w,d],[X,Z,A,W=8.6,D=8.6]){
  if(Math.hypot(x-X,z-Z)>10)return 0;
  const c=Math.cos(A),s=Math.sin(A),u=Math.cos(a),v=Math.sin(a);
  let p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
    const dx=x-X+(i*w*u+j*d*v)/2,dz=z-Z+(-i*w*v+j*d*u)/2;
    return [dx*c-dz*s,dx*s+dz*c];
  });
  for(const axis of [0,1])for(const sign of [1,-1]){
    const out=[],half=(axis?D:W)/2;
    for(const [i,b] of p.entries()){
      const a=p.at(i-1),r=half-sign*a[axis],t=half-sign*b[axis];
      if((r<0)!==(t<0))out.push(a.map((k,j)=>k+(b[j]-k)*r/(r-t)));
      if(t>=0)out.push(b);
    }
    p=out;
  }
  return Math.abs(p.reduce((sum,[x,z],i)=>sum+x*p.at(i-1)[1]-z*p.at(i-1)[0],0))/2;
}
const spots=railParking();
spots.reserve(0,0,0);
assert.equal(spots.fits(6.3,0,[1,0]),true,'bumper tangent');
assert.equal(spots.fits(6.29,0,[1,0]),false,'bumper 1 cm inside');
spots.reserve(18,1,.71);
for(let i=0;i<1000;i++){
  const x=18+7*Math.cos(13*i),z=1+7*Math.sin(19*i),a=i*.353;
  const area=footprint([x,z,a,1.7,4],[18,1,.71]);
  assert.equal(spots.fits(x,z,[Math.sin(a),Math.cos(a)]),area===0,'angled bay '+i);
  const row=railParking(),dx=(x-18)/2,dz=(z-1)/2;
  assert(row.tryPark(0,0,0,.71,1.8,1.45,4.4));
  const overlapArea=footprint([dx,dz,a,1.7,4],[0,0,.71,1.8,4.4]);
  assert.equal(row.tryPark(dx,0,dz,a,1.7,1.45,4),overlapArea===0,'crossing bays '+i);
}

const bay=railParking(),park=(x,z,a=0,y=0)=>bay.tryPark(x,y,z,a,1.7,1.45,4);
assert(park(0,0));
assert(!park(1.7,0),'side contact');
assert(!park(2.8,0,Math.PI/2),'crossing bumper');
assert(park(1.71,0),'one centimetre gap and no phantom reservations');
assert(park(0,0,0,3.6),'separate parking deck');
assert(!park(0,3.99),'end contact');
assert(park(0,4.01),'bumper clearance');

// Slice the two actual sedan meshes through their belt lines. Strictly
// crossing segments prove a visible intersection even where the rectangular
// footprint is conservative at a rounded corner. Vehicle material 14 skips
// the anti-z-fight expansion.
const slices=[];
cityCars((name,faces)=>{
  const lines=[];
  for(const {P} of faces)for(const tri of [[P[0],P[1],P[2]],[P[0],P[2],P[3]]]){
    const ends=[];
    for(const [i,p] of tri.entries()){
      const q=tri.at(i-1);
      if((p[1]<.45)===(q[1]<.45))continue;
      const t=(.45-p[1])/(q[1]-p[1]);
      ends.push([p[0]+t*(q[0]-p[0]),p[2]+t*(q[2]-p[2])]);
    }
    if(ends.length===2)lines.push(ends);
  }
  slices.push({name,lines});
});
function sliceAt({x,z,a,width,depth},lines){
  const c=Math.cos(a),s=Math.sin(a);
  return lines.map(line=>line.map(([u,v])=>[x+c*u*width+s*v*depth,z-s*u*width+c*v*depth]));
}
const side=([x,z],[X,Z],[u,v])=>(X-x)*(v-z)-(Z-z)*(u-x);
function crossed(a,b,{lines}){
  const other=sliceAt(b,lines);
  return sliceAt(a,lines).some(([p,q])=>other.some(([r,s])=>
    side(p,q,r)*side(p,q,s)<0&&side(r,s,p)*side(r,s,q)<0));
}
// Positive values give minimum translation along one of the four edge
// normals. A negative result bounds the clear gap on a separating axis.
function penetration(a,b){
  const span=(q,t)=>(Math.abs(Math.cos(q.a-t))*q.width+Math.abs(Math.sin(q.a-t))*q.depth)/2;
  return Math.min(...[a.a,a.a+Math.PI/2,b.a,b.a+Math.PI/2].map(t=>
    span(a,t)+span(b,t)-Math.abs((a.x-b.x)*Math.cos(t)-(a.z-b.z)*Math.sin(t))));
}
function checkPairs(w,cars,hits){
  // Draw IDs follow material batches. Collision records retain generation order.
  const key=(x,z)=>[Math.fround(x),Math.fround(z)].join(',');
  const pending=new Map(cars.map(c=>[key(c.x,c.z),c]));
  assert.equal(pending.size,cars.length,'duplicate car centres');
  let broad=0,confirmed=0,gap=Infinity;
  const kept=[];
  for(const [mesh,X,Y,Z] of w.solids){
    if(mesh!=='car'||Y<0)continue;
    const k=key(X,Z),car=pending.get(k);
    if(!car)continue;
    pending.delete(k);
    if(hits.some(h=>h.id===car.id))continue;
    const {id,x,y,z,a,width,height,depth}=car;
    let ok=true;
    for(const other of kept){
      if(y+height<=other.y||other.y+other.height<=y)continue;
      if(2*Math.hypot(x-other.x,z-other.z)>Math.hypot(width,depth)+Math.hypot(other.width,other.depth))continue;
      broad++;
      const area=footprint([x,z,a,width,depth],[other.x,other.z,other.a,other.width,other.depth]);
      const depthM=penetration(car,other);
      if(area<=1e-6){
        assert(depthM<0,'touching or shallow overlap at '+k);
        gap=Math.min(gap,-depthM);
        continue;
      }
      assert(depthM>0);
      assert.equal(y,other.y);
      assert.equal(height,other.height);
      for(const slice of slices)assert(crossed(car,other,slice),slice.name+' collision needs inspection at '+k);
      hits.push({id,kept:other.id,x,z,areaM2:+area.toFixed(3),depthM:+depthM.toFixed(3)});
      confirmed++;
      ok=false;
      break;
    }
    if(ok)kept.push(car);
  }
  assert.equal(pending.size,0,'stationary cars without collision records');
  console.log('Candidate pairs',broad,'crossing both sedan meshes',confirmed,'smallest clear projection',gap.toFixed(5));
}
const digest=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex');
async function sample(L){
  const w=L.world,D=w.data,cars=[],shops=[];
  for(const d of w.draws){
    if(d.mover||!['box','car'].includes(d.mesh))continue;
    for(let id=d.first;id<d.first+d.count;id++){
      const [x,y,z,a,width,height,depth]=D.subarray(id*12,id*12+7);
      const q={id,x,y,z,a,width,height,depth};
      if(d.mesh==='car')cars.push(q);
      else if(Math.abs(width-8.6)+Math.abs(depth-8.6)+Math.abs(height-4.7)<.001)shops.push(q);
    }
  }
  const hits=[];
  for(const car of cars)for(const shop of shops){
    const {x,y,z,a,width,height,depth}=car;
    if(y+height<=shop.y||shop.y+shop.height<=y)continue;
    const area=footprint([x,z,a,width,depth],[shop.x,shop.z,shop.a]);
    if(area>1e-6)hits.push({id:car.id,shop:shop.id,x,z,areaM2:+area.toFixed(3)});
  }
  checkPairs(w,cars,hits);
  // Remove only the independently verified offending copies from the control.
  // Compare every other draw in order, including colour, seed and culling data.
  const skip=new Set(hits.map(h=>h.id).sort((a,b)=>a-b)),stream=createHash('sha256');
  for(const {first,count,...draw} of w.draws){
    const end=first+count,removed=[...skip].filter(id=>id>=first&&id<end);
    if(removed.length===count)continue;
    stream.update(JSON.stringify({...draw,count:count-removed.length}));
    let from=first;
    for(const id of [...removed,end]){
      stream.update(D.subarray(from*12,id*12));
      from=id+1;
    }
  }
  const solids=w.solids.filter(([mesh,x,,z])=>mesh!=='car'||!hits.some(h=>Math.fround(x)===h.x&&Math.fround(z)===h.z));
  assert.equal(w.solids.length-solids.length,skip.size,'car collision records');
  const marker=w.places.find(p=>p[3]==='teagate'),eye=w.shotsExtra.teagate;
  assert(marker&&Math.hypot(marker[1]-eye.x,marker[2]-eye.z)<.001,'tea marker must coincide with entry shot');
  for(const [type,x,z] of cityLeases)
    assert(w.interiors.some(f=>f.type===type&&Math.hypot(f.x-x,f.z-z)<.025),'lost '+type+' at '+[x,z]);
  const rooms=w.interiors.map(f=>[f.title,f.type,f.lease,f.x,f.y,f.z,f.a,f.route]);
  const geometry=stream.digest('hex');
  const registry=digest([w.log.plots,w.retail,w.places,w.properties,rooms,w.shotsExtra,w.traffic]);
  const audit=await overlap(L,{all:true});
  const propHits=(audit.samples.props||[]).filter(p=>hits.some(h=>
    h.id===p.id&&h.kept===p.other.id||h.id===p.other.id&&h.kept===p.id)).length;
  return {cars:cars.length,copies:w.copies,shops:shops.length,hits,propHits,geometry,registry,solids:digest(solids),
    retail:w.retail.length,rooms:rooms.length,properties:w.properties.length,
    overlap:audit.counts,repeat:(await repeat(L)).counts};
}
const before=await sample(await control(process.argv[2]));
const now=await sample(await load('city',8));
assert.deepEqual(await sample(await load('city',8)),now,'two independent builds');
assert(before.hits.length>0,'parking control has no known defects, review the fixture');
assert.equal(before.hits.filter(h=>h.shop!=null).length,before.overlap.intrusions,'cross-check intrusion count');
assert(before.hits.some(h=>h.kept!=null),'control lost all car conflicts');
const removed=new Set(before.hits.map(h=>h.id)).size;
assert.deepEqual(now,{...before,cars:before.cars-removed,copies:before.copies-removed,
  hits:[],propHits:0,overlap:{...before.overlap,intrusions:0,props:before.overlap.props-before.propHits}},
  'only cars crossing shops or previously parked cars may change');
console.log(JSON.stringify({omitted:before.hits,originalCars:before.cars,originalCopies:before.copies,
  originalIntrusions:before.overlap.intrusions,now,leasesChecked:cityLeases.length,deterministic:true},null,2));
