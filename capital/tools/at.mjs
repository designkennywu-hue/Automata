// node tools/at.mjs x z y [radius] [--built] — nearest route, layer, parcel, and optional static instances
import {layerAt} from '../src/layers.js';
import {streetLevel,caveMains,caveLinks,caveGround} from '../src/cave-roads.js';
import {PLAN} from '../src/city.js';
import {planDeep} from '../src/canalcity.js';
import {buildSquare} from '../src/square.js';
import map from '../src/world-map.json' with {type:'json'};
const [x,z,y,r=1]=process.argv.slice(2).filter(v=>v!=='--built').map(Number);
if(![x,y,z,r].every(Number.isFinite))throw Error('Use x z y [radius]');
const D=planDeep(PLAN.canal,PLAN.floor),layer=layerAt(x,y,z), roads=[];
function check(id,owner,p,half,level){
  let best;
  for(let i=1;i<p.length;i++){
    const [u,v]=p[i-1],dx=p[i][0]-u,dz=p[i][1]-v;
    const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
    const d=Math.hypot(x-u-t*dx,z-v-t*dz);
    if(d>half+r+15||best&&best.d<d) continue;
    best={id,owner,d,half,y:Array.isArray(level)?level[i-1]+(level[i]-level[i-1])*t:level};
  }
  if(best)roads.push(best);
}
if(layer.id==='cave'||z>2900&&z<3220){
  for(const l of [...caveMains,...caveLinks])check(l.id,'under',l.p,l.half,streetLevel(x,z)+.23);
  map.under.streets.forEach(([w,k,p],i)=>check('street.'+i,'under',Array.from({length:p.length/2},(_,i)=>p.slice(i*2,i*2+2)),w/2,caveGround(x,z)+.2));
}
for(const l of D.H.lines)check(l.route||l.name,'canal',l.xz,l.half,l.y);
for(const [i,l] of [...D.roads,...D.streets].entries())check(l.id??i,'canal',l.p,l.half??l.w/2,D.level+.03);
const block=D.blockAt(x,z);
const round=(k,v)=>typeof v==='number'?Math.round(v*100)/100:v;
console.log(JSON.stringify({x,y,z,layer,block:block?.id,roads:roads.sort((a,b)=>a.d-b.d).slice(0,5)},round));
if(process.argv.includes('--built')){
  const world=buildSquare(), a=world.data, hits=[];
  for(const d of world.draws) if(!d.mover)for(let i=d.first;i<d.first+d.count;i++){
    const o=i*12,dx=x-a[o],dz=z-a[o+2];
    if(y-a[o+1]<-r||y-a[o+1]>a[o+5]+r||Math.abs(dx)>a[o+4]+a[o+6]+r)continue;
    const c=Math.cos(a[o+3]),s=Math.sin(a[o+3]);
    const lateral=Math.abs(dx*c-dz*s)-a[o+4]/2,depth=Math.abs(dx*s+dz*c)-a[o+6]/2;
    const gap=Math.hypot(Math.max(0,lateral),Math.max(0,depth),Math.max(0,a[o+1]-y,y-a[o+1]-a[o+5]));
    if(gap<=r)hits.push({lot:d.lots?.[i-d.first]?D.parcel(d.lots[i-d.first]-1).id:undefined,mesh:d.mesh,gap,box:Array.from(a.subarray(o,o+7))});
  }
  console.log(hits.length,'nearby');for(const h of hits.sort((a,b)=>a.gap-b.gap).slice(0,20))console.log(JSON.stringify(h,round));

  const {MESH,VERT,INDEX}=await import('../src/meshes.js');
  const faces=[];
  for(const d of world.draws){
    if(d.count!==1 || d.mover || a[d.first*12]!==0 || a[d.first*12+2]!==0 || a[d.first*12+4]!==1)continue;
    const m=MESH[d.mesh],offset=a[d.first*12+1];
    for(let i=m.first;i<m.first+m.count;i+=3){
      const j=6*INDEX[i],k=6*INDEX[i+1],l=6*INDEX[i+2];
      const dx=x-VERT[j],dz=z-VERT[j+2],bx=VERT[k]-VERT[j],bz=VERT[k+2]-VERT[j+2],cx=VERT[l]-VERT[j],cz=VERT[l+2]-VERT[j+2];
      const det=bx*cz-bz*cx;
      if(Math.abs(det)<.02)continue;
      const u=(dx*cz-dz*cx)/det,v=(dz*bx-dx*bz)/det;
      if(u<0||v<0||u+v>1)continue;
      const top=offset+VERT[j+1]*(1-u-v)+VERT[k+1]*u+VERT[l+1]*v;
      if(Math.abs(top-y)<=r+.31)faces.push({mesh:d.mesh,top});
    }
  }
  console.log('faces', JSON.stringify(faces.slice(0,20),round));
}
