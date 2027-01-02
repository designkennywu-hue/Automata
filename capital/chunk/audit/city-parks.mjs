// node chunk/audit/city-parks.mjs [--png output-folder]
// Independent plan check on the built City. Rasterise the visible ground and
// pedestrian-height obstacles at 20 cm. Use the design only for test locations.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {crc32,deflateSync} from 'node:zlib';
import {load} from './load.mjs';

const args=process.argv.slice(2),dest=args[1];
assert(!args.length || (args.length===2 && args[0]==='--png' && dest),'Use --png output-folder');
if(dest)mkdirSync(dest,{recursive:true});
const {world,VERT,INDEX,MESH,W:physics}=await load('city',8),D=world.data;
const {min,max,abs,round,floor,ceil,sin,cos,hypot}=Math;
const parks=world.cityParks,ppm=5;
// A registration dropped in one park cannot be masked by adding a path
// elsewhere. Counts are [entrances, routes] including the original lake pier.
const minimum={3:[9,16],4:[9,17],7:[8,11],10:[11,16],11:[8,12],23:[9,15],29:[12,11],32:[14,28]};
assert.deepEqual(parks.map(c=>c.k),Object.keys(minimum).map(Number));
// Every public walk must be represented on the finder, including the pier.
// Check the expanded city bounds too. The old sheet clipped the northern lots.
const {gardens,x0,z0,size}=world.map;
assert.equal(gardens.length,parks.length,'Missing park on city map');
for(const [i,garden] of gardens.entries()){
  const k=parks[i].k,lines=garden.paths.map(p=>p.points);
  if(garden.pier)lines.push(garden.pier);
  assert(lines.length>=minimum[k][1],'Missing mapped route in lot '+k);
  assert(garden.paths.every(p=>p.width>0 && Number.isFinite(p.width)),'Invalid mapped width in lot '+k);
  for(const poly of [...lines,...garden.water,...garden.islands]){
    assert(poly.length>=2,'Empty mapped feature in lot '+k);
    for(const [x,z] of poly)assert(x>=x0 && x<=x0+size && z>=z0 && z<=z0+size,'Outside city map in lot '+k);
  }
}
const stops=new Map(world.parkStops);
assert.equal(stops.size,world.parkStops.length,'Duplicate park viewpoint');
const grade=parks.find(c=>c.railPark).railPark.grade;
const PAVE=1,GRASS=2,WATER=3,BUILDING=4,TREE=5,FIXTURE=6,BANK=7,WALK=8;
const ground={walk:WALK,pad:PAVE,deck:PAVE,grass:GRASS,verge:GRASS,pond:WATER,shore:BANK,
  parkStone:PAVE,parkSlate:PAVE,parkSand:PAVE,parkBrick:PAVE,parkBed:GRASS,
  parkTrack:PAVE,parkTeal:PAVE,parkIvory:PAVE};
const finish={parkBrick:12,parkTrack:12,parkTeal:13,parkSlate:14,parkSand:7,parkIvory:15};
const landmark={festivalShell:15,festivalPearl:16,festivalBank:14,festivalTimber:6,festivalAisle:1,
  mapleRail:17,mapleGrey:16,mapleSeats:6,rainFlower:15,rainRib:16};
// Resolve the deck elevation before checking the boxes used for its supports,
// timber planks and railings. Instance order changes with material batching.
const batches=world.draws.filter(d=>!d.mover && d.live===undefined &&
  (ground[d.mesh] || (dest && landmark[d.mesh]) || /^(box|cyl|car|leaf|pine|turfBlades)$/.test(d.mesh)))
  .sort((a,b)=>Number(!!ground[b.mesh])-Number(!!ground[a.mesh]));
const failures=[];
let samples=0,gates=0,routes=0;
for(const site of parks)check(site);
console.log({parks:parks.length,gates,routes,samples});
assert.equal(failures.length,0,failures.join('\n'));

