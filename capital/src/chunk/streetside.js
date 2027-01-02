// Street surfaces in these districts are draped independently of the land.
// Sample the drawn triangle, including the camber and each pavement step.
import {MESH,VERT,INDEX,lay} from '../meshes.js';
import {TURF_FLAG,turfWeight} from './planting-weight.js';
import {cityPlanting} from './planting.js';
import {habitat} from './foliage-habitats.js';
import {kerbDetails} from './kerb-details.js';
import {shade,metal} from './room-kit.js';
import {forecourt} from './forecourts.js';
import {serviceVan} from './service-van.js';
import {relays} from './street-relays.js';
import {stairMarket} from './stair-market.js';
import {fieldStations} from './field-stations.js';

const {floor,max,min,abs,sin,cos}=Math;
const turf=new Set(['lawn','grass','verge','turf']);
const street=new Set(['waylane','waymain','avenue','through','local','junction','approach']);
const paving=new Set(['parkStone','parkSlate','parkSand','parkBrick','parkBed','parkTeal','parkTrack','parkIvory','pad','walk','drive','yard','plaza','court','cobble','brickpave','tar','gravel']);
const key=(x,z,step)=>floor(x/step)*65536+floor(z/step);
const iron=[.095,.102,.103];
const dice=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);

function surfaces(world,name){
  const cells=new Map(), terraces=new Map(), edges=[], lawns=new Set(), kerbs=new Map();
  // A sharp paving corner can sit between every sample around a grass
  // tile. Remember only the 1 m and 2 m cells containing those vertices.
  const tips=world.cityParks?.length?[null,new Set(),new Set()]:null;
  const V=VERT,I=INDEX;
  for(const d of world.draws){
    const type=d.mesh;
    // Match Canopy's meadow on both sides of the surveyed verge.
    // Keep the large terrain triangles out of the planting grid.
    if(name==='future'&&type==='land'&&d.count===1){
      world.data[d.first*12+7]|=TURF_FLAG;
      continue;
    }
    // Tower galleries sit on slightly raised paving slabs over grass.
    // If a lawn is covered, use the slab top and suppress growth entirely.
    if(type==='box'&&!d.mover){
      const A=world.data;
      for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
        if((A[i+7]&15)!==3||A[i+5]>.38||min(A[i+4],A[i+6])<2||max(A[i+4],A[i+6])>175)continue;
        const x=A[i],z=A[i+2],a=A[i+3],c=cos(a),s=sin(a);
        const w=A[i+4]*.5,l=A[i+6]*.5,y=A[i+1]+A[i+5];
        const u=abs(c)*w+abs(s)*l,v=abs(s)*w+abs(c)*l;
        const deck={x,z,c,s,w,l,y};
        for(let j=floor((x-u)/8);j<=floor((x+u)/8);j++)for(let k=floor((z-v)/8);k<=floor((z+v)/8);k++){
          const id=j*65536+k;
          if(!terraces.has(id))terraces.set(id,[]);
          terraces.get(id).push(deck);
        }
      }
    }
    if(type!=='curb'&&type!=='shore'&&type!=='pond'&&!turf.has(type)&&!paving.has(type)&&!street.has(type))continue;
    const row=d.first*12,A=world.data;
    // Ignore instanced and local-space shapes with similar names.
    if(d.count!==1||A[row]||A[row+1]||A[row+2]||A[row+3]||
       A[row+4]!==1||A[row+5]!==1||A[row+6]!==1)continue;
    if(turf.has(type))A[row+7]|=TURF_FLAG;
    const m=MESH[type];
    if(tips&&type.startsWith('park')){
      for(let i=m.first;i<m.first+m.count;i++){
        const k=I[i]*6;
        for(const step of [1,2])tips[step].add(key(V[k],V[k+2],step));
      }
    }
    for(let i=m.first;i<m.first+m.count;i+=3){
      const a=I[i]*6,b=I[i+1]*6,c=I[i+2]*6;
      const x=V[a],z=V[a+2],u=V[b],v=V[b+2],s=V[c],t=V[c+2];
      if(type==='curb'){
        // First vertical triangle of the face. Keep both orientations until
        // we know which side faces asphalt. Ignore the rounded noses.
        if(s===u&&v===t&&V[c+1]>V[b+1]+.1&&(x-u)**2+(z-v)**2>16){
          edges.push(i);
          const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
          const tangent={x,z,len,c:dx/len,s:dz/len};
          for(let j=floor((min(x,u)-1.3)/8);j<=floor((max(x,u)+1.3)/8);j++)
            for(let k=floor((min(z,v)-1.3)/8);k<=floor((max(z,v)+1.3)/8);k++){
              const id=j*65536+k;
              if(!kerbs.has(id))kerbs.set(id,[]);
              kerbs.get(id).push(tangent);
            }
        }
        continue;
      }
      if(abs((u-x)*(t-z)-(s-x)*(v-z))<1e-6)continue;
      const X=floor(max(x,u,s)/8),Z=floor(max(z,v,t)/8);
      for(let j=floor(min(x,u,s)/8);j<=X;j++)for(let k=floor(min(z,v,t)/8);k<=Z;k++){
        const id=j*65536+k;
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(i,type);
        if(name==='city'?type==='grass':turf.has(type))lawns.add(id);
      }
    }
  }
  function at(x,z){
    let y=-Infinity,type;
    const cell=cells.get(key(x,z,8));
    if(!cell)return null;
    for(let j=0;j<cell.length;j+=2){
      const i=cell[j],a=I[i]*6,b=I[i+1]*6,c=I[i+2]*6;
      const dx=x-V[a],dz=z-V[a+2],u=V[b]-V[a],v=V[b+2]-V[a+2],s=V[c]-V[a],t=V[c+2]-V[a+2];
      const inv=1/(u*t-s*v),p=(dx*t-dz*s)*inv,q=(dz*u-dx*v)*inv;
      if(p<-.00001||q<-.00001||p+q>1.00001)continue;
      const h=V[a+1]+(V[b+1]-V[a+1])*p+(V[c+1]-V[a+1])*q;
      if(h>y){y=h;type=cell[j+1];}
    }
    if(turf.has(type)){
      const decks=terraces.get(key(x,z,8));
      if(decks)for(const d of decks){
        const dx=x-d.x,dz=z-d.z;
        if(d.y>y&&d.y<y+.36&&abs(dx*d.c-dz*d.s)<=d.w&&abs(dx*d.s+dz*d.c)<=d.l){
          type='pad'; y=d.y;
        }
      }
    }
    return type?{type,y}:null;
  }
  function curbAngle(x,z){
    for(const e of kerbs.get(key(x,z,8))||[]){
      const dx=x-e.x,dz=z-e.z,u=dx*e.c+dz*e.s;
      if(u>=-.05&&u<=e.len+.05&&abs(dx*e.s-dz*e.c)<1.2)return Math.atan2(-e.s,e.c);
    }
    return null;
  }
  const atCorner=tips?(x,z,size)=>tips[size].has(key(x,z,size)):null;
  return {edges,at,lawns,curbAngle,atCorner};
}

