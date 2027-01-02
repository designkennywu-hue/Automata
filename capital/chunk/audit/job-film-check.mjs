// Run from capital after job-stage.mjs. A single eye is never taken as proof
// a whole spill fits. Test the UV sheet on the mesh, then test visibility.
// node chunk/audit/job-film-check.mjs [city|towers [1|2|3]]
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const [node,script,biome,seed]=process.argv;
const shots={city:['jobParty','jobPartyKitchen','jobPartyLoggia','jobKitchen','jobTray'],
             towers:['jobOffice','boardroom']};
if(!seed){
  for(const b of biome?[biome]:Object.keys(shots))for(const s of [1,2,3])
    execFileSync(node,[script,b,String(s)],{stdio:'inherit'});
  process.exit(0);
}
assert(shots[biome]&&/^[123]$/.test(seed));
const root=process.env.ROOT||'/tmp/astra-b10/jobs/capital', out=process.env.FILMS_OUT||'/tmp/astra-b10/films';
mkdirSync(out,{recursive:true});
process.env.ROOT=root;
process.env.BIOME_JOB_SEED=seed;
const prefix=join(out,biome+'-'+seed);
process.argv=[node,script,biome,out,'seed=8','size=1600x900','near=.12','range=60'];
const {world:w,VERT,INDEX,MESH,render,depth,instance,paint,png,views,width,height}=await import('./geometry.mjs');
const {roomNear}=await import(pathToFileURL(join(root,'src/room-camera.js')));
const src=readFileSync(join(root,'src/chunk/job-film.js'),'utf8');
const sha256=s=>createHash('sha256').update(s).digest('hex');
const {abs,sin,cos,min,max,PI,hypot,atan2,floor}=Math;
const round=x=>+x.toFixed(6);
const clamp=(x,l=0,h=1)=>min(max(x,l),h);
const smooth=(l,h,x)=>{const k=clamp((x-l)/(h-l));return k*k*(3-2*k)};
const mix=(a,b,t)=>a+t*(b-a);
const unit=(x,y,z)=>{const r=hypot(x,y,z);return [x/r,y/r,z/r]};
const add=(table,key)=>table[key]=(table[key]||0)+1;
const D=w.data,end=D.length-12,n=D[end],start=end-24*n;
assert.equal(D[end+1],717351);
assert(n>0&&n===w.jobFilms.length&&n<=32);
assert(w.draws.every(d=>(d.first+d.count)*12<=start));
assert(src.includes('endFilm-2u*si-2u')&&src.includes('endFilm-2u*si-1u'));
const rooms=w.interiors.filter(f=>f.cleanup), surfaces=new Map();
const material=['wood','parquet','tile','linen','brass','stone',6,7,8,'metal',10,'china'];
const axes=(X,Z,a)=>[X*cos(a)+Z*sin(a),Z*cos(a)-X*sin(a)];
const cutoff=.0024;

