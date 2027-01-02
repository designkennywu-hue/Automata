// Check T-048 against frozen B15 poses and the drawn triangles in the
// bedroom. From capital run node chunk/audit/home-clearance.mjs.
import {readFileSync,writeFileSync} from 'node:fs';
import {Box3,Triangle,Vector3} from 'three';
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
import {dir,site,verify} from './linen-survey-stage.mjs';
process.env.ROOT=site;
const read=p=>JSON.parse(readFileSync(p));
const {load}=await import('./load.mjs'),{profile}=await import('./view-cost.mjs');
verify();
const L=await load('city',8),{world:w}=L;
const home=w.interiors.find(q=>q.property.id===w.linenCourt),report=read(dir+'/report.json');
const reference=read('/tmp/astra-b15/home/poses.json').poses;
const unit=home.property.units.find(a=>a.id===report.unit.id);
assert.equal(unit.rise,14);assert.equal(home.y+unit.rise,report.H);
const eyes={},cost={};
for(const key of Object.keys(report.poses)){
 const d=w.shotsExtra[key+'Day'],n=w.shotsExtra[key+'Night'];
 assert.deepEqual({...d,mood:'night'},n);
 for(const s of [d,n]){
  const id=key+(s===d?'Day':'Night');eyes[id]=s;
  if(id.startsWith('tl')){
   const old=reference[id];
   assert(old,id);
   for(const field of ['x','y','z','dist','fov','yaw','pitch','mood'])assert.equal(s[field],old[field],id+' '+field);
  }
 }
}
const {bufferBytes}=profile({...L,world:{...w,shots:eyes,shotsExtra:{}}},'city',{breakdown:({view,calls,triangles})=>{cost[view]={calls,triangles};}});
const V=truth(L,[6,8,10,15],true),[x,z]=home.at(...report.bay),H=report.H;
const points=[];
const bounds=new Box3(new Vector3(-2,H-.1,-2),new Vector3(2,H+2.5,2));
for(const b of new Set(V.list(x,z))){
 if(b.y1<H||b.y0>H+2.5||b.x1<x-3||b.x0>x+3||b.z1<z-3||b.z0>z+3)continue;
 const {V:pos,I,order}=b.skin;
 function point(i){
  const j=I[i]*6,u=pos[j]*b.w,v=pos[j+2]*b.d;
  const [l,m]=home.local(b.px+b.co*u+b.si*v,b.pz+b.co*v-b.si*u);
  return new Vector3(l-report.bay[0],b.py+pos[j+1]*b.h,m-report.bay[1]);
 }
 for(const i of order){
  const tri=new Triangle(point(i),point(i+1),point(i+2));
  if(bounds.intersectsTriangle(tri))points.push({tri,name:b.name});
 }
}
function probe(dx,dz){
 const bay=new Box3(new Vector3(dx-.525,H+.05,dz-1.2),new Vector3(dx+.525,H+1.55,dz+1.2));
 const contacts={};
 for(const {tri,name} of points)if(bay.intersectsTriangle(tri))contacts[name]=(contacts[name]||0)+1;
 return contacts;
}
const centre=probe(0,0),offset=probe(.25,0);
assert(points.length>0);
const parks=report.drives.map(({park,reached,clean,hz})=>{
 const [u,v]=park.at;
 const a=park.yaw*Math.PI/180,ux=u-report.bay[0],vz=v-report.bay[1];
 assert(reached&&clean&&park.ok);
 const gaps=[.62,-.45].map(d=>({side:.525-.4-Math.abs(ux-d*Math.sin(a)),end:1.2-.4-Math.abs(vz-d*Math.cos(a))}));
 assert(gaps.every(q=>q.side>0&&q.end>0));
 return {hz,gaps};
});
const details={unit:unit.id,preexisting:6,eyes:Object.keys(cost).length,bufferBytes,cost,triangles:points.length,centre,offset,parks};
writeFileSync(dir+'/clearance.json',JSON.stringify(details,null,2)+'\n');
console.log({centre,offset,triangles:points.length,parks});