// One small reusable bank of sedges with folded, arching blades. Hide the
// roots below grade so clumps meet the ground also on a sloped verge.
function meadow(){
  if(MESH.bankGrass)return;
  const faces=[],rnd=dice(78711);
  for(let k=0;k<8;k++){
    const a=k*2.39996,r=.09+.30*rnd(),x=sin(a)*r,z=cos(a)*r;
    const height=.48+.46*rnd();
    for(let i=0;i<6;i++){
      const angle=i*2.39996+3*rnd(),w=.012+rnd()*.014;
      const tx=sin(angle),tz=cos(angle),l=.027+.104*rnd();
      const point=(r,y,d)=>[x+r*tx+d*tz,y,z+r*tz-d*tx];
      const A=point(0,-.2,-w),B=point(0,-.2,w);
      const C=point(l*.33,height*.58,w*.67),D=point(l*.33,height*.58,-w*.67);
      const E=point(l,height*(.68+.42*rnd()),0);
      for(const q of [-1,1]){
        // Bias lighting up along the blade length rather than across it.
        const n=[tx*.87*q,.49,tz*.87*q],tip=[tx*.45*q,.89,tz*.45*q];
        faces.push({P:q>0?[A,B,C,D]:[B,A,D,C],N:[n,n,n,n]});
        faces.push({P:q>0?[D,C,E,E]:[C,D,E,E],N:[n,n,tip,tip]});
      }
    }
  }
  lay('bankGrass',faces);
}

