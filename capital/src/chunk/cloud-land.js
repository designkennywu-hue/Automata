// Valley section for Cloud Towers. Units are metres. The plinth datum
// and the six portal axes come from the generated transport network.
// The waterway is a design study in the spirit of Bishan-Ang Mo Kio Park
// and the housing along the Shing Mun River, not surveyed river geometry.
import {VERT,INDEX,MESH,lay} from '../meshes.js';

const {abs,hypot,sin,cos,min,max,floor}=Math,base=6800;
function smooth(a,b,t){
  const k=max(0,min(1,(t-a)/(b-a)));
  return k*k*(3-2*k);
}
export function channel(x){
  const centre=base+887+43*sin(x/263+.7)+29*sin(x/521+.12)+11*cos(x/109);
  const neck=smooth(0,296,min(x+2310,1190-x));
  const half=(73+14*sin(x/212+.52)+7*cos(x/82))*neck;
  return {centre,half,neck};
}
// Capsule distance is exact even at the open ends of ramps. Bucket the
// short line segments once so fitting hundreds of parcels stays local.
export function corridors(lines,margin=115){
  const tiles=new Map(),id=(x,z)=>x*2048+z;
  for(const line of lines){
    const r=line.half+margin;
    for(let i=1;i<line.xz.length;i++){
      const [x,z]=line.xz[i-1],[u,v]=line.xz[i],dx=u-x,dz=v-z;
      const seg={x,z,dx,dz,inv:1/(dx*dx+dz*dz||1),half:line.half};
      for(let a=floor((min(x,u)-r)/96);a<=floor((max(x,u)+r)/96);a++)
        for(let b=floor((min(z,v)-r)/96);b<=floor((max(z,v)+r)/96);b++){
          const k=id(a,b);
          if(!tiles.has(k))tiles.set(k,[]);
          tiles.get(k).push(seg);
        }
    }
  }
  return (x,z)=>{
    const bucket=tiles.get(id(floor(x/96),floor(z/96)));
    let near=margin;
    if(bucket)for(const p of bucket){
      const u=x-p.x,v=z-p.z,t=max(0,min(1,(u*p.dx+v*p.dz)*p.inv));
      const dx=u-p.dx*t,dz=v-p.dz*t,q=dx*dx+dz*dz;
      if(near+p.half>0&&q<(near+p.half)**2)near=Math.sqrt(q)-p.half;
    }
    return near;
  };
}
export function valley(w,mouths,clear,spur){
  const oldFloor=w.plan.ground.at;
  const raw=(x,z)=>{
    const v=z-base,u=abs(x),d=abs(v);
    // Only the original urban footprint has the lowered substrate.
    const grade=9.3+.7*max(smooth(674,733,d),smooth(2340,2410,u));
    if(v>735&&v<1110&&x>-2310&&x<1190){
      const {centre,half,neck}=channel(x);
      return grade-3.06*smooth(-24,19,half-abs(z-centre))*smooth(0,.49,neck);
    }
    if(d<1370&&u<2340)return grade;
    const ground=max(grade,oldFloor(x,z).y);
    const radial=max(d-161*sin(x/379)-66*sin(x/117),u-887+124*cos(v/366));
    const slope=smooth(1410,2570,radial);
    const r=x+126*sin(v/334)+42*sin(v/97),s=v+180*sin(x/277)+62*cos(x/121);
    // Thin out wavelengths smaller than the far mesh can describe. The
    // first tree line is a low fold, the second ridge carries the skyline.
    const detail=1-smooth(2120,3140,radial);
    const peaks=382+96*cos(r/254)+75*sin(s/311)+47*sin((r+s)/129)
      +(.31+.69*detail)*31*cos(r/82)*sin(s/88)
      +detail*((12+5*smooth(1860,1620,d))*sin((r-s)/47)
        +(3+5*smooth(1860,1620,d))*sin(r/23)*sin(s/29));
    const ridge=peaks*slope*(.78+.36*sin((v+.33*x)/904))+smooth(3040,4840,radial)*(247+132*cos(s/341));
    const blend=smooth(6,113,clear(x,z)),cut=smooth(2,60,spur(x,z));
    // The very first low band is also the parcel-placement datum, so
    // leave its section and sample spacing unchanged on the estate edge.
    const shelf=grade+cut*(ground-grade),relief=cut*ridge;
    let h=shelf+relief*blend;
    // Shape an entire saddle around each alignment. A clearance capsule
    // carried behind the headwall would score a V through the ridge. Ease
    // out of it along the approach, then bury the closed end of the tube.
    for(const p of mouths){
      const dx=x-p.x,dz=z-p.z;
      if(abs(dx)>610||abs(dz)>610)continue;
      const radius=hypot(dx,dz);
      if(radius>=610)continue;
      const a=dx*p.dx+dz*p.dz,b=dx*p.dz-dz*p.dx,t=abs(b)-p.half;
      const rail=p.kind==='rail',skew=rail?-.125:p.dx*.26;
      const shoulder=hypot(b,34)-34;
      const fold=skew*b+.12*shoulder*sin(a/123+b/95+p.dx*5);
      const rise=max(a,0)*(rail?.62:.76)+min(a,0)*.34;
      const cap=max(shelf,p.y+(rail?12:16)+rise+shoulder*(rail?.38:.49)+fold);
      const limit=shelf+relief;
      // Rounded intersection of the original slope with the approach cut.
      const cover=max(shelf,min(limit,cap)-max(0,55-abs(limit-cap))**2/220);
      const apron=max(0,-a-18)*.32;
      const flank=t-apron;
      const side=smooth(3.7,18+4*sin(a/38+t/11),flank);
      // The last rolling-stock overhang reaches 9.4 m. Keep the
      // western cheek high, then roll down behind the extraction plant.
      const back=smooth(12,25+4*sin(b/15)+2*sin(.03*p.x),a);
      const up=back+(1-back)*side;
      const lip=smooth(-116,-18,a)*smooth(180,34,t);
      const roof=p.y+(rail?10:13)+max(0,a)*.4+max(0,t)*.085;
      const cutFace=max(cover,shelf+lip*max(0,roof-shelf));
      const release=smooth(-180,-60,a);
      // Backfill the splayed wings below the cap. The inner strip stays
      // clear. A narrow band of 1 m cells resolves the steep interface.
      const wall=(rail?7.7:10.45)*min(.81,max(.12,.81+(a+18)*.03));
      const berm=smooth(-59,-39,a)*smooth(19,0,a)*smooth(2.92,4.31,flank)
        *smooth(35,10,flank)*max(0,p.y+wall-shelf);
      const apronHeight=shelf+(cutFace-shelf)*blend*(1-release)
        +max(berm,(cutFace-shelf)*up)*release;
      h+=(apronHeight-h)*(1-smooth(290,610,radius));
    }
    return h;
  };

  // Shared edge vertices close the seams between different sampling
  // intervals. Small cells are reserved for the tunnel cuts and river.
  const cells=[],across=new Map(),down=new Map(),vertices=new Map();
  const id=(x,z)=>x*32768+z;
  function add(x,z){
    const k=id(x,z);
    if(vertices.has(k))return vertices.get(k);
    const index=VERT.length/6,h=raw(x,z),dx=raw(x-3,z)-raw(x+3,z),dz=raw(x,z-3)-raw(x,z+3);
    const l=hypot(dx,6,dz);
    VERT.push(x,h,z,dx/l,6/l,dz/l);
    vertices.set(k,index);
    return index;
  }
  function corner(x,z){
    if(vertices.has(id(x,z)))return;
    add(x,z);
    if(!across.has(z))across.set(z,[]);
    if(!down.has(x))down.set(x,[]);
    across.get(z).push(x);down.get(x).push(z);
  }
  function split(x,z,size){
    const h=size/2,u=x+h,v=z+h,r=max(abs(u),abs(v-base));
    let step=r>4480?256:r>2944?128:r>1220?64:128;
    if(abs(u)<2440+h&&v>base+1664-h&&v<base+2940+h)step=min(32,step);
    if(u>-2380-h&&u<1270+h&&abs(v-base-887)<168+h)step=16;
    if(spur(u,v)<min(114,25+1.42*h))step=min(step,8);
    for(const p of mouths){
      const dx=u-p.x,dz=v-p.z;
      if(max(abs(dx),abs(dz))>310+h)continue;
      const a=dx*p.dx+dz*p.dz,b=dx*p.dz-dz*p.dx;
      const wing=abs(b)-p.half-max(0,-a-18)*.32;
      step=min(step,a>-58-1.42*h&&a<21+1.42*h&&abs(wing-3.7)<1.85+1.6*h?1:
        abs(a+9)<=49+1.42*h&&abs(b)<p.half+20+1.42*h?2:
        abs(a+17)<105+1.42*h&&abs(b)<p.half+76+1.42*h?8:
        abs(a-30)<210+1.42*h&&abs(b)<185+1.42*h?16:32);
    }
    if(size>step){
      split(x,z,h);split(u,z,h);split(x,v,h);split(u,v,h);
    }else{
      corner(x,z);corner(x+size,z);corner(x,z+size);corner(x+size,z+size);
      cells.push({x,z,size});
    }
  }
  for(let i=-26;i<26;i++)for(let j=-26;j<26;j++)split(i*256,base+j*256,256);
  for(const m of [across,down])for(const row of m.values())row.sort((a,b)=>a-b);
  // Keep the high resolution cuttings off the submission list when the
  // camera is facing away. Each tile owns indices, never a duplicate edge.
  const tiles=new Map(),first=INDEX.length,grid=new Map();
  for(const c of cells){
    const u=c.x+c.size/2,v=c.z+c.size/2;
    const mouth=mouths.findIndex(p=>max(abs(u-p.x),abs(v-p.z))<208);
    const region=mouth>=0?mouth+1:
      c.size<=16&&v>base+640&&v<base+1120?7+floor((u+2400)/1088):
      c.size<=32?32+floor((u+7168)/1024)+16*floor((v-base+7168)/1024):0;
    if(!tiles.has(region))tiles.set(region,[]);
    tiles.get(region).push(c);
  }
  const land=w.draws.find(d=>d.mesh==='land');
  const o=land.first*12;
  w.data[o+7]=12|16|64; // unit rock, valley finish (cloud-slope-look)
  w.data.set([.153,.229,.106],o+8);
  for(const [region,group] of tiles){
    const begin=INDEX.length;
    for(const cell of group){
      const {x,z,size}=cell,u=x+size,v=z+size;
      const ring=[];
      const edge=(row,lo,hi,fn,back=false)=>{
        let a=0,b=row.length;
        while(a<b){const m=(a+b)>>1;if(row[m]<=lo)a=m+1;else b=m;}
        let j=a;while(j<row.length&&row[j]<hi)j++;
        for(let k=a;k<j;k++)ring.push(fn(row[back?j-1-(k-a):k]));
      };
      ring.push(add(x,z));edge(down.get(x),z,v,t=>add(x,t));
      ring.push(add(x,v));edge(across.get(v),x,u,t=>add(t,v));
      ring.push(add(u,v));edge(down.get(u),z,v,t=>add(u,t),true);
      ring.push(add(u,z));edge(across.get(z),x,u,t=>add(t,z),true);
      cell.first=INDEX.length;
      if(ring.length===4)INDEX.push(ring[0],ring[1],ring[2],ring[2],ring[3],ring[0]);
      else{
        const c=add(x+size/2,z+size/2);
        for(let i=0;i<ring.length;i++)INDEX.push(c,ring[i],ring[(i+1)%ring.length]);
      }
      cell.end=INDEX.length;
      grid.set(id(x,z)*16+Math.log2(size),cell);
    }
    const mesh='landCloud'+region;
    MESH[mesh]={first:begin,count:INDEX.length-begin};
    if(!region){land.mesh=mesh;continue;}
    const low=[Infinity,Infinity,Infinity],high=low.map(()=>-Infinity);
    for(let j=begin;j<INDEX.length;j++)for(let k=0;k<3;k++){
      const n=VERT[INDEX[j]*6+k];
      low[k]=min(low[k],n);high[k]=max(high[k],n);
    }
    const [x,y,z]=low.map((v,i)=>(v+high[i])/2),[rx,ry,rz]=high.map((v,i)=>(v-low[i])/2+.1);
    w.draws.push({mesh,x,y,z,rx,ry,rz,r:hypot(rx,ry,rz),fixed:true,fringe:true,first:land.first,count:1});
  }
  const triangles=(INDEX.length-first)/3;
  // Barycentric height for terrain contacts and rooted vegetation. Derive
  // it from the actual triangle grid so a rise cannot swallow the player.
  function at(x,z){
    for(let k=8;k>=0;k--){
      const size=1<<k;
      const cell=grid.get(id(floor(x/size)*size,base+floor((z-base)/size)*size)*16+k);
      if(!cell)continue;
      for(let j=cell.first;j<cell.end;j+=3){
        const a=6*INDEX[j],b=6*INDEX[j+1],c=6*INDEX[j+2];
        const bx=VERT[b]-VERT[a],bz=VERT[b+2]-VERT[a+2],cx=VERT[c]-VERT[a],cz=VERT[c+2]-VERT[a+2];
        const u=x-VERT[a],v=z-VERT[a+2],det=bx*cz-bz*cx,r=(u*cz-v*cx)/det,s=(v*bx-u*bz)/det;
        if(r>=-1e-7&&s>=-1e-7&&r+s<1.0000001)
          return VERT[a+1]+(VERT[b+1]-VERT[a+1])*r+(VERT[c+1]-VERT[a+1])*s;
      }
    }
    return oldFloor(x,z).y;
  }
  w.plan.ground.at=(x,z)=>abs(z-base)<670&&abs(x)<2330?oldFloor(x,z):{y:at(x,z)};
  const water=[],shore=[[],[]];
  let prev;
  for(let x=-2340;x<=1220;x+=10){
    const {centre,half}=channel(x),sides=[centre-half,centre+half];
    const edge=sides.map((z,i)=>[x,8.81,z+(i?37:-37)]);
    if(prev)water.push({P:[prev[0],prev[1],edge[1],edge[0]],N:Array(4).fill([0,1,0])});
    prev=edge;
    for(const i of [0,1])shore[i].push([x,sides[i]]);
  }
  lay('cloudRiver',water);
  w.map.water=[shore[0].concat(shore[1].reverse())];
  return {at,triangles};
}
