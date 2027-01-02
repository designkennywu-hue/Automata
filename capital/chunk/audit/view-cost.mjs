// Replay each named camera at a 1920 x 1080 projection. Static main pass
// only. Shadows, crowds, moving batches and the post chain require WebGPU.
// node chunk/audit/view-cost.mjs city [seed] > cost.json
import {pathToFileURL} from 'node:url';
import {parkRanges} from '../../src/chunk/monument-visibility.js';
import {cameras} from './audit-cameras.mjs';
import {load} from './load.mjs';
import {drawRanges,markRanges,cameraTest,visibleRoomSpan} from '../../src/draw-ranges.js';
import {crownRanges,submitCrown} from '../../src/chunk/foliage-lod.js';
import {submitLawn} from '../../src/chunk/foliage-lawn.js';
import {covers} from '../../src/chunk/foliage-models.js';

function project(s){
  const a=s.yaw*Math.PI/180,b=s.pitch*Math.PI/180;
  const c=Math.cos(a),h=Math.sin(a),v=Math.cos(b),u=Math.sin(b);
  const f=[-h*v,-u,-c*v],r=[c,0,-h],up=[-h*u,v,-c*u];
  const ty=Math.tan(s.fov*Math.PI/360),tx=ty*16/9,eye=f.map((q,i)=>[s.x,s.y,s.z][i]-q*s.dist),vp=[];
  for(let i=0;i<3;i++)vp.push(r[i]/tx,up[i]/ty,0,f[i]);
  for(let i=0;i<4;i++)vp.push(-eye[0]*vp[i]-eye[1]*vp[4+i]-eye[2]*vp[8+i]);
  return {eye,visible:cameraTest(vp,Math.hypot(1,1/tx),Math.hypot(1,1/ty)),reach:Math.max(.6,.36/ty),pixels:540/ty};
}
export function profile({world:w,MESH:M,VERT,INDEX,canopyMesh},biome,options={}){
  const draws=drawRanges(w,M,VERT,INDEX,true);
  crownRanges(draws,w.data,M);
  const park=options.parkStudy?parkRanges(draws,w.data,M,options.parkOptions):null;
  const simple={leaf:420,cyl:300,car:320,...w.simple};
  const rows=[];
  for (const [view,s] of Object.entries(cameras(w,biome))){
    const {eye,visible,reach,pixels}=project(s);
    park?.frame(...eye,pixels);
    markRanges(draws,...eye,reach);
    let triangles=0,calls=0,prev,next,start,count=0,label;
    const costs=new Map();
    function record(name,m,n){
      const t=Math.round(m.count*n/3);
      calls++;triangles+=t;
      costs.set(name,(costs.get(name)||0)+t);
    }
    function flush(){if(count)record(label,prev,count);count=0;}
    const queue={push(m,n){record(label,m,n)}};
    for (const d of draws){
      if(!d.count||d.mover||d.mesh.startsWith('drone')||d.live!==undefined||d.r&&!visible(d))continue;
      if(d.park){
        const merge=(m,n,i)=>{
          if(prev!==m||next!==i){flush();prev=m;label=d.mesh}
          if(!count)start=i;
          next=i+n;count+=n;
          options.parkDraw?.(d.mesh,view,i,n,m);
        };
        const threshold=(d.profileDistance??simple[d.mesh]??1e9)*reach;
        const coarse=d.r&&d.near&&d.near<=4200&&(d.nearest2??d.eye2)>(threshold+(d.nearest2===undefined?d.r:0))**2;
        park.submit(d,visible,merge,coarse);
        continue;
      }
      if(d.crown||d.mesh==='turfBlades'){
        const save=label;label=d.mesh;
        if(d.crown)submitCrown(d,...eye,pixels,false,queue);
        else submitLawn(d,w.data,M,...eye,reach,visible,queue);
        label=save;continue;
      }
      const near=d.nearest2===undefined||d.nearest2<=(d.mesh==='car'?2916:11236);
      const key=near||d.near<=64&&covers.includes(d.mesh)?canopyMesh(d,...eye,false,reach):d.mesh;
      if(key===null)continue;
      const threshold=(d.profileDistance??simple[d.mesh]??1e9)*reach;
      const far=d.near&&d.near<=(d.mesh==='cyl'?2000:4200)&&
        (d.nearest2??d.eye2)>(threshold+(d.nearest2===undefined?d.r:0))**2;
      const m=(d.r&&far&&M[d.mesh+'~'])||M[key]||M[d.mesh];
      if(options.parkDraw&&/^monpark(?:slim)?(?:wood|leaf)\d$/.test(d.mesh))
        options.parkDraw(d.mesh,view,d.first,d.count,m);
      if(prev!==m||next!==d.first){flush();prev=m;label=d.mesh;}
      next=d.first+d.count;
      if(d.room&&!visibleRoomSpan(d.room,visible))continue;
      if(!count)start=d.room?.first??d.first;
      count=(d.room?.end??next)-start;
    }
    flush();
    options.breakdown?.({view,triangles,calls,costs});
    rows.push({view,triangles,calls,top:[...costs].sort((a,b)=>b[1]-a[1]).slice(0,3)});
  }
  const peak=k=>rows.reduce((a,b)=>a[k]>=b[k]?a:b);
  // Exact byte lengths of the five uploads in engine.js. Excludes render
  // targets, textures and driver overhead. Not a measurement of residency.
  const bytes=(VERT.length+INDEX.length)*4+[w.data,w.lights,w.pillars].reduce((n,x)=>n+Math.max(32,x.byteLength),0);
  if(!Number.isFinite(bytes)||!rows.length||!rows.every(r=>r.triangles>0&&r.calls>0))throw Error('Invalid profile '+biome);
  return {biome,views:rows.length,bufferBytes:bytes,maxTriangles:peak('triangles'),maxCalls:peak('calls'),
    topViews:rows.sort((a,b)=>b.triangles-a.triangles).slice(0,6)};
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const [biome='city',seed]=process.argv.slice(2);
  console.log(JSON.stringify(profile(await load(biome,seed==null?undefined:+seed),biome),null,2));
}
