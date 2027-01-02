// T-041. Observe only the actual uncut source world. Nominal metre-space
// triangles include luminous fascia, turf and doors omitted by solid.mjs.
import {Box3,Triangle,Vector3} from 'three';
import {existsSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {data,write,json} from './campus-join-model.mjs';
import {dot,sub,cross,segment,distance} from './campus-west-mesh.mjs';
import {truth} from './truth.mjs';
const folder='/tmp/astra-b14/passages',plan=data('research/lease-passages.json');
if(!process.env.TIMINGS_FINISHED)for(const flag of ['ready','reviewing'])if(existsSync(new URL('../../../Plan/collab/B14.'+flag,import.meta.url)))throw Error('Hold while timing');
mkdirSync(folder,{recursive:true});process.env.ROOT='/tmp/astra-b14/home/capital';process.env.TMPDIR=folder;
const {load}=await import('./load.mjs');
const L=await load('city',8),{world:w,VERT,INDEX,MESH,skin,W}=L,D=w.data,geo=truth(L);
const {abs,min,max,sin,cos,hypot}=Math;
const unit=p=>p.map(v=>v/hypot(...p));
const vec=(...p)=>new Vector3(...p);
const shapes=new Map(),sites=plan.sites.map(q=>{
  const {origin:O}=q.frame,U=unit(q.frame.u),H=Math.sign(cross(U,q.frame.d));
  const A=-Math.atan2(U[1],U[0]),V=[-H*U[1],H*U[0]],local=(p)=>[dot(sub(p,O),U),dot(sub(p,O),V)];
  const world=(u,v)=>O.map((x,i)=>x+u*U[i]+v*V[i]);
  const bands=q.bypass?[q.bypass.band,...q.openings]:q.openings;
  const cuts=bands.map(([a,b],j)=>({band:[a,b],direct:!!(q.bypass&&j),hits:[],soft:[],panels:[],turf:[],
    transfer:[],box:new Box3(vec(a,q.bypass?10.23:10.262,0),vec(b,13.83,13)),
    top:new Box3(vec(a,13.83,0),vec(b,14.415,13))}));
  return {id:q.id,q,A,U,V,H,local,world,cuts,parts:[]};
});
for(const {mesh,first,count,mover} of w.draws){
  const m=MESH[mesh];if(!m?.count||mover||mesh.startsWith('drone'))continue;
  if(!shapes.has(m))shapes.set(m,skin.shell(VERT,INDEX,m.first,m.count));
  const shape=shapes.get(m);
  for(let i=first;i<first+count;i++){
    const j=i*12,flag=D[j+7],kind=flag&15,turf=mesh==='turfBlades';
    const x=D[j],z=D[j+2],y=D[j+1],a=D[j+3],W=D[j+4],h=D[j+5],d=D[j+6];
    const R=max(abs(shape.lo[0]),abs(shape.hi[0]))*W+max(abs(shape.lo[2]),abs(shape.hi[2]))*d;
    if(x+R< -627||x-R> -199||z+R<5824||z-R>5965||y+shape.hi[1]*h<10||y+shape.lo[1]*h>43)continue;
    for(const {q,A,H,local,cuts,parts} of sites){
      const [u,v]=local([x,z]);
      if(u+R< -2||u-R>q.length+2||v+R< -8||v-R>21)continue;
      const b=skin.stand(shape,u,y,v*H,a-A,W,h,d);
      const l=b.x0,r=b.x1,j0=H>0?b.z0:-b.z1,j1=H>0?b.z1:-b.z0;
      if(l>q.length+2||r< -2||j0>21||j1< -8)continue;
      const row={i,mesh,u,v,l,r,d:j0,D:j1,y:b.y0,h:b.y1,flag,source:Array.from(D.slice(j,j+12))};
      if(!turf&&R<160)parts.push(row);
      if(b.y1<10.23||b.y0>14.415||j0>13||j1<0)continue;
      const vertex=k=>{
        const o=INDEX[k]*6,X=VERT[o]*W,Z=VERT[o+2]*d;
        return vec(u+b.co*X+b.si*Z,y+VERT[o+1]*h,v+H*(b.co*Z-b.si*X));
      };
      for(const test of cuts){
        const [a,b]=test.band;
        if(l>b||r<a)continue;
        if(turf){test.turf.push(i);continue;}
        let low=false,upper=false;
        for(let k=m.first;k<m.first+m.count&&!(low&&upper);k+=3){
          const t=new Triangle(vertex(k),vertex(k+1),vertex(k+2));
          if(t.getArea()<1e-10)continue;
          if(test.box.intersectsTriangle(t))low=true;
          if(test.top.intersectsTriangle(t))upper=true;
        }
        const soft=[6,7,8,10,15].includes(kind)||flag&32||flag&4096;
        if(low)test[flag===71?'panels':soft?'soft':'hits'].push(i);
        if(upper)test.transfer.push(i);
        if((low||upper)&&R>=160)parts.push(row);
      }
    }
  }
}
for(const site of sites){
  const {q,parts,cuts,world}=site;
  const posts=parts.filter(t=>t.mesh==='box'&&abs(t.source[4]-.65)<.001&&abs(t.source[6]-.75)<.001&&abs(t.v-.4)<.003&&abs(t.source[5]-4.2)<.001&&t.u>=0&&t.u<=q.length);
  site.posts=posts.map(t=>[t.i,t.u]).sort((a,b)=>a[1]-b[1]);
  for(const cut of cuts){
    delete cut.box;delete cut.top;
    cut.posts=posts.filter(t=>cut.hits.includes(t.i)).map(t=>[t.i,t.u]);
    const [a,b]=cut.band;
    cut.floor=[-.4,.4,1.8,3.1,3.8,6.5,8.55,12.4,13.2,14,17.5].map(v=>{
      const [x,z]=world((a+b)/2,v),hit=geo.ray([x,10.8,z],[0,-1,0],1.25);
      return [v,W.floor(x,z,10.4,.05),hit?.p[1],hit?.b.name,W.solid(x,z,10.28,13.6)];
    });
    console.log('Band',q.id,cut.direct?'old':'new','columns',posts.length,cut.posts,'hard',cut.hits.length,
      'soft',cut.soft.length,'signs',cut.panels,'turf',cut.turf.length,'transfer',cut.transfer.length);
  }
  site.signs=(q.lease?.signs??[]).map(t=>{
    const found=parts.filter(s=>s.flag===71&&s.source[11]===t.slot&&hypot(s.u-t.u,s.v-t.d)<.002);
    assert.equal(found.length,1,'sign '+t.index);
    return {index:t.index,instance:found[0].i,u:found[0].u,v:found[0].v};
  });
  if(q.lease){
    const hit=w.retail.find(t=>t.id===q.lease.id);
    assert(hit&&hit.use===q.lease.use&&distance([hit.x,hit.z],q.lease.world)<.001);
    const {id,x,z,y,use}=hit;site.lease={id,x,z,y,use};
    site.doors=q.lease.doors.map(t=>{
      const probes=[];
      for(let i=0;i<=10;i++)for(let j=0;j<7;j++){
        const [x,z]=world(t.clear[0]+.005+i*(1.78-.01)/10,2.88+j*.11);
        if(W.solid(x,z,10.29,12.4))probes.push([i,j]);
      }
      return {u:t.u,blocked:probes.length,total:77};
    });
  }
  console.log(q.id,site.lease?.id,site.signs.map(t=>[t.index,t.instance]),site.doors);
}
const drawn=new Map();
for(const {mesh,first,count} of w.draws)for(let j=first;j<first+count;j++)drawn.set(j,mesh);
function contacts(x,z){
  const {from,list,C,X0,Z0,NX,kind,skin:shape}=W.raw;
  const key=Math.floor((z-Z0)/C)*NX+Math.floor((x-X0)/C),out=[];
  for(let i=from[key];i<from[key+1];i++){
    const ix=list[i];
    if(ix<0||kind[ix]!==8)continue;
    if(skin.within(shape(ix),x,z,.20,10.29,13.58))out.push([ix,drawn.get(ix),D[ix*12],D[ix*12+2]]);
  }
  return out;
}
const links=plan.links.map(({name,p})=>{
  const hits={},occupied=[];
  for(let i=0;i<p.length-1;i++){
    const f=segment(p[i],p[i+1]),N=Math.ceil(f.d/.2);
    for(let k=0;k<=N;k++)for(const d of [-2.9,-1.5,0,1.5,2.9]){
      const [x,z]=f.at(k*f.d/N,d);
      const floor=W.floor(x,z,10.375,.05);
      if(!W.solid(x,z,10.29,13.58))continue;
      const h=geo.ray([x,10.275,z],[0,1,0],3.305),m=h?.b.name??'enclosed';
      hits[m]=(hits[m]??0)+1;occupied.push({x,z,floor,m,offset:d,objects:contacts(x,z)});
    }
  }
  console.log(name,hits,[...new Set(occupied.flatMap(r=>r.objects.map(([i,m])=>m+' '+i)))],[...new Set(occupied.map(q=>q.offset))]);return {name,hits,occupied};
});
write(folder+'/survey.json',{source:process.env.ROOT,sites,links});
