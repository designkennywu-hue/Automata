// Test installation only. Feed the surveyed study's own draw data and
// triangles into a temporary copy of the normal City page builder.
import {cpSync,copyFileSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync,symlinkSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

export function buildPage({repo,study,scene},folder){
  const dir=mkdtempSync(join(folder,'study-')),root=join(dir,'capital'),chunk=join(root,'src/chunk');
  mkdirSync(join(root,'chunk'),{recursive:true});
  cpSync(join(repo,'src'),join(root,'src'),{recursive:true});
  cpSync(join(repo,'../drone/src'),join(dir,'drone/src'),{recursive:true});
  for(const [from,to] of [[repo,root],[repo,dir],[join(repo,'../drone'),join(dir,'drone')]])
    symlinkSync(join(from,'node_modules'),join(to,'node_modules'),'dir');
  for(const f of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(repo,f),join(root,f));
  cpSync(join(repo,'chunk/library'),join(root,'chunk/library'),{recursive:true});
  const {world,VERT,INDEX,MESH}=scene, shapes={};
  // B5's contact fixtures do not require normals. Derive normals directly
  // from the same triangles for the lit page. Use their real culling bounds.
  for(const d of world.draws){
    if(!d.mesh.startsWith('edgestudy'))continue;
    const {first,count}=MESH[d.mesh],arr=shapes[d.mesh]=[];
    const low=[Infinity,Infinity,Infinity],high=low.map(x=>-x);
    for(let i=first;i<first+count;i+=3){
      const points=[0,1,2].map(j=>VERT.slice(6*INDEX[i+j],6*INDEX[i+j]+3));
      const [a,b,c]=points,u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j]);
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const len=Math.hypot(...n)||1;
      for(const p of points){
        for(let j=0;j<3;j++){low[j]=Math.min(low[j],p[j]);high[j]=Math.max(high[j],p[j]);}
        arr.push(...p,...n.map(x=>x/len));
      }
    }
    [d.x,d.y,d.z]=low.map((x,j)=>(x+high[j])/2);
    d.r=Math.hypot(...low.map((x,j)=>x-high[j]))/2;
  }
  const views={...study.shots,poster:study.shots.junction};
  writeFileSync(join(chunk,'edge-trial.json'),JSON.stringify({shapes,data:Array.from(world.data),draws:world.draws,views}));
  const file=join(chunk,'interiors.js'),src=readFileSync(file,'utf8'),marker='  return world;\n}';
  assert.equal(src.split(marker).length,2);
  const install=`import trial from './edge-trial.json';
import {VERT as trialV, INDEX as trialI, MESH as trialM} from '../meshes.js';
function showEdgeStudy(w){
  for(const [key,V] of Object.entries(trial.shapes)){
    trialM[key]={first:trialI.length,count:V.length/6};
    for(let j=0;j<V.length;j+=6){
      trialI.push(trialV.length/6);
      trialV.push(...V.slice(j,j+6));
    }
  }
  const data=new Float32Array(w.data.length+trial.data.length);
  data.set(w.data);data.set(trial.data,w.data.length);
  const drones=w.draws.filter(d=>d.mesh.startsWith('drone'));
  w.draws=trial.draws.map(q=>({...q,first:q.first+w.data.length/12})).concat(drones);
  w.data=data;w.copies=data.length/12;w.plan.barriers=[];
  w.plan.ground.at=()=>({y:9.99});w.foundationGround=()=>9.99;
  w.chunks=[];w.shafts=0;
  // Keep the original storage allocation but remove stale city lighting.
  w.lamps=undefined;
  w.lights.fill(0);w.pillars.fill(0);
  w.shots=trial.views;w.shotsExtra=trial.views;
}
`;
  writeFileSync(file,install+src.replace(marker,"  if(name==='city')showEdgeStudy(world);\n"+marker));
  const pages=join(folder,'pages');mkdirSync(pages,{recursive:true});
  execFileSync(process.execPath,[join(root,'chunk/build.mjs'),'city',pages],{cwd:root,stdio:'inherit'});
  console.log('Study',root);
}
