// Twelve azimuths around the reported lawn. Each height uses the same
// 64 degree field and 1440-line viewport. Triangle submissions only.
import {load} from './load.mjs';
import {drawRanges,cameraTest,markRanges} from '../../src/draw-ranges.js';
import {crownRanges,submitCrown,shrub} from '../../src/chunk/foliage-lod.js';
const {world:w,MESH,VERT,INDEX}=await load(process.argv[2]||'city');
const draws=drawRanges({data:w.data,draws:w.draws.filter(d=>['leaf','pine'].includes(d.mesh)||shrub.test(d.mesh))},MESH,VERT,INDEX,true);
crownRanges(draws,w.data,MESH);
function view(D,j,index){
  const yaw=index*2.399963,pitch=.19;
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
  const f=[-sa*cb,-sb,-ca*cb],r=[ca,0,-sa],u=[-sa*sb,cb,-ca*sb];
  const ty=Math.tan(32*Math.PI/180),tx=ty*16/9,vp=[];
  const eye=[D[j]+4*sa,D[j+1]+1.22,D[j+2]+4*ca];
  for(let i=0;i<3;i++)vp.push(r[i]/tx,u[i]/ty,0,f[i]);
  for(let i=0;i<4;i++)vp.push(-eye[0]*vp[i]-eye[1]*vp[4+i]-eye[2]*vp[8+i]);
  const visible=cameraTest(vp,Math.hypot(1,1/tx),Math.hypot(1,1/ty));
  return {eye,visible,reach:Math.max(.6,.36/ty)};
}

for(let y of [14,44,184,520]){
  let near=0,mid=0,far=0,total=0,calls=0,full=0,visibleRanges=0;
  const q={push(m,n,i){if(m.count===18)far+=n;else if(m.count<1500)mid+=n;else near+=n;total+=m.count*n/3;calls++;}};
  for(let i=0;i<12;i++){
    const {eye,visible,reach}=view([-512,y,6841],0,i);
    markRanges(draws,...eye,reach);
    for(const d of draws)if(d.crown&&visible(d)){
      full+=d.crown.levels[0].count*d.count/3;visibleRanges++;
      submitCrown(d,...eye,720/Math.tan(Math.PI*32/180),false,q);
    }
  }
  console.log({y,near,mid,far,tris:Math.round(total/12),ref:Math.round(full/12),avgDraws:Math.round(calls/12),visibleRanges:Math.round(visibleRanges/12)});
}