function verges(world,name,lots,S,put,rnd){
  const A=world.data, anchors=lots.slice();
  const porch=world.shotsExtra?.porch;
  if(porch)anchors.push(porch);
  // Restrict growth to the grassy side of any discontinuity. Do not grow
  // blades through walks, driveways or a grass strip too narrow to fit.
  function allowed(x,z,r){
    for(const f of world.infrastructure||[]){
      const dx=x-f.x,dz=z-f.z;
      if(abs(dx)>6||abs(dz)>6)continue;
      const c=cos(f.yaw),s=sin(f.yaw);
      if(abs(dx*c-dz*s)<f.width*.5+r&&abs(dx*s+dz*c)<f.depth*.5+max(1.28,r))return false;
    }
    for(const f of lots){
      if(abs(f.x-x)>12||abs(f.z-z)>12)continue;
      const [u,v]=f.local(x,z);
      if(v>-4-r&&v<12+r&&abs(u)<(v<6.4+r?6.3:2.4)+r)return false;
    }
    return true;
  }
  habitat(world,name,S,allowed,put);
  if(name==='wall')return;
  if(name==='city')cityPlanting(world,S,allowed,put);
  const plant=(x,z,w,h)=>{
    const p=S.at(x,z);
    if(!p||!turf.has(p.type))return;
    if(world.marketStreet){
      const [u,v]=world.marketStreet.local(x,z);
      if(abs(u)<10.55&&v<.5&&v> -world.marketStreet.length-1)return;
    }
    const r=w*.43;
    for(const [u,v] of [[r,0],[-r,0],[0,r],[0,-r]]){
      const q=S.at(x+u,z+v);
      if(!q||!turf.has(q.type)||abs(q.y-p.y)>h*.4)return;
    }
    if(!allowed(x,z,r))return;
    const growth=turfWeight(x,z);
    h*=.75+.5*growth;
    const grass=name==='town'?[.134,.132,.079]:rnd()<.63?[.091,.127,.052]:[.147,.152,.067];
    put('bankGrass',x,p.y-.009,z,6.28*rnd(),w,h,w,shade(grass,.68+.47*rnd()),15,64);
  };
  for(const d of world.draws)if(d.mesh==='leaf'||d.mesh==='pine'){
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const x=A[i],z=A[i+2],p=S.at(x,z);
      if(!p||abs(p.y-A[i+1])>.4||!turf.has(p.type))continue;
      const close=anchors.some(f=>(f.x-x)**2+(f.z-z)**2<43*43);
      const n=close?9:rnd()<.47?2:0;
      const az=rnd()*6.28;
      for(let j=0;j<n;j++){
        const a=az+j*1.52+rnd(),r=A[i+4]*.041+.09+rnd()*.39;
        plant(x+sin(a)*r,z+cos(a)*r,.29+.43*rnd(),.14+.18*rnd());
      }
    }
  }
  // Light scattered growth on cut lawns with heavier patches at the edge.
  for(const f of anchors){
    for(let i=0;i<2060;i++){
      const a=i*2.39996,r=2+18*rnd(),x=f.x+sin(a)*r,z=f.z+cos(a)*r;
      const p=S.at(x,z);
      if(!p||!turf.has(p.type))continue;
      const q=S.at(x+.51*cos(a),z-.51*sin(a));
      const edge=q&&!turf.has(q.type);
      if(!edge&&sin(.82*x)+sin(1.07*z)+rnd()<.27)continue;
      plant(x,z,.27+.39*rnd(),edge?.128+.103*rnd():.056+.072*rnd());
    }
  }
}