// Project actual up-facing finish triangles onto XZ. Retain the interpolated
// normal and height so dish rims and the void at the axis survive the test.
function collect(){
  for(const {first,count,tenant,mesh} of w.draws)if(tenant){
    const {first:j0,count:len}=MESH[mesh];
    for(let id=first;id<first+count;id++){
      const at=id*12,flags=D[at+7];
      if(!(flags&8192))continue;
      const [X,Y,Z,a,W,H,L]=D.subarray(at,at+7);
      if(!rooms.some(f=>abs(Y-f.y)<2&&hypot(f.x-X,f.z-Z)<14))continue;
      const triangles=[];
      const vertex=i=>{
        const k=INDEX[i]*6,[x,z]=axes(W*VERT[k],L*VERT[k+2],a);
        return [X+x,Y+H*VERT[k+1],Z+z,...unit(VERT[k+3]/W,VERT[k+4]/H,VERT[k+5]/L)];
      };
      for(let i=j0;i<j0+len;i+=3){
        const A=vertex(i),B=vertex(i+1),C=vertex(i+2);
        const m=B[0]-A[0],p=C[0]-A[0],q=B[2]-A[2],r=C[2]-A[2],det=m*r-p*q;
        if(det>=-1e-14||max(A[4],B[4],C[4])<=0)continue;
        const lo=[0,1,2].map(k=>min(A[k],B[k],C[k])),hi=[0,1,2].map(k=>max(A[k],B[k],C[k]));
        function hit(x,z,y,tolerance){
          if(x<lo[0]||x>hi[0]||z<lo[2]||z>hi[2])return false;
          const u=((x-A[0])*r-(z-A[2])*p)/det,v=((z-A[2])*m-(x-A[0])*q)/det;
          if(u<0||v<0||u+v>1)return false;
          const value=k=>A[k]*(1-u-v)+B[k]*u+C[k]*v;
          return abs(value(1)-y)<=tolerance&&value(4)>.88*hypot(value(3),value(4),value(5));
        }
        triangles.push({lo,hi,hit,id});
      }
      if(triangles.length)surfaces.set(id,{key:mesh+'/'+material[flags&15],triangles});
    }
  }
}
collect();

// Signed edge only. The reported footprint includes the three small drops.
// The reference colour sketch below uses neutral fabric noise, so pixels
// near a wet edge cannot predict the live shader's exact sample coverage.
function field(u,v,phase,coat,ratio){
  if(coat===2){
    const y=v-.043*sin(12*u)+.049*cos(18*u);
    const ellipse=(x,z,a,b)=>(hypot((u-x)/a,(y-z)/b)-1)*min(a,b);
    const pool=min(ellipse(-.164,.011,.246,.269),ellipse(.196,-.048,.187,.184),ellipse(0,0,.25,.096))+.009*sin(45*u+6*v);
    const bead=(x,z,r)=>hypot(u*ratio-x,v-z)-r;
    return {t:0,edge:min(pool,bead(-.923,-.408,.078),bead(1.709,-.134,.136),bead(1.365,.294,.082))};
  }
  const a=sin(phase),b=cos(phase),sy=.301+.054*a;
  const x=(u+.065)/(.368+.044*b),y=(v-.057*a*(x*x-.35))/(sy*clamp(1-.18*x,.67,1.33));
  const t=atan2(y,x+1e-6);
  const edge=min((hypot(x,y)-1-.067*sin(3*t+phase)-.036*cos(4*t-2*phase)-.012*sin(7*t+.23))*sy,
    hypot(u-.438,v-.09*a)-.034-.008*b,hypot(u-.355,v-.239-.084*b)-.018,hypot(u-.494,v+.14-.073*b)-.012);
  return {edge,t};
}
function checkLamp(room,f){
  const L=room.lights;let best=-1,nearest=Infinity,chosen,closest;
  for(let i=0;i<L.length;i+=12){
    if(L[i+1]<=f[1])continue;
    const r=hypot(...[0,1,2].map(k=>L[i+k]-f[k]));
    const score=(L[i+4]+L[i+5]+L[i+6])/3*max(0,1-r/L[i+3])**2/(.35+r*r);
    if(r<nearest){nearest=r;closest=i}
    if(score>best){best=score;chosen=i}
  }
  assert(best>0&&abs(best-f[15])<.001);
  const peak=max(.01,L[chosen+4],L[chosen+5],L[chosen+6]);
  for(let i=0;i<3;i++){
    assert.equal(f[12+i],L[chosen+i]);
    assert(abs(f[16+i]-L[chosen+4+i]/peak)<.00001);
  }
  return {slot:chosen/12,nearest:closest/12,score:round(f[15])};
}
function measure(i){
  // Index from the trailer exactly as the shader does. The results use the
  // array's original forward registration index for reproducible lookups.
  const at=end-24*(i+1),id=n-i-1,f=D.slice(at,at+24);
  assert.deepEqual(f,Float32Array.from(w.jobFilms[id]));
  const [X,Y,Z,a,W,soft,L,phase]=f;
  const dist=r=>hypot(r.x-X,r.y-Y,r.z-Z);
  const room=rooms.slice().sort((r,t)=>dist(r)-dist(t))[0];
  const [u,v]=room.local(X,Z);
  const radius=hypot(W,L)*.56;
  const faces=[];
  for(const {triangles} of surfaces.values())for(const tri of triangles){
    const {lo,hi}=tri;
    if(lo[1]<=Y+cutoff&&hi[1]>=Y-cutoff&&lo[0]<=X+radius&&hi[0]>=X-radius&&lo[2]<=Z+radius&&hi[2]>=Z-radius)faces.push(tri);
  }
  const grid=192,tally={},types={},points=[];
  let area=0,miss=0,border=0,error=0;
  for(let j=0;j<grid;j++)for(let k=0;k<grid;k++){
    const p=((j+.5)/grid-.5)*1.12,q=((k+.5)/grid-.5)*1.12;
    if(field(p,q,phase,f[11],W/L).edge>0)continue;
    area++;
    if(j===0||k===0||j===grid-1||k===grid-1)border++;
    const [dx,dz]=axes(p*W,q*L,a),x=X+dx,z=Z+dz;
    if(j%3===0&&k%3===0)points.push([x,Y,z]);
    const [x1,z1]=axes(x-X,z-Z,-a);
    error=max(error,abs(x1/W-p),abs(z1/L-q));
    const T=faces.find(t=>t.hit(x,z,Y,cutoff));
    if(!T){miss++;continue}
    add(tally,T.id);add(types,surfaces.get(T.id).key);
  }
  assert(area&&error<1e-8);
  assert(!soft||Object.keys(types).every(k=>k==='box/linen'));
  const lamp=checkLamp(room,f);
  const report={id,coating:f[11],type:room.type,uvw:[u,v,Y-room.y].map(round),angle:round(a-room.a),carpet:!!soft,
    lamp,area,miss,border,types,tally,uvRoundTripError:error,eyes:{}};
  return {f,id,X,Y,Z,a,W,L,phase,soft,room,report,faces,points};
}
const films=Array.from({length:n},(_,i)=>measure(i));

