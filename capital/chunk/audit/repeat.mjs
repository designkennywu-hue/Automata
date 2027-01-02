// node chunk/audit/repeat.mjs city [8] [--view=poster] [--limit=4]
// node chunk/audit/repeat.mjs --self-test
// A screen for review, not a count of unique properties. Report one witness
// per exposed instance, so a row of 100 identical houses counts as 100, not
// 4,950. Camera counts cover pairs beyond the radius, including those where
// one of the two also has a closer neighbour.
//
// Near uses true 3D separation of the recorded anchors, inclusive of 150 m.
// Camera uses all named views unless --view is supplied. The radius test
// still runs when a single camera is requested. Lists are capped per group,
// counts are not. Counts may intersect across radius and camera columns.
//
// Coverage matters. 'mass' groups structural boxes by material family,
// half-metre size bins and roof forms. Registered market rows are one
// assembly each. A wing may otherwise have its own entry and
// walls baked as a single district mesh have none. 'kit' identifies whole
// reusable building models. A lease or arcade key combines its type and
// dimensions. In the absence of lease metadata, 'fascia' and 'timber' are
// weaker visual cues from sign panels and timber shop frames. Repeated
// signs or similar opening widths alone should trigger inspection, not a
// failure. No matching shell is silently waived by location or biome.
// 'room' covers primary tenant floors and registered walk-up and inn units.
// It uses the footprint of box-like furnishings and partitions, so other
// custom meshes and upper storeys can require visual checks. A missing
// source key means no coverage of that type, not a clean result.
import { strict as assert } from 'node:assert';
import { pathToFileURL } from 'node:url';
import { cameras } from './audit-cameras.mjs';

const {abs,cos,sin,min,max,round,floor,hypot,PI}=Math;
const metres=n=>+n.toFixed(2);
const quant=(x,step=.5)=>round(x/step)*step;
const pos=o=>[o.x,o.y,o.z].map(metres);
const separation=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const cell=x=>floor(x/24);
const key=(i,j)=>i*1048576+j;
function push(map,id,item){
  if(!map.has(id))map.set(id,[]);
  map.get(id).push(item);
}
function around(grid,x,z,r,visit){
  for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
    const list=grid.get(key(i,j));
    if(list)for(const item of list)visit(item);
  }
}

// Exact segment vs oriented shell. Only the rectangular masses actually
// used by the audit occlude. Thin walls, terrain and foliage can still hide
// the result, so the image remains the final test.
function obstructs(b,eye,dx,dy,dz){
  const x=eye[0]-b.x,z=eye[2]-b.z;
  let low=0,high=1;
  for(let i=0;i<3;i++){
    const v=i===0?dx*b.c-dz*b.s:i===1?dy:dz*b.c+dx*b.s;
    const p=i===0?x*b.c-z*b.s:i===1?eye[1]-b.y-b.h/2:z*b.c+x*b.s;
    const r=(i===0?b.w:i===1?b.h:b.d)*.5;
    if(abs(v)<1e-9){if(abs(p)>r)return false;continue;}
    const a=(-r-p)/v,t=(r-p)/v;
    low=max(low,min(a,t));high=min(high,max(a,t));
    if(low>=high)return false;
  }
  return low<1-1e-6&&high>1e-6;
}
function sight(blocks){
  const grid=new Map();
  for(const b of blocks){
    b.c=cos(b.a);b.s=sin(b.a);
    const rx=(abs(b.c)*b.w+abs(b.s)*b.d)/2,rz=(abs(b.s)*b.w+abs(b.c)*b.d)/2;
    for(let i=cell(b.x-rx);i<=cell(b.x+rx);i++)for(let j=cell(b.z-rz);j<=cell(b.z+rz);j++)push(grid,key(i,j),b);
  }
  let serial=0;
  return (eye,o,y)=>{
    const dx=o.x-eye[0],dy=y-eye[1],dz=o.z-eye[2],sx=Math.sign(dx),sz=Math.sign(dz);
    let i=cell(eye[0]),j=cell(eye[2]);
    const tx=dx?24/abs(dx):Infinity,tz=dz?24/abs(dz):Infinity;
    let u=dx?((i+(sx>0))*24-eye[0])/dx:Infinity;
    let v=dz?((j+(sz>0))*24-eye[2])/dz:Infinity;
    serial++;
    for(;;){
      const list=grid.get(key(i,j));
      if(list)for(const b of list){
        if(b===o||b.last===serial)continue;
        b.last=serial;
        if(obstructs(b,eye,dx,dy,dz))return false;
      }
      if(min(u,v)>=1)return true;
      if(u<v){u+=tx;i+=sx;}else{v+=tz;j+=sz;}
    }
  };
}
function camera({x,y,z,yaw,pitch,fov,dist=0},visible){
  const a=yaw*PI/180,b=pitch*PI/180,c=cos(a),s=sin(a),C=cos(b),S=sin(b);
  const eye=[x+s*C*dist,y+S*dist,z+c*C*dist];
  const ty=Math.tan(fov*PI/360),tx=ty*16/9;
  return function inFrame(o){
    // Keep the actual breaks between bays for occlusion. In particular
    // the central cross-passage is not an opaque wall or a camera target.
    if(o.members)return o.members.some(inFrame);
    const dx=o.x-eye[0],dz=o.z-eye[2],u=dx*c-dz*s,k=-dx*s-dz*c;
    function check(Y){
      const dy=Y-eye[1],depth=k*C-dy*S;
      return depth>.1&&abs(u)<depth*tx&&abs(dy*C+k*S)<depth*ty&&
        (!o.near||hypot(dx,dy,dz)<=o.near)&&visible(eye,o,Y);
    }
    return check(o.y+o.h*.5)||(o.kind==='building'&&check(o.y+o.h*.93));
  };
}