function check({k,lot,lakePark,railPark,towerPlaza,publicPark}){
  const plan=lakePark||railPark||towerPlaza||publicPark;
  if(publicPark){
    assert(plan.name && plan.views.length>=2,'Incomplete public park '+k);
    assert(plan.paths.every(p=>p.width>0 && Number.isFinite(p.width)),'Missing path width in lot '+k);
    for(const [id,key,label,x,y,z,dist] of plan.views){
      assert(id===k && stops.get(key)===label && world.shotsExtra[key],'Missing viewpoint '+key);
      if(!dist)assert(!physics.solid(x,z,y-.12,y+.12),'Obstructed park camera '+key);
    }
  }
  const paths=plan.paths.map(p=>p.points);
  if(lakePark)paths.push(lakePark.pier);
  const [minGates,minPaths]=minimum[k];
  assert(plan.gates.length>=minGates && paths.length>=minPaths,'Missing entrances or routes in lot '+k);
  assert.equal(new Set(plan.gates.map(([x,z])=>round(x*ppm)+','+round(z*ppm))).size,
    plan.gates.length,'Duplicate entrance in lot '+k);
  const x0=floor(min(...lot.map(p=>p[0])))-5,z0=floor(min(...lot.map(p=>p[1])))-5;
  const w=ceil((max(...lot.map(p=>p[0]))+5-x0)*ppm),h=ceil((max(...lot.map(p=>p[1]))+5-z0)*ppm);
  const n=w*h,layer=()=>new Uint8Array(n),inside=layer(),surface=layer(),height=new Float64Array(n);
  const obstacle=layer(),turf=layer(),canopy=layer(),seen=layer(),error=layer(),sidewalk=layer();
  const paint=dest && layer(),roof=dest && layer(),roofY=dest && new Float32Array(n);
  const at=(x,z)=>round((x-x0)*ppm)+w*round((z-z0)*ppm);
  const location=i=>[x0+i%w/ppm,z0+floor(i/w)/ppm].map(x=>x.toFixed(1)).join(',');
  function scan(x,z,rx,rz,visit){
    const l=max(0,ceil((x-rx-x0)*ppm)),r=min(w-1,floor((x+rx-x0)*ppm));
    const a=max(0,ceil((z-rz-z0)*ppm)),b=min(h-1,floor((z+rz-z0)*ppm));
    if(l>r)return;
    for(let j=a;j<=b;j++)for(let i=l;i<=r;i++)visit(i+j*w,x0+i/ppm-x,z0+j/ppm-z);
  }
  function put(i,y,kind,colour=0){
    if(kind===WALK){sidewalk[i]=1;kind=PAVE;}
    if(y>=height[i]){
      height[i]=y;surface[i]=kind;
      if(dest)paint[i]=colour;
    }
  }
  function triangle([x,y,z],[x1,y1,z1],[x2,y2,z2],mesh){
    const u=x1-x,v=z1-z,a=x2-x,b=z2-z,det=u*b-v*a;
    // Retain the earthworks and bridge decks but exclude the elevated road.
    const maxRise=mesh==='grass'?5:mesh==='parkSlate'?1:.54;
    if(abs(det)<1e-8 || (!landmark[mesh] && max(y,y1,y2)>grade+maxRise))return;
    scan(x,z,max(abs(u),abs(a)),max(abs(v),abs(b)),(i,dx,dz)=>{
      const p=(dx*b-dz*a)/det,q=(dz*u-dx*v)/det;
      if(p< -1e-5 || q< -1e-5 || p+q>1.00001)return;
      const elevation=y+p*(y1-y)+q*(y2-y);
      if(!mesh)inside[i]=1;
      else if(ground[mesh])put(i,elevation,ground[mesh],finish[mesh]);
      else if(elevation>=roofY[i]){roofY[i]=elevation;roof[i]=landmark[mesh];}
    });
  }
  const vertices=lot.map(([x,z])=>[x,grade,z]);
  for(let i=2;i<lot.length;i++)triangle(vertices[0],vertices[i-1],vertices[i]);
  function point(i){
    const p=6*INDEX[i];
    return [VERT[p],VERT[p+1],VERT[p+2]];
  }
  for(const {mesh,first,count} of batches){
    if(ground[mesh]){
      const m=MESH[mesh];
      for(let i=m.first;i<m.first+m.count;i+=3)triangle(point(i),point(i+1),point(i+2),mesh);
      continue;
    }
    for(let j=first*12;j<(first+count)*12;j+=12){
      const x=D[j],y=D[j+1],z=D[j+2],a=D[j+3],L=D[j+4],H=D[j+5],W=D[j+6],top=y+H;
      if((!landmark[mesh] && y>grade+5) || top<grade-.04 || x<x0-50 || z<z0-50 || x>x0+w/ppm+50 || z>z0+h/ppm+50)continue;
      if(landmark[mesh]){
        // Keep the overhead architecture separate from walkable surfaces.
        const m=MESH[mesh],c=cos(a),s=sin(a);
        const vertex=i=>{
          const [u,v,t]=point(i);
          return [x+u*L*c+t*W*s,y+v*H,z+t*W*c-u*L*s];
        };
        for(let i=m.first;i<m.first+m.count;i+=3)triangle(vertex(i),vertex(i+1),vertex(i+2),mesh);
      }else if(mesh==='turfBlades'){
        // The shader wraps roots within axis-aligned 1 m and 2 m tiles.
        scan(x,z,L/2-.05,W/2-.05,i=>{turf[i]=1;});
      }else if(mesh==='leaf'||mesh==='pine'){
        const r=L*(mesh==='leaf'?.42:.34),trunk=max(.2,L*.036);
        scan(x,z,r,r,(i,u,v)=>{
          if(u*u+v*v<=r*r)canopy[i]=1;
          if(u*u+v*v<=trunk*trunk)obstacle[i]=TREE;
        });
      }else{
        const low=top<=grade+.205 && L*W>.05,c=cos(a),s=sin(a);
        if(!low && top<grade+.19)continue;
        scan(x,z,(abs(L*c)+abs(W*s))/2,(abs(W*c)+abs(L*s))/2,(i,dx,dz)=>{
          const u=(dx*c-dz*s)/L,v=(dx*s+dz*c)/W;
          if(mesh==='cyl'?u*u+v*v>.25:max(abs(u),abs(v))>.5)return;
          // A low pier under the boardwalk should never block its deck. Keep
          // the structural surface as the datum even with a thin plank finish.
          if(low)put(i,top,PAVE);
          else if(y<(height[i]||grade)+1.95 && top>height[i]+.045)
            obstacle[i]=H>2.95 && L*W>40?BUILDING:FIXTURE;
        });
      }
    }
  }
  // Flood from the first entrance without leaving the lot. A disconnected
  // island's sand edge is fine. All gates and intended routes must link up.
  const dirs=[1,-1,w,-w],queue=new Int32Array(n);
  const open=i=>surface[i]===PAVE && !obstacle[i];
  function flood(start){
    let end=1;queue[0]=start;seen[start]=1;
    for(let j=0;j<end;j++)for(const d of dirs){
      const i=queue[j]+d;
      if(inside[i] && !seen[i] && open(i) && abs(height[i]-height[queue[j]])<=.2){
        seen[i]=1;queue[end++]=i;
      }
    }
  }
  const reported=new Set();
  const report=(reason,i)=>{
    if(!reported.has(reason))failures.push('Lot '+k+' '+reason+' at '+location(i));
    reported.add(reason);
    error[i]=1;
  };
  function entrance(x,z){
    let connected=false;
    scan(x,z,.3,.3,(i,u,v)=>{
      if(!inside[i] || hypot(u,v)>.25 || !open(i))return;
      if(!dirs.some(d=>!inside[i+d] && sidewalk[i+d] && open(i+d) && abs(height[i]-height[i+d])<=.2))return;
      if(!queue[0])flood(i);
      if(seen[i])connected=true;
    });
    return connected;
  }
  for(const [id,[x,z]] of plan.gates.entries()){
    if(!entrance(x,z)){report('unlinked gate '+id,at(x,z));continue;}
    // Sample a 1.2 m span along the actual kerb. A single clear raster cell
    // between bollards is not a viable entrance.
    let best=Infinity,u,v;
    lot.forEach(([a,b],j)=>{
      const [c,d]=lot[(j+1)%lot.length],len=hypot(c-a,d-b),dx=(c-a)/len,dz=(d-b)/len;
      const t=max(0,min(len,(x-a)*dx+(z-b)*dz)),dist=hypot(x-a-t*dx,z-b-t*dz);
      if(dist<best){best=dist;u=dx;v=dz;}
    });
    // A diagonal path can meet the kerb off-centre.
    let span=0;
    for(const sign of [-1,1])for(let j=1;j<=ceil(1.2*ppm);j++){
      const t=j*sign/ppm;
      if(!entrance(x+t*u,z+t*v))break;
      span++;
    }
    if(span/ppm<1.2)report('narrow gate '+id,at(x,z));
  }
  let tested=0,overlap=0,rise=0;
  for(const [id,route] of paths.entries()){
    const before=tested;
    assert(route.every(([x,z])=>Number.isFinite(x) && Number.isFinite(z)),'Invalid path '+id+' in lot '+k);
    let prev;
    for(let j=1;j<route.length;j++){
      const [x,z]=route[j-1],dx=route[j][0]-x,dz=route[j][1]-z,len=hypot(dx,dz),steps=ceil(len/.45);
      if(!steps)continue;
      for(let s=0;s<=steps;s++){
        const a=x+dx*s/steps,b=z+dz*s/steps,i=at(a,b);
        if(!inside[i]){
          if(s && s<steps)report('leaves lot on path '+id,i);
          continue;
        }
        if(prev && abs(height[i]-height[prev])>.19)report('step on path '+id,i);
        // Query the runtime collision world at the unrounded sample. This
        // catches custom meshes that are absent from the plan raster.
        // Move endpoint probes a few millimetres inside the segment to avoid
        // a floating-point crack on the shared edge of two ground meshes.
        const dt=s===0 ? .01 : s===steps ? -.01 : 0,px=a+dt*dx/steps,pz=b+dt*dz/steps;
        for(const offset of [0,-.5,.5]){
          const u=px+dz*offset/len,v=pz-dx*offset/len,m=offset?at(u,v):i;
          if(!inside[m])continue;
          if(!seen[m])report('blocked or disconnected path '+id,m);
          const y=physics.floor(u,v,height[m],.19);
          if(abs(y-height[m])>.19)report('missing floor on path '+id,m);
          else if(physics.solid(u,v,y+.205,y+1.95))report('collision on path '+id,m);
        }
        rise=max(rise,height[i]-grade);
        tested++;prev=i;
      }
    }
    assert(tested>before,'Empty path '+id+' in lot '+k);
  }
  let area=0,crowns=0,water=0,roots=0;
  for(let i=0;i<n;i++)if(inside[i]){
    area++;crowns+=canopy[i];roots+=turf[i];
    if(surface[i]===WATER)water++;
    if(turf[i] && open(i) && height[i]<grade+.12){report('turf on paving',i);overlap++;}
  }
  assert(roots && tested && plan.gates.length,'Missing geometry for lot '+k);
  console.log({lot:k,...publicPark&&{name:plan.name},gates:plan.gates.length,routes:paths.length,samples:tested,
    turfOverlapM2:overlap/ppm**2,maxRiseCm:round(rise*100),canopyPct:round(100*crowns/area),waterPct:round(100*water/area)});
  samples+=tested;gates+=plan.gates.length;routes+=paths.length;
  if(!dest)return;
  const pixels=layer();
  for(let i=0;i<n;i++){
    const deck=surface[i]===PAVE && height[i]>grade+.12;
    pixels[i]=roof[i] || obstacle[i] || (deck?11:canopy[i]?8:paint[i]||surface[i]);
  }
  for(const [x,z] of plan.gates)scan(x,z,3,3,(i,u,v)=>{if(abs(hypot(u,v)-2)<.3)pixels[i]=9;});
  for(let i=0;i<n;i++)if(error[i])pixels[i]=10;
  writePlan(join(dest,'city-park-'+k+'.png'),w,h,pixels);
}

// Indexed PNG. Ivory paths, blue water, green canopy, purple gates, red failures, ochre decks.
function writePlan(file,w,h,pixels){
  const u32=x=>{const b=Buffer.alloc(4);b.writeUInt32BE(x);return b;};
  function chunk(tag,data){
    const b=Buffer.concat([Buffer.from(tag),data]);
    return Buffer.concat([u32(data.length),b,u32(crc32(b))]);
  }
  const rgb=Buffer.from([
    '3c4143','ece2cd','8fab71','549ca9','464f5a','2c4b26','96755e','c0b68d','668651',
    'a234e0','fa231c','d4a051','cc8565','4d9184','8e999b','fffef7','d4ddd9','9b3b28',
  ].join(''),'hex');
  const rows=Buffer.alloc((w+1)*h);
  for(let j=0;j<h;j++)rows.set(pixels.subarray(j*w,j*w+w),j*(w+1)+1);
  writeFileSync(file,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(w),u32(h),Buffer.from([8,3,0,0,0])])),
    chunk('PLTE',rgb),chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]));
}
