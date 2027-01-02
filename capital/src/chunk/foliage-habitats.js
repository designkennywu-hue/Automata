import {placementOrder} from './tile-order.js';
import {VERT,INDEX,MESH} from '../meshes.js';
import {covers} from './foliage-models.js';
import {BREEZE,GROUND,SHORT} from './foliage-pass.js';
import {turfWeight} from './planting-weight.js';
const {abs,floor,sin,cos,hypot}=Math;
const random=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
const live=/^(leaf|pine|bankGrass|turfBlades|bankFern|wildOats|strapLeaf|parkBush|[fg]bush|shrub[0-9]|oak[0-9]|palmcrown[0-9]|ring(bush|greens|bloom|fern|vine|(?:cherry|lime)[01]leaf)|cv(bush[012]|treeleaf[01]|palmleaf)|lfplant(palmleaf|agaveleaf|agaveolive|oliveolive|planterleaf)|monpark((slim)?leaf[0-3]|tuft|shrub[01])|gd(fern|reed|roundleaf)[0-3])$/;
export function markLiving(world){
  const D=world.data;
  for(const d of world.draws){
    if(!live.test(d.mesh)||d.mover)continue;
    // Authored planting (including island ferns) shares the same soft
    // collision flag as ground cover placed by the street scatter pass.
    const flags=BREEZE|(covers.includes(d.mesh)?GROUND|4096:0)|(d.mesh==='turfBlades'?SHORT:0);
    for(let j=d.first*12;j<(d.first+d.count)*12;j+=12){
      if((D[j+7]&15)!==15||(D[j+7]&8192))continue;
      D[j+7]|=flags;
    }
  }
}
const styles={
  city:['wildOats',.17,[.12,.17,.042],.13],
  town:['wildOats',.31,[.19,.154,.054],.33],
  suburb:['wildOats',.26,[.122,.174,.053],.45],
  towers:['bankFern',.29,[.054,.13,.049],.23],
  future:['bankFern',.49,[.058,.15,.042],.47],
  wall:['wildOats',.19,[.124,.108,.059],.19],
  oldtown:['wildOats',.29,[.183,.163,.062],.22],
  coast:['wildOats',.38,[.257,.195,.071],.51],
  under:['bankFern',.51,[.039,.142,.109],.33],
  monument:['bankFern',.38,[.043,.103,.041],.67],
  square:['bankFern',.31,[.086,.151,.059],1]
};
export function habitat(world,name,S,allowed,put,bins){
  if(!styles[name])return;
  const [mesh,height,color,chance]=styles[name];
  const D=world.data,occupied=new Set();
  let count=0;
  const limit=name==='oldtown'?7600:5400;
  // Keep a reproducible reservoir across the entire district. Stopping
  // at the first full cell budget leaves the far side completely bare.
  const picks=[],choose=random(253463);
  function emit(){
    // A narrow cliff can have hundreds of plants within one street cell.
    const span=name==='coast'?12:52;
    for(const [x,y,z,a,w,h,c,k] of picks)put(mesh,x,y,z,a,w,h,w,c,15,41,false,k,span);
    return picks.length;
  }
  // Integer world cells keep the distribution stable across submissions.
  function plant(x,y,z,w,salt=0,guaranteed=false){
    const ax=floor(x*2),az=floor(z*2);
    const roll=random(Math.imul(ax,78593)^Math.imul(az,598297)^salt);
    const key=ax*131072+az;
    const wet=turfWeight(x,z);
    if(occupied.has(key)||(!guaranteed&&roll()>chance*(.32+wet*1.27)))return;
    occupied.add(key);count++;
    const h=height*(.67+.38*roll()+wet*.51);
    const brightness=.7+.48*roll();
    const index=count<=limit?count-1:floor(choose()*count);
    if(index<limit)picks[index]=[x,y-.008,z,roll()*6.283,w,h,
      color.map((c,i)=>c*brightness*(i===0?1.3-.53*wet:1)),roll()];
  }
  // A second layer along planted edges on surveyed streets. The lawn
  // sampler already resolves interpolated heights, decks, roads and water.
  if(S){
    const turf=new Set(['grass','verge','lawn','turf']);
    const clear=(x,z,w)=>{
      const p=S.at(x,z),r=w*.5+.025;
      if(!turf.has(p?.type)||!allowed(x,z,r))return;
      for(const [dx,dz] of [[-1,-1],[1,1],[1,-1],[-1,1],[1,0],[-1,0],[0,1],[0,-1]]){
        const q=S.at(x+r*dx,z+r*dz);
        if(!turf.has(q?.type)||abs(q.y-p.y)>height*.075)return;
      }
      return p;
    };
    for(const d of world.draws)if(d.mesh==='leaf'||d.mesh==='pine'){
      for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
        const x=D[i],z=D[i+2],root=S.at(x,z);
        if(!turf.has(root?.type)||abs(root.y-D[i+1])>.4)continue;
        const roll=random(floor(x*17371)^floor(z*79193));
        const a=roll()*6.28;
        for(let j=0;j<4;j++){
          const t=a+j*.56,r=.37+.5*roll()+D[i+4]*.042;
          const X=x+r*sin(t),Z=z+r*cos(t),w=.34+.42*roll();
          const p=clear(X,Z,w);
          if(p)plant(X,p.y,Z,w);
        }
      }
    }
    // Fill exposed lawns between trees beyond the existing City swaths.
    if(name!=='city')for(const cell of S.lawns){
      const ax=Math.round(cell/65536),az=cell-ax*65536,roll=random(cell^98173);
      const attempts=Math.min(6,1+Math.floor(18000/S.lawns.size));
      for(let k=0;k<attempts;k++){
        const x=(ax+roll())*8,z=(az+roll())*8,w=.56+.37*roll();
        const p=clear(x,z,w);
        if(p)plant(x,p.y,z,w);
      }
    }
    return emit();
  }
  // The ministry court trees are produced during the street pass itself.
  if(name==='square')for(const {mesh,rows} of bins.values()){
    if(mesh!=='leaf')continue;
    for(let i=0;i<rows.length;i+=12)for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      plant(rows[i]+.44*cos(a),rows[i+1],rows[i+2]+.44*sin(a),.46,0,true);
    }
  }
  for(const d of placementOrder(world.draws)){
    // Use the actual cave and cliff triangles. The floor height field
    // does not include the marching-surface folds or overhangs.
    const cave=name==='under'&&d.mesh.startsWith('urock_');
    const cliff=name==='coast'&&/^cove(walls|hang|front|buttress)$/.test(d.mesh);
    if(cave||cliff){
      const m=MESH[d.mesh];
      if(cave&&d.r&&(Math.abs(d.x)>d.r+240||Math.abs(d.z-6810)>d.r+235))continue;
      for(let i=m.first;i<m.first+m.count;i+=3){
        const a=INDEX[i]*6,b=INDEX[i+1]*6,c=INDEX[i+2]*6;
        const y=(VERT[a+1]+VERT[b+1]+VERT[c+1])/3;
        if(cave?(y<10.21||y>13.2):(y<15||y>66))continue;
        const x=(VERT[a]+VERT[b]+VERT[c])/3,z=(VERT[a+2]+VERT[b+2]+VERT[c+2])/3;
        if(cave&&(z<6600||z>7040||abs(x)>234))continue;
        const u=VERT[b]-VERT[a],v=VERT[b+1]-VERT[a+1],w=VERT[b+2]-VERT[a+2];
        const s=VERT[c]-VERT[a],t=VERT[c+1]-VERT[a+1],r=VERT[c+2]-VERT[a+2];
        const ny=w*s-u*r;
        if(ny<=.07||ny<.946*hypot(v*r-w*t,ny,u*t-v*s))continue;
        plant(x,y,z,cave?.66:.54);
      }
    }
    // The vineyard, promenade and ministry beds own their ground levels.
    const vine=name==='oldtown'&&d.mesh==='ringvine';
    const sedge=name==='monument'&&/^(monparktuft|gdreed[01])$/.test(d.mesh);
    if(!vine&&!sedge)continue;
    for(let j=d.first*12;j<(d.first+d.count)*12;j+=12){
      const x=D[j],y=D[j+1],z=D[j+2];
      if(vine)plant(x,y+.05,z,.57);
      if(sedge)plant(x,y,z,.79);
    }
  }
  return emit();
}
