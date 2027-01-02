// T-021. Local metres in the approved street frame. Keep stone outside the
// traffic envelope, and make the slot grate part of the paved apron.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const palette={
 basalt:['stone',[.123,.162,.162]], shale:['stone',[.185,.204,.189]],
 sand:['stone',[.342,.322,.262]], limestone:['stone',[.415,.387,.319]],
 brick:['stone',[.285,.155,.098]], shade:['soil',[.045,.031,.019]],
 edge:['paint',[.119,.157,.153]], slot:['paint',[.020,.033,.037]],
 sage:['leaf',[.067,.213,.085]], mint:['leaf',[.226,.405,.107]],
 deep:['leaf',[.031,.108,.052]]
};
const sub=(a,b)=>a.map((q,i)=>q-b[i]);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
function normal(p,q,r){
 const n=cross(sub(q,p),sub(r,p)),d=Math.hypot(...n);assert(d>1e-9);
 return n.map(q=>q/d);
}
function extent(points){return [0,1,2].map(i=>[Math.min(...points.map(p=>p[i])),Math.max(...points.map(p=>p[i]))])}
function overlap(a,b){return a.every(([l,r],i)=>Math.min(r,b[i][1])-Math.max(l,b[i][0])>1e-5)}
const bounds=b=>[[b.u0,b.u1],[b.y,b.h],[b.v0,b.v1]];
const transforms={W:[0,1],E:[0,-1],S:[1,0],N:[-1,0]};
export function ground(survey,seed=8,info={}){
 const records=[],solids=[],anchors=[],checks=[],rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const foot=(b,side)=>({W:b.u0,E:b.u1,S:b.v1,N:b.v0})[side];
 let plants=0;
 function station(key,side,u,v,bottom){
  const [a,b]=transforms[side],parts=new Map();
  const local=([x,y,z])=>[a*x-b*z,y,b*x+a*z];
  const absolute=p=>local(p).map((q,i)=>q+[u,bottom,v][i]);
  function face(tone,pts){
   if(!parts.has(tone)){
    const [kind,color]=palette[tone],rec={name:'cwGround'+key+tone,u,y:bottom,v,faces:[],color,kind};
    parts.set(tone,rec);records.push(rec);
   }
   const P=pts.map(local),n=normal(...P);
   parts.get(tone).faces.push({P,N:P.map(()=>n)});
  }
  // A 45° arris throws a narrow light line. No coincident face buried in
  // the supporting pavement or against the wall.
  function slab(tone,x0,x1,z0,z1,h,r=0,l=0,back=true){
   assert(x1>x0&&z1>z0&&h>l&&r*2<Math.min(x1-x0,z1-z0,h-l));
   const rect=(d,y)=>[[x0+d,y,z0+d],[x0+d,y,z1-d],[x1-d,y,z1-d],[x1-d,y,z0+d]];
   const skirt=(p,q)=>{for(let i=0;i<(back?4:3);i++)face(tone,[p[i],p[(i+1)%4],q[(i+1)%4],q[i]])};
   const low=rect(0,l),high=rect(0,h-r),top=rect(r,h);
   skirt(low,high);if(r)skirt(high,top);face(tone,top);
   solids.push({key,tone,e:extent([...low,...high].map(absolute))});
  }
  function row(dims,tones,pitch,h,d,front=0){
   const [x0,x1]=dims,n=Math.ceil((x1-x0)/pitch);
   const joint=[x0];for(let i=1;i<n;i++)joint.push(x0+(i+.26*(rng()-.5))*(x1-x0)/n);joint.push(x1);
   for(let i=1;i<=n;i++)slab(tones[Math.floor(rng()*tones.length)],joint[i-1]+.002,joint[i]-.002,front,front+d,h,.006,0,front!==0);
  }
  function bed(x0,x1,depth){
   const w=.075,base=.161;
   row([x0,x1],['shale','basalt','shale'],.715,.218,w,depth-w);
   for(const x of [x0,x1-w])slab('basalt',x,x+w,0,depth-w,.218,.007,0,false);
   slab('shade',x0+w,x1-w,0,depth-w,base,0,0,false);
   for(let x=x0+.235;x<x1-.19;x+=.17+.245*rng()){
    const z=.5*(depth-w)+.041*(rng()-.5),size=.22+rng()*.29;
    plants++;
    for(let i=0;i<9;i++){
     const theta=i*2.4+rng()*.34,c=Math.cos(theta),s=Math.sin(theta);
     const tone=i%4===1?'mint':i%3===0?'deep':'sage';
     const reach=.055+.094*rng(),rise=size*(.57+.43*rng());
     // Two folded halves of a blade start inside the soil. Keep a
     // separate underside so a view down from the bridge still reads.
     function ring(t){
      const d=t*(.46+.54*t)*reach,h=base+rise*(1.58*t-.58*t*t);
      const w=.002+.019*Math.sin(Math.PI*(.14+.85*t));
      return [-1,0,1].map(k=>[x+c*d-k*s*w,h+(k===0?w*.37:0),z+s*d+k*c*w]);
     }
     let p=ring(0);
     for(const t of [.38,.72,1]){
      const q=ring(t);
      for(let k=0;k<2;k++){
       const poly=[p[k],p[k+1],q[k+1],q[k]];
       face(tone,poly);face('deep',poly.map(([x,y,z])=>[x,y-.001,z]).reverse());
      }
      p=q;
     }
    }
   }
  }
  return {slab,row,bed};
 }
 // A short run must have an unbroken backing at its nominated wall plane.
 function wall(key,side,id,plane,start,end,level,height,depth,tones,bed){
  const alongV=side==='W'||side==='E';
  const ranges=survey.boxes.filter(b=>b.id===id&&Math.abs(foot(b,side)-plane)<1e-5&&b.y<=level&&b.h>=height+level-1e-5)
   .map(b=>alongV?[b.v0,b.v1]:[b.u0,b.u1]).sort((a,b)=>a[0]-b[0]);
  let through=start;
  for(const [l,r] of ranges)if(l<=through+1e-5)through=Math.max(r,through);
  assert(through>=end-1e-5,'No backing for '+key);
  const mid=(start+end)*.5,h=(end-start)*.5;
  const st=station(key,side,alongV?plane:mid,alongV?mid:plane,level);
  anchors.push({key,id,side,metres:end-start});
  if(bed)st.bed(-h,h,depth);else st.row([-h,h],tones,.71,height,depth);
 }
 const grey=['basalt','shale','shale'],pale=['sand','limestone','sand'];
 wall('Fold','W',1710,4,7.78,9.76,.008,.157,.063,grey);
 wall('Hall','W',1721,4,24.05,30.96,.008,.134,.063,pale);
 wall('Parcel','W',1686,4,56.84,59.76,.008,.173,.076,grey);
 wall('Tea','S',1698,64,4.55,7.93,.009,.218,.529,grey,true);
 wall('TeaToe','S',1698,64,8.01,12.75,.009,.184,.058,pale);
 wall('Cabinet','N',1797,79.6,-.33,1.782,.009,.129,.048,grey);
 wall('Tread','N','stair',79.6,1.785,4.196,.009,.068,.048,['brick','shale','brick']);
 wall('Yard','W',1812,12.2,96.14,99.78,.008,.218,.474,grey,true);
 wall('Dye','E',1771,-4,121.58,125.17,.008,.194,.059,grey);
 // Keep the entire loading aperture level. The removable channels end
 // outside both hoist jambs, with no wheel crossings on the main approach.
 const drain=station('Drain','N',1.875,79.538,.009);
 drain.slab('slot',-2.17,2.17,0,.117,.0015);
 for(let i=0;i<7;i++){
  const x=-2.17+i*.62;
  for(const z of [.002,.102])drain.slab('edge',x+.002,x+.618,z,z+.013,.0045,0,.0015);
  for(let j=0;j<13;j++){
   const x0=x+.012+j*.046;
   drain.slab('edge',x0,x0+.031,.015,.102,.0045,0,.0015);
  }
 }
 for(const r of records){
  const points=r.faces.flatMap(f=>f.P.map(([u,y,v])=>[u+r.u,y+r.y,v+r.v]));
  const hull=extent(points);
  const hit=survey.boxes.find(b=>overlap(hull,bounds(b)));
  assert(!hit,r.name+' intersects '+JSON.stringify(hit));
  const lanes=[[[-1.2,1.2],[0,2.6],[0,76.9]],[[7,9.4],[0,2.6],[74.38,105.8]],
   [[-2.81,-.41],[0,2.6],[74.38,88.2]],[[3.5,5.9],[0,2.6],[40,55.3]],[[4.66,7.06],[0,2.6],[74.35,82.33]]];
  assert(!lanes.some(h=>overlap(hull,h)),r.name+' on path');
  checks.push({name:r.name,hull});
 }
 for(let i=0;i<solids.length;i++)for(const b of solids.slice(0,i))assert(!overlap(solids[i].e,b.e),solids[i].key+' overlaps '+b.key);
 Object.assign(info,{anchors,plants,stonesAndGrate:solids.length,instances:records.length,triangles:records.reduce((n,r)=>n+r.faces.length*2,0),checks});
 return records;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const s=JSON.parse(readFileSync(new URL('../shots/city/B7/survey.json',import.meta.url))),stats={};
 const result=ground(s,8,stats);
 assert.deepEqual(result,ground(s));
 for(const seed of [1,2,5,9,42,1227])assert.notDeepEqual(result,ground(s,seed));
 assert.throws(()=>ground({...s,boxes:s.boxes.filter(b=>b.id!==1812)}),/No backing for Yard/);
 assert.throws(()=>ground({...s,boxes:[...s.boxes,{u0:1,u1:2,v0:79.42,v1:79.6,y:0,h:.5}]}),/intersects/);
 console.log(JSON.stringify(stats,null,2));
}