// districts.js records one plot on either side of a covered market.
// market-lane.js builds the row in pitched bays, each with a 50 mm joint
// and a 2 m deep open front. Match all three pieces of evidence: the
// market centreline, its registered footprint, and the bay under a gable.
// Ordinary neighbouring houses retain their own identities, even at 5 m.
function marketRows(w){
  const lanes=w.places?.filter(([name])=>/^Covered market( \d+)?$/.test(name))??[];
  const rows=[];
  if(!lanes.length)return rows;
  for(const [i,[x,z,a,width,d]] of (w.log?.plots??[]).entries()){
    const c=cos(a),s=sin(a),count=round(width/5);
    for(const [,X,Z] of lanes){
      const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c;
      if(abs(u)>.02||abs(abs(v)-d/2-3)>.02||count<2)continue;
      rows.push({id:'market-plot#'+i,x,z,a,w:width,d,c,s,side:Math.sign(v),count,bays:[]});
      break;
    }
  }
  return rows;
}
function marketSlot(row,b,gable){
  const {x,z,c,s,side,w,d,count}=row,bay=w/count;
  if(abs(b.w-bay+.05)>.02||abs(b.d-d+2)>.02||abs(b.h-5)>.02||
      abs(gable.w-bay)>.02||abs(gable.d-d)>.02||abs(sin(b.a-row.a))>.001)return null;
  const u=(b.x-x)*c-(b.z-z)*s,v=(b.x-x)*s+(b.z-z)*c;
  const slot=round(u/bay+(count-1)/2);
  if(slot<0||slot>=count||abs(u-(slot-(count-1)/2)*bay)>.02||abs(v-side)>.02||
      abs(gable.x+side*s-b.x)>.02||abs(gable.z+side*c-b.z)>.02)return null;
  return slot;
}

// A room fingerprint is the occupied portion of its floor, independent of
// colour, prop IDs, name, global orientation and left/right mirroring.
// Use a 20 cm grid and two slices, distinguishing counters from partitions.
function floorprint(fittings,frame){
  const {x,y,z,a,w,d}=frame,c=cos(a),s=sin(a);
  const nx=round(w*5),nz=round(d*5);
  const cells=new Uint8Array(nx*nz);
  around(fittings,x,z,hypot(w,d)*.5+1,t=>{
    const dy=t.y-y;
    if(dy+t.h<.12||dy>1.86)return;
    const u=(t.x-x)*c-(t.z-z)*s,v=(t.z-z)*c+(t.x-x)*s;
    const C=cos(t.a-a),S=sin(t.a-a);
    const rx=(abs(C)*t.w+abs(S)*t.d)/2,rz=(abs(S)*t.w+abs(C)*t.d)/2;
    const i0=max(0,floor((u-rx+w/2)*nx/w)),i1=min(nx-1,floor((u+rx+w/2)*nx/w));
    const j0=max(0,floor((v-rz+d/2)*nz/d)),j1=min(nz-1,floor((v+rz+d/2)*nz/d));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const U=((i+.5)/nx-.5)*w-u,V=((j+.5)/nz-.5)*d-v;
      if(abs(U*C-V*S)>t.w/2+.015||abs(V*C+U*S)>t.d/2+.015)continue;
      cells[j*nx+i]|=(dy<1.15?1:0)|(dy+t.h>=1.15?2:0);
    }
  });
  const occupied=cells.reduce((n,q)=>n+(q!==0),0);
  if(occupied<5||occupied>.97*cells.length)return null;
  return {nx,nz,cells};
}
function resemblance(a,b){
  if(!a||!b||a.nx!==b.nx||a.nz!==b.nz)return 0;
  let common=0,union=0,reflected=0,both=0;
  const bits=[0,1,1,2];
  for(let j=0;j<a.nz;j++)for(let i=0;i<a.nx;i++){
    const l=a.cells[j*a.nx+i],r=b.cells[j*a.nx+i],m=b.cells[(j+1)*a.nx-1-i];
    common+=bits[l&r];union+=bits[l|r];reflected+=bits[l&m];both+=bits[l|m];
  }
  return max(common/union,reflected/both);
}

