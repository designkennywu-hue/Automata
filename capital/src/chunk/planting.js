// Urban planting in metres, driven by the same surveyed surfaces as the
// pedestrian route. All new geometry is instanced and soft for collision.
import {lay,MESH} from '../meshes.js';
import {shade,metal,linen} from './room-kit.js';
import {lawnTiles} from './foliage-lawn.js';
import {turfWeight} from './planting-weight.js';
const {abs,sin,cos,PI}=Math;
const turn=2*PI, spiral=2.39996323, up=[0,1,0];
const random=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);

function gardenMeshes(){
  if(MESH.strapLeaf)return;
  // Independent seeds keep planter silhouettes stable across lawn edits.
  const rnd=random(2828129891);
  let F=[];
  const face=(a,b,c,d,n)=>F.push({P:[a,b,c,d],N:[n,n,n,n]});
  const finish=name=>{lay(name,F);F=[];};
  // Strap leaves bend at the midrib and curl at the tips.
  function shoot(x,z,a,h,r,w){
    const tx=sin(a),tz=cos(a);
    const point=(l,y,d)=>[x+tx*l+tz*d,y,z+tz*l-tx*d];
    const A=point(0,-.16,-w),B=point(0,-.16,w);
    const crest=h*(.61+.54*rnd());
    const C=point(r*.47,crest,w*1.22),D=point(r*.47,crest,-w*1.22);
    const tip=point(r,h,0);
    for(const q of [-1,1]){
      const n=[q*tx*.98,.27,q*tz*.98],end=[q*tx*.82,.57,q*tz*.82];
      face(...(q===1?[A,B,C,D]:[B,A,D,C]),n);
      F.push({P:q===1?[D,C,tip,tip]:[C,D,tip,tip],N:[n,n,end,end]});
    }
  }
  for(let i=0;i<21;i++){
    const a=spiral*i,r=.073+.39*rnd(),root=.04+.102*rnd();
    shoot(root*sin(a),root*cos(a),a,.18+.85*rnd()*(1-r),r,.022+.034*rnd());
  }
  finish('strapLeaf');
  // Low sprays of clustered blossoms around a slightly taller central stem.
  for(let i=0;i<7;i++){
    const a=spiral*i,r=i?.16+.21*rnd():0;
    const x=sin(a)*r,z=cos(a)*r,h=1.-r*.86+.045*rnd();
    const n=[sin(a),0,cos(a)],u=cos(a)*.007,v=-sin(a)*.007;
    const left=[-u,-.05,-v],right=[u,-.05,v],p=[x+u,h-.076,z+v],q=[x-u,h-.076,z-v];
    face(left,right,p,q,n);
    face(q,p,right,left,n.map(k=>-k));
    for(let j=0;j<5;j++){
      const t=j*turn/5,s=sin(t),c=cos(t);
      const petal=(u,v,y)=>[x+s*u+c*v,h+y,z+c*u-s*v];
      const A=petal(0,0,-.08),B=petal(.059,-.04,-.027),C=petal(.106,0,0),D=petal(.059,.04,-.04);
      face(A,B,C,D,up);
      face(D,C,B,A,[s*.8,.6,c*.8]);
    }
  }
  finish('floret');
  // Short rooted contacts, with irregular edges rather than a disk decal.
  const rimPts=Array.from({length:17},(_,i)=>{
    const r=.37+rnd()*.13;
    return [r*sin(turn*i/17),-.017,r*cos(turn*i/17)];
  });
  const hub=[0,.049,0];
  rimPts.forEach((a,i)=>face(a,rimPts[(i+1)%rimPts.length],hub,hub,up));
  finish('rootBed');
  // Tapered edging and folded return, sized for a 1.88 x 1.24 m tree pit.
  const loop=(inset,y)=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>[u*(.94-inset),y,v*(.62-inset)]);
  const rim=[loop(0,-.03),loop(.047,.132),loop(.078,.132),loop(.078,.079)];
  for(let i=0;i<4;i++){
    const j=(i+1)%4,n=[[1,0,0],[0,0,-1],[-1,0,0],[0,0,1]][i];
    face(rim[0][i],rim[0][j],rim[1][j],rim[1][i],n);
    face(rim[1][i],rim[1][j],rim[2][j],rim[2][i],up);
    face(rim[2][i],rim[2][j],rim[3][j],rim[3][i],n.map(k=>-k));
  }
  finish('pitLip');
  face(...loop(.076,.09),up);
  finish('pitSoil');
}