// Thin metal sill and inset slots on the vertical curb, leaving the road
// completely clear. Align the casting to the long edge of the actual street.
function gullies(S,put,rnd,drains){
  const used=new Set();
  for(const i of S.edges){
    const a=INDEX[i]*6,b=INDEX[i+1]*6,c=INDEX[i+2]*6;
    const x=(VERT[a]+VERT[b])*.5,z=(VERT[a+2]+VERT[b+2])*.5;
    const k=key(x,z,24);
    if(used.has(k)||rnd()>.52)continue;
    const angle=Math.atan2(VERT[a+2]-VERT[b+2],VERT[b]-VERT[a]);
    const s=sin(angle),t=cos(angle);
    const p=S.at(x+s*.176,z+t*.176);
    if(!p||!street.has(p.type))continue;
    const top=(VERT[a+1]-VERT[b+1])*.5+VERT[c+1];
    if(top-p.y<.103||top-p.y>.19)continue;
    used.add(k);
    drains?.push([x,p.y,z,angle]);
    const place=(u,v,w,h,d,col)=>put('box',x+t*u+s*v,p.y+.057-h*.5,z+t*v-s*u,angle,w,h,d,col,metal,94);
    place(0,.007,.86,.105,.024,iron);
    place(0,.021,.76,.073,.008,[.007,.007,.006]);
    for(let j=-2;j<=2;j++)place(.131*j,.025,.018,.084,.013,iron);
  }
}

export function streetside(world,name,lots,terrain){
  const bins=new Map(),rnd=dice(41357);
  const put=(mesh,x,y,z,a,w,h,d,color,mat,near=140,solid=false,seed,cell)=>{
    // Tight bins for close-up ground vegetation keep entire neighbourhoods
    // from being submitted when the camera skims one patch of grass.
    const span=cell??(mesh==='turfBlades'?24:mesh==='bankGrass'?56:near<=55?48:near>90?192:128);
    const id=mesh+'@'+near+'@'+key(x,z,span);
    if(!bins.has(id))bins.set(id,{mesh,near,rows:[]});
    // Ground details lie flush or bend underfoot. Rigid equipment and
    // vehicles use their actual collision hulls.
    bins.get(id).rows.push(x,y,z,a,w,h,d,mat|(solid?0:4096)|(mesh==='box'?0:16),...color,seed??rnd());
  };
  const mapped=['town','suburb','city','towers','future'].includes(name);
  const S=mapped?surfaces(world,name):null;
  const drains=name==='city'?[]:null;
  if(S){
    meadow();
    gullies(S,put,rnd,drains);
  }
  lots.forEach((f,i)=>forecourt(f,i,name,S,put,rnd,lots));
  if(name==='suburb')serviceVan(world,lots[3],S,put);
  fieldStations(world,name,lots,S,bins,put,terrain);
  relays(world,name,lots,put);
  if(name==='town')stairMarket(world,S,put,dice(312161));
  if(S||name==='wall')verges(world,name,lots,S||surfaces(world,name),put,rnd);
  else habitat(world,name,null,null,put,bins);
  if(drains)kerbDetails(world,S,put,drains);
  let floats=world.data.length;
  for(const {mesh,near,rows} of bins.values()){
    // Conservative bounds for the editor. The engine tightens these when
    // instancing, before it runs the camera and shadow visibility tests.
    const x=rows[0],y=rows[1],z=rows[2];
    let radius=0;
    for(let j=0;j<rows.length;j+=12){
      const edge=max(rows[j+4],rows[j+5],rows[j+6]);
      radius=max(radius,Math.hypot(x-rows[j],y-rows[j+1],z-rows[j+2])+edge);
    }
    world.draws.push({mesh,first:floats/12,count:rows.length/12,x,y,z,r:radius,near});
    floats+=rows.length;
  }
  const data=new Float32Array(floats);
  data.set(world.data);
  let start=world.data.length;
  for(const {rows} of bins.values()){data.set(rows,start);start+=rows.length;}
  world.data=data; world.copies=data.length/12;
}