function collect({world:w,MESH,INDEX,VERT},biome){
  const D=w.data,objects=[],blocks=[],kit=new Set(),extents=new Map();
  const fittings=new Map(),details=new Map();
  const coverage={building:0,shopfront:0,room:0,roomNoGeometry:[],sources:{}};
  function item(kind,source,o,signature,variation=''){
    if(![o.x,o.y,o.z,o.h].every(Number.isFinite))throw Error('Invalid position for '+o.id);
    coverage[kind]++;
    coverage.sources[source]=(coverage.sources[source]||0)+1;
    objects.push(Object.assign(o,{kind,source,signature,variation}));
  }
  // Cove models have one origin per building, with separate draws per
  // finish. Use the actual building kit identity once, not each material.
  function modelHeight(mesh){
    if(!extents.has(mesh)){
      let top=0;
      const m=MESH[mesh];
      for(let i=m.first;i<m.first+m.count;i++)top=max(top,VERT[INDEX[i]*6+1]);
      extents.set(mesh,top);
    }
    return extents.get(mesh);
  }
  // The Square uses solid stone for its colonnades, piers and plinths.
  // The occupied ministry wings are office boxes, not the stone piers.
  const shells=new Set([2,9,66,73,130,194,195,197]);
  if(biome!=='square')for(const m of [1,65,129])shells.add(m);
  for(const draw of w.draws){
    const {mesh,near}=draw;
    if(draw.mover||mesh.startsWith('drone'))continue;
    const coast=/^bd([a-z]+[A-Z])wall$/.exec(mesh);
    const works=/^wlow(?:giant|cube|ochre|step|dark|works|shed|far)\d+wall$/.test(mesh);
    const roof=/^(gable|frust|rake)$/.test(mesh);
    if(!draw.tenant&&mesh!=='box'&&!roof&&!works&&!coast&&!/^ring(shop|door|planks|awning0)$/.test(mesh))continue;
    for(let i=draw.first*12;i<(draw.first+draw.count)*12;i+=12){
      const x=D[i],y=D[i+1],z=D[i+2],a=D[i+3],w=D[i+4],h=D[i+5],d=D[i+6],m=D[i+7];
      if(y< -800||min(w,h,d)<=0||(m&4096)&&(m&~4096)!==71)continue;
      const record=()=>({id:mesh+'#'+i/12,x,y,z,a,w,h,d,near});
      // A hollow roof shell (notably Crew Mess) is not a solid box.
      if(draw.tenant&&/^(box|cyl|inSeat|inStool|inPot)$/.test(mesh)&&max(w,d)>.12&&h>.02)push(fittings,key(cell(x),cell(z)),record());
      if(coast||works){
        const id=[x,y,z,mesh].join('/');
        if(!kit.has(id)){
          kit.add(id);
          item('building','kit',{...record(),h:h*modelHeight(mesh)},mesh);
        }
      }else if(roof||/^ring(door|planks|awning0)$/.test(mesh)){
        push(details,key(cell(x),cell(z)),{...record(),role:mesh,roof});
      }else if(mesh==='ringshop'){
        item('shopfront','timber',record(),'ringshop '+quant(w,.25));
      }else if(mesh==='box'&&(m&~4096)===71&&w>=1.3&&w>=h*1.6&&d<.6&&h>=.24&&h<=1.7){
        // Exclude projecting blades, menu stands and billboards. Retain
        // sales-bay panels in districts without a tenancy register.
        push(details,key(cell(x),cell(z)),{...record(),role:'sign '+round(D[i+11])});
        // Stair Market uses an inside headboard and two matching blades.
        const blade=biome==='town'&&abs(w-1.421)<.001&&abs(d-.035)<.001;
        if(!draw.tenant&&biome!=='city'&&!blade)item('shopfront','fascia',record(),
          'sign '+[round(D[i+11]),quant(w,.2),quant(h,.1),quant(d,.05)].join('/'));
      }else if(mesh==='box'&&!draw.tenant&&min(w,d)>=3.5&&max(w,d)<=160&&h>=2.65&&
        (shells.has(m&32767)||m===0&&biome==='oldtown')){
        // See elevations.js. Keep the structural finish, dropping shader
        // palette/seed bits. Skip wide shallow pads and slender wall piers.
        if(h<min(w,d)*.14||max(w,d)>min(w,d)*9||h>max(w,d)*9)continue;
        blocks.push({...record(),m:m&32767});
      }
    }
  }
  const rows=marketRows(w);
  for(const b of blocks){
    const variants=[],roofs=[];
    let gable;
    around(details,b.x,b.z,hypot(b.w,b.d)/2+2,t=>{
      const dx=t.x-b.x,dz=t.z-b.z,c=cos(b.a),s=sin(b.a);
      const u=abs(dx*c-dz*s),v=abs(dz*c+dx*s);
      if(t.roof){
        if(u<1.5&&v<1.5&&abs(t.y-b.y-b.h)<.8){
          roofs.push(t.role);
          if(t.role==='gable')gable=t;
        }
      }else if(t.y-b.y>=-5&&t.y-b.y<=4&&u<b.w/2+1.1&&v<b.d/2+1.1&&
        (abs(u-b.w/2)<1.1||abs(v-b.d/2)<1.1))variants.push(t.role);
    });
    // The same footprint may be authored with swapped local axes.
    const form=[b.m,quant(min(b.w,b.d)),quant(max(b.w,b.d)),quant(b.h),...roofs.sort()].join('/');
    const variation=variants.sort().join(',');
    let slot;
    const row=gable&&rows.find(r=>(slot=marketSlot(r,b,gable))!==null);
    if(row)row.bays.push({b,slot,form,variation,height:quant(gable.h)});
    else item('building','mass',b,form,variation);
  }
  for(const row of rows){
    const {bays,id,x,z,a,w,d}=row;
    bays.sort((p,q)=>p.slot-q.slot);
    if(bays.length<2||new Set(bays.map(t=>t.slot)).size!==bays.length){
      for(const {b,form,variation} of bays)item('building','mass',b,form,variation);
      continue;
    }
    const members=bays.map(t=>t.b),{y,h,m}=members[0];
    const pattern=bays.map(t=>t.slot+'@'+t.height).join(',');
    const signature=['market',m,quant(w),quant(d),quant(h),pattern].join('/');
    item('building','marketRow',{id,x,y,z,a,w,d,h,members},signature,
      bays.map(t=>t.variation).filter(Boolean).sort().join(','));
    (coverage.marketRows??=[]).push({id,xyz:pos({x,y,z}),members:members.map(b=>b.id)});
  }
  for(const t of w.retail||[]){
    item('shopfront','lease',{...t,h:3},[t.type,t.use,quant(t.width),quant(t.depth)].join('/'));
  }
  function room(o){
    const mask=floorprint(fittings,o);
    if(!mask){coverage.roomNoGeometry.push(o.id);return;}
    item('room','floor',{...o,mask},mask.nx+'x'+mask.nz);
  }
  for(const f of w.interiors||[]){
    const V=f.volume||{},base=f.property?.id||f.title;
    const width=V.w??8.4,depth=V.d??(V.back!=null?3.6-V.back:7.2+(f.extra||0));
    const [x,z]=f.at(f.unitStops?-.23:0,V.center??(3.6-depth/2));
    room({id:base,x,y:f.y,z,a:f.a,w:width,d:depth,h:2});
    // Linen Court has two mirrored dwellings per landing, not one room.
    if(f.apartmentTours&&f.property?.units)for(const unit of f.property.units){
      const [u,v]=f.at((unit.side==='A'?-1:1)*2.53,-4.88);
      room({id:unit.id,x:u,y:f.y+unit.rise,z:v,a:f.a,w:5.06,d:12.66,h:2});
    }
    // The inn instead records one suite on each landing, with rises in
    // the last waypoint of each walk-through.
    if(f.type==='inn')for(const tour of f.apartmentTours||[]){
      room({id:base+'-'+tour.key,x,y:f.y+tour.route.at(-1)[2],z,a:f.a,w:width,d:depth,h:2});
    }
    for(const t of f.tenants||[]){
      const [u,v]=f.at(t.x,t.z);
      const pitch=min(4.141,(V.H-1.057)/V.levels);
      item('shopfront','arcade',{id:base+'-'+t.id,x:u,z:v,y:f.y+pitch*t.level,h:3},
        [t.plan,t.design,quant(t.width),quant(t.depth),t.anchor||''].join('/'),'sign '+t.sign);
    }
  }
  return {objects,blocks,coverage};
}

