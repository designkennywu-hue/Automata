import {stageSource} from './stage-source.mjs';
// K-02, no generator changes. Read exactly the private page source that
// supplied the submitted seed 8, never the published biome library.
import './passage-dom.mjs';
import {json,save,digest,src} from './idle-city-base.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const name=process.argv[2],city=name==='city';
assert(['wall','city'].includes(name));
 const spec=stageSource(name);
assert.equal(spec.hash,digest(spec.pages+'/city.html'));
const dir='/tmp/astra-b42/'+name,folder=src+'/chunk/shots/'+name+'/B42';
mkdirSync(dir,{recursive:true});mkdirSync(folder,{recursive:true});
process.env.ROOT=spec.root;
const {load}=await import('./load.mjs');
const L=await load(name,8),{world:w,VERT:V,INDEX:I,MESH:M,W}=L;
const D=w.data,meta={name,hash:spec.hash,seed:8,instances:w.copies,ranges:w.draws.length,
 lights:w.lights.length/12,records:Object.keys(w),places:w.places,shots:w.shotsExtra};
const tally={};
for(const d of w.draws)tally[d.mesh]=(tally[d.mesh]||0)+d.count;
meta.tally=tally;
save(dir+'/catalog.json',meta);
console.log(name,meta.hash,meta.instances,Object.keys(tally).length);
console.log('metadata',meta.records.join(' '));
console.log('cameras',Object.keys(meta.shots||{}).slice(0,52).join(' '));
if(city){
 const {T}=w;
 const roads=[...T.E.values()].map(({a,b,kind})=>({p:[a,b].map(i=>[T.V[i].x,T.V[i].z]),kind}));
 const cells=T.P.map(c=>({p:c.p,lot:c.lot,use:c.use}));
 save(dir+'/network.json',{cells,roads});
}
const poses=city?[
 ['whole',0,1830,7100,0,81,70],['south',12,165,7894,0,8,66],['west',-964,136,6612,-96,7,64],
 ['campus',-617,12.22,6065,-87,-5,66],['east',524.9,12.22,6680,-178,-5,69],['southRoad',14.9,12.22,7640,0,-5,68],
 ['alley',-522.9,11.8,5913.6,178,-3,64],['westHome',-529.1,11.8,6583,182,-6,65],['eastEdge',344,11.8,7540,-92,-5,70]
]:[
 ['whole',0,4820,6770,0,79,71],['harbour',-145,346,8170,6,7,69],['valley',-1260,700,4210,-145,17,70],
 ['dome',-395,12.22,7059,21,-15,69],['front',876,12.22,7222,88,-6,69],['back',128,12.25,4805,180,-8,68],
 ['portal',-301,11.98,7110,-90,-5,69],['westRim',-410,11.75,4836,166,-11,70],['eastRim',412,11.85,4704,169,-10,65]
];
const candidates=[];
for(const [k,x,y,z,yaw,pitch,fov] of poses){
 const h=W.floor(x,z,y,.04);
 const blocked=W.solid(x,z,y-.18,y+.18);
 const shots=[];
 for(const off of [-10,-5,0,5,10]){
  const X=x+Math.cos(yaw*Math.PI/180)*off,Z=z-Math.sin(yaw*Math.PI/180)*off;
  const h=W.floor(X,Z,y+.9,.04);
  shots.push([off,+h.toFixed(2),+W.solid(X,Z,y-.28,y+.28)]);
 }
 console.log(k,+h.toFixed(2),blocked,JSON.stringify(shots));
 candidates.push([k,x,y,z,yaw,pitch,fov]);
}
save(dir+'/poses.json',candidates);
if(!process.argv.includes('--map'))process.exit(0);
if(city){const {court}=await import('./stage-court.mjs');court(L,folder)}
// Orthographic height raster, from generated triangles in the collision
// draw list, rather than a proposed plan or cell envelope. No culling by
// viewing distance. Ignore movers, distant impostors and detail-only props.
const sheets=city?[
 ['map',-1080,5700,2160,2240,1],['court',-815,5740,756,700,.5],['edge',100,7260,540,560,.5]
]:[
 ['map',-2500,2840,5000,6000,2],['gate',-585,6800,1150,920,.5],['valley',-650,4700,1300,1040,.5]
];
const {min,max,ceil,floor,sin,cos}=Math;
const buffers=sheets.map(([slug,x,z,w,h,unit])=>{
 const nx=w/unit,ny=h/unit;
 return {slug,x,z,w,h,unit,nx,ny,top:new Float32Array(nx*ny).fill(-100),kind:new Uint8Array(nx*ny)};
});
const track=/^(waymain|waylane|approach|junction|lane|fastway|fastring|fastrail|fastramp|carriage|portal_carriage|portal_passage|walk|curb|deck|railway|whwalk|whdeck|wkwalk|wy_fastway|wy_deck|wy_street|wy_fastroad)$/;
const ground=/^(land|verge|grass|park(Bed|Track|Slate|Stone|Brick|Sand|Teal|Ivory))$/;
const leaves=/^(leaf|pine|parkBush|canopy|turf|wildOats|floret|strapLeaf)/;
let planes=0,instances=0;
function cover(B,x1,z1,y1,x2,z2,y2,x3,z3,y3,tag){
 const {nx,ny,unit,top,kind,x,z}=B;
 const dx=x2-x1,dz=z2-z1,ex=x3-x1,ez=z3-z1;
 const t=dx*ez-ex*dz;
 if(Math.abs(t)<.001)return;
 const x0=max(0,ceil((min(x1,x2,x3)-x)/unit-.5)),xE=min(nx-1,floor((max(x1,x2,x3)-x)/unit-.5));
 const y0=max(0,ceil((min(z1,z2,z3)-z)/unit-.5)),yE=min(ny-1,floor((max(z1,z2,z3)-z)/unit-.5));
 if(xE<x0||yE<y0)return;
 for(let j=y0;j<=yE;j++){
  const a=x+(x0+.5)*unit-x1,b=z+(j+.5)*unit-z1;
  let u=(a*ez-b*ex)/t,v=(b*dx-a*dz)/t;
  for(let i=x0,k=nx*j+x0;i<=xE;i++,k++,u+=unit*ez/t,v-=unit*dz/t){
   if(u< -1e-6||v< -1e-6||u+v>1.000001)continue;
   const h=y1+(y2-y1)*u+(y3-y1)*v;
   if(h>top[k]+.00001||h>top[k]-.00001&&tag===2){top[k]=h;kind[k]=tag}
  }
 }
}
for(const d of w.draws){
 const mesh=d.mesh,m=M[mesh];
 if(!m?.count||d.mover||/^(drone|walker|car$|coach$|glider|wlowfar|arms_soldier|in[A-Z]|ev[A-Z]|turfBlades|strapLeaf|floret|wildOats)/.test(mesh))continue;
 const vegetation=leaves.test(mesh),type=track.test(mesh)?2:ground.test(mesh)?1:vegetation?3:4;
 for(let i=d.first;i<d.first+d.count;i++){
  const j=i*12,fl=D[j+7],mat=fl&15;
  if(fl&(32|256|1024)||[6,7,8,10,11].includes(mat))continue;
  const x=D[j],y=D[j+1],z=D[j+2],a=D[j+3],c=cos(a),s=sin(a),b=D[j+4],h=D[j+5],l=D[j+6];
  if(b*l<.40&&h<1.8||mesh==='box'&&b*l<1.2)continue;
  const tag=mat===15?3:type;
  const all=b===1&&l===1&&h===1||mesh!=='box'&&!vegetation;
  const panes=all?buffers:buffers.filter(q=>x+b+l>=q.x&&x-b-l<=q.x+q.w&&z+b+l>=q.z&&z-b-l<=q.z+q.h);
  if(!panes.length)continue;
  instances++;
  for(let t=m.first;t<m.first+m.count;t+=3){
   const r=I[t]*6,r1=I[t+1]*6,r2=I[t+2]*6;
   const X=x+V[r]*b*c+V[r+2]*l*s,Y=y+V[r+1]*h,Z=z+V[r+2]*l*c-V[r]*b*s;
   const U=x+V[r1]*b*c+V[r1+2]*l*s,H=y+V[r1+1]*h,P=z+V[r1+2]*l*c-V[r1]*b*s;
   const A=x+V[r2]*b*c+V[r2+2]*l*s,R=y+V[r2+1]*h,C=z+V[r2+2]*l*c-V[r2]*b*s;
   if(Math.abs((U-X)*(C-Z)-(A-X)*(P-Z))<.001)continue;
   planes++;
   for(const q of panes)cover(q,X,Z,Y,U,P,H,A,C,R,tag);
  }
 }
}
const output=[];
for(const B of buffers){
 const {kind,top,...info}=B;
 writeFileSync(dir+'/'+B.slug+'.top',top);writeFileSync(dir+'/'+B.slug+'.id',kind);
 output.push(info);
}
save(dir+'/planes.json',{hash:spec.hash,planes,instances,output});
console.log(name,instances,'static records',planes,'projectable triangles');
