// Compare the generated low-city meshes to both block trials in the same
// fixed plan extent. A roof envelope includes undercrofts and open bays.
import {fileURLToPath} from 'node:url';
import {resolve,join} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b12/station',read=p=>JSON.parse(readFileSync(p+'','utf8'));
const frozen='/tmp/astra-b11/station';
const {min,max,hypot,abs,floor,ceil,cos,sin}=Math;
const area=[11.1,235.25,-1181.4,-902.6],grade=.14;
function raster(sign,step){
  const [a,b,c,d]=area,w=ceil((b-a)/step),h=ceil((d-c)/step),grid=new Float64Array(w*h);
  const low=step===.25?new Float64Array(w*h):null,high=low?new Float64Array(w*h):null;
  const dx=(b-a)/w,dz=(d-c)/h;
  function triangle(P,Q,R){
    const [ax,ay,az]=P,[bx,by,bz]=Q,[cx,cy,cz]=R;
    const den=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);
    if(abs(den)<1e-9)return;
    const i0=max(0,floor((min(ax,bx,cx)-a)/dx)),i1=min(w,ceil((max(ax,bx,cx)-a)/dx));
    const j0=max(0,floor((min(az,bz,cz)-c)/dz)),j1=min(h,ceil((max(az,bz,cz)-c)/dz));
    if(i0>=i1||j0>=j1)return;
    // Bound a projected triangle over each whole sample square. A lower
    // bound needs complete containment, an upper one only possible contact.
    const ux=(bz-cz)/den,uz=(cx-bx)/den,vx=(cz-az)/den,vz=(ax-cx)/den;
    const spread=(x,z)=>(abs(x)*dx+abs(z)*dz)/2;
    const du=spread(ux,uz),dv=spread(vx,vz),dw=spread(ux+vx,uz+vz);
    const residual=spread(ux*(ay-cy)+vx*(by-cy),uz*(ay-cy)+vz*(by-cy));
    const top=max(ay,by,cy)-grade;
    for(let j=j0;j<j1;j++){
      const z=c+(j+.5)*dz;
      for(let i=i0;i<i1;i++){
        const x=a+(i+.5)*dx;
        const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/den;
        const v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/den;
        const t=1-u-v,id=i+j*w,y=u*ay+v*by+t*cy-grade;
        if(u>=-1e-9&&v>=-1e-9&&t>=-1e-9)grid[id]=max(grid[id],y);
        if(!low)continue;
        if(u>=du+1e-9&&v>=dv+1e-9&&t>=dw+1e-9)low[id]=max(low[id],y-residual);
        if(u>=-du-1e-9&&v>=-dv-1e-9&&t>=-dw-1e-9)high[id]=max(high[id],min(top,y+residual));
      }
    }
  }
  return {triangle,summary(){
    let sum=0,count=0,peak=0,levels=[0,0,0,0,0];
    for(const y of grid){if(y<=0)continue;sum+=y;peak=max(peak,y);count++;levels[y<6?0:y<12?1:y<18?2:y<24?3:4]++}
    const square=dx*dz;
    const total=g=>g.reduce((a,b)=>a+b,0)*square;
    const interval=low?[total(low),total(high)]:null;
    return {pitch:[dx,dz],interval,envelope:sum*square,covered:count*square,peak,areaByHeight:levels.map(n=>n*square)};
  }};
}
function bank(sign){
  const layers=[raster(sign,1),raster(sign,.5),raster(sign,.25)];
  const triangle=(...p)=>layers.forEach(q=>q.triangle(...p));
  return {sign,triangle,close(){
    const values=layers.map(q=>q.summary()),last=values.at(-1);
    const discrepancy=max(...values.map(q=>abs(q.envelope-last.envelope)));
    return {layers:values,envelope:last.envelope,discrepancy};
  }};
}
const excluded=new Set(['station','paving','roadEdges','bridge','platformStairs','squareCanopy',
  'staging','winch','climbsEast','climbsWest','streetEdges','rampWorks','lowWorks','bankKerbs']);