export async function audit(L,{biome='city',view,limit=4,onPair}={}){
  if(!Number.isSafeInteger(limit)||limit<0)throw Error('Expected non-negative sample limit');
  const {objects,blocks,coverage}=collect(L,biome);
  const shots=cameras(L.world,biome);
  if(view&&!Object.hasOwn(shots,view))throw Error('Unknown camera '+view);
  const visible=sight(blocks);
  const views=Object.entries(shots).filter(([id])=>!view||view===id).map(([id,s])=>[id,camera(s,visible)]);
  Object.assign(coverage,{views:views.length,radiusM:150,roomMinIoU:.9,units:'instances with at least one match',
    visibility:'16:9 centre or upper shell ray against box masses only',
    variantRule:'Differences in mapped signs or door assemblies stay listed separately for human review.'});
  const groups=new Map(),counts={},samples={};
  for(const kind of ['building','shopfront','room','variedSet']){
    for(const zone of ['Near','Camera']){
      counts[kind+zone]=0;samples[kind+zone]=[];
    }
  }
  for(const o of objects)push(groups,o.kind+' '+o.signature,o);
  const witnesses=new Map();
  function note(a,b,dist,view,similarity){
    const kind=(a.variation===b.variation?a.kind:'variedSet')+(view?'Camera':'Near');
    // Optional full inventory for paired runs. A change of nearest
    // neighbour in the compact examples is not itself a new duplicate.
    onPair?.(kind,a,b,view);
    if(!witnesses.has(kind))witnesses.set(kind,new Map());
    const seen=witnesses.get(kind);
    for(const [first,second] of [[a,b],[b,a]]){
      const old=seen.get(first);
      if(!old||old.dist>dist)seen.set(first,{second,dist,view,similarity});
    }
  }
  for(const group of groups.values()){
    if(group.length<2)continue;
    // Group by signature before pair testing. Project each candidate only
    // once per camera, even for a long terrace.
    const byView=new Map();
    for(let i=0;i<group.length;i++){
      const a=group[i];
      for(let j=0;j<i;j++){
        const b=group[j],dist=separation(a,b);
        if(dist>150)continue;
        const sim=a.kind==='room'?resemblance(a.mask,b.mask):1;
        if(sim>=.9)note(a,b,dist,null,sim);
      }
      for(const [name,inFrame] of views)if(inFrame(a))push(byView,name,a);
    }
    for(const [name,list] of byView)for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
      const a=list[i],b=list[j],dist=separation(a,b);
      if(dist<=150)continue;
      const sim=a.kind==='room'?resemblance(a.mask,b.mask):1;
      if(sim>=.9)note(a,b,dist,name,sim);
    }
  }
  for(const [kind,map] of witnesses){
    counts[kind]=map.size;
    const included=new Set();
    for(const [a,{second:b,view,dist,similarity}] of [...map].sort((p,q)=>p[1].dist-q[1].dist)){
      if(samples[kind].length>=limit)break;
      if(included.has(a)||included.has(b))continue;
      included.add(a);included.add(b);
      samples[kind].push({source:a.source,signature:a.signature,metres:metres(dist),
        ...(view?{view}:{}),...(a.kind==='room'?{iou:+similarity.toFixed(3)}:{}),
        pair:[a,b].map(o=>({id:o.id,xyz:pos(o),...(o.variation?{variant:o.variation}:{})}))});
    }
  }
  return {counts,samples,coverage};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2);
  if(args[0]==='--self-test'){
    const {selfTest}=await import('./repeat-test.mjs');
    await selfTest(audit);
  }else{
    const [biome='city',seedArg]=args.filter(s=>!s.startsWith('--'));
    assert(/^(city|town|suburb|towers|wall|square|oldtown|under|future|monument|coast)$/.test(biome),'Unknown biome');
    const seed=Number(seedArg??(['town','suburb'].includes(biome)?7:8));
    assert(Number.isSafeInteger(seed),'Invalid seed');
    const {load}=await import('./load.mjs');
    const view=args.find(s=>s.startsWith('--view='))?.slice(7);
    const limit=Number(args.find(s=>s.startsWith('--limit='))?.slice(8)??4);
    console.log(JSON.stringify({biome,seed,...await audit(await load(biome,seed),{biome,seed,view,limit})},null,2));
  }
}
