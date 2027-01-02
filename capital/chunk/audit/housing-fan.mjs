// Seed 8 City. Compare the direct 1677 cut with a parallel path on the lawn.
// Nominal occupied surfaces. No load, traffic, ramp or vegetation removal assumed.
import {Box3,Vector3,Triangle} from 'three';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {truth} from './truth.mjs';
const {p}=JSON.parse(readFileSync(new URL('../../research/campus-register.json',import.meta.url))).footprints.find(r=>r.id===1677);
const [X,Z]=p[0].map((q,i)=>(q+p[2][i])/2);
const A=Math.atan2(p[0][1]-p[1][1],p[1][0]-p[0][0]),c=Math.cos(A),s=Math.sin(A);
const at=(u,v)=>[X+c*u+s*v,Z+c*v-s*u];
const vec=(...q)=>new Vector3(...q);
const make=(u,y=10.23,h=3.6)=>new Box3(vec(u-3,y,-6.5),vec(u+3,y+h,6.5));
const direct=make(0),bypass=make(-10);
const test=new Triangle(vec(-8,11,-8),vec(-8,11,8),vec(-14,11,0));
assert(!direct.intersectsTriangle(test)&&bypass.intersectsTriangle(test));
const L=await load('city',8),{world:w,MESH,skin,INDEX,VERT}=L,D=w.data;
const shapes=new Map();
const areas=[{name:'direct',u:0,box:direct},{name:'bypass',u:-10,box:bypass}].map(r=>({...r,hits:[],turf:[],floor:[]}));
const bodies=[];
for(const draw of w.draws){
  const m=MESH[draw.mesh];
  if(!m?.count||draw.mover||draw.mesh.startsWith('drone'))continue;
  let shape;
  for(let i=draw.first;i<draw.first+draw.count;i++){
    const j=i*12,f=D[j+7],turf=draw.mesh==='turfBlades';
    if(!turf&&([6,7,8,10,15].includes(f&15)||f&32||f&4096))continue;
    if(!shape){
      if(!shapes.has(m))shapes.set(m,skin.shell(VERT,INDEX,m.first,m.count));
      shape=shapes.get(m);
    }
    const x=D[j]-X,z=D[j+2]-Z,u=x*c-z*s,v=x*s+z*c,y=D[j+1];
    const a=skin.stand(shape,u,y,v,D[j+3]-A,D[j+4],D[j+5],D[j+6]);
    if(a.x1< -13||a.x0>3||a.z0>6.5||a.z1< -6.5||a.y1<10.23)continue;
    const item={i,mesh:draw.mesh,u,v,y,w:a.w,h:a.h,d:a.d};
    if(draw.mesh==='cyl'&&a.w>9&&Math.hypot(u,v)<.01||draw.mesh==='box'&&Math.abs(u-4.446)<.01&&Math.abs(v)<.01)bodies.push(item);
    const point=k=>{
      const o=INDEX[k]*6,X=VERT[o]*a.w,Z=VERT[o+2]*a.d;
      return vec(u+a.co*X+a.si*Z,y+a.h*VERT[o+1],v+a.co*Z-a.si*X);
    };
    for(const r of areas){
      if(a.x1<r.u-3||a.x0>r.u+3||a.y0>r.box.max.y)continue;
      if(turf){r.turf.push(i);continue;}
      let hits=0;
      for(let k=m.first;k<m.first+m.count;k+=3){
        const tri=new Triangle(point(k),point(k+1),point(k+2));
        if(tri.getArea()>1e-10&&r.box.intersectsTriangle(tri))hits++;
      }
      if(hits)r.hits.push({...item,hits});
    }
  }
}
const geo=truth(L);
for(const r of areas){
  let gaps=0,low=Infinity,high=-Infinity;
  const names=new Set();
  for(let i=0;i<=60;i++)for(let j=0;j<=130;j++){
    const [x,z]=at(r.u-3+i*.1,-6.5+j*.1);
    const p=geo.ray([x,10.9,z],[0,-1,0],1.15);
    if(!p){gaps++;continue;}
    names.add(p.b.name);low=Math.min(low,p.p[1]);high=Math.max(high,p.p[1]);
  }
  r.floor={samples:61*131,low,high,gaps,names:[...names]};
  r.ends=[at(r.u,-6.5),at(r.u,6.5)];
}
assert.equal(bodies.filter(t=>t.mesh==='cyl').length,8);
assert(areas[0].hits.some(r=>r.mesh==='cyl'&&r.h>23));
assert(areas[0].hits.some(r=>r.mesh==='box'&&r.h>28));
console.log(JSON.stringify({seed:8,plot:1677,X,Z,A,bodies,areas},(_,x)=>typeof x==='number'?+x.toFixed(6):x,2));