function trial(root,sign){
  const spec=read(join(root,'src/chunk/exchange.json')),b=bank(sign);
  let exact=0,boxes=0,peak=0;
  const plots=[];
  for(const [key,g] of Object.entries(spec.groups)){
    if(excluded.has(key)||key.startsWith('edge '))continue;
    assert(!g.meshes.length,'Unexpected building shape '+key);
    let volume=0;
    for(const q of g.boxes){
      const u=max(area[0],min(q.x*sign,q.X*sign)),U=min(area[1],max(q.x*sign,q.X*sign));
      const v=max(q.v,area[2]),V=min(q.V,area[3]),t=q.h;
      if(U<=u||V<=v||t<=grade)continue;
      boxes++;const m=(U-u)*(V-v)*(t-max(grade,q.y));exact+=m;volume+=m;peak=max(peak,t-grade);
      b.triangle([u,t,v],[U,t,v],[U,t,V]);b.triangle([u,t,v],[U,t,V],[u,t,V]);
    }
    if(volume)plots.push({key,volume});
  }
  return {...b.close(),exact,boxes,peak,plots};
}
async function legacy(){
  // Use actual uninterrupted low-city draw buffers before the blocks.
  process.env.ROOT=read(join(dir,'paths.json')).before.root;
  const {load}=await import(join(src,'chunk/audit/load.mjs'));
  const {world:w,MESH,INDEX,VERT}=await load('wall',8);
  const branches=[bank(-1),bank(1)],D=w.data,groups=[new Map(),new Map()];
  let tested=0;
  for(const d of w.draws){
    if(d.mover||!d.mesh.startsWith('wlow'))continue;
    const mesh=MESH[d.mesh];assert(mesh?.count,'Missing mesh '+d.mesh);
    for(let i=d.first;i<d.first+d.count;i++){
      const j=i*12,[x,h,z,r,w,H,d0]=D.slice(j,j+7);
      const W=x<0?0:1,b=branches[W],s=b.sign,X=s*x,y=h-10,v=z-6360;
      const k=[x,h,z,r,w,H,d0].join('/');
      const rows=groups[W],m=rows.get(k)||[Infinity,-Infinity,Infinity,-Infinity,0];
      const at=j=>{
        const p=INDEX[j]*6,A=VERT[p]*w,B=VERT[p+1]*H,C=VERT[p+2]*d0;
        return [X+s*(A*cos(r)+C*sin(r)),y+B,v+C*cos(r)-A*sin(r)];
      };
      for(let i=mesh.first;i<mesh.first+mesh.count;i+=3){
        const pts=[at(i),at(i+1),at(i+2)];tested++;
        for(const [u,y,z] of pts){
          m[0]=min(m[0],u);m[1]=max(m[1],u);m[2]=min(m[2],z);m[3]=max(m[3],z);m[4]=max(m[4],y-grade);
        }
        b.triangle(...pts);
      }
      if(m[0]<-area[0]&&m[2]<area[3]&&m[3]>area[2])throw Error('Building must be tested on both banks');
      rows.set(k,m);
    }
  }
  return branches.map((b,i)=>{
    let upper=0,groupsInField=0;
    for(const [x,X,v,V,H] of groups[i].values()){
      const width=min(X,area[1])-max(x,area[0]),depth=min(V,area[3])-max(v,area[2]);
      if(width<=0||depth<=0||!H)continue;
      upper+=width*depth*H;groupsInField++;
    }
    const out={...b.close(),upper,groupsInField,tested};
    assert(out.upper>=out.envelope);
    return out;
  });
}
const before=process.argv.includes('--reuse')?read(join(dir,'volume.json')).before:await legacy();
const path=read(join(dir,'paths.json'));
const B11=[-1,1].map(s=>trial(join(frozen,'after-LbH1hF/capital'),s));
const B12=[-1,1].map(s=>trial(path.after.root,s));
const compare={area,grade,order:['west','east'],before,B11,B12};
writeFileSync(join(dir,'volume.json'),JSON.stringify(compare,null,2)+'\n');
for(const [id,rows] of Object.entries({before,B11,B12}))console.log(id,rows.map(({envelope,exact,upper,discrepancy,layers})=>({envelope,exact,upper,discrepancy,cover:layers.at(-1).covered})));