// Render a deliberately labelled neutral CPU approximation. geometry.mjs
// supplies base colours and the winning depth. Estimate the material change
// in linear RGB, preserve the base shading, add the analytic lamp accent only.
function mark(film,t,edge,x,y,z,cam,aa,at,raw,j){
  const {f,a,soft}=film;
  const rim=smooth(-.037,-.002,edge),wash=.32+.16*rim;
  const cover=soft?1-smooth(-.144,.036,edge):1-smooth(-aa,aa,edge);
  const [lx,lz]=axes(cos(t),sin(t),a);
  const light=unit(f[12]-x,f[13]-y,f[14]-z),view=unit(cam.x-x,cam.y-y,cam.z-z);
  if(f[11]){
    const wood=f[11]===2,span=clamp(aa,.002,.021);
    const alpha=1-smooth(-span,span,edge),lip=wood?0:smooth(-.013-span,-.002,edge);
    const [ix,iz]=axes(light[0]+view[0],light[2]+view[2],-a);
    const mag=hypot(ix+1e-4,iz),gx=(ix+1e-4)/mag,gz=iz/mag;
    const [u,v]=axes(x-f[0],z-f[2],-a);
    const px=u/f[4]+.065-.12*gx,py=v/f[6]-.12*gz;
    const X=wood?px:-px*gz+py*gx,Y=wood?py:px*gx+py*gz;
    const theta=wood?.09*axes(view[0],view[2],-a)[1]:0,sz=wood?.016:.012;
    const bar=(1-smooth(sz*.21,sz+span,abs(Y+theta*X)))*(1-smooth(wood?.09:.035,wood?.245:.112,abs(X)));
    const h=u/f[4],band=abs(v/f[6]+.077-.062*gz+.032*sin(h*17));
    const scatter=smooth(.15,.93,.5+.31*sin(36*h+.8)+.21*cos(77*h));
    const gleam=wood?(.072+.088*(1-clamp(view[1]))**4)*(1-smooth(.007,.117,band))*scatter:(.105+.20*(1-clamp(view[1]))**4)*bar+.054*lip*max(0,cos(t)*gx+sin(t)*gz);
    const em=alpha*gleam*min(f[15]*11,1);
    for(let k=0;k<3;k++){
      const base=D[at+8+k],wet=(base*(wood?[.82,.857,.89]:[1,.748,.53])[k]+(wood?.002:f[8+k]*.047))*(1-.20*lip);
      const v=(raw[j+k]/255)**2,illum=v/max(.0001,base*(1.42-.65*v));
      const final=mix(base,wet,alpha)*illum+em*mix(1,f[16+k],.58);
      raw[j+k]=Math.round(255*Math.sqrt(clamp(1.42*final/(1+.65*final))));
    }
    return em;
  }
  const h=unit(light[0]+view[0],light[1]+view[1],light[2]+view[2]);
  const shine=(b,p)=>max(0,(h[1]+b*(lx*h[0]+lz*h[2]))/hypot(1,b))**p;
  const em=soft?0:cover*(.12*shine(.012+.29*rim,94)+.17*rim*shine(.012+.54*rim,22))*min(4*f[15],1);
  for(let k=0;k<3;k++){
    const base=D[at+8+k],tint=f[8+k];
    const wet=soft?base*clamp(tint/max(.035,base),.22,.91):
      mix(base*mix(1,tint*1.18,.27),tint,wash)*mix(1,.58,rim);
    const v=(raw[j+k]/255)**2;
    const illumination=v/max(.0001,base*(1.42-.65*v));
    const result=mix(base,wet,cover)*illumination+em*f[16+k];
    raw[j+k]=Math.round(255*Math.sqrt(clamp(1.42*result/(1+.65*result))));
  }
  return em;
}
function stamp(raw){
  // CPU STUDY in the top left, outside the central field.
  const chars=[[7,4,4,4,7],[7,5,7,4,4],[5,5,5,5,7],[0,0,0,0,0],
    [7,4,7,1,7],[7,2,2,2,2],[5,5,5,5,7],[6,5,5,5,6],[5,5,7,2,2]];
  for(let y=0;y<27;y++)for(let x=0;x<117;x++){
    const u=floor((x-6)/3),v=floor((y-6)/3);
    const ink=u>=0&&u%4<3&&((chars[u>>2]?.[v]||0)&(4>>(u%4)));
    raw.set(ink?[255,220,130]:[18,25,33],1+3*x+y*(3*width+1));
  }
}
let lastLights;
const eyes={};
function sample(key){
  const cam=views[key],eye=[cam.x,cam.y,cam.z],angle=cam.yaw*PI/180,pitch=cam.pitch*PI/180;
  assert.equal(cam.dist,0);
  const tangent=Math.tan(cam.fov*PI/360),k=2*tangent/height;
  const ca=cos(angle),sa=sin(angle),cp=cos(pitch),sp=sin(pitch);
  const radius=w.cameraRadius?.(eye)??.72;
  const near=radius<.72?roomNear(radius,tangent,width/height):.3;
  const group=films.filter(m=>hypot(cam.x-m.X,cam.y-m.Y,cam.z-m.Z)<30);
  w.lamps(eye,(offset,arr)=>{if(offset+arr.byteLength===w.lights.byteLength)lastLights=arr});
  for(const m of group){
    const light=m.room.lights;
    // Check the full upload including the relocated dusk bank. The
    // independent job-lamps test compares the shader's last four slots.
    const n=m.room.jobLamps?7*12:0; // B9 allocation including inactive slots
    assert(light.every((v,i)=>v===lastLights[(i+lastLights.length-n)%lastLights.length]),'Wrong room lamp '+key);
    m.report.eyes[key]={pixels:0,meanAccent:0,peakAccent:0,ids:{}};
  }
  const mapping=new Map();
  for(const m of group)for(const {id} of m.faces){
    if(!mapping.has(id))mapping.set(id,new Set());
    mapping.get(id).add(m);
  }
  const runoff=w.draws.filter(d=>d.mesh==='inSinkRunoff');
  let backing;
  if(runoff.length&&key==='jobKitchen'){
    const all=w.draws;
    w.draws=all.filter(d=>d.mesh!=='inSinkRunoff');
    render(cam);backing=Buffer.from(paint().raw);w.draws=all;
  }
  render(cam);
  // Project a sparse subset of sheet probes regardless of obstruction. Audit
  // offscreen points separately from samples hidden by foreground geometry.
  for(const m of group){
    const blockers={};
    let outside=0;
    for(const point of m.points){
      const [x,y,z]=point.map((v,i)=>v-eye[i]);
      const a=-sa*x-ca*z,d=cp*a-sp*y;
      const px=floor(width*.5+(ca*x-sa*z)/(d*k)),py=floor(height*.5-(sp*a+cp*y)/(d*k));
      if(d<near||px<0||py<0||px>=width||py>=height){outside++;continue}
      const at=py*width+px;
      if(depth[at]>0&&1/depth[at]<d-.012)add(blockers,instance[at]);
    }
    const foreground=Object.entries(blockers).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id,count])=>{
      const j=12*id,[u,v]=m.room.local(D[j],D[j+2]);
      return {id:+id,count,material:surfaces.get(+id)?.key||'other',
        local:[u,v,D[j+1]-m.room.y,D[j+4],D[j+6],D[j+5]].map(round)};
    });
    m.report.eyes[key].projection={sampled:m.points.length,outside,foreground,
      blocked:Object.values(blockers).reduce((a,b)=>a+b,0)};
  }
  const {raw}=paint();
  let runoffPixels=0;
  if(backing){
    const wet=i=>i>=0&&D[instance[i]*12+11]===923;
    for(let i=0;i<instance.length;i++)if(wet(i)){
      // Approximate the fractional coverage on the static diagnostic only.
      const rim=!wet(i-1)||!wet(i+1)||!wet(i+width)||!wet(i-width);
      const p=1+i*3+floor(i/width);
      for(let c=0;c<3;c++)raw[p+c]=Math.round(mix(backing[p+c],rim?227:raw[p+c],rim?.69:.18));
      runoffPixels++;
    }
    assert(runoffPixels>0);
  }
  const footprint=[];
  let beforeNear=0,hits=0,multiple=0;
  for(let i=0;i<instance.length;i++){
    if(depth[i]>1/near)beforeNear++;
    const id=instance[i],list=mapping.get(id);
    if(!list)continue;
    const at=12*id,d=1/depth[i],dy=(height*.5-floor(i/width)-.5)*k*d;
    const y=cam.y+cp*dy-sp*d;
    const dx=(i%width+.5-width*.5)*k*d,dz=sp*dy+cp*d;
    const x=cam.x+ca*dx-sa*dz,z=cam.z-sa*dx-ca*dz;
    let count=0;
    for(const m of list){
      const {X,Y,Z,a,W,L,phase}=m;
      if(abs(y-Y)>cutoff||hypot(x-cam.x,y-cam.y,z-cam.z)>=30)continue;
      const [u,v]=axes(x-X,z-Z,-a),p=u/W,q=v/L;
      if(max(abs(p),abs(q))>.56)continue;
      const {edge,t}=field(p,q,phase,m.f[11],W/L);
      if(edge>.036||!surfaces.get(id).triangles.some(face=>face.hit(x,z,y,.00002)))continue;
      const aa=clamp(d*k/min(W,L),.0015,.032);
      const em=mark(m,t,edge,x,y,z,cam,aa,at,raw,1+i*3+floor(i/width));
      if(edge>0)continue;
      if(m.f[11]===2)footprint.push(i);
      count++;
      const row=m.report.eyes[key];
      row.pixels++;row.meanAccent+=em;row.peakAccent=max(row.peakAccent,em);add(row.ids,id);
    }
    if(count)hits++;
    if(count>1)multiple++;
  }
  for(const m of group){
    const row=m.report.eyes[key];
    row.meanAccent=round(row.meanAccent/max(1,row.pixels));row.peakAccent=round(row.peakAccent);
  }
  if(key==='boardroom'&&footprint.length){
    const pending=new Set(footprint),components=[];
    while(pending.size){
      const start=pending.values().next().value,queue=[start];pending.delete(start);
      for(const i of queue)for(const q of [i+1,i-1,i+width,i-width])if(pending.delete(q))queue.push(q);
      const px=queue.map(i=>i%width),py=queue.map(i=>floor(i/width));
      const w=max(...px)-min(...px)+1,h=max(...py)-min(...py)+1;
      components.push({x:min(...px),y:min(...py),w,h,pixels:queue.length,ratio:round(w/h)});
    }
    components.sort((a,b)=>b.pixels-a.pixels);
    const main=group.find(m=>m.f[11]===2);
    main.report.eyes[key].components=components;
    console.log('Water islands',JSON.stringify(components.slice(0,7)));
    if(!process.env.OLD_FILM){
      assert(components[0].ratio>=3);
      assert.equal(components.filter(c=>c.pixels>=5).length,4);
    }
  }
  stamp(raw);
  png(prefix+'-'+key+'-CPU.png',raw);
  eyes[key]={eye,runoffPixels,yaw:cam.yaw,pitch:cam.pitch,fov:cam.fov,near,beforeNear,hits,multiple};
  console.log(biome,seed,key,hits,'pixels, near exclusions',beforeNear,group.map(m=>m.id+'='+m.report.eyes[key].pixels).join(' '));
}
for(const key of shots[biome])sample(key);
// Secondary probes only. Same standing positions as the service stops.
const secondary=biome==='city'?[
  ['prepFloor','quick','prep',.76,2.453,-2.31,.13,82],
  ['washBasin','quick','rinse',1.45,-2.089,-2.96,.916,75],
  ['washFloor','quick','rinse',.76,-1.99,-2.518,0,75],
  ['sinkStack','party','counter',1.89,3.401,.636,.869,58],
  ['buffet','party','loggia',1.72,3.491,2.801,.774,56],
]:[
  ['tea','office','meeting',2.17,2.82,-6.014,.777,59],
  ['pantry','office','pantry',1.31,-2.78,-1.4,.92,69]
];
for(const [key,type,stop,h,u,v,y,fov] of secondary){
  const f=rooms.find(r=>r.type===type),q=f.cleanup.stops.find(s=>s.id===stop);
  const [x,z]=f.at(q.u,q.v),dx=q.u-u,dz=q.v-v;
  views[key]={x,y:f.y+h,z,dist:0,yaw:(f.a+atan2(dx,dz))*180/PI,pitch:atan2(h-y,hypot(dx,dz))*180/PI,fov};
  sample(key);
}
const results={biome,seed:+seed,mapSeed:8,width,height,stageShader:sha256(src),primary:shots[biome],eyes,films:films.reverse().map(m=>m.report)};
writeFileSync(prefix+'.json',JSON.stringify(results,null,2)+'\n');
for(const m of results.films)if(m.border||m.miss||Object.keys(m.types).length!==1)
  console.log('inspect',m.id,m.types,'uncovered',m.miss+'/'+m.area,'border',m.border);