// Tree axes follow the nearest straight kerb, even on a diagonal street.
// Return the nearest side from the street sampler, never the trunk's yaw.
function well(x,z,y,a,put,rnd){
  const c=cos(a),s=sin(a);
  const place=(mesh,u,v,b,angle,w,h,color,mat,near)=>
    put(mesh,x+c*u+s*v,y+b,z-s*u+c*v,a+angle,w,h,w,color,mat,near,false,rnd());
  place('pitLip',0,0,0,0,1,1,[.139,.151,.149],metal,92);
  place('pitSoil',0,0,0,0,1,1,[.060,.039,.023],0,92);
  // Lower sedges spill over selected corners below the upright foliage.
  for(const q of [-1,1]){
    const v=rnd()<.5?-.414:.414;
    place('strapLeaf',q*(.51+.175*rnd()),v,.088,turn*rnd(),.42,.135,[.112,.159,.042],15,55);
  }
  const flowers=rnd()<.48?[.69,.225,.163]:rnd()<.38?[.859,.60,.114]:[.56,.445,.58];
  for(let i=0;i<15;i++){
    const u=(i%5-2)*.32+(rnd()-.5)*.144,v=(Math.floor(i/5)-1)*.324+(rnd()-.5)*.107;
    if(u*u+v*v<.09)continue;
    const w=.49+.19*rnd(),h=.186+.241*rnd(),t=turn*rnd();
    const leaf=shade(i%4===0?[.184,.217,.034]:[.047,.126,.044],.78+.47*rnd());
    place('strapLeaf',u,v,.088,t,w,h,leaf,15,55);
    if(i%3===0)place('floret',u,v,.088,t,.284,h,flowers,linen,30);
  }
}

export function cityPlanting(world,S,allowed,put){
  gardenMeshes();
  const D=world.data;
  for(const d of world.draws){
    if(d.mesh!=='leaf'&&d.mesh!=='pine')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const x=D[i],z=D[i+2],y=D[i+1];
      if(D[i+5]<2.6)continue;
      const p=S.at(x,z);
      if(p?.type==='grass'&&abs(p.y-y)<.1){
        const rnd=random(Math.floor(x*45839)^Math.floor(z*8311));
        const width=Math.min(2.51,.60+.184*D[i+4]),r=.53*width;
        if(!allowed(x,z,r)||![[r,r],[-r,r],[-r,-r],[r,-r]].every(([u,v])=>S.at(x+u,z+v)?.type==='grass'))continue;
        put('rootBed',x,p.y,z,turn*rnd(),width,1,width,
          shade([.069,.049,.027],.81+.3*rnd()),0,46,false,rnd());
        const sweep=turn*rnd(),n=3+Math.floor(7*turfWeight(x,z));
        for(let j=0;j<n;j++){
          const t=sweep+j*.64+.29*rnd(),u=x+sin(t)*r*.69,v=z+cos(t)*r*.69;
          const w=.28+.31*rnd();
          put('strapLeaf',u,p.y+.008,v,turn*rnd(),w,.14+.31*rnd(),w,
            shade([.061,.122,.039],.73+.59*rnd()),15,55,false,rnd());
        }
        continue;
      }
      if(D[i+4]>6.6)continue;
      if(p?.type!=='walk'||abs(p.y-y)>.022||!allowed(x,z,1.2))continue;
      const a=S.curbAngle(x,z);
      if(a===null)continue;
      const c=cos(a),s=sin(a);
      if(![[-1,-.68],[1,-.68],[-1,.68],[1,.68]].every(([u,v])=>{
        const edge=S.at(x+c*u+s*v,z-s*u+c*v);
        return edge?.type==='walk'&&abs(edge.y-y)<.022;
      }))continue;
      well(x,z,p.y,a,put,random(Math.floor(x*78109)^Math.floor(z*73039)));
    }
  }

  lawnTiles(S,allowed,put);
}
